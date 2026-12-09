import type { Metadata } from "next";
import { ArrowUpRight, GraduationCap } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { profile } from "@/lib/profile";

export const metadata: Metadata = {
  title: "About",
  description: `Experience, skills, and education for ${profile.name}.`,
};

export default function AboutPage() {
  return (
    <div className="page-shell">
      <header className="page-heading">
        <p className="eyebrow">About / Experience / Skills</p>
        <h1>Built across the stack.</h1>
        <p className="hero-positioning">{profile.summary}</p>
      </header>

      <section aria-labelledby="experience-heading" className="section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Career path</p>
            <h2 id="experience-heading">Experience</h2>
          </div>
          <Link className="text-link" href="/recruiter">
            Recruiter snapshot <ArrowUpRight aria-hidden="true" size={16} />
          </Link>
        </div>
        <div className="timeline">
          {profile.experience.map((item) => (
            <Card className="timeline-item" key={`${item.company}-${item.startDate}`}>
              <div className="timeline-topline">
                <div>
                  <h3>
                    {item.client ? `${item.client} · ${item.company}` : item.company}
                  </h3>
                  <p>{item.role}</p>
                </div>
                <span className="timeline-dates">
                  {item.startDate} – {item.endDate}
                </span>
              </div>
              <p className="muted">{item.location}</p>
              <details>
                <summary>Show details</summary>
                <ul className="summary-list">
                  {item.highlights.map((highlight) => (
                    <li key={highlight}>{highlight}</li>
                  ))}
                </ul>
              </details>
            </Card>
          ))}
        </div>
      </section>

      <section aria-labelledby="skills-heading" className="section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Toolkit</p>
            <h2 id="skills-heading">Skills by category</h2>
          </div>
        </div>
        <div className="bento-grid">
          {profile.skills.map((group) => (
            <Card className="bento-card" key={group.category}>
              <h3>{group.category}</h3>
              <div className="chip-list">
                {group.items.map((skill) => (
                  <Badge key={skill}>{skill}</Badge>
                ))}
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section aria-labelledby="education-heading" className="section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Education</p>
            <h2 id="education-heading">Learning along the way.</h2>
          </div>
        </div>
        <div className="project-grid">
          {profile.education.map((item) => (
            <Card className="bento-card" key={item.institution}>
              <GraduationCap aria-hidden="true" className="accent-text" size={22} />
              <h3>{item.institution}</h3>
              <p>{item.degree}</p>
              {item.specialization && <p className="muted">{item.specialization}</p>}
              <p className="faint">
                {item.startDate} – {item.endDate} · {item.location}
              </p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
