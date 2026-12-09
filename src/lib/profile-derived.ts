import { profile } from "@/lib/profile";

/** Unique domains in the order they appear in experience. */
export const domains = [
  ...new Set(
    profile.experience
      .map((item) => item.domain)
      .filter((domain): domain is string => Boolean(domain)),
  ),
];

/** Most frequently used technologies across experience, for compact stack chips. */
export const coreStack = (() => {
  const counts = new Map<string, number>();
  for (const item of profile.experience) {
    for (const technology of item.stack) {
      counts.set(technology, (counts.get(technology) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .sort((left, right) => right[1] - left[1])
    .map(([technology]) => technology)
    .slice(0, 12);
})();
