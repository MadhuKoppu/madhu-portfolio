import Link from "next/link";
import { ArrowDownToLine, ArrowUpRight, CalendarDays, MapPin } from "lucide-react";
import { RecruiterExitButton } from "@/components/recruiter-toggle";
import { TrackedLink } from "@/components/tracked-link";
import { isFilled } from "@/lib/content";
import { profile } from "@/lib/profile";
import { aiSkills, coreStack, domains } from "@/lib/profile-derived";

/** Rendered on every page; visible only while recruiter mode is on (see CSS). */
export function RecruiterBanner() {
  const { recruiter } = profile;
  return (
    <aside aria-label="Recruiter summary" className="recruiter-banner glass-card">
      <div className="recruiter-banner-head">
        <div>
          <p className="eyebrow">Recruiter mode · 30-second summary</p>
          <h2>
            {profile.name} — {profile.headline}
          </h2>
          <p className="muted">{profile.summary}</p>
        </div>
        <RecruiterExitButton />
      </div>
      <dl className="recruiter-facts">
        <div>
          <dt>Experience</dt>
          <dd>{recruiter.yearsExperience} years</dd>
        </div>
        {domains.length > 0 && (
          <div>
            <dt>Domains</dt>
            <dd>{domains.join(" · ")}</dd>
          </div>
        )}
        {recruiter.targetRoles.length > 0 && (
          <div>
            <dt>Target roles</dt>
            <dd>{recruiter.targetRoles.join(" · ")}</dd>
          </div>
        )}
        {profile.education[0] && (
          <div>
            <dt>Education</dt>
            <dd>
              {profile.education
                .map((item) =>
                  item.specialization
                    ? `${item.degree}, ${item.specialization}`
                    : item.degree,
                )
                .join(" · ")}
            </dd>
          </div>
        )}
        {isFilled(profile.location) && (
          <div>
            <dt>Location</dt>
            <dd>
              <MapPin aria-hidden="true" size={14} /> {profile.location}
            </dd>
          </div>
        )}
        {isFilled(recruiter.availability) && (
          <div>
            <dt>Availability</dt>
            <dd>{recruiter.availability}</dd>
          </div>
        )}
        {isFilled(recruiter.workAuthorization) && (
          <div>
            <dt>Work authorization</dt>
            <dd>{recruiter.workAuthorization}</dd>
          </div>
        )}
      </dl>
      {profile.highlights.length > 0 && (
        <ul className="recruiter-banner-highlights">
          {profile.highlights.slice(0, 3).map((highlight) => (
            <li key={highlight.label}>
              <strong>
                {highlight.prefix}
                {highlight.value}
                {highlight.suffix}
              </strong>{" "}
              {highlight.label}
            </li>
          ))}
        </ul>
      )}
      {aiSkills.length > 0 && (
        <ul aria-label="AI skills" className="chip-list chip-list-ai">
          {aiSkills.map((skill) => (
            <li className="badge badge-ai" key={skill}>
              {skill}
            </li>
          ))}
        </ul>
      )}
      <ul aria-label="Core stack" className="chip-list">
        {coreStack.map((technology) => (
          <li className="badge" key={technology}>
            {technology}
          </li>
        ))}
      </ul>
      <div className="inline-actions">
        {isFilled(recruiter.resumeUrl) && (
          <TrackedLink
            className="button button-primary button-small"
            download
            eventName="resume_downloaded"
            href={recruiter.resumeUrl}
          >
            <ArrowDownToLine aria-hidden="true" size={15} /> Download résumé
          </TrackedLink>
        )}
        {isFilled(profile.links.booking) && (
          <TrackedLink
            className="button button-outline button-small"
            eventName="booking_clicked"
            href={profile.links.booking}
            rel="noopener noreferrer"
            target="_blank"
          >
            <CalendarDays aria-hidden="true" size={15} /> Book a 15-min chat
          </TrackedLink>
        )}
        <Link className="button button-ghost button-small" href="/recruiter">
          Full recruiter page <ArrowUpRight aria-hidden="true" size={15} />
        </Link>
      </div>
    </aside>
  );
}
