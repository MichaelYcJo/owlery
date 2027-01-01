// layer: process
// The stop of a daemon that does not answer (`src/main/daemon-client.ts#stopDaemon`
// with `src/main/held-daemon.ts`), against a stand-in whose thread a named
// pipe holds, that answers late, or that is stopping already
// (`fixtures/held-daemon.cjs`): when the person is offered its end by force,
// when not, and what that end ends. Each signal goes to a process the case
// started. Whom the module never signals is `held-daemon-guards.test.ts`'s,
// and the built app with its dialog `held-daemon-app.test.ts`'s.
import { existsSync, mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { STOP_WAIT_MS, stopDaemon } from "../src/main/daemon-client";
import { daemonControl } from "../src/main/daemon-control";
import { DaemonHeld, DaemonStands, endHeldDaemon, HEARD_MS } from "../src/main/held-daemon";
import { endStarted, freed, heardSignals, heldDaemon, runFolder } from "./held-daemon-process";
import { recordReading } from "./recorded-times";
import { runs } from "./repositories";
import { standIn } from "./stand-ins";
import { leastSpan } from "./timer-bounds";
import { pause, until } from "./waits";

afterEach(endStarted);

/** What a stop of the folder's daemon rejected with. */
const refusal = (runDir: string, timeoutMs?: number): Promise<unknown> => stopDaemon(runDir, timeoutMs).then(() => undefined, (error: unknown) => error);

/** Waits for the end of a process the case started. */
const over = (one: { over: () => boolean }): Promise<true> => until(() => (one.over() ? true : undefined), "the end of the daemon");

describe("a stop of a daemon whose thread a call holds", () => {
  it.each([
    ["whose daemon.json names it", true],
    ["that wrote no daemon.json", false],
  ])("offers its end after five seconds and ends nothing by itself, and the person's press ends it with what it had started but a git that deletes: one %s (S26, S27)", async (_what, named) => {
    const dir = runFolder();
    mkdirSync(join(dir, "bin"));
    const [deaf, git] = [join(dir, "deaf"), join(dir, "bin", "git")];
    // Each ends by itself once the case's folder is gone.
    standIn(deaf, `trap '' TERM\nwhile [ -e "$0" ]; do sleep 0.05; done`);
    standIn(git, `while [ -e "$0" ]; do sleep 0.05; done`);
    const daemon = await heldDaemon(dir, { named, holds: true, children: [{ file: deaf, args: [] }, { file: git, args: ["worktree", "remove", "x"] }] });
    const [deafOne, removes] = daemon.children as [number, number];
    const from = performance.now();
    const offered = await refusal(dir);
    const ms = performance.now() - from;
    recordReading("the milliseconds until the app named a daemon that does not answer", ms);
    expect(offered).toBeInstanceOf(DaemonHeld);
    expect((offered as DaemonHeld).pid).toBe(daemon.pid);
    expect(ms).toBeGreaterThanOrEqual(leastSpan(HEARD_MS));
    expect([daemon.over(), heardSignals(dir), runs(deafOne), runs(removes)]).toEqual([false, 0, true, true]);
    await endHeldDaemon(dir, daemon.pid, STOP_WAIT_MS);
    await over(daemon);
    await until(() => (runs(deafOne) ? undefined : true), "the end of what the daemon had started");
    expect(runs(removes)).toBe(true);
  });

  it("lets it stop by itself where the person ends nothing and the thread comes free, and the next daemon takes the folder (S28)", async () => {
    const dir = runFolder();
    const daemon = await heldDaemon(dir, { named: true, holds: true });
    expect(await refusal(dir)).toBeInstanceOf(DaemonHeld);
    expect(daemon.over()).toBe(false);
    await freed(dir);
    await over(daemon);
    // The signal of the stop had waited for it.
    expect([heardSignals(dir), existsSync(join(dir, "daemon.json"))]).toEqual([1, false]);
    rmSync(join(dir, "held"));
    expect((await heldDaemon(dir)).over()).toBe(false);
  });

  it("stops one whose thread comes free three seconds after the ask, and offers nothing (S29)", async () => {
    const dir = runFolder();
    const daemon = await heldDaemon(dir, { named: true, holds: true });
    const stopped = refusal(dir);
    // A wait that measures time on purpose: the thread stays held past the hello's second and the two looks, and comes free within the five seconds the signal is given.
    await pause(3000, "a thread held for a while");
    await freed(dir);
    expect(await stopped).toBeUndefined();
    await over(daemon);
    expect(heardSignals(dir)).toBe(1);
  });
});

describe("a stop of a daemon that is slow or at work", () => {
  it.each(["restart", "quit"])("stops at a %s one that answers its hello two seconds late, and offers nothing (S29)", async (then) => {
    const dir = runFolder();
    const daemon = await heldDaemon(dir, { named: true, answersAfterMs: 2000 });
    const did: string[] = [];
    const control = daemonControl({ start: () => Promise.resolve(), stop: () => stopDaemon(dir), force: () => Promise.resolve(void did.push("force")), quit: () => void did.push("quit") });
    expect(await control.end(then)).toBeNull();
    await over(daemon);
    expect([heardSignals(dir), did]).toEqual([1, then === "quit" ? ["quit"] : []]);
  });

  it("offers no end of one that is stopping already and answers no more, as over a git that deletes: it says that the process did not stop", async () => {
    const dir = runFolder();
    const daemon = await heldDaemon(dir, { named: true, stays: true });
    process.kill(daemon.pid, "SIGTERM");
    // It takes its file away last, once it noted the signal and wrote the line of its stop.
    await until(() => (existsSync(join(dir, "daemon.json")) ? undefined : true), "the stop the daemon began");
    const said = await refusal(dir, 1500);
    expect(said).not.toBeInstanceOf(DaemonHeld);
    expect(said).toEqual(new DaemonStands(`Owlery's background process did not stop. It is process ${String(daemon.pid)}.`, daemon.pid));
    expect(daemon.over()).toBe(false);
  });

  it("offers no end of one that heard the ask, as its daemon.json that is gone says, and has not ended in the time of a stop", async () => {
    const dir = runFolder();
    const daemon = await heldDaemon(dir, { named: true, answersAfterMs: 2000, stays: true, logs: false });
    const said = await refusal(dir, HEARD_MS + 500);
    expect(said).not.toBeInstanceOf(DaemonHeld);
    expect(said).toEqual(new DaemonStands(`Owlery's background process did not stop. It is process ${String(daemon.pid)}.`, daemon.pid));
    expect([heardSignals(dir), daemon.over()]).toEqual([1, false]);
  });
});
