// layer: daemon
// When the daemon looks for the scratch folders an earlier daemon left on its
// run folder: at its start, which waits for none of it, and after a headless
// session's end, with the machine's own processes. Which folders a look takes
// stands in `scratch-folders.test.ts`.
import { type ChildProcess, spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { readProcesses } from "../src/daemon/gate-leftovers";
import { withWorkItem } from "./daemon-role-sessions-cases";
import { cleanups, daemon, PROOFER } from "./daemon-run";
import { removeFolder } from "./remove-folder";
import { until } from "./waits";

/** A run folder of the case's that holds a scratch folder of each session `ids`, as an earlier daemon left it. Each name ends with characters of the case's run, since a shell of the machine whose command line holds this file's text would name a fixed one. */
function runFolder(...ids: number[]): { runDir: string; left: string[] } {
  const runDir = realpathSync(mkdtempSync(join(tmpdir(), "owlery-scratch-left-")));
  cleanups.push(() => removeFolder(runDir));
  mkdirSync(join(runDir, "scratch"));
  const left = ids.map((id) => mkdtempSync(join(runDir, "scratch", `${String(id)}-`)));
  for (const each of left) mkdirSync(join(each, "clone"));
  return { runDir, left };
}

/** A process that runs with `folder` in its command line, as a session that outlived its daemon does, ended with the case. */
function outlived(folder: string): { child: ChildProcess; end: () => Promise<unknown> } {
  const child = spawn("/bin/sh", ["-c", "read held", folder], { stdio: ["pipe", "ignore", "ignore"] });
  const exited = new Promise((resolve) => child.once("exit", resolve));
  const end = (): Promise<unknown> => (child.kill("SIGKILL"), exited);
  cleanups.push(async () => void (await end()));
  return { child, end };
}

const gone = (folder: string, what: string): Promise<true> => until(() => (existsSync(folder) ? undefined : true), what);

describe("a daemon on a run folder that holds scratch folders an earlier one left", () => {
  it("removes at its start the one no process names, answers its clients before the processes are read, and keeps the one a living process names until a look after a session's end finds none does (L1 and L2 of #1258)", async () => {
    const { runDir, left } = runFolder(1, 2, 3);
    const [named = "", free = "", held = ""] = left;
    const outliving = outlived(held);
    let reads = 0;
    let read: () => void = () => {};
    const listens = new Promise<void>((resolve) => (read = resolve));
    const { daemon: d, c, workItem } = await withWorkItem({
      roleAdapter: fakeAdapter(),
      runDir,
      earlierEnded: () => true,
      readProcesses: async () => {
        await listens;
        const processes = await readProcesses();
        reads += 1;
        return processes;
      },
    });
    // The daemon listened, answered a client and made a work item while the look waited for the processes.
    expect([named, free, held].map((each) => existsSync(each))).toEqual([true, true, true]);
    read();
    await Promise.all([gone(named, "the first left folder gone"), gone(free, "the second left folder gone")]);
    // One look runs at a time, so the look after the first session's end is over once the one after the second's reads the processes.
    for (const after of [2, 3]) {
      const { id } = await d.startRoleSession(workItem.id, "Q", PROOFER);
      await c.message("headless", (m) => m.headless.id === id && m.headless.state === "finished");
      await until(() => (reads >= after ? true : undefined), "the look after a session's end");
    }
    expect(existsSync(held)).toBe(true);
    await outliving.end();
    await d.startRoleSession(workItem.id, "Q", { role: "orchestrator", stage: "judgment" });
    await gone(held, "the folder of the session that ended meanwhile gone");
  });

  it("removes none where nothing tells it that every earlier daemon has ended", async () => {
    const { runDir, left } = runFolder(1);
    let reads = 0;
    const { daemon: d } = await daemon({ runDir, readProcesses: async () => ((reads += 1), readProcesses()) });
    await d.close();
    expect([left.map((each) => existsSync(each)), reads]).toEqual([[true], 0]);
  });
});
