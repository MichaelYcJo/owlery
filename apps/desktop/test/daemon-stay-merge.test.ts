// layer: daemon
// How long a running daemon with no client stays for a merge a person gave
// Owlery (`src/daemon/watch-waits.ts`, #2049 S3, S4 and S5), over real git:
// work items the daemon's own chain cleared, a bare remote and a stand-in for
// `gh`, whose merge moves the remote's branch where a case reads it there. What each hold of a merge does to the wait is `stay.test.ts`'s,
// from values, the exit of a daemon that waits for a check is in
// `daemon-stay.test.ts`, its end at the limit of its waits in
// `daemon-stay-limit.test.ts`, and a merge a release's close holds back is in
// `daemon-release-hold.test.ts`.
import { readFileSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { describe, expect, it } from "vitest";
import type { PullRequest } from "../src/shared/protocol-github";
import { BASE, baseMoved, broughtCleared, turnGh, urlOf } from "./bring-up-world";
import { client, standing } from "./chain-run";
import { head } from "./chain-work-item";
import { git } from "./repositories";
import { exit, leaves, mergeWaits, NO_EXIT, pullRequests, type Run, RUNS, staying, stored, waits } from "./stay-merges";
import { pause, until } from "./waits";
import { cleanups, reviewsOf, watching } from "./watch-merge-cases";
import { world } from "./worlds";

const broughtWork = world(() => broughtCleared(["Brought work"]));

/** The world's work item on a daemon that stays, with a client: its branch on the bare remote, and its open pull request #1 into `release/x`, whose checks passed while a workflow run of its head goes on, until the case takes `running-1` away. */
async function brought() {
  const stood = await standing(cleanups, ["Brought work"], { world: broughtWork, gateCommand: "false" });
  await stood.d.close();
  const [item] = stood.workItems as [(typeof stood.workItems)[number]];
  const gh = turnGh(cleanups, stood.made.base);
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
    // The run counts as a check that runs too, so the check's own entry says that a read saw it.
    await until(() => (pullRequests(w.run)[0]?.list.some(({ name, state }) => name === "inspection" && state === "pending") === true ? true : undefined), "the read of the check that runs", { read: () => pullRequests(w.run)[0]?.list });
    // A read that saw the check pass would merge once the run is over, so the run ends only after a read of the check.
    w.gh.unset("running-1");
    await pause(NO_EXIT, "no exit while a check runs");
    expect([w.exits, w.base()]).toEqual([[], git(w.made.repo, "rev-parse", "main").trim()]);
    w.gh.unset("pending-1");
    await exit(w.run, w.exits);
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
    await exit(w.run, w.exits);
    const parents = git(w.remote, "log", "-1", "--format=%P", `refs/heads/${BASE}`).trim().split(" ");
    expect([w.exits, stored(w.run), parents]).toEqual([["idle"], ["merged"], [w.at, moved]]);
  });

  it("goes on through reads that GitHub or git did not answer, and merges once one is answered (S5)", async () => {
    const { exits, options } = staying();
    const w = await watching(({ set }) => set("runs", RUNS), {}, null, true, options);
    await leaves(w, w.first.id, w.second.id);
    const unsettled = () => until(() => (mergeWaits(w).length === 2 && mergeWaits(w).every((wait) => "unsettled" in wait) ? true : undefined), "the reads that did not judge the merges", { read: () => waits(w) });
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
    await exit(w, exits);
    expect([exits, stored(w)]).toEqual([["idle"], ["merged", "merged"]]);
  });

  it("ends once each merge waits for the person, here as a draft, and merges nothing (S4)", async () => {
    const { exits, options } = staying();
    const w = await watching(({ set }) => set("runs", RUNS), {}, null, true, options);
    await leaves(w, w.first.id, w.second.id);
    w.gh.set(`draft-${String(w.first.id)}`);
    await until(() => (mergeWaits(w).length === 1 ? true : undefined), "the read that finds the first a draft");
    // A wait that measures time on purpose: an exit of a daemon that nothing keeps would have come within it.
    await pause(NO_EXIT, "no exit while the second merge is on its way");
    expect(exits).toEqual([]);
    w.gh.set(`draft-${String(w.second.id)}`);
    await until(() => (mergeWaits(w).length === 0 ? true : undefined), "the read that finds the second a draft");
    // The workflow run counts as a check that runs, so it alone keeps the daemon until it ends.
    w.gh.unset("runs");
    await exit(w, exits);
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
    await until(() => (mergeWaits(w).length === 0 ? true : undefined), "the reads that find each merge waits for the person");
    // The workflow run counts as a check that runs, so it alone keeps the daemon until it ends.
    w.gh.unset("runs");
    await exit(w, exits);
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
    await exit(w, exits);
    expect([exits, stored(w)]).toEqual([["idle"], ["merged", "open"]]);
  });

  it("holds no wait for a work item whose id is free for a new one", async () => {
    const w = await watching(({ set }) => set("runs", RUNS));
    // Settled waits, since one no read has judged is read from the store and the branch, and not from what the drop lets go.
    await until(() => (mergeWaits(w).filter((wait) => !("unsettled" in wait)).length === 2 ? true : undefined), "the wait for each merge that a read judged");
    w.d["parts"].workItems.dropWorkItems(new Set([w.first.id]));
    expect(mergeWaits(w)).toEqual([{ is: "merge", workItemId: w.second.id }]);
  });
});
