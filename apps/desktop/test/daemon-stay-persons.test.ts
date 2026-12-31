// layer: daemon
// How a running daemon with no client ends its stay where a merge a person
// gave Owlery turned to wait for them by a hold that the lists show and that
// names no `personHold` in the store, and stays by the one such hold that
// ends by itself, a check GitHub does not list yet, and where the base's move
// alone lapsed the inspection, which leaves no hold (#2049 S4, S3), over real
// git and a stand-in for `gh`. The holds the store names are in
// `daemon-stay-merge.test.ts`, and what each does to the wait, from values, in
// `stay.test.ts`.
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { workItemDirectory } from "../src/daemon/decision-record";
import { INSPECTION_FILE } from "../src/daemon/inspection-records";
import { TEST_RUNNER_KEY } from "../src/daemon/test-runner";
import { client } from "./chain-run";
import { head } from "./chain-work-item";
import { onOwlChain } from "./daemon-route-commit-cases";
import { noticeStandIn } from "./notice-stand-in";
import { removeFolder } from "./remove-folder";
import { branchOf, git } from "./repositories";
import { REFUSES, signsThrough } from "./signing-program";
import { exit, leaves, mergeWaits, NO_EXIT, pullRequests, type Run, RUNS, staying, stored, waits } from "./stay-merges";
import { pause, until } from "./waits";
import { BASE, checkRun, cleanups, delegated, urlOf, watching } from "./watch-merge-cases";

/** Writes a file of the worktree and commits it with everything else that changed, and gives the commit. */
function commits(worktree: string, file: string, text: string): string {
  writeFileSync(join(worktree, file), text);
  git(worktree, "add", "--all");
  git(worktree, "commit", "--quiet", "--no-verify", "-m", `chore: change ${file}`);
  return head(worktree);
}

/** Has the first work item's head take back what another branch changed, with its inspection cleared there against the base before that branch, and gives the two commits of the base: before the other work and with it. The count of the head's commits the base lacks falls at that move. */
function takenBack(worktree: string, branch: string): [string, string] {
  git(worktree, "checkout", "--quiet", "--detach", BASE);
  const before = commits(worktree, "shared.txt", "The first text\n");
  const after = commits(worktree, "shared.txt", "The other text\n");
  git(worktree, "checkout", "--quiet", branch);
  git(worktree, "merge", "--quiet", "--no-ff", "-m", "chore: merge the other work", after);
  const cleared = commits(worktree, "shared.txt", "The first text\n");
  const directory = workItemDirectory(worktree, branch)!;
  const [, target, base] = /^target: ([0-9a-f]+) against \S+@([0-9a-f]+)/mu.exec(readFileSync(join(directory, INSPECTION_FILE), "utf8"))!;
  for (const name of git(worktree, "grep", "-l", target!, "--", relative(worktree, directory)).trim().split("\n")) writeFileSync(join(worktree, name), readFileSync(join(worktree, name), "utf8").replaceAll(target!, cleared).replaceAll(base!, before));
  git(worktree, "commit", "--quiet", "--no-verify", "--all", "-m", "chore: record the run and the verdict");
  return [before, after];
}

/** Has the base name the check that runs the suite, so the first work item's head needs no run of the broad gate and holds none, and gives the two commits of the base: with that name and without it. The count of the head's commits the base lacks stays as it is at that move. */
function unnamed(worktree: string, branch: string): [string, string] {
  const config = join("agentory", "config.json");
  git(worktree, "checkout", "--quiet", "--detach", BASE);
  const stands = readFileSync(join(worktree, config), "utf8");
  const before = commits(worktree, config, JSON.stringify({ ...(JSON.parse(stands) as object), [TEST_RUNNER_KEY]: "suite" }));
  const after = commits(worktree, config, stands);
  git(worktree, "checkout", "--quiet", branch);
  git(worktree, "rm", "--quiet", join(relative(worktree, workItemDirectory(worktree, branch)!), "trail", "gate.md"));
  git(worktree, "commit", "--quiet", "--no-verify", "-m", "chore: hold no run of the broad gate");
  return [before, after];
}

describe("a daemon with no client and a merge the lists show as held for the person (#2049)", () => {
  it("ends where git refused the commit the merge waits for, here the one of a change of the route, which the store holds as no hold (S4)", async () => {
    const { exits, options } = staying({ wordPassMs: 50, wordRetryMs: 200, commitPollMs: 200 });
    const w = await watching(({ set }) => (set("runs", RUNS), set("draft-2")), {}, null, true, options);
    const { repo } = w.made;
    onOwlChain({ repo }, []);
    git(repo, "update-ref", "refs/remotes/origin/main", "main");
    git(repo, "symbolic-ref", "refs/remotes/origin/HEAD", "refs/remotes/origin/main");
    await until(() => (JSON.stringify(mergeWaits(w)) === JSON.stringify([{ is: "merge", workItemId: w.first.id }]) ? true : undefined), "the wait for the first merge", { read: () => waits(w) });
    signsThrough(w.first.worktree, REFUSES);
    expect(await w.c.asked({ type: "changeRoute", requestId: 1, workItemId: w.first.id, route: { route: "whole", destination: "merge" }, grounds: "It grew." })).toMatchObject({ type: "done" });
    await w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.personHold === "commit" ? true : undefined));
    // The workflow run counts as a check that runs, so the daemon ends only once it has ended too.
    w.gh.unset("runs");
    w.c.socket.close();
    await exit(w, exits);
    expect([exits, stored(w), pullRequests(w)[0]?.personHold, pullRequests(w)[0]?.heldForPerson]).toEqual([["idle"], ["open", "open"], undefined, undefined]);
  });

  it("ends where a cut stage's files hold the merge, which the store marks as the person's and names by no hold (S4)", async () => {
    const { exits, options } = staying();
    const w = await watching(({ set }) => set("runs", RUNS), {}, null, true, options);
    await leaves(w, w.first.id, w.second.id);
    // The unit that tells what a cut stage left is `cut-stage-files.test.ts`'s. Its answer alone is read here.
    const told = vi.spyOn(w.d["parts"].pullRequest["cutFiles"], "beforeMerge").mockResolvedValue("A cut stage's files hold the merge.");
    cleanups.push(() => told.mockRestore());
    w.gh.set("behind", "0");
    w.gh.unset("runs");
    await exit(w, exits);
    expect([exits, stored(w), pullRequests(w).map((pullRequest) => [pullRequest?.heldForPerson, pullRequest?.personHold])]).toEqual([["idle"], ["open", "open"], [[true, undefined], [true, undefined]]]);
  });

  it("stays while GitHub does not list a check the merge needs yet, though the store marks that hold as the person's, and merges once GitHub lists it (S3)", async () => {
    const { exits, options } = staying();
    const w = await watching(({ set }) => (set("runs", RUNS), ["checks-1", "checks-2"].forEach((name) => set(name, "[]"))), {}, null, true, options);
    await leaves(w, w.first.id, w.second.id);
    // A wait that measures time on purpose: an exit of a daemon that nothing keeps would have come within it.
    await pause(NO_EXIT, "no exit while GitHub does not list the check");
    expect([exits, pullRequests(w).map((pullRequest) => [pullRequest?.heldForPerson, pullRequest?.personHold])]).toEqual([[], [[true, undefined], [true, undefined]]]);
    w.gh.set("behind", "0");
    for (const name of ["checks-1", "checks-2", "runs"]) w.gh.unset(name);
    await exit(w, exits);
    expect([exits, stored(w)]).toEqual([["idle"], ["merged", "merged"]]);
  });
});

describe("a daemon with no client and a merge whose inspection the base alone lapsed (#2049)", () => {
  it.each<[string, typeof takenBack]>([
    ["gained work the inspected head had taken back", takenBack],
    ["names the check that runs the suite no more", unnamed],
  ])("ends where the base %s once they left, which lapses the inspection at the same head, and tells them so (S4)", async (_says, moved) => {
    const folder = mkdtempSync(join(tmpdir(), "owlery-stay-persons-"));
    cleanups.push(() => removeFolder(folder));
    const program = noticeStandIn(folder);
    const { exits, options } = staying({ noticeGatherMs: 0, noticeApartMs: 0, notifier: program.notifier });
    const w = await delegated(({ set }) => (set("runs", RUNS), set("behind", "0"), set("checks-1", JSON.stringify([checkRun("inspection", "SUCCESS"), checkRun("suite", "SUCCESS")]))));
    const item = w.workItems[0]!;
    const { id, worktree, title } = item;
    const [before, after] = moved(worktree, branchOf(item));
    const base = (to: string): string => git(worktree, "update-ref", `refs/heads/${BASE}`, to);
    base(before);
    const store = JSON.parse(readFileSync(w.file, "utf8")) as { repositories: [{ workItems: [{ pullRequest: Record<string, unknown> }, { route: { destination: string } }] }] };
    const [first, second] = store.repositories[0].workItems;
    Object.assign(first.pullRequest, { head: head(worktree), pushed: head(worktree) });
    second.route.destination = "pull-request";
    writeFileSync(w.file, JSON.stringify(store), { mode: 0o600 });
    const started = await w.start({ gh: w.gh.gh, ...options });
    const c = await client(started, cleanups);
    await c.message("ready");
    const run: Run = { d: started.d, c, runDir: w.runDir };
    await c.until(() => (c.workItem(id)?.inspection?.state === "cleared" ? true : undefined));
    const asked = vi.spyOn(run.d["parts"].reads, "readBranchNow");
    cleanups.push(() => asked.mockRestore());
    /** How often a read of the watch had the branch read anew. */
    const anew = (): number => asked.mock.calls.filter(([, facts]) => facts === true).length;
    const views = (): number => w.gh.calls().filter((call) => call.includes(` pr view ${urlOf(id)} `)).length;
    await leaves(run, id);
    expect(anew()).toBe(0);
    base(after);
    await until(() => (mergeWaits(run).length === 0 && program.said().length > 0 ? true : undefined), "the end of the wait for the merge, and the notice of the lapse", { read: () => [waits(run), program.said()] });
    // The workflow run counts as a check that runs, so it alone keeps the daemon until it ends.
    w.gh.unset("runs");
    await exit(run, exits);
    // The second work item's own checks passed once its run ended, which finishes it.
    await until(() => (program.said().length >= 2 ? true : undefined), "the notice of each work item", { read: () => program.said() });
    expect([exits, stored(run), pullRequests(run)[0]?.personHold, program.said()]).toEqual([["idle"], ["open", "open"], undefined, [[{ title, body: "Inspection lapsed" }], [{ title: w.workItems[1]!.title, body: "Finished" }]]]);
    // The reads of the pull request go on in the process of the case, and none of them has the branch read again.
    const [times, read] = [anew(), views()];
    await until(() => (views() > read + 2 ? true : undefined), "three more reads of the pull request");
    expect(anew()).toBe(times);
  });
});
