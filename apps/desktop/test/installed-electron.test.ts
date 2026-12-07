// layer: process
// The check the launcher `scripts/test-in-electron.mjs` makes of the installed
// Electron before it loads the package: what it names as missing, in which
// folder and with which command to restore it, and that it loads nothing,
// downloads nothing and starts no vitest. `docs/testing.md` *The layers*.
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { electronProblem } from "../scripts/installed-electron.mjs";
import { ownPath } from "./own-repository";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

function folder(): string {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "owlery-installed-electron-")));
  cleanups.push(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

/**
 * An Electron package under `node_modules/electron` of a new folder, with the
 * `path.txt` and the binary `files` name (a path under the package's folder
 * and its text). Its `index.js` and its `install.js` each write a file of
 * their own beside the package where they run, so a case reads whether the
 * check loaded the package or downloaded.
 */
function electronPackage(files: Record<string, string> = {}): { top: string; folder: string; index: string; loaded: () => boolean; downloaded: () => boolean } {
  const top = folder();
  const dir = join(top, "node_modules", "electron");
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.js"), `require("fs").writeFileSync(${JSON.stringify(join(top, "loaded"))}, "");\n`);
  writeFileSync(join(dir, "install.js"), `require("fs").writeFileSync(${JSON.stringify(join(top, "downloaded"))}, "");\n`);
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(dir, path, ".."), { recursive: true });
    writeFileSync(join(dir, path), text);
  }
  return { top, folder: dir, index: join(dir, "index.js"), loaded: () => existsSync(join(top, "loaded")), downloaded: () => existsSync(join(top, "downloaded")) };
}

const BINARY = { "path.txt": "Electron.app/Contents/MacOS/Electron", "dist/Electron.app/Contents/MacOS/Electron": "" };

describe("the installed Electron's check", () => {
  it("names a missing path.txt and dist/, the package's folder as an absolute path, and the command that restores them", () => {
    const pkg = electronPackage();
    expect(electronProblem({}, () => pkg.index, pkg.top)).toBe(`Electron cannot start, because path.txt and dist/ are missing in ${pkg.folder}, where Electron's download did not run or did not finish; restore them with \`node '${pkg.folder}/install.js'\`.`);
  });

  it("writes the command as one word of a POSIX shell's line where the package's folder holds a space and a quote", () => {
    const pkg = electronPackage();
    const odd = join(pkg.top, "My Projects", "it's");
    mkdirSync(odd, { recursive: true });
    writeFileSync(join(odd, "index.js"), "");
    expect(electronProblem({}, () => join(odd, "index.js"), pkg.top)).toContain(`restore them with \`node '${odd}/install.js'\`.`.replace("it's", "it'\\''s"));
  });

  it("reads an empty path.txt as a missing one, as Electron's own index.js does", () => {
    const pkg = electronPackage({ "path.txt": "" });
    expect(electronProblem({}, () => pkg.index, pkg.top)).toContain(`path.txt and dist/ are missing in ${pkg.folder}`);
  });

  it("names the binary path.txt names where that file is not under dist/, even where dist/ holds another file", () => {
    const pkg = electronPackage({ "path.txt": "Electron.app/Contents/MacOS/Electron", "dist/version": "45.3.3" });
    expect(electronProblem({}, () => pkg.index, pkg.top)).toBe(
      `Electron cannot start, because the binary ${pkg.folder}/dist/Electron.app/Contents/MacOS/Electron, which ${pkg.folder}/path.txt names, is missing under dist/ in ${pkg.folder}, where Electron's download did not run or did not finish; restore it with \`node '${pkg.folder}/install.js'\`.`,
    );
  });

  it("finds no problem where path.txt names a binary that stands under dist/", () => {
    const pkg = electronPackage(BINARY);
    expect(electronProblem({}, () => pkg.index, pkg.top)).toBeNull();
  });

  it("checks nothing under ELECTRON_OVERRIDE_DIST_PATH, whether path.txt stands or not, and reads an empty value as unset", () => {
    const pkg = electronPackage();
    expect(electronProblem({ ELECTRON_OVERRIDE_DIST_PATH: "/somewhere" }, () => pkg.index, pkg.top)).toBeNull();
    expect(electronProblem({ ELECTRON_OVERRIDE_DIST_PATH: "" }, () => pkg.index, pkg.top)).toContain("path.txt and dist/ are missing");
  });

  it("says the dependencies are not installed, and where to run pnpm install, where no Electron package is found, and lets any other failure of the lookup through", () => {
    const top = folder();
    const notFound = Object.assign(new Error("Cannot find module 'electron'"), { code: "MODULE_NOT_FOUND" });
    expect(
      electronProblem({}, () => {
        throw notFound;
      }, top),
    ).toBe(`Electron cannot start, because its package is not installed and this workspace's dependencies are not; run \`pnpm install\` in ${top}.`);
    expect(() =>
      electronProblem({}, () => {
        throw new Error("another failure");
      }, top),
    ).toThrow("another failure");
  });
});

/** A tree that holds the launcher and the modules it imports, and `electron` as the package `pkg` names where one is given. */
function launcherTree(electron: string | null): { launcher: string; top: string } {
  const top = folder();
  const scripts = join(top, "apps", "desktop", "scripts");
  mkdirSync(scripts, { recursive: true });
  for (const script of ["test-in-electron.mjs", "suite-turn.mjs", "layers.mjs", "installed-electron.mjs"]) cpSync(ownPath(`apps/desktop/scripts/${script}`, __filename), join(scripts, script));
  if (electron !== null) {
    mkdirSync(join(top, "apps", "desktop", "node_modules"), { recursive: true });
    symlinkSync(electron, join(top, "apps", "desktop", "node_modules", "electron"));
  }
  return { launcher: join(scripts, "test-in-electron.mjs"), top };
}

function launch(launcher: string) {
  const { ELECTRON_OVERRIDE_DIST_PATH: _override, ...rest } = process.env;
  void _override;
  return spawnSync(process.execPath, [launcher, "none"], { encoding: "utf8", env: { ...rest, ELECTRON_RUN_AS_NODE: "1" } });
}

describe("the launcher before it loads Electron", () => {
  it("writes the sentence and exits 1 where path.txt is missing, loads no Electron, downloads nothing and starts no vitest", () => {
    const pkg = electronPackage();
    const { launcher } = launcherTree(pkg.folder);
    const run = launch(launcher);
    expect([run.status, run.stdout, run.stderr, pkg.loaded(), pkg.downloaded()]).toEqual([1, "", `${electronProblem({}, () => pkg.index, "")}\n`, false, false]);
  });

  it("writes the sentence that names the binary where it is missing under dist/", () => {
    const pkg = electronPackage({ "path.txt": "Electron.app/Contents/MacOS/Electron" });
    const { launcher } = launcherTree(pkg.folder);
    const run = launch(launcher);
    expect([run.status, run.stderr.includes(`the binary ${pkg.folder}/dist/Electron.app/Contents/MacOS/Electron`), pkg.loaded(), pkg.downloaded()]).toEqual([1, true, false, false]);
  });

  it("writes the sentence before it takes the machine's turn, in a run that would take one", () => {
    const pkg = electronPackage();
    const { launcher, top } = launcherTree(pkg.folder);
    // A word that selects a `pty` file makes the run ask for a slot, and a port that is no port has the slots write their own line to the error output. `--all` keeps the launcher from loading vitest's reader of its words, which this tree does not hold, so a launcher that took its slots before the check would reach them.
    mkdirSync(join(top, "apps", "desktop", "test"));
    writeFileSync(join(top, "apps", "desktop", "test", "held.test.ts"), "// layer: pty\n");
    const { OWLERY_TEST_TURN: _held, ELECTRON_OVERRIDE_DIST_PATH: _override, ...rest } = process.env;
    void _held;
    void _override;
    const run = spawnSync(process.execPath, [launcher, "--all", "held"], { encoding: "utf8", env: { ...rest, ELECTRON_RUN_AS_NODE: "1", OWLERY_TEST_TURN_PORT: "no port" } });
    expect([run.status, run.stderr]).toEqual([1, `${electronProblem({}, () => pkg.index, "")}\n`]);
  });

  it("writes the sentence that names pnpm install at the repository's top where no Electron package is installed", () => {
    const { launcher, top } = launcherTree(null);
    const run = launch(launcher);
    expect([run.status, run.stdout, run.stderr]).toEqual([1, "", `Electron cannot start, because its package is not installed and this workspace's dependencies are not; run \`pnpm install\` in ${top}.\n`]);
  });
});
