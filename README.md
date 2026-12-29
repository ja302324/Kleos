# Kleos

[![CI](https://github.com/ja302324/Kleos/actions/workflows/ci.yml/badge.svg)](https://github.com/ja302324/Kleos/actions/workflows/ci.yml)

> *From the Greek word for glory achieved through great deeds — inspired by the biblical Paraclete, the helper and advocate.*

Kleos is an AI-powered design companion. Describe your creative vision, and Kleos finds the inspiration, suggests design directions, and helps you create.

---

## Features

- **AI Design Briefs** — Describe a project and get 3 distinct design directions powered by Claude AI
- **Inspiration Engine** — Each direction comes with curated inspiration images from Unsplash
- **Kleos Spirit** — An animated geodesic orb that responds to your interactions (voice coming soon)
- **Project Library** — Save and revisit your briefs and design directions
- **Voice Interface** — Talk to Kleos directly using Web Speech API *(Sprint 4)*

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React + Vite |
| Backend | Python + FastAPI |
| Database & Auth | Supabase (PostgreSQL) |
| AI | Anthropic Claude API |
| Images | Unsplash API |
| Animation | HTML5 Canvas |
| Deployment | Vercel *(Sprint 5)* |

---

## Project Structure

```
kleos/
├── design-companion/     # React frontend
│   ├── src/
│   │   ├── components/   # Shared components (KleosOrb)
│   │   ├── pages/        # GetStarted, SignIn, SignUp, Dashboard
│   │   ├── services/     # API service layer (kleosApi.js)
│   │   └── supabaseClient.js
│   └── ...
├── backend/              # FastAPI backend
│   ├── main.py           # API routes
│   ├── tests/
│   ├── requirements.txt
│   └── .env              # API keys (not committed)
├── supabase/             # Local Supabase config and migrations
└── docs/CI.md            # What CI checks and how to run it
```

---

## Getting Started

### Prerequisites
- Node.js 22+
- Python 3.12+
- Supabase account
- Anthropic API key
- Unsplash developer account

### Frontend

```bash
cd design-companion
npm install
npm run dev
```

Copy `design-companion/.env.example` to `.env.local` and fill it in. `VITE_API_URL` is the address
of the deployed backend; leave it empty to use the local one.

### Backend

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload
```

Copy `backend/.env.example` to `.env` and fill it in. When deployed, set `ALLOWED_ORIGINS` to the
address of the site.

### Checks

```bash
cd design-companion && npm run lint && npm test && npm run build && npm run size
cd backend && pip install -r requirements-dev.txt && ruff check . && pytest
```

See [docs/CI.md](docs/CI.md) for the full pipeline.

---

## Sprint Roadmap

- [x] **Sprint 1** — Supabase auth, database schema, React + Vite setup
- [x] **Sprint 2** — Landing page, auth UI, dashboard shell, React Router
- [x] **Sprint 3** — Claude API + Unsplash API integration
- [ ] **Sprint 4** — Voice interface, Web Speech API, audio-reactive orb
- [ ] **Sprint 5** — Polish, mobile responsiveness, Vercel deployment

---

## License

MIT
