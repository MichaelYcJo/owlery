// layer: process
// The end of what a run of the suite left (`scripts/suite-ends.mjs`): which
// processes of a reading are a run's, what a reading of the machine gives, and
// how they end. Each case that ends processes hands the ending a reading that
// holds the processes the case started and no other, and a signal that throws
// for any other, so a break of the module ends nothing else on the machine.
// What a launcher does at a signal stands in `test/suite-ended-runs.test.ts`.
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, realpathSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { endRunProcesses, KILL_AFTER_MS, processesOf, readProcesses, runProcesses, WITHIN_MS } from "../scripts/suite-ends.mjs";
import { allRun, endPrograms, idsIn, leftPrograms, stillIn } from "./left-programs";
import { standIn } from "./stand-ins";
import { until } from "./waits";

type Shown = ReturnType<typeof processesOf>[number];
type Reading = Awaited<ReturnType<typeof readProcesses>>;

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

function folder(name = "owlery-suite-ends-"): string {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), name)));
  cleanups.push(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

/** The folder of the run a case ends. */
const RUN = "/private/tmp/owlery-suite-41-abcdef";

const START = "Wed Dec 30 02:25:22 2026";

/** A process of a reading of the case's own. */
const shown = (pid: number, parent: number, text = "/bin/sleep 300", { state = "S", start = START } = {}): Shown => ({ pid, parent, state, start, text });

describe("the processes of a run", () => {
  /** The launcher, 41, under a shell and the terminal's program, with `others` beside them. */
  const machine = (...others: Shown[]): Shown[] => [shown(1, 0, "/sbin/launchd"), shown(30, 1, "terminal"), shown(40, 30, "-zsh"), shown(41, 40, "node scripts/test-in-electron.mjs test/pty.test.ts"), ...others];
  const of = (processes: Shown[], more: { known?: Set<string> } = {}): number[] => runProcesses(processes, { folder: RUN, self: 41, ...more }).map(({ pid }) => pid);

  it("are each one whose arguments or environment hold the folder, with or without `/private`, and each that descends from one, and no other run's or person's (H2, S14)", () => {
    const mine = [shown(50, 1, `Electron . OWLERY_TEST_APP=${RUN}/app PATH=/bin`), shown(51, 1, "/bin/sh /tmp/owlery-suite-41-abcdef/tmp/stand-in"), shown(52, 50), shown(53, 52, "-zsh")];
    const others = [shown(60, 1, "Electron . OWLERY_TEST_APP=/private/tmp/owlery-suite-61-abcdef/app"), shown(61, 40, "node scripts/test-in-electron.mjs"), shown(62, 60), shown(63, 40, "vim notes.md")];
    expect(of(machine(...others, ...mine)).sort()).toEqual([50, 51, 52, 53]);
  });

  it("are never the launcher or one it descends from, whatever they name, and none that has exited (H2)", () => {
    const processes = [shown(1, 0, "/sbin/launchd"), shown(30, 1, `sh -c 'TMPDIR=${RUN}/tmp node'`), shown(41, 30, `node ${RUN}`), shown(42, 41, "/bin/ps"), shown(50, 1, `node ${RUN}/app`, { state: "Z" }), shown(51, 30, "node")];
    expect(of(processes)).toEqual([]);
  });

  it("are also those an earlier reading showed, whose parent has ended since, by the id and the start, with what descends from them (H2)", () => {
    const known = new Set([`52 ${START}`, `53 ${START}`]);
    expect(of(machine(shown(52, 1), shown(54, 52), shown(53, 1, "/bin/sleep 300", { start: "Wed Dec 30 02:25:23 2026" })), { known })).toEqual([52, 54]);
  });
});

describe("a reading of the machine", () => {
  it("gives this process with its parent and its start, and a process with the environment that names a folder of other than ASCII letters", async () => {
    const out = folder("부엉이 ");
    const child = spawn(process.execPath, ["-e", "setTimeout(() => {}, 120000)"], { env: { ELECTRON_RUN_AS_NODE: "1", NAMES: join(out, "app") }, stdio: "ignore" });
    cleanups.push(() => void child.kill("SIGKILL"));
    // The process holds its own environment once it runs its own program.
    const read = await until(async () => {
      const got = await readProcesses(30_000);
      return "processes" in got && got.processes.some(({ pid, text }) => pid === child.pid && text.includes(`NAMES=${join(out, "app")}`)) ? got.processes : undefined;
    }, "the child with its environment in a reading");
    expect(read.find(({ pid }) => pid === process.pid)).toMatchObject({ parent: process.ppid, start: expect.stringMatching(/^[A-Z][a-z]{2} [A-Z][a-z]{2} [ \d]\d [\d:]{8} \d{4}$/u) });
    expect(runProcesses(read, { folder: out }).map(({ pid }) => pid)).toEqual([child.pid]);
  });

  it("says why it was not made where the program cannot start, a start is refused by a throw, it exits with a code, prints no process or outlasts its limit, and is made again where another signal ended it (S19)", async () => {
    const dir = folder();
    const program = (name: string, body: string): string => {
      standIn(join(dir, name), body);
      return join(dir, name);
    };
    expect(await readProcesses(30_000, join(dir, "none"))).toEqual({ unread: expect.stringContaining("did not start") });
    // Node throws for a path with a NUL, as it does for a start a sandbox refuses.
    expect(await readProcesses(30_000, "/bin/p\0s")).toEqual({ unread: expect.stringContaining("did not start") });
    expect(await readProcesses(30_000, program("fails", "exit 3"))).toEqual({ unread: `${join(dir, "fails")} exited with code 3` });
    expect(await readProcesses(30_000, program("empty", "echo nothing"))).toEqual({ unread: `${join(dir, "empty")} printed no line that reads as a process` });
    expect(await readProcesses(200, program("hangs", "exec sleep 60"))).toEqual({ unread: `${join(dir, "hangs")} was ended before it had printed them all` });
    const line = `  7     1 Ss   ${START} /bin/sleep 300`;
    const once = program("once", `if mkdir '${join(dir, "first")}' 2> /dev/null; then kill -INT $$; fi\necho '${line}'`);
    expect(await readProcesses(30_000, once)).toEqual({ processes: [shown(7, 1, "/bin/sleep 300", { state: "Ss" })] });
    expect(await readProcesses(30_000, program("always", "kill -INT $$"))).toEqual({ unread: `the signal SIGINT ended ${join(dir, "always")}` });
  });
});

/** The app, its daemon and the program the daemon started, of the run whose folder is `run`, with the variables of `more`. It gives the folder their ids stand in. */
async function leftOf(run: string, more: NodeJS.ProcessEnv = {}): Promise<string> {
  const out = folder();
  cleanups.push(() => endPrograms(out));
  spawn("/bin/sh", ["-c", leftPrograms(out)], { env: { PATH: process.env.PATH, LEFT: out, OWLERY_TEST_APP: join(run, "app"), ...more }, stdio: "ignore" });
  await allRun(out);
  return out;
}

/** A reading of the machine that holds this process, what it descends from and the programs of `outs` alone, and a signal that reaches those programs alone, each signal sent noted with the program's name. */
function machineOf(...outs: string[]): { read: (limitMs: number) => Promise<Reading>; signal: (pid: number, name: NodeJS.Signals) => void; sent: string[] } {
  const named = (): Map<number, string> => new Map(outs.flatMap((out) => Object.entries(idsIn(out)).map(([name, pid]) => [pid, name] as const)));
  const sent: string[] = [];
  return {
    read: async (limitMs) => {
      const got = await readProcesses(limitMs);
      const own = named();
      return "unread" in got ? got : { processes: got.processes.filter(({ pid }) => own.has(pid) || pid === process.pid || pid === process.ppid) };
    },
    signal: (pid, name) => {
      const program = named().get(pid);
      if (program === undefined) throw new Error(`The ending signals process ${pid}, which the case did not start.`);
      sent.push(`${name} ${program}`);
      process.kill(pid, name);
    },
    sent,
  };
}

describe("the end of what a run left", () => {
  it("ends the app, its daemon and the program of the system's that the daemon started, though that one's parent ends first, and a daemon the app starts anew at its end, and leaves another run's at work (S10, S14, S16)", async () => {
    const run = folder();
    const [mine, other] = [await leftOf(run, { RESTARTS: "1" }), await leftOf(folder())];
    const { read, signal, sent } = machineOf(mine, other);
    // The reading follows the new daemon's start, so it is one the ending finds and none that came after it.
    let readings = 0;
    const readLater = async (limitMs: number): Promise<Reading> => {
      if (++readings === 2) await until(() => (existsSync(join(mine, "again.pid")) ? true : undefined), "the daemon the app started anew");
      return read(limitMs);
    };
    const said: string[] = [];
    await endRunProcesses({ folder: run, say: (line) => said.push(line), read: readLater, signal, killAfterMs: 60_000, withinMs: 60_000 });
    expect([said, stillIn(mine), stillIn(other), existsSync(join(mine, "again.asked"))]).toEqual([[], [], ["app", "daemon", "system"], true]);
    expect(sent.sort()).toEqual(["SIGTERM again", "SIGTERM app", "SIGTERM daemon", "SIGTERM system"]);
  });

  it("kills one that goes on after its `SIGTERM`, once the time for that has passed, and no other (S17)", async () => {
    const run = folder();
    const out = await leftOf(run, { ENDS_AFTER_MS: "never" });
    const { read, signal, sent } = machineOf(out);
    const said: string[] = [];
    // The daemon alone runs on after its first signal before a reading can bring the second.
    let readings = 0;
    const readLater = async (limitMs: number): Promise<Reading> => {
      if (++readings === 2) await until(() => (existsSync(join(out, "daemon.asked")) && stillIn(out).join() === "daemon" ? true : undefined), "the daemon alone, past its SIGTERM");
      return read(limitMs);
    };
    await endRunProcesses({ folder: run, say: (line) => said.push(line), read: readLater, signal, killAfterMs: 500, withinMs: 60_000 });
    expect([said, stillIn(out), sent.sort()]).toEqual([[], [], ["SIGKILL daemon", "SIGTERM app", "SIGTERM daemon", "SIGTERM system"]]);
    expect([KILL_AFTER_MS, WITHIN_MS]).toEqual([2_000, 10_000]);
  });

  it("gives up at its bound, and names each process that still runs and the folder in one line, also where the system refuses a signal (S17)", async () => {
    const said: string[] = [];
    const sent: string[] = [];
    const left = [shown(50, 1, `node ${RUN}/app`), shown(52, 50)];
    const signal = (pid: number, name: NodeJS.Signals): void => {
      sent.push(`${name} ${pid}`);
      if (pid === 50) throw Object.assign(new Error("kill EPERM"), { code: "EPERM" });
    };
    await endRunProcesses({ folder: RUN, say: (line) => said.push(line), read: async () => ({ processes: left }), signal, killAfterMs: 200, withinMs: 1_000 });
    expect([said, sent]).toEqual([[`The launcher's run in ${RUN} left what did not end within 1 s: process 50, process 52.`], ["SIGTERM 50", "SIGTERM 52", "SIGKILL 50", "SIGKILL 52"]]);
  });

  it("signals none and says so with the folder in one line where the processes were not read, and reads again where a later reading failed (S19)", async () => {
    const said: string[] = [];
    const sent: string[] = [];
    const ending = (readings: Reading[]): Promise<void> => endRunProcesses({ folder: RUN, say: (line) => said.push(line), read: async () => readings.shift() ?? { processes: [] }, signal: (pid, name) => sent.push(`${name} ${pid}`), withinMs: 60_000 });
    const left = [{ unread: "/bin/ps exited with code 1" }, { processes: [shown(50, 1, `node ${RUN}/app`)] }];
    await ending(left);
    expect([said.splice(0), sent, left.length]).toEqual([[`The launcher could not read which processes its run in ${RUN} left, and ended none of them: /bin/ps exited with code 1.`], [], 1]);
    await ending([{ processes: [shown(50, 1, `node ${RUN}/app`)] }, { unread: "/bin/ps exited with code 1" }, { processes: [shown(50, 1, `node ${RUN}/app`), shown(51, 1, `node ${RUN}/daemon`)] }]);
    expect([said, sent]).toEqual([[], ["SIGTERM 50", "SIGTERM 51"]]);
  });
});
