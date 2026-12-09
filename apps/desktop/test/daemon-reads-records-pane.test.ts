// layer: pty
// What the daemon reads of a work item's records at its branch's head
// (`src/daemon/daemon-reads.ts`) where a pane of the work item prints a
// verdict: the inspection is the head's alone. The case starts a pane and
// reads what it printed, so it needs this layer; the other reads of the
// records stand in `daemon-reads-records.test.ts`. The daemon runs on the
// fake adapter, on a temporary repository, and no case starts an agent.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { branchOf } from "./repositories";
import { commitInspection } from "./chain-roles";
import { client as chainClient, stageWorld, standing } from "./chain-run";
import { world } from "./worlds";
import { cleanups } from "./daemon-run";

/** The work item `Cleared work` as `standing` builds it, built once for the file. */
const builtWork = world(() => stageWorld("built"));

describe("the inspection a work item's head holds", () => {
  const NAME = "1795396351-cleared-work";

  it("sends no inspection for a work item whose head holds none, though a pane of it prints `Verdict: cleared` and its stored chain rests", async () => {
    const stood = await standing(cleanups, ["Cleared work"], { world: builtWork, commitPollMs: 50, commandFor: () => ({ command: "/bin/sh", args: ["-c", "printf 'Verdict: cleared\\n'; sleep 30"], env: {} }) });
    const a = stood.workItems[0]!;
    // The records of a chain that has a gate's run and no inspection, and a stored chain that rests, which the store's file is given.
    commitInspection(a.worktree, { workItem: NAME, branch: branchOf(a), base: a.baseCommit, inspection: false });
    expect((await stood.c.asked({ type: "setWorkItem", requestId: 9, id: a.id, pinned: true })).type).toBe("done");
    await stood.d.close();
    const file = join(stood.runDir, "repositories.json");
    const stored = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: { id: number; chain?: unknown }[] }[] };
    Object.assign(stored.repositories[0]?.workItems.find(({ id }) => id === a.id) ?? {}, { chain: { state: "rested", says: "The inspector cleared ccccccc, after round 1.", since: 3, stages: [] } });
    writeFileSync(file, JSON.stringify(stored));
    const c = await chainClient((await stood.start()).url, cleanups);
    await c.message("ready");
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 1, workItemId: a.id });
    const { session } = await c.message("started");
    await c.until(() => (c.messages.some((m) => m.type === "output" && m.id === session.id && m.data.includes("Verdict: cleared")) ? true : undefined));
    // The read of the branch has run once it lists the commits of the records, and the chain still rests.
    const read = await c.until(() => {
      const item = c.workItem(a.id);
      return item?.commits?.some(({ subject }) => subject === "chore: record the broad gate's run") ? item : undefined;
    });
    expect(read.chain).toMatchObject({ state: "rested" });
    expect(read.inspection).toBeNull();
  });
});
