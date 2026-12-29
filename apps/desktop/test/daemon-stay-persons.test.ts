// layer: daemon
// How a running daemon with no client ends its stay where a merge a person
// gave Owlery turned to wait for them by a hold that the lists show and that
// names no `personHold` in the store, and stays by the one such hold that
// ends by itself, a check GitHub does not list yet (#2049 S4, S3), over real
// git and a stand-in for `gh`. The holds the store names are in
// `daemon-stay-merge.test.ts`, and what each does to the wait, from values, in
// `stay.test.ts`.
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { onOwlChain } from "./daemon-route-commit-cases";
import { git } from "./repositories";
import { standIn } from "./stand-ins";
import { exit, leaves, NO_EXIT, pullRequests, RUNS, stored, staying, waits } from "./stay-merges";
import { pause, until } from "./waits";
import { cleanups, watching } from "./watch-merge-cases";

describe("a daemon with no client and a merge the lists show as held for the person (#2049)", () => {
  it("ends where a hook refused the commit the merge waits for, here the one of a change of the route, which the store holds as no hold (S4)", async () => {
    const { exits, options } = staying({ wordPassMs: 50, wordRetryMs: 200, commitPollMs: 200 });
    const w = await watching(({ set }) => (set("runs", RUNS), set("draft-2")), {}, null, true, options);
    const { repo } = w.made;
    onOwlChain({ repo }, []);
    git(repo, "update-ref", "refs/remotes/origin/main", "main");
    git(repo, "symbolic-ref", "refs/remotes/origin/HEAD", "refs/remotes/origin/main");
    await until(() => (JSON.stringify(waits(w)) === JSON.stringify([{ is: "merge", workItemId: w.first.id }]) ? true : undefined), "the wait for the first merge", { read: () => waits(w) });
    const hook = resolve(w.first.worktree, git(w.first.worktree, "rev-parse", "--git-path", "hooks/pre-commit").trim());
    mkdirSync(dirname(hook), { recursive: true });
    standIn(hook, "echo no >&2; exit 1");
    expect(await w.c.asked({ type: "changeRoute", requestId: 1, workItemId: w.first.id, route: { route: "whole", destination: "merge" }, grounds: "It grew." })).toMatchObject({ type: "done" });
    await w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.personHold === "commit" ? true : undefined));
    w.c.socket.close();
    await exit(exits);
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
    await exit(exits);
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
    await exit(exits);
    expect([exits, stored(w)]).toEqual([["idle"], ["merged", "merged"]]);
  });
});
