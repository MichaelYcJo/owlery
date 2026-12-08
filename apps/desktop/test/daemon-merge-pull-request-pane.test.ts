// layer: pty
// The press of "Merge" in a work item's view while a pane of it runs a stage
// (`src/daemon/daemon-merge-pull-request.ts`): the press is refused, and no
// gh is called. The case starts a pane and has the daemon keep its stage,
// which the daemon keeps only while the pane runs, so it needs this layer;
// the other presses stand in `daemon-merge-pull-request.test.ts`. The daemon
// runs on the fake adapter, on a world of real git whose work item's chain
// was cleared, with a stand-in for `gh`, so the case reaches no GitHub and
// starts no agent.
import { describe, expect, it } from "vitest";
import { pressing } from "./merge-pull-request-cases";

describe("the press of Merge while a pane's stage stands", () => {

  it("refuses, with the daemon's sentence and no gh, a work item for which a pane's stage stands (scenario 8)", async () => {
    const p = await pressing(() => ({}), { commandFor: () => ({ command: "/bin/sh", args: ["-c", "sleep 30"], env: {} }) });
    p.c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 50, workItemId: p.a.id });
    const pane = (await p.c.message("started", (m) => m.requestId === 50)).session.id;
    p.d.stageTold({ is: "stage", folder: p.a.worktree, pane, kind: "round", round: 1, model: null });
    await p.c.until(() => (p.c.workItem(p.a.id)?.paneStage ? true : undefined));
    const from = p.gh.calls().length;
    expect(await p.press(1)).toEqual({ type: "error", requestId: 1, message: `A pane of work item ${String(p.a.id)} runs a stage, so Owlery does not merge its pull request until the stage ends.` });
    expect(p.gh.calls().slice(from)).toEqual([]);
  });
});
