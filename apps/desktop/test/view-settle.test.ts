// layer: logic
// What the dialog of a repository's settle says of the plan the daemon
// answered with (`src/renderer/view/settle.ts`, issue #139): the scope, the
// commit and its branch, the directories it removes and keeps with the rows
// that keep each and the rows a person can carry to an issue, mark taken or
// answer, a blocked plan, a plan with nothing to remove, a refusal, and when "Settle",
// "Mark taken" and "Answer…" are on. The plan itself is the daemon's, held by
// `settle-removal.test.ts` and `daemon-settle.test.ts`.
import { describe, expect, it } from "vitest";
import { CARRY_OPENS, NONE_KEPT_SAYS, NONE_REMOVED_SAYS, READING_SAYS, notTakenSays, offersSettle, rowWords, settleDialog, takenSays } from "../src/renderer/view/settle";
import { UNKNOWN_REQUEST_SAYS } from "../src/renderer/view/connection";
import type { Repository } from "../src/shared/protocol-repository";
import type { RowEnds, SettlePlan } from "../src/shared/protocol-settle";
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
const row = (says: string, carries: number | null = null) => ({ says, carries: carries === null ? null : { decision: carries }, takes: null, answers: null });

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
    const offers = (plan: SettlePlan) => settleDialog(PROJECT, plan, false).parts?.flatMap((part) => part.directories.flatMap(({ rows }) => rows.map(({ carries }) => carries))) ?? [];
    expect(CARRY_OPENS).toBe("Carry to an issue…");
    expect(offers(PLAN)).toEqual([null, { decision: 1 }, null, null, null]);
    expect(offers({ ...PLAN, keeps: PLAN.keeps.map((kept) => ({ ...kept, rows: kept.rows.map(({ line, why }) => ({ line, why })) })) })).toEqual([null, null, null, null, null]);
  });

  it("offers the mark on the row of a step the daemon says a press ends, by the step's number, and on no row of an earlier build's daemon, nor for a press this build does not know (#2023, S1, S17)", () => {
    const why = "step 4, which files an issue, is not marked taken; does: File an issue";
    const takes = (ends?: RowEnds): (number | null)[] => settleDialog(PROJECT, { ...PLAN, keeps: [{ directory: "agentory/threads/3-y", rows: [{ line: 3, why, ...(ends && { ends }) }] }] }, false).parts?.[1]?.directories[0]?.rows.map((each) => each.takes) ?? [];
    expect(takes({ row: { is: "step", id: 4 }, does: ["take"] })).toEqual([4]);
    expect(takes()).toEqual([null]);
    expect(takes({ row: { is: "question", id: 4 }, does: ["answer", "carry"] })).toEqual([null]);
    expect(takes({ row: { is: "step", id: 4 }, does: ["carry"] })).toEqual([null]);
    expect([takenSays("agentory/threads/3-y", 4, "main"), notTakenSays("agentory/threads/3-y", 4, "The hook refuses it.")]).toEqual(["Step 4 of agentory/threads/3-y is marked taken, in one commit on main that is not pushed.", "Step 4 of agentory/threads/3-y was not marked taken: The hook refuses it."]);
  });

  it("offers the answer on the row of a question, of a stage's question and of the closing memo the daemon says a press answers, and on none that names no text to answer (#2023, S9 to S11, S17)", () => {
    const answers = (ends: RowEnds) => rowWords({ line: 3, why: "why", ends }).answers;
    for (const is of ["question", "ask", "memo"] as const) expect(answers({ row: { is, id: 4 }, does: ["answer", "carry"], asks: "Which?" })).toEqual({ is, id: 4 });
    expect(answers({ row: { is: "question", id: 4 }, does: ["answer"] })).toBeNull();
    expect(answers({ row: { is: "question", id: 4 }, does: ["carry"], asks: "Which?" })).toBeNull();
    expect(answers({ row: { is: "step", id: 4 }, does: ["take"] })).toBeNull();
    expect(answers({ row: { is: "plan" }, does: ["carry"] })).toBeNull();
  });

  it("offers the carry beside the answer on a row the daemon gives both, on the plan's row, and on a reversed decision's as the decision, a row that a press marks taken too among them (#2023, S13, S14)", () => {
    const words = (ends: RowEnds, decision?: number) => rowWords({ line: 3, why: "why", ends, ...(decision === undefined ? {} : { decision }) });
    expect(words({ row: { is: "ask", id: 4 }, does: ["answer", "carry"], asks: "Which?" })).toMatchObject({ answers: { is: "ask", id: 4 }, carries: { row: { is: "ask", id: 4 } } });
    expect(words({ row: { is: "plan" }, does: ["carry"] })).toMatchObject({ answers: null, takes: null, carries: { row: { is: "plan" } } });
    expect(words({ row: { is: "step", id: 4 }, does: ["take"] }, 7)).toMatchObject({ takes: 4, carries: { decision: 7 } });
    expect(words({ row: { is: "step", id: 4 }, does: ["take"] }).carries).toBeNull();
  });

  it("has the presses that write on where a plan stands that is not blocked and the dialog waits on no answer, whether or not the plan removes a directory (#2023, S3)", () => {
    expect(settleDialog(PROJECT, PLAN, false).marks).toBe(true);
    expect(settleDialog(PROJECT, { ...PLAN, removes: [] }, false).marks).toBe(true);
    expect(settleDialog(PROJECT, PLAN, true).marks).toBe(false);
    expect(settleDialog(PROJECT, { ...PLAN, blocked: "A merge is under way." }, false).marks).toBe(false);
    expect(settleDialog(PROJECT, { refusal: { message: "gone" } }, false).marks).toBe(false);
    expect(settleDialog(PROJECT, null, false).marks).toBe(false);
  });

  it("is offered on a repository whose daemon sends a records root, and on no other", () => {
    const records = { root: "agentory", policy: "docs", check: null };
    const holding = (each: object | undefined) => offersSettle({ ...PROJECT, records: each } as unknown as Repository);
    expect([holding(records), holding({ ...records, root: null }), holding(undefined), offersSettle(undefined)]).toEqual([true, false, false, false]);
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
