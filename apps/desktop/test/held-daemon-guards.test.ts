// layer: process
// Whom the app's end of a daemon that does not answer never signals
// (`src/main/held-daemon.ts`, and `src/main/daemon-client.ts#stopDaemon`,
// which asks it): a process the hold's file of an ended daemon names, one that
// got an ended daemon's id, one of another user, one that is no daemon, the daemon of another run
// folder, one that took the folder between the two looks or between the offer
// and the press, one that stops by itself, and one whose programs the Mac does
// not list. Every case here puts a list in
// the place of `process.kill`, so nothing the module sends reaches a process,
// also where a break takes a guard out, and reads that list. The cases whose
// signals are sent stand in `held-daemon.test.ts`.
import { appendFileSync, copyFileSync, mkdirSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { lookAtHold } from "../src/daemon/run-folder-hold";
import { stopLine } from "../src/daemon/stop-record";
import { stopDaemon } from "../src/main/daemon-client";
import { couldHaveWritten, DaemonStands, endHeldDaemon, heldBy, KILLED_MS, runsDaemon } from "../src/main/held-daemon";
import { endStarted, heldDaemon, runFolder, start } from "./held-daemon-process";
import { REFUSED, psStandsIn } from "./ps-stand-in";
import { leastSpan } from "./timer-bounds";

/** What was sent: each process id with the signal, in order. The look whether a process stands, signal 0, is let through. */
let sent: [number, string | number | undefined][] = [];
beforeEach(() => {
  sent = [];
  const real = process.kill.bind(process);
  vi.spyOn(process, "kill").mockImplementation((pid, signal) => (signal === 0 ? real(pid, 0) : (sent.push([pid, signal]), true)));
});
afterEach(async () => {
  vi.restoreAllMocks();
  await endStarted();
});

/** A process the case started that is no daemon. */
const bystander = () => start("/bin/sleep", ["120"]);
/** The sentence of an end by force that found no list of what the process had started. */
const unlisted = (pid: number) => new DaemonStands(`Owlery ended nothing. The Mac gave it no list of the programs its background process, process ${String(pid)}, had started, and an agent among them could have gone on working with no window that shows it. Try again once the Mac is less busy, or restart the Mac, which ends them all.`, pid);
/** The sentence of a hold whose process cannot be told. */
const UNKNOWN = "Owlery's background process does not answer, and Owlery cannot tell which process it is, so it ended nothing. A disk or a network folder that does not answer can hold it up. Eject or disconnect that one, and try again. If the process still does not answer, restart the Mac.";

describe("whom a stop signals where no daemon answers", () => {
  it("signals nobody where nobody holds the lock on a file an ended daemon left, whose id a living process has (S31)", async () => {
    const dir = runFolder();
    const { pid } = bystander();
    writeFileSync(join(dir, "daemon.lock"), `${String(pid)}\n`);
    await stopDaemon(dir);
    expect(sent).toEqual([]);
  });

  it("signals nobody on a copy of the run folder of a daemon that runs, whose files name that daemon", async () => {
    const [dir, copy] = [runFolder(), runFolder()];
    await heldDaemon(dir, { named: true, holds: true });
    for (const file of ["daemon.lock", "daemon.json"]) copyFileSync(join(dir, file), join(copy, file));
    await stopDaemon(copy);
    expect(sent).toEqual([]);
  });

  it("signals nobody, and says that it cannot tell the process, where the file names a process that began after the file was written, as one that got an ended daemon's id did", async () => {
    const dir = runFolder();
    await heldDaemon(dir);
    // The daemon of another run folder, so its start alone tells it from the one that wrote the file.
    const { pid } = await heldDaemon(runFolder());
    writeFileSync(join(dir, "daemon.lock"), `${String(pid)}\n`);
    const before = Date.now() / 1000 - 60;
    utimesSync(join(dir, "daemon.lock"), before, before);
    await expect(stopDaemon(dir)).rejects.toThrow(new Error(UNKNOWN));
    expect(sent).toEqual([]);
  });

  it("takes no process of another user for the one that wrote the file", async () => {
    const { pid } = await heldDaemon(runFolder());
    const user = process.getuid?.() ?? 0;
    expect([await couldHaveWritten(pid, Date.now(), user + 1), await couldHaveWritten(pid, Date.now(), user)]).toEqual([false, true]);
  });

  it("signals nobody, and says that it cannot tell the process, where the file names a program of the person's that is no daemon and began before the file was written, as on a folder two Macs share", async () => {
    const dir = runFolder();
    const { pid } = bystander();
    await heldDaemon(dir);
    writeFileSync(join(dir, "daemon.lock"), `${String(pid)}\n`);
    await expect(stopDaemon(dir)).rejects.toThrow(new Error(UNKNOWN));
    expect(sent).toEqual([]);
  });

  it("signals nobody, and says that it cannot tell the process, where macOS refuses to start `/bin/ps` (S2 of #402)", async () => {
    const dir = runFolder();
    await heldDaemon(dir);
    // `afterEach` restores what stands in with the list of what was sent.
    const asked = psStandsIn([], () => REFUSED);
    await expect(stopDaemon(dir)).rejects.toThrow(new Error(UNKNOWN));
    expect([asked(), sent]).toEqual([1, []]);
  });

  it("knows a daemon by a command line of any length, its script's path with spaces in it", async () => {
    const folder = join(runFolder(), "home of a person", ...Array<string>(12).fill("Application Support"), "run", "builds", "0a".repeat(32));
    mkdirSync(folder, { recursive: true });
    writeFileSync(join(folder, "daemon.js"), "setTimeout(() => {}, 120_000);\n");
    const { pid } = start(process.execPath, [join(folder, "daemon.js")], { ELECTRON_RUN_AS_NODE: "1" });
    expect(await couldHaveWritten(pid, Date.now())).toBe(true);
  });

  it.each([
    ["the packaged app's", `/Applications/Owlery.app/Contents/MacOS/Owlery /Users/a person/Library/Application Support/Owlery/run/builds/${"0a".repeat(32)}/daemon.js`, true],
    ["one of a build before the copies", "/Applications/Owlery.app/Contents/MacOS/Owlery /Applications/Owlery.app/Contents/Resources/app/dist/daemon.js", true],
    ["a checkout's", "/x/node_modules/electron/dist/Electron.app/Contents/MacOS/Electron /x/apps/desktop/dist/daemon.js", true],
    ["another program's script of that name", "/usr/local/bin/node /x/server/daemon.js", false],
    ["a program that takes the script as a file", "/usr/bin/vim /x/apps/desktop/dist/daemon.js.map", false],
    ["the app's own", "/Applications/Owlery.app/Contents/MacOS/Owlery", false],
  ])("tells a daemon's command line from another's: %s", (_what, command, is) => {
    expect(runsDaemon(command)).toBe(is);
  });

  it("names neither of two daemons where the second took the folder between the two looks", async () => {
    const dir = runFolder();
    const first = await heldDaemon(dir);
    const [look, at] = [lookAtHold(dir), performance.now()];
    await first.end();
    rmSync(join(dir, "held"));
    await heldDaemon(dir);
    expect(await heldBy(dir, look, at)).toEqual({ by: "changed" });
    expect(sent).toEqual([]);
  });

  it("looks a second time a second after the first at the earliest", async () => {
    const dir = runFolder();
    const { pid } = await heldDaemon(dir);
    const from = performance.now();
    expect(await heldBy(dir)).toMatchObject({ by: "one", holder: { pid } });
    expect(performance.now() - from).toBeGreaterThanOrEqual(leastSpan(1000));
  });
});

describe("whom the end at a person's press signals", () => {
  it("signals nobody and is done where the daemon the person read of has ended (S30)", async () => {
    const dir = runFolder();
    const daemon = await heldDaemon(dir);
    await daemon.end();
    await endHeldDaemon(dir, daemon.pid, 100);
    expect(sent).toEqual([]);
  });

  it("signals nobody and is done where another daemon holds the folder by then", async () => {
    const dir = runFolder();
    const first = await heldDaemon(dir);
    await first.end();
    rmSync(join(dir, "held"));
    await heldDaemon(dir);
    await endHeldDaemon(dir, first.pid, 100);
    expect(sent).toEqual([]);
  });

  it.each([["a list", true], ["no list", false]])("signals nobody and is done where another daemon takes the folder while it lists what the first had started, and gets %s", async (_what, listed) => {
    const dir = runFolder();
    const first = await heldDaemon(dir);
    const child = { pid: bystander().pid, parent: first.pid, leads: false, name: "sleep", deletes: false };
    await endHeldDaemon(dir, first.pid, 100, async () => {
      await first.end();
      rmSync(join(dir, "held"));
      await heldDaemon(dir);
      return listed ? [child] : null;
    });
    expect(sent).toEqual([]);
  });

  it("signals nobody, and says that nothing was ended, of which process and why, where no list of what the process had started comes, for which it waits ten seconds, as for the process itself (S8)", async () => {
    const dir = runFolder();
    const { pid } = await heldDaemon(dir);
    // The one reading of the process itself answers after longer than a stop waits for it.
    const asked = psStandsIn([], () => `sleep 2.5; exec /bin/ps -ww -o uid=,lstart=,command= -p ${String(pid)}`);
    const waits: [number, number][] = [];
    await expect(endHeldDaemon(dir, pid, 100, async (of, limitMs) => (waits.push([of, limitMs]), null))).rejects.toMatchObject({ message: unlisted(pid).message, pid });
    expect([asked(), waits, sent]).toEqual([1, [[pid, 10_000]], []]);
  });

  it("signals nobody, and says the same, where `/bin/ps` says nothing of the process the person read of, and still cannot tell another one that the file names by then (S8)", async () => {
    const dir = runFolder();
    const { pid } = await heldDaemon(dir);
    // `afterEach` restores what stands in with the list of what was sent.
    const asked = psStandsIn([], () => REFUSED);
    await expect(endHeldDaemon(dir, pid, 100)).rejects.toMatchObject({ message: unlisted(pid).message, pid });
    await expect(endHeldDaemon(dir, pid + 1, 100)).rejects.toThrow(new Error(UNKNOWN));
    expect([asked(), sent]).toEqual([2, []]);
  });

  it("signals nobody, and says that it cannot tell the process, where the file gives no id by then", async () => {
    const dir = runFolder();
    const { pid } = await heldDaemon(dir);
    writeFileSync(join(dir, "daemon.lock"), "");
    await expect(endHeldDaemon(dir, pid, 100)).rejects.toThrow(new Error(UNKNOWN));
    expect(sent).toEqual([]);
  });

  it.each([["a list", []], ["no list", null]])("signals nobody where the daemon began its stop since the offer, also while it lists what the daemon had started and gets %s, and gives it the time of a stop, so a git that deletes under it is not cut", async (_what, listed) => {
    const dir = runFolder();
    const { pid } = await heldDaemon(dir);
    const begins = (): Promise<[] | null> => {
      appendFileSync(join(dir, "daemon.log"), `${stopLine(pid, new Date(), "signal SIGTERM", { panesAlive: 0, agentsWorking: 0 })}\n`);
      return Promise.resolve(listed as [] | null);
    };
    await expect(endHeldDaemon(dir, pid, 300, begins)).rejects.toThrow(new DaemonStands(`Owlery's background process did not stop. It is process ${String(pid)}.`, pid));
    expect(sent).toEqual([]);
  });

  it("sends the one the person read of SIGKILL, ends what it had started, and says that macOS still holds it where it stands five seconds later (S32)", async () => {
    const dir = runFolder();
    const { pid } = await heldDaemon(dir);
    const from = performance.now();
    const child = { pid: 4_000_001, parent: pid, leads: false, name: "sleep", deletes: false };
    await expect(endHeldDaemon(dir, pid, 100, () => Promise.resolve([child, { ...child, pid: 4_000_002, name: "git", deletes: true }]))).rejects.toMatchObject({
      message: `Owlery ended its background process, process ${String(pid)}, but macOS still holds it. That comes of a disk or a network folder that does not answer. Eject or disconnect that one, or restart the Mac, and the process is gone.`,
      pid,
    });
    expect(performance.now() - from).toBeGreaterThanOrEqual(leastSpan(KILLED_MS));
    expect(sent).toEqual([[pid, "SIGKILL"], [child.pid, "SIGHUP"], [child.pid, "SIGTERM"], [child.pid, "SIGKILL"]]);
  });
});
