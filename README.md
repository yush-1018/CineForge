# CineForge

**Open-Source Autonomous Multi-Agent AI Film Studio**

CineForge is a human-in-the-loop (HITL) Director workspace that orchestrates a 5-agent filmmaking pipeline to transform story prompts and scripts into structured screenplays, consistent character sheets, calibrated voiceovers, and rendered video cuts.

---

## Live Deployments & Documentation

| Resource | Link |
| :--- | :--- |
| **Live App (Production)** | [https://cine-forge-two.vercel.app](https://cine-forge-two.vercel.app) |
| **Live App (Latest Vercel Build)** | [https://cine-forge-kjp1tkp9d-yush-1018s-projects.vercel.app](https://cine-forge-kjp1tkp9d-yush-1018s-projects.vercel.app) |
| **Backend API (Render)** | [https://cineforge-31xo.onrender.com](https://cineforge-31xo.onrender.com) |
| **Backend Health Check** | [https://cineforge-31xo.onrender.com/api/health](https://cineforge-31xo.onrender.com/api/health) |
| **GitHub Repository** | [https://github.com/yush-1018/CineForge](https://github.com/yush-1018/CineForge) |
| **Summary PRD (PDF)** | [`CineForge_PRD_Formatted.pdf`](./CineForge_PRD_Formatted.pdf) |
| **Full Architecture PRD (PDF)** | [`CineForge_PRD.pdf`](./CineForge_PRD.pdf) |
| **Additional Docs** | [`docs/`](./docs) |

---

## Multi-Agent Pipeline

CineForge divides film production into 4 reviewable stages orchestrated by 5 specialized agents:

| Stage | Agent(s) | Output | Studio Viewer |
| :--- | :--- | :--- | :--- |
| **1. Screenplay** | Script Agent | Narrative, scene breakdown, camera directions, dialogue | `ScriptViewer` (versioned) |
| **2. Cast & Continuity** | Character Agent | Persistent character profiles & visual reference sheets | `CharacterViewer` |
| **3. Voice & Acoustics** | Voiceover Agent | Synchronized dialogue tracks (EBU R128 loudness) | `AudioViewer` (gender filter) |
| **4. Video & Master Cut** | Video + Editor Agents | 24fps CFR shots, `MediaValidator` quality gate, stitched MP4 | `VideoViewer` |

Each stage pauses for **Director Approval** before advancing—allowing you to approve or submit revision feedback directly in chat.

---

## Key Features

- **Human-in-the-Loop Stage Gates:** Review, revise, and approve each production stage sequentially before moving to the next.
- **Fail-Safe Auth & Guest Director Mode:** Supports Google OAuth (with client-side JWT decode fallback) and 1-click **Continue as Guest Director** for immediate studio access.
- **Context-Aware Offline/Demo Director:** Extracts genre, setting, and character names from your prompt (`frontend/src/utils/offlineDirector.ts`) and persists projects, chat messages, and workflow states in `localStorage` when running without a live `ai-service`.
- **Resilient API Client:** Automatically normalizes `VITE_API_URL` (`/api`) and gracefully falls back for project CRUD operations.
- **Modern Studio UI:** 3D glassmorphic landing page, Dark/Light theme toggle, real-time agent thinking steps, and a centralized `ArtifactManager`.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React, Vite, TypeScript, Tailwind CSS, Framer Motion, Lucide Icons, `@react-oauth/google` |
| **Backend** | Node.js, Express, TypeScript, Mongoose (MongoDB Atlas), Zod |
| **AI Service** | Python, FastAPI, LangGraph, Google Gemini, FFmpeg |
| **Infrastructure** | Docker, MongoDB, Redis, MinIO, Vercel (Frontend), Render (Backend & AI Service) |

---

## Repository Structure

```text
CineForge/
├── frontend/               # React + Vite + TypeScript studio UI (Vercel)
├── backend/                # Node.js + Express + MongoDB API server (Render)
├── ai-service/             # Python + FastAPI + LangGraph AI pipeline & FFmpeg
├── docs/                   # PRD, TDD, and milestone documentation
├── CineForge_PRD.pdf       # Comprehensive system architecture PRD
├── CineForge_PRD_Formatted.pdf # Concise formatted PRD
└── docker-compose.yml      # Full local multi-container setup
```

---

## Local Development

### Option 1: Full Stack (Docker Compose)

1. **Clone the repository**
   ```bash
   git clone https://github.com/yush-1018/CineForge.git
   cd CineForge
   ```

2. **Add Gemini API key**
   Create `ai-service/.env`:
   ```env
   GEMINI_API_KEY="your_google_gemini_api_key_here"
   ```

3. **Start all services**
   ```bash
   docker compose up --build
   ```
   Local endpoints:
   - Frontend: `http://localhost:5173`
   - Backend: `http://localhost:3000`
   - AI Service: `http://localhost:8000`
   - MongoDB: `localhost:27017` | Redis: `localhost:6379` | MinIO: `localhost:9000` (Console: `9001`)

### Option 2: Frontend Only (Quick Preview)

```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` (or visit [https://cine-forge-two.vercel.app](https://cine-forge-two.vercel.app)) and click **Continue as Guest Director** to test the full 4-stage workflow.

---

## Cloud Deployment Environment Variables

| Service | Platform | Root / Dockerfile | Required Variables |
| :--- | :--- | :--- | :--- |
| **Frontend** | Vercel | `frontend` | `VITE_API_URL`, `VITE_GOOGLE_CLIENT_ID` |
| **Backend** | Render | `backend/Dockerfile` | `PORT`, `NODE_ENV`, `MONGO_URI`, `JWT_SECRET`, `GOOGLE_CLIENT_ID`, `INTERNAL_API_KEY`, `AI_SERVICE_URL` |
| **AI Service** | Render | `ai-service/Dockerfile` | `PORT`, `GEMINI_API_KEY`, `INTERNAL_API_KEY` |
