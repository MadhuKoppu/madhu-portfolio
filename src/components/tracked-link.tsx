"use client";

import Link from "next/link";
import type { AnchorHTMLAttributes } from "react";
import { trackEvent } from "@/components/analytics";

type EventName = "resume_downloaded" | "booking_clicked";

type TrackedLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  eventName: EventName;
  href: string;
};

export function TrackedLink({ eventName, onClick, ...props }: TrackedLinkProps) {
  return (
    <a
      {...props}
      onClick={(event) => {
        trackEvent(eventName);
        onClick?.(event);
      }}
    />
  );
}

export function TrackedInternalLink({
  eventName,
  onClick,
  ...props
}: TrackedLinkProps) {
  return (
    <Link
      {...props}
      onClick={(event) => {
        trackEvent(eventName);
        onClick?.(event);
      }}
    />
  );
}
