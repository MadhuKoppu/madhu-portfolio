import ReactMarkdown from "react-markdown";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import { MermaidDiagram } from "@/components/mermaid-diagram";

export function SafeMarkdown({ source }: { source: string }) {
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
      >
        {source}
      </ReactMarkdown>
    </div>
  );
}
