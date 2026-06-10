import React from "react";
import { Sun, Moon, Cpu } from "lucide-react";
import { useTheme } from "../contexts/ThemeContext";
import { useAuth } from "../contexts/AuthContext";

interface NavbarProps {
  currentTab: string;
}

export const Navbar: React.FC<NavbarProps> = ({ currentTab }) => {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();

  const getPageTitle = () => {
    switch (currentTab) {
      case "dashboard":
        return "Dashboard";
      case "create":
        return "Create Ticket";
      case "tickets":
        return "Support Tickets";
      case "profile":
        return "User Profile";
      default:
        return "Portal";
    }
  };

  return (
    <header className="global-navbar" style={navbarStyle}>
      {/* Brand logo - visible only on mobile */}
      <div className="navbar-brand-mobile" style={brandContainerStyle}>
        <Cpu size={22} color="var(--primary)" />
        <span style={brandTextStyle}>AI Support</span>
      </div>

      {/* Breadcrumb / Page Title - visible only on desktop */}
      <div className="navbar-breadcrumb-desktop" style={breadcrumbContainerStyle}>
        <span style={breadcrumbPortalStyle}>Portal</span>
        <span style={breadcrumbSeparatorStyle}>/</span>
        <span style={breadcrumbActiveStyle}>{getPageTitle()}</span>
      </div>

      {/* Right side controls */}
      <div style={controlsContainerStyle}>
        <button 
          onClick={toggleTheme} 
          style={themeToggleStyle} 
          title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          aria-label="Toggle Theme"
          className="btn-theme-nav"
        >
          {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
        </button>

        {user && (
          <div style={userInfoStyle} className="navbar-user-info">
            <div style={avatarStyle}>
              {user.fullName.charAt(0).toUpperCase()}
            </div>
            <span style={userNameStyle} className="navbar-username-desktop">
              {user.fullName}
            </span>
          </div>
        )}
      </div>
    </header>
  );
};

// Inline Styles
const navbarStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  height: "56px",
  padding: "0 1.25rem",
  background: "var(--bg-card)",
  border: "1px solid var(--border-color)",
  backdropFilter: "blur(12px)",
  position: "sticky",
  top: 0,
  zIndex: 90,
  marginBottom: "1.5rem",
  borderRadius: "var(--radius-md)",
};

const brandContainerStyle: React.CSSProperties = {
  alignItems: "center",
  gap: "0.5rem",
};

const brandTextStyle: React.CSSProperties = {
  fontFamily: "var(--font-display)",
  fontWeight: 800,
  fontSize: "1.05rem",
  color: "var(--text-primary)",
  letterSpacing: "-0.01em",
};

const breadcrumbContainerStyle: React.CSSProperties = {
  alignItems: "center",
  gap: "0.5rem",
  fontSize: "0.85rem",
  fontWeight: 500,
};

const breadcrumbPortalStyle: React.CSSProperties = {
  color: "var(--text-muted)",
};

const breadcrumbSeparatorStyle: React.CSSProperties = {
  color: "var(--text-muted)",
  opacity: 0.5,
};

const breadcrumbActiveStyle: React.CSSProperties = {
  color: "var(--text-primary)",
  fontWeight: 600,
};

const controlsContainerStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: "1rem",
};

const themeToggleStyle: React.CSSProperties = {
  background: "transparent",
  border: "none",
  color: "var(--text-secondary)",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "0.5rem",
  borderRadius: "50%",
  transition: "all var(--transition-fast)",
};

const userInfoStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: "0.5rem",
};

const avatarStyle: React.CSSProperties = {
  width: "28px",
  height: "28px",
  borderRadius: "50%",
  background: "var(--primary-gradient)",
  color: "#fff",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontWeight: 600,
  fontSize: "0.8rem",
  boxShadow: "0 2px 6px rgba(139, 92, 246, 0.2)",
};

const userNameStyle: React.CSSProperties = {
  fontSize: "0.85rem",
  fontWeight: 500,
  color: "var(--text-secondary)",
};
