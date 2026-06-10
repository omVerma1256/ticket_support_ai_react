/**
 * Ticket Service — communicates with the Node API backend.
 * All localStorage logic has been removed.
 */
import type { Ticket, TicketCategory, TicketStatus } from '../types';
import { api, buildStreamUrl } from './api';

interface TicketsResponse {
  tickets: Ticket[];
}

interface TicketResponse {
  ticket: Ticket;
}

export interface ListTicketsParams {
  category?: string;
  status?: string;
  page?: number;
  limit?: number;
}

export const ticketService = {
  /**
   * Fetch all tickets, optionally filtered by category/status.
   */
  async getTickets(params: ListTicketsParams = {}): Promise<Ticket[]> {
    const query = new URLSearchParams();
    if (params.category && params.category !== 'All') query.set('category', params.category);
    if (params.status && params.status !== 'All') query.set('status', params.status);
    if (params.page) query.set('page', String(params.page));
    if (params.limit) query.set('limit', String(params.limit));

    const qs = query.toString();
    const data = await api.get<TicketsResponse>(`/tickets${qs ? `?${qs}` : ''}`);
    return data.tickets;
  },

  /**
   * Fetch a single ticket by ID (includes all messages).
   */
  async getTicketById(ticketId: string): Promise<Ticket | null> {
    try {
      const data = await api.get<TicketResponse>(`/tickets/${encodeURIComponent(ticketId)}`);
      return data.ticket;
    } catch (err: any) {
      if (err?.status === 404) return null;
      throw err;
    }
  },

  /**
   * Create a new ticket. The server handles AI classification and initial response.
   */
  async createTicket(
    customerName: string,
    email: string,
    subject: string,
    question: string
  ): Promise<Ticket> {
    const data = await api.post<TicketResponse>('/tickets', {
      customerName,
      email,
      subject,
      question,
    });
    return data.ticket;
  },

  /**
   * Add a user message to the ticket thread.
   * After this call, open the SSE stream endpoint to receive the AI response.
   */
  async addUserMessage(ticketId: string, message: string): Promise<Ticket> {
    const data = await api.post<TicketResponse>(`/tickets/${ticketId}/messages`, {
      message,
    });
    return data.ticket;
  },

  /**
   * Returns the SSE stream URL for real-time AI response streaming.
   * Use with EventSource in the context.
   */
  getChatStreamUrl(ticketId: string): string {
    return buildStreamUrl(ticketId);
  },

  /**
   * Mark ticket as Resolved.
   */
  async resolveTicket(ticketId: string): Promise<Ticket> {
    const data = await api.put<TicketResponse>(`/tickets/${ticketId}/resolve`);
    return data.ticket;
  },

  /**
   * Mark ticket as Closed.
   */
  async closeTicket(ticketId: string): Promise<Ticket> {
    const data = await api.put<TicketResponse>(`/tickets/${ticketId}/close`);
    return data.ticket;
  },
};
