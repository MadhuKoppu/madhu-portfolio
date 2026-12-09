import { profile } from "@/lib/profile";

export function TechMarquee() {
  const technologies = profile.skills.flatMap((group) => group.items);
  const items = [...technologies, ...technologies];

  return (
    <div aria-label="Technologies Madhu works with" className="marquee-window">
      <div className="marquee-track">
        {items.map((technology, index) => (
          <span
            aria-hidden={index >= technologies.length}
            className="marquee-item"
            key={`${technology}-${index}`}
          >
            {technology}
          </span>
        ))}
      </div>
    </div>
  );
}
