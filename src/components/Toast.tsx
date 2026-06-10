import React from "react";
import { X, CheckCircle2, AlertCircle, Info } from "lucide-react";
import { useTickets } from "../contexts/TicketContext";
import type { ToastMessage } from "../contexts/TicketContext";

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useTickets();

  if (toasts.length === 0) return null;

  return (
    <div style={containerStyle}>
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onClose={() => removeToast(toast.id)} />
      ))}
    </div>
  );
};

const ToastItem: React.FC<{ toast: ToastMessage; onClose: () => void }> = ({ toast, onClose }) => {
  const getIcon = () => {
    switch (toast.type) {
      case "success":
        return <CheckCircle2 size={18} color="var(--toast-success)" />;
      case "warning":
        return <AlertCircle size={18} color="var(--toast-warning)" />;
      case "info":
      default:
        return <Info size={18} color="var(--toast-info)" />;
    }
  };

  const getBorderColor = () => {
    switch (toast.type) {
      case "success":
        return "var(--toast-success)";
      case "warning":
        return "var(--toast-warning)";
      case "info":
      default:
        return "var(--toast-info)";
    }
  };

  return (
    <div className="toast-item" style={{ ...toastItemStyle, borderLeft: `3px solid ${getBorderColor()}` }}>
      <div style={contentStyle}>
        {getIcon()}
        <span style={textStyle}>{toast.message}</span>
      </div>
      <button style={closeButtonStyle} onClick={onClose}>
        <X size={14} />
      </button>
    </div>
  );
};

// CSS styles embedded via CSS-in-JS to keep the structure fully portable
const containerStyle: React.CSSProperties = {
  position: "fixed",
  top: "1.5rem",
  right: "1.5rem",
  zIndex: 9999,
  display: "flex",
  flexDirection: "column",
  gap: "0.75rem",
  pointerEvents: "none",
};

const toastItemStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "1rem",
  padding: "1rem 1.25rem",
  background: "rgba(13, 16, 27, 0.95)",
  border: "1px solid rgba(255, 255, 255, 0.08)",
  borderRadius: "var(--radius-sm)",
  boxShadow: "0 10px 30px rgba(0, 0, 0, 0.5)",
  minWidth: "280px",
  maxWidth: "420px",
  backdropFilter: "blur(8px)",
  pointerEvents: "auto",
  animation: "slideInRight var(--transition-normal) forwards",
};

const contentStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: "0.75rem",
};

const textStyle: React.CSSProperties = {
  fontSize: "0.85rem",
  fontWeight: 500,
  color: "#fff",
};

const closeButtonStyle: React.CSSProperties = {
  background: "none",
  border: "none",
  color: "var(--text-muted)",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  padding: "2px",
  borderRadius: "4px",
  transition: "all var(--transition-fast)",
};
