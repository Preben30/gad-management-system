import prisma from "../../config/prisma.js";
import type {
	ConversationPreview,
	MessageWithUsers,
	SendMessageInput,
} from "./chat.schema.js";

class ChatService {
	/**
	 * Send a message
	 */
	async sendMessage(senderId: number, data: SendMessageInput) {
		const message = await prisma.chatMessage.create({
			data: {
				senderId,
				receiverId: data.receiverId,
				content: data.content,
				read: false,
			},
			include: {
				sender: {
					select: {
						id: true,
						firstName: true,
						lastName: true,
						email: true,
						status: true,
						role: {
							select: {
								name: true,
							},
						},
					},
				},
				receiver: {
					select: {
						id: true,
						firstName: true,
						lastName: true,
						email: true,
						status: true,
						role: {
							select: {
								name: true,
							},
						},
					},
				},
			},
		});

		return this.transformMessage(message);
	}

	/**
	 * Get conversation between two users
	 */
	async getConversation(
		userId1: number,
		userId2: number,
		limit = 50,
		offset = 0,
	) {
		const messages = await prisma.chatMessage.findMany({
			where: {
				OR: [
					{ senderId: userId1, receiverId: userId2 },
					{ senderId: userId2, receiverId: userId1 },
				],
			},
			include: {
				sender: {
					select: {
						id: true,
						firstName: true,
						lastName: true,
						email: true,
						status: true,
						role: {
							select: {
								name: true,
							},
						},
					},
				},
				receiver: {
					select: {
						id: true,
						firstName: true,
						lastName: true,
						email: true,
						status: true,
						role: {
							select: {
								name: true,
							},
						},
					},
				},
			},
			orderBy: {
				createdAt: "asc",
			},
			take: limit,
			skip: offset,
		});

		return messages.map((msg) => this.transformMessage(msg));
	}

	/**
	 * Get all conversations for a user (list of users they've chatted with)
	 */
	async getConversations(userId: number): Promise<ConversationPreview[]> {
		// Get all unique users the current user has chatted with
		const sentTo = await prisma.chatMessage.findMany({
			where: { senderId: userId },
			select: { receiverId: true },
			distinct: ["receiverId"],
		});

		const receivedFrom = await prisma.chatMessage.findMany({
			where: { receiverId: userId },
			select: { senderId: true },
			distinct: ["senderId"],
		});

		const userIds = new Set([
			...sentTo.map((m) => m.receiverId),
			...receivedFrom.map((m) => m.senderId),
		]);

		// Get user details and last message for each conversation
		const conversations: ConversationPreview[] = [];

		for (const otherUserId of userIds) {
			// Get user details
			const user = await prisma.user.findUnique({
				where: { id: otherUserId },
				select: {
					id: true,
					firstName: true,
					lastName: true,
					email: true,
					status: true,
					role: {
						select: {
							name: true,
						},
					},
				},
			});

			if (!user) continue;

			// Get last message
			const lastMessage = await prisma.chatMessage.findFirst({
				where: {
					OR: [
						{ senderId: userId, receiverId: otherUserId },
						{ senderId: otherUserId, receiverId: userId },
					],
				},
				orderBy: {
					createdAt: "desc",
				},
				select: {
					id: true,
					content: true,
					createdAt: true,
					senderId: true,
					read: true,
				},
			});

			// Count unread messages from this user
			const unreadCount = await prisma.chatMessage.count({
				where: {
					senderId: otherUserId,
					receiverId: userId,
					read: false,
				},
			});

			conversations.push({
				userId: user.id,
				firstName: user.firstName,
				lastName: user.lastName,
				email: user.email,
				roleName: user.role?.name ?? null,
				status: user.status,
				lastMessage: lastMessage
					? {
							id: lastMessage.id,
							content: lastMessage.content,
							timestamp: lastMessage.createdAt,
							senderId: lastMessage.senderId,
							read: lastMessage.read,
						}
					: null,
				unreadCount,
			});
		}

		// Sort by last message timestamp (most recent first)
		conversations.sort((a, b) => {
			const aTime = a.lastMessage?.timestamp.getTime() ?? 0;
			const bTime = b.lastMessage?.timestamp.getTime() ?? 0;
			return bTime - aTime;
		});

		return conversations;
	}

	/**
	 * Mark messages as read
	 */
	async markAsRead(messageIds: number[], userId: number) {
		await prisma.chatMessage.updateMany({
			where: {
				id: { in: messageIds },
				receiverId: userId, // Only mark as read if user is the receiver
			},
			data: {
				read: true,
			},
		});
	}

	/**
	 * Mark all messages from a specific user as read
	 */
	async markConversationAsRead(currentUserId: number, otherUserId: number) {
		await prisma.chatMessage.updateMany({
			where: {
				senderId: otherUserId,
				receiverId: currentUserId,
				read: false,
			},
			data: {
				read: true,
			},
		});
	}

	/**
	 * Get unread message count for a user
	 */
	async getUnreadCount(userId: number): Promise<number> {
		return await prisma.chatMessage.count({
			where: {
				receiverId: userId,
				read: false,
			},
		});
	}

	/**
	 * Delete a message (only if sender)
	 */
	async deleteMessage(messageId: number, userId: number) {
		// Check if user is the sender
		const message = await prisma.chatMessage.findFirst({
			where: {
				id: messageId,
				senderId: userId,
			},
		});

		if (!message) {
			throw new Error("Message not found or unauthorized");
		}

		await prisma.chatMessage.delete({
			where: { id: messageId },
		});
	}

	/**
	 * Check if user exists
	 */
	async userExists(userId: number): Promise<boolean> {
		const count = await prisma.user.count({
			where: { id: userId },
		});
		return count > 0;
	}

	/**
	 * Get all users for chat list
	 */
	async getAllUsers(excludeUserId: number) {
		const users = await prisma.user.findMany({
			where: {
				id: { not: excludeUserId },
				status: { not: "Suspended" },
			},
			select: {
				id: true,
				firstName: true,
				lastName: true,
				email: true,
				status: true,
				role: {
					select: {
						name: true,
					},
				},
			},
			orderBy: {
				firstName: "asc",
			},
		});

		return users.map((user) => ({
			id: user.id,
			firstName: user.firstName,
			lastName: user.lastName,
			email: user.email,
			status: user.status,
			roleName: user.role?.name ?? null,
		}));
	}

	/**
	 * Transform message to include flattened user details
	 */
	// biome-ignore lint/suspicious/noExplicitAny: Prisma result object has dynamic nested structure
	private transformMessage(message: any): MessageWithUsers {
		return {
			id: message.id,
			senderId: message.senderId,
			receiverId: message.receiverId,
			content: message.content,
			read: message.read,
			timestamp: message.createdAt,
			sender: {
				id: message.sender.id,
				firstName: message.sender.firstName,
				lastName: message.sender.lastName,
				email: message.sender.email,
				roleName: message.sender.role?.name ?? null,
				status: message.sender.status,
			},
			receiver: {
				id: message.receiver.id,
				firstName: message.receiver.firstName,
				lastName: message.receiver.lastName,
				email: message.receiver.email,
				roleName: message.receiver.role?.name ?? null,
				status: message.receiver.status,
			},
		};
	}
}

export const chatService = new ChatService();
