import type { Metadata } from "next";
import { addFaqQuestionAction } from "@/app/admin/actions";
import { Card } from "@/components/ui/card";
import { readProjectViews, readQuestionInsights } from "@/lib/chat/insights";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Portfolio insights",
  robots: { index: false, follow: false, nocache: true },
};

export default async function AdminInsightsPage() {
  const [questionInsights, projectViews] = await Promise.all([
    readQuestionInsights(),
    readProjectViews(),
  ]);
  if (!questionInsights || !projectViews) {
    return (
      <section>
        <h1>Insights</h1>
        <p className="empty-state">
          Configure Upstash Redis to see private question and project insights.
        </p>
      </section>
    );
  }

  return (
    <section>
      <h1>Insights</h1>
      <p className="muted">
        Anonymous, bounded aggregates only. No IP addresses or user identifiers are
        stored.
      </p>
      <div className="stat-grid section">
        <Card className="bento-card">
          <span className="stat-value">{questionInsights.total}</span>
          <span className="stat-label">Questions in the 90-day window</span>
        </Card>
        <Card className="bento-card">
          <span className="stat-value">{questionInsights.unanswered.length}</span>
          <span className="stat-label">Unanswered recent questions</span>
        </Card>
        <Card className="bento-card">
          <span className="stat-value">{projectViews.length}</span>
          <span className="stat-label">Projects with views</span>
        </Card>
      </div>

      <section aria-labelledby="questions-heading" className="section">
        <h2 id="questions-heading">Top questions</h2>
        {questionInsights.questions.length ? (
          <div className="timeline">
            {questionInsights.questions.slice(0, 20).map((question) => (
              <Card className="timeline-item" key={question.question}>
                <h3>{question.question}</h3>
                <p className="muted">
                  {question.count} ask(s) · {question.answered} answered
                </p>
              </Card>
            ))}
          </div>
        ) : (
          <p className="empty-state">No MedhAI questions recorded yet.</p>
        )}
      </section>

      <section aria-labelledby="unanswered-heading" className="section">
        <h2 id="unanswered-heading">Unanswered questions</h2>
        {questionInsights.unanswered.length ? (
          <div className="timeline">
            {questionInsights.unanswered.map((item, index) => (
              <Card className="timeline-item" key={`${item.createdAt}-${index}`}>
                <p>{item.question}</p>
                <p className="faint">
                  Sources checked: {item.sources.join(", ") || "none matched"}
                </p>
                <form action={addFaqQuestionAction}>
                  <input name="question" type="hidden" value={item.question} />
                  <button className="button button-outline button-small" type="submit">
                    Add question to profile FAQ
                  </button>
                </form>
              </Card>
            ))}
          </div>
        ) : (
          <p className="empty-state">No unanswered questions recorded.</p>
        )}
      </section>

      <section aria-labelledby="projects-heading" className="section">
        <h2 id="projects-heading">Most viewed projects</h2>
        {projectViews.length ? (
          <div className="timeline">
            {projectViews.slice(0, 10).map((item) => (
              <Card className="timeline-item" key={item.project}>
                <div className="timeline-topline">
                  <h3>{item.project}</h3>
                  <span className="badge">{item.views} views</span>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <p className="empty-state">No project views recorded yet.</p>
        )}
      </section>
    </section>
  );
}
