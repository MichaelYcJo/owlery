// layer: daemon
// The commit of an inspection that the daemon's end cut or that git refused
// (#1940): the chain's next start makes it from what the daemon kept, with the
// verdict and the step the first inspector gave in one commit and no second
// inspector, since that commit's step leaves the inspection standing (#1977), and a `withheld` verdict then stops the chain with its own
// sentence. The other stages stand in `chain-stage-cut.test.ts`,
// `chain-frame-cut.test.ts`, `chain-build-cut.test.ts` and
// `chain-merge-cut.test.ts`, and the runs these cases take in
// `cut-stages.ts#cutStages`. Every session runs on the fake adapter, and no
// case starts an agent.
import { existsSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { withheldSays } from "../src/daemon/chain/says";
import { readInspection } from "../src/daemon/inspection-records";
import { noted, roles, runSection } from "./chain-roles";
import { type Cleanups, DIRECTORY, TRAILER, commitsAfterMain, refuseOnce, status } from "./chain-work-item";
import { type Cut, LEAVES, STEP, cutStages, ended, keptAt, readsHead, readsKept, refusedCalls, steps, under } from "./cut-stages";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const { upTo, cutAt } = cutStages(cleanups, ["gated"]);

const INSPECTION = `${DIRECTORY}/inspection.md`;
/** An inspection whose first run gives the verdict and what else is given, and whose later runs clear. */
const inspection = (verdict: string, leaves = ""): Cut => ({
  is: "inspection",
  role: "inspector",
  world: "gated",
  given: { inspector: (given) => (given.run === 1 ? `${leaves}\n${runSection(given, verdict)}` : runSection(given)) },
  subject: "chore: record the inspector's verdict",
  record: INSPECTION,
  then: [],
});
const CLEARED = inspection("cleared", LEAVES);
const verdicts = (worktree: string): string[] => readInspection(readsHead(worktree, INSPECTION)).verdicts.map(({ is }) => is);

describe("an inspection whose commit was cut or refused", () => {
  it("is committed once by the next start with its verdict, its step and its refused call, listed finished, with no second inspector (S1, S13)", async () => {
    const { worktree, runDir, next, from } = await cutAt(CLEARED, { refusing: true });
    const kept = readsKept(runDir);
    expect(kept).toMatchObject({ stage: { kind: "inspection" }, head: from, cell: null, refused: null, then: { asks: null, stops: null } });
    const { c, started } = await next();
    expect(await c.startChain(1)).toBe("done");
    const chain = await ended(c);
    expect([chain.state, started()]).toEqual(["rested", CLEARED.then]);
    expect(commitsAfterMain(worktree).filter(({ subject }) => subject === CLEARED.subject).map(({ paths, body }) => [paths, body])).toEqual([[[`${DIRECTORY}/decisions.md`, INSPECTION, `${DIRECTORY}/trail/refusals.md`], TRAILER]]);
    expect([refusedCalls(worktree), steps(worktree), existsSync(keptAt(runDir)), status(worktree)]).toEqual([1, STEP(), false, []]);
    expect([verdicts(worktree), readsHead(worktree, INSPECTION)]).toEqual([["cleared"], kept.texts.find(({ path }) => path === INSPECTION)?.after]);
    expect(chain.stages.find(({ kind }) => kind === "inspection")).toMatchObject({ state: "finished", failure: null, refusals: 1 });
  });

  it("stops the chain with the sentence of its `withheld` verdict and lists the inspection as finished (S4, S13)", async () => {
    const cut = inspection("withheld reason: the greeting has no end", LEAVES);
    const { worktree, runDir, next } = await cutAt(cut);
    expect(readsKept(runDir).then).toEqual({ asks: null, stops: withheldSays("the greeting has no end") });
    const { c, started } = await next();
    expect(await c.startChain(1)).toBe("done");
    const chain = await ended(c);
    expect([chain.state, chain.says, started()]).toEqual(["stopped", withheldSays("the greeting has no end"), []]);
    expect(chain.stages.at(-1)).toMatchObject({ kind: "inspection", state: "finished", failure: null });
    expect([verdicts(worktree), under(worktree, cut.subject).length, steps(worktree), existsSync(keptAt(runDir)), status(worktree)]).toEqual([["withheld"], 1, STEP(), false, []]);
  });

  it("stops the chain with git's words where it is refused, and is committed once by the next start with no second inspector (S16)", async () => {
    const { adapter, started } = noted(roles(CLEARED.given));
    const { c, worktree, starts } = await upTo(CLEARED, { options: { roleAdapter: adapter } });
    refuseOnce(worktree, CLEARED.subject);
    await starts();
    expect((await c.chain(1, "stopped")).says).toBe(`The inspector's session failed: ${INSPECTION} was written and not committed: error: the signer refuses; the chain's next start makes that commit again before it starts any session.`);
    const before = started.length;
    expect(await c.startChain(1)).toBe("done");
    expect((await ended(c)).state).toBe("rested");
    expect(started.slice(before).map(({ role }) => role?.role)).toEqual(CLEARED.then);
    expect([verdicts(worktree), steps(worktree), status(worktree)]).toEqual([["cleared"], STEP(), []]);
  });
});
