import React, { useState } from "react";
import { TicketProvider, useTickets } from "./contexts/TicketContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import { ToastContainer } from "./components/Toast";
import { SharedLayout } from "./components/SharedLayout";
import { LandingPage } from "./views/LandingPage";
import { TicketDetails } from "./views/TicketDetails";
import type { Ticket } from "./types";

type AppView = "landing" | "chat";

const InnerApp: React.FC = () => {
  const { selectTicket } = useTickets();
  const [currentView, setCurrentView] = useState<AppView>("landing");
  const [activeTicket, setActiveTicket] = useState<Ticket | null>(null);

  const handleTicketReady = (ticket: Ticket) => {
    setActiveTicket(ticket);
    selectTicket(ticket.id);
    setCurrentView("chat");
  };

  const handleBackToLanding = () => {
    selectTicket("");
    setActiveTicket(null);
    setCurrentView("landing");
  };

  return (
    <div style={appShellStyle}>
      <SharedLayout ratio="30/70">
        {currentView === "landing" && (
          <LandingPage onTicketReady={handleTicketReady} />
        )}

        {currentView === "chat" && activeTicket && (
          <TicketDetails
            ticket={activeTicket}
            onBackToList={handleBackToLanding}
          />
        )}
      </SharedLayout>

      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <TicketProvider>
        <InnerApp />
      </TicketProvider>
    </ThemeProvider>
  );
}

const appShellStyle: React.CSSProperties = {
  width: "100vw",
  height: "100vh",
  overflow: "hidden",
  display: "flex",
  flexDirection: "column",
  background: "var(--bg-app)",
};

const chatViewStyle: React.CSSProperties = {
  flex: 1,
  display: "flex",
  flexDirection: "column",
  minHeight: 0,
  overflow: "hidden",
};
