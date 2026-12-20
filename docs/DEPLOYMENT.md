# Launch guide

Three pieces: **Supabase** (database + file storage), the **backend** API, and the **frontend**.
Total setup time is roughly 30 minutes.

---

## 1. Supabase

1. Create a project at <https://supabase.com> and pick a region close to your users.
   Save the database password somewhere safe.
2. **Database connection strings**: *Project Settings → Database → Connection string*
   - **Transaction pooler** (port `6543`) → `DATABASE_URL`, append `?pgbouncer=true&connection_limit=5`
   - **Session pooler** (port `5432`) → `DIRECT_URL` (used only for migrations)
3. **Storage**: *Storage → New bucket*
   - Name: `autoblog-uploads`
   - **Public bucket: ON** (featured images must be reachable by WordPress)
   - Allowed MIME types: `image/jpeg, image/png, image/webp, image/gif`; max size 5 MB
4. **API keys**: *Project Settings → API*
   - `SUPABASE_URL` = Project URL
   - `SUPABASE_SERVICE_ROLE_KEY` = `service_role` secret. **Backend only. Never put it in the frontend.**
5. Create the tables (from your machine, with `backend/.env` filled in):
   ```bash
   pnpm db:deploy
   ```
   This also enables Row Level Security on every table, so Supabase's public REST API cannot read
   your data even if the anon key leaks. The backend connects as the database owner and is unaffected.

## 2. Backend (Railway, Render or Fly.io)

The backend ships with a `Dockerfile` that runs migrations on start and exposes `/health`.

**Railway:** New project → Deploy from GitHub repo → set **Root directory** to `backend`.
`railway.json` selects the Dockerfile and health check automatically.

**Render:** New Web Service → Root directory `backend` → Runtime *Docker* → Health check path `/health`.

Environment variables (see `backend/.env.example`):

| Variable                    | Value                                                      |
| --------------------------- | ---------------------------------------------------------- |
| `NODE_ENV`                  | `production`                                               |
| `DATABASE_URL`              | Supabase transaction pooler URL                            |
| `DIRECT_URL`                | Supabase session pooler URL                                |
| `SUPABASE_URL`              | `https://<ref>.supabase.co`                                |
| `SUPABASE_SERVICE_ROLE_KEY` | service_role key                                           |
| `SUPABASE_STORAGE_BUCKET`   | `autoblog-uploads`                                         |
| `WEB_URL`                   | Your frontend URL, e.g. `https://app.yourdomain.com`       |
| `PUBLIC_API_URL`            | This API's public URL                                      |
| `JWT_SECRET`                | 96 random hex chars (see README)                           |
| `ENCRYPTION_KEY`            | 64 random hex chars. **Never change it after launch.**     |
| `GROQ_API_KEY`              | Your Groq key (optional if every user brings their own)    |

The API refuses to start in production if `JWT_SECRET` or `ENCRYPTION_KEY` is missing or weak.

> Run **one** always-on instance (not "scale to zero"): the scheduler lives in the API process.
> Several instances are safe (jobs are claimed atomically), but at least one must stay awake.

## 3. Frontend (Netlify or Vercel)

**Netlify:** Import the repo. `netlify.toml` already sets base `frontend`, the build command, SPA
redirects and security headers. Add the env var `VITE_API_URL=https://<your-api-host>`.

**Vercel:** Import the repo → Root directory `frontend` → Framework *Vite* → add `VITE_API_URL`.
`frontend/vercel.json` handles SPA rewrites and security headers.

## 4. Launch checklist

- [ ] `https://<api>/health` returns `{"status":"ok","database":"ok"}`
- [ ] `WEB_URL` on the API exactly matches the frontend origin (no trailing slash)
- [ ] Sign up, connect a WordPress site, publish one post manually
- [ ] Create a workflow and check that it publishes at the scheduled time
- [ ] Upload a featured image and confirm it appears in Supabase Storage
- [ ] Rotate every secret that was ever on a developer machine (see [SECURITY.md](SECURITY.md))
- [ ] Turn on Supabase daily backups / PITR for the production project
