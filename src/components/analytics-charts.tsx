import type { CountRow } from "@/lib/analytics-store";

const numberFormat = new Intl.NumberFormat("en");

function formatDay(day: string, style: "short" | "long" = "short") {
  return new Date(`${day}T00:00:00Z`).toLocaleDateString("en", {
    month: "short",
    day: "numeric",
    ...(style === "long" ? { weekday: "short" } : {}),
    timeZone: "UTC",
  });
}

function niceMax(value: number) {
  if (value <= 4) return 4;
  const magnitude = 10 ** Math.floor(Math.log10(value));
  const step = [1, 2, 2.5, 5, 10].find(
    (candidate) => candidate * magnitude >= value / 4,
  )!;
  return Math.ceil(value / (step * magnitude)) * step * magnitude;
}

/** Single-series daily column chart. Each column is focusable and shows a tooltip. */
export function DailyChart({
  days,
}: {
  days: { day: string; views: number; visitors: number }[];
}) {
  const max = niceMax(Math.max(...days.map((item) => item.views), 0));
  const ticks = [max, max / 2, 0];
  const labelEvery = Math.ceil(days.length / 7);

  return (
    <figure className="viz-daily" aria-label="Page views per day">
      <div className="viz-plot">
        <div aria-hidden="true" className="viz-grid">
          {ticks.map((tick) => (
            <span key={tick}>{numberFormat.format(tick)}</span>
          ))}
        </div>
        <ol
          className="viz-columns"
          style={{ "--cols": days.length } as React.CSSProperties}
        >
          {days.map((item, index) => (
            <li
              aria-label={`${formatDay(item.day, "long")}: ${item.views} views, ${item.visitors} visitors`}
              className="viz-col"
              key={item.day}
              tabIndex={0}
            >
              <span
                className="viz-bar"
                style={{ height: `${(item.views / max) * 100}%` }}
              />
              <span className="viz-tip" role="tooltip">
                <strong>{formatDay(item.day, "long")}</strong>
                <span>
                  {numberFormat.format(item.views)} views ·{" "}
                  {numberFormat.format(item.visitors)} visitors
                </span>
              </span>
              {index % labelEvery === 0 && (
                <span aria-hidden="true" className="viz-x">
                  {formatDay(item.day)}
                </span>
              )}
            </li>
          ))}
        </ol>
      </div>
      <details className="viz-table">
        <summary>Show data table</summary>
        <table>
          <thead>
            <tr>
              <th scope="col">Day (UTC)</th>
              <th scope="col">Views</th>
              <th scope="col">Visitors</th>
            </tr>
          </thead>
          <tbody>
            {[...days].reverse().map((item) => (
              <tr key={item.day}>
                <td>{formatDay(item.day, "long")}</td>
                <td>{numberFormat.format(item.views)}</td>
                <td>{numberFormat.format(item.visitors)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}

/** Ranked horizontal bar list: label left, value right, magnitude bar behind. */
export function BarList({
  rows,
  empty,
  limit = 8,
  format = (label) => label,
}: {
  rows: CountRow[];
  empty: string;
  limit?: number;
  format?: (label: string) => string;
}) {
  if (rows.length === 0) return <p className="empty-state">{empty}</p>;
  const visible = rows.slice(0, limit);
  const max = visible[0]?.count || 1;
  const total = rows.reduce((sum, row) => sum + row.count, 0);
  return (
    <ul className="bar-list">
      {visible.map((row) => (
        <li key={row.label} title={`${row.count} of ${total}`}>
          <span
            aria-hidden="true"
            className="bar-list-fill"
            style={{ width: `${Math.max(2, (row.count / max) * 100)}%` }}
          />
          <span className="bar-list-label">{format(row.label)}</span>
          <span className="bar-list-value">
            {numberFormat.format(row.count)}
            <span className="faint"> · {Math.round((row.count / total) * 100)}%</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

export function StatTile({
  label,
  value,
  previous,
}: {
  label: string;
  value: number | string;
  previous?: number;
}) {
  const numeric = typeof value === "number" ? value : null;
  let delta: React.ReactNode = null;
  if (numeric !== null && previous !== undefined) {
    if (previous === 0) {
      delta = numeric > 0 ? <span className="stat-delta">new</span> : null;
    } else {
      const change = Math.round(((numeric - previous) / previous) * 100);
      delta = (
        <span className={`stat-delta ${change < 0 ? "stat-delta-down" : ""}`}>
          {change >= 0 ? "▲" : "▼"} {Math.abs(change)}%
          <span className="sr-only"> versus previous period</span>
        </span>
      );
    }
  }
  return (
    <div className="stat-tile">
      <span className="stat-label">{label}</span>
      <span className="stat-value">
        {numeric !== null ? numberFormat.format(numeric) : value}
      </span>
      {delta}
    </div>
  );
}
