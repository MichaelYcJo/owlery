// layer: process
// The app a run of the suite builds and starts, `run-app.ts`: two runs of one
// worktree build their apps at once, each into the folder its environment
// names, and a run whose environment names none, one started without the
// launcher, is refused at the project `app`'s global setup before it builds
// anything (issue #1607). The folder's removal when the run ends stands in
// `suite-environment.test.ts`, and the apps that run from it in every file of
// the layer `app`.
import { existsSync, lstatSync, mkdtempSync, readdirSync, readFileSync, readlinkSync, realpathSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import setup from "./app-build";
import { ownPath } from "./own-repository";
import { makeRunApp, NO_RUN_APP, RUN_APP, runApp } from "./run-app";

const APP_DIR = join(__dirname, "..");

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

function folder(): string {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "owlery-run-app-")));
  cleanups.push(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

/** Every file under a folder, by its path from the folder, sorted. */
function filesOf(at: string): string[] {
  return (readdirSync(at, { recursive: true }) as string[]).filter((path) => statSync(join(at, path)).isFile()).sort();
}

describe("the run's app", () => {
  it("is built by two runs of one worktree at once, each into the folder its environment names, which then holds the whole app: package.json, the link node_modules, and under dist/ the main process, the daemon, the chain command, the preload, the page and the role bundle", async () => {
    const runs = [join(folder(), "app"), join(folder(), "app")];
    const made = await Promise.all(runs.map((app) => makeRunApp({ [RUN_APP]: app })));
    expect(made).toEqual(runs);
    const tree = readFileSync(ownPath("apps/desktop/package.json", __filename), "utf8");
    for (const app of runs) {
      expect([readFileSync(join(app, "package.json"), "utf8") === tree, lstatSync(join(app, "node_modules")).isSymbolicLink(), readlinkSync(join(app, "node_modules"))], app).toEqual([true, true, join(APP_DIR, "node_modules")]);
      for (const name of ["main.js", "daemon.js", "chain.js", "held-stop.js", "ignored-files.js", "record-filter.js", "preload.js", "renderer.js", "index.html"]) expect(existsSync(join(app, "dist", name)), `${app} ${name}`).toBe(true);
    }
    const bundles = runs.map((app) => filesOf(join(app, "dist", "bundle")));
    expect(bundles[0]?.length).toBeGreaterThan(0);
    expect(bundles[1]).toEqual(bundles[0]);
  });

  it("is refused at the project `app`'s global setup, with the sentence that names the launcher, where the run's environment names no app folder, and the setup writes nothing into apps/desktop/dist", async () => {
    const worktreeBuild = join(APP_DIR, "dist");
    const before = existsSync(worktreeBuild) ? statSync(worktreeBuild).mtimeMs : null;
    const named = process.env[RUN_APP];
    delete process.env[RUN_APP];
    try {
      await expect(setup()).rejects.toThrow(NO_RUN_APP);
    } finally {
      if (named !== undefined) process.env[RUN_APP] = named;
    }
    expect(existsSync(worktreeBuild) ? statSync(worktreeBuild).mtimeMs : null).toBe(before);
    expect(() => runApp({ [RUN_APP]: "" })).toThrow(NO_RUN_APP);
    expect(NO_RUN_APP).toContain("apps/desktop/scripts/test-in-electron.mjs");
  });
});
