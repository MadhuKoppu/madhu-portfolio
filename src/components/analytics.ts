"use client";

import { track } from "@vercel/analytics";

export function trackEvent(
  name:
    | "project_opened"
    | "case_study_read"
    | "resume_downloaded"
    | "booking_clicked"
    | "contact_sent"
    | "recruiter_mode_toggled",
  properties?: Record<string, string | number | boolean>,
) {
  if (process.env.NEXT_PUBLIC_ANALYTICS_ENABLED === "true") {
    track(name, properties);
  }
}
