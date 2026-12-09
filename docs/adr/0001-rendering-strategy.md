# ADR 0001: Revalidate public GitHub data hourly

## Status

Accepted

## Decision

Render public pages with Next.js server components and fetch public GitHub
repository data using hourly revalidation. Use request-time rendering only for
private admin and question-log endpoints.

## Rationale

The portfolio is mostly public content. Hourly revalidation provides fresh
repository details without adding a database or making every page view wait on
GitHub. The optional GitHub token only raises API rate limits.

## Trade-offs

Repository changes can take up to an hour to appear. Admin updates call
`revalidatePath` after committing content.
