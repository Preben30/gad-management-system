import { z } from "zod";

// Send message schema
export const sendMessageSchema = z.object({
	receiverId: z
		.number({
			message: "Receiver ID is required and must be a number",
		})
		.int("Receiver ID must be an integer")
		.positive("Receiver ID must be positive"),
	content: z
		.string({
			message: "Message content is required",
		})
		.min(1, "Message content cannot be empty")
		.max(5000, "Message content must be 5000 characters or less"),
});

export type SendMessageInput = z.infer<typeof sendMessageSchema>;

// Mark messages as read schema
export const markAsReadSchema = z.object({
	messageIds: z
		.array(z.number().int().positive())
		.min(1, "At least one message ID is required"),
});

export type MarkAsReadInput = z.infer<typeof markAsReadSchema>;

// Get conversation schema (query params)
export const getConversationSchema = z.object({
	userId: z.coerce.number().int().positive(),
	limit: z.coerce.number().int().positive().max(100).optional(),
	offset: z.coerce.number().int().nonnegative().optional(),
});

export type GetConversationInput = z.infer<typeof getConversationSchema>;

// Message with user details type
export type MessageWithUsers = {
	id: number;
	senderId: number;
	receiverId: number;
	content: string;
	read: boolean;
	timestamp: Date;
	sender: {
		id: number;
		firstName: string;
		lastName: string;
		email: string;
		roleName: string | null;
		status: string;
	};
	receiver: {
		id: number;
		firstName: string;
		lastName: string;
		email: string;
		roleName: string | null;
		status: string;
	};
};

// Conversation preview type
export type ConversationPreview = {
	userId: number;
	firstName: string;
	lastName: string;
	email: string;
	roleName: string | null;
	status: string;
	lastMessage: {
		id: number;
		content: string;
		timestamp: Date;
		senderId: number;
		read: boolean;
	} | null;
	unreadCount: number;
};

// User status type
export type UserStatus = "online" | "offline" | "away";

// Online user type
export type OnlineUser = {
	userId: number;
	socketId: string;
	status: UserStatus;
};
