"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpRight, Clock3 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatDate } from "@/lib/format-date";
import type { Note } from "@/lib/notes";

export function NoteBrowser({ notes }: { notes: Note[] }) {
  const [selectedTag, setSelectedTag] = useState("all");
  const tags = [...new Set(notes.flatMap((note) => note.tags))].sort();
  const filtered = useMemo(
    () =>
      selectedTag === "all"
        ? notes
        : notes.filter((note) => note.tags.includes(selectedTag)),
    [notes, selectedTag],
  );

  return (
    <>
      <div className="project-filters">
        <label className="sr-only" htmlFor="note-tag">
          Filter notes by tag
        </label>
        <select
          className="select-field filter-select"
          id="note-tag"
          onChange={(event) => setSelectedTag(event.target.value)}
          value={selectedTag}
        >
          <option value="all">All topics</option>
          {tags.map((tag) => (
            <option key={tag} value={tag}>
              {tag}
            </option>
          ))}
        </select>
      </div>
      {filtered.length ? (
        <div className="notes-grid">
          {filtered.map((note) => (
            <Card className="project-card" key={note.slug}>
              <div className="project-card-body">
                <p className="eyebrow">{formatDate(note.date)}</p>
                <h2>
                  <Link href={`/notes/${encodeURIComponent(note.slug)}`}>
                    {note.title}
                  </Link>
                </h2>
                <p>{note.summary}</p>
                <div className="chip-list">
                  {note.tags.map((tag) => (
                    <Badge key={tag}>{tag}</Badge>
                  ))}
                </div>
              </div>
              <div className="project-meta">
                <span>
                  <Clock3 aria-hidden="true" size={14} /> {note.readingMinutes} min read
                </span>
                <Link
                  aria-label={`Read ${note.title}`}
                  href={`/notes/${encodeURIComponent(note.slug)}`}
                >
                  <ArrowUpRight aria-hidden="true" size={18} />
                </Link>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <p className="empty-state">No published notes use this topic yet.</p>
      )}
    </>
  );
}
