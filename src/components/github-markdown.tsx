import ReactMarkdown from "react-markdown";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import { MermaidDiagram } from "@/components/mermaid-diagram";
import type { GitHubRepository } from "@/lib/github";

function rawBaseUrl(repository: GitHubRepository, filePath: string) {
  const directory = filePath.includes("/")
    ? filePath.slice(0, filePath.lastIndexOf("/") + 1)
    : "";
  const encodedBranch = encodeURIComponent(repository.default_branch);
  return `https://raw.githubusercontent.com/${repository.full_name}/${encodedBranch}/${directory}`;
}

function createUrlTransform(baseUrl: string) {
  return (value: string) => {
    if (/^(?:https?:|mailto:|tel:|#|data:image\/)/i.test(value)) return value;
    if (value.startsWith("//")) return `https:${value}`;
    try {
      return new URL(value, baseUrl).toString();
    } catch {
      return "";
    }
  };
}

export function GitHubMarkdown({
  source,
  repository,
  filePath = "README.md",
}: {
  source: string;
  repository: GitHubRepository;
  filePath?: string;
}) {
  return (
    <div className="content-prose">
      <ReactMarkdown
        components={{
          code({ children, className, ...props }) {
            if (className?.includes("language-mermaid")) {
              return <MermaidDiagram chart={String(children).replace(/\n$/, "")} />;
            }
            return (
              <code className={className} {...props}>
                {children}
              </code>
            );
          },
        }}
        rehypePlugins={[rehypeSanitize]}
        remarkPlugins={[remarkGfm]}
        urlTransform={createUrlTransform(rawBaseUrl(repository, filePath))}
      >
        {source}
      </ReactMarkdown>
    </div>
  );
}
