// layer: logic
// The watch of a work item's pull request, decided from what the watch's
// subject reads (`src/daemon/pull-request-watch.ts`): which work items it
// follows, whether a read rewrites the body for the head GitHub holds, the
// sentence it stores where that rewrite was owed and did not go, what of
// the record the person has still to read or take before a merge, and what a
// read does with `chain/pull-request.ts#mergeOwed`'s answer and the merge it
// asked before. Each case gives the functions what the subject reads, notes
// each read a function asks for where the order is the fact, and reads what
// they answer; none starts a command. `mergeOwed`'s own arms stand in its
// cases. The cases that run the watch end to end through a daemon, and the
// order of its reads of git and `gh`, its merge, its rewrite and its store,
// stand in `chain-pull-request-merge.test.ts`, `daemon-pull-request.test.ts` and
// `daemon-open-pull-request.test.ts`, and the look for the pull request of a
// work item that stores none in `pull-request-find.test.ts`.
import { describe, expect, it } from "vitest";
import type { Inspection } from "../src/shared/protocol-chain";
import type { Decision, LeftStep } from "../src/shared/protocol-decisions";
import { LAST_READ_FAILED } from "../src/shared/merge-left";
import type { PersonHold, PullRequest, PullRequestCheck } from "../src/shared/protocol-github";
import { readDecisionRecord, withDecision, withReversal, withStep, withStepTaken } from "../src/daemon/decision-record-text";
import type { MergeReads } from "../src/daemon/chain/pull-request";
import { withPersonsReversal } from "../src/daemon/chain/reversal-answers";
import { type HeadBeside, headApartSays, recordHoldOf } from "../src/daemon/chain/says";
import { ASKED_OPEN_SAYS, LET_GO_SAYS, TOOK_SAYS, UNKNOWN_SAYS } from "../src/daemon/merge-end";
import { type RewriteReads, type UnreadReads, type WatchReads, type WatchedItem, READS_AGAIN, askInQueue, endedBefore, mergeChosen, mergeTurn, owesMerge, readsEnded, rewriteFailureSays, rewriteOf, tookBefore, unreadBeforeMerge, unreadHourSays, unreadStands, unrewrittenSays, watches, withFailedRead, withNoJudgment } from "../src/daemon/pull-request-watch";
import { ENDED, RETURNED } from "./returned-record";

const BRANCH = "owlery/login";
const SENT = "a".repeat(40);
const PUSHED = "c".repeat(40);
const DIRECTORY = "/worktrees/login/agentory/threads/1795925900-login";
const ITEM: WatchedItem = { id: 7, archivedAt: null, route: null, pullRequest: { state: "open" } };
const CLEARED: Inspection = { state: "cleared", commit: "b".repeat(40), why: null };

/** What the watch reads beside the store, as the subject would read it, with each read it asks for noted in `read` as its name and the id. */
const watchReads = (read: string[], given: { chainRuns?: readonly number[]; merges?: readonly number[] } = {}): WatchReads => ({
  chainRuns: (id) => (read.push(`chainRuns ${String(id)}`), (given.chainRuns ?? []).includes(id)),
  reading: (id) => (read.push(`reading ${String(id)}`), (given.merges ?? []).includes(id) ? { route: { route: "whole", destination: "merge" } } : { route: { route: "whole", destination: "pull-request" } }),
});

describe("which work items the watch follows", () => {
  it("takes the merge as the person's choice only where the stored route's destination is the merge", () => {
    expect([mergeChosen({ route: { destination: "merge" } }), mergeChosen({ route: { destination: "pull-request" } }), mergeChosen({ route: { destination: null } }), mergeChosen({ route: null })]).toEqual([true, false, false, false]);
  });

  it("owes a merge the person chose without reading the branch, or one the last read of the branch found the routing delegates, and none where that read found another route, none or no reading", () => {
    const read: string[] = [];
    expect(owesMerge({ id: 7, route: { destination: "merge" } }, watchReads(read))).toBe(true);
    expect(read).toEqual([]);
    expect(owesMerge({ id: 7, route: { destination: "pull-request" } }, watchReads(read, { merges: [7] }))).toBe(true);
    expect(owesMerge({ id: 7, route: null }, watchReads(read))).toBe(false);
    expect(read).toEqual(["reading 7", "reading 7"]);
    expect([owesMerge({ id: 7, route: null }, { reading: () => undefined }), owesMerge({ id: 7, route: null }, { reading: () => ({ route: null }) })]).toEqual([false, false]);
  });

  it("reads an open pull request whose work item is not archived and whose chain does not run, without asking whether it owes a merge", () => {
    const read: string[] = [];
    expect(watches(ITEM, watchReads(read))).toBe(true);
    expect(read).toEqual(["chainRuns 7"]);
  });

  it("reads no work item that is archived, before it asks whether its chain runs, and none whose chain runs, since its pull request stage stores a newer pull request", () => {
    const read: string[] = [];
    expect(watches({ ...ITEM, archivedAt: 1 }, watchReads(read))).toBe(false);
    expect(read).toEqual([]);
    expect(watches(ITEM, watchReads(read, { chainRuns: [7] }))).toBe(false);
    expect(read).toEqual(["chainRuns 7"]);
  });

  it("reads no stored pull request that is merged or closed, though the work item owes a merge", () => {
    const read: string[] = [];
    for (const state of ["merged", "closed"] as const) expect(watches({ ...ITEM, route: { destination: "merge" }, pullRequest: { state } }, watchReads(read)), state).toBe(false);
  });

  it("follows no work item that stores no pull request, though it owes a merge, and asks nothing of its branch's reading, since the look takes it (P3)", () => {
    const read: string[] = [];
    expect(watches({ ...ITEM, pullRequest: null }, watchReads(read, { merges: [7] }))).toBe(false);
    expect(read).toEqual(["chainRuns 7"]);
  });
});

describe("whether a read of the watch rewrites the body for the head GitHub holds", () => {
  /** The reads a rewrite takes, the branch's last reading at the head the person pushed with a cleared inspection, and no failed rewrite, with each read of the directory noted in `read`. */
  const rewriteReads = (read: string[], given: Partial<Omit<RewriteReads, "directory">> & { directory?: string | null } = {}): RewriteReads => ({
    reading: "reading" in given ? given.reading : { head: PUSHED, inspection: CLEARED },
    failed: given.failed,
    now: given.now ?? 1_000,
    restMs: given.restMs ?? 200,
    directory: (branch) => (read.push(`directory ${branch}`), given.directory === undefined ? DIRECTORY : given.directory),
  });
  const read = { state: "open", head: PUSHED, pushed: SENT } as const;

  it("rewrites an open pull request at a head the person pushed that the branch's last reading holds cleared, with the branch and the directory it reads last", () => {
    const reads: string[] = [];
    expect(rewriteOf(read, BRANCH, rewriteReads(reads))).toEqual({ branch: BRANCH, directory: DIRECTORY });
    expect(reads).toEqual([`directory ${BRANCH}`]);
  });

  it("rewrites the body of an open pull request the look found, whose stored pushed is the empty string, at the head the branch's last reading holds cleared (#1463)", () => {
    const reads: string[] = [];
    expect(rewriteOf({ ...read, pushed: "" }, BRANCH, rewriteReads(reads))).toEqual({ branch: BRANCH, directory: DIRECTORY });
    // A found head that is no cleared one stays unwritten, and reads no directory.
    expect(rewriteOf({ ...read, pushed: "" }, BRANCH, rewriteReads(reads, { reading: { head: PUSHED, inspection: null } }))).toBeNull();
    expect(reads).toEqual([`directory ${BRANCH}`]);
  });

  it("rewrites no body of a pull request it read closed or merged at a cleared head the person pushed, and reads no directory", () => {
    const reads: string[] = [];
    for (const state of ["closed", "merged"] as const) expect(rewriteOf({ ...read, state }, BRANCH, rewriteReads(reads)), state).toBeNull();
    expect(reads).toEqual([]);
  });

  it("rewrites no body at the head the daemon sent, and none of a work item with no branch", () => {
    const reads: string[] = [];
    expect(rewriteOf({ ...read, head: SENT }, BRANCH, rewriteReads(reads, { reading: { head: SENT, inspection: CLEARED } }))).toBeNull();
    expect(rewriteOf(read, null, rewriteReads(reads))).toBeNull();
    expect(reads).toEqual([]);
  });

  it("rewrites no body where the branch's last reading is at another head, holds no inspection there or a lapsed one, or the daemon holds no reading", () => {
    const reads: string[] = [];
    const lapsed: Inspection = { state: "lapsed", commit: PUSHED, why: "A commit lapsed it." };
    for (const reading of [{ head: SENT, inspection: CLEARED }, { head: PUSHED, inspection: null }, { head: PUSHED, inspection: lapsed }, undefined]) expect(rewriteOf(read, BRANCH, rewriteReads(reads, { reading }))).toBeNull();
    expect(reads).toEqual([]);
  });

  it("tries a head whose rewrite failed again only once the rest wait has passed since the failure, and a head other than the failed one at once", () => {
    const reads: string[] = [];
    expect(rewriteOf(read, BRANCH, rewriteReads(reads, { failed: { head: PUSHED, at: 900 }, now: 1_099, restMs: 200 }))).toBeNull();
    expect(reads).toEqual([]);
    expect(rewriteOf(read, BRANCH, rewriteReads(reads, { failed: { head: PUSHED, at: 900 }, now: 1_100, restMs: 200 }))).toEqual({ branch: BRANCH, directory: DIRECTORY });
    expect(rewriteOf(read, BRANCH, rewriteReads(reads, { failed: { head: SENT, at: 900 }, now: 901, restMs: 200 }))).toEqual({ branch: BRANCH, directory: DIRECTORY });
    expect(reads).toEqual([`directory ${BRANCH}`, `directory ${BRANCH}`]);
  });

  it("rewrites no body where the worktree holds no directory of its records for the branch", () => {
    const reads: string[] = [];
    expect(rewriteOf(read, BRANCH, rewriteReads(reads, { directory: null }))).toBeNull();
    expect(reads).toEqual([`directory ${BRANCH}`]);
  });
});

describe("the sentence a read stores where the rewrite it owed at GitHub's head did not go", () => {
  const read = { state: "open", head: PUSHED, pushed: SENT } as const;
  const reads = (given: Partial<Parameters<typeof unrewrittenSays>[2]> = {}): Parameters<typeof unrewrittenSays>[2] => ({ reading: "reading" in given ? given.reading : { head: PUSHED, inspection: CLEARED }, failed: given.failed, now: given.now ?? 1_000, restMs: given.restMs ?? 200 });
  const head = "Owlery did not rewrite the pull request's body for its head on GitHub, `ccccccc`:";

  it("names GitHub's head by its first seven characters and says why: a failed step with gh's first line and one full stop, no directory, or how many open pull requests GitHub lists of the branch it names (S1 to S3)", () => {
    expect(rewriteFailureSays(PUSHED, { failed: new Error("gh pr edit exited with code 1: GraphQL: something went wrong.") })).toBe(`${head} gh pr edit exited with code 1: GraphQL: something went wrong.`);
    expect(rewriteFailureSays(PUSHED, { directory: null })).toBe(`${head} the worktree holds no one directory of the work item's records that names the branch.`);
    expect(rewriteFailureSays(PUSHED, { listed: 2, branch: BRANCH })).toBe(`${head} GitHub lists 2 open pull requests of the branch \`${BRANCH}\`, and Owlery rewrites the body only where it lists one.`);
    expect(rewriteFailureSays(PUSHED, { listed: 0, branch: BRANCH })).toBe(`${head} GitHub lists no open pull request of the branch \`${BRANCH}\`, and Owlery rewrites the body only where it lists one.`);
  });

  it("stores none where the read owes no rewrite at GitHub's head: a pull request not open, the head the daemon sent, no branch, and a reading at another head, with no cleared inspection or none (S4)", () => {
    for (const state of ["closed", "merged"] as const) expect(unrewrittenSays({ ...read, state }, BRANCH, reads()), state).toBeUndefined();
    expect(unrewrittenSays({ ...read, head: SENT }, BRANCH, reads({ reading: { head: SENT, inspection: CLEARED } }))).toBeUndefined();
    expect(unrewrittenSays(read, null, reads())).toBeUndefined();
    for (const reading of [{ head: SENT, inspection: CLEARED }, { head: PUSHED, inspection: null }, undefined]) expect(unrewrittenSays(read, BRANCH, reads({ reading }))).toBeUndefined();
  });

  it("stores the failed try's sentence again within its rest wait at the same head, and otherwise the sentence of a worktree with no directory, the one other way rewriteOf gives none (S1, S2)", () => {
    const failed = { head: PUSHED, at: 900, says: "The try's own sentence." };
    expect(unrewrittenSays(read, BRANCH, reads({ failed, now: 1_099 }))).toBe("The try's own sentence.");
    expect(unrewrittenSays(read, BRANCH, reads({ failed, now: 1_100 }))).toBe(`${head} the worktree holds no one directory of the work item's records that names the branch.`);
    expect(unrewrittenSays(read, BRANCH, reads({ failed: { ...failed, head: SENT }, now: 901 }))).toBe(`${head} the worktree holds no one directory of the work item's records that names the branch.`);
  });
});

describe("what of the record the person has still to read or take before a merge", () => {
  const RECORD = "agentory/threads/1-item/decisions.md";
  const decision = (id: number, more: Partial<Decision> = {}): Pick<Decision, "id" | "says" | "state" | "heavy" | "read"> => ({ id, says: `Decision ${String(id)}.`, state: "decided", heavy: "A record format.", ...more });
  const given = (more: Partial<UnreadReads> = {}): UnreadReads => ({ read: { decisions: [], steps: [], unread: [] }, committed: null, text: null, branch: BRANCH, path: RECORD, holds: () => false, ...more });
  const step = { does: "Publish the page.", how: "`pnpm run deploy`", grounds: "A publication leaves the machine.", by: "crafter" };

  it("counts each heavy decision that stands decided and is not marked read, one with no mark among them, and none that is read, is not heavy or no longer stands decided", () => {
    const decisions = [decision(7, { read: true }), decision(8, { read: false }), decision(1), decision(2, { heavy: null }), decision(3, { heavy: undefined }), decision(4, { state: "reversed" }), decision(5, { state: "applied" }), decision(6)];
    expect(unreadBeforeMerge(given({ read: { decisions, steps: [], unread: [] } }))).toEqual({ heavy: 3, steps: 0, refused: [] });
  });

  it("gives each line of decisions.md the reader refused, each fence it names as one that is no block, and none of routing.md (#548, S25)", () => {
    const refused = [{ line: 3, why: "a fence" }, { line: 9, why: "the decision block holds no `decided:` line" }];
    expect(unreadBeforeMerge(given({ read: { decisions: [], steps: [], unread: [...refused, { line: 5, why: "a route", file: "routing.md" }] } }))).toEqual({ heavy: 0, steps: 0, refused });
  });

  it("counts each step that stands left, and none that is taken", () => {
    expect(unreadBeforeMerge(given({ read: { decisions: [], steps: [{ ...step, state: "left" }, { ...step, state: "taken" }, { ...step, state: "left" }], unread: [] } }))).toEqual({ heavy: 0, steps: 2, refused: [] });
  });

  it("counts as left a step the worktree's record holds taken that the record at the head holds left or does not hold, and none the head holds taken too", () => {
    const left = withStep("", step);
    const taken = withStepTaken(left, 1);
    expect(unreadBeforeMerge(given({ committed: left, text: taken }))).toEqual({ heavy: 0, steps: 1, refused: [], marked: 1 });
    expect(unreadBeforeMerge(given({ committed: null, text: taken }))).toEqual({ heavy: 0, steps: 1, refused: [], marked: 1 });
    expect(unreadBeforeMerge(given({ committed: taken, text: taken }))).toEqual({ heavy: 0, steps: 0, refused: [] });
    // The step marked taken in the worktree counts once beside the steps the daemon last read left.
    expect(unreadBeforeMerge(given({ read: { decisions: [], steps: [{ ...step, state: "taken" }, { ...step, state: "left" }], unread: [] }, committed: left, text: taken }))).toEqual({ heavy: 0, steps: 2, refused: [], marked: 1 });
  });

  it("counts no step that files follow-up issues, left or marked taken with no commit yet, and still counts every other step and the heavy decisions beside it (#1790 S9)", () => {
    const filing = { does: "File one follow-up issue for each open `should` of round 1 that goes to one: round-1#2.", how: "File an issue.", grounds: "Filing an issue leaves the machine.", by: "owlery" };
    expect(unreadBeforeMerge(given({ read: { decisions: [], steps: [{ ...filing, state: "left" }], unread: [] } }))).toEqual({ heavy: 0, steps: 0, refused: [] });
    expect(unreadBeforeMerge(given({ read: { decisions: [decision(1)], steps: [{ ...filing, state: "left" }, { ...step, state: "left" }], unread: [] } }))).toEqual({ heavy: 1, steps: 1, refused: [] });
    // Step 1 files the issues and step 2 publishes the page: the mark of the first holds nothing, and the mark of the second holds the merge until a commit holds it.
    const both = withStep(withStep("", filing), step);
    expect(unreadBeforeMerge(given({ committed: both, text: withStepTaken(both, 1) }))).toEqual({ heavy: 0, steps: 0, refused: [] });
    expect(unreadBeforeMerge(given({ committed: both, text: withStepTaken(withStepTaken(both, 1), 2) }))).toEqual({ heavy: 0, steps: 1, refused: [], marked: 1 });
  });

  // Every way the two records can differ on the step of a finding, beside each thing that holds the merge (#2015 S7).
  const FINDINGS = ["File an issue for a finding outside this work: The archive loses a line.", "Kept in the list, a finding outside this work: The list is slow to open.", "Kept in the list, each open `should` of round 1 that costs a convenience: round-1#2."];
  it.each(FINDINGS)("holds nothing by either record on the step of a finding, `%s`, and still counts what holds the merge beside it (#2015 S7)", (does) => {
    const finding = { ...step, does };
    const left = withStep("", finding);
    const fence = "\n````aicd\ndecision: 9 local\n````\n";
    const none = { heavy: 0, steps: 0, refused: [] };
    const read = (text: string): UnreadReads["read"] => ({ decisions: [], steps: readDecisionRecord(text).steps, unread: [] });
    const records: [string | null, string | null][] = [[left, left], [null, left], [left, withStepTaken(left, 1)], [null, withStepTaken(left, 1)], [withStepTaken(left, 1), left], [left, null], [left, ""]];
    for (const [committed, text] of records) expect(unreadBeforeMerge(given({ read: text === null ? undefined : read(text), committed, text })), JSON.stringify([committed, text])).toEqual(none);
    // Beside a heavy decision nobody read, another step, and a line that was not read, each at the head and in the worktree, and each at the head alone.
    const all = `${withStep(withStep(held, finding), step)}${fence}`;
    const [first, second] = readDecisionRecord(all).steps.map(({ id }) => id) as [number, number];
    const taken = withStepTaken(withStepTaken(all, first), second);
    const [refused] = readDecisionRecord(all).notices as [{ line: number; why: string }];
    const gives = (steps: LeftStep[], text: string | null): UnreadReads => given({ read: { decisions: shown, steps, unread: [refused] }, committed: all, text });
    expect(unreadBeforeMerge(gives(readDecisionRecord(all).steps, all))).toEqual({ heavy: 1, steps: 1, refused: [refused], apart: headApartSays(beside("unread"), { heavy: 0, steps: 0, refused: 1 }) });
    expect(unreadBeforeMerge(gives(readDecisionRecord(taken).steps, taken))).toEqual({ heavy: 1, steps: 1, marked: 1, refused: [refused], apart: headApartSays(beside("unread"), { heavy: 0, steps: 0, refused: 1 }) });
    expect(unreadBeforeMerge(given({ committed: all }))).toEqual({ ...none, apart: headApartSays(beside("gone"), { heavy: 1, steps: 1, refused: 1 }) });
    // A step at the head that holds the merge is not answered for by a finding the worktree holds under its number.
    for (const text of [left, withStepTaken(left, 1)]) expect(unreadBeforeMerge(given({ read: read(text), committed: withStep("", step), text }))).toEqual({ ...none, apart: headApartSays(beside("read"), { heavy: 0, steps: 1, refused: 0 }) });
  });

  // One rule says which marks a merge waits for, for the count here and for what the lists say of a refused commit (#2180, A32).
  it("counts the reversal alone where the person reversed a returned decision again, whether its step was taken with it or before, and beside it a step they did mark taken", () => {
    const again = withPersonsReversal(RETURNED, 1, "Sign them with the key of the other Mac.");
    const counts = unreadBeforeMerge(given({ committed: RETURNED, text: again }));
    expect(counts).toEqual({ heavy: 0, steps: 0, refused: [], reversed: 1 });
    expect(recordHoldOf(counts)?.held).toBe('Owlery holds the merge until a commit holds your reversal of 1 decision. Owlery makes that commit itself. That commit lapses the inspection, so press "New inspection" after it.');
    expect(unreadBeforeMerge(given({ committed: RETURNED, text: withPersonsReversal(ENDED, 1, "Sign them after all.") }))).toEqual(counts);
    // The mark alone, with no reversal said again, is the person's word on that step.
    expect(unreadBeforeMerge(given({ committed: RETURNED, text: ENDED }))).toEqual({ heavy: 0, steps: 1, refused: [], marked: 1 });
    const beside = withStep(RETURNED, step);
    expect(unreadBeforeMerge(given({ committed: beside, text: withStepTaken(withPersonsReversal(beside, 1, "Sign them."), 3) }))).toEqual({ heavy: 0, steps: 1, refused: [], marked: 1, reversed: 1 });
  });

  it("counts no step as marked where the worktree holds no record, and nothing where the daemon read no record", () => {
    expect(unreadBeforeMerge(given({ committed: withStepTaken(withStep("", step), 1), text: null }))).toEqual({ heavy: 0, steps: 0, refused: [] });
    expect(unreadBeforeMerge(given({ read: undefined }))).toEqual({ heavy: 0, steps: 0, refused: [] });
  });

  // The merge takes the head and the person reads the worktree, so a state of the worktree's record never answers for the head's (#548, round 1).
  const HEAVY = { kind: "local", decided: "The drafts go to a file.", grounds: "None.", heavy: "A record format.", by: "crafter" } as const;
  const held = withDecision("", HEAVY);
  const shown = [decision(1, { says: HEAVY.decided, heavy: HEAVY.heavy })];
  const beside = (file: HeadBeside["file"]): HeadBeside => ({ branch: BRANCH, path: RECORD, file });
  const one = (file: HeadBeside["file"]): string => headApartSays(beside(file), { heavy: 1, steps: 0, refused: 0 });
  const refusal = { line: 1, why: "the file is over the bound" };
  it.each<[string, Partial<UnreadReads>, ReturnType<typeof unreadBeforeMerge>]>([
    ["holds the same one, which counts once, there", { read: { decisions: shown, steps: [], unread: [] }, text: held }, { heavy: 1, steps: 0, refused: [] }],
    ["is missing", {}, { heavy: 0, steps: 0, refused: [], apart: one("gone") }],
    ["is missing, and the daemon holds no read of it", { read: undefined }, { heavy: 0, steps: 0, refused: [], apart: one("gone") }],
    ["is emptied", { text: "" }, { heavy: 0, steps: 0, refused: [], apart: one("gone") }],
    ["cannot be read", { read: { decisions: [], steps: [], unread: [refusal] } }, { heavy: 0, steps: 0, refused: [refusal], apart: one("unread") }],
    ["holds it reworded, which is unread too", { read: { decisions: [{ ...shown[0]!, says: "Another." }], steps: [], unread: [] }, text: withDecision("", { ...HEAVY, decided: "Another." }) }, { heavy: 1, steps: 0, refused: [], apart: one("read") }],
    ["holds it no longer as heavy", { read: { decisions: [{ ...shown[0]!, heavy: null }], steps: [], unread: [] }, text: withDecision("", { ...HEAVY, heavy: undefined }) }, { heavy: 0, steps: 0, refused: [], apart: one("read") }],
    ["holds it reversed with no commit of that yet", { read: { decisions: [{ ...shown[0]!, state: "reversed" }], steps: [], unread: [] }, text: withReversal(held, 1, "No.") }, { heavy: 0, steps: 0, refused: [], reversed: 1 }],
  ])("holds the merge on a heavy decision of the head's record where the worktree's %s", (_what, there, counts) => {
    expect(unreadBeforeMerge(given({ committed: held, ...there }))).toEqual(counts);
  });

  it("holds nothing on a heavy decision of the head that the person read with the head's texts, whatever the worktree's record holds but its reversal", () => {
    const holds: UnreadReads["holds"] = (read) => read.id === 1 && read.says === HEAVY.decided && read.heavy === HEAVY.heavy;
    for (const text of [null, "", held]) expect(unreadBeforeMerge(given({ committed: held, text, holds }))).toEqual({ heavy: 0, steps: 0, refused: [] });
    expect(unreadBeforeMerge(given({ committed: held, text: withReversal(held, 1, "No."), holds }))).toEqual({ heavy: 0, steps: 0, refused: [], reversed: 1 });
    expect(unreadBeforeMerge(given({ committed: withDecision("", { ...HEAVY, decided: "Another." }), holds }))).toEqual({ heavy: 0, steps: 0, refused: [], apart: one("gone") });
    expect(unreadBeforeMerge(given({ committed: withDecision("", { ...HEAVY, heavy: undefined }) }))).toEqual({ heavy: 0, steps: 0, refused: [] });
  });

  it("counts each reversal of the person's, whatever its decision weighs, in `reversed` while no commit holds it and in `unanswered` once the head does, never in both, and none that a commit answered (#2048 S13, S15)", () => {
    const none = { heavy: 0, steps: 0, refused: [] };
    const light = withDecision("", { ...HEAVY, heavy: undefined });
    const both = withDecision(light, HEAVY);
    for (const text of [light, held]) {
      const reversed = withReversal(text, 1, "No.");
      expect(unreadBeforeMerge(given({ committed: text, text: reversed }))).toEqual({ ...none, reversed: 1 });
      // The worktree's record says the same, says nothing or is gone: the head's holds it all the same.
      for (const here of [reversed, "", null]) expect(unreadBeforeMerge(given({ committed: reversed, text: here }))).toEqual({ ...none, unanswered: 1 });
      const applied = withReversal(text, 1, "No.").replace("state: reversed", `state: applied ${"a".repeat(40)}`);
      expect(applied).not.toBe(reversed);
      expect(unreadBeforeMerge(given({ committed: applied, text: applied }))).toEqual(none);
    }
    expect(unreadBeforeMerge(given({ committed: withReversal(both, 1, "No."), text: withReversal(withReversal(both, 1, "No."), 2, "Nor this.") }))).toEqual({ ...none, reversed: 1, unanswered: 1 });
    // A decision the head's record does not hold yet is reversed in the worktree alone.
    expect(unreadBeforeMerge(given({ committed: light, text: withReversal(both, 2, "No.") }))).toEqual({ ...none, reversed: 1 });
  });

  it("holds the merge on a step the head holds left and a line of its record that was not read, where the worktree's record holds neither, on such a line whatever the worktree's holds, and on no filing step", () => {
    const filing = { does: "File one follow-up issue for each open `should` of round 1 that goes to one: round-1#2.", how: "File an issue.", grounds: "Filing an issue leaves the machine.", by: "owlery" };
    const fence = "\n````aicd\ndecision: 9 local\n````\n";
    expect(unreadBeforeMerge(given({ committed: withStep("", step) }))).toEqual({ heavy: 0, steps: 0, refused: [], apart: headApartSays(beside("gone"), { heavy: 0, steps: 1, refused: 0 }) });
    expect(unreadBeforeMerge(given({ committed: withStep("", filing) }))).toEqual({ heavy: 0, steps: 0, refused: [] });
    expect(unreadBeforeMerge(given({ committed: fence, text: "" }))).toEqual({ heavy: 0, steps: 0, refused: [], apart: headApartSays(beside("gone"), { heavy: 0, steps: 0, refused: 1 }) });
    const [refused] = readDecisionRecord(fence).notices as [{ line: number; why: string }];
    expect(unreadBeforeMerge(given({ read: { decisions: [], steps: [], unread: [refused] }, committed: fence, text: fence }))).toEqual({ heavy: 0, steps: 0, refused: [refused], apart: headApartSays(beside("unread"), { heavy: 0, steps: 0, refused: 1 }) });
  });

  it("says of each kind the head holds how many there are, and how the hold ends by what stands in the worktree beside it", () => {
    const says = (file: HeadBeside["file"], refused: number): string => headApartSays({ branch: "work/it's", path: RECORD, file }, { heavy: 2, steps: 1, refused });
    expect(says("read", 3)).toContain("holds 2 unread heavy decisions, 1 step not taken, 3 lines that were not read in");
    // A branch's name can hold what a shell reads.
    const back = `git restore --source='refs/heads/work/it'\\''s' --staged --worktree -- ${RECORD}`;
    const commits = 'to the branch work/it\'s. That commit lapses the inspection, so press "New inspection" after it.';
    const ends = (says: string): string => says.slice(says.indexOf("takes that commit. ") + "takes that commit. ".length);
    expect((["gone", "unread", "read"] as const).map((file) => ends(says(file, 0)))).toEqual([
      `Bring the file back with \`${back}\`, and read the decisions and take the step in the work item's view.`,
      `Bring the file back with \`${back}\`, which drops what the file holds now, and read the decisions and take the step in the work item's view.`,
      `Bring the file back with \`${back}\`, which drops what the file holds now, and read the decisions and take the step in the work item's view. Or commit the file as it stands now ${commits}`,
    ]);
    // A line that was not read reads no better once the file is back.
    expect((["gone", "unread", "read"] as const).map((file) => ends(says(file, 1)))).toEqual([
      `Only a commit ends that. Bring the file back with \`${back}\`, mend what was not read, and commit it ${commits}`,
      `Only a commit ends that. Mend the file in the worktree, and commit it ${commits}`,
      `Only a commit ends that. Commit the file as it stands now ${commits}`,
    ]);
  });
});

describe("whether a merge whose end no read has said still holds its base (#1641, M5)", () => {
  it("holds it while the work item is listed, not archived and does not store that pull request merged or closed, one that stores none or another among them", () => {
    const url = "https://github.com/owner/project/pull/1";
    const item = (state: PullRequest["state"], archivedAt: number | null = null, at = url) => ({ archivedAt, pullRequest: { url: at, state } });
    expect([item("open"), { archivedAt: null, pullRequest: null }, item("closed", null, `${url}2`)].map((each) => unreadStands(each, url))).toEqual([true, true, true]);
    expect([undefined, item("open", 5), item("merged"), item("closed")].map((each) => unreadStands(each, url))).toEqual([false, false, false, false]);
  });
});

describe("what a read of the watch does with the merge's answer", () => {
  const HEAD = "d".repeat(40);
  const LIST: PullRequestCheck[] = [{ name: "inspection", state: "passed", link: null }];
  const viewed = { list: LIST, listCount: 1 };
  const asked = JSON.stringify([HEAD, LIST, 1]);

  it("says of a hold that is a read that failed that it is one, beside whose it is (#2016, H7)", () => {
    expect(mergeTurn({ owed: false, why: "The base was not read.", readFailed: true, heldForPerson: true }, HEAD, viewed, undefined)).toEqual({ holds: "The base was not read.", readFailed: true, heldForPerson: true });
  });

  it("gives no hold where nothing was asked of Owlery, and the hold mergeOwed gives where it holds the merge", () => {
    expect(mergeTurn({ owed: false, why: null }, HEAD, viewed, undefined)).toEqual({ holds: null });
    expect(mergeTurn({ owed: false, why: "The pull request is a draft, and Owlery merges none until it is marked ready for review." }, HEAD, viewed, { asked, held: null })).toEqual({ holds: "The pull request is a draft, and Owlery merges none until it is marked ready for review." });
  });

  it("gives the release whose close holds the merge beside its sentence, over a merge asked before at the same head and checks (#1739, H3)", () => {
    expect(mergeTurn({ owed: false, why: "Release 0.8.0 is closing.", release: "0.8.0" }, HEAD, viewed, { asked, held: "Owlery's merge did not go through: no." })).toEqual({ holds: "Release 0.8.0 is closing.", release: "0.8.0" });
  });

  it("gives with the hold on an unread heavy decision that it is the person's, and that of no other hold (#548, H5)", () => {
    expect(mergeTurn({ owed: false, why: "Read it.", personHold: "read" }, HEAD, viewed, { asked, held: "Refused.", personHold: "call" })).toEqual({ holds: "Read it.", personHold: "read" });
  });

  it("gives with the hold that only a person's act ends it, where mergeOwed says so, and with no other hold (#2017, round 2)", () => {
    expect(mergeTurn({ owed: false, why: "A step is left.", heldForPerson: true }, HEAD, viewed, undefined)).toEqual({ holds: "A step is left.", heldForPerson: true });
    expect(mergeTurn({ owed: false, why: "The head lacks the tip.", tip: true }, HEAD, viewed, undefined)).toEqual({ holds: "The head lacks the tip." });
  });

  it("reads for a merge owed on every condition but the reads of GitHub, at the head and the checks it read", () => {
    expect(mergeTurn({ owed: "read" }, HEAD, viewed, undefined)).toEqual({ reads: asked });
  });

  it("asks no merge again at the head and the checks it was asked at, and reads nothing for it, giving the hold it left and whether that hold is the person's, or none where it left none", () => {
    expect(mergeTurn({ owed: "read" }, HEAD, viewed, { asked, held: "Owlery's merge did not go through: no." })).toEqual({ holds: "Owlery's merge did not go through: no." });
    expect(mergeTurn({ owed: "read" }, HEAD, viewed, { asked, held: "Refused.", personHold: "call" })).toEqual({ holds: "Refused.", personHold: "call" });
    expect(mergeTurn({ owed: "read" }, HEAD, viewed, { asked, held: null })).toEqual({ holds: null });
  });

  it("asks the merge again once the head, a check or the count of the checks changed", () => {
    const earlier = { asked, held: "Owlery's merge did not go through: no." };
    const changed = [
      mergeTurn({ owed: "read" }, "e".repeat(40), viewed, earlier),
      mergeTurn({ owed: "read" }, HEAD, { list: [{ name: "inspection", state: "failed", link: null }], listCount: 1 }, earlier),
      mergeTurn({ owed: "read" }, HEAD, { list: LIST, listCount: 2 }, earlier),
    ];
    expect(changed.map((turn) => "reads" in turn)).toEqual([true, true, true]);
  });

  it("names the check GitHub does not list that holds the merge, for the reads that tell whether it stays unlisted, and that one still runs, for the read of an approval it may wait for (#2016, H1's check)", () => {
    expect(mergeTurn({ owed: false, why: "GitHub lists no check.", heldForPerson: true, unlisted: "inspection" }, HEAD, viewed, undefined)).toEqual({ holds: "GitHub lists no check.", heldForPerson: true, unlisted: "inspection" });
    expect(mergeTurn({ owed: false, why: "A check runs.", running: true }, HEAD, viewed, undefined)).toEqual({ holds: "A check runs.", running: true });
  });

  describe("of a merge GitHub took (#2016, S10, S11)", () => {
    const TOOK = { asked, held: TOOK_SAYS, took: true } as const;
    const LET_GO = { asked, held: LET_GO_SAYS, personHold: "queue", took: true } as const;

    it("asks the queue at the head and the checks it was taken at, and gives the hold as the queue holds it, let it go or took it back", async () => {
      expect(await askInQueue(TOOK, asked, () => Promise.resolve({ is: "holds" }))).toEqual({ ask: TOOK, unread: false });
      expect(await askInQueue(TOOK, asked, () => Promise.resolve({ is: "let-go" }))).toEqual({ ask: LET_GO, unread: false });
      expect(await askInQueue(LET_GO, asked, () => Promise.resolve({ is: "holds" }))).toEqual({ ask: TOOK, unread: false });
      expect(mergeTurn({ owed: "read" }, HEAD, viewed, TOOK)).toEqual({ holds: TOOK_SAYS });
      expect(mergeTurn({ owed: "read" }, HEAD, viewed, LET_GO)).toEqual({ holds: LET_GO_SAYS, personHold: "queue", heldForPerson: true });
    });

    it("leaves the hold as it was, and says so, where the read of the queue failed", async () => {
      for (const ask of [TOOK, LET_GO]) expect(await askInQueue(ask, asked, () => Promise.resolve({ is: "unread", why: "no" }))).toEqual({ ask, unread: true });
    });

    it("asks the queue nothing for a merge GitHub did not take, none, or one taken at another head or with other checks", async () => {
      const asks = () => Promise.reject(new Error("The queue was read."));
      const refused = { asked, held: "Refused.", personHold: "call" } as const;
      for (const ask of [undefined, refused, { ...TOOK, asked: "at another" }]) expect(await askInQueue(ask, asked, asks)).toEqual({ ask, unread: false });
    });

    it("is read from the stored pull request by a daemon that started since, taken or let go, at the head and the checks it stores, and from none that says neither or stands at another address or base", () => {
      const stored: PullRequest = { number: 1, url: "https://github.com/owner/project/pull/1", state: "open", head: HEAD, pushed: HEAD, checks: "passed", ...viewed, readAt: 1, failure: null, base: "release/x", held: TOOK_SAYS };
      const at = { url: stored.url, base: "release/x" };
      expect(tookBefore(stored, at)).toEqual(TOOK);
      expect(tookBefore({ ...stored, held: `${TOOK_SAYS} It gave its turn away.` }, at)).toEqual(TOOK);
      expect(tookBefore({ ...stored, held: `${LET_GO_SAYS}${LAST_READ_FAILED}no.`, personHold: "queue" }, at)).toEqual(LET_GO);
      // A workflow run of the head that stands among the stored checks is none of the checks the merge was asked with (#2128 A22).
      for (const state of ["pending", "failed"] as const) expect(tookBefore({ ...stored, checks: state, list: [{ name: "check", state, link: null }, ...stored.list], listCount: stored.listCount + 1 }, at)).toEqual(TOOK);
      expect([tookBefore(null, at), tookBefore({ ...stored, held: "A check runs." }, at), tookBefore({ ...stored, held: "Refused.", personHold: "call" }, at), tookBefore(stored, { ...at, url: `${stored.url}2` }), tookBefore(stored, { ...at, base: "main" })]).toEqual([null, null, null, null, null]);
    });
  });
});

describe("what a read that failed stores (#2016, H7, S9, S21)", () => {
  const HEAD = "d".repeat(40);
  const OPEN: PullRequest = { number: 1, url: "https://github.com/owner/project/pull/1", state: "open", head: HEAD, pushed: HEAD, checks: "passed", list: [], listCount: 0, readAt: 1, failure: null, base: "release/x", draft: false };
  const WHY = "Owlery could not read the reviews of the pull request, so it does not merge it: no.";
  const SAID = `${WHY} ${READS_AGAIN}`;
  const failed = (past: readonly (PersonHold | "changes")[] | "all" = ["folder", "branch"]) => ({ is: "failed", why: WHY, past }) as const;
  /** What `gh` gave no pull request for: `failure` says it, and everything else is the read before it. */
  const SILENT = { is: "failed", why: null, past: [] } as const;
  const held = (personHold: PersonHold, more: Partial<PullRequest> = {}): PullRequest => ({ ...OPEN, held: "The hold.", personHold, ...more });
  const READ: PullRequest = { ...OPEN, held: SAID };

  it("gives the read as it stands where nothing stood and the hour has not passed", () => {
    expect(withFailedRead(OPEN, READ, failed(), null)).toBe(READ);
    expect(withFailedRead({ ...OPEN, held: "A check runs.", heldForPerson: true }, READ, failed(), null)).toBe(READ);
  });

  it("keeps each hold of the person's the last read left, and a request for changes, with the failure after it, over the hour too", () => {
    const hour = { since: 5, now: 6, cleared: true };
    const says = `The hold.${LAST_READ_FAILED}${SAID}`;
    for (const hold of ["read", "record", "reversal", "step", "into", "local", "method", "start", "call", "base", "head", "check", "queue"] as const) {
      const before = held(hold, { heldForPerson: true, recordHold: { marked: 1 } });
      for (const when of [null, hour]) expect(withFailedRead(before, READ, failed(), when), hold).toEqual({ ...before, held: says });
    }
    // A second pull request, and a body the write was refused for, stand while the body does not carry the inspection at GitHub's head.
    for (const hold of ["several", "body"] as const) {
      const before = held(hold, { pushed: "", heldForPerson: true });
      expect(withFailedRead(before, { ...READ, pushed: "" }, failed(), hour), hold).toEqual({ ...before, held: says });
    }
    const asked: PullRequest = { ...OPEN, held: "The hold.", changesHold: ["dana"] };
    expect(withFailedRead(asked, READ, failed(), hour)).toEqual({ ...asked, held: says });
    // The failure is said once, whichever read of a run it is, and one that gave no pull request changes nothing of the hold.
    expect(withFailedRead(held("step", { held: says }), READ, failed(), null).held).toBe(says);
    const silent = held("folder", { failure: "no" });
    expect(withFailedRead(silent, silent, SILENT, hour)).toBe(silent);
  });

  it.each([
    ["a draft made ready", held("draft", { draft: true }), {}],
    ["another base", held("into"), { base: "release/y" }],
    ["another base, where the method was refused", held("method"), { base: "release/y" }],
    ["another head, where GitHub refused the merge", held("call"), { head: "e".repeat(40) }],
    ["another head, where the base conflicted", held("base"), { head: "e".repeat(40) }],
    ["a folder that stands again", held("folder"), {}],
    ["a branch that stands again", held("branch"), {}],
    ["another head on GitHub, where it was not the branch's", held("head"), { head: "e".repeat(40) }],
    ["a body that carries the inspection, where there were several", held("several", { pushed: "" }), {}],
    ["a body that carries the inspection, where its write was refused", held("body", { pushed: "" }), {}],
    ["another base, where the start of the bring-up was refused", held("start"), { base: "release/y" }],
    ["another head, where a check judged nothing", held("check"), { head: "e".repeat(40) }],
    ["another base, where a check judged nothing", held("check"), { base: "release/y" }],
    ["an inspection that judged since", held("check", { inspectionCheck: { state: "neutral", link: null } }), { inspectionCheck: { state: "passed", link: null } }],
    ["a named check that GitHub lists since", held("check", { testRunner: { name: "suite", state: "absent" } }), { testRunner: { name: "suite", state: "passed" } }],
    ["a check that runs again", held("check"), { checks: "pending" }],
    ["a check that failed since", held("check"), { checks: "failed" }],
    ["another head, where the queue let the merge go", held("queue"), { head: "e".repeat(40) }],
    ["other checks, where the queue let the merge go", held("queue"), { listCount: 1 }],
    ["another base, where the queue let the merge go", held("queue"), { base: "release/y" }],
  ] as [string, PullRequest, Partial<PullRequest>][])("lets the hold go at %s, which the read learnt before it failed", (_, before, now) => {
    const read = { ...READ, ...now };
    expect(withFailedRead(before, read, failed(), null)).toBe(read);
  });

  it("keeps the hold of a merge the queue let go where a workflow run of the head began or ended since the stored read, though it stands among the checks (#2128 A22)", () => {
    const run = (state: "pending" | "failed"): Partial<PullRequest> => ({ checks: state, list: [{ name: "check", state, link: null }], listCount: 1 });
    for (const [before, now] of [[{}, run("pending")], [run("pending"), {}], [run("pending"), run("failed")]] as const) expect(withFailedRead(held("queue", before), { ...READ, ...now }, failed(), null).personHold).toBe("queue");
  });

  it("keeps a draft that is still one, and a branch no read of the clone found", () => {
    expect(withFailedRead(held("draft", { draft: true }), { ...READ, draft: true }, failed(), null).personHold).toBe("draft");
    expect(withFailedRead(held("branch"), READ, failed(["folder"]), null).personHold).toBe("branch");
  });

  it("keeps a check that will not judge while the others only passed or left the list, and while the one that holds is the same beside one that runs", () => {
    for (const checks of ["passed", "none"] as const) expect(withFailedRead(held("check", { checks: "none" }), { ...READ, checks }, failed(), null).personHold, checks).toBe("check");
    expect(withFailedRead(held("check", { checks: "pending" }), { ...READ, checks: "pending" }, failed(), null).personHold).toBe("check");
  });

  it("lets go what the read judged ended before it failed: the head where the two are one, several where it listed one or none, each hold before the reads of GitHub where the merge waited on those alone, and every one, a request for changes too, where it was owed", () => {
    const past = (given: Partial<Parameters<typeof endedBefore>[0]>) => endedBefore({ oneHead: false, listed: undefined, facts: false, read: false, ...given });
    expect([past({}), past({ oneHead: true }), past({ listed: 0 }), past({ listed: 1 }), past({ listed: 2 })]).toEqual([["folder", "branch"], ["folder", "branch", "head"], ["folder", "branch", "several"], ["folder", "branch", "several"], ["folder", "branch"]]);
    // A merge judged beyond the repository's facts failed at a check, which comes after the base, the draft, the heads and a second pull request.
    expect(past({ facts: true })).toEqual(["folder", "branch", "into", "draft", "head", "several", "body"]);
    const reads = past({ facts: true, read: true });
    const kept = (["head", "several", "body", "into", "draft", "read", "record", "reversal", "step", "local", "method", "start", "call", "base", "check", "queue"] as const).filter((hold) => withFailedRead(held(hold, { draft: true, pushed: "" }), { ...READ, draft: true, pushed: "" }, failed(reads), null).personHold === hold);
    expect(kept).toEqual(["local", "method", "start", "call", "base", "check", "queue"]);
    const asked: PullRequest = { ...OPEN, held: "The hold.", changesHold: ["dana"], personHold: "call" };
    expect(withFailedRead(asked, READ, failed("all"), null)).toBe(READ);
  });

  it("lets go what each read of GitHub that came through found gone, whatever became of the others, and keeps what none of them says: a request for changes, a method, a base and a check (S4)", () => {
    const why = "Not read.";
    const unread: MergeReads = { reviews: { holds: true, changes: [], why }, method: { method: null, why }, runs: { ended: false, why, reason: "unread" }, tip: { holds: false, behind: null, why } };
    const came: MergeReads = { reviews: { holds: false, why: null }, method: { method: "squash", why: null }, runs: { ended: true, why: null }, tip: { holds: true, why: null } };
    expect(readsEnded(unread, false)).toEqual([]);
    const ends = (["reviews", "method", "tip", "runs"] as const).map((read) => readsEnded({ ...unread, [read]: came[read] }, false));
    expect(ends).toEqual([["changes"], ["method"], ["local", "base", "start"], ["check"]]);
    // The runs ended say nothing of a check GitHub does not list, which holds the merge still.
    expect(readsEnded(came, true)).toEqual(["changes", "method", "local", "base", "start"]);
    expect(readsEnded({ ...unread, reviews: { holds: true, changes: ["dana"], why }, tip: { holds: false, behind: 2, why }, method: { method: null, why, disallowed: true } }, false)).toEqual([]);

    const asked: PullRequest = { ...OPEN, held: "The hold.", changesHold: ["dana"] };
    expect(withFailedRead(asked, READ, failed(ends[0]), null)).toBe(READ);
    expect(withFailedRead(asked, READ, failed([...ends[1]!, ...ends[2]!, ...ends[3]!]), null).changesHold).toEqual(["dana"]);
    for (const [hold, by] of [["method", 1], ["local", 2], ["base", 2], ["check", 3]] as const) {
      expect(withFailedRead(held(hold), READ, failed(ends[by]), null), hold).toBe(READ);
      expect(withFailedRead(held(hold), READ, failed(ends.flatMap((each, at) => (at === by ? [] : each))), null).personHold, hold).toBe(hold);
    }
    // The hour begins where the hold it stood behind is gone.
    expect(withFailedRead(asked, READ, failed(ends[0]), { since: 5, now: 5 + 3_600_000, cleared: true })).toMatchObject({ personHold: "unread", unreadSince: 5 });
  });

  it("lets a stored hold go that ended here where gh gave no pull request, though the read still carries it, but for one on the record, which the lists judge anew, and makes the hour of either (S9, S21)", () => {
    const { held: _, personHold: __, heldForPerson: ___, ...bare } = held("folder", { failure: "no", heldForPerson: true });
    const gone = held("folder", { failure: "no", heldForPerson: true });
    expect(withFailedRead(gone, gone, { ...SILENT, past: ["folder"] }, null)).toEqual(bare);
    expect(withFailedRead(gone, gone, { ...SILENT, past: ["branch"] }, null)).toBe(gone);
    const read = held("read", { failure: "no", recordHold: {} });
    expect(withFailedRead(read, read, { ...SILENT, past: ["read"] }, null)).toBe(read);
    // A hold the failed read judged itself is its own, whichever ended before it.
    const own = held("folder", { held: SAID });
    expect(withFailedRead(gone, own, failed(["folder"]), null)).toBe(own);
    for (const [before, past] of [[gone, "folder"], [read, "read"]] as const) expect(withFailedRead(before, before, { ...SILENT, past: [past] }, { since: 5, now: 5 + 3_600_000, cleared: true })).toEqual({ ...bare, held: unreadHourSays(5, 5 + 3_600_000, null, false), personHold: "unread", unreadSince: 5, heldForPerson: true });
  });

  it("says after the hour that Owlery asked GitHub for the merge and does not know whether it was made, where the hold before followed that call, at each later read too (S21)", () => {
    const hour = { since: 5, now: 5 + 3_600_000, cleared: true };
    const says = `For an hour Owlery could not read the pull request, whose merge it asked GitHub for. ${UNKNOWN_SAYS}. Owlery goes on reading. Look at the pull request on GitHub, and where the reads fail for something on this Mac, such as GitHub's CLI being signed out, put that right.`;
    for (const before of [TOOK_SAYS, `${UNKNOWN_SAYS}, since its read after the merge failed, and reads it again: no.`]) {
      const silent: PullRequest = { ...OPEN, held: before, failure: "no" };
      const first = withFailedRead(silent, silent, SILENT, hour);
      expect(first).toEqual({ ...silent, held: says, personHold: "unread", unreadSince: 5, heldForPerson: true });
      expect(withFailedRead(first, first, SILENT, { ...hour, now: 5 + 3 * 3_600_000 }).held).toBe(says.replace("an hour", "3 hours"));
    }
  });

  it("says after the hour that the pull request Owlery asked GitHub to merge was found open, where that was read and another read failed, at each later one too, but for the read after the call, which leaves the end unknown (S21)", () => {
    const hour = { since: 5, now: 5 + 3_600_000, cleared: true };
    const ends = "Owlery goes on reading. Look at the pull request on GitHub, and where the reads fail for something on this Mac, such as GitHub's CLI being signed out, put that right.";
    const says = `For an hour Owlery could not read what the merge needs. ${ASKED_OPEN_SAYS}. ${WHY} ${ends}`;
    for (const before of [TOOK_SAYS, `${UNKNOWN_SAYS}, since its read after the merge failed, and reads it again: no.`, says]) expect(withFailedRead({ ...OPEN, held: before }, READ, failed(), hour).held, before).toBe(says);
    const unknown = `${UNKNOWN_SAYS}, since its read after the merge failed, and reads it again: no.`;
    // The reads failed for an hour before the call too, so the stored hold says nothing of it.
    for (const before of [SAID, TOOK_SAYS]) expect(withFailedRead({ ...OPEN, held: before }, READ, { is: "failed", why: unknown, past: "all" }, hour).held, before).toBe(`For an hour Owlery could not read what the merge needs. ${unknown} ${ends}`);
  });

  it("leaves the hour's hold standing at a read that judged nothing and failed at nothing, and takes that read as it is where no hour stood", () => {
    const hour: PullRequest = { ...OPEN, held: "For an hour.", personHold: "unread", unreadSince: 5, heldForPerson: true };
    const busy: PullRequest = { ...OPEN, held: "The worktree was busy.", head: "e".repeat(40) };
    expect(withNoJudgment(hour, busy)).toEqual({ ...hour, head: busy.head });
    for (const before of [OPEN, held("draft")]) expect(withNoJudgment(before, busy)).toBe(busy);
  });

  it("makes the hour the person's hold where the inspection reads cleared, with its time and the last failure's words, and the sentence alone where it does not", () => {
    const since = 1_000;
    const now = since + 60 * 60_000;
    const says = unreadHourSays(since, now, WHY, false);
    expect(says).toBe(`For an hour Owlery could not read what the merge needs, so it does not merge the pull request. ${WHY} Owlery goes on reading, and judges the merge at the first read that comes through. Where the reads fail for something on this Mac, such as GitHub's CLI being signed out, put that right, or merge the pull request on GitHub yourself.`);
    const release: PullRequest = { ...READ, releaseHold: "0.8.0" };
    expect(withFailedRead(OPEN, release, failed(), { since, now, cleared: true })).toEqual({ ...OPEN, held: says, personHold: "unread", unreadSince: since, heldForPerson: true });
    expect(withFailedRead(OPEN, READ, failed(), { since, now, cleared: false })).toEqual({ ...OPEN, held: says, heldForPerson: true });
    // The hold of the hour before gives way to the same one, longer, and a failure the view shows itself is not said again.
    const later = withFailedRead({ ...OPEN, held: says, personHold: "unread", unreadSince: since, heldForPerson: true }, { ...OPEN, failure: "no" }, SILENT, { since, now: since + 3 * 60 * 60_000, cleared: true });
    expect(later).toMatchObject({ personHold: "unread", unreadSince: since, held: unreadHourSays(since, since + 3 * 60 * 60_000, null, false) });
    expect(later.held).toMatch(/^For 3 hours Owlery could not read what the merge needs, so it does not merge the pull request\. Owlery goes on/u);
  });
});
