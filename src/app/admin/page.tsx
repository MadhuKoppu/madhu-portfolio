import type { Metadata } from "next";
import Link from "next/link";
import { getLastProfileCommit, getRepositoryHistoryUrl } from "@/lib/github-content";
import { profile } from "@/lib/profile";
import { AdminProfileEditor } from "@/components/admin-profile-editor";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Profile editor",
  robots: { index: false, follow: false, nocache: true },
};

export default async function AdminPage() {
  const lastCommit = await getLastProfileCommit();
  return (
    <section>
      <h1>Edit profile</h1>
      <p className="muted">
        Profile values are validated against the shared Zod schema before they are
        committed.
      </p>
      {lastCommit && (
        <p className="muted">
          Last profile change:{" "}
          <a href={lastCommit.url} rel="noreferrer" target="_blank">
            {lastCommit.date
              ? new Date(lastCommit.date).toLocaleString()
              : "View commit"}
          </a>
          {" · "}
          <Link href={getRepositoryHistoryUrl("content/profile.json")}>
            View commit history
          </Link>
        </p>
      )}
      <AdminProfileEditor initialProfile={profile} />
    </section>
  );
}
