import { env } from "@/lib/env";
import { getNotes } from "@/lib/notes";
import { profile } from "@/lib/profile";

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const notes = await getNotes();
  const siteUrl = env.NEXT_PUBLIC_SITE_URL ?? "https://example.com";
  const items = notes
    .map(
      (note) => `<item>
  <title>${escapeXml(note.title)}</title>
  <link>${siteUrl}/notes/${encodeURIComponent(note.slug)}</link>
  <guid>${siteUrl}/notes/${encodeURIComponent(note.slug)}</guid>
  <description>${escapeXml(note.summary)}</description>
  <pubDate>${Number.isNaN(Date.parse(note.date)) ? "" : new Date(note.date).toUTCString()}</pubDate>
</item>`,
    )
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
<channel>
  <title>${escapeXml(profile.name)} — Notes</title>
  <link>${siteUrl}/notes</link>
  <description>Learning in public by ${escapeXml(profile.name)}.</description>
  ${items}
</channel>
</rss>`;
  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=3600",
    },
  });
}
