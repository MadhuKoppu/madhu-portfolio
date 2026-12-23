import type { Metadata } from "next";
import { ArrowUpRight, CalendarDays, Mail } from "lucide-react";
import { ContactForm } from "@/components/contact-form";
import { TrackedLink } from "@/components/tracked-link";
import { Card } from "@/components/ui/card";
import { env } from "@/lib/env";
import { pageMetadata } from "@/lib/metadata";
import { profile } from "@/lib/profile";
import { isFilled } from "@/lib/content";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description: `Contact ${profile.name} about a role, collaboration, or engineering problem.`,
  path: "/contact",
});

export default function ContactPage() {
  return (
    <div className="page-shell">
      <header className="page-heading">
        <p className="eyebrow">Contact</p>
        <h1>Let’s talk about what you’re building.</h1>
        <p className="hero-positioning">
          Send a note about a role, collaboration, or engineering problem.
        </p>
        <div className="inline-actions">
          <a className="button button-outline" href={`mailto:${profile.links.email}`}>
            <Mail aria-hidden="true" size={16} /> Email Madhu
          </a>
          {isFilled(profile.links.booking) && (
            <TrackedLink
              className="button button-outline"
              eventName="booking_clicked"
              href={profile.links.booking}
              rel="noopener noreferrer"
              target="_blank"
            >
              <CalendarDays aria-hidden="true" size={16} /> Book a 15-min chat
            </TrackedLink>
          )}
        </div>
      </header>
      <Card className="bento-card" style={{ maxWidth: "780px" }}>
        <ContactForm endpoint={env.NEXT_PUBLIC_FORMSPREE_ENDPOINT} />
      </Card>
      <p className="muted section">
        {profile.location} ·{" "}
        <a
          className="text-link"
          href={profile.links.linkedin}
          rel="noopener noreferrer"
          target="_blank"
        >
          LinkedIn <ArrowUpRight aria-hidden="true" size={14} />
        </a>
      </p>
    </div>
  );
}
