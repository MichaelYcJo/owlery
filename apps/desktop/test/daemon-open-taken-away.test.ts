// layer: daemon
// The opening of a work item's pull request, by the chain's stage and by a
// press of "Open pull request", beside what a person does meanwhile: a change
// of the route, and an act that takes the work item away
// (`src/daemon/pull-request-send.ts`, `src/daemon/daemon-pull-request-stage.ts`,
// `src/daemon/work-item-writes.ts`; `frame/design.md` S19 and S20 of #2200 and
// S24 to S26 of #2218). Each case holds one step of the sending: a git before
// the push, the push at the remote, the last list of `gh` before the opening,
// or the opening itself. The work item's chain was cleared, on real git with a
// bare remote and a stand-in for `gh`, so the stage runs alone, no case starts
// an agent and none reaches GitHub. The merge beside such an act stands in
// `daemon-merge-taken-away.test.ts`.
import { existsSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { LOSS_CHANGED_SAYS } from "../src/daemon/archive-delete";
import type { Chain } from "../src/shared/protocol-chain";
import { onOwlChain } from "./chain-delegated";
import { clean, roles } from "./chain-roles";
import { heldGit, standing, stageWorld } from "./chain-run";
import { type Cleanups, commitsAfterMain, head } from "./chain-work-item";
import { git } from "./repositories";
import { standIn } from "./stand-ins";
import { ARCHIVE, ARCHIVE_REMOVING, DELETE, DELETE_UNFORCED, REMOVAL, REMOVAL_DELETING, answerTo, heldChanges, pressedBehind, pushedAway, refusedWhile } from "./taken-away";
import { until } from "./waits";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const clearedWork = world(() => stageWorld("cleared"));

/** The steps of the sending a case holds: git's read of the paths the repository ignores, before the push; the push itself, in a hook of the remote; the list of the branch's merged pull requests, between the push and the opening; and the opening. */
type Step = "before the push" | "the push" | "before the opening" | "the opening";

const kinds = (chain: Chain | null | undefined): [string, string][] | undefined => chain?.stages.map(({ kind, state }) => [kind, state]);

/** A daemon on the cleared work item whose sending stops at the step given, until `release`. */
async function holding(step: Step) {
  const built = await clearedWork.copy(cleanups);
  const ignored = step === "before the push" ? heldGit(cleanups, built.base, 'case " $* " in *" check-ignore --no-index "*) true ;; *) false ;; esac') : null;
  const stood = await standing(cleanups, ["Cleared work"], { world: { copy: () => Promise.resolve(built) }, roleAdapter: roles({ proofer: clean }) });
  const { c, gh, remote } = stood;
  const item = stood.workItems[0]!;
  const [arrived, released] = [join(built.base, "push-arrived"), join(built.base, "push-released")];
  if (step === "the push") {
    standIn(join(remote, "hooks", "pre-receive"), `touch '${arrived}'; while [ ! -e '${released}' ] && [ -e "$0" ]; do sleep 0.02; done`);
    cleanups.push(() => (existsSync(built.base) ? writeFileSync(released, "") : undefined));
  }
  const kind = step === "the opening" ? "create" : "merged";
  if (step === "before the opening" || step === "the opening") gh.answer(kind, { held: true });
  const creates = (): number => gh.calls().filter((call) => call[1] === "create").length;
  const reached = (): boolean => (ignored !== null ? ignored.waiting() : step === "the push" ? existsSync(arrived) : gh.calls().some((call) => (kind === "create" ? call[1] === "create" : call.includes("merged"))));
  return {
    ...stood,
    item,
    at: head(item.worktree),
    creates,
    /** The branches the remote holds, each as `<name> <commit>`. */
    pushed: (): string[] => git(remote, "for-each-ref", "--format=%(refname:short) %(objectname)", "refs/heads").split("\n").filter((line) => line !== ""),
    waits: () => until(() => (reached() ? true : undefined), `the sending at its step ${step}`),
    release: () => (ignored !== null ? ignored.release() : step === "the push" ? writeFileSync(released, "") : gh.release(kind)),
    chain: (): Chain | null | undefined => c.workItem(item.id)?.chain,
    /** Starts the chain, whose one stage sends the head, waits until that stage stands at the step, and gives how long that took, in milliseconds. */
    async starts(): Promise<number> {
      const from = performance.now();
      expect(await c.startChain(item.id)).toBe("done");
      await this.waits();
      await until(() => (kinds(this.chain())?.at(-1)?.[0] === "pull-request" ? true : undefined), "the lists with the stage");
      return performance.now() - from;
    },
    /** Pushes the commit before the head to the branch given, before the push the case holds. */
    older(branch: string): void {
      writeFileSync(released, "");
      git(item.worktree, "push", "--quiet", "origin", `HEAD~1:refs/heads/${branch}`);
      for (const mark of [arrived, released]) rmSync(mark);
    },
    /** Holds the list before the opening too, lets the held push land, and waits until the sending asks for that list. */
    async lands(): Promise<void> {
      gh.answer("merged", { held: true });
      writeFileSync(released, "");
      await until(() => (gh.calls().some((call) => call.includes("merged")) ? true : undefined), "the list after the push landed");
    },
    /** Waits until the chain runs no more. */
    ended: () => until(() => (stood.d["chains"].has(item.id) ? undefined : true), "the chain's end"),
  };
}

describe("the chain's stage beside a change of the route", () => {
  it.each(["before the push", "before the opening"] as const)("sends nothing after a change of the route to one that ends at the branch, made %s, commits the change and goes on at the new route with no failed stage; a branch pushed by then stays (S19)", async (step) => {
    const on = await holding(step);
    onOwlChain(on.made.repo);
    await on.starts();
    expect(await answerTo(on.c, { type: "changeRoute", workItemId: on.item.id, route: { route: "whole", destination: "stop" }, grounds: "Keep the branch." })).toMatchObject({ type: "done" });
    on.release();
    const chain = await on.c.chain(on.item.id, "rested");
    expect(kinds(chain)?.filter(([kind, state]) => kind === "pull-request" || state === "failed")).toEqual([]);
    expect(commitsAfterMain(on.item.worktree).map(({ subject }) => subject)).toContain("chore: record the person's change of the work item's route");
    expect([on.creates(), on.pushed(), on.c.workItem(on.item.id)?.pullRequest]).toEqual([0, step === "before the push" ? [] : [`${on.item.branch!} ${on.at}`], null]);
  });
});

describe("the chain's stage beside an act that takes the work item away", () => {
  it.each([REMOVAL, DELETE, ARCHIVE_REMOVING].flatMap((act) => (["before the push", "before the opening"] as const).map((step) => ({ ...act, step }))))("sends nothing from the press on, while the act waits for its turn, and leaves no failed stage: $act, $step (S20)", async ({ step, ...act }) => {
    const on = await holding(step);
    await on.starts();
    const goes = heldChanges(on.d);
    const { answer } = await pressedBehind(on.c, act, on.item.id);
    on.release();
    await until(() => (kinds(on.chain())?.length === 0 ? true : undefined), "the stage taken off the chain");
    expect(on.creates()).toBe(0);
    goes();
    expect(await answer).toEqual({ type: "done", requestId: expect.any(Number) as number, ...(step === "before the push" ? {} : { said: pushedAway("Cleared work", on.item.branch!) }) });
    await on.ended();
    expect([on.creates(), on.pushed()]).toEqual([0, step === "before the push" ? [] : [`${on.item.branch!} ${on.at}`]]);
  });

  it.each([REMOVAL, DELETE, ARCHIVE])("has the act carried out while the push still runs, names in its answer the branch that can stand on the remote, and opens no pull request: $act (S25)", async (act) => {
    const on = await holding("the push");
    await on.starts();
    expect(await answerTo(on.c, await act.message(on.c, on.item.id))).toMatchObject({ type: "done", said: pushedAway("Cleared work", on.item.branch!) });
    expect(on.pushed()).toEqual([]);
    on.release();
    await on.ended();
    expect([on.creates(), on.pushed()]).toEqual([0, [`${on.item.branch!} ${on.at}`]]);
  });

  it.each([DELETE, DELETE_UNFORCED, REMOVAL_DELETING])("has a delete carried out whose turn comes once the push has put the commits it named on the remote, and opens no pull request: $act (S25)", async (act) => {
    const on = await holding("the push");
    await on.starts();
    const goes = heldChanges(on.d);
    const { answer } = await pressedBehind(on.c, act, on.item.id);
    on.release();
    await until(() => (kinds(on.chain())?.length === 0 ? true : undefined), "the stage taken off the chain");
    goes();
    expect(await answer).toEqual({ type: "done", requestId: expect.any(Number) as number, said: pushedAway("Cleared work", on.item.branch!) });
    await on.ended();
    expect([existsSync(on.item.worktree), on.creates(), on.pushed()]).toEqual([false, 0, [`${on.item.branch!} ${on.at}`]]);
  });

  it.each([DELETE, REMOVAL_DELETING])("has a delete carried out that the person read during the push and pressed once it had landed, and opens no pull request: $act (S25)", async (act) => {
    const on = await holding("the push");
    await on.starts();
    const read = await act.message(on.c, on.item.id);
    await on.lands();
    expect(await answerTo(on.c, read)).toEqual({ type: "done", requestId: expect.any(Number) as number, said: pushedAway("Cleared work", on.item.branch!) });
    on.gh.release("merged");
    await on.ended();
    expect([existsSync(on.item.worktree), on.creates(), on.pushed()]).toEqual([false, 0, [`${on.item.branch!} ${on.at}`]]);
  });

  it.each(["the work item's branch", "another branch"])("has a delete carried out whose push landed where the remote held an older commit of the work item before, on $0 (S25)", async (where) => {
    const on = await holding("the push");
    const older = where === "another branch" ? "another" : on.item.branch!;
    on.older(older);
    await on.starts();
    const goes = heldChanges(on.d);
    const { answer } = await pressedBehind(on.c, DELETE, on.item.id);
    on.release();
    await until(() => (kinds(on.chain())?.length === 0 ? true : undefined), "the stage taken off the chain");
    goes();
    expect(await answer).toEqual({ type: "done", requestId: expect.any(Number) as number, said: pushedAway("Cleared work", on.item.branch!) });
    expect([on.creates(), on.pushed()]).toEqual([0, expect.arrayContaining([`${on.item.branch!} ${on.at}`])]);
  });

  it.each([
    { act: DELETE, how: "deleted", when: "after" },
    { act: DELETE, how: "moved", when: "after" },
    { act: DELETE, how: "moved", when: "before" },
    { act: REMOVAL_DELETING, how: "deleted", when: "after" },
  ])("refuses a delete that would lose an older commit the remote held at the press, which the person was not shown, once somebody else $how the branch there $when the push came and the clone knows it: $act.act (S25)", async ({ act, how, when }) => {
    const on = await holding("the push");
    on.older(on.item.branch!);
    await on.starts();
    const goes = heldChanges(on.d);
    const { answer } = await pressedBehind(on.c, act, on.item.id);
    const ref = `refs/heads/${on.item.branch!}`;
    const elsewhere = (): void => {
      git(on.remote, "update-ref", ...(how === "deleted" ? ["-d", ref] : [ref, git(on.made.repo, "rev-parse", "main").trim()]));
      git(on.made.repo, "fetch", "--quiet", "--prune", "origin", "+refs/heads/*:refs/remotes/origin/*");
    };
    if (when === "before") elsewhere();
    on.release();
    await until(() => (kinds(on.chain())?.[0]?.[1] === "working" ? undefined : true), "the end of the sending");
    if (when === "after") elsewhere();
    goes();
    expect(await answer).toMatchObject({ type: "error", message: `${act === DELETE ? "" : "Cleared work: "}${LOSS_CHANGED_SAYS}` });
    expect([existsSync(on.item.worktree), git(on.made.repo, "rev-parse", ref).trim()]).toEqual([true, on.at]);
  });

  const change = (worktree: string): void => writeFileSync(join(worktree, "README.md"), "changed\n");
  it.each([
    { what: "a commit made", act: (worktree: string) => git(worktree, "commit", "--quiet", "--allow-empty", "-m", "Meanwhile") },
    { what: "a file changed", act: change },
    { what: "a changed file stashed", first: change, act: (worktree: string) => git(worktree, "stash", "push", "--quiet") },
    { what: "another branch made at its head", act: (worktree: string) => git(worktree, "branch", "another") },
  ])("refuses a delete for $what since the person read, though a push of its commits landed too (S25)", async ({ first, act }) => {
    const on = await holding("the push");
    await on.starts();
    first?.(on.item.worktree);
    const goes = heldChanges(on.d);
    const { answer } = await pressedBehind(on.c, DELETE, on.item.id);
    act(on.item.worktree);
    on.release();
    await until(() => (kinds(on.chain())?.length === 0 ? true : undefined), "the stage taken off the chain");
    goes();
    expect(await answer).toMatchObject({ type: "error", message: LOSS_CHANGED_SAYS });
    expect(existsSync(on.item.worktree)).toBe(true);
  });

  it("has each act refused while gh opens the pull request, with nothing changed, and the archive carried out once the pull request is stored (S24)", async () => {
    const on = await holding("the opening");
    await on.starts();
    for (const act of [REMOVAL, DELETE, ARCHIVE, ARCHIVE_REMOVING]) expect(await answerTo(on.c, await act.message(on.c, on.item.id)), act.act).toMatchObject({ type: "error", message: refusedWhile('opening the pull request of "Cleared work"', act) });
    on.release();
    expect(kinds(await on.c.chain(on.item.id, "rested"))).toEqual([["pull-request", "finished"]]);
    expect(on.c.workItem(on.item.id)).toMatchObject({ archivedAt: null, pullRequest: { number: 1, state: "open" } });
    expect(await answerTo(on.c, await ARCHIVE.message(on.c, on.item.id))).toEqual({ type: "done", requestId: expect.any(Number) as number });
  });

  it("waits for the answer of a delete, and opens the pull request once that delete is refused on a ground of its own, with one stage that finished (S26)", async () => {
    const on = await holding("before the opening");
    const turn = await on.starts();
    const goes = heldChanges(on.d);
    const read = await DELETE.message(on.c, on.item.id);
    const { answer } = await pressedBehind(on.c, { ...DELETE, message: () => Promise.resolve({ ...read, stamp: "another loss" }) }, on.item.id);
    on.release();
    await until(() => (kinds(on.chain())?.length === 0 ? true : undefined), "the stage taken off the chain");
    // A chain that did not wait for the act's answer would come to its stage again in the time its first turn took to come there.
    const tried = (): number => on.c.messages.filter((m) => m.type === "inbox" && kinds(m.workItems[0]?.chain)?.length === 1).length;
    const before = tried();
    await new Promise((resolve) => setTimeout(resolve, 2 * turn));
    expect([tried() - before, on.creates(), on.chain()?.state, on.chain()?.says]).toEqual([0, 0, "running", "The pull request stage waits, since work item 1 is being deleted. The chain goes on if that is refused."]);
    goes();
    expect(await answer).toMatchObject({ type: "error", message: LOSS_CHANGED_SAYS });
    const chain = await on.c.chain(on.item.id, "rested");
    expect([kinds(chain), on.creates(), chain.says]).toEqual([[["pull-request", "finished"]], 1, "Pull request #1 is open."]);
  });
});

describe("a press of Open pull request beside an act that takes the work item away", () => {
  /** Presses, and gives the answer to come once the sending stands at its step. */
  async function pressed(on: Awaited<ReturnType<typeof holding>>): Promise<{ press: ReturnType<typeof on.c.asked> }> {
    const press = on.c.asked({ type: "openPullRequest", requestId: 90, workItemId: on.item.id });
    await on.waits();
    return { press };
  }

  it.each([REMOVAL, DELETE, ARCHIVE_REMOVING].flatMap((act) => (["before the push", "before the opening"] as const).map((step) => ({ ...act, step }))))("is refused with why, and sends nothing, from the act's press on, and names the branch where it was pushed by then: $act, $step (S20)", async ({ step, ...act }) => {
    const on = await holding(step);
    const { press } = await pressed(on);
    const goes = heldChanges(on.d);
    const { answer } = await pressedBehind(on.c, act, on.item.id);
    on.release();
    const stays = step === "before the push" ? "" : `. Its commit ${on.at.slice(0, 7)} was pushed to the branch ${on.item.branch!} on origin before that, and stays there`;
    expect(await press).toEqual({ type: "error", requestId: 90, message: `The pull request does not open: ${act.holds(on.item.id)}${stays}.` });
    goes();
    expect(await answer).toEqual({ type: "done", requestId: expect.any(Number) as number, ...(step === "before the push" ? {} : { said: pushedAway("Cleared work", on.item.branch!) }) });
    expect([on.creates(), on.pushed()]).toEqual([0, step === "before the push" ? [] : [`${on.item.branch!} ${on.at}`]]);
  });

  it("is refused where the work item is archived while its push runs, and the archive's answer names the branch (S25)", async () => {
    const on = await holding("the push");
    const { press } = await pressed(on);
    expect(await answerTo(on.c, await ARCHIVE.message(on.c, on.item.id))).toMatchObject({ type: "done", said: pushedAway("Cleared work", on.item.branch!) });
    on.release();
    expect(await press).toMatchObject({ type: "error", message: `The pull request does not open: work item 1 is archived, restore it first. Its commit ${on.at.slice(0, 7)} was pushed to the branch ${on.item.branch!} on origin before that, and stays there.` });
    expect([on.creates(), on.pushed()]).toEqual([0, [`${on.item.branch!} ${on.at}`]]);
  });

  it.each([DELETE, REMOVAL_DELETING])("is refused where a delete is pressed while its push runs, and the delete waits for that push, is carried out and names the branch: $act (S25)", async (act) => {
    const on = await holding("the push");
    const { press } = await pressed(on);
    const { answer } = await pressedBehind(on.c, act, on.item.id);
    on.release();
    expect(await press).toMatchObject({ type: "error", message: `The pull request does not open: ${act.holds(on.item.id)}. Its commit ${on.at.slice(0, 7)} was pushed to the branch ${on.item.branch!} on origin before that, and stays there.` });
    expect(await answer).toEqual({ type: "done", requestId: expect.any(Number) as number, said: pushedAway("Cleared work", on.item.branch!) });
    expect([existsSync(on.item.worktree), on.creates(), on.pushed()]).toEqual([false, 0, [`${on.item.branch!} ${on.at}`]]);
  });

  it("is refused where a delete the person read during the push is pressed once it had landed, and that delete is carried out (S25)", async () => {
    const on = await holding("the push");
    const { press } = await pressed(on);
    const read = await DELETE.message(on.c, on.item.id);
    await on.lands();
    const { answer } = await pressedBehind(on.c, { ...DELETE, message: () => Promise.resolve(read) }, on.item.id);
    on.gh.release("merged");
    expect(await press).toMatchObject({ type: "error", message: `The pull request does not open: ${DELETE.holds(on.item.id)}. Its commit ${on.at.slice(0, 7)} was pushed to the branch ${on.item.branch!} on origin before that, and stays there.` });
    expect(await answer).toEqual({ type: "done", requestId: expect.any(Number) as number, said: pushedAway("Cleared work", on.item.branch!) });
    expect([on.creates(), on.pushed()]).toEqual([0, [`${on.item.branch!} ${on.at}`]]);
  });

  it("has each act refused while gh opens the pull request, with nothing changed, and the delete carried out once the press was answered (S24)", async () => {
    const on = await holding("the opening");
    const { press } = await pressed(on);
    for (const act of [REMOVAL, DELETE, ARCHIVE, ARCHIVE_REMOVING]) expect(await answerTo(on.c, await act.message(on.c, on.item.id)), act.act).toMatchObject({ type: "error", message: refusedWhile('opening the pull request of "Cleared work"', act) });
    on.release();
    expect(await press).toMatchObject({ type: "pullRequestOpened", opened: true });
    expect(await answerTo(on.c, await DELETE.message(on.c, on.item.id))).toEqual({ type: "done", requestId: expect.any(Number) as number });
  });
});
