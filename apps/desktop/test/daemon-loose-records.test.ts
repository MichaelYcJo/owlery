// layer: daemon
// A start of a work item's chain over a record of its directory that no
// commit holds as the worktree has it (`src/daemon/loose-records.ts`), through
// the daemon: a person's press, a start the daemon makes by itself, and the
// next start after a stage whose kept commit does not read. Each leaves the
// record as it stood and starts nothing until a commit holds it. Which files
// are such records, the sentence and what Owlery's own stage left are
// `loose-records.test.ts`'s, and the next start that finishes a stage's cut
// commit is `chain-inspection-cut.test.ts`'s and its siblings'. Every session
// runs on the fake adapter, on a temporary repository.
import { appendFileSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { routingText } from "../src/daemon/chain/routing";
import { notRestartedSays, reviewedSays } from "../src/daemon/chain/says";
import { readInspection } from "../src/daemon/inspection-records";
import { ISSUE_FILE } from "../src/daemon/issue-record";
import { inspectionOffer } from "../src/shared/new-inspection";
import { onOwlChain } from "./chain-delegated";
import { REVIEW_ALONE, clean, inspectionWith, noted, roles, runSection } from "./chain-roles";
import { stageWorld, standing } from "./chain-run";
import { type Cleanups, DIRECTORY, NAME, TODAY, commitAll, head, status, write } from "./chain-work-item";
import { issueText } from "./daemon-archive-cases";
import { type Cut, cutStages, ended, keptAt, readsHead } from "./cut-stages";
import { branchOf } from "./repositories";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const INSPECTION = `${DIRECTORY}/inspection.md`;
const ROUND = `${DIRECTORY}/trail/rounds/round-1.md`;
const says = (path: string): string => `No commit holds the record ${path} as the worktree has it, and the chain would write over it. Commit it or take it back, and start again.`;
const verdictsOf = (text: string): string[] => readInspection(text).verdicts.map(({ is }) => is);

/** The work item `Cleared work` with its one commit and no records. */
const builtWork = world(() => stageWorld("built"));
const { cutAt } = cutStages(cleanups, ["gated"]);

describe("a start of the chain over a record no commit holds", () => {
  it("refuses a person's press over an uncommitted `withheld` verdict with the file named and the file and the chain as they stood, while the work item offers a first inspection and carries no verdict; once a commit holds the verdict it carries it and offers a new inspection, and the press writes the new verdict after the one that stood (L1, L6 and L7 of #2054)", async () => {
    const { adapter, started } = noted(roles({ proofer: clean }));
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter, commitPollMs: 100 });
    const a = workItems[0]!;
    write(a.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, branchOf(a), TODAY, null, null));
    const routed = commitAll(a.worktree, "chore: declare the work item's routing");
    const verdict = inspectionWith(null, NAME, 1, `${routed} against main`, "withheld reason: the greeting has no end");
    write(a.worktree, INSPECTION, verdict);
    // The issue is read of the worktree in the same pass as the inspection, so lists that carry it come from a read made once the verdict stood there.
    write(a.worktree, `${DIRECTORY}/${ISSUE_FILE}`, issueText(7));
    await c.until(() => (c.workItem(a.id)?.issue?.number === 7 && c.workItem(a.id)?.built === true ? true : undefined));
    expect([inspectionOffer(c.workItem(a.id)!), c.workItem(a.id)?.recorded?.verdict]).toEqual([{ offers: "first" }, null]);

    expect(await c.asked({ type: "startInspection", requestId: 1, workItemId: a.id })).toEqual({ type: "error", requestId: 1, message: says(INSPECTION) });
    expect([readFileSync(join(a.worktree, INSPECTION), "utf8"), head(a.worktree), c.workItem(a.id)?.chain ?? null, started]).toEqual([verdict, routed, null, []]);

    commitAll(a.worktree, "chore: record a verdict by hand");
    await c.until(() => (c.workItem(a.id)?.recorded?.verdict?.is === "withheld" ? true : undefined));
    expect(inspectionOffer(c.workItem(a.id)!)).toEqual({ offers: "new" });
    expect(await c.asked({ type: "startInspection", requestId: 2, workItemId: a.id })).toEqual({ type: "inspectionStarted", requestId: 2, workItemId: a.id, offered: "new" });
    await c.chain(a.id, "rested");
    expect([verdictsOf(readsHead(a.worktree, INSPECTION)), status(a.worktree)]).toEqual([["withheld", "cleared"], []]);
  });

  it("refuses the start the daemon makes by itself after a change of the route over a round record edited by hand, and stops the chain with that sentence as another refusal does, and refuses the person's start after it the same way (L2, L3 of #2054)", async () => {
    const { c, made, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({ proofer: clean }) });
    const a = workItems[0]!;
    write(a.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, branchOf(a), TODAY, null, REVIEW_ALONE));
    commitAll(a.worktree, "chore: declare the work item's routing");
    onOwlChain(made.repo);
    expect(await c.startChain(a.id)).toBe("done");
    expect((await c.chain(a.id, "rested")).says).toBe(reviewedSays(1));
    appendFileSync(join(a.worktree, ROUND), "\nA line a person wrote.\n");
    expect(await c.asked({ type: "changeRoute", requestId: 1, workItemId: a.id, route: { route: "whole", destination: "pull-request" }, grounds: "The person changed the route." })).toEqual({ type: "done", requestId: 1 });
    const stopped = await c.chain(a.id, "stopped");
    expect([stopped.says, stopped.stages.map(({ kind, state }) => [kind, state])]).toEqual([notRestartedSays(says(ROUND)), [["round", "finished"]]]);
    expect(await c.startChain(a.id)).toBe(says(ROUND));
    expect([status(a.worktree), readFileSync(join(a.worktree, ROUND), "utf8").endsWith("\nA line a person wrote.\n")]).toEqual([[` M ${ROUND}`], true]);
  });

  it("refuses the start over the verdict of an inspection that was cut where the run folder's copy of it does not read, and goes on once a person's commit holds it: the cut inspection runs again and its verdict is written after the one that stood (L4 of #2054)", async () => {
    const cut: Cut = { is: "inspection", role: "inspector", world: "gated", given: { inspector: (given) => runSection(given) }, subject: "chore: record the inspector's verdict", record: INSPECTION, then: [] };
    const { worktree, next, from } = await cutAt(cut, { then: (_worktree, runDir) => writeFileSync(keptAt(runDir), "{") });
    const { c, started } = await next();
    expect(await c.startChain(1)).toBe(says(INSPECTION));
    expect([head(worktree), started()]).toEqual([from, []]);
    commitAll(worktree, "chore: record the verdict that was cut");
    expect(await c.startChain(1)).toBe("done");
    const chain = await ended(c);
    expect([chain.state, chain.stages.at(-1)?.kind, started(), verdictsOf(readsHead(worktree, INSPECTION))]).toEqual(["rested", "pull-request", ["inspector"], ["cleared", "cleared"]]);
  });
});
