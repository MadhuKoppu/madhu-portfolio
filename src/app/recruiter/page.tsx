import type { Metadata } from "next";
import { ArrowDownToLine, CalendarDays, Mail, MapPin } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { TrackedLink } from "@/components/tracked-link";
import { profile } from "@/lib/profile";
import { isFilled } from "@/lib/content";

export const metadata: Metadata = {
  title: "Recruiter mode",
  description: `A concise recruiter snapshot for ${profile.name}.`,
};

const highlights = [
  { value: "80%", label: "Front-end performance improvement during React migration." },
  {
    value: "60%",
    label: "Fewer post-deployment bugs through testing and quality practices.",
  },
  { value: "30%", label: "Less UI code duplication from reusable components." },
];

export default function RecruiterPage() {
  const skills = profile.skills
    .filter((group) =>
      ["Languages", "Backend", "Frontend", "Cloud & DevOps"].includes(group.category),
    )
    .flatMap((group) => group.items);

  return (
    <div className="page-shell">
      <header className="page-heading">
        <p className="eyebrow">Recruiter mode · 30-second overview</p>
        <h1>{profile.name}</h1>
        <p className="hero-positioning">{profile.positioningLine}</p>
      </header>

      <Card className="recruiter-sheet">
        <div>
          <h2>{profile.headline}</h2>
          <p className="muted">{profile.summary}</p>
          <p>
            <strong>{profile.recruiter.yearsExperience} years</strong> of professional
            experience
          </p>
          <div className="chip-list">
            {profile.recruiter.targetRoles.map((role) => (
              <Badge key={role}>{role}</Badge>
            ))}
          </div>
          <p className="muted section">
            <MapPin aria-hidden="true" size={16} /> {profile.location}
          </p>
          {isFilled(profile.recruiter.availability) && (
            <p className="open-badge">
              Open to roles · {profile.recruiter.availability}
            </p>
          )}
          {isFilled(profile.recruiter.workAuthorization) && (
            <p className="muted">
              Work authorization: {profile.recruiter.workAuthorization}
            </p>
          )}
        </div>
        <div className="inline-actions">
          {isFilled(profile.recruiter.resumeUrl) && (
            <TrackedLink
              className="button button-primary"
              download
              eventName="resume_downloaded"
              href={profile.recruiter.resumeUrl}
            >
              <ArrowDownToLine aria-hidden="true" size={16} /> Download résumé
            </TrackedLink>
          )}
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
      </Card>

      <section aria-labelledby="highlights-heading" className="section">
        <div className="section-heading">
          <h2 id="highlights-heading">Selected outcomes</h2>
        </div>
        <div className="recruiter-highlights">
          {highlights.map((highlight) => (
            <Card className="highlight-card" key={highlight.value}>
              <strong>{highlight.value}</strong>
              <p className="muted">{highlight.label}</p>
            </Card>
          ))}
        </div>
      </section>

      <section aria-labelledby="stack-heading" className="section">
        <div className="section-heading">
          <h2 id="stack-heading">Core stack</h2>
        </div>
        <div className="chip-list">
          {skills.map((skill) => (
            <Badge key={skill}>{skill}</Badge>
          ))}
        </div>
      </section>

      <section aria-labelledby="domains-heading" className="section">
        <div className="section-heading">
          <h2 id="domains-heading">Domains</h2>
        </div>
        <div className="chip-list">
          {["Banking", "Retail", "Financial services"].map((domain) => (
            <Badge key={domain}>{domain}</Badge>
          ))}
        </div>
      </section>

      <section aria-labelledby="education-heading" className="section">
        <div className="section-heading">
          <h2 id="education-heading">Education</h2>
        </div>
        <div className="project-grid">
          {profile.education.map((item) => (
            <Card className="bento-card" key={item.institution}>
              <h3>{item.institution}</h3>
              <p>{item.degree}</p>
              {item.specialization && <p className="muted">{item.specialization}</p>}
              <p className="faint">
                {item.startDate} – {item.endDate}
              </p>
            </Card>
          ))}
        </div>
      </section>

      <p className="section">
        <Link className="text-link" href="/contact">
          Contact Madhu <Mail aria-hidden="true" size={15} />
        </Link>
      </p>
    </div>
  );
}
