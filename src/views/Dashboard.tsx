import React from "react";
import { useTickets } from "../contexts/TicketContext";
import { useAuth } from "../contexts/AuthContext";
import { StatCard } from "../components/StatCard";
import { MessageSquare, Cpu, CreditCard, UserCheck, HelpCircle, PlusCircle, ArrowRight } from "lucide-react";
import type { Ticket } from "../types";

interface DashboardProps {
  setCurrentTab: (tab: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ setCurrentTab }) => {
  const { user } = useAuth();
  const { tickets, selectTicket } = useTickets();

  // Calculate stats
  const totalTickets = tickets.length;
  const techTickets = tickets.filter((t) => t.category === "Technical").length;
  const billingTickets = tickets.filter((t) => t.category === "Billing").length;
  const accountTickets = tickets.filter((t) => t.category === "Account").length;
  const generalTickets = tickets.filter((t) => t.category === "General").length;

  const recentTickets = tickets.slice(0, 3); // Tickets are already sorted by updatedAt descending

  const handleTicketClick = async (ticket: Ticket) => {
    await selectTicket(ticket.id);
    setCurrentTab("tickets");
  };

  const getStatusClass = (status: string) => {
    switch (status) {
      case "Open":
        return "badge-open";
      case "AI Responded":
        return "badge-ai";
      case "Waiting For User":
        return "badge-waiting";
      case "Resolved":
        return "badge-resolved";
      case "Closed":
      default:
        return "badge-closed";
    }
  };

  const getCategoryClass = (category: string) => {
    switch (category) {
      case "Technical":
        return "badge-tech";
      case "Billing":
        return "badge-billing";
      case "Account":
        return "badge-account";
      case "General":
      default:
        return "badge-general";
    }
  };

  return (
    <div className="animate-fade-in" style={containerStyle}>
      <header style={headerStyle}>
        <div>
          <h1 className="title-large">Welcome back, {user?.fullName || "User"}</h1>
          <p className="text-muted" style={{ fontSize: "0.95rem" }}>
            Here is a summary of your active support requests. All tickets are automatically analyzed and answered by our AI Assistant.
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setCurrentTab("create")}>
          <PlusCircle size={18} />
          Create Support Ticket
        </button>
      </header>

      {/* Grid of StatCards */}
      <section style={statsGridStyle}>
        <StatCard
          title="Total Tickets"
          value={totalTickets}
          icon={<MessageSquare size={20} />}
          color="var(--primary)"
        />
        <StatCard
          title="Technical"
          value={techTickets}
          icon={<Cpu size={20} />}
          color="var(--cat-tech)"
        />
        <StatCard
          title="Billing"
          value={billingTickets}
          icon={<CreditCard size={20} />}
          color="var(--cat-billing)"
        />
        <StatCard
          title="Account"
          value={accountTickets}
          icon={<UserCheck size={20} />}
          color="var(--cat-account)"
        />
        <StatCard
          title="General"
          value={generalTickets}
          icon={<HelpCircle size={20} />}
          color="var(--cat-general)"
        />
      </section>

      {/* Main layout splitting quick options and recent activity */}
      <div style={layoutGridStyle}>
        {/* Recent Tickets Section */}
        <div className="card" style={{ flex: 2 }}>
          <div style={sectionHeaderStyle}>
            <h3 style={sectionTitleStyle}>Recent Activity</h3>
            {tickets.length > 0 && (
              <button
                onClick={() => setCurrentTab("tickets")}
                style={viewAllButtonStyle}
              >
                View all tickets <ArrowRight size={14} />
              </button>
            )}
          </div>

          {recentTickets.length === 0 ? (
            <div style={emptyRecentStyle}>
              <MessageSquare size={32} color="var(--text-muted)" style={{ marginBottom: "0.75rem" }} />
              <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)" }}>
                No support tickets found. Create your first ticket to get started.
              </p>
            </div>
          ) : (
            <div style={recentListStyle}>
              {recentTickets.map((ticket) => (
                <div
                  key={ticket.id}
                  onClick={() => handleTicketClick(ticket)}
                  style={recentCardStyle}
                  className="recent-ticket-row"
                >
                  <div style={recentLeftStyle}>
                    <span style={ticketIdStyle}>{ticket.id}</span>
                    <span style={recentSubjectStyle}>{ticket.subject}</span>
                    <div style={recentBadgesStyle}>
                      <span className={`badge ${getCategoryClass(ticket.category)}`}>
                        {ticket.category}
                      </span>
                      <span className={`badge ${getStatusClass(ticket.status)}`}>
                        {ticket.status}
                      </span>
                    </div>
                  </div>
                  <div style={recentRightStyle}>
                    <span style={dateStyle}>
                      Updated {new Date(ticket.updatedAt).toLocaleDateString()}
                    </span>
                    <ArrowRight size={16} className="arrow-icon" style={{ opacity: 0.5 }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Support Guide Quick info */}
        <div className="card" style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div>
            <h3 style={{ ...sectionTitleStyle, marginBottom: "1rem" }}>AI Assistant Capabilities</h3>
            <p style={guideTextStyle}>
              Our AI Assistant is running 24/7 to solve your problems. It can:
            </p>
            <ul style={guideListStyle}>
              <li>Instantly diagnose common login and login credential issues.</li>
              <li>Provide invoice review information, check pending Stripe authorizations, and guide refund processes.</li>
              <li>Help update security rules and profile details.</li>
              <li>Escalate issues if you are not satisfied with the answers.</li>
            </ul>
          </div>
          <div style={guideFooterStyle}>
            <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
              Average response time: &lt; 5 seconds
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

const containerStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "2rem",
};

const headerStyle: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "flex-start",
  gap: "1.5rem",
  flexWrap: "wrap",
};

const statsGridStyle: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
  gap: "1rem",
  width: "100%",
};

const layoutGridStyle: React.CSSProperties = {
  display: "flex",
  gap: "1.5rem",
  flexWrap: "wrap",
};

const sectionHeaderStyle: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: "1.5rem",
};

const sectionTitleStyle: React.CSSProperties = {
  fontSize: "1.1rem",
  fontWeight: 700,
  color: "var(--text-primary)",
};

const viewAllButtonStyle: React.CSSProperties = {
  background: "none",
  border: "none",
  color: "var(--primary)",
  fontSize: "0.85rem",
  fontWeight: 600,
  cursor: "pointer",
  display: "inline-flex",
  alignItems: "center",
  gap: "0.25rem",
  padding: 0,
};

const emptyRecentStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  padding: "3rem 1rem",
  textAlign: "center",
  background: "rgba(255, 255, 255, 0.01)",
  borderRadius: "var(--radius-sm)",
  border: "1px dashed var(--border-color)",
};

const recentListStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "0.75rem",
};

const recentCardStyle: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  padding: "1rem",
  borderRadius: "var(--radius-sm)",
  background: "rgba(255, 255, 255, 0.02)",
  border: "1px solid var(--border-color)",
  cursor: "pointer",
  transition: "all var(--transition-fast)",
};

const recentLeftStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "0.35rem",
  minWidth: 0,
};

const ticketIdStyle: React.CSSProperties = {
  fontSize: "0.75rem",
  fontWeight: 700,
  color: "var(--primary)",
  fontFamily: "var(--font-display)",
};

const recentSubjectStyle: React.CSSProperties = {
  fontSize: "0.95rem",
  fontWeight: 600,
  color: "var(--text-primary)",
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
};

const recentBadgesStyle: React.CSSProperties = {
  display: "flex",
  gap: "0.5rem",
  marginTop: "0.15rem",
};

const recentRightStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: "0.75rem",
  color: "var(--text-secondary)",
  flexShrink: 0,
};

const dateStyle: React.CSSProperties = {
  fontSize: "0.8rem",
};

const guideTextStyle: React.CSSProperties = {
  fontSize: "0.9rem",
  color: "var(--text-secondary)",
  marginBottom: "1rem",
};

const guideListStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "0.75rem",
  paddingLeft: "1.25rem",
  fontSize: "0.85rem",
  color: "var(--text-secondary)",
  lineHeight: 1.4,
};

const guideFooterStyle: React.CSSProperties = {
  marginTop: "2rem",
  borderTop: "1px solid var(--border-color)",
  paddingTop: "0.75rem",
  textAlign: "right",
};
