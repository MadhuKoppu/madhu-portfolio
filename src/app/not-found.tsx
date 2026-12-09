import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="page-shell not-found-page">
      <p className="eyebrow">Lost in the stack?</p>
      <p aria-hidden="true" className="not-found-mark">
        404
      </p>
      <h1>This route took a wrong turn.</h1>
      <p className="hero-positioning">
        The page might have moved, or it may never have shipped.
      </p>
      <div className="hero-actions">
        <Button asChild>
          <Link href="/">
            <ArrowLeft aria-hidden="true" size={16} /> Back home
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/projects">
            Browse projects <ArrowUpRight aria-hidden="true" size={16} />
          </Link>
        </Button>
      </div>
    </div>
  );
}
