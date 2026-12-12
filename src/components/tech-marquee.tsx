"use client";

import { useState } from "react";
import { Pause, Play } from "lucide-react";
import { profile } from "@/lib/profile";

const technologies = [...new Set(profile.skills.flatMap((group) => group.items))];
const half = Math.ceil(technologies.length / 2);
const rows = [technologies.slice(0, half), technologies.slice(half)];

export function TechMarquee() {
  const [paused, setPaused] = useState(false);

  return (
    <div className="marquee" data-paused={paused}>
      <ul className="sr-only">
        {technologies.map((technology) => (
          <li key={technology}>{technology}</li>
        ))}
      </ul>
      <div aria-hidden="true">
        {rows.map((row, rowIndex) => (
          <div className="marquee-window" key={rowIndex}>
            <div className="marquee-track" data-reverse={rowIndex === 1}>
              {[...row, ...row].map((technology, index) => (
                <span
                  className={
                    index >= row.length ? "marquee-item marquee-dup" : "marquee-item"
                  }
                  key={`${technology}-${index}`}
                >
                  {technology}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
      <button
        aria-label={paused ? "Play technology marquee" : "Pause technology marquee"}
        aria-pressed={paused}
        className="marquee-toggle"
        onClick={() => setPaused((value) => !value)}
        type="button"
      >
        {paused ? (
          <Play aria-hidden="true" size={14} />
        ) : (
          <Pause aria-hidden="true" size={14} />
        )}
      </button>
    </div>
  );
}
