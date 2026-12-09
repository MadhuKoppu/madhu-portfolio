import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Private admin",
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="admin-shell page-shell">
      <header className="page-heading">
        <p className="eyebrow">Private workspace</p>
        <div className="admin-nav">
          <Link className="button button-outline button-small" href="/admin">
            Profile
          </Link>
          <Link className="button button-outline button-small" href="/admin/notes">
            Notes
          </Link>
          <Link className="button button-outline button-small" href="/admin/insights">
            Insights
          </Link>
        </div>
      </header>
      {children}
    </div>
  );
}
