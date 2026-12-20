# Security

## ⚠️ Incident: malware found in the repository (found 18 Dec 2026)

### What was found

Commit `31d13e3` ("set master prompt", dated 19 Sep 2026, merged into `main` via PR #2 from the
`Ahmad143c/dev` branch as merge commit `84e6a72`) contained a hidden, obfuscated JavaScript payload.
It is a copy of the legitimate commit `e10617a` with the same message and timestamp, plus these additions:

| File (at the time)                                                         | Purpose                                                                                   |
| -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `.vscode/tasks.json`                                                       | Hidden task with `runOn: folderOpen` that runs the payload with `node` when the folder is opened in VS Code |
| `.vscode/settings.json`                                                    | `task.allowAutomaticTasks: true`, hidden terminal, etc., so the task runs silently        |
| `apps/api/prisma/migrations/20260512111725_initial/public/fonts/fa-solid-900.woff2` | The payload itself, disguised as a font file                                    |
| `apps/web/tailwind.config.js`                                              | The same payload appended after a long run of whitespace, so it runs on every `vite dev` / `vite build`, including Netlify builds |
| `.gitignore`                                                               | Removed the `.env` ignore rules, so secrets would get committed                           |

The payload (`global['!']='9-8282'; var _0x…`) contacts `eth.blockscout.com`, a pattern used by
crypto-stealer and backdoor campaigns that fetch their next stage from blockchain data. Windows
Defender flagged `.vscode/tasks.json` as **Trojan:Script/MalTask.A** (severe). It did not flag the copy
in `tailwind.config.js`.

### What has been done

- Payload removed from `tailwind.config.js` (restored to the clean pre-attack version).
- Malicious `tasks.json` removed. `settings.json` replaced, with automatic tasks turned **off**.
- The fake font folder was deleted (the old migrations were replaced by a clean baseline).
- `.gitignore` again ignores all `.env*` files.
- The unpinned `@latest` CDN stylesheet was removed. Fonts and icons are now pinned npm packages.
- No git hooks were present, and no other file in the working tree matches the payload.

### What still needs a human

1. **Assume any machine that opened this repo in VS Code or ran `pnpm dev`/`build` since 19 Sep
   2026 may be compromised.** Run a full antivirus scan. Check for unknown startup items,
   scheduled tasks and browser extensions.
2. **Rotate every secret** that existed on those machines or in Netlify/Vercel build environments:
   database passwords, Groq/OpenAI keys, n8n API keys, GitHub tokens/SSH keys, npm tokens, cloud
   console sessions, and any crypto wallet keys/seed phrases (move funds to a fresh wallet).
3. Review the GitHub account(s) involved: active sessions, PATs, SSH keys, OAuth apps, and who
   pushed `31d13e3`. Commit author names are easy to fake and prove nothing.
4. The payload **remains in git history** (`31d13e3`, `84e6a72`). Never check those commits out
   with VS Code open or run builds from them. Optionally rewrite history and force-push, after
   coordinating with everyone who has a clone.
5. Require reviews on PRs to `main`, and treat any change to `.vscode/`, config files
   (`*.config.js`) or binary "assets" as high-risk in review.

---

## Security model (current code)

- **Auth:** bcrypt (cost 12) passwords; HS256 JWTs with issuer check; tokens are revoked on password
  change (`tokenVersion`); constant-time login responses; strict password policy.
- **Secrets at rest:** WordPress and social credentials and user Groq keys are encrypted with
  AES-256-GCM (`ENCRYPTION_KEY`). The API refuses to boot in production without a valid key.
- **Authorization:** every resource query is scoped to the logged-in user (fixed IDOR bugs in
  categories, post creation and social sharing).
- **SSRF protection:** user-supplied site/image URLs must resolve to public IPs
  (`backend/src/lib/safeUrl.ts`).
- **HTTP hardening:** Helmet headers, CORS allow-list (`WEB_URL`), JSON body limit, rate limits
  (login/signup 20/15 min, API 300/min, AI 120/h), generic 500 messages (no stack traces).
- **Uploads:** images only (JPG/PNG/WEBP/GIF), max 5 MB, random file names, Supabase Storage.
- **Database:** Supabase Row Level Security enabled on all tables (public API locked out).
- **Frontend:** security headers via `netlify.toml` / `vercel.json`. No third-party CDN scripts.
