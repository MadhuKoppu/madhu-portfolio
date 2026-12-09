"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Pause, Play } from "lucide-react";
import { useMounted } from "@/components/use-mounted";

export function RoleRotator({ roles }: { roles: string[] }) {
  const mounted = useMounted();
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const animated = mounted && !reduceMotion && roles.length > 1;

  useEffect(() => {
    if (!animated || paused) return;
    const timer = window.setInterval(
      () => setIndex((current) => (current + 1) % roles.length),
      2800,
    );
    return () => window.clearInterval(timer);
  }, [animated, paused, roles.length]);

  if (!roles.length) return null;

  return (
    <div className="hero-role">
      <span className="sr-only">{roles.join(", ")}</span>
      <span aria-hidden="true" className="role-prefix">
        ~/
      </span>
      <span aria-hidden="true" className="role-window">
        <AnimatePresence initial={false} mode="wait">
          <motion.span
            animate={{ y: 0, opacity: 1 }}
            className="role-text"
            exit={{ y: "-90%", opacity: 0 }}
            initial={{ y: "90%", opacity: 0 }}
            key={roles[index]}
            transition={{ duration: 0.38, ease: [0.2, 0.8, 0.2, 1] }}
          >
            {roles[index]}
          </motion.span>
        </AnimatePresence>
        <span className="role-caret" />
      </span>
      {animated && (
        <button
          aria-label={paused ? "Resume rotating roles" : "Pause rotating roles"}
          aria-pressed={paused}
          className="role-toggle"
          onClick={() => setPaused((value) => !value)}
          type="button"
        >
          {paused ? (
            <Play aria-hidden="true" size={12} />
          ) : (
            <Pause aria-hidden="true" size={12} />
          )}
        </button>
      )}
    </div>
  );
}
