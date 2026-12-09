import type { Metadata } from "next";
import { ArrowLeft, ArrowUpRight, GitBranch, Star } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GitHubMarkdown } from "@/components/github-markdown";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  getRepository,
  getRepositoryAdrs,
  getRepositoryCommits,
  getRepositoryFile,
  getRepositoryLanguages,
} from "@/lib/github";

export const revalidate = 3600;

type ProjectPageProps = { params: Promise<{ repo: string }> };

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { repo } = await params;
  const repository = await getRepository(decodeURIComponent(repo));
  if (!repository) return { title: "Project not found" };
  return {
    title: repository.name,
    description: repository.description ?? `GitHub project ${repository.name}.`,
    openGraph: {
      title: repository.name,
      description: repository.description ?? "A public GitHub project by Madhu Koppu.",
      images: [`/projects/${encodeURIComponent(repo)}/opengraph-image`],
    },
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { repo } = await params;
  const repository = await getRepository(decodeURIComponent(repo));
  if (!repository) notFound();

  const [readme, architecture, learnings, adrs, commits, languages] = await Promise.all(
    [
      getRepositoryFile(repository, "README.md"),
      getRepositoryFile(repository, "docs/architecture.md"),
      getRepositoryFile(repository, "LEARNINGS.md"),
      getRepositoryAdrs(repository),
      getRepositoryCommits(repository),
      getRepositoryLanguages(repository),
    ],
  );

  const visibleAdrs = adrs.filter(
    (decision): decision is { name: string; content: string } =>
      decision.content !== null,
  );
  const languageTotal = Object.values(languages).reduce((sum, value) => sum + value, 0);

  return (
    <div className="page-shell">
      <Link className="text-link" href="/projects">
        <ArrowLeft aria-hidden="true" size={16} /> All projects
      </Link>
      <header className="project-detail-header">
        <p className="eyebrow">GitHub project</p>
        <h1>{repository.name}</h1>
        <p className="hero-positioning">{repository.description}</p>
        <div className="topic-list">
          {repository.topics.map((topic) => (
            <Badge key={topic}>{topic}</Badge>
          ))}
        </div>
        <div className="project-meta">
          {repository.language && <span>{repository.language}</span>}
          <span>
            <Star aria-hidden="true" size={14} /> {repository.stargazers_count}
          </span>
          <span>
            <GitBranch aria-hidden="true" size={14} /> {repository.open_issues_count}{" "}
            open issues
          </span>
        </div>
        <div className="inline-actions">
          <a
            className="button button-primary"
            href={repository.html_url}
            rel="noopener noreferrer"
            target="_blank"
          >
            View repository <ArrowUpRight aria-hidden="true" size={16} />
          </a>
          <a
            className="button button-outline"
            href={`${repository.html_url}/issues`}
            rel="noopener noreferrer"
            target="_blank"
          >
            Issues
          </a>
          {repository.homepage && (
            <a
              className="button button-outline"
              href={repository.homepage}
              rel="noopener noreferrer"
              target="_blank"
            >
              Live demo
            </a>
          )}
        </div>
      </header>

      <section aria-labelledby="languages-heading" className="section">
        <div className="section-heading">
          <h2 id="languages-heading">Languages</h2>
        </div>
        {languageTotal > 0 ? (
          <Card className="bento-card">
            <div
              className="language-bar"
              role="img"
              aria-label="Repository language breakdown"
            >
              {Object.entries(languages).map(([name, bytes]) => (
                <span
                  aria-label={`${name}: ${Math.round((bytes / languageTotal) * 100)} percent`}
                  className="language-segment"
                  key={name}
                  style={{
                    backgroundColor: name === "Java" ? "#b07219" : "var(--accent)",
                    width: `${(bytes / languageTotal) * 100}%`,
                  }}
                />
              ))}
            </div>
            <div className="topic-list" style={{ marginTop: "1rem" }}>
              {Object.entries(languages).map(([name, bytes]) => (
                <Badge key={name}>
                  {name} · {Math.round((bytes / languageTotal) * 100)}%
                </Badge>
              ))}
            </div>
          </Card>
        ) : (
          <p className="empty-state">
            No language breakdown is available for this repository.
          </p>
        )}
      </section>

      {readme ? (
        <section aria-labelledby="readme-heading" className="section">
          <div className="section-heading">
            <h2 id="readme-heading">README</h2>
          </div>
          <GitHubMarkdown repository={repository} source={readme} />
        </section>
      ) : (
        <section aria-labelledby="readme-heading" className="section">
          <h2 id="readme-heading">README</h2>
          <p className="empty-state">This repository does not have a README yet.</p>
        </section>
      )}

      {architecture && (
        <section aria-labelledby="architecture-heading" className="section">
          <div className="section-heading">
            <h2 id="architecture-heading">Architecture</h2>
          </div>
          <GitHubMarkdown
            filePath="docs/architecture.md"
            repository={repository}
            source={architecture}
          />
        </section>
      )}

      {visibleAdrs.length > 0 && (
        <section aria-labelledby="decisions-heading" className="section">
          <div className="section-heading">
            <h2 id="decisions-heading">Architecture decisions</h2>
          </div>
          <div className="timeline">
            {visibleAdrs.map((decision) => (
              <Card className="timeline-item" key={decision.name}>
                <h3>{decision.name}</h3>
                <GitHubMarkdown
                  filePath={`docs/adr/${decision.name}`}
                  repository={repository}
                  source={decision.content}
                />
              </Card>
            ))}
          </div>
        </section>
      )}

      {learnings && (
        <section aria-labelledby="learnings-heading" className="section">
          <div className="section-heading">
            <h2 id="learnings-heading">What I learned</h2>
          </div>
          <GitHubMarkdown
            filePath="LEARNINGS.md"
            repository={repository}
            source={learnings}
          />
        </section>
      )}

      <section aria-labelledby="commits-heading" className="section">
        <div className="section-heading">
          <h2 id="commits-heading">Recent commits</h2>
        </div>
        {commits.length ? (
          <div className="timeline">
            {commits.map((commit) => (
              <Card className="timeline-item" key={commit.html_url}>
                <p>{commit.commit.message.split("\n")[0]}</p>
                {commit.commit.author.date && (
                  <p className="faint">
                    {new Date(commit.commit.author.date).toLocaleDateString()}
                  </p>
                )}
              </Card>
            ))}
          </div>
        ) : (
          <p className="empty-state">No recent commits were returned by GitHub.</p>
        )}
      </section>
    </div>
  );
}
