import { isValidElement, type ComponentProps, type ReactNode } from "react";
import { MermaidDiagram } from "@/components/mermaid-diagram";

/** react-markdown also passes the syntax-tree node, which is not a DOM attribute. */
function domProps<Props extends { node?: unknown }>(props: Props): Omit<Props, "node"> {
  const rest = { ...props };
  delete rest.node;
  return rest;
}

type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
type WithNode<Tag extends keyof React.JSX.IntrinsicElements> = ComponentProps<Tag> & {
  node?: unknown;
};

function heading(level: HeadingLevel, shift: number) {
  const Tag = `h${Math.min(6, level + shift)}` as `h${HeadingLevel}`;
  return function MarkdownHeading({ children, ...props }: WithNode<"h2">) {
    return (
      <Tag {...domProps(props)} className={`prose-h${level}`}>
        {children}
      </Tag>
    );
  };
}

function mermaidSource(children: ReactNode) {
  if (!isValidElement<{ className?: string; children?: ReactNode }>(children)) {
    return null;
  }
  return children.props.className?.includes("language-mermaid")
    ? String(children.props.children).replace(/\n$/, "")
    : null;
}

/**
 * Shared Markdown rendering. `headingShift` moves a document's headings below the
 * page heading that introduces it, so each page keeps a single h1; the visual size
 * still follows the original level through the `prose-h*` classes.
 */
export function createMarkdownComponents(headingShift = 0) {
  return {
    h1: heading(1, headingShift),
    h2: heading(2, headingShift),
    h3: heading(3, headingShift),
    h4: heading(4, headingShift),
    h5: heading(5, headingShift),
    h6: heading(6, headingShift),
    pre({ children, ...props }: WithNode<"pre">) {
      const chart = mermaidSource(children);
      if (chart !== null) return <MermaidDiagram chart={chart} />;
      // Focusable so keyboard users can scroll long lines.
      return (
        <pre {...domProps(props)} tabIndex={0}>
          {children}
        </pre>
      );
    },
    table({ children, ...props }: WithNode<"table">) {
      return (
        <div className="table-scroll" tabIndex={0}>
          <table {...domProps(props)}>{children}</table>
        </div>
      );
    },
    th({ children, ...props }: WithNode<"th">) {
      return children ? <th {...domProps(props)}>{children}</th> : <td />;
    },
    input(props: WithNode<"input">) {
      return (
        <input {...domProps(props)} aria-label={props.checked ? "Done" : "Not done"} />
      );
    },
  };
}
