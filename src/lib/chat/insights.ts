import { Redis } from "@upstash/redis";
import { insightRecordSchema, type InsightRecord } from "@/content/chat.schema";
import { env } from "@/lib/env";

const INSIGHT_KEY = "portfolio:medhai:questions";
const PROJECT_VIEW_KEY = "portfolio:projects:views";

function createRedis() {
  if (!env.UPSTASH_REDIS_REST_URL || !env.UPSTASH_REDIS_REST_TOKEN) return null;
  return new Redis({
    url: env.UPSTASH_REDIS_REST_URL,
    token: env.UPSTASH_REDIS_REST_TOKEN,
  });
}

export async function recordQuestion(record: InsightRecord) {
  const redis = createRedis();
  if (!redis) return;
  const validated = insightRecordSchema.parse(record);
  await redis.lpush(INSIGHT_KEY, JSON.stringify(validated));
  await redis.ltrim(INSIGHT_KEY, 0, 499);
  await redis.expire(INSIGHT_KEY, 60 * 60 * 24 * 90);
}

export async function readQuestionInsights() {
  const redis = createRedis();
  if (!redis) return null;
  const values = await redis.lrange<string>(INSIGHT_KEY, 0, 499);
  const records = values.map((value) =>
    insightRecordSchema.parse(typeof value === "string" ? JSON.parse(value) : value),
  );
  const questionCounts = new Map<
    string,
    { question: string; count: number; answered: number }
  >();
  const sourceCounts = new Map<string, number>();
  for (const record of records) {
    const normalized = record.question.trim().toLowerCase();
    const existing = questionCounts.get(normalized);
    questionCounts.set(normalized, {
      question: existing?.question ?? record.question,
      count: (existing?.count ?? 0) + 1,
      answered: (existing?.answered ?? 0) + Number(record.answered),
    });
    for (const source of record.sources) {
      sourceCounts.set(source, (sourceCounts.get(source) ?? 0) + 1);
    }
  }
  return {
    total: records.length,
    questions: [...questionCounts.values()].sort(
      (left, right) => right.count - left.count,
    ),
    unanswered: records.filter((record) => !record.answered).slice(0, 30),
    sources: [...sourceCounts.entries()]
      .map(([source, count]) => ({ source, count }))
      .sort((left, right) => right.count - left.count),
  };
}

export async function recordProjectView(project: string) {
  const redis = createRedis();
  if (!redis) return;
  await redis.hincrby(PROJECT_VIEW_KEY, project, 1);
}

export async function readProjectViews() {
  const redis = createRedis();
  if (!redis) return null;
  const counts = await redis.hgetall<Record<string, number>>(PROJECT_VIEW_KEY);
  return Object.entries(counts ?? {})
    .map(([project, views]) => ({ project, views: Number(views) }))
    .sort((left, right) => right.views - left.views);
}
