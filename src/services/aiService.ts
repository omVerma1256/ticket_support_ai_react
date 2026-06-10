/**
 * AI Service — now handled entirely by the Node.js backend.
 * This file is kept as a re-export stub so that any future direct AI
 * calls from the frontend can be placed here. All actual AI logic lives
 * in the backend's src/services/aiService.js using OpenAI.
 *
 * The ticket creation flow (classify + generate response) is handled by
 * POST /api/tickets on the backend.
 *
 * The conversation streaming is handled by GET /api/tickets/:id/chat-stream
 * via SSE (EventSource), integrated directly in TicketContext.tsx.
 */

export const aiService = {
  // Placeholder — no client-side AI calls needed.
};
