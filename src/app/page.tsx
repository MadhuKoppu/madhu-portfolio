import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowUpRight,
  Bot,
  Boxes,
  GitCommitHorizontal,
  MapPin,
  NotebookPen,
  Sparkles,
} from "lucide-react";
import { ContributionsList } from "@/components/contributions-list";
import { EducationCards } from "@/components/education-cards";
import { ExperienceTimeline } from "@/components/experience-timeline";
import { HeroOrb } from "@/components/hero-orb";
import { HighlightsStrip } from "@/components/highlights-strip";
import { ProjectCard } from "@/components/project-card";
import { RoleRotator } from "@/components/role-rotator";
import { TechMarquee } from "@/components/tech-marquee";
import { domains } from "@/lib/profile-derived";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { pageMetadata } from "@/lib/metadata";
import { profile } from "@/lib/profile";
import {
  getContributions,
  getRepositories,
  getRepositoryActivity,
  getRepositoryFile,
  getRepositoryLanguages,
  summarizeLearning,
} from "@/lib/github";
import { RelativeTime } from "@/components/relative-time";
import { isFilled } from "@/lib/content";
import { getNotes } from "@/lib/notes";

export const metadata: Metadata = pageMetadata({
  description: profile.summary,
  path: "/",
});

export default async function HomePage() {
  const [repositories, notes, contributions] = await Promise.all([
    getRepositories(),
    getNotes(),
    getContributions(),
  ]);
  const latestNote = notes[0];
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
      ? getRepositoryFile(latestRepository, "README.md").catch(() => null)
      : Promise.resolve(null),
  ]);
  const languageCounts = new Map<string, number>();
  for (const repository of repositories) {
    if (repository.language) {
      languageCounts.set(
        repository.language,
        (languageCounts.get(repository.language) ?? 0) + 1,
      );
    }
  }
  const topLanguages = [...languageCounts.entries()]
    .sort((left, right) => right[1] - left[1])
    .slice(0, 4);
  const totalStars = repositories.reduce(
    (total, repository) => total + repository.stargazers_count,
    0,
  );
  const latestDate = latestRepository?.pushed_at ?? latestRepository?.created_at;
  const learningSummary = latestReadme ? summarizeLearning(latestReadme) : null;

  return (
    <div className="page-shell home">
      <section aria-labelledby="home-title" className="hero rm-hide">
        <div className="hero-copy">
          <p className="eyebrow hero-enter">Software engineering · applied AI</p>
          <h1 id="home-title">
            Hi, I’m <span className="gradient-text hero-name">{profile.name}</span>.
          </h1>
          <div className="hero-enter hero-enter-1">
            <RoleRotator roles={profile.rotatingRoles} />
          </div>
          <p className="hero-positioning hero-enter hero-enter-2">
            {profile.positioningLine}
          </p>
          {isFilled(profile.recruiter.availability) && (
            <p className="open-badge hero-enter hero-enter-2">
              <span aria-hidden="true" className="open-dot" />
              {profile.recruiter.availability}
            </p>
          )}
          <div className="hero-actions hero-enter hero-enter-3">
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
          {isFilled(profile.location) && (
            <p className="hero-location hero-enter hero-enter-3">
              <MapPin aria-hidden="true" size={15} /> {profile.location}
            </p>
          )}
        </div>
        <HeroOrb />
      </section>

      <HighlightsStrip />

      <section
        aria-label="About and live GitHub overview"
        className="section bento-grid rm-hide"
      >
        <Card className="bento-card bento-card-wide reveal">
          <p className="eyebrow">
            <GitCommitHorizontal aria-hidden="true" size={15} /> Live from GitHub
          </p>
          <h2>Building in public.</h2>
          <div className="stat-grid">
            <div>
              <span className="stat-value">{repositories.length}</span>
              <span className="stat-label">Public repositories</span>
            </div>
            <div>
              <span className="stat-value">{totalStars}</span>
              <span className="stat-label">Stars earned</span>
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
          {topLanguages.length > 0 && (
            <ul
              aria-label="Top languages across public repositories"
              className="chip-list language-chips"
            >
              {topLanguages.map(([language, count]) => (
                <li className="badge" key={language}>
                  {language} <span className="faint">× {count}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card className="bento-card reveal">
          <p className="eyebrow">At a glance</p>
          <h3>{profile.headline}</h3>
          <p className="muted">
            {profile.recruiter.yearsExperience} years across{" "}
            {domains.join(", ").toLowerCase()}, with a growing focus on applied AI.
          </p>
          <Link className="text-link" href="/about">
            About and experience <ArrowUpRight aria-hidden="true" size={16} />
          </Link>
        </Card>
        {profile.skills.slice(0, 3).map((group) => (
          <Card className="bento-card reveal" key={group.category}>
            <p className="eyebrow">
              <Boxes aria-hidden="true" size={15} /> {group.category}
            </p>
            <ul aria-label={`${group.category} skills`} className="chip-list">
              {group.items.slice(0, 8).map((skill) => (
                <li
                  className={
                    /(AI|LLM)/.test(group.category) ? "badge badge-ai" : "badge"
                  }
                  key={skill}
                >
                  {skill}
                </li>
              ))}
            </ul>
          </Card>
        ))}
        <Card className="bento-card bento-card-wide bento-card-ai reveal">
          <p className="eyebrow">
            <Bot aria-hidden="true" size={15} /> Current direction
          </p>
          <h3>Building toward AI engineering.</h3>
          <p className="muted">
            Doctoral study in Applied Artificial Intelligence alongside a foundation in
            full-stack product engineering.
          </p>
          <Link className="text-link" href="/chat">
            Ask MedhAI how <ArrowUpRight aria-hidden="true" size={16} />
          </Link>
        </Card>
        {latestNote && (
          <Card className="bento-card reveal">
            <p className="eyebrow">
              <NotebookPen aria-hidden="true" size={15} /> Latest note
            </p>
            <h3>
              <Link href={`/notes/${encodeURIComponent(latestNote.slug)}`}>
                {latestNote.title}
              </Link>
            </h3>
            <Link className="text-link" href="/notes">
              All {notes.length} notes <ArrowUpRight aria-hidden="true" size={16} />
            </Link>
          </Card>
        )}
      </section>

      <section aria-labelledby="now-heading" className="section rm-hide">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Now / this week I’m learning</p>
            <h2 id="now-heading">
              {isFilled(profile.now) ? "A current focus." : "Latest in the lab."}
            </h2>
          </div>
        </div>
        {isFilled(profile.now) ? (
          <Card className="status-strip reveal">
            <span aria-hidden="true" className="status-icon status-icon-live">
              <Sparkles size={20} />
            </span>
            <p>{profile.now}</p>
            <Badge>Profile update</Badge>
          </Card>
        ) : latestRepository ? (
          <Card className="status-strip reveal">
            <span aria-hidden="true" className="status-icon status-icon-live">
              <Sparkles size={20} />
            </span>
            <div>
              <p>
                <strong>{latestRepository.name}</strong>
                {latestRepository.description && ` — ${latestRepository.description}`}
              </p>
              {latestRepository.topics.length > 0 && (
                <ul aria-label="Topics" className="chip-list now-topics">
                  {latestRepository.topics.slice(0, 5).map((topic) => (
                    <li className="badge" key={topic}>
                      {topic}
                    </li>
                  ))}
                </ul>
              )}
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

      {contributions.length > 0 && (
        <section aria-labelledby="open-source-heading" className="section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Open source</p>
              <h2 id="open-source-heading">Fixes sent upstream.</h2>
            </div>
            <p>
              Bugs I found in widely used libraries, reproduced, and fixed with tests.
            </p>
          </div>
          <ContributionsList contributions={contributions} />
        </section>
      )}

      <section aria-labelledby="experience-heading" className="section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Career path</p>
            <h2 id="experience-heading">Where I’ve shipped.</h2>
          </div>
          <Link className="text-link" href="/about">
            Full background <ArrowUpRight aria-hidden="true" size={16} />
          </Link>
        </div>
        <ExperienceTimeline items={profile.experience} />
      </section>

      <section aria-labelledby="education-heading" className="section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Education</p>
            <h2 id="education-heading">Always learning.</h2>
          </div>
        </div>
        <EducationCards />
      </section>

      <section aria-labelledby="stack-heading" className="section rm-hide">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Tools and technologies</p>
            <h2 id="stack-heading">Stack in motion.</h2>
          </div>
        </div>
        <TechMarquee />
      </section>

      <section aria-labelledby="connect-heading" className="section rm-hide">
        <div className="cta-panel glass-card reveal">
          <div className="cta-glow" aria-hidden="true" />
          <p className="eyebrow">A question about my work?</p>
          <h2 id="connect-heading">
            Ask <span className="gradient-text">MedhAI</span>, my portfolio assistant.
          </h2>
          <p className="muted">
            Grounded answers from my experience, skills and public repositories, with
            sources for every reply.
          </p>
          <div className="hero-actions">
            <Button asChild size="lg">
              <Link href="/chat">
                <Sparkles aria-hidden="true" size={17} /> Start a conversation
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/contact">Get in touch</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
