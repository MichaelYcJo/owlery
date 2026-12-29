// layer: process
// What a run of the launcher `scripts/test-in-electron.mjs` leaves once a
// signal ended it (issue #2109): each case starts the launcher in a process of
// its own, with a stand-in for vitest that starts an app, which starts a
// daemon, which starts a program of the system's (`left-programs.ts`), and
// goes on until a signal ends it, as vitest's own process does while a case
// holds an app open. The launcher reads the machine's own processes and ends
// those of its run. Which of a reading's processes are a run's and how they
// end stands in `test/suite-ends.test.ts`, the end of a run that waits for its
// slots in `test/suite-turn.test.ts`, and a run that ended by itself, whose
// left child goes on, in `test/suite-folder-runs.test.ts`.
import { type ChildProcess, spawn } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { filesByLayer } from "../scripts/layers.mjs";
import { electronAt } from "./electron-stand-in";
import { allRun, endPrograms, idsIn, LEFT, leftPrograms, stillIn } from "./left-programs";
import { ownPath } from "./own-repository";
import { APP_DIR, cleanups, CORES, freePorts, lineOn, until, waitsForSlots } from "./suite-ports";

const LAUNCHER = realpathSync(ownPath("apps/desktop/scripts/test-in-electron.mjs", __filename));

afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

function folder(): string {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "owlery-suite-ended-runs-")));
  cleanups.push(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

/** What vitest does at a signal it catches: it exits with 128 and the signal's number, and leaves the programs it started. */
const CATCHES = "trap 'exit 143' TERM; trap 'exit 130' INT";

interface Launched {
  child: ChildProcess;
  /** The folder the launcher made its run's folder in. */
  temporary: string;
  /** The folder the programs of the run write their ids into, vitest's among them. */
  out: string;
  said: () => string;
  /** How the launcher ended, once what it said has been read too. */
  exit: Promise<{ code: number | null; signal: NodeJS.Signals | null }>;
}

/**
 * Starts the launcher on `words`, with the mark of a held turn, so it takes no
 * slot, and a stand-in for vitest that runs the shell lines `traps`, writes
 * its id, starts the programs of `left-programs.ts` and goes on. `hook` is the
 * text of a module loaded into the launcher first, and `more` adds to its
 * environment. Whatever still runs at the case's end is killed.
 */
function launch({ traps = CATCHES, hook, more = {}, words = ["none"] }: { traps?: string; hook?: string; more?: NodeJS.ProcessEnv; words?: string[] } = {}): Launched {
  const out = folder();
  const temporary = folder();
  const dist = electronAt(folder(), [traps, 'echo $$ > "$LEFT/vitest.pid"', leftPrograms(out), 'while [ -d "$LEFT" ] && [ ! -e "$LEFT/go" ]; do sleep 0.05; done'].join("\n"));
  const plain = Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith("OWLERY_") || name === "OWLERY_TEST_STAND_IN"));
  const hooked = join(folder(), "hook.cjs");
  writeFileSync(hooked, [hook ?? "", 'require("node:module").syncBuiltinESMExports();'].join("\n"));
  const child = spawn(process.execPath, ["--require", hooked, LAUNCHER, ...words], { cwd: APP_DIR, env: { ...plain, ELECTRON_RUN_AS_NODE: "1", ELECTRON_OVERRIDE_DIST_PATH: dist, OWLERY_TEST_TURN: "held", TMPDIR: temporary, LEFT: out, ...more }, stdio: ["ignore", "ignore", "pipe"] });
  let said = "";
  child.stderr?.setEncoding("utf8").on("data", (chunk: string) => (said += chunk));
  const exit = new Promise<{ code: number | null; signal: NodeJS.Signals | null }>((resolve) => child.on("close", (code, signal) => resolve({ code, signal })));
  cleanups.push(async () => {
    if (child.exitCode === null && child.signalCode === null) child.kill("SIGKILL");
    // Vitest's stand-in holds the launcher's error output open after the launcher's end.
    endPrograms(out);
    writeFileSync(join(out, "go"), "");
    await exit;
  });
  return { child, temporary, out, said: () => said, exit };
}

/** The id of vitest's stand-in among those of a run, which it writes before it starts the app. An id that is missing fails the case, since a signal to 0 would reach the case's whole process group. */
function vitestOf(ids: Record<string, number>): number {
  const { vitest } = ids;
  if (vitest === undefined) throw new Error("vitest's stand-in wrote no id");
  return vitest;
}

describe("a run of the suite that a signal ended", () => {
  for (const [signal, code] of [["SIGTERM", 143], ["SIGHUP", 1], ["SIGINT", 130]] as const)
    it(`leaves no process of its own at ${signal}, a program of the system's that its daemon started among them, exits as vitest did and removes its folder, while a run beside it goes on (S10, S11, S12, S14)`, async () => {
      const [ended, beside] = [launch(), launch()];
      const vitest = vitestOf(await allRun(ended.out));
      await allRun(beside.out);
      // An interrupt from the terminal reaches the launcher and vitest at once, and any other signal the launcher alone.
      if (signal === "SIGINT") process.kill(vitest, signal);
      ended.child.kill(signal);
      expect(await ended.exit).toEqual({ code, signal: null });
      expect([stillIn(ended.out), readdirSync(ended.temporary), ended.said()]).toEqual([[], [], ""]);
      expect([stillIn(beside.out), readdirSync(beside.temporary).length, beside.child.exitCode]).toEqual([[...LEFT, "vitest"], 1, null]);
    });

  it("is ended so where vitest was ended by a signal and the launcher got none, whether vitest caught it or not (S13)", async () => {
    for (const [signal, code] of [["SIGKILL", 1], ["SIGTERM", 143]] as const) {
      const run = launch();
      const vitest = vitestOf(await allRun(run.out));
      process.kill(vitest, signal);
      expect([signal, await run.exit, stillIn(run.out)]).toEqual([signal, { code, signal: null }, []]);
    }
  });

  it("frees its slots once none of its processes is left (S15)", async () => {
    const port = await freePorts(CORES);
    const turn = { OWLERY_TEST_TURN: undefined, OWLERY_TEST_TURN_PORT: String(port) };
    const [file = ""] = filesByLayer(APP_DIR).process;
    // The daemon ends a second after its signal, so slots that freed before it would be taken while it runs.
    const first = launch({ words: [file], more: { ...turn, OWLERY_TEST_ALONE: "1", ENDS_AFTER_MS: "1000" } });
    const { daemon = 0 } = await allRun(first.out);
    // The second run's vitest notes at its start whether the daemon still runs.
    const second = launch({ words: [file], more: turn, traps: `${CATCHES}; kill -0 ${String(daemon)} 2> /dev/null && : > "$LEFT/beside"` });
    await until(() => (second.said() !== "" ? true : undefined));
    expect(second.said().trim()).toMatch(waitsForSlots(file, 1, file, CORES));
    first.child.kill("SIGTERM");
    await allRun(second.out);
    expect([existsSync(join(second.out, "beside")), stillIn(first.out)]).toEqual([false, []]);
    writeFileSync(join(second.out, "go"), "");
    expect(await second.exit).toEqual({ code: 0, signal: null });
  });

  it("ends what started where the signal comes while vitest is being started (S18)", async () => {
    // The signal is sent directly before vitest's start, and vitest's id is noted, since this vitest may end before its own first line.
    const hook = [
      'const children = require("node:child_process");',
      "const { spawn } = children;",
      "children.spawn = (...given) => {",
      '  process.kill(process.pid, "SIGTERM");',
      "  const child = spawn(...given);",
      '  require("node:fs").writeFileSync(process.env.LEFT + "/started.pid", String(child.pid));',
      "  return child;",
      "};",
    ].join("\n");
    const run = launch({ hook });
    const { code, signal } = await run.exit;
    expect([[1, 143].includes(code ?? -1), signal, idsIn(run.out).started, stillIn(run.out), readdirSync(run.temporary)]).toEqual([true, null, expect.any(Number), [], []]);
  });

  it("goes on to its end where more signals come while it ends its processes, and ends them though vitest answered the first with a code of its own (S18)", async () => {
    // The launcher's first reading says that it began, and waits for the case.
    const hook = [
      'const fs = require("node:fs");',
      'const children = require("node:child_process");',
      "const { execFile } = children;",
      "children.execFile = (file, ...rest) => {",
      '  if (file !== "/bin/ps" || fs.existsSync(process.env.LEFT + "/reads")) return execFile(file, ...rest);',
      '  fs.writeFileSync(process.env.LEFT + "/reads", "");',
      "  const poll = setInterval(() => {",
      '    if (!fs.existsSync(process.env.LEFT + "/more")) return;',
      "    clearInterval(poll);",
      "    execFile(file, ...rest);",
      "  }, 20);",
      "};",
    ].join("\n");
    const run = launch({ hook, traps: "trap 'exit 7' TERM" });
    await allRun(run.out);
    run.child.kill("SIGTERM");
    await until(() => (existsSync(join(run.out, "reads")) ? true : undefined));
    for (const signal of ["SIGTERM", "SIGINT", "SIGHUP"] as const) run.child.kill(signal);
    writeFileSync(join(run.out, "more"), "");
    expect(await run.exit).toEqual({ code: 7, signal: null });
    expect([stillIn(run.out), readdirSync(run.temporary)]).toEqual([[], []]);
  });

  it("says in one line that its processes were not read where the system refuses `/bin/ps`, ends none and removes its folder (S19)", async () => {
    // The start a sandbox refuses throws.
    const hook = [
      'const children = require("node:child_process");',
      "const { execFile } = children;",
      "children.execFile = (file, ...rest) => {",
      '  if (file !== "/bin/ps") return execFile(file, ...rest);',
      '  require("node:fs").writeFileSync(process.env.LEFT + "/refused", "");',
      '  throw Object.assign(new Error("spawn EPERM"), { code: "EPERM" });',
      "};",
    ].join("\n");
    const run = launch({ hook });
    await allRun(run.out);
    const [made = ""] = readdirSync(run.temporary);
    run.child.kill("SIGHUP");
    expect(await run.exit).toEqual({ code: 1, signal: null });
    expect([existsSync(join(run.out, "refused")), stillIn(run.out), readdirSync(run.temporary)]).toEqual([true, LEFT, []]);
    expect(run.said()).toBe(`The launcher could not read which processes its run in ${join(run.temporary, made)} left, and ended none of them: /bin/ps did not start: spawn EPERM.\n`);
  });

  it("waits, starts and ends its processes where nothing it says can be written, as where its terminal is gone (S11)", async () => {
    const port = await freePorts(CORES);
    const turn = { OWLERY_TEST_TURN: undefined, OWLERY_TEST_TURN_PORT: String(port) };
    const [file = ""] = filesByLayer(APP_DIR).process;
    const holder = launch({ words: [file], more: { ...turn, OWLERY_TEST_ALONE: "1" } });
    await allRun(holder.out);
    const run = launch({ words: [file], more: turn });
    // Closed before the launcher's first line, so every sentence it says meets the closed output.
    run.child.stderr?.destroy();
    // It holds the turn while it waits for its slot, and says so.
    await until(async () => ((await lineOn(port).catch(() => null)) as { pid?: number } | null)?.pid === run.child.pid || undefined);
    holder.child.kill("SIGTERM");
    await allRun(run.out);
    run.child.kill("SIGHUP");
    expect(await run.exit).toEqual({ code: 1, signal: null });
    expect([stillIn(run.out), readdirSync(run.temporary)]).toEqual([[], []]);
  });
});
