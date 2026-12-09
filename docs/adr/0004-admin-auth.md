# ADR 0004: Restrict the editor to one GitHub account

## Status

Accepted

## Decision

Use GitHub OAuth through Auth.js and require the authenticated GitHub login to
match `ADMIN_GITHUB_LOGIN`. Protect all admin routes and return a not-found
response to other accounts.

## Rationale

GitHub OAuth avoids storing passwords. A single-account allowlist is sufficient
for this personal portfolio.

## Trade-offs

Admin use requires OAuth app credentials and a separate fine-grained token
limited to repository contents write access.
