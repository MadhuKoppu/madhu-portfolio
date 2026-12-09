"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import type { Profile } from "@/content/profile.schema";

export function ExperienceTimeline({ items }: { items: Profile["experience"] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const reduceMotion = useReducedMotion();

  return (
    <ol className="xp-timeline">
      {items.map((item, index) => {
        const isOpen = openIndex === index;
        const detailsId = `experience-details-${index}`;
        const title = item.client ?? item.company;
        return (
          <li
            className="xp-item reveal"
            data-open={isOpen}
            key={`${item.company}-${item.startDate}`}
          >
            <span aria-hidden="true" className="xp-node" />
            <div className="glass-card xp-card">
              <div className="xp-head">
                <div>
                  <p className="xp-meta">
                    <span>
                      {item.startDate} – {item.endDate}
                    </span>
                    {item.domain && <span className="xp-domain">{item.domain}</span>}
                  </p>
                  <h3>
                    {title}
                    {item.client && <span className="xp-via"> via {item.company}</span>}
                  </h3>
                  <p className="xp-role">
                    {item.role}
                    {item.location && ` · ${item.location}`}
                  </p>
                </div>
                <button
                  aria-controls={isOpen ? detailsId : undefined}
                  aria-expanded={isOpen}
                  className="xp-toggle"
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  type="button"
                >
                  {isOpen ? "Hide details" : "Show details"}
                  <span className="sr-only"> for {title}</span>
                  <ChevronDown aria-hidden="true" className="xp-chevron" size={16} />
                </button>
              </div>
              {item.stack.length > 0 && (
                <ul aria-label={`Stack at ${title}`} className="xp-stack">
                  {item.stack.map((technology) => (
                    <li className="badge" key={technology}>
                      {technology}
                    </li>
                  ))}
                </ul>
              )}
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    animate={{ height: "auto", opacity: 1 }}
                    className="xp-details"
                    exit={{ height: 0, opacity: 0 }}
                    id={detailsId}
                    initial={reduceMotion ? false : { height: 0, opacity: 0 }}
                    transition={{ duration: reduceMotion ? 0 : 0.32, ease: "easeOut" }}
                  >
                    <ul className="summary-list">
                      {item.highlights.map((highlight) => (
                        <li key={highlight}>{highlight}</li>
                      ))}
                    </ul>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
