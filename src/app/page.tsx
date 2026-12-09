import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, MapPin, Sparkles } from "lucide-react";
import { ProjectCard } from "@/components/project-card";
import { RoleRotator } from "@/components/role-rotator";
import { TechMarquee } from "@/components/tech-marquee";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { profile } from "@/lib/profile";
import {
  getRepositories,
  getRepositoryActivity,
  getRepositoryFile,
  getRepositoryLanguages,
  summarizeLearning,
} from "@/lib/github";
import { RelativeTime } from "@/components/relative-time";
import { isFilled } from "@/lib/content";

export const metadata: Metadata = {
  title: "Home",
  description: profile.positioningLine,
};

export default async function HomePage() {
  const repositories = await getRepositories();
  const featured = profile.featuredRepos
    .map((name) =>
      repositories.find(
        (repository) => repository.name.toLowerCase() === name.toLowerCase(),
      ),
    )
    .filter((repository) => repository !== undefined)
    .slice(0, 3);
  const visibleFeatured = featured.length > 0 ? featured : repositories.slice(0, 3);
  const latestRepository = [...repositories].sort(
    (left, right) =>
      new Date(right.pushed_at ?? right.created_at).getTime() -
      new Date(left.pushed_at ?? left.created_at).getTime(),
  )[0];
  const [projectMetrics, latestReadme] = await Promise.all([
    Promise.all(
      visibleFeatured.map(async (repository) => {
        const [languages, activity] = await Promise.all([
          getRepositoryLanguages(repository),
          getRepositoryActivity(repository),
        ]);
        return { languages, activity };
      }),
    ),
    latestRepository
      ? getRepositoryFile(latestRepository, "README.md")
      : Promise.resolve(null),
  ]);
  const primaryLanguages = new Set(
    repositories.map((repository) => repository.language).filter(Boolean),
  );
  const latestDate = latestRepository?.pushed_at ?? latestRepository?.created_at;
  const learningSummary = latestReadme ? summarizeLearning(latestReadme) : null;

  return (
    <div className="page-shell">
      <section aria-labelledby="home-title" className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Software engineering · applied AI</p>
          <h1 id="home-title">
            Hi, I’m <span className="accent-text">Madhu</span>.
          </h1>
          <RoleRotator />
          <p className="hero-positioning">{profile.positioningLine}</p>
          {isFilled(profile.recruiter.availability) && (
            <p className="open-badge">
              <span aria-hidden="true" className="open-dot" />
              Open to roles · {profile.recruiter.availability}
            </p>
          )}
          <div className="hero-actions">
            <Button asChild size="lg">
              <Link href="/chat">
                <Sparkles aria-hidden="true" size={17} />
                Chat with MedhAI
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/work">
                View work <ArrowDownRight aria-hidden="true" size={17} />
              </Link>
            </Button>
          </div>
          <p className="muted" style={{ marginTop: "1.5rem", fontSize: "0.86rem" }}>
            <MapPin aria-hidden="true" size={15} /> {profile.location}
          </p>
        </div>
        <div aria-hidden="true" className="hero-aside">
          <div className="status-ring" />
          <div className="orbit-card">
            <span className="orbit-initials">MK</span>
            <p className="orbit-caption">Full-stack systems · thoughtful AI</p>
          </div>
        </div>
      </section>

      <section aria-label="Live GitHub overview" className="bento-grid">
        <Card className="bento-card bento-card-wide">
          <p className="eyebrow">Live from GitHub</p>
          <h2>Building in public.</h2>
          <div className="stat-grid">
            <div>
              <span className="stat-value">{repositories.length}</span>
              <span className="stat-label">Public repositories</span>
            </div>
            <div>
              <span className="stat-value">{primaryLanguages.size}</span>
              <span className="stat-label">Primary languages</span>
            </div>
            <div>
              <span className="stat-value">
                {latestDate ? <RelativeTime dateTime={latestDate} /> : "—"}
              </span>
              <span className="stat-label">
                {latestRepository
                  ? `Latest push · ${latestRepository.name}`
                  : "Latest push"}
              </span>
            </div>
          </div>
        </Card>
        <Card className="bento-card">
          <p className="eyebrow">At a glance</p>
          <h3>{profile.headline}</h3>
          <p className="muted">
            Work across financial services, retail, and banking—with a growing focus on
            applied AI.
          </p>
          <Link className="text-link" href="/about">
            About and experience <ArrowUpRight aria-hidden="true" size={16} />
          </Link>
        </Card>
        <Card className="bento-card bento-card-tall">
          <p className="eyebrow">How I work</p>
          <h3>From platform foundations to the interface.</h3>
          <p className="muted">
            Java and Spring services, React applications, cloud delivery, event-driven
            workflows, and accessible interfaces.
          </p>
          <div className="chip-list">
            {profile.skills.slice(0, 3).map((group) => (
              <Badge key={group.category}>{group.category}</Badge>
            ))}
          </div>
        </Card>
        <Card className="bento-card bento-card-wide">
          <p className="eyebrow">Current direction</p>
          <h3>Building toward AI engineering.</h3>
          <p className="muted">
            Doctoral study in Applied Artificial Intelligence alongside a foundation in
            full-stack product engineering.
          </p>
          <Link className="text-link" href="/recruiter">
            Recruiter snapshot <ArrowUpRight aria-hidden="true" size={16} />
          </Link>
        </Card>
      </section>

      <section aria-labelledby="now-heading" className="section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Now / this week I’m learning</p>
            <h2 id="now-heading">
              {isFilled(profile.now) ? "A current focus." : "Latest in the lab."}
            </h2>
          </div>
        </div>
        {isFilled(profile.now) ? (
          <Card className="status-strip">
            <span aria-hidden="true" className="status-icon">
              <Sparkles size={20} />
            </span>
            <p>{profile.now}</p>
            <Badge>Profile update</Badge>
          </Card>
        ) : latestRepository ? (
          <Card className="status-strip">
            <span aria-hidden="true" className="status-icon">
              <Sparkles size={20} />
            </span>
            <div>
              <p>
                <strong>{latestRepository.name}</strong>
                {latestRepository.description && ` — ${latestRepository.description}`}
              </p>
              {learningSummary && <p>{learningSummary}</p>}
              <p className="faint">
                Updated{" "}
                <RelativeTime dateTime={latestDate ?? latestRepository.created_at} />
              </p>
            </div>
            <Link
              className="button button-outline button-small"
              href={`/projects/${encodeURIComponent(latestRepository.name)}`}
            >
              Explore <ArrowUpRight aria-hidden="true" size={15} />
            </Link>
          </Card>
        ) : (
          <p className="empty-state">No public repository updates are available yet.</p>
        )}
      </section>

      <section aria-labelledby="projects-heading" className="section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Selected work</p>
            <h2 id="projects-heading">Projects, live from GitHub.</h2>
          </div>
          <Link className="text-link" href="/projects">
            Browse all projects <ArrowUpRight aria-hidden="true" size={16} />
          </Link>
        </div>
        {visibleFeatured.length ? (
          <div className="project-grid">
            {visibleFeatured.map((repository, index) => (
              <ProjectCard
                activity={projectMetrics[index].activity}
                key={repository.name}
                languages={projectMetrics[index].languages}
                repository={repository}
              />
            ))}
          </div>
        ) : (
          <p className="empty-state">
            No public repositories match the current profile.
          </p>
        )}
      </section>

      <section aria-label="Technology stack" className="section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Tools and technologies</p>
            <h2>Stack in motion.</h2>
          </div>
        </div>
        <TechMarquee />
      </section>

      <section aria-labelledby="connect-heading" className="section">
        <Card className="status-strip">
          <span aria-hidden="true" className="status-icon">
            <Sparkles size={20} />
          </span>
          <div>
            <p className="eyebrow">A question about my work?</p>
            <h2 id="connect-heading">Ask MedhAI.</h2>
          </div>
          <Button asChild variant="secondary">
            <Link href="/chat">
              Start a conversation <ArrowUpRight aria-hidden="true" size={16} />
            </Link>
          </Button>
        </Card>
      </section>
    </div>
  );
}
