// layer: logic
// The reader of what `gh api rate_limit` prints and the sentence of GitHub's
// limit of searches (`src/daemon/github-search.ts`), each called with text
// or values. No case starts a process; the call of `gh` on a stand-in is
// `github-search.test.ts`'s.
import { describe, expect, it } from "vitest";
import { bucketOf, clockOf, limitSays } from "../src/daemon/github-search";
import { rateLimitText } from "./github-stand-in";

/** A reset as the clock where the case runs reads it, 14:03:07 on 2026-12-05, in seconds since the epoch. */
const RESET = new Date(2026, 11, 5, 14, 3, 7).getTime() / 1000;

describe("the reader of GitHub's rate limit", () => {
  it("reads a bucket's limit, remaining searches and reset, and reads none from a text with no such bucket or a bucket that is not whole", () => {
    expect(bucketOf(rateLimitText({ code_search: 0 }, RESET), "code_search")).toEqual({ limit: 10, remaining: 0, reset: RESET });
    expect(bucketOf(rateLimitText({ search: 3 }, RESET), "search")).toEqual({ limit: 30, remaining: 3, reset: RESET });
    expect(bucketOf("To get started with GitHub CLI", "search")).toBeNull();
    expect(bucketOf(JSON.stringify({ resources: {} }), "search")).toBeNull();
    expect(bucketOf(JSON.stringify({ resources: { search: { limit: 30, remaining: "0", reset: RESET } } }), "search")).toBeNull();
    expect(bucketOf(JSON.stringify({ resources: { search: { limit: 30, remaining: 0.5, reset: RESET } } }), "search")).toBeNull();
  });

  it("says how many such searches GitHub allows a minute and the time of the clock its reset gives, with what the person does after it", () => {
    expect(clockOf(RESET)).toBe("14:03:07");
    expect(limitSays("code_search", { limit: 10, remaining: 0, reset: RESET }, "list the source again")).toBe("GitHub allows 10 searches of code a minute, and they are spent until 14:03:07: list the source again after that");
    expect(limitSays("search", { limit: 30, remaining: 0, reset: RESET }, "search again")).toBe("GitHub allows 30 searches of repositories a minute, and they are spent until 14:03:07: search again after that");
  });
});
