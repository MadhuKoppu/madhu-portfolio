import { describe, expect, it } from "vitest";
import profileJson from "@content/profile.json";
import { profileSchema } from "@/content/profile.schema";

describe("profile schema", () => {
  it("accepts the source-of-truth profile including intentionally unresolved values", () => {
    expect(profileSchema.safeParse(profileJson).success).toBe(true);
  });

  it("rejects malformed repository overrides before content can be committed", () => {
    const result = profileSchema.safeParse({
      ...profileJson,
      caseStudies: [
        {
          slug: "../bad",
          repo: "medhai",
          tagline: "",
          coverImage: "",
          problem: "",
          results: "",
        },
      ],
    });
    expect(result.success).toBe(false);
  });
});
