import fs from "node:fs/promises";
import path from "node:path";

export async function getArchitectureDocument(): Promise<string> {
  return fs.readFile(path.join(process.cwd(), "docs", "architecture.md"), "utf8");
}

export async function getArchitectureDecisions() {
  const directory = path.join(process.cwd(), "docs", "adr");
  const files = (await fs.readdir(directory))
    .filter((file) => file.endsWith(".md"))
    .sort();
  return Promise.all(
    files.map(async (file) => ({
      name: file,
      content: await fs.readFile(path.join(directory, file), "utf8"),
    })),
  );
}
