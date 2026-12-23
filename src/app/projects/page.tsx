import type { Metadata } from "next";
import { ProjectBrowser } from "@/components/project-browser";
import { pageMetadata } from "@/lib/metadata";
import {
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
  const repositories = await getRepositories();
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
    </div>
  );
}
