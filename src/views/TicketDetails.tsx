import React, { useState, useRef, useEffect, memo, useMemo } from 'react';
import type { Ticket, TicketMessage } from '../types';
import { useTickets } from '../contexts/TicketContext';
import { parseMarkdown } from '../utils/markdown';
import {
  Send,
  CheckCircle,
  Clock,
  Tag,
  CornerDownLeft,
  ArrowLeft,
  Bot,
  User,
  X,
} from 'lucide-react';
import { ConfirmModal } from '../components/ConfirmModal';
import { SkeletonChatMessages } from '../components/SkeletonLoader';

interface TicketDetailsProps {
  ticket: Ticket;
  onBackToList?: () => void;
}

// ─── Rendered Markdown for AI messages ───────────────────────
const AIMarkdown: React.FC<{ text: string }> = memo(({ text }) => {
  const html = useMemo(() => parseMarkdown(text), [text]);
  return (
    <div
      className="ai-markdown"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
});

// ─── Memoised single message bubble ──────────────────────────
const MessageBubble = memo(({ message }: { message: TicketMessage }) => {
  const isUser = message.sender === 'User';

  const formatTimestamp = (isoString: string) => {
    try {
      const date = new Date(isoString);
      const day = String(date.getDate()).padStart(2, '0');
      const month = date.toLocaleString('default', { month: 'long' }).toLowerCase();
      const year = date.getFullYear();
      const time = date
        .toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })
        .toLowerCase();
      return `${day} ${month} ${year}, ${time}`;
    } catch {
      return '';
    }
  };

  return (
    <div
      style={{
        ...messageWrapperStyle,
        justifyContent: isUser ? 'flex-end' : 'flex-start',
        alignSelf: isUser ? 'flex-end' : 'flex-start',
      }}
    >
      {!isUser && (
        <div style={aiAvatarStyle}>
          <Bot size={16} />
        </div>
      )}

      <div
        style={{
          ...messageBubbleStyle,
          background: isUser ? 'var(--primary-gradient)' : 'var(--input-bg)',
          border: isUser ? 'none' : '1px solid var(--border-color)',
          borderRadius: isUser ? '14px 14px 2px 14px' : '14px 14px 14px 2px',
          color: isUser ? '#fff' : 'var(--text-primary)',
        }}
      >
        <div style={{ ...messageSenderStyle, color: isUser ? 'rgba(255,255,255,0.75)' : 'var(--text-muted)' }}>
          {isUser ? 'You' : 'AI Assistant'}
        </div>

        {/* AI → render markdown; User → plain text */}
        {isUser ? (
          <div style={messageContentStyle}>{message.message}</div>
        ) : (
          <AIMarkdown text={message.message} />
        )}

        <div style={{ ...messageTimeStyle, color: isUser ? 'rgba(255,255,255,0.6)' : 'var(--text-muted)' }}>
          {formatTimestamp(message.timestamp)}
        </div>
      </div>

      {isUser && (
        <div style={userAvatarStyle}>
          <User size={16} />
        </div>
      )}
    </div>
  );
});

// ─── Streaming AI bubble — word-by-word with live markdown ───
const StreamingBubble = memo(({ text }: { text: string }) => {
  const html = useMemo(() => (text ? parseMarkdown(text) : ''), [text]);

  return (
    <div style={{ ...messageWrapperStyle, justifyContent: 'flex-start', alignSelf: 'flex-start' }}>
      <div style={aiAvatarStyle}>
        <Bot size={16} />
      </div>
      <div
        style={{
          ...messageBubbleStyle,
          background: 'var(--input-bg)',
          border: '1px solid var(--border-color)',
          borderRadius: '14px 14px 14px 2px',
          color: 'var(--text-primary)',
        }}
      >
        <div style={{ ...messageSenderStyle, color: 'var(--text-muted)' }}>AI Assistant</div>

        {text ? (
          <>
            {/* Live markdown render as chunks arrive */}
            <div className="ai-markdown streaming-markdown" dangerouslySetInnerHTML={{ __html: html }} />
            <span className="streaming-cursor-inline" />
          </>
        ) : (
          // Dots while waiting for first chunk
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '4px 0' }}>
            <span style={typingTextStyle}>AI is typing</span>
            <div style={dotsWrapperStyle}>
              <div className="typing-dot" style={{ ...dotStyle, animationDelay: '0ms' }} />
              <div className="typing-dot" style={{ ...dotStyle, animationDelay: '150ms' }} />
              <div className="typing-dot" style={{ ...dotStyle, animationDelay: '300ms' }} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
});

// ─── Main Component ───────────────────────────────────────────
export const TicketDetails: React.FC<TicketDetailsProps> = ({
  ticket: ticketProp,
  onBackToList,
}) => {
  const { sendMessage, resolveCurrentTicket, isAiTyping, streamingText, selectedTicket } =
    useTickets();

  const ticket =
    selectedTicket && selectedTicket.id === ticketProp.id ? selectedTicket : ticketProp;

  const [replyText, setReplyText] = useState('');
  const [isResolveModalOpen, setIsResolveModalOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const scrollToBottom = (smooth = true) => {
    messagesEndRef.current?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' });
  };

  useEffect(() => { scrollToBottom(false); }, []); // instant on first load
  useEffect(() => { scrollToBottom(); }, [ticket.messages.length, isAiTyping, streamingText]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || isAiTyping) return;
    const msg = replyText;
    setReplyText('');
    await sendMessage(ticket.id, msg);
  };

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'Open': return 'badge-open';
      case 'AI Responded': return 'badge-ai';
      case 'Waiting For User': return 'badge-waiting';
      case 'Resolved': return 'badge-resolved';
      default: return 'badge-closed';
    }
  };

  const getCategoryClass = (category: string) => {
    switch (category) {
      case 'Technical': return 'badge-tech';
      case 'Billing': return 'badge-billing';
      case 'Account': return 'badge-account';
      default: return 'badge-general';
    }
  };

  const formatCreatedDate = (isoString: string) => {
    try {
      const date = new Date(isoString);
      const day = String(date.getDate()).padStart(2, '0');
      const month = date.toLocaleString('default', { month: 'long' }).toLowerCase();
      const year = date.getFullYear();
      const time = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true }).toLowerCase();
      return `${day} ${month} ${year}, ${time}`;
    } catch { return ''; }
  };

  const isResolvedOrClosed = ticket.status === 'Resolved' || ticket.status === 'Closed';

  return (
    <div style={containerStyle} className="animate-fade-in">
      <div className="card" style={chatCardStyle}>

        {/* Header */}
        <div style={chatHeaderRowStyle}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', minWidth: 0, flex: 1 }}>
            {onBackToList && (
              <button onClick={onBackToList} style={backButtonStyle} className="btn btn-ghost" title="Back">
                <ArrowLeft size={16} />
                <span className="back-text">Home</span>
              </button>
            )}
            <div style={ticketIdChipStyle}>
              <span style={ticketIdLabelStyle}>Ticket ID</span>
              <span style={ticketIdValueStyle}>{ticket.id}</span>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexShrink: 0 }}>
            {!isResolvedOrClosed && (
              <button onClick={() => setIsResolveModalOpen(true)} className="btn" style={resolveButtonStyle}>
                <CheckCircle size={16} />
                Mark as Resolved
              </button>
            )}
            {onBackToList && (
              <button onClick={onBackToList} style={closeButtonStyle} className="btn btn-ghost">
                <X size={18} />
              </button>
            )}
          </div>
        </div>

        {/* Metadata */}
        <div style={chatMetadataRowStyle}>
          <h2 style={ticketSubjectStyle}>
            <span style={subjectLabelStyle}>Subject:</span> {ticket.subject}
          </h2>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontWeight: 600, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <User size={14} />
              {ticket.customerName}
            </span> 
            <span>•</span>
            <span>{ticket.email}</span>
          </div>
          <div style={metaRowStyle}>
            <div style={metaItemStyle}>
              <Tag size={13} color="var(--text-muted)" />
              <span className={`badge ${getCategoryClass(ticket.category)}`}>{ticket.category}</span>
            </div>
            <div style={metaItemStyle}>
              <Clock size={13} color="var(--text-muted)" />
              <span className={`badge ${getStatusClass(ticket.status)}`}>{ticket.status}</span>
            </div>
            <div style={metaItemStyle}>Created: {formatCreatedDate(ticket.createdAt)}</div>
          </div>
        </div>

        {/* Messages */}
        <div style={chatMessagesContainerStyle} className="custom-scrollbar">
          {ticket.messages.map((message) => (
            <MessageBubble key={message.id} message={message} />
          ))}

          {/* Only shown for the CURRENT streaming response — not old messages */}
          {isAiTyping && <StreamingBubble text={streamingText} />}

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div style={chatInputAreaStyle}>
          {isResolvedOrClosed ? (
            <div style={resolvedNoticeStyle}>
              <CheckCircle size={18} color="var(--status-resolved)" />
              <span>
                This ticket has been marked as <strong>{ticket.status}</strong>. No further replies.
              </span>
            </div>
          ) : (
            <form onSubmit={handleSend} style={inputFormStyle}>
              <textarea
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Type your follow-up message..."
                style={textareaStyle}
                className="chat-textarea"
                disabled={isAiTyping}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(e); }
                }}
              />
              <div style={inputFooterStyle}>
                <span style={enterTipStyle}><CornerDownLeft size={10} /> Enter to send</span>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={sendButtonStyle}
                  disabled={!replyText.trim() || isAiTyping}
                >
                  <Send size={14} />
                  {isAiTyping ? 'AI is typing...' : 'Send'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      <ConfirmModal
        isOpen={isResolveModalOpen}
        title="Mark as Resolved"
        message="Are you sure you want to mark this ticket as resolved? This will archive the conversation."
        confirmText="Yes, resolve & close ticket"
        cancelText="Cancel"
        onConfirm={async () => {
          setIsResolveModalOpen(false);
          await resolveCurrentTicket(ticket.id);
          if (onBackToList) onBackToList();
        }}
        onCancel={() => setIsResolveModalOpen(false)}
        variant="primary"
      />

      <style>{`
        @keyframes dotsPulse {
          0%, 100% { transform: translateY(0); opacity: 0.3; }
          50% { transform: translateY(-4px); opacity: 1; }
        }
        .typing-dot { animation: dotsPulse 1s infinite ease-in-out; }

        @keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }
        .streaming-cursor-inline {
          display: inline-block;
          width: 2px;
          height: 14px;
          background: var(--primary);
          border-radius: 2px;
          margin-left: 2px;
          vertical-align: middle;
          animation: blink 0.8s infinite;
        }

        @media (max-width: 480px) { .back-text { display: none !important; } }
      `}</style>
    </div>
  );
};

// ─── Styles ──────────────────────────────────────────────────

const containerStyle: React.CSSProperties = {
  display: 'flex', flexDirection: 'column', height: '650px', width: '100%',
  background: 'var(--bg-card)', border: '1px solid var(--border-color)',
  borderRadius: '20px', boxShadow: 'var(--shadow-lg)', backdropFilter: 'blur(16px)',
  overflow: 'hidden', zIndex: 1, flexShrink: 0,
};
const chatCardStyle: React.CSSProperties = {
  display: 'flex', flexDirection: 'column', height: '100%', flex: 1, overflow: 'hidden', padding: 0,
};
const chatHeaderRowStyle: React.CSSProperties = {
  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
  padding: '0.75rem 1.25rem', borderBottom: '1px solid var(--border-color)',
  background: 'var(--input-bg)', gap: '0.75rem', flexWrap: 'wrap', minHeight: '52px',
};
const backButtonStyle: React.CSSProperties = {
  display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.5rem 0.75rem',
  fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', cursor: 'pointer',
  background: 'none', border: 'none', borderRadius: 'var(--radius-sm)',
};
const closeButtonStyle: React.CSSProperties = {
  display: 'flex', alignItems: 'center', justifyContent: 'center', width: '32px', height: '32px',
  borderRadius: '50%', cursor: 'pointer', color: 'var(--text-secondary)', background: 'none', border: 'none', padding: 0,
};
const chatMetadataRowStyle: React.CSSProperties = {
  padding: '0.75rem 1.25rem 0.5rem 1.25rem', borderBottom: '1px solid var(--border-color)',
  display: 'flex', flexDirection: 'column', gap: '0.35rem',
};
const ticketIdChipStyle: React.CSSProperties = {
  display: 'inline-flex', alignItems: 'center', background: 'rgba(124, 58, 237, 0.08)',
  border: '1px solid rgba(124, 58, 237, 0.2)', borderRadius: '16px', padding: '0.2rem 0.6rem',
};
const ticketIdLabelStyle: React.CSSProperties = {
  fontSize: '0.65rem', fontWeight: 600, textTransform: 'uppercase', color: 'var(--text-secondary)',
  marginRight: '0.35rem', letterSpacing: '0.03em',
};
const ticketIdValueStyle: React.CSSProperties = {
  fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary)', fontFamily: 'var(--font-display)', letterSpacing: '0.05em',
};
const ticketSubjectStyle: React.CSSProperties = {
  fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', flexWrap: 'wrap',
};
const subjectLabelStyle: React.CSSProperties = {
  fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.03em', marginRight: '0.5rem',
};
const metaRowStyle: React.CSSProperties = {
  display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap',
};
const metaItemStyle: React.CSSProperties = {
  display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.75rem', color: 'var(--text-muted)',
};
const resolveButtonStyle: React.CSSProperties = {
  fontSize: '0.82rem', padding: '0.45rem 0.9rem',
  background: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(16, 185, 129, 0.3)',
  color: 'var(--status-resolved)', fontWeight: 600,
  display: 'inline-flex', alignItems: 'center', gap: '0.4rem', whiteSpace: 'nowrap',
};
const chatMessagesContainerStyle: React.CSSProperties = {
  flex: 1, overflowY: 'auto', padding: '1.5rem',
  display: 'flex', flexDirection: 'column', gap: '1.25rem',
};
const messageWrapperStyle: React.CSSProperties = {
  display: 'flex', alignItems: 'flex-end', gap: '0.75rem', maxWidth: '95%', width: 'auto',
};
const aiAvatarStyle: React.CSSProperties = {
  width: '30px', height: '30px', borderRadius: '50%',
  background: 'rgba(139, 92, 246, 0.15)', border: '1px solid rgba(139, 92, 246, 0.3)',
  color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center',
  flexShrink: 0, boxShadow: '0 0 8px rgba(139, 92, 246, 0.2)',
};
const userAvatarStyle: React.CSSProperties = {
  width: '30px', height: '30px', borderRadius: '50%',
  background: 'rgba(255, 255, 255, 0.08)', border: '1px solid rgba(255, 255, 255, 0.15)',
  color: 'var(--text-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
};
const messageBubbleStyle: React.CSSProperties = {
  padding: '0.85rem 1.15rem', display: 'flex', flexDirection: 'column', gap: '0.25rem',
  maxWidth: 'calc(100% - 38px)', wordBreak: 'break-word',
};
const messageSenderStyle: React.CSSProperties = {
  fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.03em',
};
const messageContentStyle: React.CSSProperties = {
  fontSize: '0.9rem', lineHeight: 1.5, whiteSpace: 'pre-wrap',
};
const messageTimeStyle: React.CSSProperties = {
  fontSize: '0.65rem', alignSelf: 'flex-end', marginTop: '4px',
};
const typingTextStyle: React.CSSProperties = {
  fontSize: '0.8rem', color: 'var(--text-muted)',
};
const dotsWrapperStyle: React.CSSProperties = {
  display: 'flex', alignItems: 'center', gap: '3px', height: '8px',
};
const dotStyle: React.CSSProperties = {
  width: '4px', height: '4px', borderRadius: '50%', background: 'var(--primary)',
};
const chatInputAreaStyle: React.CSSProperties = {
  borderTop: '1px solid var(--border-color)', padding: '1.25rem 1.5rem',
};
const resolvedNoticeStyle: React.CSSProperties = {
  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
  padding: '0.75rem', background: 'rgba(16, 185, 129, 0.08)',
  border: '1px solid rgba(16, 185, 129, 0.15)', borderRadius: 'var(--radius-sm)',
  color: 'var(--text-secondary)', fontSize: '0.85rem', textAlign: 'center',
};
const inputFormStyle: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: '0.75rem' };
const textareaStyle: React.CSSProperties = {
  width: '100%', background: 'var(--input-bg)', border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius-sm)', padding: '0.75rem 1rem', color: 'var(--text-primary)',
  fontSize: '0.9rem', outline: 'none', fontFamily: 'var(--font-sans)', resize: 'none',
  height: '72px', lineHeight: 1.4, transition: 'all var(--transition-fast)',
};
const inputFooterStyle: React.CSSProperties = { display: 'flex', justifyContent: 'space-between', alignItems: 'center' };
const enterTipStyle: React.CSSProperties = {
  fontSize: '0.75rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '0.25rem',
};
const sendButtonStyle: React.CSSProperties = { padding: '0.5rem 1.25rem', fontSize: '0.85rem' };
