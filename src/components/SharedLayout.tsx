import React from "react";
import { CheckCircle, Zap, History, Shield } from "lucide-react";

interface SharedLayoutProps {
  children: React.ReactNode;
  ratio?: "50/50" | "30/70";
}

export const SharedLayout: React.FC<SharedLayoutProps> = ({ children, ratio = "50/50" }) => {
  return (
    <div style={pageStyle}>
      {/* Background decorative blobs */}
      <div style={blobTopRight} />
      <div style={blobBottomLeft} />

      {/* Header */}
      <header style={headerStyle}>
        <div style={logoWrapStyle}>
          <div style={logoIconStyle}>
            <Shield size={22} color="#fff" />
          </div>
          <span style={logoTextStyle}>AI Support Portal</span>
        </div>
      </header>

      {/* 50/50 Split Container */}
      <div className="split-layout" style={splitContainerStyle}>
        
        {/* Left Side: About & Features */}
        <div style={leftSideStyle}>
          <div style={heroBadgeStyle}>
            <CheckCircle size={14} color="var(--status-resolved)" />
            <span>Average response time: &lt;10 seconds</span>
          </div>
          <h1 style={heroTitleStyle}>
            Get Support,{" "}
            <br />
            <span style={heroGradientStyle}>Instantly</span>
          </h1>
          <p style={heroSubtitleStyle}>
            Submit a ticket and our AI assistant will respond right away. Our intelligent system automatically classifies your issue and provides immediate troubleshooting steps. No login required.
          </p>

          <div style={featureListStyle}>
            <div style={featureItemStyle}>
              <div style={featureIconWrapStyle}><Zap size={18} color="var(--primary)" /></div>
              <div>
                <h4 style={featureTitleStyle}>Instant AI Responses</h4>
                <p style={featureDescStyle}>Don't wait for human agents. Get immediate help from our trained AI models.</p>
              </div>
            </div>
            <div style={featureItemStyle}>
              <div style={featureIconWrapStyle}><History size={18} color="var(--primary)" /></div>
              <div>
                <h4 style={featureTitleStyle}>Track Your Threads</h4>
                <p style={featureDescStyle}>Simply use your Ticket Number to jump back into any conversation later.</p>
              </div>
            </div>
          </div>

          <div style={statsRowStyle}>
            {[
              { value: "AI-Powered", label: "Resolutions" },
              { value: "24/7", label: "Availability" },
              { value: "No Login", label: "Frictionless" },
            ].map((stat) => (
              <div key={stat.value} style={statItemStyle}>
                <span style={statValueStyle}>{stat.value}</span>
                <span style={statLabelStyle}>{stat.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Side: Dynamic Content (Landing Form or Chat) */}
        <div style={rightSideStyle}>
          {children}
        </div>
      </div>

      <style>{`
        .split-layout {
          display: grid;
          grid-template-columns: ${ratio === "30/70" ? "3fr 7fr" : "1fr 1fr"};
          gap: ${ratio === "30/70" ? "2rem" : "3rem"};
          width: 100%;
          max-width: ${ratio === "30/70" ? "1300px" : "1100px"};
          margin: 0 auto;
          align-items: stretch;
          flex: 1;
          transition: all 0.3s ease;
        }

        @media (max-width: 950px) {
          .split-layout {
            grid-template-columns: 1fr;
            gap: 2rem;
            align-items: flex-start;
          }
        }
      `}</style>
    </div>
  );
};

/* ─── Styles ─── */

const pageStyle: React.CSSProperties = {
  flex: 1,
  width: "100%",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  padding: "2rem 1.5rem 3rem",
  background: "var(--bg-app)",
  position: "relative",
  overflow: "auto",
};

const splitContainerStyle: React.CSSProperties = {
  zIndex: 1,
  flex: 1,
};

const leftSideStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
};

const rightSideStyle: React.CSSProperties = {
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  height: "100%",
};

const featureListStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "1.2rem",
  marginTop: "2rem",
  marginBottom: "2rem",
};

const featureItemStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  gap: "1rem",
};

const featureIconWrapStyle: React.CSSProperties = {
  width: "40px",
  height: "40px",
  borderRadius: "10px",
  background: "rgba(124,58,237,0.1)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  flexShrink: 0,
};

const featureTitleStyle: React.CSSProperties = {
  fontFamily: "var(--font-display)",
  fontWeight: 700,
  fontSize: "0.95rem",
  color: "var(--text-primary)",
  marginBottom: "0.2rem",
};

const featureDescStyle: React.CSSProperties = {
  fontSize: "0.85rem",
  color: "var(--text-secondary)",
  lineHeight: 1.5,
};

const blobTopRight: React.CSSProperties = {
  position: "fixed",
  top: "-120px",
  right: "-120px",
  width: "400px",
  height: "400px",
  borderRadius: "50%",
  background: "radial-gradient(circle, rgba(124,58,237,0.12) 0%, transparent 70%)",
  pointerEvents: "none",
  zIndex: 0,
};

const blobBottomLeft: React.CSSProperties = {
  position: "fixed",
  bottom: "-100px",
  left: "-80px",
  width: "350px",
  height: "350px",
  borderRadius: "50%",
  background: "radial-gradient(circle, rgba(79,70,229,0.1) 0%, transparent 70%)",
  pointerEvents: "none",
  zIndex: 0,
};

const headerStyle: React.CSSProperties = {
  width: "100%",
  maxWidth: "1100px",
  display: "flex",
  alignItems: "center",
  marginBottom: "3rem",
  zIndex: 1,
};

const logoWrapStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: "0.6rem",
};

const logoIconStyle: React.CSSProperties = {
  width: "36px",
  height: "36px",
  borderRadius: "10px",
  background: "var(--primary-gradient)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  boxShadow: "0 4px 14px rgba(124,58,237,0.4)",
};

const logoTextStyle: React.CSSProperties = {
  fontFamily: "var(--font-display)",
  fontWeight: 800,
  fontSize: "1.15rem",
  color: "var(--text-primary)",
  letterSpacing: "-0.02em",
};

const heroBadgeStyle: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: "0.4rem",
  padding: "0.3rem 0.85rem",
  borderRadius: "100px",
  background: "rgba(16,185,129,0.1)",
  border: "1px solid rgba(16,185,129,0.2)",
  color: "var(--status-resolved)",
  fontSize: "0.78rem",
  fontWeight: 600,
  marginBottom: "1.5rem",
};

const heroTitleStyle: React.CSSProperties = {
  fontFamily: "var(--font-display)",
  fontSize: "clamp(2.5rem, 4vw, 3.5rem)",
  fontWeight: 900,
  color: "var(--text-primary)",
  lineHeight: 1.1,
  marginBottom: "1rem",
  letterSpacing: "-0.03em",
};

const heroGradientStyle: React.CSSProperties = {
  background: "var(--primary-gradient)",
  WebkitBackgroundClip: "text",
  WebkitTextFillColor: "transparent",
};

const heroSubtitleStyle: React.CSSProperties = {
  fontSize: "1.05rem",
  color: "var(--text-secondary)",
  lineHeight: 1.6,
  maxWidth: "480px",
};

const statsRowStyle: React.CSSProperties = {
  display: "flex",
  gap: "2rem",
  marginTop: "1rem",
  flexWrap: "wrap",
};

const statItemStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "0.2rem",
};

const statValueStyle: React.CSSProperties = {
  fontFamily: "var(--font-display)",
  fontSize: "1rem",
  fontWeight: 800,
  color: "var(--primary)",
};

const statLabelStyle: React.CSSProperties = {
  fontSize: "0.75rem",
  color: "var(--text-muted)",
  fontWeight: 500,
};
