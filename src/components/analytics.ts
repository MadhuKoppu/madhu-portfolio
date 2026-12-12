"use client";

import { track } from "@vercel/analytics";
import type { TrackedEventName } from "@/lib/analytics-store";

type Beacon =
  | { type: "pageview"; path: string; referrer?: string }
  | { type: "event"; path: string; name: TrackedEventName; label?: string };

function respectsOptOut() {
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
  return nav.doNotTrack === "1" || nav.globalPrivacyControl === true;
}

/** Sends a cookieless beacon to the first-party analytics endpoint. */
export function sendBeacon(payload: Beacon) {
  if (typeof window === "undefined" || respectsOptOut()) return;
  if (payload.path.startsWith("/admin")) return;
  const body = JSON.stringify(payload);
  try {
    if (navigator.sendBeacon?.("/api/insights/track", body)) return;
  } catch {
    // Fall through to fetch.
  }
  fetch("/api/insights/track", {
    method: "POST",
    body,
    keepalive: true,
    headers: { "Content-Type": "text/plain" },
  }).catch(() => undefined);
}

export function trackEvent(
  name: TrackedEventName,
  properties?: Record<string, string | number | boolean>,
) {
  if (process.env.NEXT_PUBLIC_ANALYTICS_ENABLED === "true") {
    track(name, properties);
  }
  const label =
    properties &&
    Object.entries(properties)
      .map(([key, value]) => `${key}: ${value}`)
      .join(", ")
      .slice(0, 120);
  sendBeacon({
    type: "event",
    path: window.location.pathname,
    name,
    ...(label ? { label } : {}),
  });
}
