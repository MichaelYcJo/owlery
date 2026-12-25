// layer: process
// The keeper of ready worktrees (`src/daemon/ready-worktree.ts`) and the
// person's approval of the setup command (#1094): it keeps none while the
// command is not approved, whether the approval is missing, of another text,
// of another repository or taken back while the command waits or runs, a
// creation takes none then, and it makes one once the command is approved.
// Each case gives the keeper a start that runs no process, and runs git in a
// copy of the file's world (`ready-keeper.ts`). The approval sent to a running
// daemon stands in `daemon-setup-approval.test.ts`.
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { UNAPPROVED_READY } from "../src/daemon/ready-worktree";
import { COMMAND, keeperCases, linked, reaches, startOf } from "./ready-keeper";
import { git } from "./repositories";
import { until } from "./waits";

const { keeperOf, readyOne } = keeperCases();

/** What stands of a ready worktree of the repository: its state and why, the worktrees git lists, its block of ports and the starts of its command. */
const standing = (k: Awaited<ReturnType<typeof keeperOf>>) => ({ state: k.keeper.shown(k.repo)?.state, why: k.keeper.shown(k.repo)?.why, worktrees: linked(k.repo).length, ports: k.keeper.readyPorts().length, starts: k.started.length });
const HELD = { state: "held", why: UNAPPROVED_READY, worktrees: 0, ports: 0 };

describe("the keeper of ready worktrees and the approval of the setup command", () => {
  it("makes no worktree and starts nothing where the person approved no command, or one that differs by one character, and makes it at the refresh after the command is approved (S7)", async () => {
    const k = await keeperOf();
    k.approved.command = undefined;
    await k.keeper.setKeeping(k.repo, { setupCommand: COMMAND });
    await k.keeper.refresh(k.repo);
    expect(standing(k)).toEqual({ ...HELD, starts: 0 });
    k.approved.command = COMMAND.trimEnd();
    await k.keeper.refresh(k.repo);
    expect(standing(k)).toEqual({ ...HELD, starts: 0 });
    k.approved.command = COMMAND;
    void k.keeper.refresh(k.repo);
    (await startOf(k.started, 0)).exit(0);
    await reaches(k.keeper, k.repo, "ready");
    expect(standing(k)).toEqual({ state: "ready", why: null, worktrees: 1, ports: 1, starts: 1 });
  });

  it("ends the command under way and removes the worktree at the refresh after the approval was taken back (S7)", async () => {
    const k = await keeperOf();
    await k.keeper.setKeeping(k.repo, { setupCommand: COMMAND });
    const run = await startOf(k.started, 0);
    k.approved.command = undefined;
    await k.keeper.refresh(k.repo);
    expect([run.ended, standing(k)]).toEqual([true, { ...HELD, starts: 1 }]);
  });

  it("starts nothing at the command's turn where the approval was taken back while it waited, before any refresh", async () => {
    const k = await keeperOf();
    const held = (await k.turns.ask({ folder: "/work/other", name: "test", place: "build" }).turn)!;
    await k.keeper.setKeeping(k.repo, { setupCommand: COMMAND });
    await until(() => (k.turns.queue().length === 2 ? true : undefined), "the ready setup's ask");
    k.approved.command = undefined;
    held.end();
    await reaches(k.keeper, k.repo, "failed");
    expect(k.started).toEqual([]);
  });

  it("gives a creation none where the approval of the command it ran was taken back, before any refresh, and gives it while the approval stands (S7)", async () => {
    const k = await readyOne();
    const commit = git(k.repo, "rev-parse", "main").trim();
    const folder = join(k.root, "project", "taken");
    k.approved.command = undefined;
    expect(await k.keeper.take(k.repo, commit, folder, COMMAND)).toBeNull();
    k.approved.command = COMMAND;
    const taken = await k.keeper.take(k.repo, commit, folder, COMMAND);
    expect(taken?.setup).toMatchObject({ command: COMMAND, state: "succeeded" });
    taken?.done();
  });

  it("removes at a daemon's start the ready worktree an earlier build kept with no approval, and starts nothing (S8)", async () => {
    const k = await readyOne();
    await k.keeper.close();
    k.approved.command = undefined;
    const next = k.again();
    await next.start();
    await next.refresh(k.repo);
    expect([next.shown(k.repo), linked(k.repo), next.readyPorts(), k.started.length]).toEqual([expect.objectContaining({ state: "held", why: UNAPPROVED_READY }), [], [], 1]);
  });
});
