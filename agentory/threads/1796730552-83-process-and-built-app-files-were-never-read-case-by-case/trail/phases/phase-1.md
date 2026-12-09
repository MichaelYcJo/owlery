# Phase 1: 1796730552-83-process-and-built-app-files-were-never-read-case-by-case

## What this phase found

The phase started from `2918c077`. Its build commits are `c22fec71` (the end of a case under the guard of `logic`), `8711c664` (the moves of the six files), `968697ee` (a refused start outside a case no longer charged to the next case) and `816de37d` (the second case of the folder `pr-check/` moved). No file under `apps/desktop/src` changed.

**The frame holds, with one departure (read).** `frame/design.md` *Scope* items 1, 3 and 4, H1 to H3, A1, A3 to A6 and A8, and `frame/plan.md` *Phases* row 1, were read against the tree at `2918c077`, against #1020's `trail/phases/phase-7.md` and `frame/design.md` `## Rule changes` in the tree, and against `docs/testing.md` *The layers*. The departure is G4's reading of one case and the A5 row built on it:

- G4 says the case "holds every script chain_check.py loads…" of `pr-check-records.test.ts` passed although the guard refused an `execFileSync` its code caught, and A5 has it stay in its `process` file and fail by A1. Its body starts nothing: it calls `existsSync` and reads `lib/optin.py`. The refused start was made in the `beforeAll` of the other group of the file, *the pull request check*, whose worlds (`apps/desktop/test/worlds.ts#world`) build with git. That throw went uncaught, so the group's 28 cases did not run, and the refused sentence stayed in the list until the next case ended, which was this one. G4's recording guard charged it the same way, and so did the end of a case as `c22fec71` built it.
- H3 says a case fails "during which" the guard refused a start, so the end as first built did not keep H3. `968697ee` empties the list at each case's start, in a `beforeEach` of `process-guard.ts`, which runs before each hook of the test file's own, so a start the case's own setup refused still counts.
- With that end, the case passed under the guard of `logic`, and it joined `pr-check-folder.test.ts` with the case of the licence. A5's sentence for `pr-check-records.test.ts` is therefore untrue at HEAD. Its sentences for `worktrees.test.ts` and `claude-adapter.test.ts`, and the other three cases G4 names, belong to phases 2 and 3 and were not run here. Readers: the orchestrator, who sends A5's row and G4's sentence to the framer, and phases 2 and 3, whose guard runs now charge no refusal to a case that did not make it.
- The same leak stands in `apps/desktop/test/pty-guard-setup.ts`, which keeps every refused pty start until the next case's end. The frame names only the guard of `logic`, so this phase leaves it; `gaps.md` `## Not done` names it.

**The end of a case under the guard of `logic` (H3), seen red and mutated (executed).**
- A1's case in `layers.test.ts` was first run with the fixture case of a caught start added and `process-guard.ts` as at `2918c077`. It failed at "logic: a process whose throw its code catches: expected 'passed' to be 'failed'", the guard it names. With the end it passed, 9 of 9 tests of the file.
- The assertion that a case after a group whose setup was refused passes was run against `process-guard.ts` as at `8711c664`, with no start of a case. It failed at "expected 'failed' to be 'passed'" on that line, and passed with `968697ee`'s `beforeEach`.
- `agentic mutate test/process-guard.ts` at `c22fec71`, with `--tests "node scripts/test-in-electron.mjs test/layers.test.ts --bail 1"`: 4 mutants, 4 red. The mutants dropped the push of the refused sentence, dropped the filter of a sentence the case's failure already holds, made the end never throw, and dropped the `Set` that names a sentence once.
- `agentic mutate` at `968697ee`, with the `beforeEach`'s `splice` removed: red, failing at `layers.test.ts:224`, the assertion that names it.
- The sentence the guard throws is the one it threw at `2918c077`, which H3 keeps. `## Rule changes`'s row for *The layers* states the end of a case; it does not say "during a case", and the code holds the narrower reading H3 gives.

**The guard runs of H1 (executed).** Each ran the six files as they stood at `c22fec71`, before the moves, put into the worktree by contract rule 22's scratch index form, each first line swapped from `// layer: process` to `// layer: logic` by a script that asserted each swap. `git status --porcelain` printed nothing before and after each run. The command, in `apps/desktop`, was `node scripts/test-in-electron.mjs --reporter=json --outputFile=<scratch>/<name>.json test/claude-accounts.test.ts test/installed-electron.test.ts test/pull-request.test.ts test/record-blocks.test.ts test/role-bundle.test.ts test/pr-check-records.test.ts`. The loads are `sysctl -n vm.loadavg`'s 1-minute figure.

| Run | `process-guard.ts` as at | Load before | Load after | Tests | Passed | Failed | Not run | Passed after a refused start |
|---|---|---|---|---|---|---|---|---|
| with the end of a case, as first built | `c22fec71` | 8.11 | 8.11 | 143 | 84 | 31 | 28 | 0 |
| with no end of a case | `2918c077` | 8.11 | 9.14 | 143 | 85 | 30 | 28 | 1, the case of the scripts `chain_check.py` loads, charged a start of another group's setup |
| with the end of a case and its start | `968697ee` | 8.46 | 8.42 | 143 | 85 | 30 | 28 | 0 |

The last run's case statuses equal those of the run with no end, case for case (`diff` of the two summaries printed nothing), so no case of the six files caught a refusal its own code made. The 28 cases not run are the group *the pull request check* of `pr-check-records.test.ts`, whose setup the guard refused. The 85 passing cases are each case of #1020's phase 7 rows for these files that passed under the guard of `logic`, and each moved. Tables below hold a row only for those cases, as H1 gives for the seven files #1020's phase 7 sorted. The bodies of the moved cases of `claude-accounts`, `installed-electron`, `pull-request` and `pr-check-records` were read whole. Those of `record-blocks` and `role-bundle` were read by their titles, the lines that open them and the names each uses, counted with `grep -c -w` over the lines that stay and the lines that move, beside #1020's rows; no body of those two was read line by line. Each row's sort and unit are #1020's.


**How the moves were made, and that each body is what it was (executed).** Each split took line ranges of a file at `c22fec71`, through a script that asserted the first and the last line of each range before it wrote anything. A count of lines then checked that each line of the six files at `c22fec71`, apart from comments and imports, stands in the split files at least as often: the only lines it missed are the helpers now written with `export` in `installed-electron-package.ts` and `pull-request-cases.ts`, and `role-bundle.test.ts`'s `APP_DIR`, which no case read. One line of a moved body changed: the comment of the case of the scripts `chain_check.py` loads said "the cases above", and in `pr-check-folder.test.ts` it names the cases of `pr-check-records.test.ts`. `pnpm exec tsc --noEmit --noUnusedLocals` names no unused name in a file the phase changed; it dropped `fenced` and `judged` from `record-blocks-text.test.ts`, `MARKER` and the group's `read` from `pr-check-records.test.ts`, and `APP_DIR`.

**The choices of the row *left to the build* (read).** Readers: the framer's fold, which writes H2's lines from the file in each row's `Grounds`, and the proofer.
- New `logic` files: `claude-accounts-calls`, `installed-electron-check`, `pull-request-owed`, `pull-request-sections`, `pull-request-checks`, `record-blocks-text`, `role-bundle-texts` and `pr-check-folder`, each `apps/desktop/test/<name>.test.ts`. Each case joined a new one, and for all but two a new one was right, since no `logic` file of their subject stood. For two cases of `role-bundle.test.ts`, the fix pass's read of its range and the proofer's `recurs:` line, `role-bundle-review.test.ts` stood, whose subject is what the bundle tells the parties that review the work and answer a review. The phase put them in `role-bundle-texts.test.ts`, and round 1's fix pass moved them to `role-bundle-review.test.ts` at `ac0b2cef` (`trail/rounds/round-1.md`, finding 1).
- The cases of the inspection sheet in a body did not join `inspection-sheet.test.ts`. They call `github.ts#backSection` over `composeBack`, assert the body's text, and use helpers whose names `inspection-sheet.test.ts` already holds (`entry`, `records`, `round`). They joined `pull-request-sections.test.ts` with the sections of an edited body, whose subject is the same module's writing of a body.
- Shared helpers: `apps/desktop/test/installed-electron-package.ts` holds the package and the cleanups both installed-electron files use, and `apps/desktop/test/pull-request-cases.ts` the records, the ledger and the back that `pull-request.test.ts` and `pull-request-sections.test.ts` both read. `filesOf`, `frontmatterOf` and `read` are copied into `role-bundle-texts.test.ts`, as each role bundle file keeps its own.
- `scripts/suite-reads.mjs` names `role-bundle-texts.test.ts` among the readers of `apps/desktop/role-bundle` and `pr-check-folder.test.ts` among those of `pr-check`. The header comments of `role-bundle-frame`, `role-bundle-review`, `role-bundle-shared-skills` and `role-bundle-app`, and of each parted file, name where the cases now stand. Round 1's fix pass changed two of them at `ac0b2cef`: `role-bundle-texts.test.ts` names `role-bundle-review.test.ts` for what the bundle tells the parties that review the work and answer a review, the fix pass among them, and `role-bundle-review.test.ts` names the crafter's definition where it binds a fix pass.

**File sizes (read).** `role-bundle-texts.test.ts` held 834 lines at `816de37d`, past the 800 that `scripts/file-sizes.mjs` names for review and under its 1,000. After round 1's fix pass moved its two cases of the fix pass's texts at `ac0b2cef`, it holds 786 lines and `role-bundle-review.test.ts` 416; `role-bundle.test.ts` held 862 at `2918c077`. The other changed files hold under 700.

**The duplicates this read met (read).** None. The cases of the sheet in `pull-request-sections.test.ts` assert the body's text of `backSection`, and `inspection-sheet.test.ts`'s assert `composeBack`'s values; no case was compared against every other case of the suite, which is #1045's method.

**Runs of the phase (executed).** Each ran through the launcher, `node scripts/test-in-electron.mjs` in `apps/desktop`, at `816de37d`.
- `node apps/desktop/scripts/tests-reading.mjs` over the 22 paths the phase changed but `scripts/suite-reads.mjs` lists 151 test files, every `logic` file among them since each loads `process-guard.ts`. The 150 that are no built-app file, with `reach-guard.test.ts` and `tests-reading.test.ts`, which read the two declarations the phase added, ran together under a load of 5.10 before and 6.53 after: 152 files and 2,210 tests passed. Each `logic` file a case joined ran under the project `logic` and each parted file under `process`; no `logic` file passed its 5 s budget, the longest 2.1 s (`session-log.test.ts`), so A8 holds for this run.
- `role-bundle-app.test.ts`, whose header comment changed, alone: 6 tests passed.
- `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/layers.test.ts`: 9 tests passed.
- `pnpm run typecheck` in `apps/desktop`: exit 0.
- The listing over all 23 paths names 396 test files, the whole suite, because `scripts/suite-reads.mjs` is read through `own-repository.ts` by every case that reaches the tree. Those not run above are the broad gate's (`gaps.md`).
- The guard runs and the mutation runs above.

**H1, the sorting record of the cases that passed under the guard of `logic` (read).**

### `apps/desktop/test/claude-accounts.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| links into an account's folder each listed | function now | logic | `apps/desktop/src/daemon/adapters/claude-accounts.ts#linkOwn` | It joined `apps/desktop/test/claude-accounts-calls.test.ts`: it calls `linkOwn` over folders it makes under a temporary folder and starts no process, and it passed under the guard of `logic` with the case's end. |
| carries the person's first-start mark into | function now | logic | `apps/desktop/src/daemon/adapters/claude-accounts.ts#claudeLogins` | It joined `apps/desktop/test/claude-accounts-calls.test.ts`: it calls the logins' `furnish` with a `locate` that rejects, so no CLI starts, and reads the state file, and it passed under the guard of `logic` with the case's end. |
| answers where a config folder keeps its | function now | logic | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | It joined `apps/desktop/test/claude-accounts-calls.test.ts`: it calls the adapter's `conversationsOf` over linked folders and starts no process, and it passed under the guard of `logic` with the case's end. |
| reads the CLI's word on a login | function now | logic | `apps/desktop/src/daemon/adapters/claude-accounts.ts#loginStatusOf` | It joined `apps/desktop/test/claude-accounts-calls.test.ts`: a table of exits and printed text into `authArgs` and `loginStatusOf`, values in and out, and it passed under the guard of `logic` with the case's end. |

### `apps/desktop/test/installed-electron.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| names a missing path.txt and dist/, | function now | logic | `apps/desktop/scripts/installed-electron.mjs#electronProblem` | It joined `apps/desktop/test/installed-electron-check.test.ts`: it calls `electronProblem` over a package it writes under a temporary folder, and it passed under the guard of `logic` with the case's end. |
| writes the command as one word of | function now | logic | `apps/desktop/scripts/installed-electron.mjs#electronProblem` | It joined `apps/desktop/test/installed-electron-check.test.ts`: the same call, with a folder whose name holds a space and a quote, and it passed under the guard of `logic` with the case's end. |
| reads an empty path.txt as a missing | function now | logic | `apps/desktop/scripts/installed-electron.mjs#electronProblem` | It joined `apps/desktop/test/installed-electron-check.test.ts`: the same call, and it passed under the guard of `logic` with the case's end. |
| names the binary path.txt names where that | function now | logic | `apps/desktop/scripts/installed-electron.mjs#electronProblem` | It joined `apps/desktop/test/installed-electron-check.test.ts`: the same call, and it passed under the guard of `logic` with the case's end. |
| finds no problem where path.txt names a | function now | logic | `apps/desktop/scripts/installed-electron.mjs#electronProblem` | It joined `apps/desktop/test/installed-electron-check.test.ts`: the same call, and it passed under the guard of `logic` with the case's end. |
| checks nothing under ELECTRON_OVERRIDE_DIST_PATH, whether | function now | logic | `apps/desktop/scripts/installed-electron.mjs#electronProblem` | It joined `apps/desktop/test/installed-electron-check.test.ts`: the same call with the variable given, and it passed under the guard of `logic` with the case's end. |
| says the dependencies are not installed, and | function now | logic | `apps/desktop/scripts/installed-electron.mjs#electronProblem` | It joined `apps/desktop/test/installed-electron-check.test.ts`: the same call with a lookup that throws, and it passed under the guard of `logic` with the case's end. |

### `apps/desktop/test/pull-request.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| owes it where the routing opens the | function now | logic | `apps/desktop/src/daemon/chain/pull-request.ts` | It joined `apps/desktop/test/pull-request-owed.test.ts`: whether a cleared chain owes the pull request stage, from a routing and a stored pull request given as values, and it passed under the guard of `logic` with the case's end. |
| owes nothing where the routing stops before | function now | logic | `apps/desktop/src/daemon/chain/pull-request.ts` | It joined `apps/desktop/test/pull-request-owed.test.ts`: whether a cleared chain owes the pull request stage, from a routing and a stored pull request given as values, and it passed under the guard of `logic` with the case's end. |
| owes the merge, with the repository's default | function now | logic | `apps/desktop/src/daemon/chain/pull-request.ts` | It joined `apps/desktop/test/pull-request-owed.test.ts`: whether a pull request owes Owlery's merge, from the routing, the person's choice, the patterns and GitHub's answer given as values, and it passed under the guard of `logic` with the case's end. |
| asks nothing where the routing does not | function now | logic | `apps/desktop/src/daemon/chain/pull-request.ts` | It joined `apps/desktop/test/pull-request-owed.test.ts`: whether a pull request owes Owlery's merge, from the routing, the person's choice, the patterns and GitHub's answer given as values, and it passed under the guard of `logic` with the case's end. |
| owes none where the person did not | function now | logic | `apps/desktop/src/daemon/chain/pull-request.ts` | It joined `apps/desktop/test/pull-request-owed.test.ts`: whether a pull request owes Owlery's merge, from the routing, the person's choice, the patterns and GitHub's answer given as values, and it passed under the guard of `logic` with the case's end. |
| owes none into a base other than | function now | logic | `apps/desktop/src/daemon/chain/pull-request.ts` | It joined `apps/desktop/test/pull-request-owed.test.ts`: whether a pull request owes Owlery's merge, from the routing, the person's choice, the patterns and GitHub's answer given as values, and it passed under the guard of `logic` with the case's end. |
| owes none into the default branch whatever | function now | logic | `apps/desktop/src/daemon/chain/pull-request.ts` | It joined `apps/desktop/test/pull-request-owed.test.ts`: whether a pull request owes Owlery's merge, from the routing, the person's choice, the patterns and GitHub's answer given as values, and it passed under the guard of `logic` with the case's end. |
| owes none where a pattern holds a | function now | logic | `apps/desktop/src/daemon/chain/pull-request.ts` | It joined `apps/desktop/test/pull-request-owed.test.ts`: whether a pull request owes Owlery's merge, from the routing, the person's choice, the patterns and GitHub's answer given as values, and it passed under the guard of `logic` with the case's end. |
| owes none where GitHub gave no default | function now | logic | `apps/desktop/src/daemon/chain/pull-request.ts` | It joined `apps/desktop/test/pull-request-owed.test.ts`: whether a pull request owes Owlery's merge, from the routing, the person's choice, the patterns and GitHub's answer given as values, and it passed under the guard of `logic` with the case's end. |
| owes none while a check runs, where | function now | logic | `apps/desktop/src/daemon/chain/pull-request.ts` | It joined `apps/desktop/test/pull-request-owed.test.ts`: whether a pull request owes Owlery's merge, from the routing, the person's choice, the patterns and GitHub's answer given as values, and it passed under the guard of `logic` with the case's end. |
| owes none while a heavy decision the | function now | logic | `apps/desktop/src/daemon/chain/pull-request.ts` | It joined `apps/desktop/test/pull-request-owed.test.ts`: whether a pull request owes Owlery's merge, from the routing, the person's choice, the patterns and GitHub's answer given as values, and it passed under the guard of `logic` with the case's end. |
| writes the head's sentences, each round's findings | function now | logic | `apps/desktop/src/shared/inspection-sheet.ts#composeBack` | It joined `apps/desktop/test/pull-request-sections.test.ts`: it writes the inspection sheet from records given as values and starts nothing, and it passed under the guard of `logic` with the case's end. |
| writes the frame's line and each phase's | function now | logic | `apps/desktop/src/shared/inspection-sheet.ts#composeBack` | It joined `apps/desktop/test/pull-request-sections.test.ts`: it writes the inspection sheet from records given as values and starts nothing, and it passed under the guard of `logic` with the case's end. |
| writes the reframe after a round among | function now | logic | `apps/desktop/src/shared/inspection-sheet.ts#composeBack` | It joined `apps/desktop/test/pull-request-sections.test.ts`: it writes the inspection sheet from records given as values and starts nothing, and it passed under the guard of `logic` with the case's end. |
| writes where the costs are, and no | function now | logic | `apps/desktop/src/shared/inspection-sheet.ts#composeBack` | It joined `apps/desktop/test/pull-request-sections.test.ts`: it writes the inspection sheet from records given as values and starts nothing, and it passed under the guard of `logic` with the case's end. |
| says that no review round is recorded | function now | logic | `apps/desktop/src/shared/inspection-sheet.ts#composeBack` | It joined `apps/desktop/test/pull-request-sections.test.ts`: it writes the inspection sheet from records given as values and starts nothing, and it passed under the guard of `logic` with the case's end. |
| replaces the back's section from its opening | function now | logic | `apps/desktop/src/daemon/github.ts` | It joined `apps/desktop/test/pull-request-sections.test.ts`: it replaces a section of a body given as text and starts nothing, and it passed under the guard of `logic` with the case's end. |
| refuses a body with two opening markers | function now | logic | `apps/desktop/src/daemon/github.ts` | It joined `apps/desktop/test/pull-request-sections.test.ts`: it replaces a section of a body given as text and starts nothing, and it passed under the guard of `logic` with the case's end. |
| lets the back's findings give way, the | function now | logic | `apps/desktop/src/daemon/github.ts` | It joined `apps/desktop/test/pull-request-sections.test.ts`: it replaces a section of a body given as text and starts nothing, and it passed under the guard of `logic` with the case's end. |
| replaces the lines from the opening marker | function now | logic | `apps/desktop/src/daemon/github.ts` | It joined `apps/desktop/test/pull-request-sections.test.ts`: it replaces a section of a body given as text and starts nothing, and it passed under the guard of `logic` with the case's end. |
| puts the section before the body's first | function now | logic | `apps/desktop/src/daemon/github.ts` | It joined `apps/desktop/test/pull-request-sections.test.ts`: it replaces a section of a body given as text and starts nothing, and it passed under the guard of `logic` with the case's end. |
| refuses a body with two opening markers, | function now | logic | `apps/desktop/src/daemon/github.ts` | It joined `apps/desktop/test/pull-request-sections.test.ts`: it replaces a section of a body given as text and starts nothing, and it passed under the guard of `logic` with the case's end. |
| reads a check run as pending until | function now | logic | `apps/desktop/src/daemon/github.ts` | It joined `apps/desktop/test/pull-request-checks.test.ts`: it reads the checks of `statusCheckRollup` given as values and starts nothing, and it passed under the guard of `logic` with the case's end. |
| reads a status context as pending for | function now | logic | `apps/desktop/src/daemon/github.ts` | It joined `apps/desktop/test/pull-request-checks.test.ts`: it reads the checks of `statusCheckRollup` given as values and starts nothing, and it passed under the guard of `logic` with the case's end. |
| gives the pull request no check for | function now | logic | `apps/desktop/src/daemon/github.ts` | It joined `apps/desktop/test/pull-request-checks.test.ts`: it reads the checks of `statusCheckRollup` given as values and starts nothing, and it passed under the guard of `logic` with the case's end. |
| keeps an entry it cannot read as | function now | logic | `apps/desktop/src/daemon/github.ts` | It joined `apps/desktop/test/pull-request-checks.test.ts`: it reads the checks of `statusCheckRollup` given as values and starts nothing, and it passed under the guard of `logic` with the case's end. |
| keeps ${String(CHECKS_KEPT)} checks at most and counts | function now | logic | `apps/desktop/src/daemon/github.ts` | It joined `apps/desktop/test/pull-request-checks.test.ts`: it reads the checks of `statusCheckRollup` given as values and starts nothing, and it passed under the guard of `logic` with the case's end. |

### `apps/desktop/test/record-blocks.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| returns a verdict's commit and base, and | function now | logic | `apps/desktop/src/daemon/record-blocks.ts` | It joined `apps/desktop/test/record-blocks-text.test.ts`: it calls the reader or the writer of an `iadd` block on text it builds and starts nothing, and it passed under the guard of `logic` with the case's end. |
| tells a session's id that a verdict | function now | logic | `apps/desktop/src/daemon/record-blocks.ts` | It joined `apps/desktop/test/record-blocks-text.test.ts`: it calls the reader or the writer of an `iadd` block on text it builds and starts nothing, and it passed under the guard of `logic` with the case's end. |
| reads a block only for the kinds | function now | logic | `apps/desktop/src/daemon/record-blocks.ts` | It joined `apps/desktop/test/record-blocks-text.test.ts`: it calls the reader or the writer of an `iadd` block on text it builds and starts nothing, and it passed under the guard of `logic` with the case's end. |
| returns every line of a key a | function now | logic | `apps/desktop/src/daemon/record-blocks.ts` | It joined `apps/desktop/test/record-blocks-text.test.ts`: it calls the reader or the writer of an `iadd` block on text it builds and starts nothing, and it passed under the guard of `logic` with the case's end. |
| reads a routing's route block as left | function now | logic | `apps/desktop/src/daemon/record-blocks.ts` | It joined `apps/desktop/test/record-blocks-text.test.ts`: it calls the reader or the writer of an `iadd` block on text it builds and starts nothing, and it passed under the guard of `logic` with the case's end. |
| reads a step left for the person | function now | logic | `apps/desktop/src/daemon/record-blocks.ts` | It joined `apps/desktop/test/record-blocks-text.test.ts`: it calls the reader or the writer of an `iadd` block on text it builds and starts nothing, and it passed under the guard of `logic` with the case's end. |
| reads the judgment of a route as | function now | logic | `apps/desktop/src/daemon/record-blocks.ts` | It joined `apps/desktop/test/record-blocks-text.test.ts`: it calls the reader or the writer of an `iadd` block on text it builds and starts nothing, and it passed under the guard of `logic` with the case's end. |
| reads a stage's question: what it asks | function now | logic | `apps/desktop/src/daemon/record-blocks.ts` | It joined `apps/desktop/test/record-blocks-text.test.ts`: it calls the reader or the writer of an `iadd` block on text it builds and starts nothing, and it passed under the guard of `logic` with the case's end. |
| refuses a question with no grounds, with | function now | logic | `apps/desktop/src/daemon/record-blocks.ts` | It joined `apps/desktop/test/record-blocks-text.test.ts`: it calls the reader or the writer of an `iadd` block on text it builds and starts nothing, and it passed under the guard of `logic` with the case's end. |
| reads the judgment of convergence as yes | function now | logic | `apps/desktop/src/daemon/record-blocks.ts` | It joined `apps/desktop/test/record-blocks-text.test.ts`: it calls the reader or the writer of an `iadd` block on text it builds and starts nothing, and it passed under the guard of `logic` with the case's end. |
| reads the orchestrator's fold before a fix | function now | logic | `apps/desktop/src/daemon/record-blocks.ts` | It joined `apps/desktop/test/record-blocks-text.test.ts`: it calls the reader or the writer of an `iadd` block on text it builds and starts nothing, and it passed under the guard of `logic` with the case's end. |
| reads a `defer` ruling as the question's | function now | logic | `apps/desktop/src/daemon/record-blocks.ts` | It joined `apps/desktop/test/record-blocks-text.test.ts`: it calls the reader or the writer of an `iadd` block on text it builds and starts nothing, and it passed under the guard of `logic` with the case's end. |
| reads a ruling as the question's number | function now | logic | `apps/desktop/src/daemon/record-blocks.ts` | It joined `apps/desktop/test/record-blocks-text.test.ts`: it calls the reader or the writer of an `iadd` block on text it builds and starts nothing, and it passed under the guard of `logic` with the case's end. |
| reads an action that leaves the machine | function now | logic | `apps/desktop/src/daemon/record-blocks.ts` | It joined `apps/desktop/test/record-blocks-text.test.ts`: it calls the reader or the writer of an `iadd` block on text it builds and starts nothing, and it passed under the guard of `logic` with the case's end. |
| reads a pass's close as the finding's | function now | logic | `apps/desktop/src/daemon/record-blocks.ts` | It joined `apps/desktop/test/record-blocks-text.test.ts`: it calls the reader or the writer of an `iadd` block on text it builds and starts nothing, and it passed under the guard of `logic` with the case's end. |
| reads the issue's number, address, title, state | function now | logic | `apps/desktop/src/daemon/record-blocks.ts` | It joined `apps/desktop/test/record-blocks-text.test.ts`: it calls the reader or the writer of an `iadd` block on text it builds and starts nothing, and it passed under the guard of `logic` with the case's end. |
| says of a refusal which block it | function now | logic | `apps/desktop/src/daemon/record-blocks.ts` | It joined `apps/desktop/test/record-blocks-text.test.ts`: it calls the reader or the writer of an `iadd` block on text it builds and starts nothing, and it passed under the guard of `logic` with the case's end. |
| builds the text the reader reads back | function now | logic | `apps/desktop/src/daemon/record-blocks.ts` | It joined `apps/desktop/test/record-blocks-text.test.ts`: it calls the reader or the writer of an `iadd` block on text it builds and starts nothing, and it passed under the guard of `logic` with the case's end. |
| throws the reader's refusal for pairs the | function now | logic | `apps/desktop/src/daemon/record-blocks.ts` | It joined `apps/desktop/test/record-blocks-text.test.ts`: it calls the reader or the writer of an `iadd` block on text it builds and starts nothing, and it passed under the guard of `logic` with the case's end. |
| throws for a value that holds a | function now | logic | `apps/desktop/src/daemon/record-blocks.ts` | It joined `apps/desktop/test/record-blocks-text.test.ts`: it calls the reader or the writer of an `iadd` block on text it builds and starts nothing, and it passed under the guard of `logic` with the case's end. |

### `apps/desktop/test/role-bundle.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| is a plugin named owlery, whose manifest | function now | logic | - | It joined `apps/desktop/test/role-bundle-texts.test.ts`: it reads the bundle's files in this repository's tree and starts nothing, and it passed under the guard of `logic` with the case's end. |
| holds the definition of each role a | function now | logic | - | It joined `apps/desktop/test/role-bundle-texts.test.ts`: it reads the bundle's files in this repository's tree and starts nothing, and it passed under the guard of `logic` with the case's end. |
| keeps AgenticSeal's licence text beside the files, | function now | logic | - | It joined `apps/desktop/test/role-bundle-texts.test.ts`: it reads the bundle's files in this repository's tree and starts nothing, and it passed under the guard of `logic` with the case's end. |
| tells the orchestrator how to judge the | function now | logic | - | It joined `apps/desktop/test/role-bundle-texts.test.ts`: it reads the bundle's files in this repository's tree and starts nothing, and it passed under the guard of `logic` with the case's end. |
| holds one rule for the typecheck, in | function now | logic | - | It joined `apps/desktop/test/role-bundle-texts.test.ts`: it reads the bundle's files in this repository's tree and starts nothing, and it passed under the guard of `logic` with the case's end. |
| states what a person is asked before | function now | logic | - | It joined `apps/desktop/test/role-bundle-texts.test.ts`: it reads the bundle's files in this repository's tree and starts nothing, and it passed under the guard of `logic` with the case's end. |
| tells the crafter how it builds a | function now | logic | - | It joined `apps/desktop/test/role-bundle-texts.test.ts`: it reads the bundle's files in this repository's tree and starts nothing, and it passed under the guard of `logic` with the case's end. |
| sends a build to nothing the bundle | function now | logic | - | It joined `apps/desktop/test/role-bundle-texts.test.ts`: it reads the bundle's files in this repository's tree and starts nothing, and it passed under the guard of `logic` with the case's end. |
| has the crafter read the frame one | function now | logic | - | It joined `apps/desktop/test/role-bundle-texts.test.ts`: it reads the bundle's files in this repository's tree and starts nothing, and it passed under the guard of `logic` with the case's end. |
| cites in every text only what the | function now | logic | - | It joined `apps/desktop/test/role-bundle-texts.test.ts`: it reads the bundle's files in this repository's tree and starts nothing, and it passed under the guard of `logic` with the case's end. |
| reads true in both launches: it holds | function now | logic | - | It joined `apps/desktop/test/role-bundle-texts.test.ts`: it reads the bundle's files in this repository's tree and starts nothing, and it passed under the guard of `logic` with the case's end. |
| tells a pane's session what the step | function now | logic | - | It joined `apps/desktop/test/role-bundle-texts.test.ts`: it reads the bundle's files in this repository's tree and starts nothing, and it passed under the guard of `logic` with the case's end. |
| tells a pane's session what the step | function now | logic | - | It joined `apps/desktop/test/role-bundle-texts.test.ts`: it reads the bundle's files in this repository's tree and starts nothing, and it passed under the guard of `logic` with the case's end. |
| tells a pane's session to recommend at | function now | logic | - | It joined `apps/desktop/test/role-bundle-texts.test.ts`: it reads the bundle's files in this repository's tree and starts nothing, and it passed under the guard of `logic` with the case's end. |
| tells a pane's session to run `choose-route` | function now | logic | - | It joined `apps/desktop/test/role-bundle-texts.test.ts`: it reads the bundle's files in this repository's tree and starts nothing, and it passed under the guard of `logic` with the case's end. |
| binds whoever makes a fix pass to | function now | logic | - | It joined `apps/desktop/test/role-bundle-review.test.ts`: the phase put it in `role-bundle-texts.test.ts`, and round 1's fix pass moved it to `role-bundle-review.test.ts` at `ac0b2cef`; it reads the bundle's files in this repository's tree and starts nothing, and it passed under the guard of `logic` with the case's end. |
| asks the proofer for a recurs line | function now | logic | - | It joined `apps/desktop/test/role-bundle-review.test.ts`: the phase put it in `role-bundle-texts.test.ts`, and round 1's fix pass moved it to `role-bundle-review.test.ts` at `ac0b2cef`; it reads the bundle's files in this repository's tree and starts nothing, and it passed under the guard of `logic` with the case's end. |
| holds the Owl Chain's workflow file and | function now | logic | - | It joined `apps/desktop/test/role-bundle-texts.test.ts`: it reads the bundle's files in this repository's tree and starts nothing, and it passed under the guard of `logic` with the case's end. |
| leaves the rules to a role's rules | function now | logic | - | It joined `apps/desktop/test/role-bundle-texts.test.ts`: it reads the bundle's files in this repository's tree and starts nothing, and it passed under the guard of `logic` with the case's end. |
| holds the orchestrator's definition for its five | function now | logic | - | It joined `apps/desktop/test/role-bundle-texts.test.ts`: it reads the bundle's files in this repository's tree and starts nothing, and it passed under the guard of `logic` with the case's end. |
| holds the orchestrator's rule of the settlement | function now | logic | - | It joined `apps/desktop/test/role-bundle-texts.test.ts`: it reads the bundle's files in this repository's tree and starts nothing, and it passed under the guard of `logic` with the case's end. |
| sends no question to the person past | function now | logic | - | It joined `apps/desktop/test/role-bundle-texts.test.ts`: it reads the bundle's files in this repository's tree and starts nothing, and it passed under the guard of `logic` with the case's end. |
| tells the crafter which tests it leaves | function now | logic | - | It joined `apps/desktop/test/role-bundle-texts.test.ts`: it reads the bundle's files in this repository's tree and starts nothing, and it passed under the guard of `logic` with the case's end. |
| names the crafter's scratch directory of rule | function now | logic | - | It joined `apps/desktop/test/role-bundle-texts.test.ts`: it reads the bundle's files in this repository's tree and starts nothing, and it passed under the guard of `logic` with the case's end. |
| holds no script, no library and no | function now | logic | - | It joined `apps/desktop/test/role-bundle-texts.test.ts`: it reads the bundle's files in this repository's tree and starts nothing, and it passed under the guard of `logic` with the case's end. |

### `apps/desktop/test/pr-check-records.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| holds every script chain_check.py loads, each at | function now | logic | - | It joined `apps/desktop/test/pr-check-folder.test.ts`: it reads `pr-check/` in this repository's tree against the scripts `chain_check.py` loads and starts nothing, and it passed under the guard of `logic` with the case's end. The start the guard refused in `frame/design.md` G4's run was made in the setup of the group `the pull request check`, before this case, and this phase's guard run charges it to no case. |
| keeps AgenticSeal's licence text beside the scripts, | function now | logic | - | It joined `apps/desktop/test/pr-check-folder.test.ts`: it reads the licence and the notice in this repository's tree and starts nothing, and it passed under the guard of `logic` with the case's end. |

**H2, the `check:` lines the phase's moves meet (read).** `git grep -n -E '^check:.*apps/desktop/test/(claude-accounts|installed-electron|pull-request|record-blocks|role-bundle|pr-check-records)\.test\.ts( |$)' -- docs` lists 66 lines, 33 on each edition. Each line's rule was read from the paragraph or list above it to the line, against each case that left the file. A `from` quotes the line as #1020's `## Rule changes` leaves it where one of its operations changes the line, which holds for `docs/architecture.md` lines 143, 146 and 406 and `docs/product.md` line 62 and their Korean twins, and as the tree holds it at `816de37d` otherwise. Line numbers are those at `816de37d`, where no file under `docs/` differs from `2918c077`. A new file is added at the line's end. Each Korean line was found as the line of the same text, in the same order, in the `.ko.md` edition, and its section is the nearest heading above it there.

- **A person keeps several logins as accounts, each a config folder of the CLI's, and every session is launched with the account its nearest setting names.** (`docs/architecture.md` line 143)
  The cases that left `claude-accounts.test.ts` state that an account is named by the email `claude auth status` prints and which names an account's folder links, and the case of the sign-in through `claude auth login` with the folder as `CLAUDE_CONFIG_DIR` stays there.

  ```
  change
  file: docs/architecture.md
  section: Authentication of the Claude adapter
  from: check: apps/desktop/test/accounts.test.ts apps/desktop/test/daemon-accounts.test.ts apps/desktop/test/daemon-made-accounts.test.ts apps/desktop/test/claude-accounts.test.ts apps/desktop/test/daemon-role-sessions.test.ts apps/desktop/test/daemon-panes-claude.test.ts apps/desktop/test/claude-adapter.test.ts apps/desktop/test/claude-launch.test.ts apps/desktop/test/fake-adapter.test.ts apps/desktop/test/hooks.test.ts apps/desktop/test/daemon-accounts-panes.test.ts
  to: check: apps/desktop/test/accounts.test.ts apps/desktop/test/daemon-accounts.test.ts apps/desktop/test/daemon-made-accounts.test.ts apps/desktop/test/claude-accounts.test.ts apps/desktop/test/daemon-role-sessions.test.ts apps/desktop/test/daemon-panes-claude.test.ts apps/desktop/test/claude-adapter.test.ts apps/desktop/test/claude-launch.test.ts apps/desktop/test/fake-adapter.test.ts apps/desktop/test/hooks.test.ts apps/desktop/test/daemon-accounts-panes.test.ts apps/desktop/test/claude-accounts-calls.test.ts
  ```

- **사람은 로그인 여러 개를 계정으로 두고, 계정 하나는 CLI의 설정 폴더 하나이며, 세션은 가장 가까운 설정이 가리키는 계정으로 뜹니다.** (`docs/architecture.ko.md` line 143)
  The cases that left `claude-accounts.test.ts` state that an account is named by the email `claude auth status` prints and which names an account's folder links, and the case of the sign-in through `claude auth login` with the folder as `CLAUDE_CONFIG_DIR` stays there.

  ```
  change
  file: docs/architecture.ko.md
  section: Claude 어댑터의 인증
  from: check: apps/desktop/test/accounts.test.ts apps/desktop/test/daemon-accounts.test.ts apps/desktop/test/daemon-made-accounts.test.ts apps/desktop/test/claude-accounts.test.ts apps/desktop/test/daemon-role-sessions.test.ts apps/desktop/test/daemon-panes-claude.test.ts apps/desktop/test/claude-adapter.test.ts apps/desktop/test/claude-launch.test.ts apps/desktop/test/fake-adapter.test.ts apps/desktop/test/hooks.test.ts apps/desktop/test/daemon-accounts-panes.test.ts
  to: check: apps/desktop/test/accounts.test.ts apps/desktop/test/daemon-accounts.test.ts apps/desktop/test/daemon-made-accounts.test.ts apps/desktop/test/claude-accounts.test.ts apps/desktop/test/daemon-role-sessions.test.ts apps/desktop/test/daemon-panes-claude.test.ts apps/desktop/test/claude-adapter.test.ts apps/desktop/test/claude-launch.test.ts apps/desktop/test/fake-adapter.test.ts apps/desktop/test/hooks.test.ts apps/desktop/test/daemon-accounts-panes.test.ts apps/desktop/test/claude-accounts-calls.test.ts
  ```

- **In an account's folder that Owlery made, what belongs to the person is a link into the person's own config folder, and what belongs to the account is the folder's own.** (`docs/architecture.md` line 146)
  The cases that left `claude-accounts.test.ts` state which names are linked, that nothing is written into the person's folder and that a conversation is found under another account, and the case that stays states that a folder is linked only once the person's folder is known.

  ```
  change
  file: docs/architecture.md
  section: Authentication of the Claude adapter
  from: check: apps/desktop/test/accounts.test.ts apps/desktop/test/claude-accounts.test.ts apps/desktop/test/daemon-made-accounts.test.ts apps/desktop/test/daemon-accounts.test.ts apps/desktop/test/daemon-accounts-panes.test.ts
  to: check: apps/desktop/test/accounts.test.ts apps/desktop/test/claude-accounts.test.ts apps/desktop/test/daemon-made-accounts.test.ts apps/desktop/test/daemon-accounts.test.ts apps/desktop/test/daemon-accounts-panes.test.ts apps/desktop/test/claude-accounts-calls.test.ts
  ```

- **Owlery가 만든 계정 폴더에서 사람의 것은 사람의 설정 폴더를 가리키는 링크이고, 계정의 것은 그 폴더의 파일입니다.** (`docs/architecture.ko.md` line 146)
  The cases that left `claude-accounts.test.ts` state which names are linked, that nothing is written into the person's folder and that a conversation is found under another account, and the case that stays states that a folder is linked only once the person's folder is known.

  ```
  change
  file: docs/architecture.ko.md
  section: Claude 어댑터의 인증
  from: check: apps/desktop/test/accounts.test.ts apps/desktop/test/claude-accounts.test.ts apps/desktop/test/daemon-made-accounts.test.ts apps/desktop/test/daemon-accounts.test.ts apps/desktop/test/daemon-accounts-panes.test.ts
  to: check: apps/desktop/test/accounts.test.ts apps/desktop/test/claude-accounts.test.ts apps/desktop/test/daemon-made-accounts.test.ts apps/desktop/test/daemon-accounts.test.ts apps/desktop/test/daemon-accounts-panes.test.ts apps/desktop/test/claude-accounts-calls.test.ts
  ```

- **An account folder Owlery made takes one mark from the person's own state file: that the person finished Claude Code's first-start screens.** (`docs/architecture.md` line 155)
  The case of the first-start mark left `claude-accounts.test.ts`, and the case that stays there, the sign-in and sign-out through a stand-in CLI, states nothing of the mark.

  ```
  change
  file: docs/architecture.md
  section: Authentication of the Claude adapter
  from: check: apps/desktop/test/claude-first-start.test.ts apps/desktop/test/claude-accounts.test.ts
  to: check: apps/desktop/test/claude-first-start.test.ts apps/desktop/test/claude-accounts-calls.test.ts
  ```

- **Owlery가 만든 계정 폴더는 사람 자신의 상태 파일에서 표시 하나를 가져옵니다. 그 사람이 Claude Code의 첫 실행 화면을 마쳤다는 표시입니다.** (`docs/architecture.ko.md` line 155)
  The case of the first-start mark left `claude-accounts.test.ts`, and the case that stays there, the sign-in and sign-out through a stand-in CLI, states nothing of the mark.

  ```
  change
  file: docs/architecture.ko.md
  section: Claude 어댑터의 인증
  from: check: apps/desktop/test/claude-first-start.test.ts apps/desktop/test/claude-accounts.test.ts
  to: check: apps/desktop/test/claude-first-start.test.ts apps/desktop/test/claude-accounts-calls.test.ts
  ```

- **A role session's system prompt ends with one file the daemon writes: a head, then the core, the agent contract and the documents its stage names, each whole.** (`docs/architecture.md` line 193)
  The cases of the documents each role's definition and stage names left `role-bundle.test.ts`, and the case of the hook that stays there states nothing of a role session's system prompt.

  ```
  change
  file: docs/architecture.md
  section: What each session loads
  from: check: apps/desktop/test/claude-roles.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/role-bundle.test.ts apps/desktop/test/role-bundle-app.test.ts
  to: check: apps/desktop/test/claude-roles.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/role-bundle-texts.test.ts apps/desktop/test/role-bundle-app.test.ts
  ```

- **역할 세션의 시스템 프롬프트는 데몬이 쓰는 파일 하나로 끝납니다. 그 파일은 머리말, core, 에이전트 계약, 그리고 그 단계가 밝히는 문서를 차례로 통째로 담습니다.** (`docs/architecture.ko.md` line 193)
  The cases of the documents each role's definition and stage names left `role-bundle.test.ts`, and the case of the hook that stays there states nothing of a role session's system prompt.

  ```
  change
  file: docs/architecture.ko.md
  section: 세션마다 싣는 것
  from: check: apps/desktop/test/claude-roles.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/role-bundle.test.ts apps/desktop/test/role-bundle-app.test.ts
  to: check: apps/desktop/test/claude-roles.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/role-bundle-texts.test.ts apps/desktop/test/role-bundle-app.test.ts
  ```

- **A Claude Code pane carries the Owl Chain where the folder it opens in holds Owlery's check.** (`docs/architecture.md` line 202)
  The cases of what the bundle tells a pane's session and its `choose-route` left `role-bundle.test.ts`, and the rule states nothing of the hook, whose case stays there.

  ```
  change
  file: docs/architecture.md
  section: What each session loads
  from: check: apps/desktop/test/hooks.test.ts apps/desktop/test/pane-chain.test.ts apps/desktop/test/records-place-workflow.test.ts apps/desktop/test/daemon-panes-claude.test.ts apps/desktop/test/role-bundle.test.ts apps/desktop/test/role-bundle-app.test.ts
  to: check: apps/desktop/test/hooks.test.ts apps/desktop/test/pane-chain.test.ts apps/desktop/test/records-place-workflow.test.ts apps/desktop/test/daemon-panes-claude.test.ts apps/desktop/test/role-bundle-texts.test.ts apps/desktop/test/role-bundle-app.test.ts
  ```

- **Claude Code 칸은 자기가 열리는 폴더에 Owlery의 검사가 있으면 Owl Chain을 싣습니다.** (`docs/architecture.ko.md` line 202)
  The cases of what the bundle tells a pane's session and its `choose-route` left `role-bundle.test.ts`, and the rule states nothing of the hook, whose case stays there.

  ```
  change
  file: docs/architecture.ko.md
  section: 세션마다 싣는 것
  from: check: apps/desktop/test/hooks.test.ts apps/desktop/test/pane-chain.test.ts apps/desktop/test/records-place-workflow.test.ts apps/desktop/test/daemon-panes-claude.test.ts apps/desktop/test/role-bundle.test.ts apps/desktop/test/role-bundle-app.test.ts
  to: check: apps/desktop/test/hooks.test.ts apps/desktop/test/pane-chain.test.ts apps/desktop/test/records-place-workflow.test.ts apps/desktop/test/daemon-panes-claude.test.ts apps/desktop/test/role-bundle-texts.test.ts apps/desktop/test/role-bundle-app.test.ts
  ```

- **Each text of the role bundle stands where the party that acts on it receives it, so a role session carries only what its stage acts on.** (`docs/architecture.md` line 214)
  Each case of where a text of the bundle stands left `role-bundle.test.ts`, and the case of the hook states nothing of it. Those of the texts the fix pass acts on stand in `role-bundle-review.test.ts` since round 1's fix pass at `ac0b2cef`, the rest in `role-bundle-texts.test.ts`, so the line names both, as the framer's fold for round 1 at `9a612572` writes it.

  ```
  change
  file: docs/architecture.md
  section: What each session loads
  from: check: apps/desktop/test/claude-roles.test.ts apps/desktop/test/role-bundle.test.ts
  to: check: apps/desktop/test/claude-roles.test.ts apps/desktop/test/role-bundle-texts.test.ts apps/desktop/test/role-bundle-review.test.ts
  ```

- **역할 묶음의 글은 그 글대로 움직이는 쪽이 받는 자리에 두고, 그래서 역할 세션은 자기 단계가 따르는 것만 싣습니다.** (`docs/architecture.ko.md` line 214)
  Each case of where a text of the bundle stands left `role-bundle.test.ts`, and the case of the hook states nothing of it. Those of the texts the fix pass acts on stand in `role-bundle-review.test.ts` since round 1's fix pass at `ac0b2cef`, the rest in `role-bundle-texts.test.ts`, so the line names both, as the framer's fold for round 1 at `9a612572` writes it.

  ```
  change
  file: docs/architecture.ko.md
  section: 세션마다 싣는 것
  from: check: apps/desktop/test/claude-roles.test.ts apps/desktop/test/role-bundle.test.ts
  to: check: apps/desktop/test/claude-roles.test.ts apps/desktop/test/role-bundle-texts.test.ts apps/desktop/test/role-bundle-review.test.ts
  ```

- **This repository's own records moved to IADD's forms with issue #354.** (`docs/architecture.md` line 250)
  holds: The two cases that left `pr-check-records.test.ts` read the folder `pr-check/` in the tree, the scripts `chain_check.py` loads and the licence and the notice beside them, and the rule states the move of this repository's records with issue #354.

- **이 저장소의 기록은 이슈 #354로 IADD의 형식으로 옮겼습니다.** (`docs/architecture.ko.md` line 250)
  holds: The two cases that left `pr-check-records.test.ts` read the folder `pr-check/` in the tree, the scripts `chain_check.py` loads and the licence and the notice beside them, and the rule states the move of this repository's records with issue #354.

- **What Owlery took from AgenticSeal is Owlery's own from the day it was taken, and a later change AgenticSeal makes to a taken text is weighed for Owlery's daemon, not copied.** (`docs/architecture.md` line 253)
  The rule's sentence that each folder of taken files keeps AgenticSeal's licence text and a notice is asserted by the two cases of the licence, which left `role-bundle.test.ts` and `pr-check-records.test.ts`, and the case of the scripts `chain_check.py` loads, which left `pr-check-records.test.ts` with it, holds the sentence that Owlery changes its copies of the check's scripts; no case that stays in either file states a sentence of the rule.

  ```
  change
  file: docs/architecture.md
  section: Where Owlery started
  from: check: apps/desktop/test/role-bundle.test.ts apps/desktop/test/pr-check-records.test.ts
  to: check: apps/desktop/test/role-bundle-texts.test.ts apps/desktop/test/pr-check-folder.test.ts
  ```

- **Owlery가 AgenticSeal에서 가져온 것은 가져온 날부터 Owlery의 것이고, AgenticSeal이 가져온 글에 뒤에 낸 변경은 베끼지 않고 Owlery의 데몬에 맞춰 따져 봅니다.** (`docs/architecture.ko.md` line 253)
  The rule's sentence that each folder of taken files keeps AgenticSeal's licence text and a notice is asserted by the two cases of the licence, which left `role-bundle.test.ts` and `pr-check-records.test.ts`, and the case of the scripts `chain_check.py` loads, which left `pr-check-records.test.ts` with it, holds the sentence that Owlery changes its copies of the check's scripts; no case that stays in either file states a sentence of the rule.

  ```
  change
  file: docs/architecture.ko.md
  section: Owlery가 출발한 곳
  from: check: apps/desktop/test/role-bundle.test.ts apps/desktop/test/pr-check-records.test.ts
  to: check: apps/desktop/test/role-bundle-texts.test.ts apps/desktop/test/pr-check-folder.test.ts
  ```

- **The PR check runs on GitHub without the app, and judges only a pull request that declares a work item.** (`docs/architecture.md` line 345)
  The rule's sentence that the workflow fetches `pr-check/` and runs `chain_check.py` stands on the case that the folder holds every script `chain_check.py` loads at the path the check reaches it by, which left `pr-check-records.test.ts`, and the check's runs that judge only a pull request that declares a work item stay there.

  ```
  change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: check: apps/desktop/test/pr-check-records.test.ts apps/desktop/test/records-place-workflow.test.ts
  to: check: apps/desktop/test/pr-check-records.test.ts apps/desktop/test/records-place-workflow.test.ts apps/desktop/test/pr-check-folder.test.ts
  ```

- **PR의 검사는 앱 없이 GitHub에서 돌고, 작업을 선언한 PR만 판정합니다.** (`docs/architecture.ko.md` line 345)
  The rule's sentence that the workflow fetches `pr-check/` and runs `chain_check.py` stands on the case that the folder holds every script `chain_check.py` loads at the path the check reaches it by, which left `pr-check-records.test.ts`, and the check's runs that judge only a pull request that declares a work item stay there.

  ```
  change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: check: apps/desktop/test/pr-check-records.test.ts apps/desktop/test/records-place-workflow.test.ts
  to: check: apps/desktop/test/pr-check-records.test.ts apps/desktop/test/records-place-workflow.test.ts apps/desktop/test/pr-check-folder.test.ts
  ```

- **A work item's records are the one source of the decisions made for it without asking, of the questions of its batch, and of any question an earlier build parked it with.** (`docs/architecture.md` line 348)
  The cases of a decision's and a question's blocks and of a block the reader refuses left `record-blocks.test.ts`, and the cases that stay compare the verdict, round and gate blocks with the check's reader, which `decisions.md` does not hold.

  ```
  change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: check: apps/desktop/test/record-blocks.test.ts apps/desktop/test/decision-record-text.test.ts
  to: check: apps/desktop/test/record-blocks-text.test.ts apps/desktop/test/decision-record-text.test.ts
  ```

- **작업의 기록은 묻지 않고 내린 결정, 그 작업의 묶음에 든 질문, 그리고 앞선 빌드가 그 작업을 멈춰 둔 질문이 있는 단 하나의 자리입니다.** (`docs/architecture.ko.md` line 348)
  The cases of a decision's and a question's blocks and of a block the reader refuses left `record-blocks.test.ts`, and the cases that stay compare the verdict, round and gate blocks with the check's reader, which `decisions.md` does not hold.

  ```
  change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: check: apps/desktop/test/record-blocks.test.ts apps/desktop/test/decision-record-text.test.ts
  to: check: apps/desktop/test/record-blocks-text.test.ts apps/desktop/test/decision-record-text.test.ts
  ```

- **Owlery's code writes and commits each stage's record, at the daemon's hand in its own chain and at the chain command's in a pane, and a role that judges writes none.** (`docs/architecture.md` line 354)
  holds: Neither case of the folder `pr-check/` that left `pr-check-records.test.ts` states how a stage's record is written and committed.

- **단계마다 그 기록은 Owlery의 코드가 쓰고 커밋하며, 판정하는 역할은 기록을 쓰지 않습니다. 데몬의 체인에서는 데몬이, 칸에서는 체인 명령이 씁니다.** (`docs/architecture.ko.md` line 354)
  holds: Neither case of the folder `pr-check/` that left `pr-check-records.test.ts` states how a stage's record is written and committed.

- **The inspection record is the newest verdict block of `inspection.md`, and it names who built the work, who inspected it and what produced it.** (`docs/architecture.md` line 357)
  The case of the session's id an `inspected-by:` line takes left `record-blocks.test.ts`, and the comparisons of the verdict block's lines with the check's reader stay there. Neither case of the folder `pr-check/` that left `pr-check-records.test.ts` states anything of the inspection record.

  ```
  change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/inspection-records.test.ts apps/desktop/test/record-blocks.test.ts apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-records.test.ts
  to: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/inspection-records.test.ts apps/desktop/test/record-blocks.test.ts apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-records.test.ts apps/desktop/test/record-blocks-text.test.ts
  ```

- **검수 기록은 `inspection.md`의 가장 새 판정 블록이고, 누가 만들었고 누가 검수했고 무엇이 검수를 냈는지를 밝힙니다.** (`docs/architecture.ko.md` line 357)
  The case of the session's id an `inspected-by:` line takes left `record-blocks.test.ts`, and the comparisons of the verdict block's lines with the check's reader stay there. Neither case of the folder `pr-check/` that left `pr-check-records.test.ts` states anything of the inspection record.

  ```
  change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/inspection-records.test.ts apps/desktop/test/record-blocks.test.ts apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-records.test.ts
  to: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/inspection-records.test.ts apps/desktop/test/record-blocks.test.ts apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-records.test.ts apps/desktop/test/record-blocks-text.test.ts
  ```

- **The check posts its verdict on the pull request's head commit as a check run the job writes, and a pull request's body shows the inspection as its record holds it.** (`docs/architecture.md` line 360)
  The cases of the inspection sheet between its markers and of the two sections replaced in an edited body left `pull-request.test.ts`, and the cases of the body composed from the head's records, whose inspection section copies the newest verdict block, stay there; neither case of the folder `pr-check/` that left `pr-check-records.test.ts` states anything of the body.

  ```
  change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: check: apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-records.test.ts apps/desktop/test/pr-check-body.test.ts apps/desktop/test/pr-check-body-section.test.ts apps/desktop/test/pr-check-post.test.ts apps/desktop/test/records-place-workflow.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/inspection-sheet.test.ts apps/desktop/test/daemon-open-pull-request.test.ts
  to: check: apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-records.test.ts apps/desktop/test/pr-check-body.test.ts apps/desktop/test/pr-check-body-section.test.ts apps/desktop/test/pr-check-post.test.ts apps/desktop/test/records-place-workflow.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/inspection-sheet.test.ts apps/desktop/test/daemon-open-pull-request.test.ts apps/desktop/test/pull-request-sections.test.ts
  ```

- **검사는 잡이 쓰는 check run으로 판정을 PR의 head 커밋에 올리고, PR의 본문은 기록에 있는 그대로 검수를 보입니다.** (`docs/architecture.ko.md` line 360)
  The cases of the inspection sheet between its markers and of the two sections replaced in an edited body left `pull-request.test.ts`, and the cases of the body composed from the head's records, whose inspection section copies the newest verdict block, stay there; neither case of the folder `pr-check/` that left `pr-check-records.test.ts` states anything of the body.

  ```
  change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: check: apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-records.test.ts apps/desktop/test/pr-check-body.test.ts apps/desktop/test/pr-check-body-section.test.ts apps/desktop/test/pr-check-post.test.ts apps/desktop/test/records-place-workflow.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/inspection-sheet.test.ts apps/desktop/test/daemon-open-pull-request.test.ts
  to: check: apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-records.test.ts apps/desktop/test/pr-check-body.test.ts apps/desktop/test/pr-check-body-section.test.ts apps/desktop/test/pr-check-post.test.ts apps/desktop/test/records-place-workflow.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/inspection-sheet.test.ts apps/desktop/test/daemon-open-pull-request.test.ts apps/desktop/test/pull-request-sections.test.ts
  ```

- **The role bundle holds one document for a pane's session and one hook, restates no order, and the orchestrator's definition is Owlery's own.** (`docs/architecture.md` line 394)
  The case of the one hook stays in `role-bundle.test.ts`, and the cases of the pane's document and the orchestrator's definition left it.

  ```
  change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: check: apps/desktop/test/role-bundle.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-orchestrator.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-judgments-route.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-handover.test.ts
  to: check: apps/desktop/test/role-bundle.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-orchestrator.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-judgments-route.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-handover.test.ts apps/desktop/test/role-bundle-texts.test.ts
  ```

- **역할 묶음에는 칸의 세션을 위한 문서 하나와 훅 하나가 있고, 묶음은 순서를 다시 적지 않으며, orchestrator의 정의는 Owlery가 직접 쓴 것입니다.** (`docs/architecture.ko.md` line 394)
  The case of the one hook stays in `role-bundle.test.ts`, and the cases of the pane's document and the orchestrator's definition left it.

  ```
  change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: check: apps/desktop/test/role-bundle.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-orchestrator.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-judgments-route.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-handover.test.ts
  to: check: apps/desktop/test/role-bundle.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-orchestrator.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-judgments-route.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-handover.test.ts apps/desktop/test/role-bundle-texts.test.ts
  ```

- **In a pane the session runs each stage, and the chain command keeps the order and writes each record.** (`docs/architecture.md` line 400)
  holds: Neither case of the folder `pr-check/` that left `pr-check-records.test.ts` states what the chain command does in a pane.

- **칸에서는 세션이 단계를 돌리고, 체인 명령이 순서를 지키고 기록을 씁니다.** (`docs/architecture.ko.md` line 400)
  holds: Neither case of the folder `pr-check/` that left `pr-check-records.test.ts` states what the chain command does in a pane.

- **Under `Automation` `yes` a pane's session does not stop its run with a question, and a hook of the bundle holds it.** (`docs/architecture.md` line 403)
  The case of the hook stays in `role-bundle.test.ts`, and the case that holds the sentence that a run rule is followed only from a source the run can name left it.

  ```
  change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: check: apps/desktop/test/chain-command-own-ends.test.ts apps/desktop/test/role-bundle.test.ts
  to: check: apps/desktop/test/chain-command-own-ends.test.ts apps/desktop/test/role-bundle.test.ts apps/desktop/test/role-bundle-texts.test.ts
  ```

- **`Automation`이 `yes`이면 칸의 세션은 질문으로 실행을 멈추지 않고, 묶음의 훅이 이것을 지킵니다.** (`docs/architecture.ko.md` line 403)
  The case of the hook stays in `role-bundle.test.ts`, and the case that holds the sentence that a run rule is followed only from a source the run can name left it.

  ```
  change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: check: apps/desktop/test/chain-command-own-ends.test.ts apps/desktop/test/role-bundle.test.ts
  to: check: apps/desktop/test/chain-command-own-ends.test.ts apps/desktop/test/role-bundle.test.ts apps/desktop/test/role-bundle-texts.test.ts
  ```

- **Under the routing answer `agentic`, the orchestrator asks once for the whole request, and afterwards decides.** (`docs/architecture.md` line 406)
  The case that a delegated merge waits until the person's look holds every heavy decision and no step is left moved to `pull-request-owed.test.ts`, and the case of the body's opening with the heavy decisions and the steps stays in `pull-request.test.ts`.

  ```
  change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: check: apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/daemon-record-reads.test.ts apps/desktop/test/chain-handover.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-judgments-route.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/view-decisions.test.ts apps/desktop/test/daemon-record-reads-pane.test.ts
  to: check: apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/daemon-record-reads.test.ts apps/desktop/test/chain-handover.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-judgments-route.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/view-decisions.test.ts apps/desktop/test/daemon-record-reads-pane.test.ts apps/desktop/test/pull-request-owed.test.ts
  ```

- **경로를 묻는 질문의 답이 `agentic`이면 orchestrator는 요청 전체에 대해 한 번만 묻고, 그 뒤에는 스스로 결정합니다.** (`docs/architecture.ko.md` line 406)
  The case that a delegated merge waits until the person's look holds every heavy decision and no step is left moved to `pull-request-owed.test.ts`, and the case of the body's opening with the heavy decisions and the steps stays in `pull-request.test.ts`.

  ```
  change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: check: apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/daemon-record-reads.test.ts apps/desktop/test/chain-handover.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-judgments-route.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/view-decisions.test.ts apps/desktop/test/daemon-record-reads-pane.test.ts
  to: check: apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/daemon-record-reads.test.ts apps/desktop/test/chain-handover.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-judgments-route.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/view-decisions.test.ts apps/desktop/test/daemon-record-reads-pane.test.ts apps/desktop/test/pull-request-owed.test.ts
  ```

- **After a cleared inspection the daemon pushes the commit it read as the branch's head and opens the pull request through the person's `gh`, and a chain that ends without one opens none.** (`docs/architecture.md` line 418)
  The cases of `mergeOwed` left `pull-request.test.ts`, and the cases of the push by the commit's id and of the calls of `gh` stay there.

  ```
  change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: check: apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/daemon-pull-request.test.ts apps/desktop/test/issues.test.ts
  to: check: apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/daemon-pull-request.test.ts apps/desktop/test/issues.test.ts apps/desktop/test/pull-request-owed.test.ts
  ```

- **검수가 합격하면 데몬은 브랜치의 head로 읽은 커밋을 올리고 사람의 `gh`로 PR을 열며, 합격한 검수 없이 끝난 체인은 PR을 열지 않습니다.** (`docs/architecture.ko.md` line 418)
  The cases of `mergeOwed` left `pull-request.test.ts`, and the cases of the push by the commit's id and of the calls of `gh` stay there.

  ```
  change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: check: apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/daemon-pull-request.test.ts apps/desktop/test/issues.test.ts
  to: check: apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/daemon-pull-request.test.ts apps/desktop/test/issues.test.ts apps/desktop/test/pull-request-owed.test.ts
  ```

- **A branch that took another work item's commits before its base held them is named at the commit that took them, and both chains refuse it.** (`docs/architecture.md` line 430)
  The case that a pane's session is told that `owed` refuses a branch that took another work item's commits left `role-bundle.test.ts`, and the hook's case states nothing of it.

  ```
  change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: check: apps/desktop/test/commit-reads.test.ts apps/desktop/test/daemon-reads-records.test.ts apps/desktop/test/chain-start-stopped.test.ts apps/desktop/test/chain-prompts.test.ts apps/desktop/test/chain-command.test.ts apps/desktop/test/role-bundle.test.ts
  to: check: apps/desktop/test/commit-reads.test.ts apps/desktop/test/daemon-reads-records.test.ts apps/desktop/test/chain-start-stopped.test.ts apps/desktop/test/chain-prompts.test.ts apps/desktop/test/chain-command.test.ts apps/desktop/test/role-bundle-texts.test.ts
  ```

- **기준이 아직 갖지 않은 다른 작업의 커밋을 가져온 브랜치는 그것을 가져온 커밋에서 이름이 불리고, 두 체인 모두 그 브랜치를 거절합니다.** (`docs/architecture.ko.md` line 430)
  The case that a pane's session is told that `owed` refuses a branch that took another work item's commits left `role-bundle.test.ts`, and the hook's case states nothing of it.

  ```
  change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: check: apps/desktop/test/commit-reads.test.ts apps/desktop/test/daemon-reads-records.test.ts apps/desktop/test/chain-start-stopped.test.ts apps/desktop/test/chain-prompts.test.ts apps/desktop/test/chain-command.test.ts apps/desktop/test/role-bundle.test.ts
  to: check: apps/desktop/test/commit-reads.test.ts apps/desktop/test/daemon-reads-records.test.ts apps/desktop/test/chain-start-stopped.test.ts apps/desktop/test/chain-prompts.test.ts apps/desktop/test/chain-command.test.ts apps/desktop/test/role-bundle-texts.test.ts
  ```

- **A review that does not converge, the ceiling of rounds and an inspector undecided past the ceiling of rulings end the rounds or the rulings, and never the work item: the daemon and the orchestrator settle what stands open from the code and the policies, and only what they cannot settle reaches the person, who reads it before the merge.** (`docs/architecture.md` line 451)
  The case of the orchestrator's rule of the settlement left `role-bundle.test.ts`, and the hook's case states nothing of it.

  ```
  change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-settlement.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-prompts.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/role-bundle.test.ts
  to: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-settlement.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-prompts.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/role-bundle-texts.test.ts
  ```

- **수렴하지 않는 리뷰, 회차의 상한, 판정의 상한을 넘긴 검수자의 `undecided`는 회차나 판정을 끝낼 뿐 작업을 멈추지 않습니다. 데몬과 orchestrator가 코드와 정책으로 열린 것을 정리하고, 정리하지 못한 것만 사람에게 가며, 사람은 머지 전에 그것을 읽습니다.** (`docs/architecture.ko.md` line 451)
  The case of the orchestrator's rule of the settlement left `role-bundle.test.ts`, and the hook's case states nothing of it.

  ```
  change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-settlement.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-prompts.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/role-bundle.test.ts
  to: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-settlement.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-prompts.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/role-bundle-texts.test.ts
  ```

- **A fix pass's prompt names each open finding whose `recurs:` line says it stands in a unit an earlier finding of the work item named, with each earlier finding of that unit, and says the pass owes the unit's whole class.** (`docs/architecture.md` line 454)
  The case of the proofer's `recurs:` line and the fix pass's whole class left `role-bundle.test.ts`, and the hook's case states nothing of it. That case stands in `role-bundle-review.test.ts` since round 1's fix pass at `ac0b2cef`, as the framer's fold for round 1 at `9a612572` writes the line.

  ```
  change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: check: apps/desktop/test/chain.test.ts apps/desktop/test/role-bundle.test.ts
  to: check: apps/desktop/test/chain.test.ts apps/desktop/test/role-bundle-review.test.ts
  ```

- **수정 패스의 프롬프트는 `recurs:` 줄이 작업의 앞선 발견이 짚은 단위에 선다고 말하는 열린 발견마다 그 단위의 앞선 발견을 모두 짚고, 그 패스가 단위의 부류 전체를 빚진다고 말합니다.** (`docs/architecture.ko.md` line 454)
  The case of the proofer's `recurs:` line and the fix pass's whole class left `role-bundle.test.ts`, and the hook's case states nothing of it. That case stands in `role-bundle-review.test.ts` since round 1's fix pass at `ac0b2cef`, as the framer's fold for round 1 at `9a612572` writes the line.

  ```
  change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: check: apps/desktop/test/chain.test.ts apps/desktop/test/role-bundle.test.ts
  to: check: apps/desktop/test/chain.test.ts apps/desktop/test/role-bundle-review.test.ts
  ```

- **A chain of findings that reaches its third finding means the rounds are not converging, and a first reopen is fixed as any finding is.** (`docs/architecture.md` line 457)
  The case of the orchestrator's definition, which names a chain's third finding, left `role-bundle.test.ts`, and the hook's case states nothing of it. The rule's sentence that a first reopen is fixed as any finding is stands on the fix pass's texts, whose cases stand in `role-bundle-review.test.ts` since round 1's fix pass at `ac0b2cef`, so the line names both files, as the framer's fold for round 1 at `9a612572` writes it.

  ```
  change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: check: apps/desktop/test/chain-finding-chains.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-settlement.test.ts apps/desktop/test/chain-prompts.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/role-bundle.test.ts
  to: check: apps/desktop/test/chain-finding-chains.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-settlement.test.ts apps/desktop/test/chain-prompts.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/role-bundle-texts.test.ts apps/desktop/test/role-bundle-review.test.ts
  ```

- **지적의 사슬이 세 번째 지적에 이르면 회차는 수렴하지 않습니다. 처음 다시 열린 지적은 다른 지적처럼 고칩니다.** (`docs/architecture.ko.md` line 457)
  The case of the orchestrator's definition, which names a chain's third finding, left `role-bundle.test.ts`, and the hook's case states nothing of it. The rule's sentence that a first reopen is fixed as any finding is stands on the fix pass's texts, whose cases stand in `role-bundle-review.test.ts` since round 1's fix pass at `ac0b2cef`, so the line names both files, as the framer's fold for round 1 at `9a612572` writes it.

  ```
  change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: check: apps/desktop/test/chain-finding-chains.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-settlement.test.ts apps/desktop/test/chain-prompts.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/role-bundle.test.ts
  to: check: apps/desktop/test/chain-finding-chains.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-settlement.test.ts apps/desktop/test/chain-prompts.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/role-bundle-texts.test.ts apps/desktop/test/role-bundle-review.test.ts
  ```

- **A person's press of "Merge" in a work item's view merges its pull request outside the chain, through the person's `gh`.** (`docs/architecture.md` line 472)
  holds: The press's reads of `gh pr view`, with `mergeable` and `mergeStateStatus`, are cases of the calls of `gh` that stay in `pull-request.test.ts`, and no case that left states the press.

- **사람이 작업 화면에서 "Merge"를 누르면 체인 밖에서, 사람의 `gh`로 작업의 PR을 머지합니다.** (`docs/architecture.ko.md` line 472)
  holds: The press's reads of `gh pr view`, with `mergeable` and `mergeStateStatus`, are cases of the calls of `gh` that stay in `pull-request.test.ts`, and no case that left states the press.

- **| Principle | What Owlery holds, and where |** (`docs/iadd.md` line 34)
  The cases of what the bundle's texts state of the principles left `role-bundle.test.ts`, and the hook's case states none of them.

  ```
  change
  file: docs/iadd.md
  section: What Owlery takes from each principle
  from: check: apps/desktop/test/claude-adapter.test.ts apps/desktop/test/claude-launch.test.ts apps/desktop/test/claude-roles.test.ts apps/desktop/test/decision-record-text.test.ts apps/desktop/test/role-bundle.test.ts apps/desktop/test/settle.test.ts apps/desktop/test/gate.test.ts
  to: check: apps/desktop/test/claude-adapter.test.ts apps/desktop/test/claude-launch.test.ts apps/desktop/test/claude-roles.test.ts apps/desktop/test/decision-record-text.test.ts apps/desktop/test/role-bundle-texts.test.ts apps/desktop/test/settle.test.ts apps/desktop/test/gate.test.ts
  ```

- **| 원칙 | Owlery가 지키는 것과 그 자리 |** (`docs/iadd.ko.md` line 34)
  The cases of what the bundle's texts state of the principles left `role-bundle.test.ts`, and the hook's case states none of them.

  ```
  change
  file: docs/iadd.ko.md
  section: Owlery가 원칙마다 가져오는 것
  from: check: apps/desktop/test/claude-adapter.test.ts apps/desktop/test/claude-launch.test.ts apps/desktop/test/claude-roles.test.ts apps/desktop/test/decision-record-text.test.ts apps/desktop/test/role-bundle.test.ts apps/desktop/test/settle.test.ts apps/desktop/test/gate.test.ts
  to: check: apps/desktop/test/claude-adapter.test.ts apps/desktop/test/claude-launch.test.ts apps/desktop/test/claude-roles.test.ts apps/desktop/test/decision-record-text.test.ts apps/desktop/test/role-bundle-texts.test.ts apps/desktop/test/settle.test.ts apps/desktop/test/gate.test.ts
  ```

- **The branches the person merges are a setting of each repository, a list of patterns in the syntax of a GitHub ruleset's branch names, and the list is `~DEFAULT_BRANCH` alone until the person changes it.** (`docs/iadd.md` line 82)
  The cases that Owlery merges into no branch the person merges, by the default branch and the patterns, and into none where it does not know the default branch, left `pull-request.test.ts`, and no case that stays there states the patterns.

  ```
  change
  file: docs/iadd.md
  section: A work item's route
  from: check: apps/desktop/test/protocol.test.ts apps/desktop/test/view-settings.test.ts apps/desktop/test/view-route.test.ts apps/desktop/test/daemon-route-work-item.test.ts apps/desktop/test/pull-request.test.ts
  to: check: apps/desktop/test/protocol.test.ts apps/desktop/test/view-settings.test.ts apps/desktop/test/view-route.test.ts apps/desktop/test/daemon-route-work-item.test.ts apps/desktop/test/pull-request-owed.test.ts
  ```

- **사람이 머지하는 브랜치는 저장소마다 둔 설정이고, GitHub ruleset이 브랜치 이름을 쓰는 문법의 패턴 목록이며, 사람이 바꾸기 전까지는 `~DEFAULT_BRANCH` 하나입니다.** (`docs/iadd.ko.md` line 82)
  The cases that Owlery merges into no branch the person merges, by the default branch and the patterns, and into none where it does not know the default branch, left `pull-request.test.ts`, and no case that stays there states the patterns.

  ```
  change
  file: docs/iadd.ko.md
  section: 작업의 경로
  from: check: apps/desktop/test/protocol.test.ts apps/desktop/test/view-settings.test.ts apps/desktop/test/view-route.test.ts apps/desktop/test/daemon-route-work-item.test.ts apps/desktop/test/pull-request.test.ts
  to: check: apps/desktop/test/protocol.test.ts apps/desktop/test/view-settings.test.ts apps/desktop/test/view-route.test.ts apps/desktop/test/daemon-route-work-item.test.ts apps/desktop/test/pull-request-owed.test.ts
  ```

- **The direct route keeps the window's work item and makes none in the records.** (`docs/iadd.md` line 87)
  The cases of what the bundle tells a session of the direct route left `role-bundle.test.ts`, and the hook's case states nothing of it; the check's title for a pull request that declares no work item is a case that stays in `pr-check-records.test.ts`.

  ```
  change
  file: docs/iadd.md
  section: A work item's route
  from: check: apps/desktop/test/pr-check-records.test.ts apps/desktop/test/decision-record.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-command-setup.test.ts apps/desktop/test/role-bundle.test.ts
  to: check: apps/desktop/test/pr-check-records.test.ts apps/desktop/test/decision-record.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-command-setup.test.ts apps/desktop/test/role-bundle-texts.test.ts
  ```

- **직접 경로는 창의 작업을 그대로 두고, 기록에는 작업을 만들지 않습니다.** (`docs/iadd.ko.md` line 87)
  The cases of what the bundle tells a session of the direct route left `role-bundle.test.ts`, and the hook's case states nothing of it; the check's title for a pull request that declares no work item is a case that stays in `pr-check-records.test.ts`.

  ```
  change
  file: docs/iadd.ko.md
  section: 작업의 경로
  from: check: apps/desktop/test/pr-check-records.test.ts apps/desktop/test/decision-record.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-command-setup.test.ts apps/desktop/test/role-bundle.test.ts
  to: check: apps/desktop/test/pr-check-records.test.ts apps/desktop/test/decision-record.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-command-setup.test.ts apps/desktop/test/role-bundle-texts.test.ts
  ```

- **A field a script reads stands inside an `iadd` block** (`docs/iadd.md` line 124)
  The cases of the route block, a step, a stage's answer and the session's id left `record-blocks.test.ts`, and the comparisons of the round, inspection and gate blocks with the check's reader stay there; neither case of the folder `pr-check/` states anything of the grammar.

  ```
  change
  file: docs/iadd.md
  section: The record blocks
  from: check: apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-orchestrator.test.ts apps/desktop/test/decision-record-text.test.ts apps/desktop/test/routing-declaration.test.ts apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/record-blocks.test.ts apps/desktop/test/pr-check-records.test.ts
  to: check: apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-orchestrator.test.ts apps/desktop/test/decision-record-text.test.ts apps/desktop/test/routing-declaration.test.ts apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/record-blocks.test.ts apps/desktop/test/pr-check-records.test.ts apps/desktop/test/record-blocks-text.test.ts
  ```

- **스크립트가 읽는 필드는 `iadd` 블록 안에 둡니다.** (`docs/iadd.ko.md` line 124)
  The cases of the route block, a step, a stage's answer and the session's id left `record-blocks.test.ts`, and the comparisons of the round, inspection and gate blocks with the check's reader stay there; neither case of the folder `pr-check/` states anything of the grammar.

  ```
  change
  file: docs/iadd.ko.md
  section: 기록의 블록
  from: check: apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-orchestrator.test.ts apps/desktop/test/decision-record-text.test.ts apps/desktop/test/routing-declaration.test.ts apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/record-blocks.test.ts apps/desktop/test/pr-check-records.test.ts
  to: check: apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-orchestrator.test.ts apps/desktop/test/decision-record-text.test.ts apps/desktop/test/routing-declaration.test.ts apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/record-blocks.test.ts apps/desktop/test/pr-check-records.test.ts apps/desktop/test/record-blocks-text.test.ts
  ```

- **The check and Owlery's chain take a small last fix pass that the inspection confirms in place of a verifying round.** (`docs/iadd.md` line 154)
  holds: The comparison of a verdict block's `confirms:` lines stays in `record-blocks.test.ts`, the check's runs of a small fix pass stay in `pr-check-records.test.ts`, and no case that left states the small change.

- **검사와 Owlery의 체인은 검수가 확인한 작은 마지막 수정 패스를 검증 회차 대신 받아들입니다.** (`docs/iadd.ko.md` line 154)
  holds: The comparison of a verdict block's `confirms:` lines stays in `record-blocks.test.ts`, the check's runs of a small fix pass stay in `pr-check-records.test.ts`, and no case that left states the small change.

- **A repository names the inspector modules it accepts, and an inspection by another module clears none of its pull requests.** (`docs/iadd.md` line 157)
  holds: Neither case of the folder `pr-check/` that left `pr-check-records.test.ts` states the accepted inspectors.

- **저장소는 자기가 받아들이는 검수자 모듈을 밝히고, 다른 모듈의 검수는 그 저장소의 PR을 하나도 통과시키지 못합니다.** (`docs/iadd.ko.md` line 157)
  holds: Neither case of the folder `pr-check/` that left `pr-check-records.test.ts` states the accepted inspectors.

- **Whoever made it does not clear it.** (`docs/iadd.md` line 233)
  Item 7's conditions of Owlery's merge are cases of `mergeOwed`, which left `pull-request.test.ts`, and the case of what `gh` gives of the check `inspection` stays there; neither case of the folder `pr-check/` that left `pr-check-records.test.ts` states an invariant.

  ```
  change
  file: docs/iadd.md
  section: What holds for every workflow
  from: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-records.test.ts apps/desktop/test/pr-check-gate.test.ts apps/desktop/test/pr-check-post.test.ts apps/desktop/test/inspection-state.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/gate.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/chain-skeletons.test.ts apps/desktop/test/daemon-open-pull-request.test.ts apps/desktop/test/pr-check-hotfix.test.ts apps/desktop/test/daemon-merge-pull-request.test.ts apps/desktop/test/merge-offer.test.ts
  to: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-records.test.ts apps/desktop/test/pr-check-gate.test.ts apps/desktop/test/pr-check-post.test.ts apps/desktop/test/inspection-state.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/gate.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/chain-skeletons.test.ts apps/desktop/test/daemon-open-pull-request.test.ts apps/desktop/test/pr-check-hotfix.test.ts apps/desktop/test/daemon-merge-pull-request.test.ts apps/desktop/test/merge-offer.test.ts apps/desktop/test/pull-request-owed.test.ts
  ```

- **만든 쪽은 합격시키지 않는다.** (`docs/iadd.ko.md` line 233)
  Item 7's conditions of Owlery's merge are cases of `mergeOwed`, which left `pull-request.test.ts`, and the case of what `gh` gives of the check `inspection` stays there; neither case of the folder `pr-check/` that left `pr-check-records.test.ts` states an invariant.

  ```
  change
  file: docs/iadd.ko.md
  section: 모든 워크플로에 성립하는 것
  from: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-records.test.ts apps/desktop/test/pr-check-gate.test.ts apps/desktop/test/pr-check-post.test.ts apps/desktop/test/inspection-state.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/gate.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/chain-skeletons.test.ts apps/desktop/test/daemon-open-pull-request.test.ts apps/desktop/test/pr-check-hotfix.test.ts apps/desktop/test/daemon-merge-pull-request.test.ts apps/desktop/test/merge-offer.test.ts
  to: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-records.test.ts apps/desktop/test/pr-check-gate.test.ts apps/desktop/test/pr-check-post.test.ts apps/desktop/test/inspection-state.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/gate.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/chain-skeletons.test.ts apps/desktop/test/daemon-open-pull-request.test.ts apps/desktop/test/pr-check-hotfix.test.ts apps/desktop/test/daemon-merge-pull-request.test.ts apps/desktop/test/merge-offer.test.ts apps/desktop/test/pull-request-owed.test.ts
  ```

- **The "New work item" form takes the work item's route and where its run ends at the creation, and the work item's view changes them later.** (`docs/product.md` line 62)
  The case that Owlery merges only where the person chose the merge in Owlery's window left `pull-request.test.ts`, and no case that stays there states the form's route.

  ```
  change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: check: apps/desktop/test/view-route.test.ts apps/desktop/test/protocol.test.ts apps/desktop/test/view-menus.test.ts apps/desktop/test/view-decisions.test.ts apps/desktop/test/work-item-form.test.ts apps/desktop/test/daemon-route-work-item.test.ts apps/desktop/test/hooks.test.ts apps/desktop/test/pane-chain.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/daemon-route-work-item-panes.test.ts
  to: check: apps/desktop/test/view-route.test.ts apps/desktop/test/protocol.test.ts apps/desktop/test/view-menus.test.ts apps/desktop/test/view-decisions.test.ts apps/desktop/test/work-item-form.test.ts apps/desktop/test/daemon-route-work-item.test.ts apps/desktop/test/hooks.test.ts apps/desktop/test/pane-chain.test.ts apps/desktop/test/pull-request-owed.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/daemon-route-work-item-panes.test.ts
  ```

- **"New work item" 양식은 작업의 경로와 실행이 끝나는 곳을 작업을 만들 때 받고, 작업 화면이 나중에 그것을 바꿉니다.** (`docs/product.ko.md` line 62)
  The case that Owlery merges only where the person chose the merge in Owlery's window left `pull-request.test.ts`, and no case that stays there states the form's route.

  ```
  change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: check: apps/desktop/test/view-route.test.ts apps/desktop/test/protocol.test.ts apps/desktop/test/view-menus.test.ts apps/desktop/test/view-decisions.test.ts apps/desktop/test/work-item-form.test.ts apps/desktop/test/daemon-route-work-item.test.ts apps/desktop/test/hooks.test.ts apps/desktop/test/pane-chain.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/daemon-route-work-item-panes.test.ts
  to: check: apps/desktop/test/view-route.test.ts apps/desktop/test/protocol.test.ts apps/desktop/test/view-menus.test.ts apps/desktop/test/view-decisions.test.ts apps/desktop/test/work-item-form.test.ts apps/desktop/test/daemon-route-work-item.test.ts apps/desktop/test/hooks.test.ts apps/desktop/test/pane-chain.test.ts apps/desktop/test/pull-request-owed.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/daemon-route-work-item-panes.test.ts
  ```

- **The inspection sheet.** (`docs/product.md` line 98)
  The cases of the inspection sheet written into a body left `pull-request.test.ts`, and the cases of the body composed with that section stay there.

  ```
  change
  file: docs/product.md
  section: The inspection
  from: check: apps/desktop/test/inspection-sheet.test.ts apps/desktop/test/inspection-sheet-records.test.ts apps/desktop/test/inspection-sheet-view.test.ts apps/desktop/test/pull-request.test.ts
  to: check: apps/desktop/test/inspection-sheet.test.ts apps/desktop/test/inspection-sheet-records.test.ts apps/desktop/test/inspection-sheet-view.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/pull-request-sections.test.ts
  ```

- **검수 시트.** (`docs/product.ko.md` line 98)
  The cases of the inspection sheet written into a body left `pull-request.test.ts`, and the cases of the body composed with that section stay there.

  ```
  change
  file: docs/product.ko.md
  section: 검수
  from: check: apps/desktop/test/inspection-sheet.test.ts apps/desktop/test/inspection-sheet-records.test.ts apps/desktop/test/inspection-sheet-view.test.ts apps/desktop/test/pull-request.test.ts
  to: check: apps/desktop/test/inspection-sheet.test.ts apps/desktop/test/inspection-sheet-records.test.ts apps/desktop/test/inspection-sheet-view.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/pull-request-sections.test.ts
  ```

- **The install downloads Electron's binary, and the launcher starts no run where the installed Electron cannot start.** (`docs/testing.md` line 28)
  The cases of what the check names as missing, in which folder and with which command, and of `ELECTRON_OVERRIDE_DIST_PATH`, left `installed-electron.test.ts`, and the cases that the launcher exits 1 before its turn and downloads nothing stay there.

  ```
  change
  file: docs/testing.md
  section: The layers
  from: check: apps/desktop/test/installed-electron.test.ts
  to: check: apps/desktop/test/installed-electron.test.ts apps/desktop/test/installed-electron-check.test.ts
  ```

- **설치가 Electron의 바이너리를 내려받고, 설치된 Electron이 시작할 수 없으면 실행기는 실행을 시작하지 않습니다.** (`docs/testing.ko.md` line 28)
  The cases of what the check names as missing, in which folder and with which command, and of `ELECTRON_OVERRIDE_DIST_PATH`, left `installed-electron.test.ts`, and the cases that the launcher exits 1 before its turn and downloads nothing stay there.

  ```
  change
  file: docs/testing.ko.md
  section: 레이어
  from: check: apps/desktop/test/installed-electron.test.ts
  to: check: apps/desktop/test/installed-electron.test.ts apps/desktop/test/installed-electron-check.test.ts
  ```

