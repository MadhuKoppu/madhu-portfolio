"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Portfolio route failed:", error);
  }, [error]);

  return (
    <div className="page-shell">
      <p className="eyebrow">Something went sideways</p>
      <h1>This page couldn’t load.</h1>
      <p className="hero-positioning">
        Please try again. If the problem continues, the underlying service may be
        unavailable.
      </p>
      <Button onClick={reset}>Try again</Button>
    </div>
  );
}
