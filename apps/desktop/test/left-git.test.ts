// layer: process
// The wait on a git another process runs in the worktree
// (`src/daemon/left-git.ts#leftGitEnds`): what it says while the lock
// stands, that it ends with the lock, at its limit, and where the daemon
// closed or nothing can run in the work item. The chain that waits stands in
// `chain-stage-refused.test.ts`.
import { existsSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { ChainStop } from "../src/daemon/chain/says";
import { type LeftGitActs, leftGitEnds } from "../src/daemon/left-git";
import type { Held } from "../src/daemon/repositories";
import type { Chain } from "../src/shared/protocol-chain";
import { git, temporaryRepository } from "./repositories";

const removes: (() => void)[] = [];
afterEach(() => removes.splice(0).forEach((remove) => remove()));

/** A worktree of a repository of its own, so its git folder is no folder `.git`, with the acts of a daemon whose chain keeps each sentence it says. */
function waiting(limitMs = 60_000) {
  const { repo, remove } = temporaryRepository();
  const worktree = join(repo, "..", "beside");
  git(repo, "worktree", "add", "--quiet", "-b", "beside", worktree);
  removes.push(remove);
  const lock = join(git(worktree, "rev-parse", "--path-format=absolute", "--git-dir").trim(), "index.lock");
  const state = { closed: false, gone: null as string | null, looks: 0, said: ["The chain began."], onLook: (_look: number): void => undefined };
  const acts: LeftGitActs = {
    closed: () => state.closed,
    whyNoRun: () => state.gone,
    commitBounds: () => ({ limitMs }),
    turnOf: () => (act) => {
      state.looks += 1;
      state.onLook(state.looks);
      return act();
    },
    chainOf: () => ({ says: state.said.at(-1) }) as Chain,
    chainSet: (_id, chain) => void state.said.push(chain.says),
  };
  return { lock, state, ends: () => leftGitEnds({ item: { id: 1, worktree } } as unknown as Held, acts) };
}

describe("the wait on a git left in the worktree", () => {
  it("says nothing and waits for nothing where no lock stands, and says that it waits, naming the lock, until the lock is gone, each look in the worktree's turn", async () => {
    const { lock, state, ends } = waiting();
    expect([await ends(), state.looks, state.said]).toEqual([false, 1, ["The chain began."]]);
    writeFileSync(lock, "");
    state.onLook = (look) => (look === 5 ? rmSync(lock) : undefined);
    expect(await ends()).toBe(true);
    expect(state.said).toEqual(["The chain began.", `The chain waits for another git to finish in the worktree, such as the commit a daemon that ended left running, before it commits anything. It holds ${lock}`, "The chain began."]);
  });

  it("stops the chain with the lock's path once the limit of one commit has passed, and leaves the lock", async () => {
    const { lock, ends } = waiting(300);
    writeFileSync(lock, "");
    await expect(ends()).rejects.toThrow(new ChainStop(`another git still holds the worktree's index after 0.3 seconds, by the lock ${lock}; where no git runs there, remove that file and start the chain again`));
    expect(existsSync(lock)).toBe(true);
  });

  it("ends at once where the daemon closed or nothing can run in the work item any more", async () => {
    for (const ends of [{ closed: true }, { gone: "The work item is archived." }]) {
      const on = waiting();
      writeFileSync(on.lock, "");
      on.state.onLook = (look) => (look === 3 ? void Object.assign(on.state, ends) : undefined);
      expect([await on.ends(), on.state.looks]).toEqual([true, 3]);
    }
  });
});
