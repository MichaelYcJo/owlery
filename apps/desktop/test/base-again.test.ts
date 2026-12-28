// layer: logic
// The base of a pull request read again as the last read of GitHub before a merge
// (`src/daemon/base-again.ts`, #918's H1): the decision from `gh pr view`'s
// answer, and the one call of the person's `gh` that reads it, given here as a
// function that answers the call and notes it, so no case starts a command.
// The watch's and the press's use of the read stand in `watch-merge.test.ts`.
import { describe, expect, it } from "vitest";
import { type PrView, baseAgainOf, readBaseAgain } from "../src/daemon/base-again";

const URL = "https://github.com/owner/project/pull/7";

/** A `gh pr view` that gives `answer`, or throws it where it is an `Error`, and notes each call's arguments. */
function view(answer: unknown): PrView & { calls: (readonly string[])[] } {
  const calls: (readonly string[])[] = [];
  const read = async (args: readonly string[]): Promise<string> => {
    calls.push(args);
    if (answer instanceof Error) throw answer;
    return typeof answer === "string" ? answer : JSON.stringify(answer);
  };
  return Object.assign(read, { calls });
}

const unread = (judged: string, detail: string): string => `Owlery could not read the pull request's base again before its merge into ${judged}, so it does not merge it: ${detail}.`;

describe("whether the base the merge judged still stands (H1)", () => {
  it("stands where GitHub gives the judged base by the same name", () => {
    expect(baseAgainOf("release/v0.13.0", { baseRefName: "release/v0.13.0" })).toEqual({ stands: true, why: null });
  });

  it("does not stand where GitHub gives another base, the default branch among them, with a sentence that names both", () => {
    expect(baseAgainOf("release/v0.13.0", { baseRefName: "main" })).toEqual({ stands: false, why: "The pull request's base on GitHub is now main, and Owlery judged its merge into release/v0.13.0, so it does not merge it." });
    // A base is compared as GitHub names it: a remote's name before it is another name.
    expect(baseAgainOf("release/x", { baseRefName: "origin/release/x" })).toMatchObject({ stands: false });
  });

  it("gives no reading, and holds, where the answer holds no base that is a text of one character or more", () => {
    for (const answer of [undefined, null, "release/x", [], [{ baseRefName: "release/x" }], {}, { baseRefName: "" }, { baseRefName: null }, { baseRefName: 3 }, { baseRefName: ["release/x"] }]) {
      expect(baseAgainOf("release/x", answer), JSON.stringify(answer)).toEqual({ stands: false, unread: true, why: unread("release/x", "gh pr view printed no base Owlery reads") });
    }
  });
});

describe("the read of the base through the person's gh (H1)", () => {
  it("asks gh pr view for the pull request's base alone, by its address, and reads its answer", async () => {
    const read = view({ baseRefName: "release/x" });
    expect(await readBaseAgain(read, URL, "release/x")).toEqual({ stands: true, why: null });
    expect(read.calls).toEqual([[URL, "--json", "baseRefName"]]);
    expect(await readBaseAgain(view(JSON.stringify({ baseRefName: "main" })), URL, "release/x")).toMatchObject({ stands: false, why: expect.stringContaining("is now main,") as string });
  });

  it("holds the merge, with gh's own words in the sentence, where the call fails or prints no JSON", async () => {
    expect(await readBaseAgain(view(new Error("gh pr view exited with code 1: HTTP 502.")), URL, "release/x")).toEqual({ stands: false, unread: true, why: unread("release/x", "gh pr view exited with code 1: HTTP 502") });
    expect(await readBaseAgain(view("<html>"), URL, "release/x")).toEqual({ stands: false, unread: true, why: unread("release/x", "gh pr view printed no base Owlery reads") });
  });
});
