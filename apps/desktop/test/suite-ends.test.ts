// layer: process
// The end of what a run of the suite left (`scripts/suite-ends.mjs`): which
// processes of a reading are a run's, which are those of a run whose launcher
// was killed, what a reading of the machine gives, and how they end. Each case
// that ends processes hands the ending a reading that holds the processes the
// case started and no other, and a signal that throws for any other, so a
// break of the module ends nothing else on the machine.
// What a launcher does at a signal, and beside what a killed one left, stands
// in `test/suite-ended-runs.test.ts`.
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { endKilledRuns, endRunProcesses, KILL_AFTER_MS, killedRunsProcesses, readProcesses, readWithArguments, runProcesses, WITHIN_MS } from "../scripts/suite-ends.mjs";
import { allRun, endPrograms, idsIn, leftPrograms, stillIn } from "./left-programs";
import { standIn } from "./stand-ins";
import { until } from "./waits";

type Reading = Awaited<ReturnType<typeof readProcesses>>;
type Shown = Extract<Reading, { processes: unknown }>["processes"][number];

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

/** A process of a reading that tells the command line `args` from the environment `env`. */
const given = (pid: number, parent: number, args: string, env = "", more: { state?: string; start?: string } = {}): Shown => ({ ...shown(pid, parent, env === "" ? args : `${args} ${env}`, more), args });

describe("the processes of a run", () => {
  /** The launcher, 41, under a shell and the terminal's program, with `others` beside them. */
  const machine = (...others: Shown[]): Shown[] => [given(1, 0, "/sbin/launchd"), given(30, 1, "terminal"), given(40, 30, "-zsh"), given(41, 40, "node scripts/test-in-electron.mjs test/pty.test.ts"), ...others];
  const of = (processes: Shown[], more: { known?: Set<string> } = {}): number[] => runProcesses(processes, { folder: RUN, self: 41, ...more }).map(({ pid }) => pid);

  it("are each one whose environment holds the folder, each of process 1's whose arguments hold it and whose environment is not shown, with or without `/private`, and each that descends from one, and no other run's or person's (H2, S14)", () => {
    const mine = [given(50, 1, "Electron .", `PWD=/ OWLERY_TEST_APP=${RUN}/app PATH=/bin`), given(51, 1, "/bin/sh /tmp/owlery-suite-41-abcdef/tmp/stand-in"), given(52, 50, "/bin/sleep 300"), given(53, 52, "-zsh")];
    // A program a case started with an environment of its own, from the folder, whose caller runs.
    mine.push(given(54, 40, "node daemon.cjs", `PWD=${RUN}/tmp TMPDIR=/tmp/owlery-suite-41-abcdef/tmp`));
    const others = [given(60, 1, "Electron .", "OWLERY_TEST_APP=/private/tmp/owlery-suite-61-abcdef/app"), given(61, 40, "node scripts/test-in-electron.mjs"), given(62, 60, "/bin/sleep 300"), given(63, 40, "vim notes.md")];
    expect(of(machine(...others, ...mine)).sort()).toEqual([50, 51, 52, 53, 54]);
  });

  it("are no program a person or an agent started that names the folder in its arguments or stood in it, and none that such a one started (H2, S14)", () => {
    const others = [
      // An editor opened on a file of the folder, from outside and from inside it, and an agent's session that stood there.
      given(70, 1, `/Applications/Editor.app/Contents/MacOS/Editor ${RUN}/tmp/log`, "HOME=/ PATH=/bin"),
      given(71, 1, `/Applications/Editor.app/Contents/MacOS/Editor ${RUN}/tmp/log`, `HOME=/ PWD=${RUN}/tmp OLDPWD=${RUN} PATH=/bin`),
      given(72, 40, `claude -p read ${RUN}/tmp/log`, `OLDPWD=${RUN}/tmp HOME=/ PWD=${RUN}`),
      // Programs of the system's, whose environment is not shown, under the shell that started them.
      given(73, 40, `/usr/bin/vim ${RUN}/tmp/log`),
      given(74, 40, `tail -f ${RUN}/tmp/log`),
      // What the editor started, and one whose command line was not read.
      given(75, 70, "Editor Helper"),
      { ...given(76, 1, "node", `OWLERY_TEST_APP=${RUN}/app`), args: undefined },
    ];
    expect(of(machine(...others))).toEqual([]);
  });

  it("are never the launcher or one it descends from, whatever they name, and none that has exited (H2)", () => {
    const processes = [given(1, 0, "/sbin/launchd"), given(30, 1, "node gate.mjs", `TMPDIR=${RUN}/tmp`), given(41, 30, "node", `TMPDIR=${RUN}/tmp`), given(42, 41, "/bin/ps"), given(50, 1, `node ${RUN}/app`, "", { state: "Z" }), given(51, 30, "node")];
    expect(of(processes)).toEqual([]);
  });

  it("are also those an earlier reading showed, whose parent has ended since, by the id and the start, with what descends from them (H2)", () => {
    const known = new Set([`52 ${START}`, `53 ${START}`]);
    expect(of(machine(shown(52, 1), shown(54, 52), shown(53, 1, "/bin/sleep 300", { start: "Wed Dec 30 02:25:23 2026" })), { known })).toEqual([52, 54]);
  });
});

/** The id of a process that ran and has ended, which no process holds. */
function endedId(): number {
  const { pid } = spawnSync("/bin/sh", ["-c", "exit 0"]);
  expect(() => process.kill(pid, 0)).toThrow("ESRCH");
  return pid;
}

/** Makes the folder of a run whose launcher had the id `launcher`, whose file `command` holds `says`, or stands nowhere where that is null, in the folder `parent`. */
function runFolder(launcher: number, { says = "2\n" as string | null, parent = folder() } = {}): string {
  const made = join(parent, `owlery-suite-${String(launcher)}-abcdef`);
  mkdirSync(join(made, "tmp"), { recursive: true });
  if (says !== null) writeFileSync(join(made, "command"), says);
  return made;
}

/** The start of a process as a reading prints it, `ms` after now. */
function startIn(ms: number): string {
  const [day = "", month = "", date = "", year = "", time = ""] = new Date(Date.now() + ms).toString().split(" ");
  return `${day} ${month} ${String(Number(date)).padStart(2)} ${time} ${year}`;
}

describe("the processes of the runs whose launchers were killed", () => {
  /** The launcher that reads, 41, under a shell and the terminal's program, with `others` beside them. */
  const machine = (...others: Shown[]): Shown[] => [given(1, 0, "/sbin/launchd"), given(30, 1, "terminal"), given(40, 30, "-zsh"), given(41, 40, "node scripts/test-in-electron.mjs test/pty.test.ts"), ...others];
  const of = (processes: Shown[], known?: Map<string, { folder: string }>): [number, string][] => killedRunsProcesses(processes, { self: 41, known }).map(({ each, folder: run }) => [each.pid, run]);
  /** The vitest of the run in `run`. */
  const vitest = (run: string, pid = 50): Shown => given(pid, 1, "Electron vitest.mjs run", `PATH=/bin OWLERY_TEST_APP=${run}/app TMPDIR=${run}/tmp`);

  it("are each whose app folder stands in such a run's folder, each of process 1's whose arguments name a path inside it, and each that descends from one, in whatever folder the run's stands (S23, S25, H3)", () => {
    // A path that holds spaces, one of them before a `/`, as a folder a session was handed can.
    const [one, two] = [runFolder(endedId(), { parent: join(folder("owlery ends "), "of ") }), runFolder(endedId())];
    const processes = [vitest(one), given(51, 50, "Electron worker"), given(52, 51, "-zsh"), given(53, 1, `/bin/sh ${one}/tmp/stand-in`), given(54, 1, `node ${two}/tmp/daemon.cjs`, `HOME=/ TMPDIR=${two}/tmp`)];
    expect(of(machine(...processes))).toEqual([[50, one], [51, one], [52, one], [53, one], [54, two]]);
  });

  it("are none of a run whose launcher lives, whatever it does and whatever its folder says, or whose launcher cannot be told to be dead (S24, H3)", () => {
    const launcher = endedId();
    const [early, late] = [{ start: startIn(-60_000) }, { start: startIn(60_000) }];
    const name = "node scripts/test-in-electron.mjs test/pty.test.ts";
    // What the file `command` holds from the folder's making to its end, with a file that is not there and one that is half written.
    for (const says of ["none\n", "", "50\n", "5", null]) {
      const run = runFolder(launcher, { says });
      const holders = [
        given(launcher, 40, name, "", early),
        // One that is suspended, one that a clock set back shows as started after its folder was made, and one whose command line the system does not show.
        given(launcher, 40, name, "", { ...early, state: "T" }),
        given(launcher, 40, name, "", late),
        given(launcher, 40, "(node)", "", early),
      ];
      expect([says, ...holders.map((holder) => of(machine(holder, vitest(run))))]).toEqual([says, [], [], [], []]);
      // The reading shows no launcher, and the system holds its id: this process's.
      expect(of(machine(vitest(runFolder(process.pid, { says }))))).toEqual([]);
    }
  });

  it("are those of a run whose launcher's id another program has since, or whose launcher is ending or was not read by its parent (H3)", () => {
    const launcher = endedId();
    const run = runFolder(launcher);
    const holders = [given(launcher, 40, "vim notes.md", "", { start: startIn(60_000) }), given(launcher, 40, "<defunct>", "", { state: "Z", start: startIn(-60_000) }), given(launcher, 40, "node scripts/test-in-electron.mjs", "", { state: "SE", start: startIn(-60_000) })];
    expect(holders.map((holder) => of(machine(holder, vitest(run))))).toEqual(holders.map(() => [[50, run]]));
  });

  it("are none of a run that ended by itself, whose folder is gone, was being removed or could not be removed, and none where a link or another person's folder has the name (S24, H3)", () => {
    const launcher = endedId();
    const gone = join(folder(), `owlery-suite-${String(launcher)}-abcdef`);
    const linked = join(folder(), `owlery-suite-${String(launcher)}-abcdef`);
    symlinkSync(runFolder(launcher), linked);
    const kept = runFolder(launcher, { says: "none\n" });
    const removing = join(folder(), `owlery-suite-${String(launcher)}-removing-${String(launcher)}-abcdef`);
    mkdirSync(removing);
    expect([gone, linked, kept, removing].map((run) => of(machine(vitest(run))))).toEqual([[], [], [], []]);
    const user = process.getuid?.() ?? 0;
    const real = process.getuid;
    cleanups.push(() => void (process.getuid = real));
    process.getuid = () => user + 1;
    expect(of(machine(vitest(runFolder(launcher))))).toEqual([]);
  });

  it("are no command that names the folder and has its own caller, none that quotes the run's variable, and no program of process 1's whose environment does not name the folder too (S24)", () => {
    const run = runFolder(endedId());
    const processes = [
      given(60, 40, `tail -f ${run}/tmp/log`),
      given(61, 40, `/bin/zsh -c ps -axwwE | grep OWLERY_TEST_APP=${run}/app `),
      given(62, 40, `rg OWLERY_TEST_APP=${run}/app`, "HOME=/ PATH=/bin"),
      given(69, 40, `node ${run}/tmp/look.cjs`, `HOME=/ TMPDIR=${run}/tmp`),
      // An editor a person opened a file of the folder in, a program started from the folder, such an editor started from there, and one whose command line was not read.
      given(63, 1, `/Applications/Editor.app/Contents/MacOS/Editor ${run}/tmp/log`, "HOME=/ PATH=/bin"),
      given(64, 1, "tmux", `HOME=/ PWD=${run}/tmp`),
      given(68, 1, `/Applications/Editor.app/Contents/MacOS/Editor ${run}/tmp/log`, `OLDPWD=${run}/app HOME=/ PWD=${run}/tmp`),
      { ...vitest(run, 65), args: undefined },
      // The folder itself, and one whose name goes on.
      given(66, 1, `/bin/ls ${run}`),
      given(67, 1, `/bin/ls ${run}x/tmp`),
    ];
    expect(of(machine(...processes))).toEqual([]);
  });

  it("are never the launcher that reads or one it descends from, and are also those an earlier reading showed, by the id and the start, until their parent has read their end (S24, H3)", () => {
    const run = runFolder(endedId());
    expect(of([given(1, 0, "/sbin/launchd"), given(40, 1, "Electron", `OWLERY_TEST_APP=${run}/app`), given(41, 40, "node", `OWLERY_TEST_APP=${run}/app`), given(42, 41, "/bin/ps"), given(43, 40, "node")])).toEqual([]);
    const known = new Map([[`52 ${START}`, { folder: run }], [`53 ${START}`, { folder: run }], [`55 ${START}`, { folder: run }]]);
    expect(of(machine(given(52, 1, "/bin/sleep 300"), given(54, 52, "cat"), given(53, 1, "/bin/sleep 300", "", { start: startIn(0) }), given(55, 1, "<defunct>", "", { state: "Z" })), known)).toEqual([[52, run], [54, run], [55, run]]);
  });
});

describe("a reading of the machine", () => {
  it("gives this process with its parent and its start, and a process with the environment that names a folder of other than ASCII letters", async () => {
    const out = folder("부엉이 ");
    const child = spawn(process.execPath, ["-e", "setTimeout(() => {}, 120000)"], { env: { ELECTRON_RUN_AS_NODE: "1", NAMES: join(out, "app") }, stdio: "ignore" });
    cleanups.push(() => void child.kill("SIGKILL"));
    // The process holds its own environment once it runs its own program.
    const read = await until(async () => {
      const got = await readWithArguments(30_000);
      return "processes" in got && runProcesses(got.processes, { folder: out }).length > 0 ? got.processes : undefined;
    }, "the child with its environment in a reading");
    expect(read.find(({ pid }) => pid === process.pid)).toMatchObject({ parent: process.ppid, start: expect.stringMatching(/^[A-Z][a-z]{2} [A-Z][a-z]{2} [ \d]\d [\d:]{8} \d{4}$/u) });
    expect(runProcesses(read, { folder: out }).map(({ pid }) => pid)).toEqual([child.pid]);
  });

  it("tells the command line of a process from its environment where it is asked to, and says why where either was not read (S24)", async () => {
    const quoted = "OWLERY_TEST_APP=/quoted/app";
    const child = spawn(process.execPath, ["-e", "setTimeout(() => {}, 120000)", quoted], { env: { ELECTRON_RUN_AS_NODE: "1", NAMES: "it" }, stdio: "ignore" });
    cleanups.push(() => void child.kill("SIGKILL"));
    const read = await until(async () => {
      const got = await readWithArguments(30_000);
      const found = "processes" in got ? got.processes.find(({ pid }) => pid === child.pid) : undefined;
      return found?.text.includes("NAMES=it") === true && found.args?.includes(quoted) === true ? found : undefined;
    }, "the child with its environment and its command line in a reading");
    expect([read.text.startsWith(read.args ?? "none"), read.args?.endsWith(` ${quoted}`), read.text.slice(read.args?.length)]).toEqual([true, true, expect.stringMatching(/^ .*\bNAMES=it\b/u)]);
    const dir = folder();
    // Each reading alone fails: the one with the environment, whose options hold `E`, and the other.
    for (const [name, fails] of [["with", "*E*"], ["without", "-axww"]] as const) {
      standIn(join(dir, name), `case $1 in ${fails}) exit 3 ;; esac\necho '  7     1 Ss   ${START} /bin/sleep 300'`);
      expect(await readWithArguments(30_000, join(dir, name))).toEqual({ unread: `${join(dir, name)} exited with code 3` });
    }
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
function machineOf(...outs: string[]) {
  return machineRead(readWithArguments, outs);
}

/** The same with the reading `readsAll` makes of the machine. */
function machineRead(readsAll: (limitMs: number) => Promise<Reading>, outs: string[]): { read: (limitMs: number) => Promise<Reading>; signal: (pid: number, name: NodeJS.Signals) => void; sent: string[] } {
  const named = (): Map<number, string> => new Map(outs.flatMap((out) => Object.entries(idsIn(out)).map(([name, pid]) => [pid, name] as const)));
  const sent: string[] = [];
  return {
    read: async (limitMs) => {
      const got = await readsAll(limitMs);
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
    const left = [given(50, 1, `node ${RUN}/app`), given(52, 50, "/bin/sleep 300")];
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
    const left = [{ unread: "/bin/ps exited with code 1" }, { processes: [given(50, 1, `node ${RUN}/app`)] }];
    await ending(left);
    expect([said.splice(0), sent, left.length]).toEqual([[`The launcher could not read which processes its run in ${RUN} left, and ended none of them: /bin/ps exited with code 1.`], [], 1]);
    await ending([{ processes: [given(50, 1, `node ${RUN}/app`)] }, { unread: "/bin/ps exited with code 1" }, { processes: [given(50, 1, `node ${RUN}/app`), given(51, 1, `node ${RUN}/daemon`)] }]);
    expect([said, sent]).toEqual([[], ["SIGTERM 50", "SIGTERM 51"]]);
  });
});

describe("the end of what a killed launcher's run left", () => {
  it("ends its programs, says so in one line with its folder, and leaves those of a run whose launcher lives at work (S23, S24)", async () => {
    const [killed, lives] = [runFolder(endedId()), runFolder(process.pid)];
    // The programs name a folder that is no run's, and the case's reading shows the killed run's in its place, so no launcher of another run ends them first.
    const named = folder();
    const [mine, other] = [await leftOf(named), await leftOf(lives)];
    const { read, signal, sent } = machineRead(async (limitMs) => {
      const got = await readWithArguments(limitMs);
      return "unread" in got ? got : { processes: got.processes.map((each) => ({ ...each, text: each.text.replaceAll(`${named}/app`, `${killed}/app`) })) };
    }, [mine, other]);
    const said: string[] = [];
    expect(await endKilledRuns({ say: (line) => said.push(line), read, signal, killAfterMs: 60_000, withinMs: 60_000 })).toEqual([]);
    expect([said, stillIn(mine), stillIn(other), sent.sort()]).toEqual([[`The launcher ended what the run in ${killed} left, whose launcher was killed.`], [], ["app", "daemon", "system"], ["SIGTERM app", "SIGTERM daemon", "SIGTERM system"]]);
  });

  /** An ending over the readings of `next`, with the ids it signalled. */
  const ending = async (next: () => Reading, withinMs = 60_000): Promise<{ kept: string[] | null; said: string[]; sent: string[] }> => {
    const said: string[] = [];
    const sent: string[] = [];
    const kept = await endKilledRuns({ say: (line) => said.push(line), read: async () => next(), signal: (pid, name) => sent.push(`${name} ${pid}`), killAfterMs: 200, withinMs });
    return { kept, said, sent };
  };

  it("names each run whose process still runs once its bound has passed, gives that run's folder, and says that another run's ended whose last process is still to be read by its parent (S26)", async () => {
    const [stays, ends] = [runFolder(endedId()), runFolder(endedId())];
    const left = given(50, 1, "node", `OWLERY_TEST_APP=${stays}/app`);
    const readings: Reading[] = [{ processes: [left, given(51, 1, "node", `OWLERY_TEST_APP=${ends}/app`)] }];
    const { kept, said, sent } = await ending(() => readings.shift() ?? { processes: [left, given(51, 1, "<defunct>", "", { state: "Z" })] }, 1_000);
    expect(kept).toEqual([stays]);
    expect(said).toEqual([`The run in ${stays}, whose launcher was killed, left what did not end within 1 s: process 50.`, `The launcher ended what the run in ${ends} left, whose launcher was killed.`]);
    expect(sent).toEqual(["SIGTERM 50", "SIGTERM 51", "SIGKILL 50", "SIGKILL 51"]);
  });

  it("is over once the parent of each has read its end, so the folder's removal finds its vitest's id free (S23)", async () => {
    const run = runFolder(endedId());
    const readings: Reading[] = [{ processes: [given(50, 1, "node", `OWLERY_TEST_APP=${run}/app`)] }, { processes: [given(50, 1, "<defunct>", "", { state: "Z" })] }, { processes: [] }];
    expect([await ending(() => readings.shift() ?? { processes: [] }), readings]).toEqual([{ kept: [], said: [`The launcher ended what the run in ${run} left, whose launcher was killed.`], sent: ["SIGTERM 50"] }, []]);
  });

  it("signals none and says so in one line where the processes were not read, and says nothing where no launcher was killed (S26)", async () => {
    expect(await ending(() => ({ unread: "/bin/ps exited with code 1" }))).toEqual({ kept: null, said: ["The launcher could not read whether a run whose launcher was killed left processes, and ended none: /bin/ps exited with code 1."], sent: [] });
    expect(await ending(() => ({ processes: [given(50, 1, "node", `OWLERY_TEST_APP=${runFolder(process.pid)}/app`)] }))).toEqual({ kept: [], said: [], sent: [] });
  });
});
