# Resume Intelligence and Job Discovery Platform

A full-stack AI-powered resume intelligence platform built with FastAPI, LangChain, NVIDIA hosted NIM APIs, FAISS, React, Vite, Tailwind CSS, TanStack Query, and Framer Motion.

The implementation follows the provided `DESIGN.md` QuestUI fantasy design system and keeps all inference calls on NVIDIA's hosted API endpoint. No local LLM or embedding model is deployed.

## Features

- PDF and DOCX resume upload with 10 MB validation on frontend and backend.
- Resume parsing with PyMuPDF and python-docx.
- Chunking with `RecursiveCharacterTextSplitter(chunk_size=500, chunk_overlap=50)`.
- Hosted NVIDIA NIM embeddings through `NVIDIAEmbeddings` using `nvidia/nv-embedqa-e5-v5`.
- FAISS index persistence under `storage/vectors/{session_id}.faiss` with `{session_id}_meta.json` metadata.
- 24-hour automatic cleanup with APScheduler.
- Resume insights via LCEL chains and NVIDIA-hosted ChatNVIDIA models.
- Standard chat endpoint and Server-Sent Events streaming endpoint.
- JSearch through RapidAPI with Adzuna fallback for job discovery.
- Suggested jobs from inferred role fits.
- Resume vs job description matcher.
- Resume rewrite suggestions.
- Career path projection.
- Multi-resume comparison for up to three resumes.
- Cover letter generation.
- Typed React service layer using Axios and TanStack Query.
- Framer Motion page transitions, card hover effects, and list animations.
- Dockerfile for backend and docker-compose orchestration for backend and frontend.

## Repository structure

```text
resume-intelligence-platform/
├── DESIGN.md
├── README.md
├── docker-compose.yml
├── .gitignore
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── .env.example
│   ├── app/
│   │   ├── main.py
│   │   ├── api/
│   │   │   ├── router.py
│   │   │   └── routes/
│   │   │       ├── chat.py
│   │   │       ├── health.py
│   │   │       ├── insights.py
│   │   │       ├── intelligence.py
│   │   │       ├── jobs.py
│   │   │       └── resume.py
│   │   ├── core/
│   │   │   ├── config.py
│   │   │   ├── limits.py
│   │   │   └── logging.py
│   │   ├── models/
│   │   │   └── session.py
│   │   ├── schemas/
│   │   │   ├── chat.py
│   │   │   ├── common.py
│   │   │   ├── insights.py
│   │   │   ├── intelligence.py
│   │   │   ├── jobs.py
│   │   │   └── resume.py
│   │   └── services/
│   │       ├── chains.py
│   │       ├── chat_service.py
│   │       ├── cleanup.py
│   │       ├── document_parser.py
│   │       ├── insights_service.py
│   │       ├── intelligence_service.py
│   │       ├── jobs_service.py
│   │       ├── llm.py
│   │       ├── resume_service.py
│   │       ├── session_store.py
│   │       └── vector_store.py
│   └── storage/
│       ├── uploads/.gitkeep
│       └── vectors/.gitkeep
└── frontend/
    ├── Dockerfile
    ├── nginx.conf
    ├── package.json
    ├── .env.example
    ├── index.html
    ├── postcss.config.js
    ├── tailwind.config.ts
    ├── tsconfig.json
    ├── tsconfig.node.json
    ├── vite.config.ts
    └── src/
        ├── App.tsx
        ├── main.tsx
        ├── components/
        ├── hooks/
        ├── lib/
        ├── pages/
        ├── styles/
        └── types/
```

## Backend setup

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

Edit `.env` and set at least:

```env
NVIDIA_API_KEY=nvapi-your-key
FRONTEND_ORIGIN=http://localhost:5173
```

Optional job provider keys:

```env
JSEARCH_RAPIDAPI_KEY=your-rapidapi-key
ADZUNA_APP_ID=your-adzuna-app-id
ADZUNA_APP_KEY=your-adzuna-app-key
```

Start the API:

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

API docs are available at `http://localhost:8000/docs`.

## Frontend setup

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

The frontend runs at `http://localhost:5173`.

## Docker usage

Create `backend/.env` from `backend/.env.example`, then run:

```bash
docker compose up --build
```

The React app is served at `http://localhost:5173`. In Docker, Nginx proxies `/api` to the backend service.

## Environment variable reference

| Variable | Required | Default | Purpose |
|---|---:|---|---|
| `NVIDIA_API_KEY` | Yes | empty | API key for hosted NVIDIA NIM inference. |
| `NVIDIA_BASE_URL` | Yes | `https://integrate.api.nvidia.com/v1` | Hosted NVIDIA API base URL. |
| `PRIMARY_LLM_MODEL` | No | `meta/llama-3.1-8b-instruct` | Primary ChatNVIDIA model. |
| `FALLBACK_LLM_MODEL` | No | `mistralai/mistral-7b-instruct-v0.3` | Fallback ChatNVIDIA model. |
| `EMBEDDING_MODEL` | No | `nvidia/nv-embedqa-e5-v5` | NVIDIA hosted embedding model. |
| `FRONTEND_ORIGIN` | Yes | `http://localhost:5173` | Only CORS origin allowed. |
| `MAX_UPLOAD_MB` | No | `10` | Hard upload cap in megabytes. |
| `SESSION_TTL_HOURS` | No | `24` | Session expiry and cleanup age. |
| `JSEARCH_RAPIDAPI_KEY` | No | empty | Enables JSearch provider. |
| `JSEARCH_RAPIDAPI_HOST` | No | `jsearch.p.rapidapi.com` | RapidAPI host header. |
| `ADZUNA_APP_ID` | No | empty | Enables Adzuna fallback. |
| `ADZUNA_APP_KEY` | No | empty | Enables Adzuna fallback. |
| `ADZUNA_COUNTRY` | No | `us` | Adzuna country code. |

## API overview

### Resume routes

- `POST /api/resume/upload` — upload one PDF or DOCX resume.
- `POST /api/resume/upload-multiple` — upload up to three resumes.
- `GET /api/resume/status/{session_id}` — poll processing status.
- `DELETE /api/resume/{session_id}` — delete a session and files.

### Insight routes

- `POST /api/insights/analyze` — generate or return cached structured insight JSON.
- `GET /api/insights/{session_id}` — read cached insights only.

### Chat routes

- `POST /api/chat/ask` — standard RAG chat response.
- `POST /api/chat/ask/stream` — token streaming via Server-Sent Events.

### Jobs routes

- `POST /api/jobs/search` — job search with JSearch primary and Adzuna fallback.
- `POST /api/jobs/suggested/{session_id}` — search from extracted top role fits.

### Intelligence routes

- `POST /api/intelligence/match` — resume vs job description matching.
- `POST /api/intelligence/rewrite` — resume bullet or section rewrite suggestions.
- `POST /api/intelligence/career-path` — three-step career roadmap.
- `POST /api/intelligence/compare` — compare two or three uploaded resume sessions.
- `POST /api/intelligence/cover-letter` — generate role-specific cover letter.

## Security notes

- Secrets are read only from backend `.env` and never sent to the frontend.
- `.env` files are ignored by Git.
- CORS permits only `FRONTEND_ORIGIN`.
- Uploads are rejected unless PDF or DOCX and under 10 MB.
- LLM/embedding endpoints are rate-limited with SlowAPI where model inference is triggered.

## Development notes

- The backend intentionally uses LCEL chains with `ainvoke` and `astream`; there are no legacy `.run()` or `.predict()` calls.
- FAISS is persisted as a raw `{session_id}.faiss` index. Metadata, chunks, and insight cache live in `{session_id}_meta.json`.
- Resume text is stored in metadata to support full-resume insight prompts and regeneration after server restart.
