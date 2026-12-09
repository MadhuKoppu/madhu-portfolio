import { CountUp } from "@/components/count-up";
import { profile } from "@/lib/profile";

export function HighlightsStrip({ limit }: { limit?: number }) {
  const highlights = profile.highlights.slice(0, limit);
  if (!highlights.length) return null;

  return (
    <section aria-labelledby="highlights-heading" className="highlights-strip reveal">
      <h2 className="sr-only" id="highlights-heading">
        Highlights
      </h2>
      <ul className="highlights-list">
        {highlights.map((highlight) => (
          <li className="glass-card highlight-tile" key={highlight.label}>
            <span className="highlight-value">
              <CountUp
                prefix={highlight.prefix}
                suffix={highlight.suffix}
                value={highlight.value}
              />
            </span>
            <span className="highlight-label">{highlight.label}</span>
            {highlight.source && (
              <span className="highlight-source">from: {highlight.source}</span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
