// layer: daemon
// The commit of a build's phase that the daemon's end cut or that git refused
// (#1940): the chain's next start makes it from what the daemon kept, with the
// phase's Status cell naming the head it is made on, the step the build left
// once and no second session, where the uncommitted plan and record of
// decisions stopped the chain before; and a second refusal builds the phase
// again. A round and the passes stand in `chain-stage-cut.test.ts` and
// `chain-stage-refused.test.ts`, whose runs these cases take
// (`cut-stages.ts#cutStages`), and a plan another text stands at in
// `cut-commit.test.ts`. Every session runs on the fake adapter, and no case
// starts an agent.
import { existsSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { CUT_STAGE_SUBJECT } from "../src/daemon/chain/record-names";
import { askBlock, builds, clean, framedForBuild, noted, phaseOf, phaseRecord, planOf, roles } from "./chain-roles";
import { type Cleanups, DIRECTORY, commitsAfterMain, head, refuseOnce, status, write } from "./chain-work-item";
import { type Cut, DECISIONS, LEAVES, STEP, committedOnce, cutStages, ended, keptAt, nothingWritten, readsHead, readsKept, recorded, standsOf, steps, under } from "./cut-stages";
import { git } from "./repositories";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const { upTo, cutAt } = cutStages(cleanups, []);

const PLAN = `${DIRECTORY}/frame/plan.md`;
const REFUSALS = `${DIRECTORY}/trail/refusals.md`;
/** Builds a phase as `builds` does, and where an earlier session built it already writes its record alone. */
const buildsOnce = (cwd: string, prompt: string): void => {
  const phase = phaseOf(prompt);
  if (existsSync(join(cwd, `src/part-${String(phase)}.ts`))) write(cwd, phaseRecord(phase), "# Phase 1\n\n## What this phase found\n\nThe first build holds.\n");
  else builds(cwd, prompt);
};
/** The first of a plan's two phases, whose build leaves the step. The second phase and round 1 follow it. */
const BUILD: Cut = {
  is: "build",
  given: { proofer: clean, crafter: (cwd, prompt) => (buildsOnce(cwd, prompt), phaseOf(prompt) === 1 ? LEAVES : undefined) },
  subject: "chore: record phase 1 of the build",
  record: phaseRecord(1),
  built: "fake-1",
  then: ["crafter", "proofer"],
  from: (item) => void framedForBuild(item),
};
/** The plan whose first phases the commits given closed. */
const closedBy = (...commits: string[]): string => planOf([0, 1].map((at) => (commits[at] === undefined ? "" : `\`${commits[at].slice(0, 8)}\``)));
/** The commit right before the record commit of phase `phase`. */
const closing = (worktree: string, phase: number): string => git(worktree, "rev-parse", `${under(worktree, `chore: record phase ${String(phase)} of the build`)[0] ?? ""}~1`).trim();

describe("a build's phase whose commit was cut or refused", () => {
  it("is committed once by the next start with its record, its Status cell, its step and its session, listed finished, and the next phase builds on it (S1, S13)", async () => {
    const { worktree, runDir, next, from } = await cutAt(BUILD, { refusing: true });
    const kept = readsKept(runDir);
    expect(kept).toMatchObject({ form: 3, stage: { kind: "build", round: 1 }, head: from, cell: { path: PLAN, phase: 1 }, texts: [{ path: PLAN, before: closedBy(), after: closedBy(from) }, { path: REFUSALS }], subject: BUILD.subject, refused: null, then: { asks: null, stops: null } });
    // What Owlery wrote stands uncommitted, which the next build stage would be refused over.
    expect(status(worktree).map((line) => line.slice(3))).toEqual(expect.arrayContaining([DECISIONS, PLAN, REFUSALS, phaseRecord(1)]));
    const { c, started } = await next();
    expect(await c.startChain(1)).toBe("done");
    const chain = await ended(c);
    expect([chain.state, started()]).toEqual(["rested", BUILD.then]);
    // The second phase's session is refused a call too.
    expect(standsOf(worktree, runDir, BUILD)).toEqual({ ...committedOnce(BUILD, [PLAN, phaseRecord(1)]), refused: 2 });
    expect([closing(worktree, 1), readsHead(worktree, PLAN)]).toEqual([from, closedBy(from, closing(worktree, 2))]);
    expect(chain.stages[0]).toMatchObject({ kind: "build", round: 1, state: "finished", failure: null, startedAt: kept.stage.startedAt, refusals: 1 });
  });

  it("is committed on the head as it stands where the branch gained a commit, its Status cell naming that head, whether Owlery had written none or all of it (S2, S6)", async () => {
    for (const written of [false, true]) {
      const { worktree, runDir, next, from } = await cutAt(BUILD, {
        then: (at) => {
          if (!written) git(at, "checkout", "--quiet", "HEAD", "--", PLAN, DECISIONS);
          write(at, "docs/note.md", "A note.\n");
          git(at, "add", "--", "docs/note.md");
          git(at, "commit", "--quiet", "-m", "docs: note", "--", "docs/note.md");
        },
      });
      const moved = head(worktree);
      const { c, started } = await next();
      expect(await c.startChain(1)).toBe("done");
      expect((await ended(c)).state).toBe("rested");
      expect([started(), from === moved, closing(worktree, 1)]).toEqual([BUILD.then, false, moved]);
      expect(readsHead(worktree, PLAN)).toBe(closedBy(moved, closing(worktree, 2)));
      expect([under(worktree, BUILD.subject).length, steps(worktree), existsSync(keptAt(runDir)), status(worktree)]).toEqual([1, STEP(), false, []]);
    }
  });

  it("is built again where the person cleaned the worktree meanwhile, so its phase is closed by a commit that holds its record", async () => {
    const { worktree, next } = await cutAt(BUILD, { then: nothingWritten });
    const { c, started } = await next();
    expect(await c.startChain(1)).toBe("done");
    expect((await ended(c)).state).toBe("rested");
    expect([started(), under(worktree, BUILD.subject).length, steps(worktree), status(worktree)]).toEqual([["crafter", ...BUILD.then], 1, STEP(), []]);
    expect(commitsAfterMain(worktree).find(({ subject }) => subject === BUILD.subject)?.paths).toContain(phaseRecord(1));
    expect(recorded(worktree).decisions[0]?.grounds).toContain(`${phaseRecord(1)} no longer holds what the stage left`);
  });

  it("gets one ruling on the question it asked, before the next phase (S4)", async () => {
    const question = askBlock({ asks: "Does the greeting end?", grounds: "The plan does not say." });
    const asks: Cut = { ...BUILD, given: { proofer: clean, crafter: (cwd, prompt) => (builds(cwd, prompt), phaseOf(prompt) === 1 ? question : undefined) } };
    const { worktree, runDir, next } = await cutAt(asks);
    expect(readsKept(runDir)).toMatchObject({ blocks: [{ is: "ask", text: expect.stringContaining("asks: Does the greeting end?") as string }], then: { asks: null, stops: null } });
    const { c, started } = await next();
    expect(await c.startChain(1)).toBe("done");
    expect((await ended(c)).state).toBe("rested");
    expect([started(), recorded(worktree).decisions.map(({ decided }) => decided), under(worktree, BUILD.subject).length]).toEqual([["orchestrator", ...BUILD.then], ["The frame answers question 1."], 1]);
  });

  it("stops the chain with git's words where it is refused, and is committed once by the next start with no second session of the phase (S16)", async () => {
    const { adapter, started } = noted(roles(BUILD.given));
    const { c, runDir, worktree, starts } = await upTo(BUILD, { options: { roleAdapter: adapter } });
    refuseOnce(worktree, BUILD.subject);
    await starts();
    expect((await c.chain(1, "stopped")).says).toBe(`The build of phase 1 failed: ${PLAN} was written and not committed: error: the signer refuses; the chain's next start makes that commit again before it starts any session.`);
    expect(readsKept(runDir)).toMatchObject({ refused: "error: the signer refuses" });
    expect(await c.startChain(1)).toBe("done");
    expect((await ended(c)).state).toBe("rested");
    expect(started.map(({ role }) => role?.role)).toEqual(["crafter", ...BUILD.then]);
    expect([under(worktree, BUILD.subject).length, steps(worktree), status(worktree)]).toEqual([1, STEP(), []]);
  });

  it("is built again in the start that is refused a second time, with why in the record, its step once and the plan put back (S9)", async () => {
    const { worktree, runDir, from, next } = await cutAt(BUILD);
    refuseOnce(worktree, BUILD.subject);
    const { c, started } = await next();
    expect(await c.startChain(1)).toBe("done");
    expect((await ended(c)).state).toBe("stopped");
    expect([started(), readsKept(runDir).refused, steps(worktree)]).toEqual([[], "error: the signer refuses", []]);
    refuseOnce(worktree, BUILD.subject);
    expect(await c.startChain(1)).toBe("done");
    expect((await ended(c)).state).toBe("rested");
    expect(started()).toEqual(["crafter", ...BUILD.then]);
    expect([under(worktree, CUT_STAGE_SUBJECT).length, under(worktree, BUILD.subject).length, steps(worktree), status(worktree)]).toEqual([1, 1, STEP(), []]);
    expect(recorded(worktree).decisions).toMatchObject([{ kind: "local", by: "owlery", decided: "The build of phase 1 runs again whole, since its first answer was not committed.", grounds: `Its commit was to be made on ${from.slice(0, 7)}. The commit was refused: error: the signer refuses. It was refused again: error: the signer refuses.` }]);
    expect(readsHead(worktree, PLAN)).toBe(closedBy(closing(worktree, 1), closing(worktree, 2)));
  });
});
