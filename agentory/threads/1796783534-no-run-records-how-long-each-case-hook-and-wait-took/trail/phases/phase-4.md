# Phase 4: 1796783534-no-run-records-how-long-each-case-hook-and-wait-took

## What this phase found

The frame was read against the tree at `40107f34`. H3's `process` and `timer`, as the fold at `5072e5ff` states them, are built as stated.

### How the lister follows a process's timeout (the `left to the build` row on the lister; reader: the inspector)

`process` runs the same search of helpers as `wait` (`trail/phases/phase-1.md`). Its roots are the declarations a call resolves to in `@types/node/child_process.d.ts`, each taking the timeout as the `timeout` of its parameter named `options`, whatever the parameter's place in that overload. A declaration with no parameter named `options`, such as `execSync(command)`, takes no timeout. A function takes the timeout on where the value it hands is its own parameter, a property of it or a name its patterns bind, or the options it was given whole. A default of such a parameter is a `process` place, and a value computed from such a parameter is a place, as for `wait`. The search stops where `wait` stops. A `timeout` handed through `promisify` reaches `execFile.__promisify__`, whose parameter is named `options` too.

### How the lister finds a timer in a string (the same row; reader: the inspector)

Each line of a string or a template literal that holds `setTimeout(` or `setInterval(` after a word boundary is a `timer` place, once for a line. It is found by the same walk of literals that finds a clock in a string. A comment is no literal and is not read. A name that only holds the word, such as `resetTimeout(`, is not read, and neither is the word with no call after it.

### The run on the real path, read against phase 2's run

`node apps/desktop/scripts/limits.mjs` from the repository's top at `74f186a1` exited 0 and printed nothing on its error stream (executed). `process` printed 26 lines and `timer` 63. Against phase 2's run at `6f361c02` (`comm` by line):

- **`process`, added:** `gate-reruns.test.ts:111 timeout = 60_000`, the default of `gate`'s parameter, and `gate-reruns.test.ts:288 20_000`, its caller's timeout. Also the timeouts that callers of `runUnderProjects` hand it: `fixture-projects.test.ts:26`, `running-case-projects.test.ts:71`, `running-case.test.ts:111` and `waits.test.ts:81`.
- **`process`, removed:** the shorthand `timeout` that `gate-reruns.test.ts:128` and `fixture-projects.ts:62` hand on from their own parameter, which is no place of its own since its callers' timeouts are.
- **`timer`:** 44 lines added and none removed. Each stands in a string or a template literal, the 9 lines of `built-app-presses.test.ts`'s page scripts among them, 7 of `limits.test.ts`'s own case sources, and the fixture texts of `running-case-projects.test.ts`, `running-case.test.ts`, `slowed-process.test.ts` and `waits.test.ts`. Two that read like code, `memory.ts:331` and `slowed-page.ts:58`, stand inside template literals that a case hands the page (read).

### A guard removed in error

At `c7759a05` a mutant that took out the skip of a declaration with no `options` survived, and the guard was removed as changing nothing. The run over the tree then threw at `defaultOf`: a declaration with no `options` gave the index -1, and the default's read met no parameter there (executed). The guard stands again at `74f186a1`, with a case that calls such a declaration, and its mutant is red there at a `TypeError`. The survival had meant a missing case, not a guard that changes nothing.

### Runs and mutation

The two new cases of `limits.test.ts` were red before the code: 2 failed and 10 passed (executed). `node apps/desktop/scripts/tests-reading.mjs apps/desktop/scripts/limits.mjs apps/desktop/test/limits.test.ts` listed `citations.test.ts`, `file-sizes.test.ts` and `limits.test.ts`. Their run at `74f186a1` passed 36 cases, `pnpm run typecheck` exited 0, and `node apps/desktop/scripts/citations.mjs` from the repository's top exited 0 (executed).

`agentic mutate` ran 12 mutants of one change each over the lister, each alone under `limits.test.ts`, at `74f186a1`, and all 12 were red (executed). They covered:

- each half of the string timer's pattern: the word boundary, the call's open bracket, and `setInterval`;
- the walk of strings for timers, and the code's clock read held to `clock` alone;
- the `child_process` file;
- the name `options`;
- the `index >= 0` guard;
- the `timeout` property;
- the `process` kind's search;
- the seeding of either search.

The mutant without the `child_process` file check, and the one without the guard, were red at a `TypeError` that the removed check had kept from a case's call.

A mutant of `STRING_TIMER` that changed two things at once was replaced by two of one change each. At `c7759a05`, the check that a resolved declaration is a function changed nothing and was removed: a call's resolved signature always has a declaration that takes parameters, and the run over the tree at `74f186a1` exited 0 without it. No guard of this phase's change stood without a mutant.

## The seven files the broad gate skipped, run under their own variables

The inspection at `cb8b789e` withheld partly because seven files of the listing that the broad gate skipped load this work's `hook-times.ts` and `running-case.ts`: `role-session`, `screenshots`, `pane-session`, `launch` and `memory` (`app`), and `pane-memory` and `pane-first-start` (`pty`). Each runs only under a variable of its own. Each file below was run on the code of `81f62c7c`, which `95849de8` follows by a change to `pr.md` alone, in `apps/desktop`, with `OWLERY_CASE_TIMES` naming a file of the crafter's scratch folder (executed). Each record read `ended` `passed`. Each held its cases, the hooks of its setup files and of the file, and its waits, and every hook time was a whole number.

| File | Command | `Test Files` / `Tests` | What ran |
|---|---|---|---|
| `role-session` | `OWLERY_BACKGROUND=1 OWLERY_ROLE_REFUSAL=<role> node scripts/test-in-electron.mjs test/role-session.test.ts`, once for each of `1`, `inspector`, `crafter`, `crafter-build` and `framer` | each `1 passed (1)` / `1 passed \| 5 skipped (6)` | the case that runs the real CLI against a stand-in model, at no cost, once as each role and stage. The five cases under `OWLERY_ROLE_RUN` did not run (below) |
| `pane-memory` | `OWLERY_PANE_MEMORY=1 node scripts/test-in-electron.mjs test/pane-memory.test.ts` | `1 passed (1)` / `1 passed \| 2 skipped (3)` | the stand-in case. The two real-pane cases skip where `OWLERY_PANE_ACCOUNT` is unset |
| `pane-first-start` | `OWLERY_PANE_FIRST_START=1 node scripts/test-in-electron.mjs test/pane-first-start.test.ts` | `1 passed (1)` / `1 passed \| 1 skipped (2)` | the stand-in case. The real-pane case skips where `OWLERY_PANE_ACCOUNT` is unset |
| `screenshots` | `OWLERY_BACKGROUND=1 OWLERY_SCREENSHOTS=1 OWLERY_SCREENSHOT_DIR=<scratch>/shots node scripts/test-in-electron.mjs test/screenshots.test.ts` | `1 passed (1)` / `1 passed (1)` | the one case, its shots written to the scratch folder and not into `apps/desktop/screenshots` |
| `launch` | `OWLERY_BACKGROUND=1 OWLERY_MEASURE_LAUNCH=1 OWLERY_LAUNCH_RUNS=1 node scripts/test-in-electron.mjs test/launch.test.ts` | `1 passed (1)` / `2 passed (2)` | both cases, at one launch and one reset where the measurement's default is 10 each |
| `memory` | `OWLERY_BACKGROUND=1 OWLERY_MEASURE_MEMORY=1 OWLERY_MEMORY_RUNS=1 node scripts/test-in-electron.mjs test/memory.test.ts` | `1 passed (1)` / `11 passed (11)` | each of the 11 scenarios once, where the measurement's default is 3 runs each |

Not run, each because it starts a real session on the person's login and spends the person's usage, as its file's header says, and no case of it runs at no cost:

- `pane-session`, under `OWLERY_PANE_RUN`. Its one case is a real Claude Code pane.
- `role-session`'s cases under `OWLERY_ROLE_RUN`, at `1`, `framer`, `crafter`, `cut` and `proofer`. Each is a real role session.

`launch` and `memory` ran with `OWLERY_LAUNCH_RUNS=1` and `OWLERY_MEMORY_RUNS=1`, so these runs measured nothing a reader should take as a figure. They ran every case form of the two files under this work's setup files.
