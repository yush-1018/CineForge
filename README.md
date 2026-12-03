# CineForge

> **Live App:** [https://cine-forge-two.vercel.app](https://cine-forge-two.vercel.app) | **Latest Deployment:** [https://cine-forge-kjp1tkp9d-yush-1018s-projects.vercel.app](https://cine-forge-kjp1tkp9d-yush-1018s-projects.vercel.app) | **Backend API:** [https://cineforge-31xo.onrender.com](https://cineforge-31xo.onrender.com)

**CineForge** is an open-source, AI-powered agentic film studio with a human-in-the-loop (HITL) Director workspace for orchestrating multi-agent workflows that turn story prompts and scripts into cinematic trailers and short films.

Powered by a **5-agent pipeline** (**Script**, **Character**, **Voiceover**, **Video**, and **Editor**), CineForge breaks filmmaking down into reviewable stages. You act as the Director—guiding the AI through an interactive chat interface while reviewing, revising, and approving structured scripts, character continuity sheets, voiceover tracks, and rendered video shots before the final cut is assembled.

---

## Live Deployments & Documentation

- **Live Frontend (Vercel Production):** [https://cine-forge-two.vercel.app](https://cine-forge-two.vercel.app)
- **Live Frontend (Latest Vercel URL):** [https://cine-forge-kjp1tkp9d-yush-1018s-projects.vercel.app](https://cine-forge-kjp1tkp9d-yush-1018s-projects.vercel.app)
- **Live Backend API (Render):** [https://cineforge-31xo.onrender.com](https://cineforge-31xo.onrender.com) ([Health Check](https://cineforge-31xo.onrender.com/api/health))
- **GitHub Repository:** [https://github.com/yush-1018/CineForge](https://github.com/yush-1018/CineForge)
- **Product Requirements Documents (PRD):**
  - Summary PRD: [`CineForge_PRD_Formatted.pdf`](./CineForge_PRD_Formatted.pdf)
  - Comprehensive Architecture & System PRD: [`CineForge_PRD.pdf`](./CineForge_PRD.pdf)
  - Additional Docs: [`docs/`](./docs)

---

## Key Features & Recent Updates

- **4-Stage Human-in-the-Loop Pipeline:**
  1. **Script Agent** — Generates structured narrative, scene breakdowns, camera movements, and dialogue (`ScriptViewer` with version history).
  2. **Character Agent** — Builds persistent character continuity sheets and visual profiles (`CharacterViewer`).
  3. **Voiceover Agent** — Produces dialogue tracks calibrated to EBU R128 broadcast loudness (`AudioViewer` with gender filtering & playback).
  4. **Video & Editor Agents** — Renders 24fps CFR video shots, validates quality gates (`MediaValidator`), and stitches the master film (`VideoViewer`).
- **Fail-Safe Auth & Instant Guest Director Mode:** Supports Google OAuth (with direct client token parsing fallback) plus a 1-click **Continue as Guest Director** flow for instant studio evaluation.
- **Context-Aware Offline/Demo Director Engine:** Automatically detects genre, setting, and character names from your prompt (`frontend/src/utils/offlineDirector.ts`) and persists projects, chat history, and stage approvals in `localStorage` when running without a live `ai-service`.
- **Resilient API Client & Fallbacks:** Normalizes `VITE_API_URL` (`/api`) automatically and falls back cleanly for project CRUD operations when the backend is unreachable.
- **Interactive Studio Showcase & Theme Toggle:** Features a 3D glassmorphic landing page showcasing all 5 studio departments and full Dark/Light theme support across the workspace.

---

## Tech Stack

- **Frontend:** React, Vite, TypeScript, Tailwind CSS, Framer Motion, Lucide Icons, `@react-oauth/google`
- **Backend:** Node.js, Express, TypeScript, Mongoose (MongoDB), Zod
- **AI Service:** Python, FastAPI, LangGraph, Google Gemini, FFmpeg
- **Infrastructure & Deployment:** Docker, MongoDB Atlas, Redis, MinIO (Object Storage), Vercel (Frontend), Render (Backend & AI Service)

---

## Repository Structure

```text
CineForge/
├── frontend/          # React + Vite + TypeScript studio UI (Vercel)
├── backend/           # Node.js + Express + MongoDB API server (Render)
├── ai-service/        # Python + FastAPI + LangGraph AI pipeline & FFmpeg
├── docs/              # PRD, TDD, and milestone documentation
└── docker-compose.yml # Full local multi-container setup
```

---

## Local Development Setup

### Option 1: Docker Compose (Full Stack)

1. **Clone the repository**
   ```bash
   git clone https://github.com/yush-1018/CineForge.git
   cd CineForge
   ```

2. **Configure environment variables**
   Create `ai-service/.env` with your Gemini API key:
   ```env
   GEMINI_API_KEY="your_google_gemini_api_key_here"
   ```

3. **Build and start all containers**
   ```bash
   docker compose up --build
   ```
   Services launched:
   - **Frontend:** `http://localhost:5173`
   - **Backend (Node.js):** `http://localhost:3000`
   - **AI Service (FastAPI):** `http://localhost:8000`
   - **MongoDB:** `localhost:27017`
   - **Redis:** `localhost:6379`
   - **MinIO:** `localhost:9000` (Console at `9001`)

### Option 2: Frontend Only (Quick Local Preview)

```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` (or use the live deployed link [https://cine-forge-two.vercel.app](https://cine-forge-two.vercel.app)) and click **Continue as Guest Director** to test the full 4-stage workflow.

---

## Cloud Deployment Environment Variables

- **Frontend (Vercel — Root Directory: `frontend`):**
  - `VITE_API_URL` — Backend API base URL (`https://cineforge-31xo.onrender.com/api`)
  - `VITE_GOOGLE_CLIENT_ID` — Google OAuth 2.0 Client ID
- **Backend (Render — `backend/Dockerfile`):**
  - `PORT`, `NODE_ENV`, `MONGO_URI`, `JWT_SECRET`, `GOOGLE_CLIENT_ID`, `INTERNAL_API_KEY`, `AI_SERVICE_URL`
- **AI Service (Render — `ai-service/Dockerfile`):**
  - `PORT`, `GEMINI_API_KEY`, `INTERNAL_API_KEY`
