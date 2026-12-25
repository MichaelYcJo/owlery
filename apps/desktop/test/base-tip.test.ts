// layer: logic
// Whether a pull request's head holds its base's tip (`src/daemon/base-tip.ts`,
// #918's H4): the decision from GitHub's comparison, and the one call of the
// person's `gh` that reads it, given here as a function that answers the call
// and notes it, so no case starts a command.
import { describe, expect, it } from "vitest";
import { baseTipOf, readBaseTip } from "../src/daemon/base-tip";
import type { GhRead } from "../src/daemon/check-output";

const HEAD = "a".repeat(40);

/** A `gh` that gives `answer`, or throws it where it is an `Error`, and notes each call. */
function gh(answer: unknown): GhRead & { calls: string[][] } {
  const calls: string[][] = [];
  const read = async (group: string, call: string, args: readonly string[]): Promise<string> => {
    calls.push([group, call, ...args]);
    if (answer instanceof Error) throw answer;
    return typeof answer === "string" ? answer : JSON.stringify(answer);
  };
  return Object.assign(read as GhRead, { calls });
}

describe("whether a head holds its base's tip (H4)", () => {
  it("holds it where the comparison says the head is behind by 0, whether the head is identical to the base or ahead of it", () => {
    expect(baseTipOf("release/v0.9.0", { status: "identical", behind_by: 0, ahead_by: 0 })).toEqual({ holds: true, why: null });
    expect(baseTipOf("release/v0.9.0", { status: "ahead", behind_by: 0, ahead_by: 3 })).toEqual({ holds: true, why: null });
  });

  it("lacks it where the head is behind by commits, with their count and a sentence that names the base and says the head lacks commits of it", () => {
    expect(baseTipOf("release/v0.9.0", { status: "diverged", behind_by: 4, ahead_by: 53 })).toEqual({ holds: false, behind: 4, why: "The pull request's head lacks 4 commits of release/v0.9.0, and GitHub runs no check again when a base moves, so Owlery merges once the head holds them." });
    expect(baseTipOf("dev", { behind_by: 1 })).toMatchObject({ holds: false, behind: 1, why: expect.stringContaining("lacks 1 commit of dev,") as string });
    // The base's tip as GitHub names it, which the close of a release holds the clone's to (#1696).
    expect(baseTipOf("dev", { behind_by: 1, base_commit: { sha: HEAD } })).toMatchObject({ behind: 1, tip: HEAD });
    for (const base_commit of [undefined, null, "a", { sha: 1 }]) expect(baseTipOf("dev", { behind_by: 1, base_commit })).not.toHaveProperty("tip");
  });

  it("gives no reading, and holds, where the answer holds no count of commits", () => {
    for (const answer of [undefined, null, "text", [], {}, { behind_by: "0" }, { behind_by: -1 }, { behind_by: 1.5 }, { behind_by: null }]) {
      expect(baseTipOf("dev", answer), JSON.stringify(answer)).toEqual({ holds: false, behind: null, why: "Owlery could not read how the pull request's head compares with dev, so it does not merge it: gh api printed no comparison Owlery reads." });
    }
  });
});

describe("the read of the comparison through the person's gh (H4)", () => {
  it("asks the comparison of the base, as GitHub names it, with the head by its whole id, and reads its answer", async () => {
    const read = gh({ behind_by: 0 });
    expect(await readBaseTip(read, "release/v0.9.0", HEAD)).toEqual({ holds: true, why: null });
    expect(read.calls).toEqual([["api", `repos/{owner}/{repo}/compare/release/v0.9.0...${HEAD}`]]);
    expect(await readBaseTip(gh(JSON.stringify({ behind_by: 2 })), "main", HEAD)).toMatchObject({ holds: false, behind: 2 });
  });

  it("holds the merge, with the call's own words in the sentence, where the call fails or prints no JSON", async () => {
    expect(await readBaseTip(gh(new Error("gh api exited with code 1: HTTP 404")), "dev", HEAD)).toEqual({ holds: false, behind: null, why: "Owlery could not read how the pull request's head compares with dev, so it does not merge it: gh api exited with code 1: HTTP 404." });
    expect(await readBaseTip(gh("<html>"), "dev", HEAD)).toMatchObject({ holds: false, behind: null });
  });
});
