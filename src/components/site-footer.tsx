import lighthouse from "@/../public/lighthouse.json";
import { profile } from "@/lib/profile";

const scoreLabels = [
  ["performance", "Performance"],
  ["accessibility", "Accessibility"],
  ["bestPractices", "Best practices"],
  ["seo", "SEO"],
] as const;

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <p>Designed and built by {profile.name}.</p>
        <div aria-label="Latest Lighthouse scores" className="lighthouse-badges">
          {scoreLabels.map(([key, label]) => {
            const score = lighthouse[key];
            return (
              <span className="lighthouse-badge" key={key}>
                {label} <strong>{score === null ? "Pending" : `${score}%`}</strong>
              </span>
            );
          })}
        </div>
      </div>
    </footer>
  );
}
