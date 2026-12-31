import { afterEach, describe, expect, it, vi } from "vitest";
import {
  extractMarkdownSection,
  getContributions,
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

  it("keeps subsections, ignores # inside code and tolerates emoji headings", () => {
    const markdown =
      "## 🔄 How it works\nIntro\n```sh\n# a comment\n```\n### Detail\nMore\n## Next\nNo";
    expect(extractMarkdownSection(markdown, "How it works")).toBe(
      "Intro\n```sh\n# a comment\n```\n### Detail\nMore",
    );
  });

  it("uses the first available heading from a list", () => {
    const markdown = "## Why I built it\nBecause.\n## Results\nGood.";
    expect(extractMarkdownSection(markdown, ["Problem", "Why I built it"])).toBe(
      "Because.",
    );
  });

  it("summarizes only the documented learning section", () => {
    expect(
      summarizeLearning(
        "# Notes\nNot a learning.\n\n## What I learned\n- One fact\n- Another fact\n",
      ),
    ).toBe("One fact Another fact");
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

  it("retries a dropped connection", async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new TypeError("fetch failed"))
      .mockResolvedValue(new Response(JSON.stringify([{ total: 3 }]), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    await expect(getRepositoryActivity(repository)).resolves.toEqual([3]);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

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

describe("open source contributions", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  const pullRequest = (repo: string, number: number, extra: object) => ({
    number,
    title: "Fix something",
    state: "open",
    html_url: `https://github.com/${repo}/pull/${number}`,
    repository_url: `https://api.github.com/repos/${repo}`,
    created_at: "2026-12-20T00:00:00Z",
    pull_request: { merged_at: null },
    ...extra,
  });

  it("uses live status, lists merged work first and drops rejected work", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            items: [
              pullRequest("example/new", 1, {}),
              pullRequest("example/rejected", 2, { state: "closed" }),
              pullRequest("aws/aws-cdk", 40220, {
                state: "closed",
                pull_request: { merged_at: "2026-12-21T00:00:00Z" },
              }),
            ],
          }),
        ),
      ),
    );
    const result = await getContributions();
    expect(result.map(({ project, status }) => [project, status])).toEqual([
      ["AWS CDK", "merged"],
      ["example/new", "open"],
    ]);
    expect(result[1].summary).toBe("Fix something");
  });

  it("falls back to the profile without claiming a status", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response("", { status: 403 })),
    );
    const result = await getContributions();
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((item) => item.status === null)).toBe(true);
  });
});
