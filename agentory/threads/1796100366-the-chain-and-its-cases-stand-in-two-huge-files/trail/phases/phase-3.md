# Phase 3: 1796100366-the-chain-and-its-cases-stand-in-two-huge-files

## What this phase found

### The frame read against the commit the phase began at

The phase began at `9a555f48`. `git diff --stat 0a04142a 9a555f48 -- apps docs scripts` prints nothing (executed), so the code phase 2 left is the code this phase built on. `apps/desktop/test/chain.test.ts` at `9a555f48` is byte for byte the file at `39d33ea2` (`cmp`, executed), so its groups are the base's groups of G10. H3's rows for the five files of this phase name groups that each stand whole at the top level of `chain.test.ts`, so no group of this phase is divided between two files and no file repeats a group's opening (*Scope* item 4).

H3's row for `chain-routing.test.ts` lists its groups in another order than the base. The file keeps the base's order, *a question of a model in the batch (`modelQuestions`)*, then *the routing a first start writes*, then *the route question a pane puts (`routeQuestions`)*, as every file of this phase does. H3 fixes which groups a file holds and not their order, and the base's order keeps each group's neighbours for `git diff --color-moved`.

### The layer each file names

Each of the five files names `// layer: logic` (*Scope* item 5, `docs/testing.md` *The layers*). `logic` is the lightest layer, and its guard throws at each starter of `node:child_process`, so a case that started git or another process would fail. Each file passed under that layer (the run below). The cases import helpers of `test/chain-run.ts`, which imports `Daemon`. The import loads no process, and the helpers the five files call build text alone.

For S9, `chain-store.test.ts` imports `chain/says.ts`, `chain/store.ts`, `chain/answers.ts`, `shared/protocol.ts` and the name `NAME` of `test/chain-run.ts`, and no stand-in. Its cases call the store's readers with values, under the `logic` guard (read, and executed by the run below).

`chain.test.ts` keeps `// layer: pty`, since its groups that start a `Daemon` stay in it until phase 4.

### The choices left to the build

- **Row 21, the constants several test files read.** Each file repeats the lines of `chain.test.ts`'s head that its groups read, with their comments: `HEAD` in `chain.test.ts`, `chain-prompts.test.ts`, `chain-answers.test.ts`, `chain-routing.test.ts` and `chain-store.test.ts`; `WORKTREE` in `chain-prompts.test.ts` and `chain-orchestrator.test.ts`; `REVERSAL` in `chain.test.ts` and `chain-prompts.test.ts`; `NO_RUNS` and `NO_RUNS_LINES` in `chain-prompts.test.ts` alone. Each is one to eight lines, and no helper file was written. `chain.test.ts` keeps the head lines its own groups read, and `WORKTREE`, `NO_RUNS` and `NO_RUNS_LINES` left it.
- **Row 20, how the lines moved.** A script copied each top-level statement's lines, its comment included, as TypeScript's parser bounds them. Phase 1's `analyze.cjs` lists the statements of `chain.test.ts` with the statements and imported names each reads. A file holds the groups the assignment gives it and the head statements those groups read. The base's import lines keep their order and spelling, filtered to the names a file reads; a line whose kept names are all types is written `import type`, as phase 1 wrote the modules' lines. Two statements that stood next to each other at the base keep the base's text between them, and others are separated by one blank line. The script regenerates `chain.test.ts` too, from the base, with the groups it keeps. The statement `afterEach(…)` reads `cleanups` and nothing reads it, so the assignment names it for `chain.test.ts`. The scripts stand in this phase's scratch directory, `phase-3/` under the work item's name: `split_tests.py`, `assign-3.json` and `compare_s3.py`.
- **Row 23, the opening comments.** Each of the five files opens with a comment that names what it holds. `chain.test.ts`'s opening comment is rewritten to name what it still holds and the five files that hold the rest. The read of the range found that the comments of `chain-store.test.ts` and `chain-routing.test.ts` left out a subject their cases hold: the sentences a chain says of its stages and of what it waits for, and the route a pane's environment names. `342faf78` adds each.

### Departures from the frame

- **`chain.test.ts` imports the modules by their own paths in this phase.** *Alternatives considered* row 15 has every test file of H3 import the modules its cases read. `chain.test.ts`'s import lines had to change in this phase anyway, to drop the names only the moved groups read. So the script re-points them now, by the module `chain.ts` re-exports each name from, and phase 4 only filters them. The plan gives `chain.test.ts`'s final form to phase 4 and does not say which phase re-points its imports.

### The proof of the move

The phase adds no behaviour: every group moved with its title, options and body unchanged. So, by the row *Names or places only* of the plugin's `skills/verify/SKILL.md` *The narrow command still has to be able to fail*, no case was written and no `agentic mutate` ran. The old path keeps its name (H3), and the census of that row is the two comparisons below. Each ran at `378301e2` (executed):

- **S3, the comparison of the moved groups.** `compare_s3.py` looks for each of the 30 top-level statements of `chain.test.ts` at `39d33ea2` that are not imports, its lines with its comment, as one block of lines in `chain.test.ts` and the five files. It then names every line of the six files that is not blank, a layer line, an opening comment, an import line or a line of such a block. It printed `statements 30, placed 30, departures 0`, and exit 0. Shown red: on a copy of the six files with `chainRead(null, 9)` changed to `chainRead(null, 8)` in `chain-store.test.ts`, it printed `UNIT [… "a chain as the store reads it" …] found 0 times` and that group's lines as other lines, and exit 1.
- **S2 for the six files.** The listing of `frame/questions.md` Q1, run over the six files, gives 209 names: 115 in `chain.test.ts`, 18 in `chain-prompts.test.ts`, 20 in `chain-orchestrator.test.ts`, 22 in `chain-answers.test.ts`, 18 in `chain-routing.test.ts` and 16 in `chain-store.test.ts`. Sorted with `LC_ALL=C sort`, they are the 209 names of `chain.test.ts` in phase 1's listing of the base: `cmp` printed nothing, and both lists hash to `81810a70c9dabb2834302efc98191d0177f6d7cf7fe07a4e5c5cb0957c9c3591` (`shasum -a 256`).
- **S5.** `wc -l` gives `chain-prompts.test.ts` 356 lines, `chain-orchestrator.test.ts` 379, `chain-answers.test.ts` 248, `chain-routing.test.ts` 380 and `chain-store.test.ts` 173. At `342faf78`, `chain-routing.test.ts` stands at 381 lines. `chain.test.ts` stands at 2,631 lines, down from 4,168, and phase 4 cuts its groups that start a `Daemon`.
- **S1, the paths so far.** `git diff --stat 39d33ea2..HEAD` names `chain.ts`, the ten files of `chain/`, `chain.test.ts`, the five files of this phase and this work item's records, and no other path.

The runs of the phase's *Verified by* cell, at `378301e2` (executed):

- `pnpm run typecheck` in `apps/desktop`: exit 0.
- `node apps/desktop/scripts/tests-reading.mjs` over the six test files listed those six files and no other.
- `node scripts/test-in-electron.mjs` in `apps/desktop` on the six files and `test/layers.test.ts`, in one command: `Test Files 7 passed (7)`, `Tests 215 passed (215)`, exit 0. `test/layers.test.ts` is the test file of `test/` that reads the folder's layer lines through `scripts/layers.mjs`, which the suite's configuration also reads at every run. The reporter named `test/chain.test.ts` past the `pty` layer's budget, at 111.6 s of 60 s. The run waited 187 s for the machine behind another worktree's runs, and a time alone meets no budget (`docs/testing.md` *The budget*). The five files of the `logic` layer took 2.5 s together.

At `342faf78`, which changes the two opening comments alone (executed): `compare_s3.py` printed `statements 30, placed 30, departures 0`, and exit 0; `pnpm run typecheck` exit 0; `node scripts/test-in-electron.mjs test/chain-store.test.ts test/chain-routing.test.ts`: `Test Files 2 passed (2)`, `Tests 34 passed (34)`, exit 0.

The phase changes no source file, so it owes no run of the built-app files, and none ran (`docs/testing.md` *The runs of a work item*).

### The `check:` lines of `docs/`

Lines of `docs/` name `apps/desktop/test/chain.test.ts` for rules whose cases this phase moved to the five files (G11). Each still names a file that stands. Re-pointing them is not this work item's, by *Alternatives considered* row 16.

### What the next phase needs

- `chain.test.ts` holds, in base order, the head lines its groups read, *the step a chain owes*, *what a chain does before a fix pass*, *the order after the person's change of the route in the work item's view*, *a work item's chain* and *the person's change of the route in the work item's view, as the work item's chain meets it*.
- `split_tests.py` takes an assignment of the base's top-level statements, by the indexes of `units.json` in this phase's scratch directory. It does not divide a group. Phase 4 divides *a work item's chain*, so its files each repeat that group's opening and closing line (*Scope* item 4), which the script does not write and `compare_s3.py` does not allow as yet.
