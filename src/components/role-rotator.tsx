"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";

const roles = ["Java Full-Stack Engineer", "AI Engineer"];

export function RoleRotator() {
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (reduceMotion) return;
    const timer = window.setInterval(
      () => setIndex((current) => (current + 1) % roles.length),
      2600,
    );
    return () => window.clearInterval(timer);
  }, [reduceMotion]);

  return (
    <p aria-live="polite" className="hero-role">
      {roles[index]}
      {!reduceMotion && <span aria-hidden="true" className="role-caret" />}
    </p>
  );
}
