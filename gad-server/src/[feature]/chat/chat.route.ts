import { Router } from "express";
import { authenticate } from "../../middleware/authMiddlware.js";
import { chatController } from "./chat.controller.js";

const router = Router();

// Protect all routes with authentication
router.use(authenticate);

// Get all conversations
router.get("/conversations", chatController.getConversations);

// Get conversation with specific user
router.get("/conversations/:userId", chatController.getConversation);

// Mark conversation as read
router.patch(
	"/conversations/:userId/read",
	chatController.markConversationAsRead,
);

// Send message (REST API fallback)
router.post("/messages", chatController.sendMessage);

// Mark messages as read
router.patch("/messages/read", chatController.markAsRead);

// Delete message
router.delete("/messages/:messageId", chatController.deleteMessage);

// Get unread count
router.get("/unread-count", chatController.getUnreadCount);

// Get all users
router.get("/users", chatController.getAllUsers);

export default router;
