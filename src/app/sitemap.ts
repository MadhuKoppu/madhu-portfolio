import type { MetadataRoute } from "next";
import { getNotes } from "@/lib/notes";
import { getRepositories } from "@/lib/github";
import { env } from "@/lib/env";
import { profile } from "@/lib/profile";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = env.NEXT_PUBLIC_SITE_URL ?? "https://example.com";
  const staticRoutes = [
    "",
    "/about",
    "/projects",
    "/work",
    "/architecture",
    "/contact",
    "/chat",
    "/recruiter",
    "/notes",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
  }));
  const [repositories, notes] = await Promise.all([getRepositories(), getNotes()]);
  const projectRoutes = repositories.map((repository) => ({
    url: `${baseUrl}/projects/${encodeURIComponent(repository.name)}`,
    lastModified: new Date(repository.updated_at),
  }));
  const workRoutes = profile.featuredRepos
    .map((name) => {
      const repository = repositories.find(
        (item) => item.name.toLowerCase() === name.toLowerCase(),
      );
      if (!repository) return null;
      const slug =
        profile.caseStudies.find(
          (study) => study.repo.toLowerCase() === name.toLowerCase(),
        )?.slug ?? name;
      return {
        url: `${baseUrl}/work/${encodeURIComponent(slug)}`,
        lastModified: new Date(repository.updated_at),
      };
    })
    .filter((route) => route !== null);
  const noteRoutes = notes.map((note) => ({
    url: `${baseUrl}/notes/${encodeURIComponent(note.slug)}`,
    lastModified: Number.isNaN(Date.parse(note.date))
      ? new Date()
      : new Date(note.date),
  }));
  return [...staticRoutes, ...projectRoutes, ...workRoutes, ...noteRoutes];
}
