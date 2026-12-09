"use client";

import { useEffect, useRef } from "react";
import { trackEvent } from "@/components/analytics";

export function AnalyticsView({
  eventName,
  project,
}: {
  eventName: "case_study_read";
  project?: string;
}) {
  const sent = useRef(false);
  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    trackEvent(eventName, project ? { project } : undefined);
    if (project) {
      fetch("/api/insights/project-view", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ project }),
        keepalive: true,
      }).catch((error: unknown) => {
        console.error("Project view could not be recorded:", error);
      });
    }
  }, [eventName, project]);
  return null;
}
