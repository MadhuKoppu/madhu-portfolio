import type { Metadata } from "next";
import Link from "next/link";
import { Rss } from "lucide-react";
import { NoteBrowser } from "@/components/note-browser";
import { pageMetadata } from "@/lib/metadata";
import { getNotes } from "@/lib/notes";

export const metadata: Metadata = pageMetadata({
  title: "Learning in public",
  description: "Engineering notes and lessons learned by Madhu Koppu.",
  path: "/notes",
});

export default async function NotesPage() {
  const notes = await getNotes();
  return (
    <div className="page-shell">
      <header className="page-heading">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Learning in public</p>
            <h1>Notes from the work.</h1>
          </div>
          <Link className="button button-outline" href="/rss.xml">
            <Rss aria-hidden="true" size={16} /> RSS
          </Link>
        </div>
        <p className="hero-positioning">
          Practical notes on software engineering, systems, and applied AI.
        </p>
      </header>
      <NoteBrowser notes={notes} />
    </div>
  );
}
