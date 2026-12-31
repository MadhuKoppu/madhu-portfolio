import { ArrowUpRight, GitMerge, GitPullRequest } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { Contribution } from "@/lib/github";

export function ContributionsList({
  contributions,
}: {
  contributions: Contribution[];
}) {
  return (
    <ul className="contribution-list">
      {contributions.map((contribution) => (
        <li key={contribution.url}>
          <Card className="contribution-card reveal">
            <div className="contribution-heading">
              <h3>{contribution.project}</h3>
              {contribution.status === "merged" && (
                <span className="badge badge-live">
                  <GitMerge aria-hidden="true" size={13} /> Merged
                </span>
              )}
              {contribution.status === "open" && (
                <span className="badge">
                  <GitPullRequest aria-hidden="true" size={13} /> In review
                </span>
              )}
            </div>
            <p>{contribution.summary}</p>
            <a
              aria-label={`View pull request for ${contribution.project}`}
              className="text-link"
              href={contribution.url}
              rel="noopener noreferrer"
              target="_blank"
            >
              View pull request <ArrowUpRight aria-hidden="true" size={15} />
            </a>
          </Card>
        </li>
      ))}
    </ul>
  );
}
