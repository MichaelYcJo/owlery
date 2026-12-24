// layer: daemon
// A read of the watch (`src/daemon/daemon-pull-request.ts`) that began before
// a run of the work item's chain and ends while the run is under way, so the
// daemon stores nothing of it (#1008). The daemon runs on the fake adapter, on
// a copy of one world, with a bare remote and the stand-in for `gh`, and no
// case starts an agent. A read that spans a run whose stage stored the pull
// request stands in `chain-pull-request.test.ts`, and the watch's other reads
// in `daemon-pull-request.test.ts`.
import { existsSync, mkdtempSync, realpathSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { clean, roles } from "./chain-roles";
import { viewAt } from "./chain-delegated";
import { GATE_GIVEN, stageWorld, standing } from "./chain-run";
import { type Cleanups, commitAll, write } from "./chain-work-item";
import { removeFolder } from "./remove-folder";
import { CASE_MS, until } from "./waits";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work item `Cleared work` once its chain was cleared, whose broad gate runs the command a case gives (`chain-run.ts#GATE_GIVEN`). */
const clearedGiven = world(() => stageWorld("cleared", ["Cleared work"], { gate: GATE_GIVEN }));

describe("a read of the watch that ends while the work item's chain runs", () => {
  it("arranges no read while the run lasts, and is followed by a read as the run ends, and not a wait of the watch later, where the run stored no pull request (#1008)", async () => {
    const out = realpathSync(mkdtempSync(join(tmpdir(), "owlery-read-case-")));
    cleanups.push(() => removeFolder(out));
    // The gate says that it runs, waits until the case lets it go, and fails, so the run stops before its pull request stage. Both waits of the watch are longer than the case's limit.
    const { d, c, workItems, gh } = await standing(cleanups, ["Cleared work"], {
      world: clearedGiven,
      roleAdapter: roles({ proofer: clean }),
      gateCommand: ': > "$OUT/runs"; while [ ! -e "$OUT/ends" ]; do sleep 0.02; done; exit 1',
      gateEnv: { PATH: process.env.PATH ?? "/usr/bin:/bin", OUT: out },
      prPollMs: 2 * CASE_MS,
      prRestPollMs: 2 * CASE_MS,
    });
    cleanups.push(() => writeFileSync(join(out, "ends"), ""));
    const { id, worktree } = workItems[0]!;
    const watch = d["parts"].pullRequest;
    /** The end of the watch's turn under way, which no message tells of, so the case reads the daemon's own field. */
    const turnEnds = () => until(() => (watch["turn"] === undefined ? true : undefined), "the end of the watch's turn");
    // The first run opens the pull request, which the watch then follows.
    expect(await c.startChain(id)).toBe("done");
    await c.chain(id, "rested");
    const opened = gh.calls().length;
    gh.answer("view", { held: true });
    c.send({ type: "readLists", requestId: 9 });
    await until(() => (gh.heldBy(opened + 1) !== null ? true : undefined), "the read of the watch, held");
    write(worktree, "feature.txt", "A greeting, edited\n");
    commitAll(worktree, "feat: edit the greeting");
    expect(await c.startChain(id)).toBe("done");
    await until(() => (existsSync(join(out, "runs")) ? true : undefined), "the broad gate of the second run");
    // The read under way ends while the gate runs, and what it gave is not stored.
    const pushed = c.workItem(id)?.pullRequest?.pushed ?? "";
    gh.answer("view", viewAt(pushed, {}, ["dropped"]));
    gh.release("view");
    await turnEnds();
    // A change of a work item sends the lists, which arrange the watch's next turn where one is owed.
    expect((await c.asked({ type: "setWorkItem", requestId: 10, id, pinned: true })).type).toBe("done");
    expect([watch["turn"], watch["watchTimer"], c.workItem(id)?.pullRequest?.list]).toEqual([undefined, undefined, []]);
    // The run reads the pull request too, for a merge, and stores nothing of one that stands open, so a check in the lists is the watch's read.
    gh.answer("view", viewAt(pushed, {}, ["read-after"]));
    writeFileSync(join(out, "ends"), "");
    await c.chain(id, "stopped");
    await c.until(() => (c.workItem(id)?.pullRequest?.list.some(({ name }) => name === "read-after") ? true : undefined));
  });
});
