import { afterEach, describe, expect, it, vi } from "vitest";

async function adminLoginFor(value: string) {
  vi.resetModules();
  vi.stubEnv("ADMIN_GITHUB_LOGIN", value);
  const { env } = await import("@/lib/env");
  return env.ADMIN_GITHUB_LOGIN;
}

describe("ADMIN_GITHUB_LOGIN", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it.each([
    ["MadhuKoppu", "MadhuKoppu"],
    ["MadhuKoppu ", "MadhuKoppu"],
    [' "MadhuKoppu"', "MadhuKoppu"],
    ["'MadhuKoppu'", "MadhuKoppu"],
    ["@MadhuKoppu", "MadhuKoppu"],
    ["", "MadhuKoppu"],
  ])("normalises %j to %j", async (input, expected) => {
    expect(await adminLoginFor(input)).toBe(expected);
  });
});

describe("Upstash credentials", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("falls back to the Vercel Marketplace KV_REST_API_* names", async () => {
    vi.resetModules();
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "");
    vi.stubEnv("KV_REST_API_URL", "https://example-123.upstash.io");
    vi.stubEnv("KV_REST_API_TOKEN", "token-abc");
    const { env } = await import("@/lib/env");
    expect(env.UPSTASH_REDIS_REST_URL).toBe("https://example-123.upstash.io");
    expect(env.UPSTASH_REDIS_REST_TOKEN).toBe("token-abc");
  });
});

describe("NEXT_PUBLIC_FORMSPREE_ENDPOINT", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("defaults to the portfolio's Formspree form when unset", async () => {
    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_FORMSPREE_ENDPOINT", "");
    const { env } = await import("@/lib/env");
    expect(env.NEXT_PUBLIC_FORMSPREE_ENDPOINT).toBe("https://formspree.io/f/xeozeobd");
  });
});
