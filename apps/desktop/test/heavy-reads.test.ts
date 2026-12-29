// layer: logic
// Which heavy decisions the person read (`src/daemon/heavy-reads.ts`, #548):
// what a report adds, what a decision's mark says after it, what a later
// store reads back, and what the lists carry of the hold on an unread one.
// What the store does with a file it does not read stands in
// `state-file-stores.test.ts`, and the merge it holds in
// `heavy-reads-merge.test.ts`.
import { chmodSync, existsSync, mkdtempSync, readFileSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { heavyUnreadSays, recordHoldOf, recordRefusedSays, reversalUnansweredSays } from "../src/daemon/chain/says";
import { LAST_READ_FAILED } from "../src/shared/merge-left";
import { HEAVY_READS_FILE, HeavyReads, holdShown } from "../src/daemon/heavy-reads";
import type { Decision } from "../src/shared/protocol-decisions";
import type { PullRequest } from "../src/shared/protocol-github";
import { removeFolder } from "./remove-folder";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

function runFolder(): string {
  const runDir = mkdtempSync(join(tmpdir(), "owlery-heavy-reads-"));
  cleanups.push(() => {
    chmodSync(runDir, 0o700);
    removeFolder(runDir);
  });
  return runDir;
}

const heavy = (id: number, more: Partial<Decision> = {}): Decision => ({ id, kind: "chosen", says: `Decision ${String(id)}.`, grounds: "The frame names none.", by: "crafter", state: "decided", reversal: null, landed: null, since: null, heavy: "A later change moves every draft.", ...more });
const reportOf = ({ id, says, heavy }: Decision) => ({ id, says, heavy });
/** Whether each decision given is marked read, or undefined for one that carries no mark. */
const marks = (reads: HeavyReads, workItemId: number, ...decisions: Decision[]) => reads.marked(workItemId, decisions).map(({ read }) => read);

describe("the record of the heavy decisions the person read", () => {
  it("marks each heavy decision with whether a report named it, for its own work item alone, and gives no mark to one that is not heavy (H3)", () => {
    const reads = new HeavyReads(undefined);
    const light = heavy(3, { heavy: null });
    const old = heavy(4);
    delete old.heavy;
    expect(reads.record(7, [heavy(1), heavy(2), light], [reportOf(heavy(1))])).toBe(true);
    expect(marks(reads, 7, heavy(1), heavy(2), light, old)).toEqual([true, false, undefined, undefined]);
    expect(marks(reads, 8, heavy(1))).toEqual([false]);
  });

  it("reads a decision as unread once either of its texts changed, and keeps the read of the text that stood (S10)", () => {
    const reads = new HeavyReads(undefined);
    reads.record(7, [heavy(1)], [reportOf(heavy(1))]);
    expect(marks(reads, 7, heavy(1, { says: "Another." }), heavy(1, { heavy: "Another cost." }), heavy(1))).toEqual([false, false, true]);
    reads.record(7, [heavy(1, { says: "Another." })], [reportOf(heavy(1, { says: "Another." }))]);
    expect(marks(reads, 7, heavy(1, { says: "Another." }), heavy(1))).toEqual([true, true]);
  });

  it("records nothing of a report whose texts are not the record's, that names a decision the record does not hold, or one that is not heavy or no longer stands as made, of a second report, or of what is no report (S10, S11, S18)", () => {
    const runDir = runFolder();
    const reads = new HeavyReads(runDir);
    const stands = [heavy(1), heavy(2, { heavy: null }), heavy(3, { state: "reversed" })];
    const nothing: unknown[] = [[], undefined, "all", [null, 5, { id: 1 }, { id: "1", says: "Decision 1.", heavy: 2 }], [reportOf(heavy(1, { says: "Another." }))], [reportOf(heavy(1, { heavy: "Another." }))], [reportOf(heavy(9))], [reportOf(heavy(2)), { ...reportOf(heavy(2)), heavy: null }], [reportOf(heavy(3))]];
    expect(nothing.map((reported) => reads.record(7, stands, reported))).toEqual(nothing.map(() => false));
    expect(reads.record(7, [], [reportOf(heavy(1))])).toBe(false);
    expect(existsSync(join(runDir, HEAVY_READS_FILE))).toBe(false);
    expect([reads.record(7, stands, [reportOf(heavy(1)), reportOf(heavy(1))]), reads.record(7, stands, [reportOf(heavy(1))])]).toEqual([true, false]);
    expect(JSON.parse(readFileSync(join(runDir, HEAVY_READS_FILE), "utf8"))).toEqual({ workItems: [{ id: 7, decisions: [reportOf(heavy(1))] }] });
  });

  it("is read back by a later daemon from a file the user alone can read, and holds nothing of a work item let go of", () => {
    const runDir = runFolder();
    const reads = new HeavyReads(runDir);
    for (const id of [7, 8]) reads.record(id, [heavy(1)], [reportOf(heavy(1))]);
    expect(statSync(join(runDir, HEAVY_READS_FILE)).mode & 0o777).toBe(0o600);
    const later = new HeavyReads(runDir);
    expect([marks(later, 7, heavy(1)), marks(later, 8, heavy(1))]).toEqual([[true], [true]]);
    later.drop(new Set([7]));
    const last = new HeavyReads(runDir);
    expect([marks(last, 7, heavy(1)), marks(last, 8, heavy(1))]).toEqual([[false], [true]]);
  });

  it("keeps a read whose write failed until the daemon ends, says so in the log, and a later daemon reads the decision as unread (S12)", () => {
    const runDir = runFolder();
    const reads = new HeavyReads(runDir);
    const said = vi.spyOn(console, "error").mockImplementation(() => undefined);
    cleanups.push(() => said.mockRestore());
    chmodSync(runDir, 0o500);
    expect(reads.record(7, [heavy(1)], [reportOf(heavy(1))])).toBe(true);
    expect(marks(reads, 7, heavy(1))).toEqual([true]);
    expect(said.mock.calls.map(([text]) => String(text).startsWith("the heavy decisions read were not written: "))).toEqual([true]);
    expect(marks(new HeavyReads(runDir), 7, heavy(1))).toEqual([false]);
  });
});

describe("the hold on an unread heavy decision as the lists carry it (H5, S22)", () => {
  const PULL: PullRequest = { number: 12, url: "https://github.com/o/r/pull/12", state: "open", head: "a".repeat(40), pushed: "a".repeat(40), checks: "passed", list: [], listCount: 0, readAt: 10, failure: null };
  /** The hold as the store keeps it, whose sentence is as old as the last read of GitHub. */
  const RECORDED: PullRequest = { ...PULL, personHold: "read", held: "An old sentence.", recordHold: {} };
  const of = (more: Partial<Parameters<typeof holdShown>[1]> = {}): Parameters<typeof holdShown>[1] => ({ decisions: [], steps: [], unread: [], ...more });

  it("says after the hold as the store has it now what the last read that failed said, and says nothing of it once the hold is over (#2016, S9)", () => {
    const failed = `${LAST_READ_FAILED}git failed.`;
    const kept: PullRequest = { ...RECORDED, held: `An old sentence.${failed}` };
    expect(holdShown(kept, of({ decisions: [heavy(1, { read: false })] }))).toEqual({ ...PULL, personHold: "read", held: `${heavyUnreadSays({ heavy: 1, steps: 0 })}${failed}` });
    expect(holdShown(kept, of())).toEqual(PULL);
  });

  it("carries the hold and its sentence while one stands unread, and neither once each is read or no longer stands as made", () => {
    expect(holdShown(RECORDED, of({ decisions: [heavy(1, { read: true }), heavy(2, { read: false })] }))).toEqual({ ...PULL, personHold: "read", held: heavyUnreadSays({ heavy: 1, steps: 0 }) });
    for (const decisions of [[heavy(1, { read: true })], [heavy(1, { read: false, state: "reversed" })], []]) expect(holdShown(RECORDED, of({ decisions }))).toEqual(PULL);
  });

  it("carries the hold on a refused line of the record while one stands, and neither it nor its sentence once none does (S26)", () => {
    expect(holdShown(RECORDED, of({ unread: [{ line: 3, why: "No line." }] }))).toEqual({ ...PULL, personHold: "record", held: recordRefusedSays([{ line: 3, why: "No line." }]) });
    for (const unread of [[], [{ line: 3, why: "A route.", file: "routing.md" as const }]]) expect(holdShown(RECORDED, of({ unread }))).toEqual(PULL);
  });

  it("says the counts of the record as it stands at the send, and not those of the watch's last read of GitHub (round 1)", () => {
    const step = { id: 1, does: "Publish the page.", how: "`pnpm run deploy`", grounds: "None.", by: "crafter", state: "left" as const, since: null };
    const filing = { ...step, id: 3, does: "File one follow-up issue for each open `should` of round 1 that goes to one: round-1#2.", by: "owlery" };
    const findings = ["File an issue for a finding outside this work: A line is lost.", "Kept in the list, a finding outside this work: A list is slow."].map((does, at) => ({ ...step, id: 4 + at, does }));
    // One read of two, a step besides, those that hold a finding, which hold nothing, a step marked taken that no commit holds yet, and what the head alone holds.
    expect(holdShown({ ...RECORDED, recordHold: { marked: 1, apart: "The head's." } }, of({ decisions: [heavy(1, { read: true }), heavy(2, { read: false })], steps: [step, { ...step, id: 2, state: "taken" }, filing, ...findings] }))).toEqual({ ...PULL, personHold: "read", held: `${heavyUnreadSays({ heavy: 1, steps: 1 })} ${recordHoldOf({ heavy: 0, steps: 1, marked: 1, refused: [] })!.held} The head's.` });
    expect(holdShown({ ...RECORDED, recordHold: { apart: "The head's." } }, of())).toEqual({ ...PULL, personHold: "record", held: "The head's." });
    const reversed = holdShown({ ...RECORDED, recordHold: { reversed: 1 } }, of());
    expect([reversed?.held, reversed?.personHold]).toEqual([recordHoldOf({ heavy: 0, steps: 0, refused: [], reversed: 1 })!.held, undefined]);
    // A step left is the person's to take, and the next list drops the mark once they marked it taken, though no commit holds the mark yet (#2017, round 2).
    // A reversal the head holds is the person's hold, and what the worktree shows does not end it.
    expect(holdShown({ ...RECORDED, recordHold: { unanswered: 1 } }, of())).toEqual({ ...PULL, personHold: "reversal", heldForPerson: true, held: reversalUnansweredSays(1) });
    const waits = { ...RECORDED, heldForPerson: true as const, recordHold: {} };
    expect([holdShown(waits, of({ steps: [step] })), holdShown(waits, of({ steps: [{ ...step, state: "taken" }] })), holdShown({ ...waits, recordHold: { marked: 1 } }, of())].map((shown) => [shown?.personHold, shown?.heldForPerson])).toEqual([["step", true], [undefined, undefined], [undefined, undefined]]);
    // The person's read and the record's mending come before the step, and a step that holds a finding holds nothing (#2016, H1).
    expect([of({ steps: [step], decisions: [heavy(1, { read: false })] }), of({ steps: [step], unread: [{ line: 3, why: "No line." }] }), of({ steps: [filing, ...findings] })].map((record) => holdShown(waits, record)?.personHold)).toEqual(["read", "record", undefined]);
  });

  it("carries every other hold as it stands", () => {
    for (const other of [null, PULL, { ...PULL, held: "A hold." }, { ...PULL, personHold: "call" as const, held: "Refused." }]) expect(holdShown(other, of({ decisions: [heavy(1, { read: true })] }))).toBe(other);
  });
});
