# ADR 0002: Keep profile and notes in Git

## Status

Accepted

## Decision

Keep profile content in validated JSON and learning notes in MDX files in this
repository. The private editor validates updates and commits them through the
GitHub Contents API.

## Rationale

Git history provides reviewable changes and Vercel automatically rebuilds after
commits. A database is unnecessary for durable public profile content.

## Trade-offs

Saving requires a fine-grained GitHub token and starts a deployment. Concurrent
edits should be resolved through GitHub's SHA-based optimistic concurrency.
