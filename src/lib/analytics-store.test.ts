import { describe, expect, it } from "vitest";
import {
  deviceFromUserAgent,
  isBot,
  normalizePath,
  sourceFromReferrer,
  trackRequestSchema,
  visitorHash,
} from "@/lib/analytics-store";

describe("first-party analytics helpers", () => {
  it("normalizes paths so one page is one row", () => {
    expect(normalizePath("/projects/?sort=stars#top")).toBe("/projects");
    expect(normalizePath("/")).toBe("/");
  });

  it("reduces referrers to an external host", () => {
    expect(sourceFromReferrer("https://www.linkedin.com/in/x", "madhu.dev")).toBe(
      "linkedin.com",
    );
    expect(sourceFromReferrer("https://madhu.dev/work", "madhu.dev")).toBeNull();
    expect(sourceFromReferrer("not a url", "madhu.dev")).toBeNull();
  });

  it("classifies devices and bots", () => {
    expect(deviceFromUserAgent("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0)")).toBe(
      "mobile",
    );
    expect(deviceFromUserAgent("Mozilla/5.0 (iPad; CPU OS 18_0)")).toBe("tablet");
    expect(deviceFromUserAgent("Mozilla/5.0 (Windows NT 10.0; Win64; x64)")).toBe(
      "desktop",
    );
    expect(isBot("Googlebot/2.1")).toBe(true);
    expect(isBot("")).toBe(true);
    expect(isBot("Mozilla/5.0 (Macintosh)")).toBe(false);
  });

  it("rotates the visitor hash daily and never contains the IP", () => {
    const first = visitorHash("203.0.113.9", "UA", new Date("2026-12-12T10:00:00Z"));
    const sameDay = visitorHash("203.0.113.9", "UA", new Date("2026-12-12T23:00:00Z"));
    const nextDay = visitorHash("203.0.113.9", "UA", new Date("2026-12-13T01:00:00Z"));
    expect(first).toBe(sameDay);
    expect(first).not.toBe(nextDay);
    expect(first).not.toContain("203");
  });

  it("accepts known events and rejects unknown ones", () => {
    expect(
      trackRequestSchema.safeParse({ type: "event", path: "/", name: "chat_opened" })
        .success,
    ).toBe(true);
    expect(
      trackRequestSchema.safeParse({ type: "event", path: "/", name: "anything" })
        .success,
    ).toBe(false);
    expect(
      trackRequestSchema.safeParse({ type: "pageview", path: "javascript:alert(1)" })
        .success,
    ).toBe(false);
  });
});
