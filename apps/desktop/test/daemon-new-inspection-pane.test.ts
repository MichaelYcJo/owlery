// layer: pty
// The press of the control that starts a work item's chain while a pane of it
// runs a stage of its own chain (`src/daemon/chain-start-refusal.ts#pressOffered`,
// W16 of #927): the press is refused and starts nothing, and the next one
// after the stage ended starts the chain. The case starts a pane and has the
// daemon keep its stage, which the daemon keeps only while the pane runs, so
// it needs this layer; the other presses stand in
// `daemon-new-inspection.test.ts`. Every session runs on the fake adapter, on
// a world of real git, so the case starts no agent and reaches no GitHub.
import { afterEach, describe, expect, it } from "vitest";
import { PANE_STAGE_RUNS } from "../src/daemon/chain-start-refusal";
import { clean, noted, roles } from "./chain-roles";
import { standing, stageWorld } from "./chain-run";
import type { Cleanups } from "./chain-work-item";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work item `Cleared work` with its one commit and no records, so it offers a first inspection. */
const builtWork = world(() => stageWorld("built"));

describe("the press of the control that starts the chain while a pane's stage stands", () => {
  it("refuses the press while a pane of the work item runs a stage of its own chain, with no chain stored and no session started, and starts the chain at the next press once that stage ended (W16 of #927)", async () => {
    const { adapter, started } = noted(roles({ proofer: clean }));
    const { c, d, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
    const a = workItems[0]!;
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 70, workItemId: a.id });
    const pane = (await c.message("started", (m) => m.requestId === 70)).session.id;
    d.stageTold({ is: "stage", folder: a.worktree, pane, kind: "round", round: 1, model: null });
    await c.until(() => (c.workItem(a.id)?.paneStage && c.workItem(a.id)?.inspection === null ? true : undefined));
    expect(await c.asked({ type: "startInspection", requestId: 90, workItemId: a.id })).toEqual({ type: "error", requestId: 90, message: PANE_STAGE_RUNS });
    expect([c.workItem(a.id)?.chain ?? null, started]).toEqual([null, []]);

    d.stageTold({ is: "stage-ended", folder: a.worktree });
    await c.until(() => (c.workItem(a.id)?.paneStage ? undefined : true));
    expect(await c.asked({ type: "startInspection", requestId: 91, workItemId: a.id })).toEqual({ type: "inspectionStarted", requestId: 91, workItemId: a.id, offered: "first" });
  });
});
