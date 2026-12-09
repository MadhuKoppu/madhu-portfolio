import { NextResponse } from "next/server";
import { getNotes } from "@/lib/notes";
import { getRepositories } from "@/lib/github";
import { profile } from "@/lib/profile";

export const revalidate = 3600;

export async function GET() {
  const [repositories, notes] = await Promise.all([getRepositories(), getNotes()]);
  const featured = profile.featuredRepos
    .map((name) =>
      repositories.find(
        (repository) => repository.name.toLowerCase() === name.toLowerCase(),
      ),
    )
    .filter((repository) => repository !== undefined);
  const items = [
    ...repositories.map((repository) => ({
      label: repository.name,
      href: `/projects/${encodeURIComponent(repository.name)}`,
      category: "Projects",
    })),
    ...featured.map((repository) => {
      const caseStudy = profile.caseStudies.find(
        (item) => item.repo.toLowerCase() === repository.name.toLowerCase(),
      );
      return {
        label: caseStudy?.tagline || repository.name,
        href: `/work/${encodeURIComponent(caseStudy?.slug ?? repository.name)}`,
        category: "Case studies",
      };
    }),
    ...notes.map((note) => ({
      label: note.title,
      href: `/notes/${encodeURIComponent(note.slug)}`,
      category: "Notes",
    })),
  ];
  return NextResponse.json(items, {
    headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=3600" },
  });
}
