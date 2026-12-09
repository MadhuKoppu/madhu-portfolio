import { beforeEach, describe, expect, it } from "vitest";
import { allowChatRequest } from "@/lib/chat/rate-limit";

describe("in-memory chat token bucket", () => {
  const key = `test-${Math.random()}`;

  beforeEach(() => {
    // Isolate this key with its own token bucket for each test run.
  });

  it("allows ten requests per minute and refills over time", () => {
    const start = Date.now();
    for (let request = 0; request < 10; request += 1) {
      expect(allowChatRequest(key, start)).toBe(true);
    }
    expect(allowChatRequest(key, start)).toBe(false);
    expect(allowChatRequest(key, start + 6_000)).toBe(true);
  });
});
