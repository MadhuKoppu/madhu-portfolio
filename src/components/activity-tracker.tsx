"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { sendBeacon } from "@/components/analytics";

/** Records one page view per client-side route change, plus outbound link clicks. */
export function ActivityTracker() {
  const pathname = usePathname();
  const firstView = useRef(true);

  useEffect(() => {
    if (!pathname) return;
    sendBeacon({
      type: "pageview",
      path: pathname,
      ...(firstView.current && document.referrer
        ? { referrer: document.referrer.slice(0, 500) }
        : {}),
    });
    firstView.current = false;
  }, [pathname]);

  useEffect(() => {
    function handleClick(event: MouseEvent) {
      const anchor = (event.target as Element | null)?.closest?.("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      let url: URL;
      try {
        url = new URL(anchor.href);
      } catch {
        return;
      }
      if (url.protocol === "mailto:") {
        sendBeacon({
          type: "event",
          path: window.location.pathname,
          name: "outbound_click",
          label: "email",
        });
        return;
      }
      if (!url.protocol.startsWith("http") || url.host === window.location.host) return;
      sendBeacon({
        type: "event",
        path: window.location.pathname,
        name: "outbound_click",
        label: `${url.hostname.replace(/^www\./, "")}${url.pathname}`.slice(0, 120),
      });
    }
    document.addEventListener("click", handleClick, { capture: true });
    return () => document.removeEventListener("click", handleClick, { capture: true });
  }, []);

  return null;
}
