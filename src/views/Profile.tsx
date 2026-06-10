import React, { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useTickets } from "../contexts/TicketContext";
import { useTheme } from "../contexts/ThemeContext";
import { User, Mail, ShieldAlert, LogOut, Sun, Moon } from "lucide-react";
import { ConfirmModal } from "../components/ConfirmModal";

export const Profile: React.FC = () => {
  const { user, logout } = useAuth();
  const { tickets } = useTickets();
  const { theme, toggleTheme } = useTheme();

  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  const handleLogoutClick = () => {
    setIsLogoutModalOpen(true);
  };

  const confirmLogout = () => {
    setIsLogoutModalOpen(false);
    logout();
  };

  const openTicketsCount = tickets.filter((t) => t.status === "Open" || t.status === "AI Responded" || t.status === "Waiting For User").length;
  const resolvedTicketsCount = tickets.filter((t) => t.status === "Resolved" || t.status === "Closed").length;

  return (
    <div className="animate-fade-in" style={containerStyle}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="title-large">User Profile</h1>
          <p className="text-muted">Manage your user profile and view account details.</p>
        </div>
        {/* <button 
          onClick={toggleTheme} 
          className="btn btn-secondary" 
          style={{ padding: '0.75rem', borderRadius: '50%' }}
          title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        >
          {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
        </button> */}
      </header>

      <div style={gridStyle}>
        {/* Profile Info Card */}
        <div className="card" style={profileCardStyle}>
          <div style={avatarWrapperStyle}>
            <div style={avatarStyle}>
              {user?.fullName.charAt(0).toUpperCase() || "?"}
            </div>
            <h2 style={userNameStyle}>{user?.fullName || "User Name"}</h2>
            <span style={userRoleStyle}>Portal Member</span>
          </div>

          <div style={detailsListStyle}>
            <div style={detailItemStyle}>
              <div style={detailLabelStyle}>
                <User size={16} color="var(--text-muted)" />
                <span>Account ID</span>
              </div>
              <span style={detailValueStyle}>{user?.id || "N/A"}</span>
            </div>

            <div style={detailItemStyle}>
              <div style={detailLabelStyle}>
                <Mail size={16} color="var(--text-muted)" />
                <span>Email Address</span>
              </div>
              <span style={detailValueStyle}>{user?.email || "N/A"}</span>
            </div>

            <div style={detailItemStyle}>
              <div style={detailLabelStyle}>
                <ShieldAlert size={16} color="var(--text-muted)" />
                <span>Security Access</span>
              </div>
              <span style={{ ...detailValueStyle, color: "var(--status-resolved)", fontWeight: 600 }}>
                Standard Account
              </span>
            </div>
          </div>

          <button onClick={handleLogoutClick} className="btn btn-danger" style={signOutButtonStyle}>
            <LogOut size={16} />
            Sign Out of Application
          </button>
        </div>

        {/* Account Activity Summary */}
        <div className="card" style={summaryCardStyle}>
          <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "1.5rem" }}>
            Account Activity
          </h3>

          <div style={statsBlockStyle}>
            <div style={statBoxStyle}>
              <span style={statLabelStyle}>Active Requests</span>
              <span style={{ ...statValueStyle, color: "var(--primary)" }}>{openTicketsCount}</span>
            </div>
            <div style={statBoxStyle}>
              <span style={statLabelStyle}>Resolved Requests</span>
              <span style={{ ...statValueStyle, color: "var(--status-resolved)" }}>{resolvedTicketsCount}</span>
            </div>
          </div>

          <div style={infoBoxStyle}>
            <h4 style={infoTitleStyle}>Need help with anything else?</h4>
            <p style={infoTextStyle}>
              All conversation threads are preserved on your local client database. If you experience unexpected bugs or errors, you can log out and log back in to refresh your session.
            </p>
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={isLogoutModalOpen}
        title="Sign Out"
        message="Are you sure you want to sign out of your account? You will need to log back in to access your tickets."
        confirmText="Sign Out"
        cancelText="Cancel"
        onConfirm={confirmLogout}
        onCancel={() => setIsLogoutModalOpen(false)}
        variant="danger"
      />
    </div>
  );
};

const containerStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "2rem",
  maxWidth: "960px",
  margin: "0 auto",
  width: "100%",
};

const gridStyle: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
  gap: "1.5rem",
};

const profileCardStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  padding: "2.5rem 2rem",
};

const avatarWrapperStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  marginBottom: "2rem",
};

const avatarStyle: React.CSSProperties = {
  width: "80px",
  height: "80px",
  borderRadius: "50%",
  background: "var(--primary-gradient)",
  color: "#fff",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontWeight: 700,
  fontSize: "2rem",
  boxShadow: "0 8px 25px rgba(139, 92, 246, 0.4)",
  marginBottom: "1rem",
  border: "2px solid rgba(255, 255, 255, 0.1)",
};

const userNameStyle: React.CSSProperties = {
  fontSize: "1.35rem",
  fontWeight: 700,
  color: "var(--text-primary)",
};

const userRoleStyle: React.CSSProperties = {
  fontSize: "0.8rem",
  color: "var(--text-muted)",
  fontWeight: 600,
  textTransform: "uppercase",
  letterSpacing: "0.05em",
  marginTop: "2px",
};

const detailsListStyle: React.CSSProperties = {
  width: "100%",
  display: "flex",
  flexDirection: "column",
  gap: "1.25rem",
  marginBottom: "2.5rem",
};

const detailItemStyle: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  fontSize: "0.9rem",
  borderBottom: "1px solid var(--border-color)",
  paddingBottom: "0.75rem",
};

const detailLabelStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: "0.5rem",
  color: "var(--text-secondary)",
  fontWeight: 500,
};

const detailValueStyle: React.CSSProperties = {
  color: "var(--text-primary)",
  fontFamily: "var(--font-sans)",
  fontWeight: 500,
};

const signOutButtonStyle: React.CSSProperties = {
  width: "100%",
  padding: "0.85rem",
  marginTop: "auto",
};

const summaryCardStyle: React.CSSProperties = {
  padding: "2rem",
  display: "flex",
  flexDirection: "column",
};

const statsBlockStyle: React.CSSProperties = {
  display: "flex",
  gap: "1rem",
  marginBottom: "2rem",
};

const statBoxStyle: React.CSSProperties = {
  flex: 1,
  background: "rgba(255, 255, 255, 0.02)",
  border: "1px solid var(--border-color)",
  borderRadius: "var(--radius-sm)",
  padding: "1.25rem 1rem",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
};

const statLabelStyle: React.CSSProperties = {
  fontSize: "0.75rem",
  fontWeight: 600,
  color: "var(--text-muted)",
  textTransform: "uppercase",
  letterSpacing: "0.05em",
  marginBottom: "0.25rem",
};

const statValueStyle: React.CSSProperties = {
  fontSize: "2rem",
  fontWeight: 800,
  fontFamily: "var(--font-display)",
};

const infoBoxStyle: React.CSSProperties = {
  background: "rgba(139, 92, 246, 0.03)",
  border: "1px dashed rgba(139, 92, 246, 0.15)",
  borderRadius: "var(--radius-sm)",
  padding: "1.25rem",
  marginTop: "auto",
};

const infoTitleStyle: React.CSSProperties = {
  fontSize: "0.95rem",
  fontWeight: 700,
  color: "var(--text-primary)",
  marginBottom: "0.5rem",
};

const infoTextStyle: React.CSSProperties = {
  fontSize: "0.85rem",
  color: "var(--text-secondary)",
  lineHeight: 1.4,
};
