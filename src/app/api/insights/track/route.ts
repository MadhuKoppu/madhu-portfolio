import { NextRequest } from "next/server";
import { allowTrackRequest } from "@/lib/chat/rate-limit";
import {
  isAnalyticsConfigured,
  isBot,
  recordActivity,
  trackRequestSchema,
} from "@/lib/analytics-store";

export const runtime = "nodejs";

const noContent = () => new Response(null, { status: 204 });

/** Receives cookieless page-view and interaction beacons. Always answers 204. */
export async function POST(request: NextRequest) {
  if (!isAnalyticsConfigured()) return noContent();
  const userAgent = request.headers.get("user-agent") ?? "";
  if (
    isBot(userAgent) ||
    request.headers.get("dnt") === "1" ||
    request.headers.get("sec-gpc") === "1"
  ) {
    return noContent();
  }

  let body: unknown;
  try {
    body = JSON.parse(await request.text());
  } catch {
    return new Response(null, { status: 400 });
  }
  const parsed = trackRequestSchema.safeParse(body);
  if (!parsed.success || parsed.data.path.startsWith("/admin")) {
    return new Response(null, { status: 400 });
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "unknown";
  if (!allowTrackRequest(ip)) return noContent();

  try {
    await recordActivity({
      request: parsed.data,
      ip,
      userAgent,
      country: request.headers.get("x-vercel-ip-country") ?? undefined,
      siteHost: request.nextUrl.hostname,
    });
  } catch (error) {
    const reason = error instanceof Error ? error.message : "Unknown Redis error.";
    console.error(JSON.stringify({ event: "analytics_track_failed", reason }));
  }
  return noContent();
}
