import React from "react";

interface StatCardProps {
  title: string;
  value: number;
  icon: React.ReactNode;
  color: string;
  onClick?: () => void;
}

export const StatCard: React.FC<StatCardProps> = ({ title, value, icon, color, onClick }) => {
  return (
    <div
      onClick={onClick}
      style={{
        ...cardStyle,
        borderLeft: `4px solid ${color}`,
        cursor: onClick ? "pointer" : "default",
      }}
      className="card stat-card"
    >
      <div style={contentStyle}>
        <div style={textContainerStyle}>
          <span style={labelStyle}>{title}</span>
          <span style={valueStyle}>{value}</span>
        </div>
        <div
          style={{
            ...iconContainerStyle,
            background: `rgba(${hexToRgb(color)}, 0.1)`,
            color: color,
          }}
        >
          {icon}
        </div>
      </div>
    </div>
  );
};

// Helper function to convert hex to RGB values for background opacity
function hexToRgb(hex: string): string {
  // Handles standard CSS variables colors or default color hexes
  if (hex.startsWith("#")) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `${r}, ${g}, ${b}`;
  }
  // Fallbacks if css var names or other strings are passed
  if (hex === "var(--primary)") return "139, 92, 246";
  if (hex === "var(--cat-tech)") return "139, 92, 246";
  if (hex === "var(--cat-billing)") return "16, 185, 129";
  if (hex === "var(--cat-account)") return "245, 158, 11";
  if (hex === "var(--cat-general)") return "6, 182, 212";
  return "255, 255, 255";
}

const cardStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
  padding: "1.25rem 1.5rem",
  flex: "1 1 200px",
  minHeight: "100px",
  transition: "transform var(--transition-fast), border-color var(--transition-fast)",
};

const contentStyle: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
};

const textContainerStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "0.25rem",
};

const labelStyle: React.CSSProperties = {
  fontSize: "0.8rem",
  fontWeight: 600,
  color: "var(--text-secondary)",
  textTransform: "uppercase",
  letterSpacing: "0.05em",
};

const valueStyle: React.CSSProperties = {
  fontSize: "1.75rem",
  fontWeight: 800,
  color: "var(--text-primary)",
  lineHeight: 1.1,
  fontFamily: "var(--font-display)",
};

const iconContainerStyle: React.CSSProperties = {
  width: "44px",
  height: "44px",
  borderRadius: "var(--radius-sm)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  transition: "transform var(--transition-fast)",
};
