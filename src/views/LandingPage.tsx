import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useTickets } from '../contexts/TicketContext';
import type { Ticket } from '../types';
import {
  PlusCircle,
  Search,
  Send,
  ChevronRight,
  Ticket as TicketIcon,
  User,
  Mail,
  FileText,
  MessageSquare,
  Sparkles,
  CheckCircle,
  Clock,
  History,
  ArrowRight,
  Shield,
  Zap,
  RefreshCw,
} from 'lucide-react';
import { SkeletonHistoryItem } from '../components/SkeletonLoader';

interface LandingPageProps {
  onTicketReady: (ticket: Ticket) => void;
}

type ActiveTab = 'create' | 'track' | 'history';

const CREATION_STEPS = [
  { icon: Sparkles, label: 'Analyzing your issue' },
  { icon: Zap, label: 'Detecting category' },
  { icon: MessageSquare, label: 'Generating AI response' },
];

export const LandingPage: React.FC<LandingPageProps> = ({ onTicketReady }) => {
  const { createNewTicket, lookupTicket, loadAllTickets, creationProgress, loading } =
    useTickets();

  const [activeTab, setActiveTab] = useState<ActiveTab>('create');

  // Create ticket form state
  const [customerName, setCustomerName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [question, setQuestion] = useState('');
  const [createError, setCreateError] = useState('');

  // Track ticket state
  const [ticketId, setTicketId] = useState('');
  const [trackError, setTrackError] = useState('');

  // History state
  const [historyTickets, setHistoryTickets] = useState<Ticket[]>([]);
  const [filterCategory, setFilterCategory] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');
  const [historyLoading, setHistoryLoading] = useState(false);

  // Memoised filtered list to avoid recalculating on every render
  const filteredHistory = useMemo(
    () =>
      historyTickets.filter((t) => {
        if (filterCategory !== 'All' && t.category !== filterCategory) return false;
        if (
          filterStatus === 'Open' &&
          (t.status === 'Resolved' || t.status === 'Closed')
        )
          return false;
        if (
          filterStatus === 'Closed' &&
          t.status !== 'Resolved' &&
          t.status !== 'Closed'
        )
          return false;
        return true;
      }),
    [historyTickets, filterCategory, filterStatus]
  );

  const fetchHistory = useCallback(async () => {
    setHistoryLoading(true);
    try {
      const tickets = await loadAllTickets();
      setHistoryTickets(tickets);
    } finally {
      setHistoryLoading(false);
    }
  }, [loadAllTickets]);

  useEffect(() => {
    if (activeTab === 'history') {
      fetchHistory();
    }
  }, [activeTab, fetchHistory]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError('');

    if (!customerName.trim()) return setCreateError('Please enter your name.');
    if (!email.trim() || !/\S+@\S+\.\S+/.test(email))
      return setCreateError('Please enter a valid email.');
    if (!subject.trim()) return setCreateError('Please enter a subject.');
    if (!question.trim() || question.trim().length < 10)
      return setCreateError('Please describe your issue (at least 10 characters).');

    try {
      const ticket = await createNewTicket(
        customerName.trim(),
        email.trim(),
        subject.trim(),
        question.trim()
      );
      onTicketReady(ticket);
    } catch {
      // Error shown via toast
    }
  };

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setTrackError('');

    const trimmed = ticketId.trim();
    if (!trimmed) return setTrackError('Please enter a ticket number.');

    const ticket = await lookupTicket(trimmed);
    if (ticket) {
      onTicketReady(ticket);
    } else {
      setTrackError('No ticket found with that ID. Please double-check the number.');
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

  const isCreating = creationProgress.active;

  return (
    <div style={mainCardStyle} className="landing-card">
      {/* ─── Tab Bar ─── */}
      <div style={tabBarStyle}>
        <button
          style={{ ...tabButtonStyle, ...(activeTab === 'create' ? tabActiveStyle : {}) }}
          onClick={() => { setActiveTab('create'); setCreateError(''); }}
          id="tab-create"
        >
          <PlusCircle size={15} />
          Create
        </button>
        <button
          style={{ ...tabButtonStyle, ...(activeTab === 'track' ? tabActiveStyle : {}) }}
          onClick={() => { setActiveTab('track'); setTrackError(''); }}
          id="tab-track"
        >
          <Search size={15} />
          Track
        </button>
        <button
          style={{ ...tabButtonStyle, ...(activeTab === 'history' ? tabActiveStyle : {}) }}
          onClick={() => setActiveTab('history')}
          id="tab-history"
        >
          <History size={15} />
          History
        </button>
      </div>

      {/* ─── CREATE TAB ─── */}
      {activeTab === 'create' && (
        <div style={tabContentStyle}>
          {isCreating ? (
            <div style={progressContainerStyle}>
              <div style={progressIconWrapStyle}>
                <Sparkles size={32} color="var(--primary)" className="spin-icon" />
              </div>
              <h3 style={progressTitleStyle}>Processing your ticket...</h3>
              <div style={stepsListStyle}>
                {CREATION_STEPS.map((step, i) => {
                  const Icon = step.icon;
                  const done = i + 1 < creationProgress.step;
                  const active = i + 1 === creationProgress.step;
                  return (
                    <div key={i} style={{ ...stepRowStyle, opacity: done || active ? 1 : 0.3 }}>
                      <div
                        style={{
                          ...stepDotStyle,
                          background: done
                            ? 'var(--status-resolved)'
                            : active
                            ? 'var(--primary)'
                            : 'var(--border-color)',
                        }}
                      >
                        {done ? (
                          <CheckCircle size={12} color="#fff" />
                        ) : (
                          <Icon size={12} color="#fff" />
                        )}
                      </div>
                      <span
                        style={{
                          ...stepTextStyle,
                          color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                        }}
                      >
                        {step.label}
                      </span>
                      {active && <div style={pulsingDotStyle} />}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <form onSubmit={handleCreate} style={formStyle} noValidate>
              <div style={formGridStyle} className="landing-form-grid">
                <div style={formGroupStyle}>
                  <label style={labelStyle} htmlFor="inp-name">
                    <User size={13} /> Name
                  </label>
                  <input
                    id="inp-name"
                    type="text"
                    className="form-input"
                    placeholder="Jane Smith"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    style={inputStyle}
                  />
                </div>

                <div style={formGroupStyle}>
                  <label style={labelStyle} htmlFor="inp-email">
                    <Mail size={13} /> Email
                  </label>
                  <input
                    id="inp-email"
                    type="email"
                    className="form-input"
                    placeholder="jane@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    style={inputStyle}
                  />
                </div>
              </div>

              <div style={formGroupStyle}>
                <label style={labelStyle} htmlFor="inp-subject">
                  <FileText size={13} /> Subject
                </label>
                <input
                  id="inp-subject"
                  type="text"
                  className="form-input"
                  placeholder="e.g. Cannot access my account"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  style={inputStyle}
                />
              </div>

              <div style={formGroupStyle}>
                <label style={labelStyle} htmlFor="inp-question">
                  <MessageSquare size={13} /> Question
                </label>
                <textarea
                  id="inp-question"
                  className="form-input chat-textarea"
                  placeholder="Describe your issue in detail..."
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  style={textareaStyle}
                  rows={4}
                />
                <span style={charCountStyle}>{question.length} chars</span>
              </div>

              {createError && (
                <div style={errorBoxStyle}>
                  <span>{createError}</span>
                </div>
              )}

              <button
                type="submit"
                id="btn-submit-ticket"
                className="btn btn-primary"
                style={submitButtonStyle}
                disabled={isCreating}
              >
                <Send size={16} />
                Submit &amp; Get AI Response
                <ChevronRight size={16} />
              </button>

              <p style={privacyNoteStyle}>
                <Shield size={11} />
                Your ticket is securely stored in our system.
              </p>
            </form>
          )}
        </div>
      )}

      {/* ─── TRACK TAB ─── */}
      {activeTab === 'track' && (
        <div style={tabContentStyle}>
          <div style={trackHeroStyle}>
            <div style={trackIconCircleStyle}>
              <TicketIcon size={28} color="var(--primary)" />
            </div>
            <h3 style={trackTitleStyle}>Track Your Ticket</h3>
            <p style={trackSubtitleStyle}>Enter the ticket number you received.</p>
          </div>

          <form onSubmit={handleTrack} style={trackFormStyle} noValidate>
            <div style={trackInputRowStyle}>
              <div style={{ position: 'relative', flex: 1 }}>
                <TicketIcon
                  size={16}
                  style={{
                    position: 'absolute',
                    left: '14px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-muted)',
                  }}
                />
                <input
                  id="inp-ticket-id"
                  type="text"
                  className="form-input"
                  placeholder="TKT-XXXXXXXX"
                  value={ticketId}
                  onChange={(e) => setTicketId(e.target.value)}
                  style={{
                    ...inputStyle,
                    paddingLeft: '42px',
                    letterSpacing: '0.05em',
                    fontWeight: 600,
                  }}
                  autoComplete="off"
                  spellCheck={false}
                />
              </div>
              <button
                type="submit"
                id="btn-track-ticket"
                className="btn btn-primary"
                style={trackButtonStyle}
                disabled={loading}
              >
                {loading ? (
                  <Clock size={16} className="spin-icon" />
                ) : (
                  <Search size={16} />
                )}
                {loading ? 'Searching...' : 'Find'}
              </button>
            </div>

            {trackError && (
              <div style={errorBoxStyle}>
                <span>{trackError}</span>
              </div>
            )}
          </form>
        </div>
      )}

      {/* ─── HISTORY TAB ─── */}
      {activeTab === 'history' && (
        <div style={{ ...tabContentStyle, padding: '1rem' }}>
          <div style={{ padding: '0.5rem 0.5rem 1rem', textAlign: 'center' }}>
            <h3 style={{ ...trackTitleStyle, fontSize: '1.05rem', marginBottom: '0.2rem' }}>
              All Tickets
            </h3>
            <p style={{ ...trackSubtitleStyle, fontSize: '0.8rem' }}>
              Browse and filter all support tickets
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', padding: '0 0.5rem 1rem', alignItems: 'center' }}>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="form-input"
              style={{ flex: 1, padding: '0.4rem', fontSize: '0.8rem' }}
            >
              <option value="All">All Categories</option>
              <option value="Technical">Technical</option>
              <option value="Billing">Billing</option>
              <option value="Account">Account</option>
              <option value="General">General</option>
            </select>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="form-input"
              style={{ flex: 1, padding: '0.4rem', fontSize: '0.8rem' }}
            >
              <option value="All">All Statuses</option>
              <option value="Open">Open</option>
              <option value="Closed">Closed / Resolved</option>
            </select>
            <button
              onClick={fetchHistory}
              className="btn btn-ghost"
              style={{ flexShrink: 0, padding: '0.4rem' }}
              disabled={historyLoading}
              title="Refresh"
            >
              <RefreshCw size={15} className={historyLoading ? 'spin-icon' : ''} />
            </button>
          </div>

          {historyLoading ? (
            <div style={historyListStyle}>
              {[1, 2, 3].map((i) => (
                <SkeletonHistoryItem key={i} />
              ))}
            </div>
          ) : filteredHistory.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
              <History size={32} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
              <p>No tickets found matching filters.</p>
            </div>
          ) : (
            <div style={historyListStyle} className="custom-scrollbar">
              {filteredHistory.map((ticket) => (
                <div
                  key={ticket.id}
                  style={historyItemStyle}
                  onClick={() => onTicketReady(ticket)}
                  className="history-item"
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      marginBottom: '0.3rem',
                    }}
                  >
                    <span style={historyIdStyle}>{ticket.id}</span>
                    <span
                      className={`badge ${
                        ticket.status === 'Resolved' || ticket.status === 'Closed'
                          ? 'badge-resolved'
                          : 'badge-ai'
                      }`}
                      style={{ fontSize: '0.65rem', padding: '0.15rem 0.4rem' }}
                    >
                      {ticket.status}
                    </span>
                  </div>
                  <h4 style={historySubjectStyle}>{ticket.subject}</h4>
                  
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.6rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <span style={{ fontWeight: 600, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                      <User size={12} />
                      {ticket.customerName}
                    </span>
                    <span>•</span>
                    <span style={{ wordBreak: 'break-all' }} title={ticket.email}>
                      {ticket.email}
                    </span>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginTop: '0.6rem',
                      borderTop: '1px solid var(--border-color)',
                      paddingTop: '0.5rem',
                    }}
                  >
                    <span style={historyDateStyle}>
                      Created: {formatCreatedDate(ticket.createdAt)}
                    </span>
                    <ArrowRight size={14} color="var(--text-muted)" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <style>{`
        .history-item {
          transition: transform 0.2s, background 0.2s;
        }
        .history-item:hover {
          transform: translateY(-2px);
          background: rgba(124,58,237,0.05);
          border-color: rgba(124,58,237,0.3);
        }
        .landing-card {
          animation: fadeInUp 0.4s cubic-bezier(0.4,0,0.2,1) forwards;
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(24px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .spin-icon {
          animation: spin 1.2s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes pulse-dot {
          0%, 100% { opacity: 0.4; transform: scale(0.8); }
          50% { opacity: 1; transform: scale(1.2); }
        }
      `}</style>
    </div>
  );
};

/* ─── Styles ─── */

const mainCardStyle: React.CSSProperties = {
  width: '100%',
  maxWidth: '100%',
  background: 'var(--bg-card)',
  border: '1px solid var(--border-color)',
  borderRadius: '20px',
  boxShadow: 'var(--shadow-lg)',
  backdropFilter: 'blur(16px)',
  overflow: 'hidden',
  zIndex: 1,
  flexShrink: 0,
};

const tabBarStyle: React.CSSProperties = {
  display: 'flex',
  borderBottom: '1px solid var(--border-color)',
  background: 'var(--input-bg)',
};

const tabButtonStyle: React.CSSProperties = {
  flex: 1,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '0.4rem',
  padding: '1rem 0.5rem',
  fontSize: '0.85rem',
  fontWeight: 600,
  fontFamily: 'var(--font-sans)',
  background: 'transparent',
  border: 'none',
  color: 'var(--text-muted)',
  cursor: 'pointer',
  transition: 'all var(--transition-fast)',
  borderBottom: '2px solid transparent',
};

const tabActiveStyle: React.CSSProperties = {
  color: 'var(--primary)',
  borderBottom: '2px solid var(--primary)',
  background: 'rgba(124,58,237,0.04)',
};

const tabContentStyle: React.CSSProperties = {
  padding: '1.75rem',
};

const formStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '1.1rem',
};

const formGridStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: '1rem',
};

const formGroupStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '0.45rem',
  position: 'relative',
};

const labelStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.35rem',
  fontSize: '0.78rem',
  fontWeight: 700,
  color: 'var(--text-secondary)',
  textTransform: 'uppercase',
  letterSpacing: '0.06em',
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  fontSize: '0.92rem',
};

const textareaStyle: React.CSSProperties = {
  width: '100%',
  fontSize: '0.92rem',
  resize: 'none',
  lineHeight: 1.55,
};

const charCountStyle: React.CSSProperties = {
  fontSize: '0.7rem',
  color: 'var(--text-muted)',
  alignSelf: 'flex-end',
  marginTop: '-0.3rem',
};

const errorBoxStyle: React.CSSProperties = {
  padding: '0.75rem 1rem',
  background: 'rgba(239,68,68,0.08)',
  border: '1px solid rgba(239,68,68,0.2)',
  borderRadius: 'var(--radius-sm)',
  color: '#f87171',
  fontSize: '0.85rem',
  fontWeight: 500,
};

const submitButtonStyle: React.CSSProperties = {
  width: '100%',
  padding: '0.85rem 1.5rem',
  fontSize: '0.95rem',
  fontWeight: 700,
  justifyContent: 'center',
  gap: '0.5rem',
  marginTop: '0.25rem',
};

const privacyNoteStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '0.35rem',
  fontSize: '0.72rem',
  color: 'var(--text-muted)',
  textAlign: 'center',
};

// Progress styles
const progressContainerStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  padding: '2rem 1rem',
  gap: '1.5rem',
};

const progressIconWrapStyle: React.CSSProperties = {
  width: '72px',
  height: '72px',
  borderRadius: '50%',
  background: 'rgba(124,58,237,0.12)',
  border: '1px solid rgba(124,58,237,0.25)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const progressTitleStyle: React.CSSProperties = {
  fontFamily: 'var(--font-display)',
  fontSize: '1.1rem',
  fontWeight: 700,
  color: 'var(--text-primary)',
};

const stepsListStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '0.75rem',
  width: '100%',
  maxWidth: '300px',
};

const stepRowStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.75rem',
  transition: 'opacity 0.3s',
};

const stepDotStyle: React.CSSProperties = {
  width: '24px',
  height: '24px',
  borderRadius: '50%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  transition: 'background 0.3s',
};

const stepTextStyle: React.CSSProperties = {
  fontSize: '0.88rem',
  fontWeight: 500,
  transition: 'color 0.3s',
};

const pulsingDotStyle: React.CSSProperties = {
  width: '8px',
  height: '8px',
  borderRadius: '50%',
  background: 'var(--primary)',
  marginLeft: 'auto',
  animation: 'pulse-dot 1s infinite',
};

// Track tab styles
const trackHeroStyle: React.CSSProperties = {
  textAlign: 'center',
  marginBottom: '1.5rem',
};

const trackIconCircleStyle: React.CSSProperties = {
  width: '64px',
  height: '64px',
  borderRadius: '50%',
  background: 'rgba(124,58,237,0.1)',
  border: '1px solid rgba(124,58,237,0.2)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  margin: '0 auto 1rem',
};

const trackTitleStyle: React.CSSProperties = {
  fontFamily: 'var(--font-display)',
  fontSize: '1.2rem',
  fontWeight: 800,
  color: 'var(--text-primary)',
  marginBottom: '0.5rem',
};

const trackSubtitleStyle: React.CSSProperties = {
  fontSize: '0.88rem',
  color: 'var(--text-secondary)',
  lineHeight: 1.5,
};

const trackFormStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '0.75rem',
};

const trackInputRowStyle: React.CSSProperties = {
  display: 'flex',
  gap: '0.75rem',
  alignItems: 'center',
};

const trackButtonStyle: React.CSSProperties = {
  flexShrink: 0,
  padding: '0.75rem 1.25rem',
  fontSize: '0.88rem',
  whiteSpace: 'nowrap',
};

// History Tab Styles
const historyListStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '0.75rem',
  maxHeight: '350px',
  overflowY: 'auto',
  paddingRight: '0.5rem',
};

const historyItemStyle: React.CSSProperties = {
  padding: '1rem',
  background: 'var(--input-bg)',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius-md)',
  cursor: 'pointer',
  display: 'flex',
  flexDirection: 'column',
};

const historyIdStyle: React.CSSProperties = {
  fontFamily: 'monospace',
  fontSize: '0.75rem',
  color: 'var(--primary)',
  fontWeight: 700,
  background: 'rgba(124,58,237,0.1)',
  padding: '0.15rem 0.4rem',
  borderRadius: '4px',
};

const historySubjectStyle: React.CSSProperties = {
  fontSize: '0.9rem',
  fontWeight: 600,
  color: 'var(--text-primary)',
  margin: 0,
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
};

const historyDateStyle: React.CSSProperties = {
  fontSize: '0.75rem',
  color: 'var(--text-muted)',
};
