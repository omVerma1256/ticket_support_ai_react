import React, { useState } from "react";
import { LayoutDashboard, MessageSquare, PlusCircle, User, LogOut, Cpu, Sun, Moon, ChevronLeft, ChevronRight } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { useTheme } from "../contexts/ThemeContext";
import { ConfirmModal } from "./ConfirmModal";

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  currentTab, 
  setCurrentTab,
  isCollapsed,
  onToggleCollapse
}) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  const handleLogoutClick = () => {
    setIsLogoutModalOpen(true);
  };

  const confirmLogout = () => {
    setIsLogoutModalOpen(false);
    logout();
  };

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard size={18} /> },
    { id: "tickets", label: "My Tickets", icon: <MessageSquare size={18} /> },
    { id: "create", label: "Create Ticket", icon: <PlusCircle size={18} /> },
    { id: "profile", label: "Profile", icon: <User size={18} /> },
  ];

  return (
    <aside style={sidebarStyle} className="desktop-sidebar">
      <div>
        <div style={{
          display: "flex",
          flexDirection: isCollapsed ? "column" : "row",
          alignItems: "center",
          justifyContent: isCollapsed ? "center" : "space-between",
          gap: isCollapsed ? "0.75rem" : "0",
          marginBottom: "2.5rem",
          paddingLeft: isCollapsed ? "0" : "0.5rem",
          paddingRight: isCollapsed ? "0" : "0.5rem",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <Cpu size={24} color="var(--primary)" />
            {!isCollapsed && <h2 style={logoTextStyle}>AI Support</h2>}
          </div>
          <button
            onClick={onToggleCollapse}
            style={collapseToggleBtnStyle}
            title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
          >
            {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
          </button>
        </div>

        <nav style={navStyle}>
          {menuItems.map((item) => {
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentTab(item.id)}
                style={{
                  ...navItemStyle,
                  background: isActive ? "rgba(139, 92, 246, 0.1)" : "transparent",
                  color: isActive ? "var(--text-primary)" : "var(--text-secondary)",
                  borderColor: isActive ? "rgba(139, 92, 246, 0.3)" : "transparent",
                  justifyContent: isCollapsed ? "center" : "flex-start",
                  padding: isCollapsed ? "0.75rem" : "0.75rem 1rem",
                }}
                className="nav-btn"
                title={isCollapsed ? item.label : undefined}
              >
                <span style={{ color: isActive ? "var(--primary)" : "inherit", display: "flex", alignItems: "center" }}>
                  {item.icon}
                </span>
                {!isCollapsed && <span>{item.label}</span>}
              </button>
            );
          })}
        </nav>
      </div>

      {user && (
        <div style={{
          ...footerStyle,
          alignItems: isCollapsed ? "center" : "stretch",
        }}>
          {isCollapsed ? (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.85rem", width: "100%" }}>
              <div 
                style={avatarStyle} 
                title={`${user.fullName} (${user.email})`}
              >
                {user.fullName.charAt(0).toUpperCase()}
              </div>
              <button 
                onClick={toggleTheme} 
                style={{
                  ...themeToggleStyle,
                  margin: "0 auto",
                  padding: "0.5rem",
                  borderRadius: "50%",
                  background: "var(--btn-sec-bg)",
                  border: "1px solid var(--border-color)",
                  width: "36px",
                  height: "36px",
                  justifyContent: "center",
                  marginLeft: "0",
                }} 
                title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              >
                {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
              </button>
              <button 
                onClick={handleLogoutClick} 
                style={{
                  ...logoutButtonStyle,
                  width: "36px",
                  height: "36px",
                  padding: 0,
                  borderRadius: "50%",
                  justifyContent: "center",
                }} 
                title="Sign Out"
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <>
              <div style={userInfoStyle}>
                <div style={avatarStyle}>
                  {user.fullName.charAt(0).toUpperCase()}
                </div>
                <div style={userDetailsStyle}>
                  <div style={userNameStyle}>{user.fullName}</div>
                  <div style={userEmailStyle}>{user.email}</div>
                </div>
                <button 
                  onClick={toggleTheme} 
                  style={themeToggleStyle} 
                  title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
                >
                  {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
                </button>
              </div>
              <button onClick={handleLogoutClick} style={logoutButtonStyle} title="Logout">
                <LogOut size={16} />
                <span>Sign Out</span>
              </button>
            </>
          )}
        </div>
      )}

      <ConfirmModal
        isOpen={isLogoutModalOpen}
        title="Sign Out"
        message="Are you sure you want to sign out of your account?"
        confirmText="Sign Out"
        cancelText="Cancel"
        onConfirm={confirmLogout}
        onCancel={() => setIsLogoutModalOpen(false)}
        variant="danger"
      />
    </aside>
  );
};

const sidebarStyle: React.CSSProperties = {
  width: "280px",
  background: "var(--bg-sidebar)",
  borderRight: "1px solid var(--border-color)",
  padding: "2rem 1.5rem",
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-between",
  position: "fixed",
  top: 0,
  bottom: 0,
  left: 0,
  zIndex: 100,
  transition: "width var(--transition-normal), padding var(--transition-normal)",
};

const logoTextStyle: React.CSSProperties = {
  fontFamily: "var(--font-display)",
  fontSize: "1.25rem",
  fontWeight: 800,
  color: "var(--text-primary)",
  letterSpacing: "-0.01em",
};

const navStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "0.5rem",
};

const navItemStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: "0.85rem",
  padding: "0.75rem 1rem",
  borderRadius: "var(--radius-sm)",
  border: "1px solid transparent",
  background: "transparent",
  color: "var(--text-secondary)",
  fontSize: "0.9rem",
  fontWeight: 500,
  cursor: "pointer",
  textAlign: "left",
  width: "100%",
  transition: "all var(--transition-fast)",
};

const footerStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "1rem",
  paddingTop: "1.5rem",
  borderTop: "1px solid var(--border-color)",
};

const userInfoStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: "0.75rem",
};

const avatarStyle: React.CSSProperties = {
  width: "36px",
  height: "36px",
  borderRadius: "50%",
  background: "var(--primary-gradient)",
  color: "#fff",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontWeight: 600,
  fontSize: "0.95rem",
  boxShadow: "0 4px 10px rgba(139, 92, 246, 0.3)",
};

const userDetailsStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  minWidth: 0,
};

const userNameStyle: React.CSSProperties = {
  fontSize: "0.85rem",
  fontWeight: 600,
  color: "var(--text-primary)",
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
};

const userEmailStyle: React.CSSProperties = {
  fontSize: "0.75rem",
  color: "var(--text-muted)",
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
};

const themeToggleStyle: React.CSSProperties = {
  background: "transparent",
  border: "none",
  color: "var(--text-secondary)",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "0.25rem",
  marginLeft: "auto",
  transition: "color var(--transition-fast)",
};

const logoutButtonStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "0.5rem",
  width: "100%",
  padding: "0.6rem",
  background: "rgba(239, 68, 68, 0.08)",
  color: "#ef4444",
  border: "1px solid rgba(239, 68, 68, 0.15)",
  borderRadius: "var(--radius-sm)",
  cursor: "pointer",
  fontSize: "0.8rem",
  fontWeight: 500,
  transition: "all var(--transition-fast)",
};

const collapseToggleBtnStyle: React.CSSProperties = {
  background: "var(--btn-sec-bg)",
  border: "1px solid var(--border-color)",
  borderRadius: "50%",
  width: "28px",
  height: "28px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  color: "var(--text-secondary)",
  cursor: "pointer",
  transition: "all var(--transition-fast)",
  outline: "none",
};

