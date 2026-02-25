import axios from "axios";
import { APIResponse, Conversation, Message, User } from "./types";

const API_URL = import.meta.env.VITE_PUBLIC_API_URL;

/**
 * Get all conversations for the current user
 */
export const getConversations = async (): Promise<Conversation[]> => {
  try {
    const response = await axios.get<APIResponse<Conversation[]>>(
      `${API_URL}/api/chat/conversations`,
      { withCredentials: true }
    );
    return response.data.data;
  } catch (error) {
    console.error("Error fetching conversations:", error);
    throw error;
  }
};

/**
 * Get conversation history with a specific user
 */
export const getConversation = async (
  userId: number,
  limit: number = 50,
  offset: number = 0
): Promise<Message[]> => {
  try {
    const response = await axios.get<APIResponse<Message[]>>(
      `${API_URL}/api/chat/conversations/${userId}`,
      {
        params: { limit, offset },
        withCredentials: true,
      }
    );
    return response.data.data;
  } catch (error) {
    console.error("Error fetching conversation:", error);
    throw error;
  }
};

/**
 * Send a message (REST API fallback)
 */
export const sendMessage = async (
  receiverId: number,
  content: string
): Promise<Message> => {
  try {
    const response = await axios.post<APIResponse<Message>>(
      `${API_URL}/api/chat/messages`,
      { receiverId, content },
      { withCredentials: true }
    );
    return response.data.data;
  } catch (error) {
    console.error("Error sending message:", error);
    throw error;
  }
};

/**
 * Mark specific messages as read
 */
export const markMessagesAsRead = async (
  messageIds: number[]
): Promise<void> => {
  try {
    await axios.patch<APIResponse<null>>(
      `${API_URL}/api/chat/messages/read`,
      { messageIds },
      { withCredentials: true }
    );
  } catch (error) {
    console.error("Error marking messages as read:", error);
    throw error;
  }
};

/**
 * Mark all messages in a conversation as read
 */
export const markConversationAsRead = async (userId: number): Promise<void> => {
  try {
    await axios.patch<APIResponse<null>>(
      `${API_URL}/api/chat/conversations/${userId}/read`,
      {},
      { withCredentials: true }
    );
  } catch (error) {
    console.error("Error marking conversation as read:", error);
    throw error;
  }
};

/**
 * Get total unread message count
 */
export const getUnreadCount = async (): Promise<number> => {
  try {
    const response = await axios.get<APIResponse<{ unreadCount: number }>>(
      `${API_URL}/api/chat/unread-count`,
      { withCredentials: true }
    );
    return response.data.data.unreadCount;
  } catch (error) {
    console.error("Error fetching unread count:", error);
    throw error;
  }
};

/**
 * Delete a message
 */
export const deleteMessage = async (messageId: number): Promise<void> => {
  try {
    await axios.delete<APIResponse<null>>(
      `${API_URL}/api/chat/messages/${messageId}`,
      { withCredentials: true }
    );
  } catch (error) {
    console.error("Error deleting message:", error);
    throw error;
  }
};

/**
 * Get all users available for chat
 */
export const getAllUsers = async (): Promise<User[]> => {
  try {
    const response = await axios.get<APIResponse<User[]>>(
      `${API_URL}/api/chat/users`,
      { withCredentials: true }
    );
    return response.data.data;
  } catch (error) {
    console.error("Error fetching users:", error);
    throw error;
  }
};
