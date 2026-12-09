import { profile } from "@/lib/profile";
import { aiSkills, coreStack } from "@/lib/profile-derived";

/** Decorative hero visual: rotating conic ring, initials and orbiting stack chips. */
export function HeroOrb() {
  const initials = profile.name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const shortAi = aiSkills.filter((skill) => skill.length <= 14).slice(0, 2);
  const chips = [...coreStack.slice(0, 6 - shortAi.length), ...shortAi];

  return (
    <div aria-hidden="true" className="hero-aside">
      <div className="orb">
        <div className="orb-ring" />
        <div className="orb-core">
          <span className="orb-initials">{initials}</span>
          <span className="orb-caption">{profile.headline}</span>
        </div>
        {chips.map((chip, index) => (
          <span
            className="orb-chip"
            key={chip}
            style={{ "--i": index, "--n": chips.length } as React.CSSProperties}
          >
            {chip}
          </span>
        ))}
      </div>
    </div>
  );
}
