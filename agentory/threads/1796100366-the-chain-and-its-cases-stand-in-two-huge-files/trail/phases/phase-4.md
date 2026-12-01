# Phase 4: 1796100366-the-chain-and-its-cases-stand-in-two-huge-files

## What this phase found

### The frame read against the commit the phase began at

The phase began at `8f1871f8`. `git diff --stat 342faf78 8f1871f8 -- apps docs scripts` prints nothing (executed), so the tree phase 3 left is the tree this phase built on. `apps/desktop/test/chain.test.ts` at `8f1871f8` holds the groups phase 3's record names, and its statements are the base's statements byte for byte (the comparison below).

Two parts of the frame do not hold as stated.

- **The group *a work item's chain* holds 22 cases of its own, not three.** `frame/design.md` *Grounding* G10 and H3's row for `chain-start.test.ts` say "three cases of its own". TypeScript's parser, run over the group's callback by this phase's `analyze4.cjs`, lists 22 calls of `it(` among its 33 statements at `39d33ea2` and at `8f1871f8` (executed): three before *the build stage (#54)*, sixteen between *the frame stage (#52)* and *a stage that fails or is stopped*, and three after *a chain that starts again from the records*. H3's row gives the group's own cases to `chain-start.test.ts`, and the build placed all 22 there.
- **H3's row for `chain-start.test.ts`, built as stated, makes a file past 1,000 lines.** With the 22 cases, *a stage that fails or is stopped*, *a start that is refused* and *a chain that starts again from the records*, `split4.py` writes the file at 1,248 lines (executed), against S5 and #532 *Done when*. The frame states no rule for a further cut of a file cut from `chain.test.ts`. It states one for `chain-handover.test.ts` and `role-bundle.test.ts` (H3, and *Alternatives considered* row 22). This is a gap of the frame, and the build filled it as the next section says.

### The gap filled: `chain-start-stopped.test.ts`

The build moved *a stage that fails or is stopped* and *a start that is refused* into a sixth file, `apps/desktop/test/chain-start-stopped.test.ts`, under the group's repeated opening and closing lines. The name follows H3's pattern for a further cut, `<file>-<word>.test.ts`. Both groups test a chain that stops before its route ends. With them out, `chain-start.test.ts` stands at 735 lines and `chain-start-stopped.test.ts` at 535, so no file of the phase stands past 800 and S5 names none. Moving *a start that is refused* alone would leave `chain-start.test.ts` at 815 lines (executed, `split4.py` with that assignment).

Judged against: `frame/design.md` S5 and H3, `frame/plan.md` *Alternatives considered* row 22, and the plugin's `skills/implement/SKILL.md` *The frame is judged before it is built to*. Who reads the result: the orchestrator, which sends the gap to the framer as a decision for H3's table, G10 and S1's list of paths; the work item that re-points the `check:` lines of `docs/` (*Overlap with the release*, the bound part's row), which reads H3's table to find each rule's cases.

The overlap row for the daemon's part says that `apps/desktop/test/daemon-work-items.test.ts` names `chain.test.ts` in a comment for the rows of a refused start, and that this part moves them to `chain-start.test.ts`. The group *a start that is refused* now stands in `chain-start-stopped.test.ts`, so a re-pointed comment names that file. The comment is that part's file, and this phase does not touch it.

### The layer each file names

- `chain.test.ts` names `// layer: logic` (*Scope* item 5). Its three groups call `stepOwed`, `gateBefore`, `passedBefore`, `routingText`, `changedInView` and the record readers with values, and start no process. Its 31 cases passed under the `logic` guard (the run below).
- `chain-start.test.ts`, `chain-start-stopped.test.ts`, `chain-build.test.ts`, `chain-frame.test.ts` and `chain-route-change.test.ts` name `// layer: pty`. Each case starts a `Daemon` through `standing` or `client` of `test/chain-run.ts`, which the `process` layer does not allow (`docs/testing.md` *The layers*).

### The choices left to the build

- **Row 20, how the lines moved.** `analyze4.cjs` lists the top-level statements of `chain.test.ts` at `8f1871f8`, and the statements inside the callback of *a work item's chain*, each with its attached comment and the statements and imported names it reads. `split4.py` writes each file from an assignment: the top-level statements a file's statements read, the `afterEach` that empties `cleanups` wherever `cleanups` is read, and its groups. Where a file takes statements of the divided group, it holds the group's opening lines, which are its attached comment and the line that opens its callback, then those statements with the group-level statements they read, then the group's closing line (*Scope* item 4). Statements keep the file's order, two statements next to each other keep the text between them, and others are separated by one blank line. Import lines keep their order and spelling, filtered to the names a file reads. The scripts stand in this phase's scratch directory, `phase-4/` under the work item's name: `analyze4.cjs`, `split4.py`, `assign-4.json` and `compare_s3_4.py`.
- **Row 21, the constants several test files read.** Each file repeats the head lines its groups read, with their comments: `cleanups` and its `afterEach` in the five `pty` files; `builtWork` in each of them but `chain-start-stopped.test.ts`; `HEAD` and `NOTHING` in `chain.test.ts`, `chain-build.test.ts` and `chain-frame.test.ts`; `baseAt` and `NO_LISTING` in `chain-build.test.ts` alone; `verdict` and `REVERSAL` in `chain.test.ts` alone. Of the divided group's own constants, `ended` stands in `chain-start.test.ts`, `chain-build.test.ts` and `chain-frame.test.ts`, and `passed`, `opened`, `recordAt` and `VERDICT_COMMIT` in `chain-start.test.ts` alone. No helper file was written.
- **Row 23, the opening comments.** Each new file opens with a comment that names what it holds and how its cases reach the daemon. `chain.test.ts`'s opening comment is rewritten to name the three groups it keeps and the files that hold the rest. The read of the range found that the first comments of `chain.test.ts` and `chain-start.test.ts` named less than their cases call and hold: `chain.test.ts`'s cases call record readers beside the order, and `chain-start.test.ts`'s cases also check what the chain commits between stages. `c62a9bae` rewrites each.

### The proof of the move

The phase adds no behaviour: every case moved with its name, options and body unchanged. So, by the row *Names or places only* of the plugin's `skills/verify/SKILL.md` *The narrow command still has to be able to fail*, no case was written and no `agentic mutate` ran. The old path keeps its name (H3), and the census of that row is the two comparisons below. Each ran at `c62a9bae` (executed):

- **S3 for the whole of `chain.test.ts`.** `compare_s3_4.py` looks for each top-level statement of `chain.test.ts` at `39d33ea2` that is no import, with its comment, as one block of lines in `chain.test.ts`, the five files of phase 3 and the five of this phase. It looks for the divided group statement by statement instead, 33 statements. It allows each occurrence of the group's opening lines, with the first `});` at the start of a line after it that no statement covers. It then names every line of the eleven files that is not blank, a layer line, an opening comment, an import line, a line of such a block, or such an opening or closing. It printed `statements 62, placed 62, departures 0`, four lines `GROUP opening … closing …`, one for each file that divides the group, and exit 0. Shown red twice, on copies of the eleven files. With `fakeAdapter({ fail: "result" })` changed to `fakeAdapter({ fail: "spawn" })` in `chain-start-stopped.test.ts`, it printed `UNIT […"a stage that fails or is stopped"…] found 0 times`, 75 lines `OTHER`, and exit 1. With the group's option `{ timeout: 60_000 }` changed to `{ timeout: 30_000 }` in `chain-frame.test.ts`, it printed the group's comment line, its opening line and its closing line as `OTHER`, and exit 1.
- **S2 for the eleven files.** The listing of `frame/questions.md` Q1, run over the eleven files, gives 209 names: 31 in `chain.test.ts`, 26 in `chain-start.test.ts`, 23 in `chain-start-stopped.test.ts`, 11 in `chain-build.test.ts`, 13 in `chain-frame.test.ts`, 11 in `chain-route-change.test.ts`, and the counts phase 3 recorded for its five files. Sorted with `LC_ALL=C sort`, they are the 209 names of `chain.test.ts` in phase 1's listing of the base: `cmp` printed nothing, and both lists hash to `81810a70c9dabb2834302efc98191d0177f6d7cf7fe07a4e5c5cb0957c9c3591` (`shasum -a 256`). The listing ran at `0202a9dc`, and `c62a9bae` changes two comments and no name.
- **S5.** `wc -l` gives `chain.test.ts` 422 lines, `chain-start.test.ts` 735, `chain-start-stopped.test.ts` 535, `chain-build.test.ts` 509, `chain-frame.test.ts` 316 and `chain-route-change.test.ts` 252, and phase 3's five files the counts its record gives. None stands past 800.
- **S1, the paths so far.** `git diff --stat 39d33ea2..HEAD` names `chain.ts`, the ten files of `chain/`, the eleven test files above and this work item's records, and no other path. `chain-start-stopped.test.ts` is not in H3's table (the gap above).

The runs of the phase's *Verified by* cell (executed):

- At `0202a9dc`: `pnpm run typecheck` in `apps/desktop`, exit 0. `node apps/desktop/scripts/tests-reading.mjs` over the six test files the commit changed listed those six files and no other. `node scripts/test-in-electron.mjs` in `apps/desktop` on the six files and `test/layers.test.ts`, in one command: `Test Files 7 passed (7)`, `Tests 121 passed (121)`, exit 0. `test/layers.test.ts` is the test file that reads the folder's layer lines through `scripts/layers.mjs`. The reporter put `chain-start.test.ts`, the longest, at 42.7 s of the `pty` layer's 60 s, and `chain.test.ts` at 0.6 s of the `logic` layer's 5 s.
- At `c62a9bae`, which changes the two opening comments alone: `compare_s3_4.py` as above, exit 0; `pnpm run typecheck`, exit 0; `node scripts/test-in-electron.mjs test/chain.test.ts test/chain-start.test.ts`: `Test Files 2 passed (2)`, `Tests 57 passed (57)`, exit 0.

The phase changes no source file, so it owes no run of the built-app files, and none ran (`docs/testing.md` *The runs of a work item*).

### The `check:` lines of `docs/`

Lines of `docs/` name `apps/desktop/test/chain.test.ts` for rules whose cases this phase moved to the five files (G11). Each still names a file that stands. Re-pointing them is not this work item's, by *Alternatives considered* row 16.

### What the next phase needs

- `split4.py` divides one group between files, and `compare_s3_4.py` allows that group's repeated opening and closing lines. Each takes the group's title. Phase 5 can take both for `chain-handover.test.ts` and `role-bundle.test.ts`.
