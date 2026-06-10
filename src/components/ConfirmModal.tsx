import React from 'react';
import { AlertTriangle, LogOut } from 'lucide-react';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
  variant?: 'danger' | 'primary';
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  onConfirm,
  onCancel,
  variant = 'danger'
}) => {
  if (!isOpen) return null;

  return (
    <div style={overlayStyle} className="animate-fade-in">
      <div style={modalStyle} className="card">
        <div style={iconContainerStyle(variant)}>
          {variant === 'danger' ? <LogOut size={28} /> : <AlertTriangle size={28} />}
        </div>
        <h2 style={titleStyle}>{title}</h2>
        <p style={messageStyle}>{message}</p>
        
        <div style={actionsStyle}>
          <button className="btn btn-secondary" onClick={onCancel} style={btnStyle}>
            {cancelText}
          </button>
          <button 
            className={`btn ${variant === 'danger' ? 'btn-danger' : 'btn-primary'}`} 
            onClick={onConfirm}
            style={btnStyle}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

const overlayStyle: React.CSSProperties = {
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: 'rgba(0, 0, 0, 0.65)',
  backdropFilter: 'blur(8px)',
  zIndex: 9999,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '1rem',
};

const modalStyle: React.CSSProperties = {
  maxWidth: '420px',
  width: '100%',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  textAlign: 'center',
  padding: '2.5rem 2rem',
  border: '1px solid var(--border-color)',
  boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7)',
};

const iconContainerStyle = (variant: string): React.CSSProperties => ({
  width: '64px',
  height: '64px',
  borderRadius: '50%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: variant === 'danger' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(139, 92, 246, 0.1)',
  color: variant === 'danger' ? '#ef4444' : 'var(--primary)',
  marginBottom: '1.5rem',
  border: `1px solid ${variant === 'danger' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(139, 92, 246, 0.2)'}`,
});

const titleStyle: React.CSSProperties = {
  fontSize: '1.5rem',
  fontWeight: 700,
  color: 'var(--text-primary)',
  marginBottom: '0.75rem',
  fontFamily: 'var(--font-display)',
};

const messageStyle: React.CSSProperties = {
  fontSize: '0.95rem',
  color: 'var(--text-secondary)',
  marginBottom: '2.5rem',
  lineHeight: 1.5,
};

const actionsStyle: React.CSSProperties = {
  display: 'flex',
  gap: '1rem',
  width: '100%',
};

const btnStyle: React.CSSProperties = {
  flex: 1,
  padding: '0.85rem',
  fontWeight: 600,
};
