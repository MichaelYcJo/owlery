// layer: logic
// What the dialog of a repository's settle says of the plan the daemon
// answered with (`src/renderer/view/settle.ts`, issue #139): the scope, the
// commit and its branch, the directories it removes and keeps with the rows
// that keep each and the row a person can carry to an issue, a blocked plan, a plan with nothing to remove, a refusal,
// and when "Settle" is on. The plan itself is the daemon's, held by
// `settle-removal.test.ts` and `daemon-settle.test.ts`.
import { describe, expect, it } from "vitest";
import { CARRY_OPENS, NONE_KEPT_SAYS, NONE_REMOVED_SAYS, READING_SAYS, settleDialog } from "../src/renderer/view/settle";
import { UNKNOWN_REQUEST_SAYS } from "../src/renderer/view/connection";
import type { SettlePlan } from "../src/shared/protocol-settle";
import { PROJECT } from "./view-fixtures";

const SCOPE = "Owlery removes the directories under Removes in one commit on the branch named below and pushes nothing; it writes no rule change of a removed design into the policy documents, and each removed file stays in the repository's history.";
const OWN = "its routing.md declares the branch main, which this checkout stands on, so it is that branch's own work";
const PLAN: SettlePlan = {
  branch: "main",
  commit: "c".repeat(40),
  subject: "chore: settle the released work records",
  removes: ["agentory/threads/1-x", "agentory/threads/2-x"],
  keeps: [
    { directory: "agentory/threads/3-y", rows: [{ line: 3, why: "question 2 is open; asks: May the run push?" }, { line: 10, why: "decision 1 is reversed; decided: No framer.; reversal: Frame it first.", decision: 1 }] },
    { directory: "agentory/threads/4-z", rows: [{ line: null, why: "agentory/threads/4-z/decisions.md is a link, so the reader does not follow it" }] },
    { directory: "agentory/threads/7-w", rows: [{ line: null, why: OWN }, { line: 3, why: "question 2 is open; asks: May the run push?" }] },
  ],
  blocked: null,
  stamp: "s",
};
/** A row as the dialog shows it: what it says, and the decision its press carries, or none. */
const row = (says: string, carries: number | null = null) => ({ says, carries });

describe("the dialog of a repository's settle", () => {
  it("shows the commit's subject and branch, each directory it removes, and each it keeps with the rows that keep it, each opening with its line where it has one, in the plan's order, and offers Settle", () => {
    const words = settleDialog(PROJECT, PLAN, false);
    expect(words.head).toBe("Settle the records: project");
    expect(words.scope).toBe(SCOPE);
    expect([words.reading, words.commit, words.branch, words.blocked]).toEqual(["", "Commit: chore: settle the released work records", "Branch: main", ""]);
    expect(words.parts).toEqual([
      { caption: "Removes", directories: [{ directory: "agentory/threads/1-x", rows: [] }, { directory: "agentory/threads/2-x", rows: [] }], none: "" },
      {
        caption: "Keeps",
        directories: [
          { directory: "agentory/threads/3-y", rows: [row("Line 3: question 2 is open; asks: May the run push?"), row("Line 10: decision 1 is reversed; decided: No framer.; reversal: Frame it first.", 1)] },
          { directory: "agentory/threads/4-z", rows: [row("agentory/threads/4-z/decisions.md is a link, so the reader does not follow it")] },
          { directory: "agentory/threads/7-w", rows: [row(OWN), row("Line 3: question 2 is open; asks: May the run push?")] },
        ],
        none: "",
      },
    ]);
    expect([words.submit, words.close]).toEqual([{ label: "Settle", enabled: true }, "Close"]);
  });

  it("offers the carry on the row of a reversed decision alone, and on none of a daemon of an earlier build, whose rows name no decision (A1, A11)", () => {
    const offers = (plan: SettlePlan): (number | null)[] => settleDialog(PROJECT, plan, false).parts?.flatMap((part) => part.directories.flatMap(({ rows }) => rows.map(({ carries }) => carries))) ?? [];
    expect(CARRY_OPENS).toBe("Carry to an issue…");
    expect(offers(PLAN)).toEqual([null, 1, null, null, null]);
    expect(offers({ ...PLAN, keeps: PLAN.keeps.map((kept) => ({ ...kept, rows: kept.rows.map(({ line, why }) => ({ line, why })) })) })).toEqual([null, null, null, null, null]);
  });

  it("says Reading the records… in place of the commit and the parts until the plan is read, with Settle off", () => {
    const words = settleDialog(PROJECT, null, true);
    expect([words.scope, words.reading, words.commit, words.branch, words.blocked, words.parts, words.submit.enabled]).toEqual([SCOPE, READING_SAYS, "", "", "", null, false]);
  });

  it("says in one sentence that no directory is left to remove, with Settle off, where the plan removes none and is not blocked (A5), and that none is kept where it keeps none", () => {
    const words = settleDialog(PROJECT, { ...PLAN, removes: [] }, false);
    expect(words.parts?.map((part) => [part.caption, part.directories.length, part.none])).toEqual([
      ["Removes", 0, NONE_REMOVED_SAYS],
      ["Keeps", 3, ""],
    ]);
    expect([words.blocked, words.submit.enabled]).toEqual(["", false]);
    expect(NONE_REMOVED_SAYS).toBe("No directory is left to remove.");
    expect(settleDialog(PROJECT, { ...PLAN, keeps: [] }, false).parts?.[1]?.none).toBe(NONE_KEPT_SAYS);
  });

  it("shows a blocked plan's sentence above the parts, both parts empty where the commit holds no records root, and no branch where the checkout stands on none, with Settle off (A6)", () => {
    const noRoot = "The commit this checkout stands at holds no records root, so there are no work records to settle.";
    const words = settleDialog(PROJECT, { ...PLAN, removes: [], keeps: [], blocked: noRoot }, false);
    expect([words.blocked, words.parts?.map((part) => part.none), words.submit.enabled]).toEqual([noRoot, [NONE_REMOVED_SAYS, NONE_KEPT_SAYS], false]);
    const changed = "git lists agentory/threads/1-x/decisions.md as staged, changed or untracked under agentory/threads.";
    expect(settleDialog(PROJECT, { ...PLAN, blocked: changed }, false).submit.enabled).toBe(false);
    const noBranch = settleDialog(PROJECT, { ...PLAN, branch: null, blocked: "No branch is checked out here." }, false);
    expect([noBranch.commit, noBranch.branch]).toEqual(["Commit: chore: settle the released work records", ""]);
  });

  it("keeps Settle off while the dialog waits on an answer, the commit's or a plan read again", () => {
    expect(settleDialog(PROJECT, PLAN, true).submit).toEqual({ label: "Settle", enabled: false });
  });

  it("shows a refusal of the plan in place of the commit and the parts, git's words as the daemon gives them, and the window's sentence that names Restart Daemon… where the daemon does not know the request (A12, A13)", () => {
    const gone = settleDialog(PROJECT, { refusal: { message: "The repository's folder is gone: /r/project" } }, false);
    expect([gone.reading, gone.commit, gone.parts, gone.submit.enabled]).toEqual(["The repository's folder is gone: /r/project", "", null, false]);
    const older = settleDialog(PROJECT, { refusal: { message: "unknown message type: planSettle", unknown: true } }, false);
    expect(older.reading).toBe(UNKNOWN_REQUEST_SAYS);
    expect(older.reading).toContain('"Restart Daemon…"');
  });
});
