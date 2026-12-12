import type { Metadata } from "next";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Private admin",
  robots: { index: false, follow: false, nocache: true },
};

const adminLinks = [
  { href: "/admin/analytics", label: "Analytics" },
  { href: "/admin/insights", label: "MedhAI insights" },
  { href: "/admin", label: "Profile" },
  { href: "/admin/notes", label: "Notes" },
] as const;

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  const login = session?.user?.githubLogin;

  return (
    <div className="admin-shell page-shell">
      <header className="page-heading admin-header">
        <div className="admin-header-row">
          <p className="eyebrow">Private workspace</p>
          {login && (
            <p className="admin-session">
              <span aria-hidden="true" className="open-dot" />
              Signed in as <strong>@{login}</strong>
              {/* Auth.js sign-out is an API route and needs a full navigation. */}
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a className="text-link" href="/api/auth/signout">
                Sign out
              </a>
            </p>
          )}
        </div>
        <nav aria-label="Admin sections" className="admin-nav">
          {adminLinks.map((link) => (
            <Link
              className="button button-outline button-small"
              href={link.href}
              key={link.href}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </header>
      {children}
    </div>
  );
}
