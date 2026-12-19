// A folder of fixture test files run under the configuration's own projects
// (`vitest.config.mts#projectsOf`), in a vitest of its own, for a case whose
// fact is what the suite's wiring does to a file of a layer: the setup files
// each project loads and the limit it gives a case. Each fixture file opens
// with its layer's line, and the run holds the projects of the layers the
// fixture's files name, the `app` project's with no global setup. A fixture
// case writes what it read to the folder `FIXTURE_OUT` names in its
// environment. The run starts synchronously, in the thread that runs
// Vitest's limits, so no limit of the caller's hook ends it and its own
// timeout does: each caller gives a timeout past the limits of the hooks and
// cases its fixture runs in turn, and its hook a limit past that timeout
// (`docs/testing.md` *Waits*, issue #1026).
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { ownPath } from "./own-repository";

const APP_DIR = join(__dirname, "..");
const VITEST = join(APP_DIR, "node_modules", "vitest", "vitest.mjs");

/** What a run of fixture files gave: the folder its cases wrote to, and its exit code with what it printed. */
export type FixtureRun = { out: string; printed: string };

/**
 * What a bound that encloses others adds past their sum: the time of the
 * steps no bound of their own holds, such as the start of a process and
 * Vitest's collection of a file. No run measured it; it is the margin
 * `built-app.ts#STOP_MS` gives the steps of a stop past its own bounds.
 */
export const MARGIN_MS = 10_000;

/** The limit Vitest gives a hook that names none, since the configuration sets no hook limit (`vitest.config.mts`). */
export const VITEST_HOOK_MS = 10_000;

/**
 * Runs `files`, test files by their paths under the folder `test` of a new
 * folder, with the configuration's projects for that folder, and gives the
 * folder the cases wrote to and what the run printed. Both folders are
 * removed at `cleanups`' turn. The run is given none of the variables this
 * run's vitest set for its worker, and `OWLERY_TEST_SLOW` only where `env`
 * names it. The run ends at `timeout` milliseconds where it has not ended
 * before, and what it printed then opens with a line that names the timeout.
 */
export function runUnderProjects(files: Record<string, string>, cleanups: (() => void)[], { timeout, env = {} }: { timeout: number; env?: Record<string, string> }): FixtureRun {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "owlery-fixture-projects-")));
  const out = realpathSync(mkdtempSync(join(tmpdir(), "owlery-fixture-out-")));
  cleanups.push(() => {
    rmSync(root, { recursive: true, force: true });
    rmSync(out, { recursive: true, force: true });
  });
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, "test", path)), { recursive: true });
    writeFileSync(join(root, "test", path), text);
  }
  mkdirSync(join(root, "node_modules"));
  symlinkSync(join(APP_DIR, "node_modules", "vitest"), join(root, "node_modules", "vitest"));
  // The `app` project's global setup builds the run's app folder this run's environment names, which a fixture case that
  // starts the app starts from, and a build beside a running built-app file rewrites the files its app loads
  // (`app-build.ts`), so the fixture's projects run without it.
  writeFileSync(join(root, "vitest.config.mts"), `import { defineConfig } from "vitest/config";\nimport { projectsOf } from ${JSON.stringify(ownPath("apps/desktop/vitest.config.mts", __filename))};\nexport default defineConfig({ test: { projects: projectsOf(${JSON.stringify(root)}).map((project) => ({ ...project, test: { ...project.test, globalSetup: [] } })) } });\n`);
  const own = Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith("VITEST") && !["OWLERY_TEST_LAYER", "NODE_ENV", "TEST", "OWLERY_TEST_SLOW"].includes(name)));
  const run = spawnSync(process.execPath, [VITEST, "run"], { cwd: root, env: { ...own, ...env, ELECTRON_RUN_AS_NODE: "1", FIXTURE_OUT: out }, encoding: "utf8", timeout });
  const ended = (run.error as NodeJS.ErrnoException | undefined)?.code === "ETIMEDOUT" ? `the fixture run's timeout of ${timeout} ms ended it\n` : "";
  return { out, printed: `exit ${String(run.status)}\n${ended}${run.stdout}\n${run.stderr}` };
}
