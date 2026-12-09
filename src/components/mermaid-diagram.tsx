"use client";

import { useEffect, useId, useRef, useState } from "react";

export function MermaidDiagram({ chart }: { chart: string }) {
  const generatedId = useId().replace(/[^a-zA-Z0-9]/g, "");
  const container = useRef<HTMLDivElement>(null);
  const [svg, setSvg] = useState("");
  const [error, setError] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    let active = true;
    const element = container.current;
    if (!element) return;

    async function renderDiagram() {
      try {
        const { default: mermaid } = await import("mermaid");
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "strict",
          suppressErrorRendering: true,
          theme: document.documentElement.classList.contains("light")
            ? "default"
            : "dark",
        });
        const result = await mermaid.render(`diagram-${generatedId}`, chart);
        if (active) setSvg(result.svg);
      } catch {
        if (active) setError(true);
      }
    }

    void renderDiagram();
    return () => {
      active = false;
    };
  }, [chart, generatedId, open]);

  return (
    <details
      className="mermaid-details"
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary>Show Mermaid diagram</summary>
      {error ? (
        <pre className="diagram-fallback">
          <code>{chart}</code>
        </pre>
      ) : (
        <div
          aria-label="Mermaid diagram"
          aria-busy={!svg}
          className="mermaid-frame"
          dangerouslySetInnerHTML={{ __html: svg }}
          ref={container}
          role="img"
        />
      )}
    </details>
  );
}
