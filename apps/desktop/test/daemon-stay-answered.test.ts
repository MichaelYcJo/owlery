// layer: daemon
// How a running daemon with no client stays for a merge a person gave Owlery
// where they ended, while GitHub does not answer, what the merge waited for
// them for, so the store still holds that hold and the lists show it no more
// (#2049 S3, S4 and S5), over real git with a bare remote and a stand-in for
// `gh`. The word of theirs is the window's own message and each commit is
// real. It is also a file of what the lists say where git refuses such a
// commit: the marks and reversals the merge waits for, and no other (#2180).
// What a hold the lists show does to the wait is `stay.test.ts`'s, from
// values, and which hold on the record the lists show is
// `heavy-reads.test.ts`'s.
import { readFileSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { withDecision, withStep } from "../src/daemon/decision-record-text";
import { recordHoldOf } from "../src/daemon/chain/says";
import { commitRefusedSays } from "../src/daemon/merge-waits";
import { client } from "./chain-run";
import { DECISION, committed } from "./heavy-merge-cases";
import { branchOf, git } from "./repositories";
import { RETURNED } from "./returned-record";
import { REFUSES, signsThrough } from "./signing-program";
import { exit, NO_EXIT, pullRequests, type Run, stored, staying, waits } from "./stay-merges";
import { pause, until } from "./waits";
import { BASE, cleanups, urlOf } from "./watch-merge-cases";

type Stored = { repositories: [{ workItems: [{ pullRequest: Record<string, unknown> }, { route: { destination: string } }] }] };

const STEP = withStep("", { does: "Publish the page.", how: "By hand.", grounds: "It leaves the machine.", by: "crafter" });
const HEAVY = withDecision("", DECISION);
/** The record with a step that holds a finding met outside the work, whose words open so. */
const withFinding = (text: string, opens: string): string => withStep(text, { does: `${opens}The archive loses a line.`, how: "By hand.", grounds: "It is outside the work.", by: "crafter" });
/** The time between two reads of a pull request, so that the failed reads that make the hour of `read-failures.ts` take longer than a case, since a merge whose reads failed for that hour waits as `unread`. */
const APART = 2_000;

/** A daemon whose first work item's record holds the merge for the person, `text` giving it, and whose second merge is the person's, with a client whose lists show that hold. GitHub answers no read of either pull request from then on, as one of them found, or, where `from` is `start`, from the daemon's start, with the hold in the store as an earlier daemon left it. */
async function held(text: string, by: "step" | "read", from: "start" | "hold") {
  const { exits, options } = staying({ prPollMs: APART, prRestPollMs: APART, commitPollMs: 100, wordPassMs: 50, wordRetryMs: 200 });
  const w = await committed(["remote"], (record) => writeFileSync(record, text));
  git(w.made.repo, "push", "--quiet", "origin", "main", BASE, ...w.workItems.map(branchOf));
  w.gh.set("list", JSON.stringify([{ number: w.first.id, url: urlOf(w.first.id), headRefOid: "", body: "Closes #7.", isCrossRepository: false }]));
  const store = JSON.parse(readFileSync(w.file, "utf8")) as Stored;
  const [first, second] = store.repositories[0].workItems;
  second.route.destination = "pull-request";
  if (from === "start") Object.assign(first.pullRequest, { held: "It waits for the person.", personHold: by, recordHold: {}, ...(by === "step" ? { heldForPerson: true } : {}) });
  writeFileSync(w.file, JSON.stringify(store), { mode: 0o600 });
  const fails = [1, 2].map((id) => `view-fails-${String(id)}`);
  if (from === "start") for (const name of fails) w.gh.set(name);
  const started = await w.start({ gh: w.gh.gh, ...options });
  const c = await client(started, cleanups);
  const run: Run = { d: started.d, c, runDir: w.runDir };
  const shown = () => c.workItem(w.first.id)?.pullRequest;
  await c.until(() => (shown()?.personHold === by && c.workItem(w.first.id)?.branchHead !== undefined ? true : undefined));
  for (const name of fails) w.gh.set(name);
  // A read that began before GitHub stopped answering would judge the merge after the person's word.
  await c.until(() => (shown()?.failure != null ? true : undefined));
  expect(waits(run)).toEqual([]);
  /** Has the only client leave. */
  const leaves = async (): Promise<void> => {
    c.socket.close();
    await until(() => (run.d["clients"].size === 0 ? true : undefined), "the daemon's end of the connection");
  };
  const takes = async (stepId = text === RETURNED ? 2 : 1): Promise<void> => expect(await c.asked({ type: "markStepTaken", requestId: 10 + stepId, workItemId: w.first.id, stepId })).toMatchObject({ type: "done" });
  /** Reverses the record's one decision. */
  const reverses = async (): Promise<void> => expect(await c.asked({ type: "reverseDecision", requestId: 2, workItemId: w.first.id, decisionId: 1, message: "Not this." })).toMatchObject({ type: "done" });
  /** Waits until the lists say that git refused the commit of the person's words. */
  const refused = () => c.until(() => (c.workItem(w.first.id)?.wordOwed?.waits === "retry" ? true : undefined));
  /** Waits until the lists say that commit is what the merge waits for, in the words given. */
  const waitsFor = (what: string, lapses: boolean) => c.until(() => (shown()?.held === commitRefusedSays({ what, why: c.workItem(w.first.id)?.wordOwed?.why ?? "", lapses }) ? true : undefined));
  /** Waits until the lists show no hold of the person's. */
  const lifted = () => c.until(() => (shown()?.personHold === undefined && shown()?.heldForPerson === undefined ? true : undefined));
  return { ...w, run, c, exits, shown, leaves, takes, reverses, refused, waitsFor, lifted, answers: () => fails.forEach((name) => w.gh.unset(name)) };
}
const STAYS = [{ is: "merge", workItemId: 1, unsettled: true }];

describe("a daemon with no client and a merge whose hold the person ended while GitHub does not answer (#2049)", () => {
  it.each<[string, string, "step" | "read", "start" | "hold"]>([
    ["marked the step taken that stands beside a decision whose reversal the fix pass did not carry out", RETURNED, "step", "hold"],
    ["marked the step taken in a daemon GitHub has answered no read", STEP, "step", "start"],
    ["read the heavy decision", HEAVY, "read", "hold"],
  ])("stays where they %s, and makes the merge once GitHub answers (S3, S5)", async (_says, text, by, from) => {
    const w = await held(text, by, from);
    if (by === "read") w.read(w.c);
    else {
      await w.takes();
      // The mark is committed, and Owlery has still to push it.
      await w.c.until(() => (w.shown()?.marksUnsent === true ? true : undefined));
    }
    await w.lifted();
    await w.leaves();
    // A wait that measures time on purpose: an exit of a daemon that nothing keeps would have come within it.
    await pause(NO_EXIT, "no exit while GitHub does not answer");
    expect([w.exits, waits(w.run), pullRequests(w.run)[0]?.personHold]).toEqual([[], STAYS, by]);
    w.answers();
    await exit(w.run, w.exits);
    expect([w.exits, stored(w.run)]).toEqual([["idle"], ["merged", "open"]]);
  });

  it("ends where they reversed the heavy decision, whose commit lapses the inspection, also where they left before that commit (S4)", async () => {
    const w = await held(HEAVY, "read", "hold");
    await w.reverses();
    await w.leaves();
    await exit(w.run, w.exits);
    expect([w.exits, stored(w.run), git(w.first.worktree, "status", "--porcelain")]).toEqual([["idle"], ["open", "open"], ""]);
  });

  it("ends where git refused the commit of the step they marked taken, which the lists say at once (S4)", async () => {
    const w = await held(STEP, "step", "hold");
    signsThrough(w.first.worktree, REFUSES);
    await w.takes();
    await w.c.until(() => (w.shown()?.personHold === "commit" ? true : undefined));
    await w.leaves();
    await exit(w.run, w.exits);
    expect([w.exits, stored(w.run), pullRequests(w.run)[0]?.personHold]).toEqual([["idle"], ["open", "open"], "step"]);
  });
});

describe("a merge beside a word of the person's that git refused the commit of, by the words the merge waits for (#2180)", () => {
  it.each(["File an issue for a finding outside this work: ", "Kept in the list, a finding outside this work: "])("shows no hold of the person's and stays where only the mark of a finding's step waits, `%s`, and makes the merge once GitHub answers (A29)", async (opens) => {
    const w = await held(withFinding(HEAVY, opens), "read", "hold");
    signsThrough(w.first.worktree, REFUSES);
    w.read(w.c);
    // The record numbers its decision and its step in one count.
    await w.takes(2);
    await w.refused();
    await w.lifted();
    expect(w.c.workItem(w.first.id)?.steps?.map(({ state }) => state)).toEqual(["taken"]);
    await w.leaves();
    // A wait that measures time on purpose: an exit of a daemon that nothing keeps would have come within it.
    await pause(NO_EXIT, "no exit while GitHub does not answer");
    expect([w.exits, waits(w.run)]).toEqual([[], STAYS]);
    w.answers();
    await exit(w.run, w.exits);
    expect([w.exits, stored(w.run)]).toEqual([["idle"], ["merged", "open"]]);
  });

  it("names the one mark the merge waits for where a finding's step was marked beside it, as the person's hold, and ends (A30)", async () => {
    const w = await held(withFinding(STEP, "File an issue for a finding outside this work: "), "step", "hold");
    signsThrough(w.first.worktree, REFUSES);
    // The finding's step is marked first and its commit refused, so the mark the merge waits for changes nothing of why the commit waits, and the lists say it all the same.
    await w.takes(2);
    await w.refused();
    await w.takes(1);
    // The refused commit is named by its first word once the lists know of both marks.
    await w.c.until(() => (w.shown()?.refusedCommit === "step 1" ? true : undefined));
    await w.waitsFor("your mark of 1 step as taken", false);
    expect([w.shown()?.personHold, w.shown()?.heldForPerson]).toEqual(["commit", true]);
    await w.leaves();
    await exit(w.run, w.exits);
    expect([w.exits, stored(w.run)]).toEqual([["idle"], ["open", "open"]]);
  });

  it.each<[string, string, number, string]>([
    ["alone", RETURNED, 0, "your reversal of 1 decision"],
    ["and beside it a step they did mark taken", withStep(RETURNED, { does: "Publish the page.", how: "By hand.", grounds: "It leaves the machine.", by: "crafter" }), 1, "your reversal of 1 decision and your mark of 1 step as taken"],
  ])("names a reversal said again %s, whether or not GitHub answers (A31)", async (_says, text, marked, what) => {
    const w = await held(text, "step", "hold");
    signsThrough(w.first.worktree, REFUSES);
    if (marked > 0) {
      await w.takes(3);
      await w.refused();
    }
    await w.reverses();
    // The reversal takes the step beside the decision too, so every step of the record then stands taken.
    await w.c.until(() => (w.c.workItem(w.first.id)?.steps?.every(({ state }) => state === "taken") === true ? true : undefined));
    await w.waitsFor(what, true);
    w.answers();
    // The read that GitHub answers counts the same words, and leaves the lists as they were.
    const { held: says } = recordHoldOf({ heavy: 0, steps: marked, marked, reversed: 1, refused: [] })!;
    await until(() => (pullRequests(w.run)[0]?.held === says ? true : undefined), "the stored sentence of a read that GitHub answered");
    await w.c.until(() => (w.shown()?.failure === null ? true : undefined));
    await w.waitsFor(what, true);
    expect(stored(w.run)).toEqual(["open", "open"]);
  });
});
