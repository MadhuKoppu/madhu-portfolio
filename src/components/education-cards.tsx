import { GraduationCap, Sparkles } from "lucide-react";
import { profile } from "@/lib/profile";

export function EducationCards() {
  if (!profile.education.length) return null;
  return (
    <div className="education-grid">
      {profile.education.map((item) => {
        const inProgress = item.endDate.toLowerCase() === "present";
        const aiFocused = /artificial intelligence|\bai\b/i.test(
          `${item.degree} ${item.specialization ?? ""}`,
        );
        return (
          <article
            className="glass-card education-card reveal"
            data-featured={aiFocused}
            key={item.institution}
          >
            <div className="education-icon" aria-hidden="true">
              {aiFocused ? <Sparkles size={22} /> : <GraduationCap size={22} />}
            </div>
            {inProgress && <span className="badge badge-live">In progress</span>}
            <h3>{item.degree}</h3>
            {item.specialization && (
              <p className="education-focus">{item.specialization}</p>
            )}
            <p className="muted">{item.institution}</p>
            <p className="faint">
              {item.startDate} – {item.endDate}
              {item.location && ` · ${item.location}`}
            </p>
          </article>
        );
      })}
    </div>
  );
}
