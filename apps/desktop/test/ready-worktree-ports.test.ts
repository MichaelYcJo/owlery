// layer: process
// The block of ports of a ready worktree through each end of its making and
// of its take (`src/daemon/ready-worktree.ts`, `src/daemon/port-claims.ts`,
// #1981): held where a choice that ran meanwhile would give it twice, and
// free again where nothing holds it. Each case gives the keeper a start that
// runs no process, and runs git in a copy of the file's world
// (`ready-keeper.ts`). The rest of the keeper stands in
// `ready-worktree.test.ts`.
import { rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { hangingProgram } from "./hanging-hook";
import { COMMAND, keeperCases, linked, linkedMeanwhile, reaches } from "./ready-keeper";
import { git } from "./repositories";
import { standIn } from "./stand-ins";
import { until } from "./waits";

const { cleanups, keeperOf, readyOne } = keeperCases();

const FIRST = { first: 41000, count: 10 };
const SECOND = { first: 41010, count: 10 };

type Keeper = Awaited<ReturnType<typeof keeperOf>>;

/** The block a choice gives now, let go at once. */
async function given(k: Keeper) {
  const claim = await k.portClaims.claim();
  claim.done();
  return claim.ports;
}

describe("the block of ports of a ready worktree", () => {
  it("is given to no other choice from the take of a creation to its end, though the keeper lists it no more, and is free once a take ends with no work item stored (P2, P3)", async () => {
    const k = await readyOne();
    // Keeping is held from here on, so no new ready worktree takes the block after the take.
    k.room.disk = { standing: 5, cap: 1, freeBytes: 1e12, keepFreeBytes: 0, needsBytes: null };
    const taken = await k.keeper.take(k.repo, git(k.repo, "rev-parse", "main").trim(), join(k.root, "project", "fix-the-login-bug"), COMMAND);
    expect([taken?.ports, k.keeper.readyPorts(), await given(k)]).toEqual([FIRST, [], SECOND]);
    taken!.done();
    expect(await given(k)).toEqual(FIRST);
  });

  it("is free again where git refuses the take, which gives the creation nothing (P3)", async () => {
    const k = await readyOne();
    k.room.disk = { standing: 5, cap: 1, freeBytes: 1e12, keepFreeBytes: 0, needsBytes: null };
    rmSync(linked(k.repo)[0]!.folder, { recursive: true, force: true });
    expect(await k.keeper.take(k.repo, git(k.repo, "rev-parse", "main").trim(), join(k.root, "project", "fix-the-login-bug"), COMMAND)).toBeNull();
    expect(await given(k)).toEqual(FIRST);
  });

  it("is held while git makes the worktree, and is free again where a hook refuses the making (P2, P3)", async () => {
    const k = await keeperOf();
    const goes = join(k.base, "goes");
    standIn(join(k.repo, ".git", "hooks", "post-checkout"), `while [ ! -e '${goes}' ] && [ -e "$0" ]; do sleep 0.02; done\nexit 1`);
    // A case that failed before its release lets the hook go before the keeper's close waits for it.
    cleanups.push(() => writeFileSync(goes, ""));
    await k.keeper.setKeeping(k.repo, { setupCommand: COMMAND });
    await until(() => (linkedMeanwhile(k.repo)?.length === 1 ? true : undefined), "the ready worktree git makes, whose hook runs");
    expect(await given(k)).toEqual(SECOND);
    writeFileSync(goes, "");
    await reaches(k.keeper, k.repo, "failed");
    expect(await given(k)).toEqual(FIRST);
  });

  it("is free again where the daemon's close ends the making (P3)", async () => {
    const k = await keeperOf();
    const { hung, ended } = hangingProgram(cleanups, join(k.repo, ".git", "hooks", "post-checkout"), join(k.base, "hung.txt"));
    await k.keeper.setKeeping(k.repo, { setupCommand: COMMAND });
    await until(() => (hung().length === 1 ? true : undefined), "the hook that hangs");
    expect(await given(k)).toEqual(SECOND);
    const closed = k.keeper.close();
    k.ending.abort();
    await closed;
    await ended();
    expect([linked(k.repo), await given(k)]).toEqual([[], FIRST]);
  });
});
