import type { Metadata } from "next";
import Link from "next/link";
import { BarList, DailyChart, StatTile } from "@/components/analytics-charts";
import { RelativeTime } from "@/components/relative-time";
import { readAnalytics, type ActivityItem } from "@/lib/analytics-store";
import { readQuestionInsights } from "@/lib/chat/insights";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Analytics",
  robots: { index: false, follow: false, nocache: true },
};

const ranges = [7, 30, 90] as const;

const eventLabels: Record<string, string> = {
  project_opened: "Opened a project",
  case_study_read: "Read a case study",
  resume_downloaded: "Downloaded résumé",
  booking_clicked: "Clicked booking link",
  contact_sent: "Sent contact form",
  recruiter_mode_toggled: "Toggled recruiter mode",
  chat_opened: "Opened MedhAI widget",
  chat_question: "Asked MedhAI",
  palette_opened: "Opened command palette",
  outbound_click: "Clicked external link",
};

const regionNames = new Intl.DisplayNames(["en"], { type: "region" });
function countryName(code: string) {
  try {
    return regionNames.of(code) ?? code;
  } catch {
    return code;
  }
}

function describeActivity(item: ActivityItem) {
  if (item.type === "pageview") return `Viewed ${item.path}`;
  const label = eventLabels[item.name ?? ""] ?? item.name ?? "Event";
  return item.label ? `${label} — ${item.label}` : `${label} on ${item.path}`;
}

type AnalyticsPageProps = { searchParams: Promise<{ range?: string }> };

export default async function AdminAnalyticsPage({ searchParams }: AnalyticsPageProps) {
  const { range: rawRange } = await searchParams;
  const range = ranges.find((value) => String(value) === rawRange) ?? 30;
  const [summary, questions] = await Promise.all([
    readAnalytics(range),
    readQuestionInsights().catch(() => null),
  ]);

  if (!summary) {
    return (
      <section>
        <h1>Analytics</h1>
        <p className="empty-state">
          Analytics needs Upstash Redis. Add <code>UPSTASH_REDIS_REST_URL</code> and{" "}
          <code>UPSTASH_REDIS_REST_TOKEN</code> to the environment (Vercel → Project →
          Settings → Environment Variables), redeploy, and visits will start appearing
          here.
        </p>
      </section>
    );
  }

  const pagesPerVisitor =
    summary.totals.visitors > 0
      ? (summary.totals.views / summary.totals.visitors).toFixed(1)
      : "—";

  return (
    <section className="analytics">
      <div className="analytics-head">
        <div>
          <h1>Analytics</h1>
          <p className="muted">
            Cookieless and anonymous: no IPs or identifiers are stored. Days are UTC.
          </p>
        </div>
        <nav aria-label="Date range" className="segmented">
          {ranges.map((value) => (
            <Link
              aria-current={value === range ? "page" : undefined}
              href={`/admin/analytics?range=${value}`}
              key={value}
            >
              {value}d
            </Link>
          ))}
        </nav>
      </div>

      <div className="stat-row">
        <StatTile
          label="Page views"
          previous={summary.previous.views}
          value={summary.totals.views}
        />
        <StatTile
          label="Unique visitors"
          previous={summary.previous.visitors}
          value={summary.totals.visitors}
        />
        <StatTile label="Pages per visitor" value={pagesPerVisitor} />
        <StatTile label="Interactions" value={summary.totals.events} />
      </div>

      <div className="panel analytics-panel">
        <h2>Page views per day</h2>
        <DailyChart days={summary.days} />
      </div>

      <div className="analytics-grid">
        <div className="panel analytics-panel">
          <h2>Top pages</h2>
          <BarList empty="No page views yet." rows={summary.pages} />
        </div>
        <div className="panel analytics-panel">
          <h2>Where visitors came from</h2>
          <BarList
            empty="No referrers yet."
            format={(label) => (label === "direct" ? "Direct / unknown" : label)}
            rows={summary.sources}
          />
        </div>
        <div className="panel analytics-panel">
          <h2>What people did</h2>
          <BarList
            empty="No interactions yet."
            format={(label) => eventLabels[label] ?? label}
            rows={summary.events}
          />
        </div>
        <div className="panel analytics-panel">
          <h2>Countries</h2>
          <BarList
            empty="Country data appears once deployed on Vercel."
            format={countryName}
            rows={summary.countries}
          />
        </div>
        <div className="panel analytics-panel">
          <h2>Devices</h2>
          <BarList
            empty="No device data yet."
            format={(label) => label[0].toUpperCase() + label.slice(1)}
            rows={summary.devices}
          />
        </div>
        <div className="panel analytics-panel">
          <h2>Top MedhAI questions</h2>
          {questions && questions.questions.length > 0 ? (
            <BarList
              empty=""
              limit={6}
              rows={questions.questions.map((item) => ({
                label: item.question,
                count: item.count,
              }))}
            />
          ) : (
            <p className="empty-state">No questions yet.</p>
          )}
          <Link className="text-link" href="/admin/insights">
            All MedhAI insights →
          </Link>
        </div>
      </div>

      <div className="panel analytics-panel">
        <h2>Live activity</h2>
        <p className="muted">The latest 100 actions across the site, newest first.</p>
        {summary.activity.length > 0 ? (
          <ol className="activity-feed">
            {summary.activity.map((item, index) => (
              <li data-type={item.type} key={`${item.at}-${index}`}>
                <span aria-hidden="true" className="activity-dot" />
                <span className="activity-what">{describeActivity(item)}</span>
                <span className="activity-meta">
                  {[
                    item.country ? countryName(item.country) : null,
                    item.device,
                    item.source ? `via ${item.source}` : null,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
                <span className="activity-time">
                  <RelativeTime dateTime={item.at} />
                </span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="empty-state">
            Nothing yet. Visit the public site in another tab and refresh this page.
          </p>
        )}
      </div>
    </section>
  );
}
