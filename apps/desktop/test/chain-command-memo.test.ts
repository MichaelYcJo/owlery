// layer: process
// The hold on the closing memo's rows at the passes a pane's chain command
// records, `fix-pass` and `comments` (#1792): the command reads the order
// after the pass, at the head the pass left, so a row a commit of the pass
// closed is read against the memo at the newest commit that wrote the record
// the pass answers (`chain-command-stages.ts#passPlaceOf`). What holds a row
// is `memo-hold.test.ts`'s. The step `memo` that `owed` prints before a check
// and the inspection over an open row of the head's memo stands here too, and
// the daemon's stop there in `chain-memo.test.ts`. No case starts an agent or reaches a remote.
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { chainStoppedSays } from "../src/daemon/chain/says";
import { ROWS_HOLD_UNTIL, inspectionRowsStop } from "../src/daemon/memo-hold";
import { batchRecordText } from "../src/daemon/comment-batch";
import { clean, closesBlock, commitFix, givenRound, memoOf, memoSaid } from "./chain-roles";
import { TODAY, commitAll, commitsAfterMain, head, write } from "./chain-work-item";
import { commandOn, commandWorld } from "./chain-command-run";
import { DIRECTORY, cleanups, finds, read } from "./chain-command-cases";
import { world } from "./worlds";

afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The repository on the cases' branch, built once, whose broad gate is `true`. */
const greetWork = world(() => commandWorld());

const MEMO = `${DIRECTORY}/gaps.md`;
const FREE = "seen on screen";
/** Row 1 closed in free text before the pass, and row 2 as `second` leaves it. */
const memo = (second: { closure?: string }): string => memoOf({ answerer: "the orchestrator", closure: FREE }, { answerer: "before the inspection", ...second });
const held = `the closing memo ${MEMO} holds a row out of its form: row 2 at line 13 was closed since the stage started, and its \`closure:\` line opens with neither opening of a closed row. In that form a closed row's \`closure:\` line opens with one of "ran \`<command>\` at \`<commit>\`", "recorded in \`<path>\`"`;

describe("the closing memo's rows at a pass in a pane", () => {
  const passes: [string, (on: Awaited<ReturnType<typeof commandOn>>) => Promise<void>][] = [
    ["fix-pass", async (on) => {
      const owed = await on.said(["owed"]);
      await on.said(["round", on.answer("round-1.md", finds(givenRound(read(owed.prompt))))]);
    }],
    ["comments", (on) => {
      const branch = { source: { kind: "branch" as const }, sides: { from: { commit: on.main }, to: "worktree" as const } };
      write(on.repo, `${DIRECTORY}/trail/comments/batch-1.md`, batchRecordText({ workItem: "1795388700-greet", batch: 1, sent: TODAY, head: head(on.repo), comments: [{ ...branch, path: "feature.txt", side: "new", first: 1, last: 1, lines: [{ kind: "added", text: "A greeting" }], text: "End the greeting with a full stop." }] }));
      commitAll(on.repo, "chore: record the person's line comments, batch 1");
      return Promise.resolve();
    }],
  ];

  it("`fix-pass` and `comments` refuse a row a commit of the pass closed in free text, and the next `owed` names it in the pass's prompt, where a row closed so before the pass is not held, and the same call records the pass once the row is spelt (S2, S4 and S5 of #1792)", async () => {
    for (const [pass, handed] of passes) {
      const on = await commandOn(cleanups, { world: greetWork });
      await on.said(["start"]);
      write(on.repo, MEMO, memo({}));
      commitAll(on.repo, "docs: write the closing memo");
      await handed(on);
      expect(read((await on.said(["owed"])).prompt), pass).not.toContain("Owlery would not commit this stage's record");
      const fix = commitFix(on.repo);
      write(on.repo, MEMO, memo({ closure: FREE }));
      const left = commitAll(on.repo, "docs: close the row");
      const call = [pass, on.answer(`${pass}.md`, closesBlock(1, `fixed ${fix}`)), "--by", "agent-crafter"];
      const refused = await on.run(call);
      expect([refused.code, refused.out, head(on.repo)], pass).toEqual([1, "", left]);
      expect(refused.err, pass).toContain(`${held}. Owlery commits the stage's record only once ${ROWS_HOLD_UNTIL}; `);
      expect(read((await on.said(["owed"])).prompt), pass).toContain(memoSaid(held, ROWS_HOLD_UNTIL));
      write(on.repo, MEMO, memo({ closure: `ran \`make\` at \`${fix.slice(0, 7)}\`: it passed` }));
      expect(await on.said(call), pass).toMatchObject({ recorded: pass });
      expect(commitsAfterMain(on.repo).at(-1)?.paths, pass).toContain(MEMO);
    }
  });
});

describe("the closing memo's open rows before the gate and the inspection in a pane", () => {
  it("`owed` prints the step `memo` with the daemon's sentence in place of the gate and of the inspection, and `gate` refuses with it and runs nothing, until the mend is committed, which owes no round and no second gate (S6, S7 and S12 of #1792)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    await on.said(["start"]);
    const round = await on.said(["owed"]);
    await on.said(["round", on.answer("round-1.md", clean(givenRound(read(round.prompt))))]);
    /** Commits the memo with the row unspelt, reads the stop, mends it uncommitted and then in a commit, and gives the step owed then. */
    const stopsAt = async (before: "gate" | "inspection", unspelt: string) => {
      write(on.repo, MEMO, memoOf({ answerer: unspelt }));
      const at = commitAll(on.repo, "docs: write the closing memo");
      const why = await inspectionRowsStop({ worktree: on.repo, directory: join(on.repo, DIRECTORY), head: at });
      const stop = { step: "memo", before, round: 1, says: chainStoppedSays(why ?? "the memo stops nothing") };
      expect(await on.said(["owed"])).toEqual(stop);
      if (before === "gate") expect(await on.run(["gate"])).toEqual({ code: 1, out: "", err: `${stop.says}\n` });
      write(on.repo, MEMO, memoOf({ answerer: `the broad gate: ${before}` }));
      expect(await on.said(["owed"])).toEqual(stop);
      expect(head(on.repo)).toBe(at);
      commitAll(on.repo, "docs: spell the closing memo's row");
      return on.said(["owed"]);
    };
    expect(await stopsAt("gate", "the orchestrator")).toEqual({ step: "gate", round: 1, head: head(on.repo), check: "broad gate" });
    await on.said(["gate"]);
    expect(await stopsAt("inspection", "before the inspection")).toMatchObject({ step: "inspection", round: 1, commit: head(on.repo) });
  });
});
