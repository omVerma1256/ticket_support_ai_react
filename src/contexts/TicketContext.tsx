import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useRef,
} from 'react';
import type { Ticket } from '../types';
import { ticketService } from '../services/ticketService';

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning';
}

interface TicketContextType {
  selectedTicket: Ticket | null;
  loading: boolean;
  isAiTyping: boolean;
  streamingText: string; // Accumulates AI response chunks in real-time
  creationProgress: {
    active: boolean;
    step: number;
    text: string;
  };
  toasts: ToastMessage[];
  showToast: (message: string, type?: 'success' | 'info' | 'warning') => void;
  removeToast: (id: string) => void;
  selectTicket: (ticketId: string) => Promise<Ticket | null>;
  lookupTicket: (ticketId: string) => Promise<Ticket | null>;
  loadAllTickets: (params?: {
    category?: string;
    status?: string;
    page?: number;
  }) => Promise<Ticket[]>;
  createNewTicket: (
    customerName: string,
    email: string,
    subject: string,
    question: string
  ) => Promise<Ticket>;
  sendMessage: (ticketId: string, message: string) => Promise<void>;
  resolveCurrentTicket: (ticketId: string) => Promise<void>;
  closeCurrentTicket: (ticketId: string) => Promise<void>;
}

const TicketContext = createContext<TicketContextType | undefined>(undefined);

export const TicketProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [isAiTyping, setIsAiTyping] = useState<boolean>(false);
  const [streamingText, setStreamingText] = useState<string>('');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [creationProgress, setCreationProgress] = useState({
    active: false,
    step: 0,
    text: '',
  });

  // Keep ref to active EventSource so we can close it on unmount/cancel
  const eventSourceRef = useRef<EventSource | null>(null);

  const showToast = useCallback(
    (message: string, type: 'success' | 'info' | 'warning' = 'success') => {
      const id = 'toast_' + Math.random().toString(36).substr(2, 9);
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    },
    []
  );

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const selectTicket = useCallback(
    async (ticketId: string): Promise<Ticket | null> => {
      if (!ticketId) {
        setSelectedTicket(null);
        return null;
      }
      try {
        const ticket = await ticketService.getTicketById(ticketId);
        setSelectedTicket(ticket);
        return ticket;
      } catch {
        showToast('Could not open ticket', 'warning');
        return null;
      }
    },
    [showToast]
  );

  const lookupTicket = useCallback(
    async (ticketId: string): Promise<Ticket | null> => {
      if (!ticketId.trim()) return null;
      setLoading(true);
      try {
        const ticket = await ticketService.getTicketById(ticketId.trim());
        if (ticket) {
          setSelectedTicket(ticket);
          showToast(`Ticket ${ticket.id} found!`, 'success');
        } else {
          showToast(
            'No ticket found with that ID. Please check and try again.',
            'warning'
          );
        }
        return ticket;
      } catch {
        showToast('Error looking up ticket. Please try again.', 'warning');
        return null;
      } finally {
        setLoading(false);
      }
    },
    [showToast]
  );

  const loadAllTickets = useCallback(
    async (params?: {
      category?: string;
      status?: string;
      page?: number;
    }): Promise<Ticket[]> => {
      setLoading(true);
      try {
        const tickets = await ticketService.getTickets(params || {});
        return tickets;
      } catch {
        showToast('Error loading ticket history.', 'warning');
        return [];
      } finally {
        setLoading(false);
      }
    },
    [showToast]
  );

  /**
   * Create a new ticket.
   * The server handles: classify → generate initial AI response → save both messages.
   * We show animated progress steps while awaiting the single API call.
   */
  const createNewTicket = useCallback(
    async (
      customerName: string,
      email: string,
      subject: string,
      question: string
    ): Promise<Ticket> => {
      // Start progress animation — step through UI steps while API works
      setCreationProgress({ active: true, step: 1, text: 'Analyzing your issue...' });

      // Animate through steps with short delays for UX feel
      const stepTimer1 = setTimeout(() => {
        setCreationProgress({ active: true, step: 2, text: 'Detecting category...' });
      }, 1200);
      const stepTimer2 = setTimeout(() => {
        setCreationProgress({ active: true, step: 3, text: 'Generating AI response...' });
      }, 2400);

      try {
        const ticket = await ticketService.createTicket(
          customerName,
          email,
          subject,
          question
        );

        clearTimeout(stepTimer1);
        clearTimeout(stepTimer2);
        setCreationProgress({ active: false, step: 0, text: '' });
        showToast('Ticket created! AI has responded.', 'success');

        return ticket;
      } catch (err: any) {
        clearTimeout(stepTimer1);
        clearTimeout(stepTimer2);
        setCreationProgress({ active: false, step: 0, text: '' });
        showToast(err.message || 'Failed to submit ticket. Please try again.', 'warning');
        throw err;
      }
    },
    [showToast]
  );

  /**
   * Send a user message, then open an SSE stream to receive the AI reply.
   * The AI text streams in chunk-by-chunk, updating streamingText state.
   * When done, the full response is saved to DB and selectedTicket is updated.
   */
  const sendMessage = useCallback(
    async (ticketId: string, messageText: string): Promise<void> => {
      // Close any existing stream
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }

      try {
        // 1. Save user message to DB
        const updatedTicket = await ticketService.addUserMessage(ticketId, messageText);
        setSelectedTicket(updatedTicket);

        // 2. Start streaming AI response
        setIsAiTyping(true);
        setStreamingText('');

        const streamUrl = ticketService.getChatStreamUrl(ticketId);
        const es = new EventSource(streamUrl);
        eventSourceRef.current = es;

        let accumulated = '';

        es.addEventListener('chunk', (event) => {
          const data = JSON.parse(event.data);
          accumulated += data.chunk;
          setStreamingText(accumulated);
        });

        es.addEventListener('done', (event) => {
          const data = JSON.parse(event.data);
          // Final ticket with AI message saved to DB
          setSelectedTicket(data.ticket);
          setStreamingText('');
          setIsAiTyping(false);
          es.close();
          eventSourceRef.current = null;
          showToast('AI has responded', 'info');
        });

        es.addEventListener('error', (event: any) => {
          const data = event.data ? JSON.parse(event.data) : null;
          const message = data?.error || 'AI response failed. Please try again.';
          showToast(message, 'warning');
          setIsAiTyping(false);
          setStreamingText('');
          es.close();
          eventSourceRef.current = null;
        });

        es.onerror = () => {
          // Network-level SSE error
          if (es.readyState === EventSource.CLOSED) {
            setIsAiTyping(false);
            setStreamingText('');
            eventSourceRef.current = null;
          }
        };
      } catch (err: any) {
        setIsAiTyping(false);
        setStreamingText('');
        showToast(err.message || 'Failed to send message', 'warning');
      }
    },
    [showToast]
  );

  const resolveCurrentTicket = useCallback(
    async (ticketId: string): Promise<void> => {
      try {
        const updated = await ticketService.resolveTicket(ticketId);
        if (selectedTicket?.id === ticketId) setSelectedTicket(updated);
        showToast('Ticket marked as resolved', 'success');
      } catch (err: any) {
        showToast(err.message || 'Failed to resolve ticket', 'warning');
      }
    },
    [selectedTicket, showToast]
  );

  const closeCurrentTicket = useCallback(
    async (ticketId: string): Promise<void> => {
      try {
        const updated = await ticketService.closeTicket(ticketId);
        if (selectedTicket?.id === ticketId) setSelectedTicket(updated);
        showToast('Ticket closed', 'success');
      } catch (err: any) {
        showToast(err.message || 'Failed to close ticket', 'warning');
      }
    },
    [selectedTicket, showToast]
  );

  return (
    <TicketContext.Provider
      value={{
        selectedTicket,
        loading,
        isAiTyping,
        streamingText,
        creationProgress,
        toasts,
        showToast,
        removeToast,
        selectTicket,
        lookupTicket,
        loadAllTickets,
        createNewTicket,
        sendMessage,
        resolveCurrentTicket,
        closeCurrentTicket,
      }}
    >
      {children}
    </TicketContext.Provider>
  );
};

export const useTickets = () => {
  const context = useContext(TicketContext);
  if (context === undefined) {
    throw new Error('useTickets must be used within a TicketProvider');
  }
  return context;
};
