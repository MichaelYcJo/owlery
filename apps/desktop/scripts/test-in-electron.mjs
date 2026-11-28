// Runs vitest inside Electron's Node, the Node the daemon ships on, so the
// suite loads node-pty as the daemon does. Its git is the real binary where
// the `git` on PATH is Apple's shim, and it reads no person's configuration.
// It writes and runs once the wrapper each stand-in of the cases links to
// (`test/stand-ins.ts`).
import { accessSync, constants, existsSync, mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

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
 * template folder it makes there, and the wrapper `writeStandIn` writes there
 * as `OWLERY_TEST_STAND_IN`. On macOS, where the first git on PATH is
 * /usr/bin/git, since every start of the shim costs about 10 ms more, it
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

function main() {
  const electron = createRequire(import.meta.url)("electron");
  // vitest does not export its CLI entry, so it is reached by path.
  const vitest = join(dirname(fileURLToPath(import.meta.url)), "..", "node_modules", "vitest", "vitest.mjs");
  // The run's own folder, removed when vitest exits. An interrupt from the terminal reaches vitest too, so this process waits for it.
  const home = mkdtempSync(join(tmpdir(), "owlery-suite-git-"));
  process.on("SIGINT", () => {});
  let status = 1;
  try {
    writeGitHome(home);
    writeStandIn(home);
    status = spawnSync(electron, [vitest, "run", ...process.argv.slice(2)], { stdio: "inherit", env: suiteEnvironment(process.env, process.platform, xcrunGit, home) }).status ?? 1;
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
  process.exit(status);
}

// A test file imports this module for `suiteEnvironment`, and only a run of the script itself starts vitest.
if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) main();
