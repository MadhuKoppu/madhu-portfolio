import { afterEach, describe, expect, it, vi } from "vitest";
import {
  extractMarkdownSection,
  getRepositoryActivity,
  getRepositoryLanguages,
  summarizeLearning,
} from "@/lib/github";

describe("repository markdown helpers", () => {
  it("extracts a heading section without leaking into the next section", () => {
    const markdown = "## Problem\nA verified problem.\n\n## Results\nA result.";
    expect(extractMarkdownSection(markdown, "Problem")).toBe("A verified problem.");
  });

  it("returns no content when a source heading is missing", () => {
    expect(extractMarkdownSection("# Intro\nText", "Results")).toBeNull();
  });

  it("summarizes only the documented learning section", () => {
    expect(
      summarizeLearning(
        "# Notes\nNot a learning.\n\n## What I learned\n- One fact\n- Another fact\n",
      ),
    ).toBe("- One fact - Another fact");
    expect(summarizeLearning("# Notes\nNo learning section.")).toBeNull();
  });
});

describe("optional repository data", () => {
  const repository = {
    full_name: "MadhuKoppu/example",
  } as Parameters<typeof getRepositoryActivity>[0];

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it.each([
    ["an empty 200 body", new Response("", { status: 200 })],
    ["a 202 while GitHub computes stats", new Response("", { status: 202 })],
    ["a rate-limit error", new Response("{}", { status: 403 })],
  ])(
    "returns no activity instead of failing the build on %s",
    async (_label, response) => {
      vi.spyOn(console, "warn").mockImplementation(() => {});
      vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response));
      await expect(getRepositoryActivity(repository)).resolves.toEqual([]);
    },
  );

  it("still parses real weekly activity", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          new Response(JSON.stringify([{ total: 2 }, { total: 5 }]), { status: 200 }),
        ),
    );
    await expect(getRepositoryActivity(repository)).resolves.toEqual([2, 5]);
  });

  it("returns no languages when the request fails", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response("", { status: 200 })),
    );
    await expect(getRepositoryLanguages(repository)).resolves.toEqual({});
  });
});
