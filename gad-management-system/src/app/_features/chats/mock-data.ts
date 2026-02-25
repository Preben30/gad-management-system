import { User, Message } from "./types";

// Mock current user (logged-in user)
export const currentUser: User = {
  id: 999,
  firstName: "Maria",
  lastName: "Santos",
  email: "maria.santos@example.com",
  roleName: "GAD Head",
  status: "Active",
};

// Mock users for conversation list
export const mockUsers: User[] = [
  {
    id: 1,
    firstName: "Juan",
    lastName: "Dela Cruz",
    email: "juan.delacruz@example.com",
    roleName: "Secretariat",
    status: "Active",
  },
  {
    id: 2,
    firstName: "Ana",
    lastName: "Reyes",
    email: "ana.reyes@example.com",
    roleName: "Tech Work Group",
    status: "Inactive",
  },
  {
    id: 3,
    firstName: "Pedro",
    lastName: "Garcia",
    email: "pedro.garcia@example.com",
    roleName: "Executive Committee",
    status: "Active",
  },
  {
    id: 4,
    firstName: "Luisa",
    lastName: "Mendoza",
    email: "luisa.mendoza@example.com",
    roleName: "Chairperson",
    status: "Active",
  },
  {
    id: 5,
    firstName: "Carlos",
    lastName: "Ramos",
    email: "carlos.ramos@example.com",
    roleName: "Secretariat",
    status: "Active",
  },
  {
    id: 6,
    firstName: "Rosa",
    lastName: "Fernandez",
    email: "rosa.fernandez@example.com",
    roleName: "Tech Work Group",
    status: "Inactive",
  },
];

// Mock messages for demonstration
export const mockMessages: Message[] = [
  {
    id: 1,
    senderId: 1,
    receiverId: 999,
    content: "Hi Maria! Have you reviewed the GAD plan proposal?",
    timestamp: new Date(Date.now() - 3600000).toISOString(),
    read: true,
  },
  {
    id: 2,
    senderId: 999,
    receiverId: 1,
    content:
      "Hello Juan! Yes, I've reviewed it. The budget allocation looks good.",
    timestamp: new Date(Date.now() - 3500000).toISOString(),
    read: true,
  },
  {
    id: 3,
    senderId: 1,
    receiverId: 999,
    content: "Great! Should we schedule a meeting with the committee?",
    timestamp: new Date(Date.now() - 3400000).toISOString(),
    read: true,
  },
  {
    id: 4,
    senderId: 999,
    receiverId: 1,
    content: "Yes, that would be perfect. How about next Tuesday at 2 PM?",
    timestamp: new Date(Date.now() - 3300000).toISOString(),
    read: true,
  },
  {
    id: 5,
    senderId: 1,
    receiverId: 999,
    content: "Perfect! I'll send out the meeting invites.",
    timestamp: new Date(Date.now() - 1800000).toISOString(),
    read: false,
  },
  {
    id: 6,
    senderId: 2,
    receiverId: 999,
    content: "Hi! I need help with the activity report.",
    timestamp: new Date(Date.now() - 7200000).toISOString(),
    read: false,
  },
  {
    id: 7,
    senderId: 3,
    receiverId: 999,
    content: "The executive committee meeting has been moved to Friday.",
    timestamp: new Date(Date.now() - 10800000).toISOString(),
    read: true,
  },
  {
    id: 8,
    senderId: 999,
    receiverId: 3,
    content: "Thanks for letting me know. I'll update my calendar.",
    timestamp: new Date(Date.now() - 10700000).toISOString(),
    read: true,
  },
  {
    id: 9,
    senderId: 4,
    receiverId: 999,
    content: "Can you send me the latest budget summary?",
    timestamp: new Date(Date.now() - 14400000).toISOString(),
    read: false,
  },
  {
    id: 10,
    senderId: 5,
    receiverId: 999,
    content: "Good morning! Are you available for a quick call?",
    timestamp: new Date(Date.now() - 900000).toISOString(),
    read: false,
  },
];
