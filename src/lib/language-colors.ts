const languageColors: Record<string, string> = {
  Java: "#b07219",
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  Python: "#3572a5",
  HTML: "#e34c26",
  CSS: "#663399",
  Go: "#00add8",
  HCL: "#844fba",
  Shell: "#89e051",
  PowerShell: "#5391fe",
  Dockerfile: "#384d54",
};

export function languageColor(language: string) {
  return languageColors[language] ?? "var(--accent)";
}
