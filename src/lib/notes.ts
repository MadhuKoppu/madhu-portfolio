import fs from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";
import readingTime from "reading-time";
import { noteFrontmatterSchema, type NoteFrontmatter } from "@/content/note.schema";

const notesDirectory = path.join(process.cwd(), "content", "notes");

export type Note = NoteFrontmatter & {
  slug: string;
  body: string;
  readingMinutes: number;
};

function isProductionDraft(note: NoteFrontmatter) {
  return process.env.NODE_ENV === "production" && note.draft;
}

export async function getNotes(includeDrafts = false): Promise<Note[]> {
  const files = await fs.readdir(notesDirectory);
  const notes = await Promise.all(
    files
      .filter((file) => file.endsWith(".mdx"))
      .map(async (file) => {
        const source = await fs.readFile(path.join(notesDirectory, file), "utf8");
        const parsed = matter(source);
        const frontmatter = noteFrontmatterSchema.parse(parsed.data);
        if (!includeDrafts && isProductionDraft(frontmatter)) return null;
        return {
          ...frontmatter,
          slug: file.slice(0, -4),
          body: parsed.content,
          readingMinutes: Math.max(1, Math.ceil(readingTime(parsed.content).minutes)),
        };
      }),
  );
  return notes
    .filter((note): note is Note => note !== null)
    .sort((left, right) => right.date.localeCompare(left.date));
}

export async function getNote(slug: string): Promise<Note | null> {
  if (!/^[\w-]+$/.test(slug)) return null;
  const notes = await getNotes();
  return notes.find((note) => note.slug === slug) ?? null;
}
