import React, { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useTheme } from "../contexts/ThemeContext";
import { KeyRound, Mail, Cpu, Sun, Moon } from "lucide-react";

interface LoginProps {
  onToggleView: () => void;
}

export const Login: React.FC<LoginProps> = ({ onToggleView }) => {
  const { login } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email || !password) {
      setError("Please fill in all fields.");
      return;
    }

    setLoading(true);
    try {
      await login(email, password);
    } catch (err: any) {
      setError(err.message || "Failed to log in. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={pageContainerStyle}>
      <button 
        onClick={toggleTheme} 
        style={themeToggleFloatingStyle}
        title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        aria-label="Toggle Theme"
        className="btn-theme-floating"
      >
        {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
      </button>
      <div style={cardStyle} className="card animate-fade-in">
        <div style={headerStyle}>
          <div style={logoWrapperStyle}>
            <Cpu size={28} color="var(--primary)" />
          </div>
          <h1 style={titleStyle}>AI Support Assistant</h1>
          <p style={subtitleStyle}>Sign in to manage your support conversations</p>
        </div>

        {error && <div style={errorStyle}>{error}</div>}

        <form onSubmit={handleSubmit} style={formStyle}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div style={inputContainerStyle}>
              <Mail size={18} style={iconStyle} />
              <input
                type="email"
                className="form-input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={inputStyle}
                disabled={loading}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div style={inputContainerStyle}>
              <KeyRound size={18} style={iconStyle} />
              <input
                type="password"
                className="form-input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={inputStyle}
                disabled={loading}
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: "100%", marginTop: "1rem", height: "46px" }}
            disabled={loading}
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <div style={footerStyle}>
          <span style={footerTextStyle}>New to our portal? </span>
          <button onClick={onToggleView} style={toggleButtonStyle} disabled={loading}>
            Create an account
          </button>
        </div>
      </div>
    </div>
  );
};

const pageContainerStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  minHeight: "100vh",
  width: "100vw",
  padding: "1.5rem",
  background: "var(--bg-app)",
  backgroundImage: "radial-gradient(circle at center, rgba(139, 92, 246, 0.08) 0%, transparent 60%)",
};

const cardStyle: React.CSSProperties = {
  width: "100%",
  maxWidth: "420px",
  padding: "2.5rem 2rem",
};

const headerStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  marginBottom: "2rem",
  textAlign: "center",
};

const logoWrapperStyle: React.CSSProperties = {
  width: "56px",
  height: "56px",
  borderRadius: "var(--radius-md)",
  background: "rgba(139, 92, 246, 0.1)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  marginBottom: "1rem",
  border: "1px solid rgba(139, 92, 246, 0.2)",
};

const titleStyle: React.CSSProperties = {
  fontSize: "1.5rem",
  fontWeight: 800,
  fontFamily: "var(--font-display)",
  color: "var(--text-primary)",
  marginBottom: "0.25rem",
};

const subtitleStyle: React.CSSProperties = {
  fontSize: "0.85rem",
  color: "var(--text-secondary)",
};

const errorStyle: React.CSSProperties = {
  background: "rgba(239, 68, 68, 0.1)",
  border: "1px solid rgba(239, 68, 68, 0.2)",
  borderRadius: "var(--radius-sm)",
  padding: "0.75rem 1rem",
  color: "#f87171",
  fontSize: "0.85rem",
  marginBottom: "1.5rem",
  textAlign: "center",
};

const formStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
};

const inputContainerStyle: React.CSSProperties = {
  position: "relative",
  display: "flex",
  alignItems: "center",
};

const iconStyle: React.CSSProperties = {
  position: "absolute",
  left: "12px",
  color: "var(--text-muted)",
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  paddingLeft: "38px",
};

const footerStyle: React.CSSProperties = {
  marginTop: "2rem",
  textAlign: "center",
  fontSize: "0.85rem",
};

const footerTextStyle: React.CSSProperties = {
  color: "var(--text-secondary)",
};

const toggleButtonStyle: React.CSSProperties = {
  background: "none",
  border: "none",
  color: "var(--primary)",
  fontWeight: 600,
  cursor: "pointer",
  padding: 0,
  textDecoration: "underline",
};

const themeToggleFloatingStyle: React.CSSProperties = {
  position: "absolute",
  top: "1.5rem",
  right: "1.5rem",
  background: "var(--bg-card)",
  border: "1px solid var(--border-color)",
  borderRadius: "50%",
  width: "42px",
  height: "42px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  color: "var(--text-primary)",
  cursor: "pointer",
  boxShadow: "var(--shadow-sm)",
  transition: "all var(--transition-fast)",
  zIndex: 10,
};

