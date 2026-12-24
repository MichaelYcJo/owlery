// layer: daemon
// The one entry the ledger holds of a run of the broad gate whose daemon
// closes before it entered the run, where the next daemon, started on the
// same run folder meanwhile, read the run as cut and entered it first (H4 of
// #141). Each case holds the closing daemon in one of the waits between the
// command's start and the run's entry, and writes the next daemon's entry
// there. Every session runs on the fake adapter, on a copy of a world whose
// rounds settled, and no case starts an agent. What a close does to a running
// command stands in `chain-gate.test.ts`, the same overlap over a session's
// stage in `chain-handover-cut.test.ts`, and which entries count as one in
// `ledger.test.ts`.
import { existsSync, mkdirSync, mkdtempSync, realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { readProcesses } from "../src/daemon/gate-leftovers";
import { Ledger } from "../src/daemon/ledger";
import type { LedgerEntry } from "../src/shared/protocol-ledger";
import { clean, roles } from "./chain-roles";
import { GATE_GIVEN, heldGit, standing, stageWorld } from "./chain-run";
import { type Cleanups } from "./chain-work-item";
import { removeFolder } from "./remove-folder";
import { git } from "./repositories";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work item `Cleared work` once its rounds settled, whose broad gate runs the command a case gives (`chain-run.ts#GATE_GIVEN`). */
const givenSettled = world(() => stageWorld("settled", ["Cleared work"], { gate: GATE_GIVEN }));

/** What the branch's newest commit is before the gate's record, and that record's. */
const [BEFORE, RECORDED] = ["chore: record review round 1", "chore: record the broad gate's run"];

describe("a run of the broad gate whose daemon closes before it entered the run", () => {
  it.each([
    // The close itself ends this command, so nothing is let go.
    ["the command's end", 'touch "$OUT/runs"; sleep 30', BEFORE],
    ["the read of the processes the run left", "true", BEFORE],
    ["the commit of the record of a run that passed", "true", RECORDED],
  ])("is entered once, as the next daemon entered it, where the closing one waited for %s (H4 of #141)", async (waits, command, newest) => {
    const out = realpathSync(mkdtempSync(join(tmpdir(), "owlery-gate-case-")));
    cleanups.push(() => removeFolder(out));
    const parent = join(out, "folders");
    mkdirSync(parent);
    let reading = false;
    let release = (): void => {};
    const released = new Promise<void>((resolve) => (release = resolve));
    const heldRead: typeof readProcesses = async (environments) => {
      reading = true;
      await released;
      return readProcesses(environments);
    };
    const { d, c, made, runDir, workItems } = await standing(cleanups, ["Cleared work"], {
      world: givenSettled,
      gateCommand: command,
      gateEnv: { PATH: process.env.PATH ?? "/usr/bin:/bin", OUT: out },
      gateFolderParent: parent,
      roleAdapter: roles({ proofer: clean }),
      // The commit goes on until the case lets it go, and not until the close's own bound.
      commitCloseWaitMs: 60_000,
      ...(waits.startsWith("the read") ? { readProcesses: heldRead } : {}),
    });
    cleanups.push(() => release());
    const { id, worktree, branch } = workItems[0]!;
    const commit = waits.startsWith("the commit") ? heldGit(cleanups, made.base, '[ "$1" = commit ]') : null;
    expect(await c.startChain(id)).toBe("done");
    await c.until(() => (existsSync(join(out, "runs")) || reading || commit?.waiting() ? true : undefined));
    // The lists that hold the stage at work can reach the client after the command's sign.
    const { startedAt, round } = await c.until(() => c.workItem(id)?.chain?.stages.slice(-1).find((stage) => stage.kind === "gate" && stage.state === "working" && stage.gate?.waits !== true));
    const closed = d.close();
    // What the next daemon writes of a stage it reads as cut (`chain-restart.ts#cutEntry`), told from the closing one's by its end.
    const ofNext: LedgerEntry = { workItemId: id, repo: made.repo, branch, stage: { role: null, stage: "gate" }, chain: { kind: "gate", round }, startedAt, endedAt: startedAt + 7, state: "failed", stopped: "daemon", usage: null, account: null, model: null };
    const ledger = new Ledger(runDir);
    ledger.add(ofNext);
    release();
    commit?.release();
    await closed;
    // Which way the run ended for the closing daemon: past the commit of its record, or before it.
    expect(git(worktree, "log", "-1", "--format=%s").trim()).toBe(newest);
    expect(ledger.read(id, 0).entries.filter(({ chain }) => chain?.kind === "gate")).toMatchObject([{ endedAt: startedAt + 7, state: "failed", stopped: "daemon" }]);
  });
});
