# Portfolio architecture

The portfolio is a Next.js App Router application. Public profile facts are
versioned in `content/profile.json` and validated with Zod before they are
used. Public GitHub repositories and repository documents are fetched on the
server and revalidated hourly. The local MedhAI provider retrieves only those
verified profile and repository facts; optional LLM adapters receive the same
retrieved context and fall back to local answers when unavailable.

## C4 context

```mermaid
flowchart LR
  Visitor[Visitor / recruiter] --> Portfolio[Madhu portfolio]
  Portfolio --> GitHub[GitHub REST API]
  Portfolio --> Formspree[Formspree contact API]
  Portfolio --> OptionalLLM[Optional Gemini or Groq]
  Portfolio --> Redis[Upstash Redis for anonymous insights]
  Admin[Madhu, GitHub OAuth] --> AdminEditor[Private admin editor]
  AdminEditor --> GitHub
```

## C4 containers

```mermaid
flowchart TB
  Browser[Browser: React server-rendered pages + small client interactions]
  Next[Next.js App Router on Vercel]
  Profile[Validated profile.json]
  GitHubAPI[GitHub REST API]
  Chat[MedhAI retrieval + provider adapters]
  Auth[GitHub OAuth and admin server actions]
  Redis[Upstash Redis]
  Browser --> Next
  Next --> Profile
  Next --> GitHubAPI
  Next --> Chat
  Chat --> Profile
  Chat --> GitHubAPI
  Chat -. optional provider .-> LLM[Gemini / Groq]
  Chat --> Redis
  Browser --> Auth
  Auth --> GitHubAPI
```

## MedhAI request sequence

```mermaid
sequenceDiagram
  participant B as Browser
  participant A as /api/chat
  participant R as Retriever
  participant P as Local or optional provider
  participant U as Upstash
  B->>A: Question (max 500 characters)
  A->>A: Validate and rate limit
  A->>R: Search profile + cached repo facts
  R-->>A: Ranked snippets and source labels
  A->>P: Grounded prompt (optional provider)
  P-->>A: Answer or provider error
  A->>A: Use local answer on timeout/error
  A->>U: Store question, sources, answered flag only
  A-->>B: Stream grounded response
```

## Admin edit sequence

```mermaid
sequenceDiagram
  participant A as Admin browser
  participant N as Next.js server action
  participant Z as Zod validation
  participant G as GitHub Contents API
  participant V as Vercel build
  A->>N: Save profile/notes
  N->>N: Verify GitHub OAuth login
  N->>Z: Validate complete content
  Z-->>N: Validated document
  N->>G: Commit content with fine-grained token
  G-->>N: Commit SHA
  N->>N: Revalidate affected paths
  G-->>V: Repository update triggers deployment
```

The architecture decisions are recorded in [docs/adr/](./adr/).

## Content and learning notes

The About, experience, recruiter, and MedhAI profile facts all originate from
the Zod-validated `content/profile.json`. Repository pages and case studies
fetch README, architecture, ADR, and learning documents from the live public
repositories. Learning notes are authored as MDX under `content/notes/` with
frontmatter, tag filtering, reading-time estimates, RSS, and draft exclusion in
production.

## Anonymous insights

Vercel Web Analytics events are optional. The private insights page uses
Upstash Redis for bounded aggregate question and project-view data. A MedhAI
record contains the question, matched source labels, an answered boolean, and a
timestamp only; project counters contain repository names and counts. Neither
path stores IP addresses or user IDs. Redis is optional, so chat remains
available when it is not configured.
