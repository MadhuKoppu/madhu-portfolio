import Link from "next/link";
import { Mail, Rss } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/brand-icons";
import lighthouse from "@/../public/lighthouse.json";
import { isFilled } from "@/lib/content";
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
        <div className="footer-brand">
          <p className="footer-title">
            Let’s build something <span className="gradient-text">thoughtful</span>.
          </p>
          <p>
            Designed and built by {profile.name}. Press <kbd>Ctrl</kbd> <kbd>K</kbd> to
            explore.
          </p>
        </div>
        <nav aria-label="Social links" className="footer-social">
          <a href={profile.links.github} rel="noopener noreferrer" target="_blank">
            <GithubIcon />
            <span>GitHub</span>
          </a>
          {isFilled(profile.links.linkedin) && (
            <a href={profile.links.linkedin} rel="noopener noreferrer" target="_blank">
              <LinkedinIcon />
              <span>LinkedIn</span>
            </a>
          )}
          {isFilled(profile.links.email) && (
            <a href={`mailto:${profile.links.email}`}>
              <Mail aria-hidden="true" size={18} />
              <span>Email</span>
            </a>
          )}
          <Link href="/rss.xml">
            <Rss aria-hidden="true" size={18} />
            <span>RSS</span>
          </Link>
        </nav>
        <div
          aria-label="Latest Lighthouse scores"
          className="lighthouse-badges"
          role="group"
        >
          {scoreLabels.map(([key, label]) => {
            const score = lighthouse[key];
            return (
              <span className="lighthouse-badge" key={key}>
                {label} <strong>{score === null ? "Pending" : `${score}`}</strong>
              </span>
            );
          })}
        </div>
      </div>
    </footer>
  );
}
