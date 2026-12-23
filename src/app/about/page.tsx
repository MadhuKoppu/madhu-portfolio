import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { EducationCards } from "@/components/education-cards";
import { ExperienceTimeline } from "@/components/experience-timeline";
import { HighlightsStrip } from "@/components/highlights-strip";
import { Card } from "@/components/ui/card";
import { pageMetadata } from "@/lib/metadata";
import { profile } from "@/lib/profile";

export const metadata: Metadata = pageMetadata({
  title: "About",
  description: `Experience, skills, and education for ${profile.name}.`,
  path: "/about",
});

export default function AboutPage() {
  return (
    <div className="page-shell">
      <header className="page-heading">
        <p className="eyebrow">About / Experience / Skills</p>
        <h1>
          Built across the <span className="gradient-text">stack</span>.
        </h1>
        <p className="hero-positioning">{profile.summary}</p>
      </header>

      <HighlightsStrip />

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
        <ExperienceTimeline items={profile.experience} />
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
            <Card className="bento-card reveal" key={group.category}>
              <h3>{group.category}</h3>
              <ul aria-label={`${group.category} skills`} className="chip-list">
                {group.items.map((skill) => (
                  <li
                    className={
                      /(AI|LLM)/.test(group.category) ? "badge badge-ai" : "badge"
                    }
                    key={skill}
                  >
                    {skill}
                  </li>
                ))}
              </ul>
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
        <EducationCards />
      </section>
    </div>
  );
}
