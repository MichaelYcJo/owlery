// layer: process
// The launcher `scripts/test-in-electron.mjs` over a tree of its own, before
// it loads the installed Electron: that it writes the sentence of the check it
// makes of the package and exits 1, loads nothing, downloads nothing and
// starts no vitest, and that it writes it before it takes the machine's turn.
// The check's own cases, which call it, stand in
// `installed-electron-check.test.ts`. `docs/testing.md` *The layers*.
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { electronProblem } from "../scripts/installed-electron.mjs";
import { cleanups, electronPackage, folder } from "./installed-electron-package";
import { ownPath } from "./own-repository";

afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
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
