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
