# Phase 4: 1796557628-the-daemon-pty-and-process-cases-wait-on-time

## What this phase found

**The frame holds for this phase, with the six places where the build departs from its letter or fills a gap listed below under *Where the frame's letter and the build differ* (read, at `d440a0d61`).** The paths of phase 4's row, *Scope* items 2, 5, 6 (the shared helpers) and 7, H3, H4, H6 and rows A5, A6 and A25 stand where they say: `apps/desktop/scripts/tests-reading.mjs`, `apps/desktop/vitest.config.mts` with the case limit of 20 s of `process` and `pty`, `apps/desktop/test/chain-run.ts#WAIT_MS` and `#until`, the client `until` of `apps/desktop/test/daemon-run.ts` with its 5 s, and `apps/desktop/test/built-app.ts#STATE_MS` and `BuiltApp#until`. `waits.ts` and `running-case.ts` did not stand before this phase.

**The listing names every file of a project for a path its setup or global setup files reach (H6's part for a setup file, row A25).** `apps/desktop/scripts/tests-reading.mjs#setupReading` reads each project vitest resolves, takes its `setupFiles` and `globalSetup` and their import closures, as the listing's own walk follows imports, and names every file of each project whose closure a given path is in or under; `testsReading` adds these to what it printed before. It loads no module to read them.
- Red before the change (executed, at `d440a0d61` with the two new cases uncommitted): `tests-reading.mjs` `fdb795c356b6`, `tests-reading.test.ts` `da919be018a5`. Both new cases failed on an empty list: the fixture of two projects, one with a setup file importing a second module and one with a global setup, and the real repository's `apps/desktop/test/slowed-process.ts`.
- Mutation (executed, at `a40fc3168`): `agentic mutate` over `tests-reading.mjs` with `tests-reading.test.ts`, 6 mutants, 6 red, 0 survived: `setupFiles` dropped, `globalSetup` dropped, no import closure taken, no folder taken, the call removed, every project named. `git hash-object` after was `cf375731466a`, the same as before the call.
- On the real path (executed, at `a40fc3168`): `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/slowed-process.ts` from the top printed 172 files: 95 of `process`, 75 of `pty`, and `citations.test.ts` and `file-sizes.test.ts`, which read the folder by their walk. The suite then held 110 `logic`, 95 `process`, 75 `pty` and 41 `app` files.

**What else the configuration loads, and what the listing names for it (the row of *Alternatives considered* on the other fields, answered here; executed, at `a40fc3168`).** A probe under the scratch folder read the resolved projects:
- `setupFiles`: `process-guard.ts` in `logic`, `reach-guard.ts` in every project, `slowed-process.ts` in `process` and `pty`, and since this phase `running-case.ts` in every project. The listing now names every file of those projects for each of them; for `process-guard.ts` it printed the 110 `logic` files.
- `globalSetup`: `app-build.ts` in `app`. The listing printed 43 files for it, the 41 `app` files and 2 `logic` files.
- The alias that gives `pty-guard.ts` in place of `node-pty`, in `logic` and `process`: vitest's import graph already holds it, and the listing printed 57 files for it (19 `logic`, 38 `process`). H6 needs no part for an alias.
- The root's `reporters`, `scripts/test-times.mjs` and `scripts/test-failures.mjs`: the listing printed 3 files for each, their own cases. A reporter changes no case's result, so no part was built for it.
- `forceRerunTriggers`, which vitest fills with the setup files: the listing already read it (phase 1).

**The modules and their units (row "The names of the units…", left to the build; phases 5 to 12 call them).**
- `apps/desktop/test/waits.ts` exports:
  - `until(find, what, { ms, poll, read, fails })`: it waits for a state.
  - `pause(ms, why)`: it measures time on purpose, and it refuses an empty reason.
  - `described(find)`: the source of a function, which names the wait of a client whose caller gives no words.
  - The type `Wait`.
  - `POLL_MS`, 20.
  - `PAGE_POLL_MS`, 100, the interval of `BuiltApp#until`.
  - It gives on `STATE_MS`, `CASE_LIMIT_RATIO` and `CASE_MS` from `apps/desktop/scripts/state-bound.mjs`.
- `until`'s message is "timed out after `<ms>` ms waiting for `<what>`; the last value read was `<JSON>`". The JSON is `read()`'s where the caller gives `read`, and `find`'s otherwise, cut to its last 3000 characters. Where the caller gives `fails`, that function words the whole message.
- `apps/desktop/test/case-mark.ts` exports `runningCase()`, the type `RunningCase` (`{ name, ended }`) and the store `marks`. `apps/desktop/test/running-case.ts` is the setup file: before each case it wraps the case's function so that each call runs in `marks.run` with a new mark. The mark is set ended in a `finally` once the promise Vitest awaits for the body settles.

**How a wait reads its case's mark (row "How a wait of `waits.ts` and a call of `BuiltApp` read their case's mark…", left to the build).** `until` reads `runningCase()` once, at its call, and checks the mark's `ended` before each read of its state. Once the case has ended, `until` reads nothing more and returns a promise that never settles. It does not throw, so a body that catches errors stops there all the same, and no rejection goes unhandled under the next case.

**Where the frame's letter and the build differ (for the framer's fold).**
- **`STATE_MS` stands in `apps/desktop/scripts/state-bound.mjs`, and `waits.ts` gives it on.** H3 and *Scope* item 5 put it in `waits.ts`. Three things put it there:
  - The configuration imports the limit. Vite's loader of the configuration warned at each run for a TypeScript module that the configuration imports in this package, which is not one of ES modules, so the constants are plain JavaScript (executed: the warnings, then none after the move).
  - The configuration cannot import `waits.ts`. That module reaches `running-case.ts`'s `beforeEach`, and Vitest refuses a hook while the configuration loads ("Vitest failed to find the runner"; executed).
  - The module stands under `apps/desktop/scripts/` beside `layers.mjs`, the configuration's other import, so `scripts/gate-reruns.mjs#HARNESS` reads a change of it as the harness's, as it reads a change of the configuration. Under `test/`, the gate would have rerun a failing file alone after a change of the case limit.

  Every case and helper imports `STATE_MS` from `waits.ts` (read: `git grep -n 'STATE_MS.*from "./built-app"' -- apps/desktop/test` printed nothing at `320d281f2`).
- **The mark's store and its reader stand in `case-mark.ts`, apart from the setup file `running-case.ts`.** H4 names one module. The global setup of `app`, `app-build.ts`, loads `built-app.ts` and with it `waits.ts`. Where `waits.ts` reached the hook, every built-app run stopped with "Vitest failed to find the runner" from `running-case.ts:52` (executed, at `320d281f2`, `built-app-presses.test.ts` and `built-app-navigation.test.ts`, each exit 1 before any case ran). After the split, `waits.ts` imports `case-mark.ts`, which loads nothing of Vitest.
- **`until` takes any bound the caller gives, a shorter one too.** H3 says "bounded by `STATE_MS` unless the caller names a longer bound", and *Scope* item 6 says a wait that names a shorter bound takes `STATE_MS`. The build leaves that to the call sites, which phases 5 and 6 change. A floor in `until` would break these cases, whose fact is the message of a wait that ran out:
  - `built-app-navigation.test.ts`, `app.until("false", "nothing", 300)`;
  - `built-app-presses.test.ts`, its `FAILS_MS`;
  - `daemon-line-comments.test.ts:377`, a wait it catches.
- **Two intervals.** H3 names "the polls' interval". `POLL_MS`, 20, is the interval for a state the case's own process holds. `PAGE_POLL_MS`, 100, is the interval for the built app's page, since each of its reads calls another process. #970 left `BuiltApp#until` at 100, and that interval stands.
- **A case is set ended at its normal end too, and not only at its limit.** H4 says "whether Vitest has ended that case, by its limit or otherwise". A timer the body left reads its case ended after a passing case as well (`running-case.test.ts`, "second-timer").
- **`pause` reads no mark.** A span that measures time ends by itself.

**Each wait this phase moved, and what it became (row "Each wait of the tree and what it became", left to the build; phases 5 and 6 list theirs).**

| Wait as it stood | What it became |
|---|---|
| `chain-run.ts#until`, `WAIT_MS` 20 s, message "timed out" | removed; its 13 calls take `waits.ts#until` with words of their own: `chain-command-cases.ts` 1, `chain-command-stages.test.ts` 3, `gh-stand-in.test.ts` 1, `heavy-run.test.ts` 8, the call with 50 s keeping its 50 s |
| `chain-run.ts#client`'s `until`, `message`, `chain`, `asked` and `startChain`, `WAIT_MS` 20 s, message "timed out; got `<messages>`" | `waits.ts#until` with `STATE_MS` where the caller names no bound; each names what it waited for and reads the client's messages but `headless` |
| `daemon-run.ts#client`'s `until` and `message`, 5 s, message "timed out; got `<messages>`" | `waits.ts#until` with `STATE_MS` where the caller names no bound; each names what it waited for and reads the client's messages |
| `BuiltApp#until`, its own loop at 100 ms | `waits.ts#until` with `PAGE_POLL_MS` and `fails` for its own message, which is unchanged |
| `built-app.ts#STATE_MS` | removed; 22 importers take it from `waits.ts` |
| the case limit of 20 s of `process` and `pty` | `CASE_MS`, 60 s, twice `STATE_MS` |

**Each new case was seen red, by a mutant or before its change (executed).** `agentic mutate` ran from the top under `caffeinate -s -i` with `OWLERY_BACKGROUND=1`, `--cwd apps/desktop`. `git hash-object` after each call matched the hash before it.

| Unit, at | Cases | Mutants | Result |
|---|---|---|---|
| `test/waits.ts` `5ebc67d5c08d`, at `d762cd79a` | `test/waits.test.ts` | the ended check removed; the default bound 20 s; the last value from `find` in place of `read`; `fails` ignored; the reason's refusal removed; the interval fixed to `POLL_MS`; `last !== undefined` made truthiness; `POLL_MS` 5 | 8 red of 8 |
| `test/running-case.ts` `97a77eb6bff1`, at `fc7469694` | `test/running-case.test.ts test/waits.test.ts` | the body run outside `marks.run`; the end not set; the wrap not set; the case's `name` in place of `fullName` | 4 red of 4 |
| `vitest.config.mts` `1119518de6dd`, at `f0fa6dfd8` and `6c6a918b6` | the same two files; `running-case.test.ts` for the last | `running-case.ts` out of the setup files of `process`, of `pty` and of `logic`; no limit for `process`, for `pty` | 5 red of 5, after the run at `d762cd79a` that two survived |
| `scripts/state-bound.mjs` `e2049784995` (as `test/state-bound.mjs` before `320d281f2`, the same values) | `test/waits.test.ts` | `CASE_MS` = `STATE_MS`; the ratio 1; `STATE_MS` 20 s | 3 red of 3, at each path |
| `test/chain-run.ts` `009cd2e25b92`, at `d762cd79a` and `599948590` | `test/chain-run.test.ts` | the default of `until`, `message`, `asked`, `chain` and `startChain` 20 s; the chain's words | 7 red of 7, after the run at `d762cd79a` that `asked`'s default survived |
| `test/daemon-run.ts` `bae71ee60746`, at `d762cd79a` | `test/waits.test.ts` | no `read`; the default 5 s; the message's words | 3 red of 3 |
| `test/waits.ts#described`, at `d762cd79a` | `test/chain-run.test.ts` | the cut at 3 characters | 1 red of 1 |

The two survivors were fixed as follows:
- The mutants that took `running-case.ts` out of the setup files of `process` and `pty` survived. Both fixtures imported the module at file level, so its `beforeEach` stood in the file all the same. `f0fa6dfd8` makes the fixtures load it within a case's body. `6c6a918b6` adds a `logic` file to the fixture.
- The mutant of `asked`'s default survived, because the case pinned the default of `message` alone. `599948590` pins the default of each wait.

`built-app.ts`'s `until` had no mutation run: its cases are built-app files, and the files that pin its message and its bound ran green (below). No case loads `waits.ts` from a global setup, so nothing guards the split of `case-mark.ts` but the built-app run itself.

**The phase's runs (executed).** Each run was in `apps/desktop`, under `OWLERY_BACKGROUND=1 caffeinate -s -i`, one at a time, after `uptime` and `pgrep -fl "gate.mjs|test-in-electron"` showed no other suite run.
- The phase's own files, `node scripts/test-in-electron.mjs test/tests-reading.test.ts test/waits.test.ts test/running-case.test.ts test/chain-run.test.ts`, passed at `320d281f2`. `waits.test.ts`, `running-case.test.ts` and `chain-run.test.ts` passed again at `fc7469694`, with `citations.test.ts`.
- The listing's files for the phase's paths, at `599948590`. The listing printed 133 files in all for `waits.ts`, `chain-run.ts`, `daemon-run.ts`, `built-app.ts`, `fixture-projects.ts`, `tests-reading.mjs` and `state-bound.mjs`: 2 `logic`, 25 `process`, 65 `pty` and 41 `app`. The 92 that are not `app` files ran in one launcher run, `node scripts/test-in-electron.mjs <files>`, in 229.7 s. 90 files passed and 2 failed, 1368 cases passed and 2 failed:
  - `citations.test.ts`: four comments cited `waits.ts#STATE_MS` and `waits.ts#CASE_MS`, which `waits.ts` only exports from another module. They now cite `state-bound.mjs`.
  - `gate-reruns.test.ts`: its fixture copied the configuration without the module it now imports. It now copies the module, and `scripts/suite-reads.mjs` names it as the module's reader.

  After `320d281f2`, `citations.test.ts`, `gate-reruns.test.ts`, `file-sizes.test.ts`, `layers.test.ts` and the four files above passed: 8 files and 64 cases. For `running-case.ts`, `case-mark.ts` and `scripts/suite-reads.mjs`, the listing names every file of every project: 323 files. That run is the broad gate's (`gaps.md` *Not verified*).
- At `fc7469694`, the phase's last code commit, the same 92 files ran again in one launcher run: 92 files and 1370 cases passed in 226.9 s, exit 0.
- `daemon-run.ts`'s and `chain-run.ts`'s heaviest readers ran once with `OWLERY_TEST_SLOW=1`, at `fc7469694`, through `node scripts/test-in-electron.mjs test/daemon.test.ts test/chain-start.test.ts`. 80 cases passed, exit 0. `daemon.test.ts` took 16.5 s and `chain-start.test.ts` 226.4 s; this phase did not run `chain-start.test.ts` at full speed for a ratio.
- `built-app-presses.test.ts` and `built-app-navigation.test.ts` pin `BuiltApp#until`'s bound and message. Each ran alone through `node scripts/test-in-electron.mjs test/<file>`, at `fc7469694`. At full speed, 14 cases passed in 23.2 s and 4 cases in 42.5 s. With `OWLERY_TEST_SLOW=1`, 14 passed in 27.1 s and 4 in 45.7 s. Each run exited 0. The other 39 `app` files go to the broad gate (`gaps.md` *Not verified*).
- `pnpm run typecheck`: exit 0 at `fc7469694`.

**Sizes (for the proofer).** `node scripts/file-sizes-notice.mjs --grew d440a0d61` names `apps/desktop/test/work-item-form.test.ts`: 813 lines, against 812 at the base. It grew by one line, the import of `STATE_MS` from `waits.ts` beside its import from `built-app.ts`. `chain-run.ts` went from 493 to 482 lines, `daemon-run.ts` from 437 to 431 and `built-app.ts` from 660 to 649 (G9's counts).

**Vitest 4.1.12's `TestRunner.setTestFn` is its `getFn` (read: `vitest/dist/runners.d.ts:58`).** `vitest/suite` prints a warning of its deprecation for each file that imports it. So `running-case.ts` loads `@vitest/runner` from vitest's own install. An upgrade of vitest that moves those functions stops every run at the setup file, with the error the module throws when it finds no function for a case.
