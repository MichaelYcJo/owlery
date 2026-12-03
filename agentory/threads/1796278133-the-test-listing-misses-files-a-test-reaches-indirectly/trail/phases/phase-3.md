# Phase 3: 1796278133-the-test-listing-misses-files-a-test-reaches-indirectly

## What this phase found

**The frame holds for phase 3, with the departures below.** Each file and name that *Scope* items 7 and 8, H1, H5, S6 and S9 state was read at `6cdba780`, and each stood as phase 2 left it. `frame/questions.md` Q1 and Q2 are open, and the build takes their defaults (a). The measuring run's list was short enough for one phase, so no part of it is deferred, and the refusing arm lands in this phase.

### The measuring run's list (S9)

The file the orchestrator handed over holds 698 distinct lines of H5 over 14 test files: 687 reads and 11 starts, naming 328 distinct paths. `frame/plan.md` *Judgments of the run* counts 681 reads and 17 starts for the same file; a count of the file's second column gives 687 and 11. Each line is listed below by its test file, the place its path falls under, and the declaration this phase made for it.

| Test file | Lines | Paths it reaches, by the place each falls under | Declared as |
|---|---|---|---|
| `citations.test.ts` | 306 reads | `apps/desktop/src` 221, `apps/desktop/role-bundle` 30, `pr-check` 22 (its `lib/*.py`, `skills/code-review`, `skills/settle`, `.github/scripts`, `LICENSE`, `README.md`, the folder itself), `apps/desktop/scripts` 12, `scripts` 7 (the folder and six scripts), `apps/desktop/measurements` 6, `.github` 6 (the folder, `scripts/rerun-unstarted.mjs`, four workflows), `apps/desktop/build.mjs` 1, `apps/desktop/vitest.config.mts` 1 | each place of `CASE_READS`, read whole by the case, through `ownPath` and `WALK_READERS` (A18 below) |
| `file-sizes.test.ts` | 221 reads | `apps/desktop/src` 221 | each folder of `FOLDERS`, through `ownPath` and `WALK_READERS` |
| `role-bundle-app.test.ts` | 47 reads, 1 start | `apps/desktop/role-bundle` 47; the start of `apps/desktop/build.mjs` from `built-app.ts`'s `buildInto` | `apps/desktop/role-bundle`; `apps/desktop/build.mjs`, declared in `built-app.ts` |
| `role-bundle.test.ts` | 47 reads | `apps/desktop/role-bundle` 47 | `apps/desktop/role-bundle` |
| `themes.test.ts` | 38 reads | `apps/desktop/src/renderer` 38 | `apps/desktop/src/renderer` |
| `role-bundle-review.test.ts` | 8 reads | `apps/desktop/role-bundle` 8 | `apps/desktop/role-bundle` |
| `screenshots.test.ts` | 7 reads | `apps/desktop/role-bundle` 7, through `screenshots-scene.ts` | `apps/desktop/role-bundle`, declared in `screenshots-scene.ts` |
| `screenshot-command.test.ts` | 7 reads | `apps/desktop/role-bundle` 7, through `screenshots-scene.ts` | the same |
| `tests-reading.test.ts` | 8 starts | the listing started with `.github/workflows/check.yml`, `apps/desktop/src` 2, `apps/desktop/vitest.config.mts`, `docs/architecture.md`, `docs/design.md`, `pr-check/lib/small_change.py` and `scripts/gate.mjs` | each path through `ownPath`, or through `ownFile` where `SUITE_READS` names the document |
| `gate-reruns.test.ts` | 4 reads | three scripts under `apps/desktop/scripts` it copies, and `apps/desktop/vitest.config.mts` | each path through `ownPath` |
| `records-place-config.test.ts` | 1 read | `agentory/config.json`, which `heavyCommandsOf` opens | `ownFile` |
| `records-place-workflow.test.ts` | 1 read | `.github/workflows/owlery-inspection.yml` | `ownPath` |
| `test-failures.test.ts` | 1 start | `apps/desktop/scripts/test-in-electron.mjs`, the launcher it starts | `ownPath` |
| `reach-guard.test.ts` | 1 start | `docs`, which the fixture run's inherited `OWLERY_INHERITED` named | none: the variable now names `apps/desktop/vitest.config.mts`, which the file declares |

### Decisions the build took, each with its grounds

- **Where `FOLDERS` and `CASE_READS` are joined to the map** (`frame/plan.md` A18, left to the build). `scripts/suite-reads.mjs` exports a third map, `WALK_READERS`, built from `FOLDERS` of `scripts/file-sizes.mjs` (each read by `file-sizes.test.ts`) and `CASE_READS` (each read by `citations.test.ts`). `ownPath` admits a place of `PATH_READERS` or of `WALK_READERS`. The listing reads `WALK_READERS` as its `within` default, where phases 1 and 2 kept `OWN_WITHIN` of its own, so a path under a walked place names the case that walks it and the listing follows no import closure from it. `CITING` and `CASE_READS` moved out of `apps/desktop/scripts/citations.mjs`, which imports `typescript`, into `apps/desktop/scripts/citing.mjs`, which imports nothing. So `suite-reads.mjs` stays free of imports that need a package, as *Scope* item 2 and A18's cell require. The reader is the proofer.
- **Which place each listed reach declares** (`frame/plan.md` A21, left to the build).
  - `apps/desktop/role-bundle` as one folder for each of its readers in the list, as phase 2 judged for G2's sample: the cases read many files under it.
  - `apps/desktop/src/renderer` for `themes.test.ts`, which walks the renderer's style sheets.
  - `apps/desktop/build.mjs` in `built-app.ts`'s `buildInto`, the helper that starts it, with the helper among its readers (*Scope* item 5). The cost: each test file that imports `built-app.ts` (32 by the listing) now also imports `own-repository.ts`, so a change of `scripts/suite-reads.mjs` lists 84 test files at HEAD, where it listed 51 at `6cdba780`.
  - `tests-reading.test.ts` declares every repository path it hands the listing, through a helper `handed` that calls `ownFile` where `SUITE_READS` names the path and `ownPath` otherwise. The cost: that file, which takes about a minute, is listed when any of those paths changes.
  - The reader of each is the proofer.
- **The refusing arm keeps its state on `globalThis`, under a symbol, and every setup wraps again.** Phase 2's note to this phase said each test file runs in a process of its own, so module-level state would do. S6 says a declaration does not admit another test file's act "whether the two run in one process or in two", and a probe run with `--no-isolate` showed that vitest runs each setup file again per test file in one process while shared modules keep their state. So each wrapper judges against the state of the test file that runs, and against the places declared since that file began (`from`). A branch that wrapped once per process was not built: no case could tell it from wrapping again, so a mutant of it would survive. The reader is the proofer.
- **A refusal the case's own code caught still fails the case.** The guard throws before the act with S6's sentence, and an `afterEach` fails the case with each sentence its failure does not already hold. A read that reports its error to a callback or a stream, such as `cp`, `copyFile` or `createReadStream`, would otherwise pass. Judged against S6, which says the case fails.
- **The sentence names the test file, the path, `ownPath` and `ownFile`, and what to do.** It reads: "`<file>` reads `<path>` of this repository, and no place that ownPath or ownFile of apps/desktop/test/own-repository.ts returned in its run is that path or a folder above it. Take the path from ownPath, or from ownFile for a document scripts/suite-reads.mjs names, with the file that takes it among the readers of its place there, so the listing of the test files that read given paths names `<file>`." A start reads "starts a process that names" in place of "reads". Judged against S6 and *Scope* item 7.

### Departures from the frame

- **S1's example and G1's account of `apps/desktop/scripts/citations.mjs` no longer hold.** S1 says that in this tree `citations.mjs` lists `tests-reading.test.ts` and `gate-reruns.test.ts`, and G3 says the listing loads TypeScript's parser through `citations.mjs`. After the move above, `tests-reading.mjs` imports `import-closure.mjs`, which imports `typescript`, and no longer imports `citations.mjs`. So the listing given `citations.mjs` names `citations.test.ts` alone, and given `import-closure.mjs` names `citations.test.ts`, `gate-reruns.test.ts`, `import-closure.test.ts`, `repository-gate.test.ts` and `tests-reading.test.ts`. The S1 case of `tests-reading.test.ts` now expects `import-closure.mjs` in that place. *Scope* item 1 also says the listing keeps `SIZE_CASE` and `CITATIONS_CASE`, which `WALK_READERS` replaced, *Scope* item 2 says one map holds every place a case reaches by its path, where `WALK_READERS` is a second map beside `PATH_READERS`, and phase 2's record names the listing's `OWN_WITHIN`, which is gone. The orchestrator owns the frame's text.
- **A change of `scripts/file-sizes.mjs` or `apps/desktop/scripts/citing.mjs` lists 84 test files.** `own-repository.ts` imports `suite-reads.mjs`, which now imports both, so every importer of the helper is listed. At `6cdba780` the listing gave 6 files for `scripts/file-sizes.mjs`. The listing errs toward more files, which *Scope* item 1 allows; the cost is run time at a change of either file.
- **The refusing arm landed in `7a1e4c60`, and three commits that change no guard follow it.** *Scope* item 8 and `frame/plan.md` *Operational impact* say the last commit removes the recording arm. `bcd0c06d` adds the check that a refused copy leaves no copy, which holds the throw before the act, `0475c6ef` adds a case a surviving mutant showed missing (below), and `7464e6db` fixes a comment's wrap and a blank line the read of the range found.
- **A path the measuring run did not reach is not declared.** `records-place-workflow.test.ts` reads `.github/workflows/owlery-seal.yml` where it exists, and no `seal/` folder stands in the tree, so no run reached it. `test-failures.test.ts` names its reporter by a built path inside the configuration text of a fixture, which the fixture's vitest loads, and which the guard of the outer run does not see.

### What the cases hold, and how each was seen red

`apps/desktop/test/reach-guard.test.ts` holds nine cases: the four pure cases of `reachOf` and the configuration case, kept from phase 2, and four cases of the refusing arm in place of the six of the recording arm (S11's removal, `frame/design.md` *Removals*). The fixture files run through the configuration's own projects in a vitest of their own, in three runs at once.

- `reads.test.ts` (layer `logic`): one case per read, 26 in all, each a function `frame/plan.md` A20's list wraps or one that reads through it (`createReadStream`, `cpSync`, `cp`, `globSync`, `require`, a URL, a `Buffer`), and one whose own code catches the refusal. Each must fail once with the sentence. No copy is made. A write-only open passes.
- `starts.test.ts` (layer `process`): one case per start, 10 in all: an argument, a path relative to the start's `cwd`, a part of a changed environment value, `exec`, `execSync`, `fork`, the promised `execFile`, and a command that is a repository path.
- `pty.test.ts` (layer `pty`): one refused read.
- `admitted.test.ts` (layer `process`): two cases that pass. They read and start with a declared folder and file, a path under a declared folder, an excluded root, a `node_modules` path, the top, a path outside it, a missing path, the folder a start runs in and `.` there, and a variable the run inherits unchanged. The promised `execFile` still resolves to the process's output.
- Two pairs of files, one declaring and reading `apps/desktop/vitest.config.mts`, the other reading it after: once in two processes (`--maxWorkers=1 --no-file-parallelism`) and once in one (`--no-isolate` added). In each, the second file fails with the sentence. Each file writes its process id, and the case checks one process against two and that the declaring file ran first.

Against the recording arm of `f000a98e`, with the new cases, 3 of the 9 failed: the reads, the starts and the per-file declaration. The admitted case and the five kept cases passed.

`agentic mutate` ran over `apps/desktop/test/reach-guard.ts` with `--tests "node scripts/test-in-electron.mjs test/reach-guard.test.ts --bail=1"`.

- At `bcd0c06d`: 10 mutants, 9 red and 1 survived. Red: the throw removed, the sentence's note removed, the `afterEach` failure removed, its filter of shown sentences removed, the `from` slice removed, the environment's comparison with the starting values removed, the `cwd` skip removed, the base fixed to the process's folder, and `syncBuiltinESMExports` removed. The survivor dropped the judging of `execFile`'s promised form; `0475c6ef` adds the case of the promised start that passes, which holds it. Then the promised form removed, and left unwrapped, were each red (2 of 2).
- At `0475c6ef`: 25 mutants, each entry of `FS_READS`, `PROMISES_READS` and `STARTS` removed, each flag check made always true, and the command dropped from a start's targets: 25 red.

Earlier in the phase, before the arm changed:

- Over `own-repository.ts` at `2d5f8420`: `ownPath` without `WALK_READERS` was red.
- Over `scripts/suite-reads.mjs` at `2d5f8420`: each of the two joins into `WALK_READERS` removed was red (2 of 2).
- Over `apps/desktop/scripts/tests-reading.mjs` at `2d5f8420`: the `within` default of `readersReached` and of `testsReading` removed each survived, since no case asked the listing for a walked path with no map given. `59cfc7bc` adds `apps/desktop/src/shared/protocol.ts` to the S1 case's expectations, naming `file-sizes.test.ts` and `citations.test.ts`; both mutants were then red (2 of 2).
- `apps/desktop/scripts/citing.mjs` is a move of `CITING` and `CASE_READS`, with no case of its own. `git grep -n -e 'export const CITING' -e 'export const CASE_READS' -e 'from "./citations.mjs"' -- . ':!agentory/threads/'` at HEAD prints the two lines of `citing.mjs` alone, and `citations.test.ts` passes at the new path.

### Runs, at the head each names

- At `f000a98e`, with the recording arm still in place and `OWLERY_REACHES` set, `node scripts/test-in-electron.mjs` over the 11 test files the declarations changed passed 142 cases and wrote no line. The three `app` files of the list, `role-bundle-app`, `screenshots` and `screenshot-command`, ran with `OWLERY_BACKGROUND=1` and wrote no line (13 passed, 1 skipped). The same run of `reach-guard.test.ts` alone wrote its `docs` line, the control.
- The phase-boundary set at `0475c6ef`: `node apps/desktop/scripts/tests-reading.mjs` ran from the top for the 22 paths changed since `6cdba780` and listed 84 files. The 58 of layers `logic`, `process` and `pty` ran in one command in `apps/desktop`, `node scripts/test-in-electron.mjs <the 58 files>`, under the refusing guard, and passed: 58 files, 968 cases. The set holds `reach-guard.test.ts` and each test file the phase changed.
- `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop` at `0475c6ef`, under the refusing guard: 25 files passed and 3 skipped, 277 cases passed and 11 skipped. It holds the 26 `app` files of the listed 84.
- `pnpm run typecheck` in `apps/desktop` at `0475c6ef`: exit 0.
- `7464e6db`, the phase's last commit, rewraps a comment of `apps/desktop/scripts/tests-reading.mjs` and drops a blank line of `reach-guard.test.ts`, and changes no code. At it, `node scripts/test-in-electron.mjs test/reach-guard.test.ts` passed 9 cases and `pnpm run typecheck` exited 0.
- On the real path, `reach-guard.test.ts` runs its fixture files through the configuration's own projects (S6). Its run in the set above is that run.

### Further places that name what this phase changes

`git grep -n -e OWLERY_REACHES -e "recording arm" -e "records each reach" -- . ':!agentory/threads/'` at `0475c6ef` printed nothing (exit 1), so no file outside the records names the removed arm. The same search for `OWN_WITHIN` printed nothing, and `git grep -c -e OWN_WITHIN 6cdba780 -- apps/desktop/scripts/tests-reading.mjs` counted 4, the positive control. No document under `docs/` names the guard, and `frame/design.md` *Rule changes* writes the rule at settle.

### Files past 500 lines

`apps/desktop/test/role-bundle.test.ts` stands at 844 lines and `apps/desktop/test/built-app.ts` at 667. Each grew by one line in this phase.
