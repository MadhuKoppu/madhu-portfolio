import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { pageMetadata } from "@/lib/metadata";
import { getRepositories } from "@/lib/github";
import { profile } from "@/lib/profile";

export const revalidate = 3600;

export const metadata: Metadata = pageMetadata({
  title: "Case studies",
  description:
    "Architecture, decisions, learnings, and results from featured projects.",
  path: "/work",
});

export default async function WorkPage() {
  const repositories = await getRepositories();
  const featured = profile.featuredRepos
    .map((name) =>
      repositories.find(
        (repository) => repository.name.toLowerCase() === name.toLowerCase(),
      ),
    )
    .filter((repository) => repository !== undefined);

  return (
    <div className="page-shell">
      <header className="page-heading">
        <p className="eyebrow">Selected work</p>
        <h1>How the pieces fit together.</h1>
        <p className="hero-positioning">
          The problem, the design, and what I learned, drawn from each project’s own
          documentation.
        </p>
      </header>
      {featured.length ? (
        <div className="project-grid">
          {featured.map((repository) => {
            const caseStudy = profile.caseStudies.find(
              (item) => item.repo.toLowerCase() === repository.name.toLowerCase(),
            );
            const slug = caseStudy?.slug ?? repository.name;
            return (
              <Link
                href={`/work/${encodeURIComponent(slug)}`}
                key={repository.name}
                className="case-study-link"
              >
                <Card className="project-card">
                  <p className="eyebrow">{repository.language ?? "GitHub project"}</p>
                  <h2>{repository.name}</h2>
                  {caseStudy?.tagline && (
                    <p className="case-study-tagline">{caseStudy.tagline}</p>
                  )}
                  <p className="muted">{repository.description}</p>
                  <span className="text-link">
                    Read case study <ArrowUpRight aria-hidden="true" size={16} />
                  </span>
                </Card>
              </Link>
            );
          })}
        </div>
      ) : (
        <p className="empty-state">No featured public repositories are available.</p>
      )}
    </div>
  );
}
