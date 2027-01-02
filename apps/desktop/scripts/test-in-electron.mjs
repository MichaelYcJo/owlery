// Runs vitest inside Electron's Node, the Node the daemon ships on, so the
// suite loads node-pty as the daemon does. Its git is the real binary where
// the `git` on PATH is Apple's shim, and it reads no person's configuration.
// It writes and runs once the wrapper each stand-in of the cases links to
// (`test/stand-ins.ts`), and names the app folder of the run's own, which the
// run builds its app into and starts it from (`test/run-app.ts`). All of them
// stand in the run's folder, and the temporary folder vitest is handed is that
// folder's `tmp` where this process was handed the person's shared one
// (`suite-folder.mjs`); a run whose folder cannot be made ends with 1 before
// it takes a slot. A run that asked for slots ends what runs whose launchers
// were killed left on the machine before it starts vitest (`suite-ends.mjs`).
// After that, where the launcher made its folder under `/tmp` and its run does
// not measure, it also removes the folders that ended launchers left there,
// beside the run, and waits for that removal once vitest has ended
// (`suite-folders-left.mjs`). It hears an interrupt, a `SIGTERM` and a
// `SIGHUP` from the making of the run's folder to its own exit, and where one
// of them, or vitest's own end by a signal, ended the run, it ends what the
// run left before the folder goes and the slots free (`suite-ends.mjs`). A run
// takes the machine's slots for the files of
// the layers `process`, `daemon`, `pty` and `app` it runs at once after that
// and before vitest starts (`suite-turn.mjs`), and gives vitest the time it
// waited for them, which the reporter records (`test-times.mjs`). Inside a gate
// it tells the gate that time too (`suite-gate-wait.mjs`). Where such a
// run holds a file of the layer `app` and the Mac's screen is locked then, it
// says so in one line and goes on (`screen-lock.mjs`). It names the
// run to the reporter `test-failures.mjs`, which keeps a run's failures in the
// clone's shared git folder (`kept-failures.mjs`), and a launcher that holds
// the mark of a held turn names none. A run whose `OWLERY_TEST_AT_ONCE` names
// no counts ends with 1 before it takes a slot (`layers.mjs#atOnceProblem`).
// Before anything else it checks the installed Electron
// (`installed-electron.mjs`) and, where the binary is missing, names it and
// ends with 1; the install downloads the binary, and this script downloads
// none.
// A run whose words name no test file runs nothing and exits 1, unless its
// words hold `--all`, which the scripts that run whole layers pass, so an
// empty list of files is no run of every file (`launcher-words.mjs`, issue
// #932; `test/launcher-list.test.ts`). The installed Electron is checked
// before that refusal: a missing binary is a broken install, which fails every
// run whatever its words, and the check reads two files and loads no package.
import { accessSync, constants, existsSync, mkdirSync, realpathSync, symlinkSync, writeFileSync } from "node:fs";
import { execFileSync, spawn } from "node:child_process";
import { createRequire } from "node:module";
import { availableParallelism, constants as system } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { electronProblem } from "./installed-electron.mjs";
import { KEPT_RUN, keptRun } from "./kept-failures.mjs";
import { ALL, launcherWords } from "./launcher-words.mjs";
import { atOnceProblem } from "./layers.mjs";
import { LOCKED_SAYS, screenLocked } from "./screen-lock.mjs";
import { endKilledRuns, endRunProcesses } from "./suite-ends.mjs";
import { darwinUserTemp, sharedTemporary, suiteFolder } from "./suite-folder.mjs";
import { removeLeftSuiteFolders } from "./suite-folders-left.mjs";
import { takeGateWaits, tellsGate } from "./suite-gate-wait.mjs";
import { holdsBuiltApp, measuresAlone, SLOT_WAIT, suiteTurn, TURN_HELD } from "./suite-turn.mjs";

/** The global configuration the suite's git reads, in the folder `writeGitHome` makes. */
const GIT_CONFIG = "[user]\n\tname = Owlery Test\n\temail = test@owlery.invalid\n[commit]\n\tgpgsign = false\n[init]\n\tdefaultBranch = main\n[maintenance]\n\tauto = false\n[gc]\n\tauto = 0\n";

/** The first file named `git` that can run, in the folders of `path` in their order. */
function firstGit(/** @type {string} */ path) {
  for (const folder of path.split(":")) {
    const candidate = join(folder, "git");
    try {
      accessSync(candidate, constants.X_OK);
      return candidate;
    } catch {
      // No git that runs stands in this folder.
    }
  }
  return null;
}

/** The git binary `xcrun -f git` names, which Apple's shim at /usr/bin/git runs, or null where it names none. */
function xcrunGit() {
  try {
    return execFileSync("xcrun", ["-f", "git"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return null;
  }
}

/**
 * The environment vitest starts with: `env`, run as Node, with the git
 * configuration `writeGitHome` writes in `home`, no system configuration, the
 * template folder it makes there, the wrapper `writeStandIn` writes there
 * as `OWLERY_TEST_STAND_IN`, the run's app folder `app` there, by the path
 * of `home` with no link in it, as `OWLERY_TEST_APP` (`test/run-app.ts`),
 * which the project `app`'s global setup makes and builds and every app of
 * the run starts from, and the mark of a held turn, `TURN_HELD` of
 * `suite-turn.mjs`, so a launcher a case of the run starts takes no slot.
 * On macOS, where the first git on PATH is /usr/bin/git, since every start of the shim costs about 10 ms more, it
 * makes the folder `git/bin` in `home`, holding one symbolic link, `git`, to
 * the binary `realGit` names outside /usr/bin, and puts that folder first on
 * PATH. The binary's own folder also holds Xcode's `python3` and other tools,
 * so only the link goes first, and every other program is the caller's. Git
 * finds its own programs, such as `git submodule`'s, and its shared files
 * from the folder its binary was started from, so `git` in `home` also holds
 * a link to each of the folders `etc`, `libexec` and `share` that stands
 * beside the binary's folder.
 */
export function suiteEnvironment(/** @type {NodeJS.ProcessEnv} */ env, /** @type {string} */ platform, /** @type {() => string | null} */ realGit, /** @type {string} */ home) {
  const path = env.PATH ?? "";
  const real = platform === "darwin" && firstGit(path) === "/usr/bin/git" ? realGit() : null;
  const ownGit = real ? dirname(real) !== "/usr/bin" : false;
  if (ownGit) {
    const binary = /** @type {string} */ (real);
    mkdirSync(join(home, "git", "bin"), { recursive: true });
    symlinkSync(binary, join(home, "git", "bin", "git"));
    const prefix = dirname(dirname(binary));
    for (const folder of ["etc", "libexec", "share"]) if (existsSync(join(prefix, folder))) symlinkSync(join(prefix, folder), join(home, "git", folder));
  }
  return {
    ...env,
    ...(ownGit ? { PATH: `${join(home, "git", "bin")}:${path}` } : {}),
    ELECTRON_RUN_AS_NODE: "1",
    GIT_CONFIG_GLOBAL: join(home, "gitconfig"),
    GIT_CONFIG_NOSYSTEM: "1",
    GIT_TEMPLATE_DIR: join(home, "template"),
    OWLERY_TEST_STAND_IN: join(home, "stand-in"),
    OWLERY_TEST_APP: join(realpathSync(home), "app"),
    ...TURN_HELD,
  };
}

/**
 * Writes in `home` the configuration and the template folder `suiteEnvironment`
 * names. The template holds the empty folders `hooks` and `info`, the layout
 * git's own template gives a new repository, so a case writes a hook or
 * `info/exclude` where it would in a person's repository, and no sample hook
 * is copied.
 */
export function writeGitHome(/** @type {string} */ home) {
  writeFileSync(join(home, "gitconfig"), GIT_CONFIG);
  for (const folder of ["hooks", "info"]) mkdirSync(join(home, "template", folder), { recursive: true });
}

/** The wrapper's text: it sources the file of its own path with `.body` after it, from the folder it was started in where that path names no folder. */
export const STAND_IN = '#!/bin/sh\ncase $0 in */*) . "$0.body" ;; *) . "./$0.body" ;; esac\n';

/**
 * Writes in `home` the wrapper `stand-in` and its own `stand-in.body`, and
 * runs it once, so the system's check of a new executable is paid once a run
 * and not at each stand-in's first run. The wrapper can be read and run and
 * not written, so a case that wrote over a stand-in, a link to it, fails
 * there and leaves every other stand-in of the run as it was.
 */
export function writeStandIn(/** @type {string} */ home) {
  const wrapper = join(home, "stand-in");
  writeFileSync(`${wrapper}.body`, ":\n");
  writeFileSync(wrapper, STAND_IN, { mode: 0o555 });
  execFileSync(wrapper, [], { stdio: "ignore" });
  return wrapper;
}

/** The line a run whose list of files is empty prints before it exits 1. */
const EMPTY_LIST = `The launcher was given no test file and no ${ALL}, so its list of files was empty and it ran nothing: name the test files to run, or add ${ALL} to run every file of the projects its words select.`;

/** The signals that end a run: an interrupt from the terminal, a caller's end, and the hang-up of a terminal that closes. */
const ENDING = /** @type {const} */ (["SIGINT", "SIGTERM", "SIGHUP"]);

/** The codes vitest exits with where a signal it catches ended it, 128 and the signal's number. */
const ENDED_BY_SIGNAL = ENDING.map((signal) => 128 + system.signals[signal]);

/** The run of this process as a signal meets it: its folder once it is made, vitest's process once it is started, and whether a signal came since. */
/** @typedef {{ folder: import("./suite-folder.mjs").SuiteFolder | null, vitest: import("node:child_process").ChildProcess | null, signalled: boolean }} Run */

/**
 * Hears each signal of `ENDING` from this call to this process's exit, so
 * none ends this process with its run's processes at work. Before vitest is
 * started, a signal removes the folder and ends this process by the same
 * signal. After it, the signal is noted in `run`, and a `SIGTERM` or a
 * `SIGHUP`, which reaches this process alone, is sent on to vitest, where an
 * interrupt from the terminal reaches vitest by itself. What this process says
 * is lost where its terminal is gone, and ends nothing either.
 */
function hearSignals(/** @type {Run} */ run) {
  process.stderr.on("error", () => {});
  for (const signal of ENDING) {
    const heard = () => {
      if (run.vitest === null) {
        run.folder?.remove();
        process.off(signal, heard);
        process.kill(process.pid, signal);
        return;
      }
      run.signalled = true;
      if (signal !== "SIGINT") run.vitest.kill(signal);
    };
    process.on(signal, heard);
  }
}

/**
 * Runs `command`, vitest's, with `args` and `env`, and gives its exit code, or
 * 1 where it could not be started or ended with no code, and whether a signal
 * ended it. The folder of `run` says directly before the start that vitest may
 * run, and directly after it under which id, since vitest goes on when this
 * process is killed, until the next run that asks for slots ends it. This
 * process waits for vitest's end whatever signal came.
 */
function runVitest(/** @type {string} */ command, /** @type {string[]} */ args, /** @type {NodeJS.ProcessEnv} */ env, /** @type {Run} */ run) {
  return new Promise(
    /** @param {(end: { status: number, ended: boolean }) => void} give */ (give) => {
      run.folder?.starting();
      const child = spawn(command, args, { stdio: "inherit", env });
      run.vitest = child;
      if (child.pid !== undefined) run.folder?.started(child.pid);
      child.on("error", () => give({ status: 1, ended: false }));
      child.on("exit", (code) => give({ status: code ?? 1, ended: code === null || ENDED_BY_SIGNAL.includes(code) }));
    },
  );
}

async function main() {
  const started = Date.now();
  // Before any other program is started, so none is handed the file a gate gave this one for its own waits.
  const gateWaits = takeGateWaits(process.env);
  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  // Before Electron's package is loaded, which downloads a binary it finds missing, and before the machine's slots and vitest.
  const require = createRequire(import.meta.url);
  const problem = electronProblem(process.env, () => require.resolve("electron"), join(root, "..", ".."));
  if (problem !== null) {
    process.stderr.write(`${problem}\n`);
    process.exit(1);
  }
  // A run of no test file is refused before anything is made or asked of the machine, so it takes no slot and starts no vitest.
  const handed = await launcherWords(process.argv.slice(2));
  if (handed === null) {
    process.stderr.write(`${EMPTY_LIST}\n`);
    process.exit(1);
  }
  const { given: words, read } = handed;
  // Counts a run that measures names that are no counts are refused before a slot is taken or vitest starts, whose configuration would throw on them.
  const counts = atOnceProblem(process.env, availableParallelism());
  if (counts !== null) {
    process.stderr.write(`${counts}\n`);
    process.exit(1);
  }
  const electron = require("electron");
  // vitest does not export its CLI entry, so it is reached by path.
  const vitest = join(root, "node_modules", "vitest", "vitest.mjs");
  // The run's own folder, made and written before the slots are taken: each step runs a child process synchronously, and a holder whose event loop is blocked writes no line to a run that waits, which counts its slots as ones it cannot have after 2 s, and starts beside it without slots where the others are too few. It stands under `/tmp` where this process was handed the person's shared temporary folder, and inside the folder it was handed otherwise (`suite-folder.mjs`). The folder is removed once vitest has ended and, where a signal ended the run, what the run left has too, and with it the run's app folder, which the run builds its app into (`test/run-app.ts`), and every file the cases made in its `tmp`.
  /** @type {Run} */
  const run = { folder: null, vitest: null, signalled: false };
  const shared = sharedTemporary(process.env.TMPDIR, process.platform, darwinUserTemp);
  /** @type {import("./suite-folder.mjs").SuiteFolder} */
  let folder;
  // Before the folder is made, so no signal ends this process with the folder standing.
  hearSignals(run);
  try {
    folder = suiteFolder({ handed: process.env.TMPDIR, shared });
  } catch (error) {
    process.stderr.write(`The launcher ran nothing and took no slot of the machine, since ${error instanceof Error ? error.message : String(error)}.\n`);
    process.exit(1);
  }
  run.folder = folder;
  const home = folder.folder;
  const say = (/** @type {string} */ line) => void process.stderr.write(`${line}\n`);
  /** The removal of the folders earlier launchers left under `/tmp`, once it has begun. */
  /** @type {Promise<void> | undefined} */
  let left;
  let status = 1;
  let release = () => {};
  try {
    writeGitHome(home);
    writeStandIn(home);
    // vitest's `TMPDIR` is the folder's `tmp` where the folder stands under `/tmp`, and the one this process was handed otherwise.
    const env = { ...suiteEnvironment(process.env, process.platform, xcrunGit, home), ...folder.variables };
    // A run keeps its failures (`kept-failures.mjs`), and a launcher a case of a run starts, which holds the mark of a held turn, keeps none.
    if (process.env.OWLERY_TEST_TURN !== TURN_HELD.OWLERY_TEST_TURN) env[KEPT_RUN] = keptRun({ folder: process.cwd(), started, pid: process.pid, words: process.argv.slice(2) });
    const waitFrom = Date.now();
    const turn = await tellsGate(gateWaits, () => suiteTurn({ env: process.env, words, read, root, folder: process.cwd(), say }));
    release = turn.release;
    env[SLOT_WAIT] = String(Date.now() - waitFrom);
    // Read once the wait for the slots is over, since the state at the cases' start is the one they meet. A run that asked for no slots, such as one a case starts, asks nothing: the run it is part of has said it.
    if (turn.asked && (await screenLocked({ env: process.env })) && holdsBuiltApp({ read, root, folder: process.cwd() })) say(LOCKED_SAYS);
    // The slots a killed launcher held are free, so nothing but this keeps the run from starting beside what that one's run left. A run that takes no slot, such as one a case starts, leaves that to one that does, and with it the folder of each run whose vitest was started.
    const kept = turn.asked ? await endKilledRuns({ say }) : null;
    // They go beside the run: nothing waits for them before vitest has ended. A launcher handed another folder removes none, since what stands in that folder goes with it, and neither does one whose run measures, since a removal would run beside what is measured.
    if (shared && !measuresAlone(process.env)) left = removeLeftSuiteFolders({ kept });
    const end = await runVitest(electron, [vitest, "run", ...words], env, run);
    status = end.status;
    // Before the folder goes and the slots free, so no other run starts beside what is left. A run that ended with a code of its own is not read, so a process one of its cases leaves behind is not hidden.
    if (run.signalled || end.ended) await endRunProcesses({ folder: home, say });
  } finally {
    folder.remove();
  }
  release();
  // The slots are free by now, so no run waits for this removal. Without the wait a short run could end before the removal has.
  await left;
  process.exit(status);
}

// A test file imports this module for `suiteEnvironment`, and only a run of the script itself starts vitest.
if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) await main();
