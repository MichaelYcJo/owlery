// layer: logic
// The end of one run of a check in a pane
// (`src/daemon/chain-command-run-end.ts`): what a signal that ends the chain
// command says of the processes the run left, in which order beside the
// signals they get, and that they are read and ended once, whichever of the
// run's own end and the signal comes first. The cases hand the module the
// readings and stand-ins for the run, its folder and the signals, so none
// starts or signals a process. What `gate` does with it over real processes
// stands in `chain-command-gate-leftovers.test.ts`, and with the built
// command in `chain-command-real-signals.test.ts`.
import { describe, expect, it } from "vitest";
import { type PaneRunEnd, paneRunEnd } from "../src/daemon/chain-command-run-end";
import type { GateEnd } from "../src/daemon/gate";
import type { MachineProcess, ProcessesRead } from "../src/daemon/gate-leftovers";
import type { Ending } from "../src/daemon/leftover-ends";
import { until } from "./waits";

const FOLDER = "/private/tmp/owlery-gate-AbC123";

/** A process of a reading that stands in the group of the run's shell. */
const grouped = (pid: number): MachineProcess => ({ pid, parent: 1, group: 500, state: "S", age: "00:05", cpu: "0:00.01", percent: 0, start: "Tue Dec  2 09:05:01 2026", environment: "", command: `/bin/sleep ${String(pid)}` });
/** The words that name a process of `grouped`, up to what became of it. */
const item = (pid: number): string => `\`/bin/sleep ${String(pid)}\` (pid ${String(pid)}, running for 00:05, 0:00.01 of CPU`;

/** The end of a run whose command goes on until `ends` or a stop, over a machine whose every reading is `reading` and where each process ends at a signal `takes` names, or at `gone`. The log holds each line said, each reading, each signal but a look with the signal 0, the stop and the folder's removal, in their order. */
function runOver(reading: ProcessesRead, takes: (pid: number, signal: string) => boolean = () => true, waitMs = 0): { run: PaneRunEnd; log: string[]; ends: () => void; gone: (pid: number) => void } {
  const log: string[] = [];
  const held = new Set("processes" in reading ? reading.processes.map(({ pid }) => pid) : []);
  let ends = (): void => {};
  const ended = new Promise<GateEnd>((resolve) => {
    ends = () => resolve({ exitCode: 0, signal: null, error: null, output: "" });
  });
  const ending: Ending = {
    waitMs,
    read: () => {
      log.push("read");
      return Promise.resolve(reading);
    },
    makers: () => Promise.resolve(new Set()),
    signal: (pid, signal) => {
      if (!held.has(pid)) throw Object.assign(new Error("no such process"), { code: "ESRCH" });
      if (signal === 0) return;
      log.push(`${signal} ${String(pid)}`);
      if (takes(pid, signal)) held.delete(pid);
    },
  };
  const stop = async (): Promise<void> => {
    log.push("stop");
    ends();
    await ended;
  };
  const remove = (): Promise<void> => {
    log.push("removed");
    return Promise.resolve();
  };
  return { run: paneRunEnd({ pid: 500, ended, stop }, { folder: FOLDER, remove }, (line) => void log.push(line), ending), log, ends: () => ends(), gone: (pid) => void held.delete(pid) };
}

describe("a signal that ends a pane's run of a check", () => {
  it("stops the command, reads the machine once and says nothing of processes where the run left none, and says why where they were not read, and then removes the folder (S5, S6)", async () => {
    const none = runOver({ processes: [{ ...grouped(10), group: 10 }] });
    await none.run.atSignal();
    expect(none.log).toEqual(["stop", "read", "removed"]);
    const unread = runOver({ unread: "`/bin/ps` exited with code 1" });
    await unread.run.atSignal();
    expect(unread.log).toEqual(["stop", "read", "Once its command had ended, the processes the run left were not read: `/bin/ps` exited with code 1.", "removed"]);
  });

  it("names each process Owlery sends `SIGTERM` before it goes out, so an interrupt or `SIGTERM` that follows at any point leaves none that was ended unnamed, and then says what became of each before it removes the folder (S4, S7c)", async () => {
    const on = runOver({ processes: [grouped(501), grouped(502)] }, (pid, signal) => pid === 501 || signal === "SIGKILL");
    await on.run.atSignal();
    expect(on.log).toEqual([
      "stop",
      "read",
      "read",
      `Owlery sends SIGTERM to 2 processes the run left: ${item(501)}); ${item(502)}).`,
      "SIGTERM 501",
      "SIGTERM 502",
      "read",
      "SIGKILL 502",
      `Once its command had ended, the run left 2 processes running: ${item(501)}, ended by Owlery); ${item(502)}, ended by Owlery with SIGKILL).`,
      "removed",
    ]);
  });

  it("that comes while the run's own end ends them names at once those already sent `SIGTERM`, lets that ending go on, begins no other, and says what became of each once it is over (S7, S7c)", async () => {
    const on = runOver({ processes: [grouped(501)] }, () => false, 3_600_000);
    on.ends();
    const own = on.run.own();
    await until(() => (on.log.includes("SIGTERM 501") ? true : undefined), "the `SIGTERM` of the run's own end", { read: () => on.log });
    expect(on.log).toEqual(["read", "read", "SIGTERM 501"]);
    const signal = on.run.atSignal();
    expect(on.log.slice(3)).toEqual([`Owlery sends SIGTERM to 1 process the run left: ${item(501)}).`, "stop"]);
    on.gone(501);
    await signal;
    expect(on.log.slice(5)).toEqual([`Once its command had ended, the run left 1 process running: ${item(501)}, ended by Owlery).`, "removed"]);
    expect(await own).toEqual(await on.run.own());
  });

  it("that comes once they were ended, as while the record that names them is committed, says what became of each and reads and signals nothing more (S7b)", async () => {
    const on = runOver({ processes: [grouped(501)] });
    on.ends();
    await on.run.own();
    const before = on.log.length;
    await on.run.atSignal();
    expect(on.log.slice(before)).toEqual(["stop", `Once its command had ended, the run left 1 process running: ${item(501)}, ended by Owlery).`, "removed"]);
  });

  it("that comes once what earlier runs left was ended says what became of them and no longer that `SIGTERM` goes out, and says nothing of them where none got a signal (S7 of #1773)", async () => {
    // The folder names this process as its maker, which holds no such run, so its run has ended.
    const inside = `/private/tmp/owlery-gate-${String(process.pid)}-AbC123/tmp`;
    const earlier = { ...grouped(501), group: 501, command: `/bin/sleep ${inside}/a` };
    for (const [environment, said] of [[` TMPDIR=${inside}`, ["1 process left by earlier runs was running, using 0.0 cores (pid 501), which Owlery ended."]], ["", []]] as const) {
      const on = runOver({ processes: [{ ...earlier, environment }, { ...grouped(process.pid), group: process.pid }] });
      on.ends();
      await on.run.earlier();
      const before = on.log.length;
      await on.run.atSignal();
      expect(on.log.slice(before)).toEqual(["stop", ...said, "removed"]);
    }
  });
});
