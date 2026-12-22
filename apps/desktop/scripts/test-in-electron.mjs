// Runs vitest inside Electron's Node, the Node the daemon ships on, so the
// suite loads node-pty as the daemon does. Its git is the real binary where
// the `git` on PATH is Apple's shim, and it reads no person's configuration.
// It writes and runs once the wrapper each stand-in of the cases links to
// (`test/stand-ins.ts`), and names the app folder of the run's own, which the
// run builds its app into and starts it from (`test/run-app.ts`). All of them
// stand in the run's folder, and the temporary folder vitest is handed is that
// folder's `tmp` where this process was handed the person's shared one
// (`suite-folder.mjs`); a run whose folder cannot be made ends with 1 before
// it takes a slot. Where it made its folder under `/tmp` and its run does not
// measure, it also removes the folders that ended launchers left there, beside
// the run, and waits for that removal once vitest has ended
// (`suite-folders-left.mjs`). A run takes the machine's slots for the files of
// the layers `process`, `daemon`, `pty` and `app` it runs at once after that
// and before vitest starts (`suite-turn.mjs`), and gives vitest the time it
// waited for them, which the reporter records (`test-times.mjs`). It names the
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
// empty list of files is no run of every file (issue #932;
// `test/launcher-list.test.ts`). The installed Electron is checked before that
// refusal: a missing binary is a broken install, which fails every run
// whatever its words, and the check reads two files and loads no package.
import { accessSync, constants, existsSync, mkdirSync, realpathSync, symlinkSync, writeFileSync } from "node:fs";
import { execFileSync, spawn } from "node:child_process";
import { createRequire } from "node:module";
import { availableParallelism } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { electronProblem } from "./installed-electron.mjs";
import { KEPT_RUN, keptRun } from "./kept-failures.mjs";
import { atOnceProblem } from "./layers.mjs";
import { darwinUserTemp, sharedTemporary, suiteFolder } from "./suite-folder.mjs";
import { removeLeftSuiteFolders } from "./suite-folders-left.mjs";
import { measuresAlone, SLOT_WAIT, suiteTurn, TURN_HELD } from "./suite-turn.mjs";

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

/** The word that asks for a run of every file of the projects the other words select. */
const ALL = "--all";

/** The line a run whose list of files is empty prints before it exits 1. */
const EMPTY_LIST = `The launcher was given no test file and no ${ALL}, so its list of files was empty and it ran nothing: name the test files to run, or add ${ALL} to run every file of the projects its words select.`;

/**
 * The words the launcher hands vitest for its own words `words`: `words`
 * with each `--all` taken out, where they hold `--all` or name a test file,
 * and null where they do neither. The test files are the filters vitest's
 * own reader of its command line (`parseCLI`) gives for the words, so the
 * value of an option written as the word after it, as in `-t <name>` or
 * `--reporter <name>`, names no file. Words that reader refuses are handed
 * on, so vitest says what it refused. The reader is loaded only for words
 * without `--all`, so a run of every file, such as one from a copy of the
 * launcher in a tree that holds no vitest of its own, loads none of it.
 */
export async function launcherWords(/** @type {readonly string[]} */ words) {
  const given = words.filter((word) => word !== ALL);
  if (given.length < words.length) return given;
  const { parseCLI } = await import("vitest/node");
  let filter;
  try {
    ({ filter } = parseCLI(["vitest", "run", ...given]));
  } catch {
    return given;
  }
  return filter.length > 0 ? given : null;
}

/**
 * Runs `command` with `args` and `env`, and gives its exit code, or 1 where it
 * could not be started or ended with no code. The folder `run` says directly
 * before the start that vitest may run, and directly after it under which id,
 * since vitest goes on when this process is killed. While it runs, an
 * interrupt from the terminal reaches it too, so this process waits for it,
 * and a `SIGTERM` or a `SIGHUP` sent to this process is sent on to it, so this
 * process ends after it and the machine's slots free after it.
 */
function runVitest(/** @type {string} */ command, /** @type {string[]} */ args, /** @type {NodeJS.ProcessEnv} */ env, /** @type {import("./suite-folder.mjs").SuiteFolder} */ run) {
  return new Promise(
    /** @param {(status: number) => void} give */ (give) => {
      run.starting();
      const child = spawn(command, args, { stdio: "inherit", env });
      if (child.pid !== undefined) run.started(child.pid);
      process.on("SIGINT", () => {});
      for (const signal of /** @type {const} */ (["SIGTERM", "SIGHUP"])) process.on(signal, () => child.kill(signal));
      child.on("error", () => give(1));
      child.on("exit", (code) => give(code ?? 1));
    },
  );
}

async function main() {
  const started = Date.now();
  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  // Before Electron's package is loaded, which downloads a binary it finds missing, and before the machine's slots and vitest.
  const require = createRequire(import.meta.url);
  const problem = electronProblem(process.env, () => require.resolve("electron"), join(root, "..", ".."));
  if (problem !== null) {
    process.stderr.write(`${problem}\n`);
    process.exit(1);
  }
  // A run of no test file is refused before anything is made or asked of the machine, so it takes no slot and starts no vitest.
  const words = await launcherWords(process.argv.slice(2));
  if (words === null) {
    process.stderr.write(`${EMPTY_LIST}\n`);
    process.exit(1);
  }
  // Counts a run that measures names that are no counts are refused before a slot is taken or vitest starts, whose configuration would throw on them.
  const counts = atOnceProblem(process.env, availableParallelism());
  if (counts !== null) {
    process.stderr.write(`${counts}\n`);
    process.exit(1);
  }
  const electron = require("electron");
  // vitest does not export its CLI entry, so it is reached by path.
  const vitest = join(root, "node_modules", "vitest", "vitest.mjs");
  // The run's own folder, made and written before the slots are taken: each step runs a child process synchronously, and a holder whose event loop is blocked writes no line to a run that waits, which reads the port as another program's after 2 s and starts beside it. It stands under `/tmp` where this process was handed the person's shared temporary folder, and inside the folder it was handed otherwise (`suite-folder.mjs`). The folder is removed when vitest exits, and with it the run's app folder, which the run builds its app into (`test/run-app.ts`), and every file the cases made in its `tmp`.
  /** @type {import("./suite-folder.mjs").SuiteFolder} */
  let run;
  const shared = sharedTemporary(process.env.TMPDIR, process.platform, darwinUserTemp);
  try {
    run = suiteFolder({ handed: process.env.TMPDIR, shared });
  } catch (error) {
    process.stderr.write(`The launcher ran nothing and took no slot of the machine, since ${error instanceof Error ? error.message : String(error)}.\n`);
    process.exit(1);
  }
  const home = run.folder;
  // Until vitest starts, an interrupt or an end removes the folder and ends this process by the same signal.
  const leaving = /** @type {const} */ (["SIGINT", "SIGTERM", "SIGHUP"]).map((signal) => {
    const leave = () => {
      run.remove();
      process.off(signal, leave);
      process.kill(process.pid, signal);
    };
    process.on(signal, leave);
    return () => process.off(signal, leave);
  });
  // The folders earlier launchers left under `/tmp` go beside the run: nothing waits for them before vitest has ended. A launcher handed another folder removes none, since what stands in that folder goes with it, and neither does one whose run measures, since a removal would run beside what is measured.
  const left = shared && !measuresAlone(process.env) ? removeLeftSuiteFolders() : undefined;
  let status = 1;
  let release = () => {};
  try {
    writeGitHome(home);
    writeStandIn(home);
    // vitest's `TMPDIR` is the folder's `tmp` where the folder stands under `/tmp`, and the one this process was handed otherwise.
    const env = { ...suiteEnvironment(process.env, process.platform, xcrunGit, home), ...run.variables };
    // A run keeps its failures (`kept-failures.mjs`), and a launcher a case of a run starts, which holds the mark of a held turn, keeps none.
    if (process.env.OWLERY_TEST_TURN !== TURN_HELD.OWLERY_TEST_TURN) env[KEPT_RUN] = keptRun({ folder: process.cwd(), started, pid: process.pid, words: process.argv.slice(2) });
    const waitFrom = Date.now();
    release = await suiteTurn({ env: process.env, words, root, folder: process.cwd(), say: (line) => process.stderr.write(`${line}\n`) });
    env[SLOT_WAIT] = String(Date.now() - waitFrom);
    for (const stop of leaving) stop();
    status = await runVitest(electron, [vitest, "run", ...words], env, run);
  } finally {
    run.remove();
  }
  release();
  // The slots are free by now, so no run waits for this removal. Without the wait a short run could end before the removal has.
  await left;
  process.exit(status);
}

// A test file imports this module for `suiteEnvironment`, and only a run of the script itself starts vitest.
if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) await main();
