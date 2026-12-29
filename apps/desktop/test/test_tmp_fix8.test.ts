// layer: daemon
// How a running daemon with no client stays for a merge a person gave Owlery
// where they ended, while GitHub does not answer, what the merge waited for
// them for, so the store still holds that hold and the lists show it no more
// (#2049 S3, S4 and S5), over real git with a bare remote and a stand-in for
// `gh`. The word of theirs is the window's own message and each commit is
// real. What a hold the lists show does to the wait is `stay.test.ts`'s, from
// values, and which hold on the record the lists show is
// `heavy-reads.test.ts`'s.
import { readFileSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { withDecision, withStep } from "../src/daemon/decision-record-text";
import { client } from "./chain-run";
import { DECISION, committed, hookOf } from "./heavy-merge-cases";
import { branchOf, git } from "./repositories";
import { RETURNED } from "./returned-record";
import { standIn } from "./stand-ins";
import { exit, NO_EXIT, pullRequests, type Run, stored, staying, waits } from "./stay-merges";
import { pause, until } from "./waits";
import { BASE, cleanups, urlOf } from "./watch-merge-cases";

type Stored = { repositories: [{ workItems: [{ pullRequest: Record<string, unknown> }, { route: { destination: string } }] }] };

const STEP = withStep("", { does: "Publish the page.", how: "By hand.", grounds: "It leaves the machine.", by: "crafter" });
const HEAVY = withDecision("", DECISION);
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
  const takes = async (): Promise<void> => expect(await c.asked({ type: "markStepTaken", requestId: 1, workItemId: w.first.id, stepId: text === RETURNED ? 2 : 1 })).toMatchObject({ type: "done" });
  /** Waits until the lists show no hold of the person's. */
  const lifted = () => c.until(() => (shown()?.personHold === undefined && shown()?.heldForPerson === undefined ? true : undefined));
  return { ...w, run, c, exits, shown, leaves, takes, lifted, answers: () => fails.forEach((name) => w.gh.unset(name)) };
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
    await exit(w.exits);
    expect([w.exits, stored(w.run)]).toEqual([["idle"], ["merged", "open"]]);
  });

  it("ends where they reversed the heavy decision, whose commit lapses the inspection, also where they left before that commit (S4)", async () => {
    const w = await held(HEAVY, "read", "hold");
    expect(await w.c.asked({ type: "reverseDecision", requestId: 1, workItemId: w.first.id, decisionId: 1, message: "Not this." })).toMatchObject({ type: "done" });
    await w.leaves();
    await exit(w.exits);
    expect([w.exits, stored(w.run), git(w.first.worktree, "status", "--porcelain")]).toEqual([["idle"], ["open", "open"], ""]);
  });

  it("PROBE second reversal", async () => {
    const w = await held(RETURNED, "step", "hold");
    expect(await w.c.asked({ type: "reverseDecision", requestId: 1, workItemId: w.first.id, decisionId: 1, message: "Again." })).toMatchObject({ type: "done" });
    await w.leaves();
    await exit(w.exits);
    expect([w.exits, stored(w.run), git(w.first.worktree, "status", "--porcelain")]).toEqual([["idle"], ["open", "open"], ""]);
  });

  it("ends where git refused the commit of the step they marked taken, which the lists say at once (S4)", async () => {
    const w = await held(STEP, "step", "hold");
    standIn(hookOf(w.first.worktree), "echo no >&2; exit 1");
    await w.takes();
    await w.c.until(() => (w.shown()?.personHold === "commit" ? true : undefined));
    await w.leaves();
    await exit(w.exits);
    expect([w.exits, stored(w.run), pullRequests(w.run)[0]?.personHold]).toEqual([["idle"], ["open", "open"], "step"]);
  });
});
