# 🎫 Ticket Support — React Frontend

> A premium, AI-powered customer support portal built with **React 19**, **TypeScript**, and **Vite**. Submit tickets, chat with GPT-4o in real-time via SSE streaming, track tickets by ID, and browse the full history — no login required.

---

## 📋 Table of Contents

- [Tech Stack](#-tech-stack)
- [Features](#-features)
- [Prerequisites](#-prerequisites)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
  - [1. Install Dependencies](#1-install-dependencies)
  - [2. Configure Environment](#2-configure-environment)
  - [3. Start the Backend](#3-start-the-backend-first)
  - [4. Start the Dev Server](#4-start-the-dev-server)
- [Environment Variables](#-environment-variables)
- [Architecture Overview](#-architecture-overview)
  - [Services Layer](#services-layer)
  - [Context Layer](#context-layer)
  - [SSE Streaming Flow](#sse-streaming-flow)
- [App Views & Components](#-app-views--components)
- [Scripts Reference](#-scripts-reference)
- [Design System](#-design-system)

---

## 🛠 Tech Stack

| Technology | Version | Purpose |
|---|---|---|
| **React** | ^19.2 | UI framework |
| **TypeScript** | ~6.0 | Type safety |
| **Vite** | ^8.0 | Build tool + dev server with HMR |
| **Lucide React** | ^1.17 | Icon library |
| **EventSource API** | Browser native | SSE streaming for real-time AI responses |
| **Fetch API** | Browser native | All HTTP API calls |
| **CSS Variables** | — | Theming system (light/dark mode) |
| **Google Fonts** | Inter + Outfit | Typography |

---

## ✨ Features

- 📝 **Create Tickets** — Submit tickets with name, email, subject & question. No login needed
- 🤖 **Real-Time AI Responses** — AI response text streams word-by-word (SSE) just like ChatGPT
- 🔍 **Track by Ticket ID** — Look up any ticket using its `TKT-XXXXXXXX` ID
- 📜 **History Tab** — Browse all tickets with category + status filters, refresh on demand
- 🌗 **Dark / Light Mode** — Toggle persisted in `localStorage`
- ⚡ **Skeleton Loaders** — No jarring spinners — content shapes fade in while loading
- 🎯 **Progress Steps** — Animated 3-step flow during ticket creation (analyze → classify → respond)
- 💬 **Thread Conversations** — Continue chatting on any open ticket; AI maintains full history context
- ✅ **Resolve Tickets** — Mark tickets as resolved with a confirm modal
- 📱 **Responsive** — Works on desktop, tablet, and mobile
- 🧠 **Memoized** — `useCallback` / `useMemo` / `memo()` used throughout to prevent unnecessary re-renders

---

## 📦 Prerequisites

- **Node.js** ≥ 18.x → [nodejs.org](https://nodejs.org)
- **npm** ≥ 9.x
- **Ticket Support — Node backend** running at `http://localhost:3001` (see backend README)

---

## 📁 Project Structure

```
Ticket Support - React/
│
├── .env                        # Environment variables (git-ignored)
├── .env.example                # Template — copy to .env
├── index.html                  # HTML entry point
├── vite.config.ts              # Vite config + dev proxy to backend
├── tsconfig.json               # TypeScript config
├── package.json
│
└── src/
    ├── main.tsx                # React root mount
    ├── App.tsx                 # Root component — view routing (landing ↔ chat)
    ├── index.css               # Global styles, CSS variables, design tokens
    ├── App.css                 # App-level styles
    │
    ├── types/
    │   └── index.ts            # TypeScript interfaces: Ticket, TicketMessage, etc.
    │
    ├── services/
    │   ├── api.ts              # Base HTTP client (apiFetch, ApiError, buildStreamUrl)
    │   ├── ticketService.ts    # All ticket API calls → Node backend
    │   └── aiService.ts        # Stub (AI is handled server-side)
    │
    ├── contexts/
    │   ├── TicketContext.tsx   # Main app state: tickets, streaming, toasts, loading
    │   ├── ThemeContext.tsx    # Dark/light theme toggle + persistence
    │   └── AuthContext.tsx     # Auth context (not active — app is loginless)
    │
    ├── views/
    │   ├── LandingPage.tsx     # Three-tab panel: Create / Track / History
    │   └── TicketDetails.tsx   # Full-screen chat view with streaming AI bubble
    │
    └── components/
        ├── SharedLayout.tsx    # Two-column layout with hero section
        ├── SkeletonLoader.tsx  # SkeletonMessage, SkeletonHistoryItem, SkeletonChatMessages
        ├── Toast.tsx           # Toast notification system
        ├── ConfirmModal.tsx    # Confirmation dialog (used for resolve)
        ├── Navbar.tsx          # Top navigation bar
        ├── Sidebar.tsx         # Side navigation (desktop)
        ├── BottomNav.tsx       # Mobile bottom navigation
        └── StatCard.tsx        # Stat display card
```

---

## 🚀 Getting Started

### 1. Install Dependencies

```bash
cd "Ticket Support - React"
npm install
```

### 2. Configure Environment

Copy the example and update as needed:

```bash
cp .env.example .env
```

The default `.env` works for local development out of the box:

```env
VITE_API_URL=http://localhost:3001/api
VITE_APP_NAME=AI Support Portal
VITE_APP_VERSION=1.0.0
```

> All Vite environment variables must be prefixed with `VITE_` to be accessible in browser code via `import.meta.env.VITE_XXX`.

### 3. Start the Backend First

The React app communicates with the Node.js backend. Make sure it's running:

```bash
# In a separate terminal:
cd "Ticket Support - Node"
npm run dev
# ✅ Server should be at http://localhost:3001
```

See the [backend README](../Ticket%20Support%20-%20Node/README.md) for full setup instructions.

### 4. Start the Dev Server

```bash
npm run dev
```

Expected output:
```
  VITE v8.x.x  ready in 300ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: http://192.168.x.x:5173/
```

Open **http://localhost:5173** in your browser.

> 💡 The Vite dev server proxies all `/api/*` requests to `http://localhost:3001`, so there are no CORS issues during development even if `VITE_API_URL` is set to the full URL.

---

## ⚙️ Environment Variables

| Variable | Required | Default | Description |
|---|---|---|---|
| `VITE_API_URL` | Yes | `http://localhost:3001/api` | Full base URL of the Node backend API |
| `VITE_APP_NAME` | No | `AI Support Portal` | App name shown in UI |
| `VITE_APP_VERSION` | No | `1.0.0` | App version (informational) |

### Per-Environment Setup

| File | When it loads | Committed to git? |
|---|---|---|
| `.env` | Always | ❌ No |
| `.env.local` | Always (overrides `.env`) | ❌ No |
| `.env.development` | `npm run dev` only | ✅ Yes (no secrets) |
| `.env.production` | `npm run build` only | ✅ Yes (no secrets) |
| `.env.example` | Never (template only) | ✅ Yes |

### Production Example (`.env.production`)

```env
VITE_API_URL=https://your-backend.railway.app/api
VITE_APP_NAME=AI Support Portal
VITE_APP_VERSION=1.0.0
```

---

## 🏗 Architecture Overview

### Services Layer

```
src/services/
├── api.ts           Base fetch wrapper
│                    → apiFetch<T>()    — typed JSON fetch with error handling
│                    → ApiError         — typed error class with status + code
│                    → buildStreamUrl() — constructs SSE endpoint URL
│
└── ticketService.ts  All API calls to the Node backend
                     → getTickets(params)        GET  /api/tickets
                     → getTicketById(id)         GET  /api/tickets/:id
                     → createTicket(...)         POST /api/tickets
                     → addUserMessage(id, msg)   POST /api/tickets/:id/messages
                     → getChatStreamUrl(id)      builds SSE URL
                     → resolveTicket(id)         PUT  /api/tickets/:id/resolve
                     → closeTicket(id)           PUT  /api/tickets/:id/close
```

### Context Layer

**`TicketContext`** is the single source of truth for app state:

| State | Type | Description |
|---|---|---|
| `selectedTicket` | `Ticket \| null` | Currently open ticket |
| `loading` | `boolean` | General loading flag (lookup, history) |
| `isAiTyping` | `boolean` | True while SSE stream is open |
| `streamingText` | `string` | Accumulates AI response chunks in real-time |
| `creationProgress` | `{ active, step, text }` | Ticket creation 3-step animation |
| `toasts` | `ToastMessage[]` | Active toast notifications |

All context functions are wrapped in `useCallback` for stable references.

### SSE Streaming Flow

```
User types message → clicks Send
         │
         ▼
POST /api/tickets/:id/messages
  → Saves user message to PostgreSQL
  → Returns updated ticket (shown immediately in UI)
         │
         ▼
EventSource('/api/tickets/:id/chat-stream')
  → event: connected   → connection established
  → event: chunk       → { chunk: "Hello" }  ← appended to streamingText state
  → event: chunk       → { chunk: " there" } ← text grows word-by-word in bubble
  → event: done        → { ticket: {...} }   ← AI message saved to DB, UI updated
         │
         ▼
EventSource.close()
isAiTyping = false, streamingText = ""
selectedTicket updated with final AI message
```

The streaming bubble in `TicketDetails.tsx`:
- Shows **animated dots** while waiting for first chunk
- Switches to **live growing text** once chunks arrive
- Shows a **blinking cursor** at the end of streaming text
- Replaced with a permanent `MessageBubble` when streaming completes

---

## 🖼 App Views & Components

### `LandingPage.tsx` — Three-tab panel

| Tab | What it does |
|---|---|
| **Create** | Form with Name, Email, Subject, Question → submits to backend → animated progress → opens chat |
| **Track** | Enter `TKT-XXXXXXXX` → fetches ticket from API → opens chat |
| **History** | Loads all tickets from API with Category + Status filters → skeleton while loading → click any to open |

**Create flow — 3-step animated progress:**
1. 🔍 Analyzing your issue
2. ⚡ Detecting category
3. 💬 Generating AI response

### `TicketDetails.tsx` — Chat view

- **Header:** Ticket ID badge + "Mark as Resolved" button + close/back
- **Metadata row:** Subject title + category badge + status badge + created date
- **Messages area:** Thread of `MessageBubble` components + streaming `StreamingBubble`
- **Input area:** Textarea (Enter to send, Shift+Enter for newline) + Send button
- **Resolved notice:** Replaces input when ticket is Resolved or Closed

### `SkeletonLoader.tsx` — Loading states

| Component | Used in |
|---|---|
| `SkeletonMessage` | Chat area while messages load |
| `SkeletonHistoryItem` | History tab while tickets load (shows 3) |
| `SkeletonChatMessages` | Full chat area skeleton (AI + User + AI) |

### `SharedLayout.tsx` — Two-column layout

Left side: Hero section with title, description, features, and stats  
Right side: Dynamic content — either `LandingPage` or `TicketDetails`

Responsive: stacks vertically on screens < 950px

---

## 📜 Scripts Reference

| Command | Description |
|---|---|
| `npm run dev` | Start Vite dev server with HMR at `http://localhost:5173` |
| `npm run build` | TypeScript check + production bundle to `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint across all `.ts` / `.tsx` files |

---

## 🎨 Design System

All design tokens are defined as CSS variables in `src/index.css`.

### Color Palette

| Token | Light | Dark | Usage |
|---|---|---|---|
| `--primary` | `#7c3aed` | `#8b5cf6` | Buttons, links, accents |
| `--primary-gradient` | violet→indigo | violet→indigo | Primary button bg, hero text |
| `--bg-app` | `#f8fafc` | `#090a0f` | Page background |
| `--bg-card` | `rgba(255,255,255,0.95)` | `rgba(17,19,31,0.7)` | Card backgrounds |
| `--text-primary` | `#0f172a` | `#f8fafc` | Main text |
| `--text-secondary` | `#475569` | `#94a3b8` | Subtext |
| `--text-muted` | `#64748b` | `#64748b` | Placeholder, timestamps |

### Status Badge Colors

| Status | Color |
|---|---|
| Open | Blue `#3b82f6` |
| AI Responded | Purple `#8b5cf6` |
| Waiting For User | Amber `#f59e0b` |
| Resolved | Emerald `#10b981` |
| Closed | Slate `#64748b` |

### Category Badge Colors

| Category | Color |
|---|---|
| Technical | Purple |
| Billing | Emerald |
| Account | Amber |
| General | Cyan |

### Typography

- **Body:** `Inter` (Google Fonts) — weights 300–700
- **Display / Headings:** `Outfit` (Google Fonts) — weights 400–800
- Loaded via `@import` in `index.css`
#   t i c k e t _ s u p p o r t _ a i _ r e a c t  
 