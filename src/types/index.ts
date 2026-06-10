export type TicketCategory = "Technical" | "Billing" | "Account" | "General";

export type TicketStatus =
  | "Open"
  | "AI Responded"
  | "Waiting For User"
  | "Resolved"
  | "Closed";

export interface TicketMessage {
  id: string;
  sender: "User" | "AI";
  message: string;
  timestamp: string; // ISO String
}

export interface Ticket {
  id: string;
  customerName: string;
  email: string;
  subject: string;
  question: string;
  category: TicketCategory;
  status: TicketStatus;
  createdAt: string; // ISO String
  updatedAt: string; // ISO String
  messages: TicketMessage[];
  messageCount?: number; // Only present in list view (no messages array)
}

/** User type — kept for AuthContext compatibility (not actively used in app) */
export interface User {
  id: string;
  fullName: string;
  email: string;
}
