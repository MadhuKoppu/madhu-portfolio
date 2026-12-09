import { ArrowUpRight, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ProjectOpenLink } from "@/components/project-open-link";
import { RelativeTime } from "@/components/relative-time";
import type { GitHubRepository } from "@/lib/github";

const languageColors: Record<string, string> = {
  Java: "#b07219",
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  Python: "#3572a5",
  HTML: "#e34c26",
  CSS: "#663399",
  Go: "#00add8",
};

function createSparkline(values: number[], id: string) {
  if (!values.length) return null;
  const max = Math.max(...values, 1);
  const points = values
    .map((value, index) => {
      const x = (index / Math.max(values.length - 1, 1)) * 100;
      const y = 40 - (value / max) * 36;
      return `${x},${y}`;
    })
    .join(" ");
  const gradientId = `spark-${id.replace(/[^\w-]/g, "")}`;
  return (
    <svg
      aria-label="Weekly commit activity over the past year"
      className="sparkline"
      role="img"
      viewBox="0 0 100 44"
    >
      <defs>
        <linearGradient id={`${gradientId}-stroke`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="var(--accent)" />
          <stop offset="100%" stopColor="var(--accent-2)" />
        </linearGradient>
        <linearGradient id={`${gradientId}-fill`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.35" />
          <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon fill={`url(#${gradientId}-fill)`} points={`0,44 ${points} 100,44`} />
      <polyline points={points} stroke={`url(#${gradientId}-stroke)`} />
    </svg>
  );
}

export function ProjectCard({
  repository,
  languages,
  activity,
}: {
  repository: GitHubRepository;
  languages?: Record<string, number>;
  activity?: number[];
}) {
  const totalBytes = Object.values(languages ?? {}).reduce(
    (total, bytes) => total + bytes,
    0,
  );
  const languageParts = Object.entries(languages ?? {})
    .sort((left, right) => right[1] - left[1])
    .slice(0, 5);

  const projectHref = `/projects/${encodeURIComponent(repository.name)}`;
  return (
    <Card className="project-card reveal">
      <div className="project-card-body">
        <div className="section-heading">
          <h3>
            <ProjectOpenLink href={projectHref} project={repository.name}>
              {repository.name}
            </ProjectOpenLink>
          </h3>
          <ProjectOpenLink
            aria-label={`Open ${repository.name} project details`}
            href={projectHref}
            project={repository.name}
          >
            <ArrowUpRight aria-hidden="true" size={18} />
          </ProjectOpenLink>
        </div>
        <p>{repository.description || "No description published yet."}</p>
        <div className="topic-list">
          {repository.topics.slice(0, 4).map((topic) => (
            <Badge key={topic}>{topic}</Badge>
          ))}
        </div>
        {languageParts.length > 0 && (
          <div
            aria-label={`Language breakdown: ${languageParts
              .map(
                ([language, bytes]) =>
                  `${language} ${Math.round((bytes / totalBytes) * 100)} percent`,
              )
              .join(", ")}`}
            className="language-bar"
            role="img"
          >
            {languageParts.map(([language, bytes]) => (
              <span
                className="language-segment"
                key={language}
                style={{
                  backgroundColor: languageColors[language] ?? "var(--accent)",
                  width: `${(bytes / totalBytes) * 100}%`,
                }}
              />
            ))}
          </div>
        )}
        {activity && createSparkline(activity, repository.name)}
      </div>
      <div className="project-meta">
        {repository.language && <span>{repository.language}</span>}
        <span>
          <Star aria-hidden="true" size={14} /> {repository.stargazers_count}
        </span>
        <span>
          Updated <RelativeTime dateTime={repository.updated_at} />
        </span>
      </div>
      <div className="inline-actions">
        {repository.homepage && (
          <a
            className="button button-outline button-small"
            href={repository.homepage}
            rel="noopener noreferrer"
            target="_blank"
          >
            Live demo
          </a>
        )}
        <a
          className="button button-ghost button-small"
          href={repository.html_url}
          rel="noopener noreferrer"
          target="_blank"
        >
          View source
        </a>
      </div>
    </Card>
  );
}
