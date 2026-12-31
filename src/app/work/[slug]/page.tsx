import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, ExternalLink } from "lucide-react";
import { notFound } from "next/navigation";
import { AnalyticsView } from "@/components/analytics-view";
import { GitHubMarkdown } from "@/components/github-markdown";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  extractMarkdownSection,
  getRepositories,
  getRepository,
  getRepositoryAdrs,
  getRepositoryFile,
  getRepositoryLanguages,
} from "@/lib/github";
import { pageMetadata } from "@/lib/metadata";
import { profile } from "@/lib/profile";

export const revalidate = 3600;

type CaseStudyPageProps = { params: Promise<{ slug: string }> };

async function findCaseStudy(slug: string) {
  const override = profile.caseStudies.find((item) => item.slug === slug);
  const repositoryName =
    override?.repo ??
    profile.featuredRepos.find((name) => name.toLowerCase() === slug.toLowerCase());
  if (
    !repositoryName ||
    !profile.featuredRepos.some(
      (name) => name.toLowerCase() === repositoryName.toLowerCase(),
    )
  ) {
    return null;
  }
  const repository = await getRepository(repositoryName);
  return repository ? { override, repository } : null;
}

export async function generateStaticParams() {
  const repositories = await getRepositories();
  return profile.featuredRepos
    .filter((name) =>
      repositories.some(
        (repository) => repository.name.toLowerCase() === name.toLowerCase(),
      ),
    )
    .map((name) => ({
      slug:
        profile.caseStudies.find(
          (item) => item.repo.toLowerCase() === name.toLowerCase(),
        )?.slug ?? name,
    }));
}

export async function generateMetadata({
  params,
}: CaseStudyPageProps): Promise<Metadata> {
  const { slug } = await params;
  const found = await findCaseStudy(decodeURIComponent(slug));
  if (!found) return { title: "Case study not found" };
  const title = found.override?.tagline || found.repository.name;
  return pageMetadata({
    title,
    description: found.repository.description ?? title,
    path: `/work/${encodeURIComponent(found.override?.slug ?? found.repository.name)}`,
  });
}

export default async function CaseStudyPage({ params }: CaseStudyPageProps) {
  const { slug } = await params;
  const found = await findCaseStudy(decodeURIComponent(slug));
  if (!found) notFound();

  const { repository, override } = found;
  const [readme, architecture, learningsFile, adrs, languages] = await Promise.all([
    getRepositoryFile(repository, "README.md"),
    getRepositoryFile(repository, "docs/architecture.md"),
    getRepositoryFile(repository, "LEARNINGS.md"),
    getRepositoryAdrs(repository),
    getRepositoryLanguages(repository),
  ]);
  // READMEs name these sections differently; the first heading found is used.
  const section = (...headings: string[]) =>
    readme && extractMarkdownSection(readme, headings);
  const readmeProblem = section(
    "Problem",
    "Why",
    "Why I built it",
    "Why this matters now",
    "Meet MedhAI",
  );
  const readmeContext = section(
    "Context",
    "What it is",
    "What you get",
    "What your agent gets",
    "Key features",
  );
  const readmeDesign = architecture
    ? null
    : section("Architecture", "How it works", "Check a quote before repeating it");
  const readmeResults = section(
    "Results",
    "Real run on Oracle Cloud",
    "Breaking it on purpose",
    "The same order, next to Chrome",
  );
  // The README section is the short version; LEARNINGS.md can be a long glossary.
  const readmeLearning = section("What I learned");
  const learnings = readmeLearning || learningsFile;
  const visibleAdrs = adrs.filter(
    (decision): decision is { name: string; content: string } =>
      decision.content !== null,
  );
  const languagesBySize = Object.entries(languages).sort(
    (left, right) => right[1] - left[1],
  );

  return (
    <div className="page-shell">
      <Link className="text-link" href="/work">
        <ArrowLeft aria-hidden="true" size={16} /> All case studies
      </Link>
      <AnalyticsView eventName="case_study_read" project={repository.name} />
      <header className="page-heading case-study-heading">
        <p className="eyebrow">Case study · {repository.name}</p>
        <h1>{override?.tagline || repository.name}</h1>
        {repository.description && (
          <p className="hero-positioning">{repository.description}</p>
        )}
        {override?.coverImage && (
          <Image
            alt=""
            className="case-study-cover"
            height={600}
            src={override.coverImage}
            unoptimized
            width={1200}
          />
        )}
        <div className="inline-actions">
          <a
            className="button button-primary"
            href={repository.html_url}
            rel="noopener noreferrer"
            target="_blank"
          >
            View repository <ArrowUpRight aria-hidden="true" size={16} />
          </a>
          {repository.homepage && (
            <a
              className="button button-outline"
              href={repository.homepage}
              rel="noopener noreferrer"
              target="_blank"
            >
              Live demo <ExternalLink aria-hidden="true" size={15} />
            </a>
          )}
        </div>
      </header>

      <div className="case-study-sections">
        {(override?.problem || readmeProblem) && (
          <section aria-labelledby="problem-heading" className="section">
            <h2 id="problem-heading">Problem</h2>
            {override?.problem ? (
              <p className="content-prose">{override.problem}</p>
            ) : (
              <GitHubMarkdown
                repository={repository}
                headingShift={0}
                source={readmeProblem!}
              />
            )}
          </section>
        )}

        {readmeContext && (
          <section aria-labelledby="context-heading" className="section">
            <h2 id="context-heading">Overview</h2>
            <GitHubMarkdown
              repository={repository}
              headingShift={0}
              source={readmeContext}
            />
          </section>
        )}

        {architecture && (
          <section aria-labelledby="architecture-heading" className="section">
            <h2 id="architecture-heading">Architecture</h2>
            <GitHubMarkdown
              filePath="docs/architecture.md"
              repository={repository}
              source={architecture}
            />
          </section>
        )}

        {readmeDesign && (
          <section aria-labelledby="design-heading" className="section">
            <h2 id="design-heading">How it works</h2>
            <GitHubMarkdown
              headingShift={0}
              repository={repository}
              source={readmeDesign}
            />
          </section>
        )}

        {visibleAdrs.length > 0 && (
          <section aria-labelledby="decisions-heading" className="section">
            <h2 id="decisions-heading">Key decisions &amp; trade-offs</h2>
            <div className="timeline">
              {visibleAdrs.map((decision) => (
                <Card className="timeline-item" key={decision.name}>
                  <h3>{decision.name}</h3>
                  <GitHubMarkdown
                    filePath={`docs/adr/${decision.name}`}
                    headingShift={3}
                    repository={repository}
                    source={decision.content}
                  />
                </Card>
              ))}
            </div>
          </section>
        )}

        {learnings && (
          <section aria-labelledby="learning-heading" className="section">
            <h2 id="learning-heading">What broke &amp; what I learned</h2>
            <GitHubMarkdown
              filePath={readmeLearning ? "README.md" : "LEARNINGS.md"}
              headingShift={readmeLearning ? 0 : 2}
              repository={repository}
              source={learnings}
            />
          </section>
        )}

        {(override?.results || readmeResults) && (
          <section aria-labelledby="results-heading" className="section">
            <h2 id="results-heading">Results</h2>
            {override?.results ? (
              <p className="content-prose">{override.results}</p>
            ) : (
              <GitHubMarkdown
                repository={repository}
                headingShift={0}
                source={readmeResults!}
              />
            )}
          </section>
        )}

        {(languagesBySize.length > 0 || repository.topics.length > 0) && (
          <section aria-labelledby="stack-heading" className="section">
            <h2 id="stack-heading">Stack</h2>
            <div className="chip-list">
              {languagesBySize.map(([language]) => (
                <Badge key={language}>{language}</Badge>
              ))}
              {repository.topics.map((topic) => (
                <Badge key={topic}>{topic}</Badge>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
