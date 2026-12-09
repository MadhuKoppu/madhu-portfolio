# ADR 0005: Store anonymous MedhAI insights in Upstash Redis

## Status

Accepted

## Decision

Store only question text, matched source labels, and an answered yes/no value in
Upstash Redis. Do not store IP addresses, user IDs, or provider secrets.

## Rationale

Redis provides immediate aggregates for the private insights page without
creating public Git commits for user questions. The free tier is sufficient for
low-volume portfolio traffic.

## Trade-offs

Insights require optional Upstash REST credentials and may be unavailable when
Redis is not configured. Chat answers continue to work if insight logging is
disabled.
