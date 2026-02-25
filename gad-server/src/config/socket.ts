import type { Server as HTTPServer } from "node:http";
import { Server, type Socket } from "socket.io";
import type {
	SendMessageInput,
	UserStatus,
} from "../[feature]/chat/chat.schema.js";
import { chatService } from "../[feature]/chat/chat.service.js";
import type { TokenPayload } from "../util/auth.util.js";
import { verifyAccessToken } from "../util/auth.util.js";

// Store online users: Map<userId, { socketId, status }>
const onlineUsers = new Map<number, { socketId: string; status: UserStatus }>();

export function initializeSocket(httpServer: HTTPServer) {
	const io = new Server(httpServer, {
		cors: {
			origin: process.env.FRONTEND_URL || "http://localhost:5173",
			methods: ["GET", "POST"],
			credentials: true,
		},
	});

	// Authentication middleware
	io.use(async (socket, next) => {
		try {
			const token =
				socket.handshake.auth.token ||
				socket.handshake.headers.authorization?.split(" ")[1];

			if (!token) {
				return next(new Error("Authentication required"));
			}

			const decoded = verifyAccessToken(token) as TokenPayload;
			socket.data.userId = decoded.user_id;
			socket.data.fullName = decoded.full_name;
			socket.data.roleName = decoded.role_name;

			next();
		} catch {
			next(new Error("Invalid or expired token"));
		}
	});

	io.on("connection", (socket: Socket) => {
		const userId = socket.data.userId as number;
		console.log(`User connected: ${userId} (${socket.data.fullName})`);

		// Add user to online users
		onlineUsers.set(userId, {
			socketId: socket.id,
			status: "online",
		});

		// Broadcast user online status to all clients
		io.emit("user:status", {
			userId,
			status: "online",
		});

		// Send list of online users to the newly connected user
		socket.emit(
			"users:online",
			Array.from(onlineUsers.entries()).map(([id, data]) => ({
				userId: id,
				status: data.status,
			})),
		);

		// Join user to their personal room
		socket.join(`user:${userId}`);

		// Handle sending a message
		socket.on("message:send", async (data: SendMessageInput, callback) => {
			try {
				// Validate receiver exists
				const receiverExists = await chatService.userExists(data.receiverId);
				if (!receiverExists) {
					callback?.({
						success: false,
						error: "Receiver not found",
					});
					return;
				}

				// Save message to database
				const message = await chatService.sendMessage(userId, data);

				// Emit to sender
				socket.emit("message:sent", {
					success: true,
					message,
				});

				// Emit to receiver if online
				const receiverData = onlineUsers.get(data.receiverId);
				if (receiverData) {
					io.to(`user:${data.receiverId}`).emit("message:received", message);
				}

				// Send success callback
				callback?.({
					success: true,
					message,
				});
			} catch (error) {
				console.error("Error sending message:", error);
				callback?.({
					success: false,
					error: "Failed to send message",
				});
			}
		});

		// Handle marking messages as read
		socket.on(
			"message:read",
			async (data: { messageIds: number[] }, callback) => {
				try {
					await chatService.markAsRead(data.messageIds, userId);

					// Notify sender that message was read
					// Get the first message to find the sender
					if (data.messageIds.length > 0) {
						const messages = await chatService.getConversation(
							userId,
							userId,
							1,
							0,
						);
						if (messages.length > 0) {
							const senderId = messages[0].senderId;
							io.to(`user:${senderId}`).emit("message:read", {
								messageIds: data.messageIds,
								readBy: userId,
							});
						}
					}

					callback?.({ success: true });
				} catch (error) {
					console.error("Error marking messages as read:", error);
					callback?.({
						success: false,
						error: "Failed to mark messages as read",
					});
				}
			},
		);

		// Handle marking entire conversation as read
		socket.on(
			"conversation:read",
			async (data: { otherUserId: number }, callback) => {
				try {
					await chatService.markConversationAsRead(userId, data.otherUserId);

					// Notify other user
					io.to(`user:${data.otherUserId}`).emit("conversation:read", {
						userId,
					});

					callback?.({ success: true });
				} catch (error) {
					console.error("Error marking conversation as read:", error);
					callback?.({
						success: false,
						error: "Failed to mark conversation as read",
					});
				}
			},
		);

		// Handle user typing indicator
		socket.on("typing:start", (data: { receiverId: number }) => {
			io.to(`user:${data.receiverId}`).emit("typing:start", {
				userId,
				fullName: socket.data.fullName,
			});
		});

		socket.on("typing:stop", (data: { receiverId: number }) => {
			io.to(`user:${data.receiverId}`).emit("typing:stop", {
				userId,
			});
		});

		// Handle user status change
		socket.on("status:change", (data: { status: UserStatus }) => {
			const userData = onlineUsers.get(userId);
			if (userData) {
				userData.status = data.status;
				onlineUsers.set(userId, userData);

				// Broadcast status change
				io.emit("user:status", {
					userId,
					status: data.status,
				});
			}
		});

		// Handle disconnection
		socket.on("disconnect", () => {
			console.log(`User disconnected: ${userId}`);

			// Remove user from online users
			onlineUsers.delete(userId);

			// Broadcast user offline status
			io.emit("user:status", {
				userId,
				status: "offline",
			});
		});
	});

	return io;
}

export { onlineUsers };
