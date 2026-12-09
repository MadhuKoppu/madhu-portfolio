import { describe, expect, it } from "vitest";
import { extractMarkdownSection, summarizeLearning } from "@/lib/github";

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
