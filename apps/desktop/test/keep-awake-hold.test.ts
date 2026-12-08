// layer: process
// The hold on the Mac's idle sleep (`apps/desktop/src/daemon/keep-awake.ts#holdAwakeFor`
// and `apps/desktop/src/daemon/keep-awake.ts#wakeDisplayFor`): the one
// `caffeinate` it runs for the process it is given, read with `ps`, and the
// wake of the display through a stand-in, with no daemon and no app.
import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { holdAwakeFor, wakeDisplayFor } from "../src/daemon/keep-awake";
import { childrenHolding, end, runs } from "./keep-awake-holds";
import { standIn } from "./stand-ins";
import { pause, until } from "./waits";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** The ids of the children of `parent`, this process where none is named, that run `caffeinate` for the watched process, each ended after the case by its id. */
function holdsOf(watchedPid: number, parent = process.pid): number[] {
  const pids = childrenHolding(watchedPid, parent);
  for (const pid of pids) cleanups.push(() => end(pid));
  return pids;
}

/** A process the case starts for a hold to watch, ended after the case by its id. */
function watched(): number {
  const child = spawn("/bin/sleep", ["30"], { stdio: "ignore" });
  const pid = child.pid!;
  cleanups.push(() => end(pid));
  return pid;
}

// The program ships with macOS, and the daemon is given this holder on macOS alone (src/daemon/main.ts).
describe.skipIf(process.platform !== "darwin")("the hold on the Mac's idle sleep", () => {
  it("runs one `/usr/bin/caffeinate -i -w` for the process it is given, and ends it at the release without reporting the hold lost", async () => {
    const pid = watched();
    let lost = 0;
    const hold = holdAwakeFor(pid)(() => lost++, false);
    cleanups.push(() => hold.release());
    const [child, ...others] = await until(() => {
      const found = holdsOf(pid);
      return found.length > 0 ? found : undefined;
    }, "the hold's `caffeinate` child");
    expect(others).toEqual([]);
    expect(execFileSync("ps", ["-o", "args=", "-p", String(child)], { encoding: "utf8" }).trim()).toBe(`/usr/bin/caffeinate -i -w ${String(pid)}`);
    hold.release();
    await until(() => (runs(child!) ? undefined : true), "the hold's `caffeinate` child ended");
    expect(holdsOf(pid)).toEqual([]);
    // The process it watched is untouched, and a second release ends nothing.
    expect(runs(pid)).toBe(true);
    hold.release();
    // A wait that measures time on purpose: a report of the hold lost that the release made would come within it.
    await pause(200, "a report of the hold lost after the release");
    expect(lost).toBe(0);
  });

  it("holds the display too, with `-d`, where it is asked to, and wakes the display through `caffeinate -u -t 5` once for each wake, with no shell and nothing to wait on", async () => {
    const pid = watched();
    const hold = holdAwakeFor(pid)(() => undefined, true);
    cleanups.push(() => hold.release());
    const [child] = await until(() => {
      const found = holdsOf(pid);
      return found.length > 0 ? found : undefined;
    }, "the hold's `caffeinate` child");
    expect(execFileSync("ps", ["-o", "args=", "-p", String(child)], { encoding: "utf8" }).trim()).toBe(`/usr/bin/caffeinate -d -i -w ${String(pid)}`);
    hold.release();
    // A stand-in for the program writes the words it was started with, so the case wakes no display.
    const folder = mkdtempSync(join(tmpdir(), "owlery-wake-"));
    cleanups.push(() => rmSync(folder, { recursive: true, force: true }));
    const program = join(folder, "caffeinate");
    standIn(program, `echo "$@" >> "${folder}/woken"`);
    const wake = wakeDisplayFor(program);
    wake();
    wake();
    expect(await until(() => (existsSync(join(folder, "woken")) && readFileSync(join(folder, "woken"), "utf8").split("\n").length === 3 ? readFileSync(join(folder, "woken"), "utf8") : undefined), "the stand-in's two wakes")).toBe("-u -t 5\n-u -t 5\n");
    // A program that cannot start wakes nothing and throws nothing.
    expect(() => wakeDisplayFor(join(folder, "none"))()).not.toThrow();
  });

  it("reports the hold lost, once, when the process it watches ends, and its child ends by itself", async () => {
    const pid = watched();
    let lost = 0;
    const hold = holdAwakeFor(pid)(() => lost++, false);
    cleanups.push(() => hold.release());
    const [child] = await until(() => {
      const found = holdsOf(pid);
      return found.length > 0 ? found : undefined;
    }, "the hold's `caffeinate` child");
    expect(lost).toBe(0);
    end(pid);
    await until(() => (lost > 0 ? true : undefined), "the hold reported lost");
    expect(runs(child!)).toBe(false);
    hold.release();
    // A wait that measures time on purpose: a report of the hold lost that the release made would come within it.
    await pause(200, "a report of the hold lost after the release");
    expect(lost).toBe(1);
  });

  it("reports the hold lost, once, where the program cannot start, and throws nothing", async () => {
    const pid = watched();
    let lost = 0;
    const hold = holdAwakeFor(pid, "/usr/bin/no-such-caffeinate")(() => lost++, false);
    await until(() => (lost > 0 ? true : undefined), "the hold reported lost");
    hold.release();
    // A wait that measures time on purpose: a report of the hold lost that the release made would come within it.
    await pause(200, "a report of the hold lost after the release");
    expect(lost).toBe(1);
    expect(holdsOf(pid)).toEqual([]);
  });
});
