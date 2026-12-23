import ReactMarkdown from "react-markdown";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import { createMarkdownComponents } from "@/components/markdown-components";

export function SafeMarkdown({
  source,
  headingShift = 1,
}: {
  source: string;
  headingShift?: number;
}) {
  return (
    <div className="content-prose">
      <ReactMarkdown
        components={createMarkdownComponents(headingShift)}
        rehypePlugins={[rehypeSanitize]}
        remarkPlugins={[remarkGfm]}
      >
        {source}
      </ReactMarkdown>
    </div>
  );
}
