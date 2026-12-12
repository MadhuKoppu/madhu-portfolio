# Madhu Koppu — portfolio

A phone-first portfolio for Java full-stack engineering and applied AI. Public
profile facts live in `content/profile.json`, a Zod-validated JSON document; live project details come
from GitHub; and MedhAI answers only from retrieved profile and repository
facts.

## Screenshots

<!-- Screenshot placeholder: home page, desktop -->
<!-- Screenshot placeholder: home page, mobile -->
<!-- Screenshot placeholder: projects and MedhAI -->

## Features

- Animated hero with reduced-motion support, bento profile grid, experience
  timeline, technology marquee, light/dark theme, and keyboard command palette.
- About, experience, skills, projects, case studies, architecture, recruiter,
  contact, learning notes, and MedhAI chat pages.
- Live, hourly-revalidated GitHub repositories with filters, language
  breakdowns, stars, recent updates, activity sparklines, README rendering,
  architecture docs, ADRs, learnings, and recent commits.
- MedhAI uses local MiniSearch retrieval by default. Optional Gemini and Groq
  adapters use the same retrieved context and fall back to local answers after
  errors or an 8-second timeout.
- Private GitHub-OAuth admin for editing profile JSON and MDX notes. Saves are
  validated with Zod and committed through the GitHub Contents API.
- Upstash-backed, anonymous question and project-view insights. The log stores
  only question text, source labels, and an answered flag; it does not store IPs
  or user IDs.
- Cookieless first-party analytics at `/admin/analytics`: daily page views,
  unique visitors, top pages, referrers, countries, devices, interactions and a
  live activity feed. No cookies, no stored IPs; Do Not Track and Global Privacy
  Control are honoured (see ADR 0006).
- Contact form sends JSON to Formspree with client-side Zod validation and a
  honeypot. The public résumé PDF has its phone number redacted.
- Dynamic Open Graph images, sitemap, robots, Person JSON-LD, security headers,
  Vercel Web Analytics (optional), and `/api/health`.
- Unit tests with Vitest, four Playwright smoke tests including axe-core, CI,
  and Lighthouse CI budgets of 60+ for performance and 95+ for accessibility,
  best practices, and SEO across the audited routes.

## Architecture

See [docs/architecture.md](./docs/architecture.md) and the decisions in
[docs/adr/](./docs/adr/).

## Tech stack

- Next.js 16 App Router, React 19, TypeScript strict mode
- Tailwind CSS v4, Radix UI primitives, shadcn-style components
- Framer Motion, Lucide, next-themes
- Zod, MiniSearch, React Markdown, MDX, Mermaid
- Auth.js / NextAuth GitHub OAuth, Octokit, Upstash Redis
- Vitest, Testing Library, Playwright, axe-core, ESLint, Prettier
- Vercel Hobby hosting; GitHub Actions for quality and Lighthouse checks

## Local development

Requirements: Node.js 22.12+ and npm.

```powershell
npm ci
Copy-Item .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Add values to `.env.local`
only when enabling the corresponding integration. Never commit `.env.local`.

## Environment variables

| Variable                         | Required     | Purpose                                                                      |
| -------------------------------- | ------------ | ---------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`           | Production   | Canonical URL for metadata, sitemap, and OG images                           |
| `NEXT_PUBLIC_GITHUB_USERNAME`    | No           | GitHub account used for live public repositories; defaults to `MadhuKoppu`   |
| `GITHUB_TOKEN`                   | No           | Optional read token to raise GitHub REST API rate limits                     |
| `NEXT_PUBLIC_FORMSPREE_ENDPOINT` | Contact form | Formspree JSON endpoint; `.env.example` contains the existing endpoint       |
| `NEXT_PUBLIC_ANALYTICS_ENABLED`  | No           | Set `true` to enable Vercel Web Analytics and custom events                  |
| `NEXTAUTH_URL`                   | Admin        | Canonical app URL used by GitHub OAuth                                       |
| `NEXTAUTH_SECRET`                | Admin        | Long random Auth.js session secret                                           |
| `GITHUB_ID`                      | Admin        | GitHub OAuth app client ID                                                   |
| `GITHUB_SECRET`                  | Admin        | GitHub OAuth app client secret                                               |
| `ADMIN_GITHUB_LOGIN`             | No           | Only this GitHub login is allowed into `/admin`; defaults to `MadhuKoppu`    |
| `GITHUB_CONTENT_TOKEN`           | Admin writes | Fine-grained token with **Contents: read and write** on this repository only |
| `GITHUB_REPOSITORY`              | No           | Repository for admin commits; defaults to `MadhuKoppu/madhu-portfolio`       |
| `GEMINI_API_KEY`                 | No           | Enables the optional Gemini free-tier adapter                                |
| `GROQ_API_KEY`                   | No           | Enables the optional Groq free-tier adapter                                  |
| `UPSTASH_REDIS_REST_URL`         | Insights     | Upstash Redis REST endpoint                                                  |
| `UPSTASH_REDIS_REST_TOKEN`       | Insights     | Upstash Redis REST token                                                     |

The local chat, live GitHub projects, and public pages work without optional
tokens. The admin editor requires OAuth credentials and `GITHUB_CONTENT_TOKEN`.
Insights and analytics remain unavailable until both Upstash variables are set.

## Deploy to Vercel Hobby

1. Push the `feat/portfolio-v1` branch and open a pull request. Merge only after
   CI and Lighthouse checks pass.
2. In Vercel, **Add New → Project**, import `MadhuKoppu/madhu-portfolio`, and
   select the merged `main` branch.
3. Keep the detected Next.js build settings (`npm run build`). Set
   `NEXT_PUBLIC_SITE_URL=https://madhukoppu.dev` and add
   `NEXT_PUBLIC_FORMSPREE_ENDPOINT=https://formspree.io/f/xeozeobd`.
4. To enable the private admin, create a GitHub OAuth App under **GitHub →
   Settings → Developer settings → OAuth Apps**:
   - Homepage URL: `https://madhukoppu.dev`
   - Authorization callback URL:
     `https://madhukoppu.dev/api/auth/callback/github`
   - For local development, create a separate OAuth app with callback
     `http://localhost:3000/api/auth/callback/github`.
5. In Vercel project settings, add `GITHUB_ID`, `GITHUB_SECRET`,
   `NEXTAUTH_URL=https://madhukoppu.dev`, and a cryptographically random
   `NEXTAUTH_SECRET`.
   Keep `ADMIN_GITHUB_LOGIN=MadhuKoppu`.
6. Create a GitHub **fine-grained personal access token** restricted to
   `MadhuKoppu/madhu-portfolio`. Grant **Contents: Read and write** only; do not
   grant organization or unrelated repository access. Add it as
   `GITHUB_CONTENT_TOKEN` in Vercel.
7. (Optional) Create an Upstash Redis database and add its REST URL/token to
   Vercel to enable anonymous chat and project insights.
8. (Optional) Add `GEMINI_API_KEY` or `GROQ_API_KEY` to enable a free-tier LLM.
   If neither is configured, MedhAI uses local retrieval. If a provider fails
   or times out, the local adapter answers instead.
9. (Optional) Set `NEXT_PUBLIC_ANALYTICS_ENABLED=true` to enable Vercel Web
   Analytics. Redeploy after changing environment variables.

## Admin editor

`/admin` is not linked publicly, is excluded from indexing, and is protected by
GitHub OAuth plus the `ADMIN_GITHUB_LOGIN` allowlist. It edits every profile
field, validates the complete object against the shared Zod schema, then commits
`content/profile.json`. `/admin/notes` creates and edits MDX files.
`GITHUB_CONTENT_TOKEN` is used only server-side; Vercel rebuilds automatically
after a commit.

### Signing in

Being signed in to github.com is not enough: the site needs its own session.
Open `/admin`; it redirects to `/api/auth/signin`, where **Sign in with GitHub**
completes the OAuth flow and returns you to the admin. The admin header then
shows "Signed in as @login".

If `/admin` shows a 404 instead of the sign-in page:

- `GITHUB_ID`, `GITHUB_SECRET` or `NEXTAUTH_SECRET` is missing in that
  environment (in local development the page names the missing variables);
- the OAuth app's callback URL does not exactly match
  `https://madhukoppu.dev/api/auth/callback/github`, or `NEXTAUTH_URL` points at a
  different domain; or
- the GitHub account you signed in with is not `ADMIN_GITHUB_LOGIN`. Use
  `/api/auth/signout` and sign in with the right account.

Redeploy after changing Vercel environment variables.

## MedhAI

The local adapter searches the profile and hourly-cached GitHub repository
summaries, then returns friendly answers with source chips. Input is limited to
500 characters and requests are token-bucket limited per IP; IPs are not
written to logs or Redis. To use a free LLM, add either `GEMINI_API_KEY` or
`GROQ_API_KEY`. Retrieved facts are passed as context, and provider errors,
quota failures, or 8-second timeouts fall back to local answers.

## Quality checks

```powershell
npm run lint
npm run typecheck
npm test
npm run test:e2e
npm run build
```

GitHub Actions runs lint, typecheck, unit tests, Playwright/axe, and a production
build on every pull request. Lighthouse CI audits the public pages and enforces
minimum scores of 95 in Performance, Accessibility, Best Practices, and SEO.
The workflow writes its latest measured scores to `public/lighthouse.json` as
an artifact; the footer displays committed scores when available.

## Content gaps to confirm

- Cal.com booking URL (`links.booking`)
- Availability/status for the “Open to roles” badge
- Work authorization wording for recruiter mode
- Any case-study-specific overrides (tagline, cover image, problem, results)
- First learning note; the seeded MDX example is intentionally a draft
