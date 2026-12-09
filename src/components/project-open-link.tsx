"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { trackEvent } from "@/components/analytics";

export function ProjectOpenLink({
  href,
  project,
  children,
  className,
  "aria-label": ariaLabel,
}: {
  href: string;
  project: string;
  children: ReactNode;
  className?: string;
  "aria-label"?: string;
}) {
  function recordOpened() {
    trackEvent("project_opened", { project });
    fetch("/api/insights/project-view", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ project }),
      keepalive: true,
    }).catch((error: unknown) => {
      console.error("Project view could not be recorded:", error);
    });
  }

  return (
    <Link
      aria-label={ariaLabel}
      className={className}
      href={href}
      onClick={recordOpened}
    >
      {children}
    </Link>
  );
}
