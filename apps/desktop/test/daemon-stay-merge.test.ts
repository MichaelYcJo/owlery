// layer: daemon
// How long a running daemon with no client stays for a merge a person gave
// Owlery (`src/daemon/watch-waits.ts`, #2049 S3, S4, S5, S10 and S13), over
// real git: work items the daemon's own chain cleared, a bare remote and a
// stand-in for `gh`, whose merge moves the remote's branch where a case reads
// it there. What each hold of a merge does to the wait is `stay.test.ts`'s,
// from values, the exit of a daemon that waits for a check is in
// `daemon-stay.test.ts`, and a merge a release's close holds back is in
// `daemon-release-hold.test.ts`.
import { readFileSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { describe, expect, it } from "vitest";
import type { DaemonOptions } from "../src/daemon/daemon";
import { type IdleCause, STAY_LIMIT_MS, type Wait } from "../src/daemon/stay";
import type { PullRequest } from "../src/shared/protocol-github";
import { BASE, baseMoved, broughtCleared, turnGh, urlOf } from "./bring-up-world";
import { client, standing } from "./chain-run";
import { NOW, head } from "./chain-work-item";
import { git } from "./repositories";
import { pause, until } from "./waits";
import { cleanups, reviewsOf, watching } from "./watch-merge-cases";
import { world } from "./worlds";

/** The idle wait of the daemons here. */
const IDLE = 50;
/** What a case lets pass for an exit that must not come: many idle waits. */
const NO_EXIT = 600;
/** A time between two reads of a pull request that no case reaches, so the only reads are the ones something asks for. */
const NO_READ = 600_000;
/** The answer that says a workflow run of the head has not ended, though every check of the pull request passed, so the merge alone waits. */
const RUNS = JSON.stringify({ total_count: 1, workflow_runs: [{ id: 9, workflow_id: 3, event: "pull_request", name: "check", status: "in_progress", conclusion: null, run_started_at: "2026-12-16T10:00:00Z" }] });

/** The options of a daemon whose clock the case moves, and `exits`, why it asked to exit, each time. */
function staying(more: Partial<DaemonOptions> = {}) {
  const exits: IdleCause[] = [];
  const clock = { now: NOW };
  return { exits, clock, options: { prPollMs: 50, prRestPollMs: 50, idleExitMs: IDLE, onIdle: (cause: IdleCause) => void exits.push(cause), now: () => clock.now, ...more } satisfies Partial<DaemonOptions> };
}
type Run = { d: Awaited<ReturnType<typeof standing>>["d"]; c: Awaited<ReturnType<typeof client>>; runDir: string };
/** What the daemon's watch waits for now. */
const waits = ({ d }: Run): Wait[] => d["parts"].pullRequest.waits.waits();
/** Waits until the watch waits for the merge of each work item given, and for nothing else, and has the only client leave. */
async function leaves(run: Run, ...ids: number[]): Promise<void> {
  const wanted = JSON.stringify(ids.map((workItemId) => ({ is: "merge", workItemId })));
  await until(() => (JSON.stringify(waits(run)) === wanted ? true : undefined), "the wait for each merge alone", { read: () => waits(run) });
  run.c.socket.close();
  await until(() => (run.d["clients"].size === 0 ? true : undefined), "the daemon's end of the connection");
}
/** The pull requests the store holds, by their work items' order. */
const pullRequests = ({ runDir }: Run): (PullRequest | null)[] => (JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8")) as { repositories: { workItems: { pullRequest: PullRequest | null }[] }[] }).repositories[0]!.workItems.map(({ pullRequest }) => pullRequest);
/** The states of those pull requests. */
const stored = (run: Run): (string | undefined)[] => pullRequests(run).map((pullRequest) => pullRequest?.state);
const exit = (exits: IdleCause[]): Promise<true> => until(() => (exits.length > 0 ? true : undefined), "the daemon's own request to exit");

const broughtWork = world(() => broughtCleared(["Brought work"]));

/** The world's work item on a daemon that stays, with a client: its branch on the bare remote, and its open pull request #1 into `release/x`, whose checks passed while a workflow run of its head goes on, until the case takes `running-1` away. */
async function brought() {
  const stood = await standing(cleanups, ["Brought work"], { world: broughtWork, gateCommand: "false" });
  await stood.d.close();
  const [item] = stood.workItems as [(typeof stood.workItems)[number]];
  const gh = turnGh(stood.made.base);
  const at = head(item.worktree);
  git(item.worktree, "push", "--quiet", "origin", "HEAD");
  writeFileSync(join(stood.made.base, "turn-gh", `pr-${basename(item.worktree)}`), "1");
  const file = join(stood.runDir, "repositories.json");
  const store = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: { pullRequest: PullRequest | null }[] }[] };
  store.repositories[0]!.workItems[0]!.pullRequest = { number: 1, url: urlOf(1), state: "open", head: at, pushed: at, checks: "passed", list: [{ name: "inspection", state: "passed", link: null }], listCount: 1, readAt: 1, failure: null, base: BASE, draft: false };
  writeFileSync(file, JSON.stringify(store), { mode: 0o600 });
  gh.set("running-1");
  const { exits, options } = staying();
  const started = await stood.start({ gh: gh.gh, ...options });
  const c = await client(started, cleanups);
  await c.message("ready");
  const run: Run = { d: started.d, c, runDir: stood.runDir };
  /** The commit the bare remote holds for the pull request's base. */
  const base = (): string => git(stood.remote, "rev-parse", `refs/heads/${BASE}`).trim();
  return { ...stood, item, at, gh, exits, run, base };
}

describe("a daemon with no client and a merge a person gave Owlery on its way (#2049)", () => {
  it("stays while a workflow run of the head and then a check goes on, merges the pull request once they have ended, and ends with nothing left to do (S3)", async () => {
    const w = await brought();
    await leaves(w.run, w.item.id);
    // A wait that measures time on purpose: an exit of a daemon that nothing keeps would have come within it.
    await pause(NO_EXIT, "no exit while a workflow run goes on");
    w.gh.set("pending-1");
    await until(() => (waits(w.run).some(({ is }) => is === "checks") ? true : undefined), "the read of the check that runs");
    // A read that saw the check pass would merge once the run is over, so the run ends only after a read of the check.
    w.gh.unset("running-1");
    await pause(NO_EXIT, "no exit while a check runs");
    expect([w.exits, w.base()]).toEqual([[], git(w.made.repo, "rev-parse", "main").trim()]);
    w.gh.unset("pending-1");
    await exit(w.exits);
    expect([w.exits, stored(w.run), w.base()]).toEqual([["idle"], ["merged"], w.at]);
  });

  it("brings the branch up to the tip its base moved to, pushes it, merges it, and then ends (S3)", async () => {
    const w = await brought();
    await leaves(w.run, w.item.id);
    const moved = baseMoved(w.made, w.remote, { "other.txt": "Other work\n" });
    // A read that compared the head with the base before it moved would merge once the run is over, so the run ends only after a read begun since.
    const views = (): number => w.gh.calls().filter((call) => call.includes(" pr view ")).length;
    const before = views();
    await until(() => (views() >= before + 2 ? true : undefined), "a read begun after the base moved");
    w.gh.unset("running-1");
    await exit(w.exits);
    const parents = git(w.remote, "log", "-1", "--format=%P", `refs/heads/${BASE}`).trim().split(" ");
    expect([w.exits, stored(w.run), parents]).toEqual([["idle"], ["merged"], [w.at, moved]]);
  });

  it("goes on through reads that GitHub or git did not answer, and merges once one is answered (S5)", async () => {
    const { exits, options } = staying();
    const w = await watching(({ set }) => set("runs", RUNS), {}, null, true, options);
    await leaves(w, w.first.id, w.second.id);
    const unsettled = () => until(() => (waits(w).length === 2 && waits(w).every((wait) => wait.is === "merge" && wait.unsettled === true) ? true : undefined), "the reads that did not judge the merges", { read: () => waits(w) });
    for (const fails of ["repo-fails", "view-fails"]) {
      const files = fails === "repo-fails" ? [fails] : [w.first, w.second].map(({ id }) => `${fails}-${String(id)}`);
      for (const file of files) w.gh.set(file);
      await unsettled();
      // A wait that measures time on purpose: an exit of a daemon that nothing keeps would have come within it.
      await pause(NO_EXIT, "no exit while the reads fail");
      expect(exits).toEqual([]);
      for (const file of files) w.gh.unset(file);
      await until(() => (waits(w).some((wait) => "unsettled" in wait) ? undefined : true), "the reads that judged the merges again");
    }
    w.gh.set("behind", "0");
    w.gh.unset("runs");
    await exit(exits);
    expect([exits, stored(w)]).toEqual([["idle"], ["merged", "merged"]]);
  });

  it("ends once each merge waits for the person, here as a draft, and merges nothing (S4)", async () => {
    const { exits, options } = staying();
    const w = await watching(({ set }) => set("runs", RUNS), {}, null, true, options);
    await leaves(w, w.first.id, w.second.id);
    w.gh.set(`draft-${String(w.first.id)}`);
    await until(() => (waits(w).length === 1 ? true : undefined), "the read that finds the first a draft");
    // A wait that measures time on purpose: an exit of a daemon that nothing keeps would have come within it.
    await pause(NO_EXIT, "no exit while the second merge is on its way");
    expect(exits).toEqual([]);
    w.gh.set(`draft-${String(w.second.id)}`);
    await exit(exits);
    expect([exits, stored(w), w.gh.calls().filter((call) => call.startsWith("merged "))]).toEqual([["idle"], ["open", "open"], []]);
  });

  it.each(["a review that requests changes", "a head no inspection has cleared"] as const)("ends once each merge waits for %s, and merges nothing (S4)", async (by) => {
    const { exits, options } = staying();
    const w = await watching(({ set }) => set("runs", RUNS), {}, null, true, options);
    await leaves(w, w.first.id, w.second.id);
    if (by === "a review that requests changes") w.gh.set("reviews", reviewsOf(["octocat", "CHANGES_REQUESTED", 1]));
    else {
      for (const { worktree } of [w.first, w.second]) {
        writeFileSync(join(worktree, "by-hand.ts"), "export const byHand = 1;\n");
        git(worktree, "add", "by-hand.ts");
        git(worktree, "commit", "--quiet", "-m", "fix: by hand");
      }
    }
    await exit(exits);
    // Neither hold is one `personHold` names, which would end the wait without the review or the inspection.
    expect(pullRequests(w).map((pullRequest) => pullRequest?.personHold)).toEqual([undefined, undefined]);
    expect([exits, stored(w), w.gh.calls().filter((call) => call.startsWith("merged "))]).toEqual([["idle"], ["open", "open"], []]);
  });

  it("stays for a merge its first read asked of GitHub until a read says what became of it (S3)", async () => {
    const { exits, options } = staying();
    const w = await watching(({ set }) => ["lost-1", "draft-2", "behind"].forEach((name) => set(name, "0")), {}, null, true, options);
    await until(() => (JSON.stringify(waits(w)) === JSON.stringify([{ is: "merge", workItemId: 1, unsettled: true }]) ? true : undefined), "the wait for the merge whose end is unread", { read: () => waits(w) });
    w.c.socket.close();
    // A wait that measures time on purpose: an exit of a daemon that nothing keeps would have come within it.
    await pause(NO_EXIT, "no exit while no read says what became of the merge");
    expect([exits, stored(w)]).toEqual([[], ["open", "open"]]);
    w.gh.unset("lost-1");
    w.gh.unset("view-fails-1");
    await exit(exits);
    expect([exits, stored(w)]).toEqual([["idle"], ["merged", "open"]]);
  });

  it("holds no wait for a work item whose id is free for a new one", async () => {
    const w = await watching(({ set }) => set("runs", RUNS));
    await until(() => (waits(w).length === 2 ? true : undefined), "the wait for each merge");
    w.d["parts"].pullRequest.dropTexts(w.first.id);
    expect(waits(w)).toEqual([{ is: "merge", workItemId: w.second.id }]);
  });

  it("makes at the last read a merge that came to be owed while the Mac slept, and ends at the limit where one is not (S10, S13)", async () => {
    const { exits, clock, options } = staying({ prPollMs: NO_READ, prRestPollMs: NO_READ });
    const w = await watching(({ set }) => set("runs", RUNS), {}, null, true, options);
    await leaves(w, w.first.id, w.second.id);
    // No read is under way as GitHub's answers change, so the last read alone gives them.
    await until(() => (w.d["parts"].pullRequest.watching === undefined ? true : undefined), "the end of the reads the client's hello asked for");
    w.gh.set("behind", "0");
    w.gh.set(`checks-${String(w.second.id)}`, "[]");
    w.gh.unset("runs");
    clock.now += STAY_LIMIT_MS;
    await exit(exits);
    expect([exits, stored(w)]).toEqual([["wait limit"], ["merged", "open"]]);
  });
});
