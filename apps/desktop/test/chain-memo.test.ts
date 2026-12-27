// layer: daemon
// The closing memo's open rows before a check and before the inspection of a
// work item's chain (H3, S6, S7 and S12 of #1792): the daemon reads the memo
// the head holds, and over a row the inspection cannot clear it runs no
// command, starts no inspector and stops with the sentence of
// `memo-hold.ts#inspectionRowsStop`, whose own cases stand in
// `memo-hold.test.ts`. Every session runs on the fake adapter, on a copy of a
// world whose rounds settled or whose gate passed, and no case starts an
// agent. The same step in a pane stands in `chain-command-memo.test.ts`.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { chainStoppedSays } from "../src/daemon/chain/says";
import { inspectionRowsStop } from "../src/daemon/memo-hold";
import type { Chain } from "../src/shared/protocol-chain";
import { MEMO, clean, fixes, givenInspection, memoOf, noted, planOf, roles } from "./chain-roles";
import { GATE_GIVEN, client, standing, stageWorld } from "./chain-run";
import { type Cleanups, DIRECTORY, commitAll, commitsAfterMain, head, write } from "./chain-work-item";
import { git } from "./repositories";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work item `Cleared work` once its rounds settled, whose broad gate runs the command a case gives (`chain-run.ts#GATE_GIVEN`). */
const givenSettled = world(() => stageWorld("settled", ["Cleared work"], { gate: GATE_GIVEN }));
/** The work item `Cleared work` once its broad gate passed. */
const gatedWork = world(() => stageWorld("gated"));

/** An open row of each kind that stands at the inspection, each with a coordinate the head holds once `planOf` is committed. */
const STANDING = [{ answerer: "the broad gate" }, { answerer: "a later act, phase 2: the settle" }, { answerer: "a later part: the farewell" }, { answerer: "the pull request checks, `feature.txt`" }, { answerer: "the person" }];

const kinds = (chain: Chain): [string, string][] => chain.stages.map(({ kind, state }) => [kind, state]);

/** Starts the chain and gives it once it rests in the state, read from the messages after the start alone. */
async function started(c: Awaited<ReturnType<typeof client>>, id: number, state: Chain["state"]): Promise<Chain> {
  c.messages.length = 0;
  expect(await c.startChain(id)).toBe("done");
  return c.chain(id, state);
}

/** The sentence the chain stops with over the memo the head of the worktree holds. */
async function stopSays(worktree: string): Promise<string> {
  const why = await inspectionRowsStop({ worktree, directory: join(worktree, DIRECTORY), head: head(worktree) });
  return chainStoppedSays(why ?? "the memo stops nothing");
}

describe("the closing memo's open rows before the gate and the inspection of a work item's chain", () => {
  it("stops before the gate over an open row that says no kind and one due before the inspection, names both, runs no command and lists no stage, reads the head's memo again while the mend is uncommitted, and once the mend is committed runs the gate and the inspection over open rows of every other kind, one that names a later part among them (S6 and S7 of #1792, S23 of #2010)", async () => {
    const { adapter, started: sessions } = noted(roles({ proofer: clean }));
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: givenSettled, gateCommand: "true", roleAdapter: adapter });
    const { id, worktree } = workItems[0]!;
    write(worktree, `${DIRECTORY}/frame/plan.md`, planOf(["", ""]));
    write(worktree, MEMO, memoOf({ answerer: "the orchestrator" }, { answerer: "the person" }, { answerer: "before the inspection: phase 2" }));
    const at = commitAll(worktree, "docs: write the closing memo");
    const says = await stopSays(worktree);
    expect(says).toMatch(/row 1 at line 5 is open.+; row 3 at line 19 is open/u);
    const stopped = await started(c, id, "stopped");
    expect([stopped.says, stopped.stages, sessions, head(worktree), existsSync(join(worktree, DIRECTORY, "trail/gate.md"))]).toEqual([says, [], [], at, false]);

    write(worktree, MEMO, memoOf(...STANDING));
    const uncommitted = await started(c, id, "stopped");
    expect([uncommitted.says, uncommitted.stages, head(worktree)]).toEqual([says, [], at]);

    commitAll(worktree, "docs: spell the closing memo's rows");
    expect(kinds(await started(c, id, "rested"))).toEqual([["gate", "finished"], ["inspection", "finished"], ["pull-request", "finished"]]);
  });

  it("stops before the inspection where the gate passed, with no inspector started, and after one commit of the memo alone that spells the row owes no round and no second gate: the inspector reads that commit (S6 and S12 of #1792)", async () => {
    const { adapter, started: sessions } = noted(roles({ proofer: clean }));
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: gatedWork, roleAdapter: adapter });
    const { id, worktree } = workItems[0]!;
    write(worktree, MEMO, memoOf({ answerer: "the orchestrator" }));
    commitAll(worktree, "docs: write the closing memo");
    const says = await stopSays(worktree);
    const stopped = await started(c, id, "stopped");
    expect([stopped.says, stopped.stages, sessions]).toEqual([says, [], []]);

    write(worktree, MEMO, memoOf({ answerer: "the broad gate" }));
    const mend = commitAll(worktree, "docs: spell the closing memo's row");
    expect(commitsAfterMain(worktree).at(-1)?.paths).toEqual([MEMO]);
    expect(kinds(await started(c, id, "rested"))).toEqual([["inspection", "finished"], ["pull-request", "finished"]]);
    expect(givenInspection(sessions[0]?.prompt ?? "").target).toBe(`${mend} against main@${git(worktree, "rev-parse", "main").trim()}`);
  });

  it("runs the crafter's pass a failed gate owes over a memo whose row says no kind, in place of the stop, so the crafter whose record commit the row stopped mends it in the next pass (S2 and S6 of #1792)", async () => {
    let passes = 0;
    const prompts: string[] = [];
    const { c, workItems } = await standing(cleanups, ["Cleared work"], {
      world: givenSettled,
      gateCommand: '[ -e fixed.txt ] && exit 0; echo " FAIL  greets"; exit 3',
      roleAdapter: roles({
        proofer: clean,
        crafter: (cwd, prompt) => {
          if (!prompt.startsWith("The fix pass of failure 1 ")) return fixes(cwd, prompt);
          passes += 1;
          prompts.push(prompt);
          write(cwd, MEMO, memoOf({ answerer: passes === 1 ? "the orchestrator" : "the broad gate" }));
          if (passes > 1) write(cwd, "fixed.txt", "fixed\n");
          const commit = commitAll(cwd, passes === 1 ? "docs: write the closing memo" : "fix: answer the failed check");
          // The first pass changes no path of the gate's input, so its failure still holds at the head and owes the pass again.
          return ["```aicd", ...(passes === 1 ? ["verdict: rejected"] : [`verdict: fixed ${commit}`, "case: greets"]), "answer: The greeting ends with a full stop.", "```", ""].join("\n");
        },
      }),
    });
    const { id, worktree } = workItems[0]!;
    const refused = await started(c, id, "stopped");
    expect(kinds(refused)).toEqual([["gate", "failed"], ["fix-pass", "failed"]]);
    expect(readFileSync(join(worktree, MEMO), "utf8")).toContain("answerer: the orchestrator");
    expect(kinds(await started(c, id, "rested"))).toEqual([["gate", "failed"], ["fix-pass", "failed"], ["fix-pass", "finished"], ["round", "finished"], ["gate", "finished"], ["inspection", "finished"], ["pull-request", "finished"]]);
    expect(prompts[1]).toContain("row 1 at line 5 is open, and its `answerer:` line opens with no kind of open row");
  });
});
