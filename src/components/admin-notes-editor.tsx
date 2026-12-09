"use client";

import { useActionState, useState } from "react";
import ReactMarkdown from "react-markdown";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import { saveNoteAction, type AdminActionState } from "@/app/admin/actions";
import type { Note } from "@/lib/notes";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const initialActionState: AdminActionState = { status: "idle", message: "" };

type NoteDraft = {
  slug: string;
  title: string;
  date: string;
  summary: string;
  tags: string;
  repo: string;
  linkedinUrl: string;
  draft: boolean;
  body: string;
};

const emptyDraft: NoteDraft = {
  slug: "",
  title: "",
  date: "",
  summary: "",
  tags: "",
  repo: "",
  linkedinUrl: "",
  draft: true,
  body: "",
};

function toDraft(note: Note): NoteDraft {
  return {
    slug: note.slug,
    title: note.title,
    date: note.date,
    summary: note.summary,
    tags: note.tags.join(", "),
    repo: note.repo,
    linkedinUrl: note.linkedinUrl,
    draft: note.draft,
    body: note.body,
  };
}

export function AdminNotesEditor({ notes }: { notes: Note[] }) {
  const [selectedSlug, setSelectedSlug] = useState(notes[0]?.slug ?? "");
  const [draft, setDraft] = useState<NoteDraft>(
    notes[0] ? toDraft(notes[0]) : emptyDraft,
  );
  const [actionState, formAction, pending] = useActionState(
    saveNoteAction,
    initialActionState,
  );

  function chooseNote(slug: string) {
    setSelectedSlug(slug);
    const note = notes.find((item) => item.slug === slug);
    setDraft(note ? toDraft(note) : emptyDraft);
  }

  function update<K extends keyof NoteDraft>(key: K, value: NoteDraft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  return (
    <div>
      <div className="project-filters">
        <label className="sr-only" htmlFor="note-select">
          Select an existing note
        </label>
        <select
          className="select-field filter-select"
          id="note-select"
          onChange={(event) => chooseNote(event.target.value)}
          value={selectedSlug}
        >
          <option value="">Create a new note</option>
          {notes.map((note) => (
            <option key={note.slug} value={note.slug}>
              {note.title} {note.draft ? "(draft)" : ""}
            </option>
          ))}
        </select>
        <Button onClick={() => chooseNote("")} type="button" variant="outline">
          New note
        </Button>
      </div>
      <div className="editor-grid">
        <form action={formAction} className="form-layout">
          <div className="form-field">
            <label htmlFor="note-slug">Slug</label>
            <input
              className="field"
              id="note-slug"
              maxLength={80}
              name="slug"
              onChange={(event) => update("slug", event.target.value)}
              required
              value={draft.slug}
            />
          </div>
          <div className="form-field">
            <label htmlFor="note-title">Title</label>
            <input
              className="field"
              id="note-title"
              name="title"
              onChange={(event) => update("title", event.target.value)}
              required
              value={draft.title}
            />
          </div>
          <div className="form-field">
            <label htmlFor="note-date">Date</label>
            <input
              className="field"
              id="note-date"
              name="date"
              onChange={(event) => update("date", event.target.value)}
              required
              value={draft.date}
            />
          </div>
          <div className="form-field">
            <label htmlFor="note-summary">Summary</label>
            <input
              className="field"
              id="note-summary"
              name="summary"
              onChange={(event) => update("summary", event.target.value)}
              required
              value={draft.summary}
            />
          </div>
          <div className="form-field">
            <label htmlFor="note-tags">Tags (comma-separated)</label>
            <input
              className="field"
              id="note-tags"
              name="tags"
              onChange={(event) => update("tags", event.target.value)}
              value={draft.tags}
            />
          </div>
          <div className="form-field">
            <label htmlFor="note-repo">Related GitHub repository</label>
            <input
              className="field"
              id="note-repo"
              name="repo"
              onChange={(event) => update("repo", event.target.value)}
              value={draft.repo}
            />
          </div>
          <div className="form-field">
            <label htmlFor="note-linkedin">LinkedIn URL (optional)</label>
            <input
              className="field"
              id="note-linkedin"
              name="linkedinUrl"
              onChange={(event) => update("linkedinUrl", event.target.value)}
              value={draft.linkedinUrl}
            />
          </div>
          <div className="form-field">
            <label htmlFor="note-body">MDX body</label>
            <textarea
              className="textarea-field"
              id="note-body"
              name="body"
              onChange={(event) => update("body", event.target.value)}
              required
              rows={16}
              value={draft.body}
            />
          </div>
          <label className="checkbox-field">
            <input
              checked={draft.draft}
              name="draft"
              onChange={(event) => update("draft", event.target.checked)}
              type="checkbox"
            />
            Keep as draft (drafts never render in production)
          </label>
          <p
            aria-live="polite"
            className="form-status"
            data-state={actionState.status}
            role={actionState.status === "error" ? "alert" : "status"}
          >
            {actionState.message}
          </p>
          <Button disabled={pending} type="submit">
            {pending ? "Validating and committing…" : "Validate and commit note"}
          </Button>
          {actionState.commitUrl && (
            <a
              className="text-link"
              href={actionState.commitUrl}
              rel="noreferrer"
              target="_blank"
            >
              View saved commit
            </a>
          )}
        </form>
        <Card className="admin-preview">
          <p className="eyebrow">Markdown preview</p>
          <h2>{draft.title || "Untitled note"}</h2>
          <p className="muted">{draft.summary || "Add a short summary."}</p>
          <div className="content-prose">
            <ReactMarkdown rehypePlugins={[rehypeSanitize]} remarkPlugins={[remarkGfm]}>
              {draft.body}
            </ReactMarkdown>
          </div>
        </Card>
      </div>
    </div>
  );
}
