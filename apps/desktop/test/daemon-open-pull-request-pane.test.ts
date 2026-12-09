// layer: pty
// A person's press that opens a work item's pull request while a pane of it
// runs a stage (`src/daemon/daemon-open-pull-request.ts`, H3 of #64): the
// press is refused, and neither git's push nor gh is called. The case starts
// a pane and has the daemon keep its stage, which the daemon keeps only while
// the pane runs, so it needs this layer; the other presses stand in
// `daemon-open-pull-request.test.ts`. The daemon runs on a world of real git
// whose work item's chain was cleared, with a bare remote and a stand-in for
// `gh`, so the case reaches no GitHub and starts no agent.
import { afterEach, describe, expect, it } from "vitest";
import type { ServerMessage } from "../src/shared/protocol";
import { standing, stageWorld } from "./chain-run";
import type { Cleanups } from "./chain-work-item";
import { git } from "./repositories";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work item `Cleared work` once its chain was cleared, so its head holds a cleared inspection. */
const clearedWork = world(() => stageWorld("cleared"));

type Stood = Awaited<ReturnType<typeof standing>>;

/** The branches a bare remote holds, each as `<name> <commit>`. */
const branchesOf = (remote: string): string[] => git(remote, "for-each-ref", "--format=%(refname:short) %(objectname)", "refs/heads").split("\n").filter((line) => line !== "");

/** Presses for the work item, and gives the daemon's answer to the press. */
const press = async (stood: Stood, workItemId: number, requestId = 90): Promise<Extract<ServerMessage, { requestId: number }>> => stood.c.asked({ type: "openPullRequest", requestId, workItemId });

describe("a person's press that opens a work item's pull request while a pane's stage stands", () => {
  it("refuses while a stage of a pane's chain stands in the work item, since that chain opens the pull request, and calls neither git's push nor gh, though the head is cleared (acceptance row 9)", async () => {
    const stood = await standing(cleanups, ["Cleared work"], { world: clearedWork });
    const a = stood.workItems[0]!;
    // A pane of the work item whose chain command tells the daemon the stage it runs, as `daemon-work-items-pane-stage.test.ts` has one tell it.
    stood.c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 70, workItemId: a.id });
    const pane = (await stood.c.message("started", (m) => m.requestId === 70)).session.id;
    stood.d.stageTold({ is: "stage", folder: a.worktree, pane, kind: "inspection", round: 1, model: null });
    await stood.c.until(() => (stood.c.workItem(a.id)?.paneStage ? true : undefined));
    expect(await press(stood, a.id)).toEqual({ type: "error", requestId: 90, message: `The pull request does not open: a stage of a pane's chain stands in work item ${String(a.id)}, and that chain opens the pull request.` });
    expect([stood.gh.calls(), branchesOf(stood.remote)]).toEqual([[], []]);
    expect(stood.c.workItem(a.id)?.pullRequest).toBeNull();
  });
});
