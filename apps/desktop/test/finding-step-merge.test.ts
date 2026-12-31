// layer: daemon
// A merge the person delegated over a record that holds the steps of findings
// (`src/shared/finding-step.ts`): none of them holds it, by the branch's head or
// by the worktree, and what holds it beside them still does. The cases run on
// the world of `heavy-merge-cases.ts` with its stand-in for `gh`; what is
// counted of the two records stands in `pull-request-watch.test.ts`.
import { rmSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { withDecision, withStep, withStepTaken } from "../src/daemon/decision-record-text";
import { type At, DECISION, UNREAD_1, committed } from "./heavy-merge-cases";
import { REFUSES, signsThrough } from "./signing-program";
import { CASE_MS } from "./waits";

describe("a delegated merge over a record that holds findings met outside the work", () => {
  // The steps of findings, one a stage would have the person file and one it keeps, stand in the head's record (#2015 S7).
  const FOUND = ["File an issue for a finding outside this work: The archive loses a line.", "Kept in the list, a finding outside this work: The list is slow to open."].reduce((text, does) => withStep(text, { does, how: "Archive twice.", grounds: "Owlery sorted it.", by: "crafter" }), "");
  it.each<[string, boolean, (at: At) => void]>([
    ["holds the same", false, () => undefined],
    ["is missing", false, ({ record }) => rmSync(record)],
    ["holds them taken, in a repository whose signing program refuses the commit", true, ({ record, folder }) => (signsThrough(folder, REFUSES), writeFileSync(record, withStepTaken(withStepTaken(FOUND, 1), 2)))],
  ])("goes out over a head whose record holds two findings outside the work, where the worktree's record %s (#2015 S7)", async (_what, refused, change) => {
    const w = await committed(["running-2"], (record) => writeFileSync(record, FOUND));
    change(w.at);
    const c = await w.window({ wordRetryMs: CASE_MS });
    // A merge judged while the commit Owlery owes the record is tried says that Owlery makes it, and the next judgment comes
    // with the next read of GitHub. So where the commit is refused, the lists are asked for once they say that it was.
    if (refused) await c.until(() => (c.workItem(w.first.id)?.wordOwed?.waits === "retry" ? true : undefined));
    expect(await c.asked({ type: "readLists", requestId: 1 })).toEqual({ type: "done", requestId: 1 });
    await c.until(() => (w.merges().length === 1 ? true : undefined));
  });

  it("waits for the heavy decision alone over a head that holds it beside two findings outside the work, and goes out once it is read (#2015 S7)", async () => {
    const w = await committed(["running-2"], (record) => writeFileSync(record, withDecision(FOUND, DECISION)));
    const c = await w.window();
    expect(await c.asked({ type: "readLists", requestId: 1 })).toEqual({ type: "done", requestId: 1 });
    expect([w.hold(c), w.merges()]).toEqual([{ personHold: "read", held: UNREAD_1 }, []]);
    w.read(c);
    await c.until(() => (w.merges().length === 1 ? true : undefined));
  });
});
