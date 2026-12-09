import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const reportDirectory = path.resolve(".lighthouseci");
const outputPath = path.resolve("public/lighthouse.json");
const categories = {
  performance: "performance",
  accessibility: "accessibility",
  bestPractices: "best-practices",
  seo: "seo",
};

const entries = await readdir(reportDirectory);
const reports = [];
for (const entry of entries.filter((file) => file.endsWith(".json"))) {
  const contents = JSON.parse(
    await readFile(path.join(reportDirectory, entry), "utf8"),
  );
  const result = contents.lighthouseResult ?? contents;
  if (!result.categories) continue;
  reports.push(result.categories);
}
if (reports.length === 0) {
  throw new Error("No Lighthouse result files were found in .lighthouseci.");
}

const scores = Object.fromEntries(
  Object.entries(categories).map(([key, lighthouseKey]) => {
    const values = reports
      .map((report) => report[lighthouseKey]?.score)
      .filter((score) => typeof score === "number");
    if (values.length !== reports.length) {
      throw new Error(
        `Lighthouse score ${lighthouseKey} is missing from one or more reports.`,
      );
    }
    return [
      key,
      Math.round((values.reduce((sum, score) => sum + score, 0) / values.length) * 100),
    ];
  }),
);
await writeFile(
  outputPath,
  `${JSON.stringify({ generatedAt: new Date().toISOString(), ...scores }, null, 2)}\n`,
);
