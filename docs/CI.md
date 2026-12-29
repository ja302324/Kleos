# CI/CD

Every pull request, and every push to `main`, runs `.github/workflows/ci.yml` on GitHub Actions.
CI uses no secrets and never contacts the live Supabase project or any paid API. The only database
it touches is a throwaway local Supabase started inside the GitHub runner.

| Job | What it checks | Fails when |
|---|---|---|
| Frontend | ESLint, unit tests, known vulnerabilities, production build, bundle size | any error; coverage under 85% on the API, Supabase and sign-in code; a high-severity vulnerability; JavaScript, CSS or fonts over the budgets in `design-companion/scripts/bundle-budget.mjs` |
| Backend | Ruff, pytest, known vulnerabilities | any error; coverage under 85%; a known vulnerability |
| Database and pages | Starts an empty Supabase, applies `supabase/migrations`, then drives the real app in Chromium: sign up, sign in, load the profile, sign out, and every page and dashboard section | a migration fails, a public table lacks row-level security, or any step breaks |
| Performance | Lighthouse on the landing and sign-in pages, 5 runs each on a throttled phone profile, judged on the median run | anything over the budgets in `design-companion/lighthouserc.json` |
| CI passed | One summary check for branch protection | any job above did not succeed |

## Database

The app uses Supabase for accounts only; it has no tables of its own yet. When you add some, put the
SQL in `supabase/migrations/` (`supabase migration new <name>`) so CI tests it, and turn on row-level
security for each table.

Free Supabase projects pause after a week without activity. If sign-in stops working, check that the
project is running in the Supabase dashboard first.

## Deploys

The frontend is a static Vite build, ready for Vercel's Git integration:

- Root directory: `design-companion`
- Environment variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_API_URL`

Vercel then gives every pull request a preview and deploys production from `main`.
The backend needs a Python host that supports WebSockets, with the variables in
`backend/.env.example` (including `ALLOWED_ORIGINS`). Start it with
`uvicorn main:app --host 0.0.0.0 --port $PORT`.

## Branch protection (one time)

GitHub → Settings → Branches → Add rule for `main`: require a pull request, and require the status
check **CI passed**. Then nothing reaches `main`, or production, without every job green.
