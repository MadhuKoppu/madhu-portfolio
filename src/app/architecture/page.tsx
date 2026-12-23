import type { Metadata } from "next";
import { SafeMarkdown } from "@/components/safe-markdown";
import { pageMetadata } from "@/lib/metadata";
import { getArchitectureDecisions, getArchitectureDocument } from "@/lib/local-docs";

export const metadata: Metadata = pageMetadata({
  title: "Architecture",
  description:
    "Architecture, request flows, and recorded decisions for this portfolio.",
  path: "/architecture",
});

export default async function ArchitecturePage() {
  const [architecture, decisions] = await Promise.all([
    getArchitectureDocument(),
    getArchitectureDecisions(),
  ]);
  return (
    <div className="page-shell">
      <header className="page-heading">
        <p className="eyebrow">System design</p>
        <h1>A portfolio with a clear architecture.</h1>
      </header>
      <SafeMarkdown source={architecture} />
      <section aria-labelledby="decisions-heading" className="section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Architecture decision records</p>
            <h2 id="decisions-heading">Why it works this way.</h2>
          </div>
        </div>
        <div className="timeline">
          {decisions.map((decision) => (
            <article className="timeline-item glass-card" key={decision.name}>
              <SafeMarkdown headingShift={2} source={decision.content} />
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
