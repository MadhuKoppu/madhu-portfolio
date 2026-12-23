import type { Metadata } from "next";
import { profile } from "@/lib/profile";

/**
 * Metadata for one page. `openGraph` and `alternates` replace the layout's values
 * instead of merging, so every page sets its own title, URL and feed link here.
 * Social images come from the `opengraph-image` file in each route.
 */
export function pageMetadata({
  title,
  description,
  path,
  publishedTime,
}: {
  title?: string;
  description: string;
  path: string;
  publishedTime?: string;
}): Metadata {
  const shared = {
    siteName: profile.name,
    title: title ?? `${profile.name} — ${profile.headline}`,
    description,
    url: path,
  };
  return {
    ...(title ? { title } : {}),
    description,
    alternates: {
      canonical: path,
      types: { "application/rss+xml": "/rss.xml" },
    },
    openGraph: publishedTime
      ? { ...shared, type: "article", publishedTime, authors: [profile.name] }
      : { ...shared, type: "website" },
  };
}
