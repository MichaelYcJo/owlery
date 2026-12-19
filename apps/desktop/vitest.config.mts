import { availableParallelism } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, type TestProjectInlineConfiguration } from "vitest/config";
import { countsAtOnce, filesByLayer } from "./scripts/layers.mjs";
import { CASE_MS } from "./scripts/state-bound.mjs";

const here = dirname(fileURLToPath(import.meta.url));

// The guards of the layers (scripts/layers.mjs). A case of a `logic` file
// that starts a process meets `test/process-guard.ts`, a case of a `logic`, a
// `process` or a `daemon` file that starts a pty, or starts a daemon that
// starts a pane, meets `test/pty-guard.ts` in place of node-pty, and
// `test/pty-guard-setup.ts`, a setup file of those projects, fails the case
// where the throw was caught, and a case of any layer but `app` that starts
// the built app meets the check of `test/built-app.ts`, which reads
// `OWLERY_TEST_LAYER`. A case of every layer meets `test/reach-guard.ts`,
// which refuses each reach of the repository by a path no declaration covers.
// The process of a `process`, a `daemon` or a `pty` file loads
// `test/slowed-process.ts`, which slows it where the run asks for it, and the
// process of every file loads `test/running-case.ts`, which marks the body of
// each case for the waits to read (issue #977). The process of every file
// loads `test/hook-times.ts` first, which times each other hook of the file
// for the run's record of times (issue #1141).
const processGuard = join(here, "test", "process-guard.ts");
const reachGuard = join(here, "test", "reach-guard.ts");
const slowedProcess = join(here, "test", "slowed-process.ts");
const runningCase = join(here, "test", "running-case.ts");
const hookTimes = join(here, "test", "hook-times.ts");
const ptyGuard = { find: /^node-pty$/, replacement: join(here, "test", "pty-guard.ts") };
const ptyGuardSetup = join(here, "test", "pty-guard-setup.ts");
const appBuild = join(here, "test", "app-build.ts");

/**
 * The projects of the suite, one for each layer that holds a test file under
 * `root`'s folder `test`, each holding the files whose first line names it.
 * The layers `logic`, `process`, `daemon` and `pty` run at once the count
 * `scripts/layers.mjs#countsAtOnce` gives them for a machine of `cores`
 * cores, the machine's own where none is given, and `env`, the run's own
 * where none is given, and the built-app files the count it gives them; the
 * launcher takes the machine's slots by the same counts
 * (`scripts/suite-turn.mjs`). It throws, naming each test file whose first
 * line is no layer line, or the counts `env` names that are no counts, so
 * the run stops before any file runs.
 */
export function projectsOf(root: string, cores = availableParallelism(), env: NodeJS.ProcessEnv = process.env): TestProjectInlineConfiguration[] {
  const files = filesByLayer(root);
  const { before: atOnce, app: appAtOnce } = countsAtOnce(env, cores);
  const projects: TestProjectInlineConfiguration[] = [
    // A case of every layer takes one limit, twice the bound of a wait for a state, `scripts/state-bound.mjs#CASE_MS`, since
    // its waits take that bound in every layer: a wait that runs out names what it read before Vitest ends the case, where
    // under Vitest's 5 s a case ended before its wait could, and under a limit of 20 s a case ended with no message (issue #977).
    { extends: true, test: { name: "logic", include: files.logic, env: { OWLERY_TEST_LAYER: "logic" }, setupFiles: [hookTimes, processGuard, ptyGuardSetup, reachGuard, runningCase], alias: [ptyGuard], maxWorkers: atOnce, testTimeout: CASE_MS } },
    // A case that starts git or a script several times took 5 to 6 seconds while other agents' suites and builds ran beside it
    // on the same Mac (load average above 15), past Vitest's 5-second default, and each broad gate met another such case
    // (issues #161 and #164).
    { extends: true, test: { name: "process", include: files.process, env: { OWLERY_TEST_LAYER: "process" }, setupFiles: [hookTimes, ptyGuardSetup, reachGuard, slowedProcess, runningCase], alias: [ptyGuard], maxWorkers: atOnce, testTimeout: CASE_MS } },
    // A case that starts a daemon and no pane, which the layer `pty` held before issue #1020.
    { extends: true, test: { name: "daemon", include: files.daemon, env: { OWLERY_TEST_LAYER: "daemon" }, setupFiles: [hookTimes, ptyGuardSetup, reachGuard, slowedProcess, runningCase], alias: [ptyGuard], maxWorkers: atOnce, testTimeout: CASE_MS } },
    { extends: true, test: { name: "pty", include: files.pty, env: { OWLERY_TEST_LAYER: "pty" }, setupFiles: [hookTimes, reachGuard, slowedProcess, runningCase], maxWorkers: atOnce, testTimeout: CASE_MS } },
    // The built-app files run in the count `scripts/layers.mjs#appFilesAtOnce` gives, or the count a run that measures names
    // (`scripts/layers.mjs#countsAtOnce`), after the other layers: Vitest runs the projects of a higher `groupOrder` once
    // those of a lower one have ended, and the other projects keep 0. The run builds its app once, into a folder of the run's own,
    // before the first of them (`test/app-build.ts`, `test/run-app.ts`), since a build beside a running file rewrites the files its
    // app loads. Each built-app file kept a
    // copy of the limit before it stood here (issue #977).
    { extends: true, test: { name: "app", include: files.app, env: { OWLERY_TEST_LAYER: "app" }, setupFiles: [hookTimes, reachGuard, runningCase], globalSetup: [appBuild], maxWorkers: appAtOnce, sequence: { groupOrder: 1 }, testTimeout: CASE_MS } },
  ];
  return projects.filter(({ test }) => (test?.include?.length ?? 0) > 0);
}

export default defineConfig({
  test: {
    projects: projectsOf(here),
    // A run given `--reporter` on its command line replaces the reporters named here, as Vitest does, so it prints no report
    // of its times and writes no record of its failures or of its cases', hooks' and waits' times.
    reporters: ["default", join(here, "scripts", "test-times.mjs"), join(here, "scripts", "test-failures.mjs"), join(here, "scripts", "case-times.mjs")],
  },
});
