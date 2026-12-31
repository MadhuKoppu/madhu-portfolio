import type { Metadata } from "next";
import { ContributionsList } from "@/components/contributions-list";
import { ProjectBrowser } from "@/components/project-browser";
import { pageMetadata } from "@/lib/metadata";
import {
  getContributions,
  getRepositories,
  getRepositoryActivity,
  getRepositoryLanguages,
} from "@/lib/github";

export const revalidate = 3600;

export const metadata: Metadata = pageMetadata({
  title: "Projects",
  description: "Live public GitHub projects by Madhu Koppu.",
  path: "/projects",
});

export default async function ProjectsPage() {
  const [repositories, contributions] = await Promise.all([
    getRepositories(),
    getContributions(),
  ]);
  const projects = await Promise.all(
    repositories.map(async (repository) => {
      const [languages, activity] = await Promise.all([
        getRepositoryLanguages(repository),
        getRepositoryActivity(repository),
      ]);
      return { repository, languages, activity };
    }),
  );

  return (
    <div className="page-shell">
      <header className="page-heading">
        <p className="eyebrow">Live from GitHub</p>
        <h1>Projects and experiments.</h1>
        <p className="hero-positioning">
          Public, non-fork repositories are fetched directly from GitHub and refreshed
          hourly.
        </p>
      </header>
      <ProjectBrowser projects={projects} />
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
    </div>
  );
}
