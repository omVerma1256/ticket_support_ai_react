import React, { useState } from "react";
import { useTickets } from "../contexts/TicketContext";
import { Search, Calendar, MessageSquare, PlusCircle, ArrowRight, X, Tag, Activity, ListFilter } from "lucide-react";
import type { Ticket, TicketCategory, TicketStatus } from "../types";

interface TicketListProps {
  onSelectTicket: (ticket: Ticket) => void;
  selectedTicketId?: string;
  onCreateTicketClick: () => void;
  isSplitView?: boolean;
}

export const TicketList: React.FC<TicketListProps> = ({
  onSelectTicket,
  selectedTicketId,
  onCreateTicketClick,
  isSplitView = false,
}) => {
  const { tickets, loading } = useTickets();
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<TicketCategory | "All">("All");
  const [selectedStatus, setSelectedStatus] = useState<TicketStatus | "All">("All");

  const categories: (TicketCategory | "All")[] = ["All", "Technical", "Billing", "Account", "General"];
  const statuses: (TicketStatus | "All")[] = ["All", "Open", "AI Responded", "Waiting For User", "Resolved", "Closed"];

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "Technical": return "var(--cat-tech)";
      case "Billing": return "var(--cat-billing)";
      case "Account": return "var(--cat-account)";
      case "General": return "var(--cat-general)";
      default: return "transparent";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Open": return "var(--status-open)";
      case "AI Responded": return "var(--status-ai)";
      case "Waiting For User": return "var(--status-waiting)";
      case "Resolved": return "var(--status-resolved)";
      case "Closed": return "var(--status-closed)";
      default: return "transparent";
    }
  };

  // Filter logic
  const filteredTickets = tickets.filter((ticket) => {
    const matchesSearch =
      ticket.subject.toLowerCase().includes(search.toLowerCase()) ||
      ticket.question.toLowerCase().includes(search.toLowerCase()) ||
      ticket.category.toLowerCase().includes(search.toLowerCase());

    const matchesCategory = selectedCategory === "All" || ticket.category === selectedCategory;
    const matchesStatus = selectedStatus === "All" || ticket.status === selectedStatus;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const getStatusClass = (status: TicketStatus) => {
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

  const getCategoryClass = (category: TicketCategory) => {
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

  const clearFilters = () => {
    setSearch("");
    setSelectedCategory("All");
    setSelectedStatus("All");
  };

  if (loading && tickets.length === 0) {
    return (
      <div style={loadingContainerStyle}>
        <div className="skeleton" style={{ width: "100%", height: "80px", marginBottom: "1rem" }} />
        <div className="skeleton" style={{ width: "100%", height: "120px", marginBottom: "1rem" }} />
        <div className="skeleton" style={{ width: "100%", height: "120px" }} />
      </div>
    );
  }

  // Base state: user has never created any tickets
  if (tickets.length === 0) {
    return (
      <div className="animate-fade-in card" style={emptyStateContainerStyle}>
        <div style={illustrationWrapperStyle}>
          <MessageSquare size={48} color="var(--primary)" />
        </div>
        <h2 style={emptyTitleStyle}>You haven't created any support tickets yet.</h2>
        <p style={emptySubtitleStyle}>
          Need help? Submit a ticket and our AI Assistant will help you troubleshoot instantly.
        </p>
        <button className="btn btn-primary" onClick={onCreateTicketClick} style={{ marginTop: "1rem" }}>
          <PlusCircle size={16} />
          Create Your First Ticket
        </button>
      </div>
    );
  }

  return (
    <div 
      style={{
        ...listContainerStyle,
        height: isSplitView ? "100%" : "auto",
        overflow: isSplitView ? "hidden" : "visible",
      }} 
      className="animate-fade-in"
    >
      {/* Search and Filters panel */}
      <div className="card" style={filtersCardStyle}>
        <div style={filterHeaderStyle}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <ListFilter size={16} color="var(--primary)" />
            <h3 style={filterTitleStyle}>Filter Tickets</h3>
          </div>
          {(search || selectedCategory !== "All" || selectedStatus !== "All") && (
            <button onClick={clearFilters} style={clearAllFiltersStyle}>
              Reset Filters
            </button>
          )}
        </div>

        <div style={searchRowStyle}>
          <div style={searchWrapperStyle} className="search-input-wrapper">
            <Search size={18} style={searchIconStyle} />
            <input
              type="text"
              className="form-input search-input-field"
              placeholder="Search tickets..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={searchInputStyle}
            />
            {search && (
              <button onClick={() => setSearch("")} style={clearSearchButtonStyle}>
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Filter Pills */}
        <div style={filtersColStyle}>
          <div style={filterLabelRowStyle}>
            <Tag size={13} color="var(--text-secondary)" />
            <span style={filterLabelStyle}>Category</span>
          </div>
          <div style={pillsContainerStyle}>
            {categories.map((cat) => {
              const isActive = selectedCategory === cat;
              const dotColor = getCategoryColor(cat);
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`filter-pill ${isActive ? "active" : ""}`}
                  style={pillStyle}
                >
                  {cat !== "All" && (
                    <span 
                      style={{ 
                        width: "8px", 
                        height: "8px", 
                        borderRadius: "50%", 
                        background: dotColor, 
                        display: "inline-block",
                        marginRight: "6px",
                        border: isActive ? "1px solid #fff" : "none",
                        transition: "all var(--transition-fast)"
                      }} 
                    />
                  )}
                  {cat}
                </button>
              );
            })}
          </div>

          <div style={{ ...filterLabelRowStyle, marginTop: "0.75rem" }}>
            <Activity size={13} color="var(--text-secondary)" />
            <span style={filterLabelStyle}>Status</span>
          </div>
          <div style={pillsContainerStyle}>
            {statuses.map((stat) => {
              const isActive = selectedStatus === stat;
              const dotColor = getStatusColor(stat);
              return (
                <button
                  key={stat}
                  onClick={() => setSelectedStatus(stat)}
                  className={`filter-pill ${isActive ? "active" : ""}`}
                  style={pillStyle}
                >
                  {stat !== "All" && (
                    <span 
                      style={{ 
                        width: "8px", 
                        height: "8px", 
                        borderRadius: "50%", 
                        background: dotColor, 
                        display: "inline-block",
                        marginRight: "6px",
                        border: isActive ? "1px solid #fff" : "none",
                        transition: "all var(--transition-fast)"
                      }} 
                    />
                  )}
                  {stat}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Ticket Cards List */}
      <div 
        style={{
          ...ticketsListStyle,
          flex: isSplitView ? 1 : "initial",
          overflowY: isSplitView ? "auto" : "visible",
        }}
      >
        <div style={resultsCountStyle}>
          Showing {filteredTickets.length} of {tickets.length} tickets
        </div>

        {filteredTickets.length === 0 ? (
          <div className="card" style={noResultsStyle}>
            <Search size={32} color="var(--text-muted)" style={{ marginBottom: "0.5rem" }} />
            <h4 style={{ fontWeight: 600, color: "var(--text-primary)" }}>No matching tickets found</h4>
            <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginTop: "0.25rem" }}>
              Try adjusting your search filters or text query.
            </p>
          </div>
        ) : (
          filteredTickets.map((ticket) => {
            const isSelected = selectedTicketId === ticket.id;
            return (
              <div
                key={ticket.id}
                onClick={() => onSelectTicket(ticket)}
                className={`card ticket-list-card ${isSelected ? "selected" : ""}`}
                style={{
                  ...ticketCardStyle,
                  borderColor: isSelected ? "var(--primary)" : "var(--border-color)",
                  background: isSelected ? "var(--bg-card-hover)" : "var(--bg-card)",
                }}
              >
                <div style={cardTopStyle}>
                  <span style={idStyle}>{ticket.id}</span>
                  <div style={cardBadgesStyle}>
                    <span className={`badge ${getCategoryClass(ticket.category)}`}>
                      {ticket.category}
                    </span>
                    <span className={`badge ${getStatusClass(ticket.status)}`}>
                      {ticket.status}
                    </span>
                  </div>
                </div>

                <h3 style={subjectStyle}>{ticket.subject}</h3>
                <p style={descPreviewStyle}>{ticket.question}</p>

                <div style={cardBottomStyle}>
                  <div style={dateWrapperStyle}>
                    <Calendar size={12} color="var(--text-muted)" />
                    <span style={dateStyle}>
                      Opened: {new Date(ticket.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div style={dateWrapperStyle}>
                    <Calendar size={12} color="var(--text-muted)" />
                    <span style={dateStyle}>
                      Updated: {new Date(ticket.updatedAt).toLocaleDateString()}
                    </span>
                  </div>
                  <ArrowRight size={14} className="arrow-indicator" style={arrowStyle} />
                </div>
              </div>
            );
          })
        )}
      </div>

      <style>{`
        .ticket-list-card {
          cursor: pointer;
          transition: all var(--transition-fast);
        }
        .ticket-list-card:hover {
          transform: translateX(3px);
        }
        .ticket-list-card.selected {
          box-shadow: 0 0 15px rgba(139, 92, 246, 0.2);
        }
      `}</style>
    </div>
  );
};

const listContainerStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "1rem",
  width: "100%",
};

const loadingContainerStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  width: "100%",
  padding: "1rem",
};

const emptyStateContainerStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  textAlign: "center",
  padding: "4rem 2rem",
  maxWidth: "600px",
  margin: "2rem auto",
};

const illustrationWrapperStyle: React.CSSProperties = {
  width: "80px",
  height: "80px",
  borderRadius: "50%",
  background: "rgba(139, 92, 246, 0.1)",
  border: "1px solid rgba(139, 92, 246, 0.2)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  marginBottom: "1.5rem",
};

const emptyTitleStyle: React.CSSProperties = {
  fontSize: "1.35rem",
  fontWeight: 700,
  marginBottom: "0.5rem",
};

const emptySubtitleStyle: React.CSSProperties = {
  fontSize: "0.9rem",
  color: "var(--text-secondary)",
  maxWidth: "400px",
  marginBottom: "1.5rem",
};

const filtersCardStyle: React.CSSProperties = {
  padding: "1.25rem",
  display: "flex",
  flexDirection: "column",
  gap: "1rem",
};

const filterHeaderStyle: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  borderBottom: "1px solid var(--border-color)",
  paddingBottom: "0.75rem",
  marginBottom: "0.25rem",
};

const filterTitleStyle: React.CSSProperties = {
  fontSize: "0.95rem",
  fontWeight: 700,
  color: "var(--text-primary)",
};

const searchRowStyle: React.CSSProperties = {
  display: "flex",
  width: "100%",
};

const searchWrapperStyle: React.CSSProperties = {
  position: "relative",
  display: "flex",
  alignItems: "center",
  width: "100%",
};

const searchIconStyle: React.CSSProperties = {
  position: "absolute",
  left: "12px",
  color: "var(--text-muted)",
};

const searchInputStyle: React.CSSProperties = {
  width: "100%",
  paddingLeft: "38px",
  paddingRight: "36px",
  fontSize: "0.9rem",
};

const clearSearchButtonStyle: React.CSSProperties = {
  position: "absolute",
  right: "12px",
  background: "rgba(255,255,255,0.05)",
  border: "none",
  color: "var(--text-secondary)",
  borderRadius: "50%",
  padding: "4px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  cursor: "pointer",
};

const filtersColStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "0.5rem",
};

const filterLabelRowStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: "0.35rem",
};

const filterLabelStyle: React.CSSProperties = {
  fontSize: "0.75rem",
  fontWeight: 600,
  color: "var(--text-secondary)",
  textTransform: "uppercase",
  letterSpacing: "0.05em",
};

const pillsContainerStyle: React.CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  gap: "0.5rem",
};

const pillStyle: React.CSSProperties = {
  padding: "0.35rem 0.75rem",
  borderRadius: "100px",
  fontSize: "0.8rem",
  fontWeight: 500,
  cursor: "pointer",
  border: "1px solid var(--border-color)",
  transition: "all var(--transition-fast)",
};

const clearAllFiltersStyle: React.CSSProperties = {
  background: "none",
  border: "none",
  color: "var(--primary)",
  fontSize: "0.8rem",
  fontWeight: 600,
  cursor: "pointer",
  padding: 0,
  transition: "color var(--transition-fast)",
};

const ticketsListStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "0.75rem",
};

const resultsCountStyle: React.CSSProperties = {
  fontSize: "0.8rem",
  color: "var(--text-muted)",
  paddingLeft: "0.25rem",
  fontWeight: 500,
};

const noResultsStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  padding: "3rem 1rem",
  textAlign: "center",
  background: "rgba(255, 255, 255, 0.01)",
};

const ticketCardStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "0.75rem",
  padding: "1.25rem 1.5rem",
};

const cardTopStyle: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  gap: "1rem",
};

const idStyle: React.CSSProperties = {
  fontSize: "0.8rem",
  fontWeight: 700,
  color: "var(--primary)",
  fontFamily: "var(--font-display)",
};

const cardBadgesStyle: React.CSSProperties = {
  display: "flex",
  gap: "0.5rem",
};

const subjectStyle: React.CSSProperties = {
  fontSize: "1.05rem",
  fontWeight: 700,
  color: "var(--text-primary)",
  lineHeight: 1.3,
};

const descPreviewStyle: React.CSSProperties = {
  fontSize: "0.85rem",
  color: "var(--text-secondary)",
  display: "-webkit-box",
  WebkitLineClamp: 2,
  WebkitBoxOrient: "vertical",
  overflow: "hidden",
  textOverflow: "ellipsis",
  lineHeight: 1.4,
};

const cardBottomStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: "1.25rem",
  marginTop: "0.25rem",
  borderTop: "1px solid rgba(255, 255, 255, 0.04)",
  paddingTop: "0.75rem",
  position: "relative",
  flexWrap: "wrap",
};

const dateWrapperStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: "0.35rem",
};

const dateStyle: React.CSSProperties = {
  fontSize: "0.75rem",
  color: "var(--text-muted)",
};

const arrowStyle: React.CSSProperties = {
  position: "absolute",
  right: 0,
  bottom: 0,
  color: "var(--primary)",
};
