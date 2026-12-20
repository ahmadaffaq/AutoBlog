# AutoBlog

AI blog writing and auto-publishing for WordPress. AutoBlog plans topics, writes SEO-ready
articles (title, meta description, slug, focus keyword, readability score, JSON-LD schema) and
publishes them to WordPress on a schedule. New posts can also be shared to social networks.

```
AutoBlog/
├── backend/     Express + TypeScript API, Prisma ORM, built-in scheduler   → deploy to Railway / Render / Fly
├── frontend/    React + Vite + Tailwind single-page app                    → deploy to Netlify / Vercel
└── docs/        Prompt docs, deployment and security notes
```

Each folder is self-contained (its own `package.json`, `.env.example`, deploy config) and can be
deployed on its own. The root `pnpm-workspace.yaml` is only a convenience for local development.

## Stack

| Layer      | Tech                                                                  |
| ---------- | --------------------------------------------------------------------- |
| Database   | **Supabase** Postgres (via Prisma), Row Level Security enabled        |
| Files      | **Supabase Storage** (local disk fallback in development)             |
| Scheduling | Built-in scheduler inside the API — **no n8n, no Redis**               |
| Backend    | Node 20, Express 4, Zod validation, Helmet, rate limiting, JWT auth   |
| AI         | Groq (system key or per-user key)                                     |
| Frontend   | React 18, Vite 5, Tailwind 3, Radix UI, TipTap editor                 |

## Local development

Requirements: Node 20+, pnpm 9+, a Supabase project (free tier is fine).

```bash
pnpm install

# 1. Configure the API
cp backend/.env.example backend/.env      # fill in Supabase URLs + secrets
cp frontend/.env.example frontend/.env

# 2. Create the database tables in Supabase
pnpm db:deploy

# 3. Run both apps
pnpm dev            # API on :3001, web on :5173
```

Generate secrets with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"   # JWT_SECRET
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"   # ENCRYPTION_KEY
```

## How scheduling works (n8n replacement)

The API runs a small scheduler (`backend/src/jobs/scheduler.ts`) every 60 seconds that:

1. publishes posts whose `scheduledAt` has passed (3 attempts with backoff),
2. runs active workflows whose `nextRunAt` has passed, then computes the next run from the
   workflow's cron expression **in the user's timezone**,
3. marks posts stuck in "publishing" (e.g. after a crash) as failed so they can be retried.

Work is claimed with conditional database updates, so running more than one API instance never
publishes the same post twice. Workflows can also be triggered manually with
`POST /api/workflows/:id/run`.

## Scripts

| Command           | What it does                                 |
| ----------------- | -------------------------------------------- |
| `pnpm dev`        | Run API and web app with hot reload          |
| `pnpm build`      | Production build of both apps                |
| `pnpm typecheck`  | Type-check both apps                         |
| `pnpm db:deploy`  | Apply database migrations (Supabase)         |
| `pnpm db:migrate` | Create a new migration after editing schema  |
| `pnpm db:studio`  | Browse the database                          |

## Deployment & security

- [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md): step-by-step launch guide (Supabase, API, frontend).
- [docs/SECURITY.md](docs/SECURITY.md): security model and the Dec 2026 malware incident report.
