// layer: daemon
// A merge of the base whose pass a usage limit held or ended, in the daemon's
// chain (#1738): it is no failed try. While the chain rests on the limit, no
// read of the watch hands the merge over, and the pull request says that it
// goes to the crafter once the limit lets the chain go on (A1), across a
// daemon's restart too (A6). Once the chain has started again, at the reset
// (A2), at a change that lets it go on (A3) or at a person's "Start now"
// (A10), a later read hands the merge over at the same head and commit, with
// the files an ended pass left named in the prompt (A8), after a second limit
// too (A9) and after a start that was refused (A13). A limit that names no
// reset time stops the chain, and the merge is then the person's (A7), and so
// does an ended pass whose merge git refuses to take back. Every
// daemon runs on the fake adapter with the suite's stand-in for `gh`, on a
// copy of the world of `merge-pass-world.ts`. What the bring-up owes while the
// chain rests, the base's turn and a base that moves among it, stands in
// `daemon-bring-up.test.ts` and `base-bring-up.test.ts`, and how long "Start
// now" lasts in `usage-hold.test.ts`.
import { rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { conflictSays, limitHoldsSays } from "../src/daemon/base-bring-up";
import type { MachineReader } from "../src/daemon/machine";
import type { Chain } from "../src/shared/protocol-chain";
import { BASE, baseMoved } from "./bring-up-world";
import type { CrafterWork } from "./chain-roles";
import type { client } from "./chain-run";
import { type Cleanups, NOW, head, status } from "./chain-work-item";
import { type ConflictingWork, MEETING, RESETS, conflictingWork, handedCleared, mergeUnderWay, mergesPrompt, nearLimit, resolves } from "./merge-pass-world";
import { git } from "./repositories";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const handedWork = world(handedCleared);

/** The world's work item in conflict with its base, on a copy of the file's world (`merge-pass-world.ts#conflictingWork`). */
const conflicting = (crafter: CrafterWork, given: ConflictingWork = {}) => conflictingWork(cleanups, handedWork, crafter, given);

/** A reader of a machine of twelve cores, so the daemon keeps the share of the usage limit a person sets. */
const machine: MachineReader = { read: () => ({ memoryBytes: 36 * 1024 ** 3, cores: 12, performanceCores: 6, load: 0, disk: null }), sizeOf: () => Promise.resolve(null), memoryOf: () => Promise.resolve(new Map()) };

/** What the pull request carries while the chain that hands its merge over rests on the usage limit. */
const WAITS = limitHoldsSays(BASE, ["feature.txt"]);

type Client = Awaited<ReturnType<typeof client>>;
/** Whether a chain rests on the usage limit. */
const waited = (chain: Chain | null | undefined): boolean => chain?.state === "rested" && chain.waits === "usage";
/** The chain once it rests on the usage limit with `stages` stages. */
const restsOnLimit = (c: Client, id: number, stages = 0): Promise<Chain> =>
  c.until(() => {
    const chain = c.workItem(id)?.chain;
    return chain && waited(chain) && chain.stages.length === stages ? chain : undefined;
  });
/** The chain once it rests at the end of its route with `stages` stages. */
const restsAtEnd = (c: Client, id: number, stages = 0): Promise<Chain> =>
  c.until(() => {
    const chain = c.workItem(id)?.chain;
    return chain?.state === "rested" && chain.atEnd === true && chain.stages.length === stages ? chain : undefined;
  });
/** Asks the watch for a read, and waits until the pull request carries `held`. */
const reads = async (c: Client, id: number, requestId: number, held: string): Promise<void> => {
  c.send({ type: "readLists", requestId });
  await c.until(() => (c.workItem(id)?.pullRequest?.held === held ? true : undefined));
};
/** How many runs of the chain the client was told of: each time the lists carry it running after they carried it otherwise. */
const runs = (c: Client, id: number): number => {
  const states = c.messages.flatMap((m) => (m.type === "ready" || m.type === "inbox" ? [m.workItems.find((item) => item.id === id)?.chain?.state] : []));
  return states.filter((state, index) => state === "running" && states[index - 1] !== "running").length;
};
/** The kinds of the stages that a merge handed over and made runs to its end. */
const MADE = ["fix-pass finished", "round finished", "gate finished", "inspection finished", "pull-request finished"];
const staged = (chain: Chain): string[] => chain.stages.map(({ kind, state }) => `${kind} ${state}`);

describe("a merge of the base whose pass a usage limit held or ended (#1738)", () => {
  it("goes back to the crafter with no act of the person at the first read after the hold goes, at the same head and commit, also where the watch made no read during the rest, and runs to the pushed merge (A2, A3)", async () => {
    const w = await conflicting((cwd, prompt) => (mergesPrompt(prompt) ? resolves(cwd) : undefined), { daemon: { machine } });
    nearLimit(w.runDir);
    const c = await w.start();
    await restsOnLimit(c, w.a.id);
    expect(await c.asked({ type: "setCaps", requestId: 1, usageHold: 96 })).toMatchObject({ type: "done" });
    await restsAtEnd(c, w.a.id);
    expect(w.crafted).toEqual([]);
    c.send({ type: "readLists", requestId: 2 });
    expect(staged(await restsAtEnd(c, w.a.id, MADE.length))).toEqual(MADE);
    expect(w.crafted.filter(mergesPrompt)).toHaveLength(1);
    // The held pass left nothing, so its prompt names no path as one left before the merge.
    expect(w.crafted[0]).not.toContain("before this merge began");
    expect([git(w.a.worktree, "merge-base", "--is-ancestor", w.moved, "HEAD"), w.pushed()]).toEqual(["", head(w.a.worktree)]);
  });

  it("says on the pull request that the merge goes to the crafter, starts no chain at any read while the limit holds, after the next daemon's start among them, and hands the merge over after the hold goes (A1, A6)", async () => {
    const w = await conflicting((cwd, prompt) => (mergesPrompt(prompt) ? resolves(cwd) : undefined), { daemon: { machine } });
    nearLimit(w.runDir);
    const first = await w.start();
    const rested = await restsOnLimit(first, w.a.id);
    expect(runs(first, w.a.id)).toBe(1);
    await reads(first, w.a.id, 1, WAITS);
    expect([runs(first, w.a.id), first.workItem(w.a.id)?.chain]).toEqual([1, rested]);
    await w.close();
    const c = await w.start();
    await reads(c, w.a.id, 1, WAITS);
    expect([runs(c, w.a.id), c.workItem(w.a.id)?.chain]).toEqual([0, rested]);
    expect([w.crafted, mergeUnderWay(w.a.worktree), head(w.a.worktree), status(w.a.worktree), w.pushed()]).toEqual([[], false, w.at, [], null]);
    expect(await c.asked({ type: "setCaps", requestId: 2, usageHold: 96 })).toMatchObject({ type: "done" });
    await restsAtEnd(c, w.a.id);
    c.send({ type: "readLists", requestId: 3 });
    expect(staged(await restsAtEnd(c, w.a.id, MADE.length))).toEqual(MADE);
  });

  it("goes back at the reset after each limit that ended the pass, with the file the ended pass left named to the next, and is made with that file committed (A1, A2, A8, A9)", async () => {
    let clock = NOW;
    let limits = 2;
    const w = await conflicting(
      (cwd, prompt) => {
        if (!mergesPrompt(prompt)) return undefined;
        if (limits > 0) {
          writeFileSync(join(cwd, MEETING), "A draft.\n");
          return undefined;
        }
        return resolves(cwd);
      },
      { daemon: { machine, now: () => clock }, fake: { limitEnd: (prompt) => (mergesPrompt(prompt) && limits-- > 0 ? { status: "reached", used: 1, resetsAt: clock + 2 * 3_600_000, window: "five_hour" } : null) } },
    );
    const c = await w.start();
    for (const ended of [1, 2]) {
      const rested = await restsOnLimit(c, w.a.id, ended);
      expect([staged(rested), rested.resumesAt]).toEqual([Array<string>(ended).fill("fix-pass failed"), clock + 2 * 3_600_000]);
      await reads(c, w.a.id, ended * 10, WAITS);
      expect([w.crafted.length, mergeUnderWay(w.a.worktree), head(w.a.worktree), status(w.a.worktree)]).toEqual([ended, false, w.at, [`?? ${MEETING}`]]);
      // The clock passes the reset, and a change of the share has the daemon read the hold again before its timer would.
      clock += 3 * 3_600_000;
      expect(await c.asked({ type: "setCaps", requestId: ended * 10 + 1, usageHold: 90 - ended })).toMatchObject({ type: "done" });
      await restsAtEnd(c, w.a.id, ended);
      c.send({ type: "readLists", requestId: ended * 10 + 2 });
    }
    expect(staged(await restsAtEnd(c, w.a.id, 2 + MADE.length))).toEqual(["fix-pass failed", "fix-pass failed", ...MADE]);
    expect(w.crafted.map((prompt) => [mergesPrompt(prompt), prompt.includes(`stops on it for the person.\n- \`${MEETING}\`\n`)])).toEqual([[true, false], [true, true], [true, true]]);
    expect([git(w.a.worktree, "show", `HEAD:${MEETING}`), status(w.a.worktree), w.pushed()]).toEqual(["Both greetings stand.\n", [], head(w.a.worktree)]);
  });

  it("stops the chain where the limit that ended the pass names no reset time, and at the next read at the same head and commit starts nothing and carries the conflict's sentence (A7)", async () => {
    const w = await conflicting(() => undefined, { fake: { limitEnd: (prompt) => (mergesPrompt(prompt) ? { status: "reached", used: 1, resetsAt: null, window: "five_hour" } : null) } });
    const c = await w.start();
    const stopped = await c.chain(w.a.id, "stopped");
    expect([staged(stopped), stopped.says.includes("the agent named no reset time, so the chain stopped")]).toEqual([["fix-pass failed"], true]);
    await reads(c, w.a.id, 1, conflictSays(BASE, ["feature.txt"]));
    expect([w.crafted.length, runs(c, w.a.id), c.workItem(w.a.id)?.chain]).toEqual([1, 1, stopped]);
  });

  it.each([
    {
      state: "an edit of a resolution it staged",
      path: "feature.txt",
      edits: (cwd: string) => {
        writeFileSync(join(cwd, "feature.txt"), "Half a resolution\n");
        git(cwd, "add", "--", "feature.txt");
        writeFileSync(join(cwd, "feature.txt"), "More of it\n");
      },
    },
    { state: "an unstaged edit of a merged file", path: "shared.txt", edits: (cwd: string) => writeFileSync(join(cwd, "shared.txt"), "The base's line\nThe crafter's line\n") },
  ])("stops the chain at once with git's words, and says on the pull request that the merge is the person's, where the limit ended the pass on $state, so git refuses to take the merge back (#1738)", async ({ path, edits }) => {
    const w = await conflicting(
      (cwd, prompt) => {
        if (mergesPrompt(prompt)) edits(cwd);
        return undefined;
      },
      { fake: { limitEnd: (prompt) => (mergesPrompt(prompt) ? { status: "reached", used: 1, resetsAt: RESETS, window: "five_hour" } : null) } },
    );
    baseMoved(w.made, w.remote, { "shared.txt": "The base's line\n" });
    const c = await w.start();
    const stopped = await c.chain(w.a.id, "stopped");
    expect([staged(stopped), stopped.says.includes(`the merge was still under way, and Owlery could not take it back: error: Entry '${path}' not uptodate. Cannot merge.`)]).toEqual([["fix-pass failed"], true]);
    await reads(c, w.a.id, 1, conflictSays(BASE, ["feature.txt"]));
    expect([w.crafted.length, runs(c, w.a.id), mergeUnderWay(w.a.worktree), head(w.a.worktree), c.workItem(w.a.id)?.chain]).toEqual([1, 1, true, w.at, stopped]);
  });

  it("goes to the crafter at a read after \"Start now\" while the limit still holds, with no stage of the run that takes it held; a stage of that run that reaches the limit rests the chain again, and the next start is held (A10, H2)", async () => {
    const reached = { status: "reached" as const, used: 1, resetsAt: RESETS, window: "five_hour" };
    const w = await conflicting((cwd, prompt) => (mergesPrompt(prompt) ? resolves(cwd) : undefined), { fake: { limitEnd: (_prompt, role) => (role?.role === "proofer" ? reached : null) } });
    nearLimit(w.runDir);
    const c = await w.start();
    await restsOnLimit(c, w.a.id);
    expect(await c.asked({ type: "startPastHold", requestId: 1, workItemId: w.a.id })).toMatchObject({ type: "done" });
    await restsAtEnd(c, w.a.id);
    c.send({ type: "readLists", requestId: 2 });
    const ended = await restsOnLimit(c, w.a.id, 2);
    expect([staged(ended), ended.stages.at(-1)?.reached, w.crafted.length]).toEqual([["fix-pass finished", "round failed"], "usage", 1]);
    expect(await c.startChain(w.a.id)).toBe("done");
    const again = await c.until(() => {
      const chain = c.workItem(w.a.id)?.chain;
      return waited(chain) && chain?.says.startsWith("The chain waits") ? chain : undefined;
    });
    expect(staged(again)).toEqual(["fix-pass finished", "round failed"]);
  });

  it("carries the refusal at each read where the chain's start after the hold is refused, and goes to the crafter once its cause is gone (A13)", async () => {
    const w = await conflicting((cwd, prompt) => (mergesPrompt(prompt) ? resolves(cwd) : undefined), { daemon: { machine } });
    nearLimit(w.runDir);
    const c = await w.start();
    await restsOnLimit(c, w.a.id);
    writeFileSync(join(w.a.worktree, "loose.txt"), "a change no commit holds\n");
    expect(await c.asked({ type: "setCaps", requestId: 1, usageHold: 96 })).toMatchObject({ type: "done" });
    const refusal = "The worktree holds a change no commit holds, at loose.txt. A round reads a committed tree: commit the change or remove it first.";
    const stopped = await c.chain(w.a.id, "stopped");
    expect(stopped.says).toBe(`The chain did not start again once the usage limit no longer held it. ${refusal}`);
    await reads(c, w.a.id, 2, refusal);
    expect([w.crafted, c.workItem(w.a.id)?.chain]).toEqual([[], stopped]);
    rmSync(join(w.a.worktree, "loose.txt"));
    c.send({ type: "readLists", requestId: 3 });
    expect(staged(await restsAtEnd(c, w.a.id, MADE.length))).toEqual(MADE);
  });
});
