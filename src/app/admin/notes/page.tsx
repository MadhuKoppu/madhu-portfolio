import type { Metadata } from "next";
import { AdminNotesEditor } from "@/components/admin-notes-editor";
import { getNotes } from "@/lib/notes";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Notes editor",
  robots: { index: false, follow: false, nocache: true },
};

export default async function AdminNotesPage() {
  const notes = await getNotes(true);
  return (
    <section>
      <h1>Learning notes</h1>
      <p className="muted">
        Drafts stay private in production. Saving commits the MDX file to GitHub.
      </p>
      <AdminNotesEditor notes={notes} />
    </section>
  );
}
