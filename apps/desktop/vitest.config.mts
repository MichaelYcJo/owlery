import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, type TestProjectInlineConfiguration } from "vitest/config";
import { filesByLayer } from "./scripts/layers.mjs";
import { CASE_MS } from "./scripts/state-bound.mjs";

const here = dirname(fileURLToPath(import.meta.url));

// The guards of the layers (scripts/layers.mjs). A case of a `logic` file
// that starts a process meets `test/process-guard.ts`, a case of a `logic` or
// a `process` file that starts a pty meets `test/pty-guard.ts` in place of
// node-pty, and a case of any layer but `app` that starts the built app meets
// the check of `test/built-app.ts`, which reads `OWLERY_TEST_LAYER`. A case of
// every layer meets `test/reach-guard.ts`, which refuses each reach of the
// repository by a path no declaration covers. The process of a `process` or a
// `pty` file loads `test/slowed-process.ts`, which slows it where the run asks
// for it, and the process of every file loads `test/running-case.ts`, which
// marks the body of each case for the waits to read (issue #977).
const processGuard = join(here, "test", "process-guard.ts");
const reachGuard = join(here, "test", "reach-guard.ts");
const slowedProcess = join(here, "test", "slowed-process.ts");
const runningCase = join(here, "test", "running-case.ts");
const ptyGuard = { find: /^node-pty$/, replacement: join(here, "test", "pty-guard.ts") };
const appBuild = join(here, "test", "app-build.ts");

/**
 * The projects of the suite, one for each layer that holds a test file under
 * `root`'s folder `test`, each holding the files whose first line names it.
 * It throws, naming each test file whose first line is no layer line, so the
 * run stops before any file runs.
 */
export function projectsOf(root: string): TestProjectInlineConfiguration[] {
  const files = filesByLayer(root);
  const projects: TestProjectInlineConfiguration[] = [
    { extends: true, test: { name: "logic", include: files.logic, env: { OWLERY_TEST_LAYER: "logic" }, setupFiles: [processGuard, reachGuard, runningCase], alias: [ptyGuard] } },
    // A case that starts git or a script several times took 5 to 6 seconds while other agents' suites and builds ran beside it
    // on the same Mac (load average above 15), past Vitest's 5-second default, and each broad gate met another such case
    // (issues #161 and #164). The limit is twice the bound of a wait for a state, `scripts/state-bound.mjs#CASE_MS`, so a wait that runs out
    // names what it read before Vitest ends the case: under a limit of 20 s a case ended with no message (issue #977).
    { extends: true, test: { name: "process", include: files.process, env: { OWLERY_TEST_LAYER: "process" }, setupFiles: [reachGuard, slowedProcess, runningCase], alias: [ptyGuard], testTimeout: CASE_MS } },
    { extends: true, test: { name: "pty", include: files.pty, env: { OWLERY_TEST_LAYER: "pty" }, setupFiles: [reachGuard, slowedProcess, runningCase], testTimeout: CASE_MS } },
    // The built-app files run three at a time, after the other layers: Vitest runs the projects of a higher `groupOrder` once
    // those of a lower one have ended, and the other projects keep 0. Vitest's own count, one worker fewer than the machine's
    // cores, started every built-app file at once on a 10-core Mac, and their cases that wait on a timer in the page missed it
    // (issue #118). On 2026-11-29 three at once passed each trial in which no case rebuilt `dist/`, two of them beside eight
    // busy processes at loads up to 9.5 (issue #376). The run builds `dist/` once, before the first of them
    // (`test/app-build.ts`), since a build beside a running file rewrites the files its app loads.
    // A built-app case takes the limit of the layers `process` and `pty`, since its waits take the same bound for a state:
    // under Vitest's 5 s, a case that named no limit of its own ended before its wait of `STATE_MS` could name what it read,
    // and each built-app file kept a copy of the limit (issue #977).
    { extends: true, test: { name: "app", include: files.app, env: { OWLERY_TEST_LAYER: "app" }, setupFiles: [reachGuard, runningCase], globalSetup: [appBuild], maxWorkers: 3, sequence: { groupOrder: 1 }, testTimeout: CASE_MS } },
  ];
  return projects.filter(({ test }) => (test?.include?.length ?? 0) > 0);
}

export default defineConfig({
  test: {
    projects: projectsOf(here),
    // A run given `--reporter` on its command line replaces all three, as Vitest does, prints no report of its times and
    // writes no record of its failures.
    reporters: ["default", join(here, "scripts", "test-times.mjs"), join(here, "scripts", "test-failures.mjs")],
  },
});
