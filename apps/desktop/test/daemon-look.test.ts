// layer: logic
// What the main process answers a page whose start of the daemon failed
// (`src/main/daemon-look.ts`), over a run folder whose two files the case
// writes, with the processes stood in for, and with the control of `src/main/daemon-control.ts`
// where the page waits on a complete quit.
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { writeDiscovery } from "../src/daemon/discovery";
import { HOLD_FILE } from "../src/daemon/run-folder-hold";
import { heldStopLine, stopLine } from "../src/daemon/stop-record";
import { daemonControl } from "../src/main/daemon-control";
import { daemonLook } from "../src/main/daemon-look";
import { DaemonHeld, DaemonStands, outlived } from "../src/main/held-daemon";
import { silentBehindDialog } from "../src/shared/daemon-held";

const reached = (pid: number) => ({ url: `ws://${String(pid)}`, token: "token", otherBuild: false });
const AT = new Date("2026-01-02T03:04:05.678Z");
const ENDED_7 = { error: "Owlery's background process, process 7, has ended. Quit Owlery and open it again to start a new one." };

const OUTLIVED_7 =
  "Owlery's background process did not stop. It is process 7. It can still stop by itself within eleven minutes, and you can try again then. If it does not stop, or the Mac gives no list of the programs it had started, an agent among them can go on working with no window that shows it. A restart of the Mac ends them all.";
const ALONE_7 = {
  error: "Owlery's background process, process 7, has ended, but the Mac gave no list of the programs it had started. An agent among them can go on working with no window that shows it. A restart of the Mac ends them all. Quit Owlery and open it again to start a new background process.",
};

const folders: string[] = [];
afterEach(() => {
  for (const folder of folders.splice(0)) rmSync(folder, { recursive: true });
});

/** A look over a run folder whose files and processes the case changes, and a control whose stop waits until the case ends it. */
function folder() {
  const runDir = mkdtempSync(join(tmpdir(), "owlery-look-"));
  folders.push(runDir);
  const world = {
    /** Has `daemon.json` name a daemon of this process. */
    names: (pid: number) => void writeDiscovery(runDir, { port: 1, token: "token", pid }),
    /** Has `daemon.lock` name this process. */
    holds: (pid: number) => writeFileSync(join(runDir, HOLD_FILE), `${String(pid)}\n`),
    /** Has the run folder's log hold these lines. */
    logs: (...lines: string[]) => writeFileSync(join(runDir, "daemon.log"), lines.map((line) => `${line}\n`).join("")),
    alive: new Set<number>(),
    started: 0,
    quits: 0,
    ends: [] as { fail: (error: Error) => void; done: () => void }[],
  };
  const control = daemonControl({
    start: () => {
      world.started += 1;
      return Promise.resolve("found");
    },
    stop: () => new Promise<void>((done, fail) => void world.ends.push({ done, fail })),
    force: () => Promise.resolve(),
    quit: () => void (world.quits += 1),
  });
  const look = daemonLook({ runDir, control, reach: ({ pid }) => reached(pid), exists: (pid) => world.alive.has(pid) });
  /** The load of a page, whose request for the daemon is refused. */
  const refused = async () => look.load()(await control.daemon().catch((error: unknown) => error));
  return { world, control, look, refused };
}

const turn = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0));

describe("the look for a daemon after a start that failed", () => {
  it("gives the daemon the run folder names once its process exists, at every look, and starts none (S8)", () => {
    const { world, look } = folder();
    expect(look.load()(new DaemonStands("no answer", 7))).toEqual({ error: "no answer" });
    world.alive.add(7);
    expect([look.again(), look.again()]).toEqual([null, null]);
    world.names(7);
    expect([look.again(), look.again()]).toEqual([reached(7), reached(7)]);
    expect(world.started).toBe(0);
  });

  it("says once that the process its sentence named has ended, and gives a daemon that comes after (S11)", () => {
    const { world, look } = folder();
    look.load()(new DaemonStands("no answer", 7));
    world.alive.add(7);
    // The file still names the ended process, as a kill leaves it.
    world.names(7);
    world.holds(7);
    expect(look.again()).toEqual(reached(7));
    world.alive.delete(7);
    expect([look.again(), look.again()]).toEqual([ENDED_7, null]);
    world.names(8);
    world.alive.add(8);
    expect(look.again()).toEqual(reached(8));
  });

  it.each([
    { ended: null, what: "was ended without what it had started, and that an agent can go on", says: ALONE_7 },
    { ended: ["claude"], what: "has ended, where what it had started ended with it", says: ENDED_7 },
  ])("says of a process that did not stop in time that it $what (R2 of #2227)", ({ ended, says }) => {
    const { world, look } = folder();
    look.load()(outlived(7));
    world.alive.add(7);
    world.logs(stopLine(7, AT, "signal SIGTERM", { panesAlive: 1, agentsWorking: 1 }), heldStopLine(7, AT, { afterMs: 630_000, held: true, ended }));
    expect(look.again()).toBeNull();
    world.alive.delete(7);
    expect([look.again(), look.again()]).toEqual([says, null]);
  });

  it("says nothing of an ended process whose place another took, before that one can be reached, and says it once that one has ended too (S11)", () => {
    const { world, look } = folder();
    look.load()(outlived(6));
    world.holds(7);
    world.alive.add(7);
    expect([look.again(), look.again()]).toEqual([null, null]);
    world.alive.delete(7);
    expect(look.again()).toEqual(ENDED_7);
  });

  it("says nothing new of a start whose sentence named no process", () => {
    const { world, look } = folder();
    look.load()(new Error("the copy could not be made"));
    world.holds(7);
    expect(look.again()).toBeNull();
  });

  it.each([
    { how: "a daemon that did not stop in time", error: outlived(7), says: OUTLIVED_7 },
    { how: "a daemon that did not hear it", error: new DaemonHeld(7), says: silentBehindDialog("quit", 7) },
  ])("tells a page refused by a complete quit how that quit ended, with $how, and then of its daemon (S10)", async ({ error, says }) => {
    const { world, control, look, refused } = folder();
    world.names(7);
    world.alive.add(7);
    const quit = control.end("quit");
    expect(await refused()).toEqual({ error: "Owlery is quitting." });
    await turn();
    expect(look.again()).toBeNull();
    world.ends[0]?.fail(error);
    await quit;
    expect([look.again(), look.again()]).toEqual([{ error: says }, reached(7)]);
    world.alive.delete(7);
    expect(look.again()).toEqual(ENDED_7);
    expect([world.started, world.quits]).toEqual([0, 0]);
  });

  it("tells a page refused by a complete quit how that quit ended where the request of the page before it fails meanwhile (S10)", async () => {
    const { world, control, look, refused } = folder();
    const before = look.load();
    const quit = control.end("quit");
    await refused();
    expect(before(new DaemonStands("no answer", 7))).toEqual({ error: "no answer" });
    await turn();
    world.ends[0]?.fail(outlived(7));
    await quit;
    expect(look.again()).toEqual({ error: OUTLIVED_7 });
  });

  it("gives a page nothing while an end is under way, and nothing after a complete quit that went well", async () => {
    const { world, control, look, refused } = folder();
    world.names(7);
    world.alive.add(7);
    look.load()(new DaemonStands("no answer", 7));
    const restart = control.end("restart");
    await turn();
    world.alive.delete(7);
    expect(look.again()).toBeNull();
    world.ends[0]?.done();
    await restart;
    const quit = control.end("quit");
    await refused();
    await turn();
    world.ends[1]?.done();
    await quit;
    expect([look.again(), world.quits]).toEqual([null, 1]);
  });

  it("does not tell a page of a quit it was not refused by, whose answer went to its own dialog", async () => {
    const { world, control, look } = folder();
    look.load()(new DaemonStands("no answer", 7));
    world.names(7);
    world.alive.add(7);
    const quit = control.end("quit");
    await turn();
    world.ends[0]?.fail(new DaemonHeld(7));
    expect(await quit).toEqual({ held: 7 });
    expect(look.again()).toEqual(reached(7));
  });
});
