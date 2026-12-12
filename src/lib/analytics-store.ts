import { createHash } from "node:crypto";
import { Redis } from "@upstash/redis";
import { z } from "zod";
import { env } from "@/lib/env";

/**
 * First-party, cookieless site analytics stored in Upstash Redis.
 *
 * Privacy model (see docs/adr/0006-first-party-analytics.md):
 * - No cookies, no localStorage, no IP addresses stored.
 * - Unique visitors are counted with a HyperLogLog of a one-way hash of
 *   (daily salt + IP + user agent). The salt changes every UTC day and is never
 *   stored, so a visitor cannot be followed across days or re-identified.
 * - Visitors who send Do Not Track or Global Privacy Control are not recorded.
 */

const PREFIX = "portfolio:a";
const RETENTION_SECONDS = 60 * 60 * 24 * 100;
const FEED_KEY = `${PREFIX}:feed`;
const FEED_LENGTH = 300;

export const trackedEventNames = [
  "project_opened",
  "case_study_read",
  "resume_downloaded",
  "booking_clicked",
  "contact_sent",
  "recruiter_mode_toggled",
  "chat_opened",
  "chat_question",
  "palette_opened",
  "outbound_click",
] as const;

export type TrackedEventName = (typeof trackedEventNames)[number];

const pathSchema = z
  .string()
  .max(200)
  .regex(/^\/[\w\-./~%@]*$/);

export const trackRequestSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("pageview"),
    path: pathSchema,
    referrer: z.string().max(500).optional(),
  }),
  z.object({
    type: z.literal("event"),
    path: pathSchema,
    name: z.enum(trackedEventNames),
    label: z.string().max(120).optional(),
  }),
]);

export type TrackRequest = z.infer<typeof trackRequestSchema>;

export type ActivityItem = {
  at: string;
  type: "pageview" | "event";
  path: string;
  name?: string;
  label?: string;
  country?: string;
  device: Device;
  source?: string;
};

type Device = "mobile" | "tablet" | "desktop";

const activitySchema = z.object({
  at: z.string(),
  type: z.enum(["pageview", "event"]),
  path: z.string(),
  name: z.string().optional(),
  label: z.string().optional(),
  country: z.string().optional(),
  device: z.enum(["mobile", "tablet", "desktop"]),
  source: z.string().optional(),
});

function createRedis() {
  if (!env.UPSTASH_REDIS_REST_URL || !env.UPSTASH_REDIS_REST_TOKEN) return null;
  return new Redis({
    url: env.UPSTASH_REDIS_REST_URL,
    token: env.UPSTASH_REDIS_REST_TOKEN,
  });
}

export function isAnalyticsConfigured() {
  return Boolean(env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN);
}

export function dayKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

const key = {
  views: (day: string) => `${PREFIX}:views:${day}`,
  pages: (day: string) => `${PREFIX}:pages:${day}`,
  visitors: (day: string) => `${PREFIX}:visitors:${day}`,
  sources: (day: string) => `${PREFIX}:sources:${day}`,
  countries: (day: string) => `${PREFIX}:countries:${day}`,
  devices: (day: string) => `${PREFIX}:devices:${day}`,
  events: (day: string) => `${PREFIX}:events:${day}`,
};

const BOT_PATTERN =
  /bot|crawl|spider|slurp|preview|headless|lighthouse|pagespeed|vercel-screenshot|facebookexternalhit|embedly|curl|wget|python-requests|axios|node-fetch/i;

export function isBot(userAgent: string) {
  return !userAgent || BOT_PATTERN.test(userAgent);
}

export function deviceFromUserAgent(userAgent: string): Device {
  if (/ipad|tablet|(android(?!.*mobile))/i.test(userAgent)) return "tablet";
  if (/mobi|iphone|ipod|android/i.test(userAgent)) return "mobile";
  return "desktop";
}

/** Reduces a referrer URL to a host, or null for same-site / unusable referrers. */
export function sourceFromReferrer(referrer: string | undefined, siteHost: string) {
  if (!referrer) return null;
  try {
    const host = new URL(referrer).hostname.replace(/^www\./, "").toLowerCase();
    if (!host || host === siteHost.replace(/^www\./, "").toLowerCase()) return null;
    return host.slice(0, 80);
  } catch {
    return null;
  }
}

/** Strips query strings and trailing slashes so one page is one row. */
export function normalizePath(path: string) {
  const clean = path.split(/[?#]/)[0] ?? "/";
  return clean.length > 1 ? clean.replace(/\/+$/, "") : "/";
}

export function visitorHash(ip: string, userAgent: string, now: Date) {
  const salt = `${env.NEXTAUTH_SECRET ?? env.UPSTASH_REDIS_REST_TOKEN ?? "portfolio"}:${dayKey(now)}`;
  return createHash("sha256")
    .update(`${salt}|${ip}|${userAgent}`)
    .digest("base64url")
    .slice(0, 22);
}

export async function recordActivity(input: {
  request: TrackRequest;
  ip: string;
  userAgent: string;
  country?: string;
  siteHost: string;
  now?: Date;
}) {
  const redis = createRedis();
  if (!redis) return;
  const now = input.now ?? new Date();
  const day = dayKey(now);
  const path = normalizePath(input.request.path);
  const device = deviceFromUserAgent(input.userAgent);
  const country = input.country?.slice(0, 2).toUpperCase() || undefined;

  const pipeline = redis.pipeline();
  const touched: string[] = [];
  let source: string | undefined;

  if (input.request.type === "pageview") {
    source = sourceFromReferrer(input.request.referrer, input.siteHost) ?? undefined;
    pipeline.incr(key.views(day));
    pipeline.hincrby(key.pages(day), path, 1);
    pipeline.pfadd(key.visitors(day), visitorHash(input.ip, input.userAgent, now));
    pipeline.hincrby(key.sources(day), source ?? "direct", 1);
    pipeline.hincrby(key.devices(day), device, 1);
    if (country) pipeline.hincrby(key.countries(day), country, 1);
    touched.push(
      key.views(day),
      key.pages(day),
      key.visitors(day),
      key.sources(day),
      key.devices(day),
      key.countries(day),
    );
  } else {
    pipeline.hincrby(key.events(day), input.request.name, 1);
    touched.push(key.events(day));
  }

  const item: ActivityItem = {
    at: now.toISOString(),
    type: input.request.type,
    path,
    device,
    ...(input.request.type === "event"
      ? { name: input.request.name, label: input.request.label }
      : {}),
    ...(country ? { country } : {}),
    ...(source ? { source } : {}),
  };
  pipeline.lpush(FEED_KEY, JSON.stringify(item));
  pipeline.ltrim(FEED_KEY, 0, FEED_LENGTH - 1);
  for (const touchedKey of touched) pipeline.expire(touchedKey, RETENTION_SECONDS);
  await pipeline.exec();
}

export type CountRow = { label: string; count: number };

export type AnalyticsSummary = {
  days: { day: string; views: number; visitors: number }[];
  totals: { views: number; visitors: number; events: number };
  previous: { views: number; visitors: number };
  pages: CountRow[];
  sources: CountRow[];
  countries: CountRow[];
  devices: CountRow[];
  events: CountRow[];
  activity: ActivityItem[];
};

function lastDays(count: number, end: Date) {
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(end);
    date.setUTCDate(date.getUTCDate() - (count - 1 - index));
    return dayKey(date);
  });
}

function mergeHashes(hashes: (Record<string, unknown> | null)[]) {
  const totals = new Map<string, number>();
  for (const hash of hashes) {
    for (const [label, value] of Object.entries(hash ?? {})) {
      totals.set(label, (totals.get(label) ?? 0) + Number(value));
    }
  }
  return [...totals.entries()]
    .map(([label, count]) => ({ label, count }))
    .sort((left, right) => right.count - left.count);
}

export async function readAnalytics(
  rangeDays: number,
  now = new Date(),
): Promise<AnalyticsSummary | null> {
  const redis = createRedis();
  if (!redis) return null;
  const days = lastDays(rangeDays, now);
  const previousEnd = new Date(now);
  previousEnd.setUTCDate(previousEnd.getUTCDate() - rangeDays);
  const previousDays = lastDays(rangeDays, previousEnd);

  const read = redis.pipeline();
  for (const day of days) read.get<number>(key.views(day));
  for (const day of days) read.pfcount(key.visitors(day));
  for (const day of days) read.hgetall(key.pages(day));
  for (const day of days) read.hgetall(key.sources(day));
  for (const day of days) read.hgetall(key.countries(day));
  for (const day of days) read.hgetall(key.devices(day));
  for (const day of days) read.hgetall(key.events(day));
  for (const day of previousDays) read.get<number>(key.views(day));
  read.pfcount(...(days.map(key.visitors) as [string, ...string[]]));
  read.pfcount(...(previousDays.map(key.visitors) as [string, ...string[]]));
  read.lrange(FEED_KEY, 0, 99);
  const results = (await read.exec()) as unknown[];

  let cursor = 0;
  const take = (count: number) => {
    const slice = results.slice(cursor, cursor + count);
    cursor += count;
    return slice;
  };
  const n = days.length;
  const views = take(n).map((value) => Number(value ?? 0));
  const visitors = take(n).map((value) => Number(value ?? 0));
  const pages = mergeHashes(take(n) as Record<string, unknown>[]);
  const sources = mergeHashes(take(n) as Record<string, unknown>[]);
  const countries = mergeHashes(take(n) as Record<string, unknown>[]);
  const devices = mergeHashes(take(n) as Record<string, unknown>[]);
  const events = mergeHashes(take(n) as Record<string, unknown>[]);
  const previousViews = take(previousDays.length).reduce<number>(
    (sum, value) => sum + Number(value ?? 0),
    0,
  );
  const [uniqueVisitors, previousVisitors, feed] = take(3) as [
    number,
    number,
    unknown[],
  ];

  const activity = (feed ?? []).flatMap((entry) => {
    const parsed = activitySchema.safeParse(
      typeof entry === "string" ? JSON.parse(entry) : entry,
    );
    return parsed.success ? [parsed.data as ActivityItem] : [];
  });

  return {
    days: days.map((day, index) => ({
      day,
      views: views[index],
      visitors: visitors[index],
    })),
    totals: {
      views: views.reduce((sum, value) => sum + value, 0),
      visitors: Number(uniqueVisitors ?? 0),
      events: events.reduce((sum, row) => sum + row.count, 0),
    },
    previous: { views: previousViews, visitors: Number(previousVisitors ?? 0) },
    pages,
    sources,
    countries,
    devices,
    events,
    activity,
  };
}
