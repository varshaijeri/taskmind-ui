# 🖥️ TaskMind AI — Frontend Dashboard

**Modern React + Redux Toolkit + TypeScript + Tailwind CSS web interface for TaskMind AI.**

This application provides a real-time split-screen productivity workspace connected to the **TaskMind AI Spring Boot backend**. Users can manage MySQL-persisted tasks through a responsive task board while interacting with an autonomous Groq AI agent, ingesting project notes for Retrieval-Augmented Generation (RAG), and generating structured daily execution plans.

---

## ✨ Features

- **Real-Time MySQL Task Board (`tasksSlice`):** Create, filter (`ALL`, `TODO`, `IN_PROGRESS`, `DONE`), cycle statuses, track overdue deadlines, and delete tasks.
- **Autonomous AI Agent Chat (`aiSlice`):** Multi-turn conversational assistant powered by Groq (`@Tool` calling) that automatically refreshes the Task Board whenever the AI creates, updates, or deletes tasks in the database.
- **Persistent MySQL Session History:** Reloads prior chat messages across page refreshes using `sessionId` stored in `localStorage` and backed by Spring AI JDBC Session persistence.
- **RAG Knowledge Ingestion:** Paste Markdown or plain-text checklists and project specs to embed them into the backend vector store (`SimpleVectorStore` + Gemini Embeddings).
- **Structured Daily Execution Plan:** One-click AI planner that synthesizes active tasks, overdue warnings, and missing tasks inferred from ingested notes.

---

## 🛠️ Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework & Build Tool** | React 19, Vite, TypeScript |
| **State Management** | Redux Toolkit (`@reduxjs/toolkit`), React-Redux |
| **Styling & Icons** | Tailwind CSS v4, Lucide React |
| **Containerization & Hosting** | Multi-stage Docker (`node:22-alpine` + `nginx:alpine`), Railway |

---

## 🏗️ Project Structure

```text
src/
├── api.ts                       # Typed fetch wrapper with X-API-KEY authentication
├── types.ts                     # Shared TypeScript interfaces for Tasks, Chat & Daily Plan
├── store/
│   ├── store.ts                 # Redux Toolkit store configuration
│   ├── hooks.ts                 # Typed useAppDispatch & useAppSelector hooks
│   ├── tasksSlice.ts            # CRUD async thunks & task filter state
│   └── aiSlice.ts               # Agent chat, RAG ingestion & daily plan thunks
├── components/
│   ├── TaskBoard.tsx            # Left pane: task creation form, filters & task list
│   ├── AiAssistant.tsx          # Right pane: tabbed AI Agent, RAG Notes & Daily Plan
│   └── DailyPlanView.tsx        # Structured JSON daily execution plan renderer
├── App.tsx                      # Main split-screen layout & global error banner
└── main.tsx                     # Redux Provider & React DOM entry point
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js 20+** and **npm**
- Running instance of the **TaskMind AI Spring Boot Backend** (local or deployed on Railway)

### Environment Variables

Create a `.env` file in the root of `taskmind-ui`:

| Variable | Description | Example |
| :--- | :--- | :--- |
| `VITE_API_BASE_URL` | Base URL of your Spring Boot backend (no trailing slash) | `https://railway.app` |
| `VITE_API_KEY` | API key matching `APP_API_KEY` on the backend | `your-secret-api-key` |

### Run Locally

```bash
# 1. Install dependencies
npm install

# 2. Start the Vite development server
npm run dev
```

Open **`http://localhost:5173`** in your browser.

---

## 🐳 Docker & Railway Deployment

This project includes a multi-stage `Dockerfile` that builds the Vite production bundle with `VITE_*` build arguments and serves it via Nginx with SPA fallback routing (`try_files $uri $uri/ /index.html`).

### Deploy on Railway
1. Push this repository to GitHub.
2. Create a new service from your GitHub repo in **Railway**.
3. Add `VITE_API_BASE_URL` and `VITE_API_KEY` in the service's **Variables** tab.
4. Generate a public domain under **Settings → Networking**.
5. Add your new frontend domain to `CORS_ORIGINS` in your backend Railway service's environment variables.

---

## 🔗 Related Repository
- **Backend API (Java 25 + Spring Boot + Spring AI + MySQL + MCP):** `taskmind-ai`

---

## 📄 License
This project is open source and available under the [MIT License](LICENSE).
