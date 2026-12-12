# ADR 0006: Cookieless first-party analytics in Upstash Redis

## Status

Accepted

## Decision

Record page views and a fixed list of interaction events through
`POST /api/insights/track` and store daily aggregates in the same Upstash Redis
database used for MedhAI insights. `/admin/analytics` reads them.

- Aggregates per UTC day: total views, views per path, referrer host, country
  (from Vercel's `x-vercel-ip-country` header), device class and event counts.
- Unique visitors use a Redis HyperLogLog of
  `sha256(daily salt + IP + user agent)`. The salt changes every UTC day and is
  never stored, so a visitor cannot be followed across days.
- A capped list of the latest 300 actions powers the activity feed. Items hold
  time, path, event name, country, device and referrer host only.
- No cookies or browser storage. Requests carrying Do Not Track or Global
  Privacy Control, bots, and `/admin` paths are not recorded.
- Keys expire after 100 days.

## Rationale

Vercel Web Analytics keeps data in Vercel's dashboard and limits custom events on
the Hobby plan. A small first-party store gives the owner one private place to
see visits next to MedhAI questions, at no cost and without a consent banner.

## Trade-offs

Visitor counts are approximate (HyperLogLog, about 1% error) and reset daily per
visitor, so a range total counts a person once per day they visited. Data is
unavailable when Upstash is not configured.
