import type { Metadata } from "next";
import { MDXRemote } from "next-mdx-remote/rsc";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Clock3 } from "lucide-react";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import { notFound } from "next/navigation";
import { ProjectCard } from "@/components/project-card";
import { Badge } from "@/components/ui/badge";
import { getRepository } from "@/lib/github";
import { getNote } from "@/lib/notes";

type NotePageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: NotePageProps): Promise<Metadata> {
  const { slug } = await params;
  const note = await getNote(decodeURIComponent(slug));
  if (!note) return { title: "Note not found" };
  return {
    title: note.title,
    description: note.summary,
    openGraph: {
      title: note.title,
      description: note.summary,
      images: [`/notes/${encodeURIComponent(slug)}/opengraph-image`],
    },
  };
}

export default async function NotePage({ params }: NotePageProps) {
  const { slug } = await params;
  const note = await getNote(decodeURIComponent(slug));
  if (!note) notFound();

  const repository =
    note.repo && note.repo !== "TODO" ? await getRepository(note.repo) : null;
  const linkedinUrl = /^https:\/\/(www\.)?linkedin\.com\//i.test(note.linkedinUrl)
    ? note.linkedinUrl
    : null;

  return (
    <article className="page-shell">
      <Link className="text-link" href="/notes">
        <ArrowLeft aria-hidden="true" size={16} /> All notes
      </Link>
      <header className="page-heading">
        <p className="eyebrow">Learning in public · {note.date}</p>
        <h1>{note.title}</h1>
        <p className="hero-positioning">{note.summary}</p>
        <p className="project-meta">
          <Clock3 aria-hidden="true" size={14} /> {note.readingMinutes} min read
        </p>
        <div className="chip-list">
          {note.tags.map((tag) => (
            <Badge key={tag}>{tag}</Badge>
          ))}
        </div>
      </header>
      <div className="content-prose">
        <MDXRemote
          components={{
            a: ({ href, children, ...props }) => (
              <a href={href} rel="noopener noreferrer" {...props}>
                {children}
              </a>
            ),
          }}
          options={{
            mdxOptions: {
              remarkPlugins: [remarkGfm],
              rehypePlugins: [rehypeSanitize],
            },
          }}
          source={note.body}
        />
      </div>
      {repository && (
        <section aria-labelledby="related-project-heading" className="section">
          <div className="section-heading">
            <h2 id="related-project-heading">Related project</h2>
          </div>
          <ProjectCard repository={repository} />
        </section>
      )}
      {linkedinUrl && (
        <p className="section">
          <a
            className="text-link"
            href={linkedinUrl}
            rel="noopener noreferrer"
            target="_blank"
          >
            Discuss on LinkedIn <ArrowUpRight aria-hidden="true" size={16} />
          </a>
        </p>
      )}
    </article>
  );
}
