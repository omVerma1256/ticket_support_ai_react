import React from "react";
import { LayoutDashboard, MessageSquare, PlusCircle, User } from "lucide-react";

interface BottomNavProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ currentTab, setCurrentTab }) => {
  const items = [
    { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard size={20} /> },
    { id: "tickets", label: "Tickets", icon: <MessageSquare size={20} /> },
    { id: "create", label: "New Ticket", icon: <PlusCircle size={22} /> },
    { id: "profile", label: "Profile", icon: <User size={20} /> },
  ];

  return (
    <nav style={bottomNavStyle} className="mobile-bottom-nav">
      {items.map((item) => {
        const isActive = currentTab === item.id;
        const isCreate = item.id === "create";

        return (
          <button
            key={item.id}
            onClick={() => setCurrentTab(item.id)}
            style={{
              ...itemStyle,
              color: isActive
                ? "var(--primary)"
                : isCreate
                ? "var(--text-primary)"
                : "var(--text-secondary)",
            }}
          >
            <div style={isCreate ? createIconWrapperStyle : undefined}>
              {item.icon}
            </div>
            <span style={{ fontSize: "10px", marginTop: "2px", fontWeight: isActive ? 600 : 400 }}>
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
};

const bottomNavStyle: React.CSSProperties = {
  position: "fixed",
  bottom: 0,
  left: 0,
  right: 0,
  height: "64px",
  background: "var(--bg-bottomnav)",
  borderTop: "1px solid var(--border-color)",
  display: "flex",
  alignItems: "center",
  justifyContent: "space-around",
  zIndex: 100,
  backdropFilter: "blur(12px)",
  paddingBottom: "env(safe-area-inset-bottom)",
};

const itemStyle: React.CSSProperties = {
  background: "none",
  border: "none",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  cursor: "pointer",
  flex: 1,
  padding: "4px 0",
};

const createIconWrapperStyle: React.CSSProperties = {
  background: "var(--primary-gradient)",
  padding: "6px",
  borderRadius: "50%",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  color: "#fff",
  transform: "translateY(-4px)",
  boxShadow: "0 4px 10px rgba(139, 92, 246, 0.4)",
};
