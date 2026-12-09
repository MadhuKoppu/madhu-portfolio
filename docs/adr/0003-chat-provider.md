# ADR 0003: Local-first grounded chat with optional free providers

## Status

Accepted

## Decision

Use local retrieval over validated profile facts and cached public repository
summaries by default. Gemini and Groq are optional adapters enabled only by
server environment variables. Provider errors and timeouts fall back to local
answers.

## Rationale

The portfolio can answer factual questions without API keys or paid services.
Optional language models improve phrasing while receiving only retrieved
evidence.

## Trade-offs

Local answers are concise and limited to indexed facts. Optional providers
introduce external service availability and quota constraints.
