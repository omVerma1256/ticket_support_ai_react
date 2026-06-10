import React, { useState } from "react";
import { useTickets } from "../contexts/TicketContext";
import { Sparkles, MessageSquarePlus, RefreshCw, CheckCircle } from "lucide-react";

interface CreateTicketProps {
  setCurrentTab: (tab: string) => void;
}

export const CreateTicket: React.FC<CreateTicketProps> = ({ setCurrentTab }) => {
  const { createNewTicket, creationProgress, selectTicket } = useTickets();
  const [subject, setSubject] = useState("");
  const [question, setQuestion] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!subject.trim()) {
      setError("Please provide a subject line.");
      return;
    }
    if (!question.trim()) {
      setError("Please describe your question or issue in detail.");
      return;
    }

    try {
      const newTicket = await createNewTicket(subject, question);
      // Select the newly created ticket
      await selectTicket(newTicket.id);
      // Switch tab to Tickets (which will display the detailed view)
      setCurrentTab("tickets");
    } catch (err: any) {
      setError(err.message || "Something went wrong while submitting the ticket.");
    }
  };

  // If AI is processing, show a premium loading experience
  if (creationProgress.active) {
    const currentStep = creationProgress.step;

    return (
      <div style={loadingContainerStyle} className="animate-fade-in card">
        <div style={loadingWrapperStyle}>
          <div style={pulseCircleStyle}>
            <Sparkles size={36} color="var(--primary)" style={pulseIconStyle} />
          </div>
          <h2 style={loadingTitleStyle}>Processing Ticket</h2>
          <p style={loadingSubtitleStyle}>Our AI Support Agent is reviewing your submission...</p>

          <div style={stepsListStyle}>
            <div style={{ ...stepItemStyle, opacity: currentStep >= 1 ? 1 : 0.4 }}>
              {currentStep > 1 ? (
                <CheckCircle size={18} color="var(--status-resolved)" style={{ flexShrink: 0 }} />
              ) : currentStep === 1 ? (
                <RefreshCw size={18} color="var(--primary)" className="spin-icon" style={{ flexShrink: 0 }} />
              ) : (
                <div style={bulletStyle} />
              )}
              <span style={{ fontWeight: currentStep === 1 ? 600 : 400 }}>Analyzing Issue details...</span>
            </div>

            <div style={{ ...stepItemStyle, opacity: currentStep >= 2 ? 1 : 0.4 }}>
              {currentStep > 2 ? (
                <CheckCircle size={18} color="var(--status-resolved)" style={{ flexShrink: 0 }} />
              ) : currentStep === 2 ? (
                <RefreshCw size={18} color="var(--primary)" className="spin-icon" style={{ flexShrink: 0 }} />
              ) : (
                <div style={bulletStyle} />
              )}
              <span style={{ fontWeight: currentStep === 2 ? 600 : 400 }}>Classifying ticket category...</span>
            </div>

            <div style={{ ...stepItemStyle, opacity: currentStep >= 3 ? 1 : 0.4 }}>
              {currentStep === 3 ? (
                <RefreshCw size={18} color="var(--primary)" className="spin-icon" style={{ flexShrink: 0 }} />
              ) : (
                <div style={bulletStyle} />
              )}
              <span style={{ fontWeight: currentStep === 3 ? 600 : 400 }}>Generating initial AI response...</span>
            </div>
          </div>

          <div style={progressBarContainerStyle}>
            <div
              style={{
                ...progressBarFillStyle,
                width: currentStep === 1 ? "33%" : currentStep === 2 ? "66%" : "95%",
              }}
            />
          </div>
          <span style={stepTextStyle}>{creationProgress.text}</span>
        </div>
      </div>
    );
  }

  return (
    <div style={containerStyle} className="animate-fade-in">
      <header style={headerStyle}>
        <h1 className="title-large">Submit Support Request</h1>
        <p className="text-muted">
          Provide details of your problem. Our automated agent will categorize your ticket and give you an immediate solution.
        </p>
      </header>

      <div className="card" style={cardStyle}>
        <div style={cardHeaderStyle}>
          <MessageSquarePlus size={22} color="var(--primary)" />
          <h3 style={cardTitleStyle}>New Support Ticket</h3>
        </div>

        {error && <div style={errorStyle}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="ticket-subject">
              Subject
            </label>
            <input
              id="ticket-subject"
              type="text"
              className="form-input"
              placeholder="e.g. Unable to login or Payment failed"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              style={inputStyle}
            />
            <span style={inputHelperStyle}>Give a short, clear description of the core issue.</span>
          </div>

          <div className="form-group" style={{ marginTop: "1.5rem" }}>
            <label className="form-label" htmlFor="ticket-question">
              Support Question / Issue Description
            </label>
            <textarea
              id="ticket-question"
              className="form-input"
              placeholder="Please provide steps to reproduce, what you expected, and what happened instead..."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              style={textareaStyle}
            />
            <span style={inputHelperStyle}>
              Be as detailed as possible so the AI agent can diagnose the issue accurately.
            </span>
          </div>

          <div style={buttonContainerStyle}>
            <button type="submit" className="btn btn-primary" style={submitBtnStyle}>
              <Sparkles size={16} />
              Submit Ticket & Ask AI
            </button>
          </div>
        </form>
      </div>

      {/* Styled spin animation via CSS-in-JS rules embedded in style */}
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        .spin-icon {
          animation: spin 1.5s linear infinite;
        }
      `}</style>
    </div>
  );
};

const containerStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "1.5rem",
  maxWidth: "800px",
  margin: "0 auto",
  width: "100%",
};

const headerStyle: React.CSSProperties = {
  marginBottom: "0.5rem",
};

const cardStyle: React.CSSProperties = {
  padding: "2rem",
};

const cardHeaderStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: "0.75rem",
  marginBottom: "2rem",
  borderBottom: "1px solid var(--border-color)",
  paddingBottom: "1rem",
};

const cardTitleStyle: React.CSSProperties = {
  fontSize: "1.2rem",
  fontWeight: 700,
};

const errorStyle: React.CSSProperties = {
  background: "rgba(239, 68, 68, 0.1)",
  border: "1px solid rgba(239, 68, 68, 0.2)",
  borderRadius: "var(--radius-sm)",
  padding: "0.75rem 1rem",
  color: "#f87171",
  fontSize: "0.85rem",
  marginBottom: "1.5rem",
};

const inputStyle: React.CSSProperties = {
  fontSize: "1rem",
  padding: "0.85rem 1rem",
};

const textareaStyle: React.CSSProperties = {
  fontSize: "1rem",
  padding: "0.85rem 1rem",
  minHeight: "180px",
  resize: "vertical",
  lineHeight: 1.5,
};

const inputHelperStyle: React.CSSProperties = {
  fontSize: "0.8rem",
  color: "var(--text-muted)",
  marginTop: "2px",
};

const buttonContainerStyle: React.CSSProperties = {
  display: "flex",
  justifyContent: "flex-end",
  marginTop: "2rem",
  borderTop: "1px solid var(--border-color)",
  paddingTop: "1.5rem",
};

const submitBtnStyle: React.CSSProperties = {
  padding: "0.85rem 2rem",
  fontSize: "1rem",
};

/* AI Processing styles */
const loadingContainerStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  minHeight: "450px",
  maxWidth: "600px",
  margin: "4rem auto",
  padding: "3rem",
  textAlign: "center",
};

const loadingWrapperStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  width: "100%",
};

const pulseCircleStyle: React.CSSProperties = {
  width: "80px",
  height: "80px",
  borderRadius: "50%",
  background: "rgba(139, 92, 246, 0.1)",
  border: "1px solid rgba(139, 92, 246, 0.2)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  marginBottom: "1.5rem",
  position: "relative",
  animation: "pulse 2s infinite ease-in-out",
};

const pulseIconStyle: React.CSSProperties = {
  filter: "drop-shadow(0 0 8px rgba(139, 92, 246, 0.5))",
};

const loadingTitleStyle: React.CSSProperties = {
  fontSize: "1.5rem",
  fontWeight: 800,
  fontFamily: "var(--font-display)",
  marginBottom: "0.5rem",
};

const loadingSubtitleStyle: React.CSSProperties = {
  fontSize: "0.9rem",
  color: "var(--text-secondary)",
  marginBottom: "2rem",
  maxWidth: "400px",
};

const stepsListStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "1rem",
  width: "100%",
  maxWidth: "320px",
  margin: "0 auto 2rem auto",
  textAlign: "left",
};

const stepItemStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: "0.85rem",
  fontSize: "0.9rem",
  color: "var(--text-primary)",
  transition: "opacity var(--transition-normal)",
};

const bulletStyle: React.CSSProperties = {
  width: "8px",
  height: "8px",
  borderRadius: "50%",
  background: "var(--text-muted)",
  marginLeft: "5px",
  marginRight: "5px",
  flexShrink: 0,
};

const progressBarContainerStyle: React.CSSProperties = {
  width: "100%",
  maxWidth: "320px",
  height: "4px",
  background: "rgba(255, 255, 255, 0.05)",
  borderRadius: "10px",
  overflow: "hidden",
  marginBottom: "0.75rem",
};

const progressBarFillStyle: React.CSSProperties = {
  height: "100%",
  background: "var(--primary-gradient)",
  borderRadius: "10px",
  transition: "width var(--transition-slow)",
};

const stepTextStyle: React.CSSProperties = {
  fontSize: "0.85rem",
  fontWeight: 600,
  color: "var(--primary)",
  textTransform: "uppercase",
  letterSpacing: "0.05em",
};
