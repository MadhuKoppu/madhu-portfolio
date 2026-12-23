import ReactMarkdown from "react-markdown";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import { createMarkdownComponents } from "@/components/markdown-components";
import type { GitHubRepository } from "@/lib/github";

/** Resolve repository-relative links to GitHub pages and images to raw files. */
function createUrlTransform(repository: GitHubRepository, filePath: string) {
  const directory = filePath.slice(0, filePath.lastIndexOf("/") + 1);
  const location = `${repository.full_name}/`;
  const branch = `${encodeURIComponent(repository.default_branch)}/${directory}`;
  const rawBase = `https://raw.githubusercontent.com/${location}${branch}`;
  const pageBase = `https://github.com/${location}blob/${branch}`;

  return (value: string, key: string) => {
    if (/^(?:https?:|mailto:|tel:|data:image\/)/i.test(value)) return value;
    if (value.startsWith("//")) return `https:${value}`;
    if (value.startsWith("#")) {
      return `https://github.com/${location}blob/${encodeURIComponent(repository.default_branch)}/${filePath}${value}`;
    }
    try {
      return new URL(value, key === "src" ? rawBase : pageBase).toString();
    } catch {
      return "";
    }
  };
}

export function GitHubMarkdown({
  source,
  repository,
  filePath = "README.md",
  headingShift = 2,
}: {
  source: string;
  repository: GitHubRepository;
  filePath?: string;
  headingShift?: number;
}) {
  return (
    <div className="content-prose">
      <ReactMarkdown
        components={createMarkdownComponents(headingShift)}
        rehypePlugins={[rehypeSanitize]}
        remarkPlugins={[remarkGfm]}
        urlTransform={createUrlTransform(repository, filePath)}
      >
        {source}
      </ReactMarkdown>
    </div>
  );
}
