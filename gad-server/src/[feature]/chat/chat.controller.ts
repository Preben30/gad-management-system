import type { Request, Response } from "express";
import { errorResponse, successResponse } from "../../util/apiResponse.js";
import { markAsReadSchema, sendMessageSchema } from "./chat.schema.js";
import { chatService } from "./chat.service.js";

class ChatController {
	/**
	 * Get all conversations for current user
	 * GET /api/chat/conversations
	 */
	async getConversations(req: Request, res: Response) {
		try {
			const userId = req.auth.user_id;

			const conversations = await chatService.getConversations(userId);

			return res.json(
				successResponse("Conversations retrieved successfully", conversations),
			);
		} catch (error) {
			console.error("Error fetching conversations:", error);
			return res
				.status(500)
				.json(errorResponse("Failed to fetch conversations", error));
		}
	}

	/**
	 * Get conversation with specific user
	 * GET /api/chat/conversations/:userId
	 */
	async getConversation(req: Request, res: Response) {
		try {
			const currentUserId = req.auth.user_id;
			const otherUserId = Number.parseInt(req.params.userId, 10);

			if (Number.isNaN(otherUserId)) {
				return res.status(400).json(
					errorResponse("Invalid user ID", [
						{
							field: "userId",
							message: "User ID must be a valid number",
						},
					]),
				);
			}

			const limit = req.query.limit
				? Number.parseInt(req.query.limit as string, 10)
				: 50;
			const offset = req.query.offset
				? Number.parseInt(req.query.offset as string, 10)
				: 0;

			const messages = await chatService.getConversation(
				currentUserId,
				otherUserId,
				limit,
				offset,
			);

			return res.json(
				successResponse("Conversation retrieved successfully", messages),
			);
		} catch (error) {
			console.error("Error fetching conversation:", error);
			return res
				.status(500)
				.json(errorResponse("Failed to fetch conversation", error));
		}
	}

	/**
	 * Send a message (REST API fallback)
	 * POST /api/chat/messages
	 */
	async sendMessage(req: Request, res: Response) {
		try {
			const senderId = req.auth.user_id;

			const parsed = await sendMessageSchema.safeParseAsync(req.body);

			if (!parsed.success) {
				return res
					.status(400)
					.json(errorResponse("Invalid input data", parsed.error));
			}

			// Validate receiver exists
			const receiverExists = await chatService.userExists(
				parsed.data.receiverId,
			);
			if (!receiverExists) {
				return res.status(404).json(
					errorResponse("Receiver not found", [
						{
							field: "receiverId",
							message: `User with ID ${parsed.data.receiverId} does not exist`,
						},
					]),
				);
			}

			const message = await chatService.sendMessage(senderId, parsed.data);

			return res
				.status(201)
				.json(successResponse("Message sent successfully", message));
		} catch (error) {
			console.error("Error sending message:", error);
			return res
				.status(500)
				.json(errorResponse("Failed to send message", error));
		}
	}

	/**
	 * Mark messages as read
	 * PATCH /api/chat/messages/read
	 */
	async markAsRead(req: Request, res: Response) {
		try {
			const userId = req.auth.user_id;

			const parsed = markAsReadSchema.safeParse(req.body);

			if (!parsed.success) {
				return res
					.status(400)
					.json(errorResponse("Invalid input data", parsed.error));
			}

			await chatService.markAsRead(parsed.data.messageIds, userId);

			return res.json(
				successResponse("Messages marked as read successfully", null),
			);
		} catch (error) {
			console.error("Error marking messages as read:", error);
			return res
				.status(500)
				.json(errorResponse("Failed to mark messages as read", error));
		}
	}

	/**
	 * Mark conversation as read
	 * PATCH /api/chat/conversations/:userId/read
	 */
	async markConversationAsRead(req: Request, res: Response) {
		try {
			const currentUserId = req.auth.user_id;
			const otherUserId = Number.parseInt(req.params.userId, 10);

			if (Number.isNaN(otherUserId)) {
				return res.status(400).json(
					errorResponse("Invalid user ID", [
						{
							field: "userId",
							message: "User ID must be a valid number",
						},
					]),
				);
			}

			await chatService.markConversationAsRead(currentUserId, otherUserId);

			return res.json(
				successResponse("Conversation marked as read successfully", null),
			);
		} catch (error) {
			console.error("Error marking conversation as read:", error);
			return res
				.status(500)
				.json(errorResponse("Failed to mark conversation as read", error));
		}
	}

	/**
	 * Get unread message count
	 * GET /api/chat/unread-count
	 */
	async getUnreadCount(req: Request, res: Response) {
		try {
			const userId = req.auth.user_id;

			const count = await chatService.getUnreadCount(userId);

			return res.json(
				successResponse("Unread count retrieved successfully", {
					unreadCount: count,
				}),
			);
		} catch (error) {
			console.error("Error fetching unread count:", error);
			return res
				.status(500)
				.json(errorResponse("Failed to fetch unread count", error));
		}
	}

	/**
	 * Delete a message
	 * DELETE /api/chat/messages/:messageId
	 */
	async deleteMessage(req: Request, res: Response) {
		try {
			const userId = req.auth.user_id;
			const messageId = Number.parseInt(req.params.messageId, 10);

			if (Number.isNaN(messageId)) {
				return res.status(400).json(
					errorResponse("Invalid message ID", [
						{
							field: "messageId",
							message: "Message ID must be a valid number",
						},
					]),
				);
			}

			await chatService.deleteMessage(messageId, userId);

			return res.json(successResponse("Message deleted successfully", null));
		} catch (error) {
			if (
				error instanceof Error &&
				error.message === "Message not found or unauthorized"
			) {
				return res.status(404).json(errorResponse(error.message, null));
			}

			console.error("Error deleting message:", error);
			return res
				.status(500)
				.json(errorResponse("Failed to delete message", error));
		}
	}

	/**
	 * Get all users for chat list
	 * GET /api/chat/users
	 */
	async getAllUsers(req: Request, res: Response) {
		try {
			const currentUserId = req.auth.user_id;

			const users = await chatService.getAllUsers(currentUserId);

			return res.json(successResponse("Users retrieved successfully", users));
		} catch (error) {
			console.error("Error fetching users:", error);
			return res
				.status(500)
				.json(errorResponse("Failed to fetch users", error));
		}
	}
}

export const chatController = new ChatController();
