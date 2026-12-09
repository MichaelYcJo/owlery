// layer: logic
// The refusals of a rename of a work item's branch in its `routing.md`
// (`src/daemon/routing-declaration.ts#withBranch`), given the routing as
// text. No case starts a process; the rename that the pull request check then
// reads, in a temporary repository, is `decision-record.test.ts`'s.
import { describe, expect, it } from "vitest";
import { withBranch } from "../src/daemon/routing-declaration";
import { F } from "./record-texts";

describe("a work item's directory", () => {
  /** A `routing.md` of those rows. */
  const routing = (rows: [string, string][]): string => ["# Routing", "", "| Axis | Answer |", "|---|---|", ...rows.map(([axis, answer]) => `| ${axis} | ${answer} |`), ""].join("\n");
  const declares = (branch: string): string =>
    routing([
      ["Review", "through the review chain"],
      ["Destination", "open the pull request"],
      ["Branch", branch],
    ]);

  it("is not renamed in a routing that declares no branch, and not to a name the row cannot hold", () => {
    expect(() => withBranch(routing([["Review", "none"], ["Destination", "open the pull request"], ["Branch", "feature"]]), "second")).toThrow("the routing declares no branch");
    expect(() => withBranch(`${F}\n${declares("feature")}${F}\n`, "second")).toThrow("the routing declares no branch");
    expect(() => withBranch(routing([["Review", "straight to the PR"], ["Destination", "open the pull request"], ["Branch", "feature"], ["Branch", "other"]]), "second")).toThrow("the routing declares no branch");
    expect(() => withBranch(declares("feature"), "a|b")).toThrow("the routing's `Branch` row cannot name the branch a|b");
    expect(() => withBranch(declares("feature"), "second ")).toThrow("the routing's `Branch` row cannot name the branch second ");
    expect(() => withBranch(declares("feature"), "")).toThrow("the routing's `Branch` row cannot name the branch ");
  });
});
