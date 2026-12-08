# Phase 5: 1796730552-83-process-and-built-app-files-were-never-read-case-by-case

## What this phase found

The phase started from `440e37f4`. Its build commits are `2a0eca9f`, which moves the cases of the suite and gate group and of `suite-turn.test.ts`, and `fe78e643`, which rewrites the docstring of `CORES` in `suite-turn-slots.test.ts`. No file under `apps/desktop/src` changed, and `apps/desktop/test/process-guard.ts` stands as `440e37f4` holds it.

**No merge of the base was owed (read and executed).** `frame/plan.md` *Phases* row 5 has the phase merge the base first where #1030 or #1026 merged into the release branch. On 2026-12-08, `gh issue view` read both issues as open, and `gh pr view 1066` read #1030's pull request as an open draft. `git fetch origin --prune` read `origin/release/v0.6.0` at `545e37ce`, which `git merge-base --is-ancestor origin/release/v0.6.0 HEAD` (exit 1) shows the branch does not hold. That commit is #1044's first part (#1067). `git diff --name-only 174d592f 545e37ce` names `daemon-route.ts`, `repositories.ts` and the new `route-change.ts` under `apps/desktop/src/daemon`, and four daemon and route test files, none of them a file of this phase. `node apps/desktop/scripts/tests-reading.mjs` over the first two, at `2a0eca9f`, names none of the phase's 13 files. So the phase merged nothing.

**The frame holds (read).** I read `frame/design.md` *Scope* items 2 to 5, H1 to H3, A2 to A8 and G10, `frame/plan.md` *Phases* row 5, and the rows of #1030 and #1026 in *Overlap with the release*, against the tree at `440e37f4`. I also read them against `docs/testing.md` *The layers*. Each of the 12 files *Scope* item 2 names for the group, and `suite-turn.test.ts`, stands at its path with `// layer: process` as its first line. G10's count holds: 7 cases of `suite-turn.test.ts` passed under the guard of `logic`. The phase meets no departure from the frame.

**The guard runs of H1 (executed).** Each run used the 13 files as `440e37f4` holds them. A script swapped each first line from `// layer: process` to `// layer: logic`, asserting each swap, and swapped it back after the run. `git status --porcelain` printed nothing before and after each run. The command, run in `apps/desktop`, was `node scripts/test-in-electron.mjs --reporter=json --outputFile=<scratch>/<name>.json` with the 13 files, each `test/<name>.test.ts`. The loads are the 1-minute figure of `sysctl -n vm.loadavg`. For the second run, contract rule 22's scratch index form put `process-guard.ts` into the worktree as `2918c077` holds it, and restored it from HEAD after the run.

| Run | `process-guard.ts` as at | Load before | Load after | Tests | Passed | Failed | Not run | Passed after a refused start |
|---|---|---|---|---|---|---|---|---|
| with the end of a case and its start (H3) | `440e37f4` | 3.33 | 3.06 | 143 | 33 | 39 | 71 | 0 |
| with no end of a case | `2918c077` | 2.97 | 2.52 | 143 | 33 | 39 | 71 | 0 |

A `diff` of the two runs' summaries, one line per case with its status and whether its failure holds the guard's sentence, differs at two cases of `source-reads.test.ts` alone: "ends a read the source does not answer at the limit…" and "ends the git of a read under way at the close…". Each failed in both runs. With H3's guard, each failed with the guard's sentence at the end of the case, so its code caught the refusal. With no end of a case, each failed on an assertion. No case's status differs, so no case of the group passed after catching a refused start.

Of the other failures, 35 failed with the guard's sentence in both runs. The two cases of the group *a run the launcher starts* in `test-failures.test.ts` failed on their assertions in both runs. That group's `beforeAll` catches the error of the launcher's run it starts, and the guard refused that start. H3 charges a refusal made in a `beforeAll` to no case, so the end of a case did not fail them.

The 71 cases the run did not run are:
- every case of five files, whose `world` (`apps/desktop/test/worlds.ts#world`) builds with git in a `beforeAll` of the file: `file-sizes-notice.test.ts`, 8 cases; `gate-course.test.ts`, 10; `gate-reruns.test.ts`, 12; `repository-gate.test.ts`, 23; `worlds.test.ts`, 8;
- the 4 cases of *the refusing arm* of `reach-guard.test.ts`, the 4 of *a run of each layer's file* of `slowed-process.test.ts`, and the 2 of *the waits in a run of the configuration's projects* of `waits.test.ts`, each group's `beforeAll` starting runs of vitest over fixture files.

The groups of the 33 passing cases have no `beforeAll` and no `afterAll`. The hooks of their files are an `afterEach` in `gate-checks.test.ts`, `suite-environment.test.ts` and `suite-turn.test.ts`, and an `afterAll` in `reach-guard.test.ts`, `test-failures.test.ts` and `waits.test.ts`. Each of them runs cleanups alone: it removes folders, closes servers, or kills a launcher a case started. So no refusal made outside a case passed unseen (H3's *Read by*).

I read the body of each case, all 143. Each table below has a row for every case the run reports, but `suite-turn.test.ts`, one of the seven files #1020's phase 7 sorted, whose table holds a row for each of its 7 cases that passed under the guard of `logic`, as H1 gives. Each `it.each` row counts as its own case.

**The moves (executed).** The 33 passing cases moved to 6 new `logic` files, each holding one subject.
- A script cut each range of lines, asserting the line before the range, its first and last lines and the line after it before it wrote anything. It built each new file from a header, its imports, the helpers copied as lines of the file as `440e37f4` held them, and the cut ranges.
- `git diff -U0` removed 485 lines that are not blank from the six `process` files. I checked each against the lines of the six new files. Each removed line stands in a new file except 23: the parted files' header comments, which now name where their moved cases stand, and their import lines. So each body and each expected value is what it was, and no comment inside a body changed.
- Each moved case keeps its group's name in its new file, so its full name is the one it had. The groups of `suite-environment.test.ts` held cases that stay, so `suite-environment-reads.test.ts` repeats the names of *the launcher's PATH*, *the suite's git* and *the wrapper of the stand-ins*.
- The new files copy the helpers and the constants the moved cases read:
  - `gate-checks-values.test.ts`: `NAME`, `DIRECTORY`, `BROAD`, `LINT` and `configOf`.
  - `test-failures-record.test.ts`: `APP_DIR`, `REPORTER`, the cleanups with their `afterAll`, and `folder`. The helpers `testCase`, `module`, `Modules` and `report` moved, since no case that stays reads them.
  - `suite-environment-reads.test.ts`: the cleanups with their `afterEach`, `folder`, `realGitGiving` and `XCODE_GIT`.
  - `waits-calls.test.ts`: the cleanups with their `afterAll`. `SEEN_MS` and `boundOf` moved.
  - `reach-guard-judgment.test.ts`: `APP_DIR`, `GUARD`, the cleanups with their `afterAll`, and `folder`.
  - `suite-turn-slots.test.ts`: `APP_DIR`, `CORES`, the cleanups with their `afterEach`, `until`, `freePorts`, `occupy`, `free`, `lineOn`, `withClock`, `waits`, `waitsForSlots` and `starts`.
- The docstring of `CORES`, copied with it, said that a launcher the case starts counts the slots, and no case of `suite-turn-slots.test.ts` starts one. The read of the range found it, and `fe78e643` rewrote it to name what reads `CORES` there: the default count of `waitsForSlots`. After it, `node scripts/test-in-electron.mjs --project=logic test/suite-turn-slots.test.ts test/citations.test.ts` in `apps/desktop` passed 22 tests.
- The `process` files keep their own copies where a case that stays reads them. `suite-environment.test.ts` no longer holds `XCODE_GIT`, and `reach-guard.test.ts` no longer holds `GUARD`, since none of their remaining cases reads them.
- `pnpm exec tsc --noEmit --noUnusedLocals -p .` in `apps/desktop` names no unused name in the 12 test files the phase changed.

**The declarations of the places the moved cases reach (executed).** The moved cases of `test-failures.test.ts` take `REPORTER` from `ownPath("apps/desktop/scripts/test-failures.mjs", __filename)`, and the case that stays takes it too. So `scripts/suite-reads.mjs` now names `test-failures-record.test.ts` beside `test-failures.test.ts` among the readers of `apps/desktop/scripts/test-failures.mjs`. No other moved case reaches a path of the repository through `ownPath` or `ownFile`. `filesByLayer` reads `apps/desktop/test/`, which the guard leaves out.

**The comments that named where the cases stand (read).** `apps/desktop/scripts/suite-turn.mjs` said its cases stand in `test/suite-turn.test.ts`, and `apps/desktop/test/waits.ts` said its cases stand in `apps/desktop/test/waits.test.ts`. Each now names both files, as *Scope* item 3 has a comment that cites a moved file change with it. `docs/testing.md` line 180 and its Korean twin name a case of `suite-environment.test.ts` that now builds each `PATH` it checks after issue #200. That case is "gives, with the git xcrun names…", which names run 46172049317 of `check` and stays in that file, so the sentence holds.

**The choices of the row *left to the build* (read).** The readers are the framer's fold, which reads each file a case joined in its row's `Grounds`, and the proofer.
- New `logic` files, each `apps/desktop/test/<name>.test.ts`: `gate-checks-values`, `test-failures-record`, `suite-environment-reads`, `waits-calls`, `reach-guard-judgment` and `suite-turn-slots`.
- No `logic` file stood for the subject of any of these: `src/daemon/gate-checks.ts` with `chain/step.ts#checkOwed`, `scripts/test-failures.mjs`, `scripts/test-in-electron.mjs#suiteEnvironment`, `test/waits.ts`, `test/reach-guard.ts#reachOf`, or `scripts/suite-turn.mjs`.
  - `chain.test.ts` is a `logic` file that imports `chain/step.ts`. Its cases hold the step a chain owes, not the check the gate's step owes, and it stands at 820 lines.
  - `launcher-words.test.ts` is a `logic` file of `scripts/test-in-electron.mjs#launcherWords`, the launcher's reading of its words, another subject than the environment it gives vitest.
- The header of each parted file now names where its moved cases stand.

**Cases that start a process only for a fixture, where a function decides before it (read).** *Scope*'s Out names this class, for #1065. Each such case is sorted `function now` and stays, and its row says so.
- `worlds.test.ts`: "refuses a world whose value holds a function, since the copy of a function would still name the build's folder". `readWorld` throws at `functionsIn` before it reads a file, and the case starts git only to make the temporary repository whose folder the value names. The guard run did not run it, since its file's world builds in a `beforeAll`.

Some cases decide before any process, but the process the case starts is the unit itself. So I named none of them for #1065:
- `file-sizes-notice.test.ts`: "refuses in one line an argument other than none or --grew with a ref…". The command refuses before it starts git, and the case's fact is the command's exit and its error line, as `node` runs `scripts/file-sizes-notice.mjs`, which exports no function that reads the arguments.
- `repository-gate.test.ts`: "refuses with --decide a base that names no commit…", whose last two refusals come before git, as `node` runs `scripts/gate.mjs`, which exports no function.

**The cases the guard run did not run whose body needs no process (read).** Each stays, as *Scope* item 3 keeps a case the guard run did not run. A run that holds it apart from its file's or group's setup could sort it.
- `repository-gate.test.ts`: the 3 cases of *the documents the suite reads and the places it reaches by their paths*. Each calls `ownFile` or `ownPath`, or reads with `existsSync` the paths of `scripts/suite-reads.mjs`. The file's world builds in a `beforeAll` of the file, so no case of the file ran.
- `slowed-process.test.ts`: "reads the slowing from the variable…". It calls `slowedProcessOf` with environments given as values. Its group's `beforeAll` starts three runs of vitest.

**No case is sorted `after a split` (read).** `gate-checks.test.ts` imports `chain/standing.ts` and `chain/step.ts`, which #1059, part 11 of #1044's cut, names (`frame/design.md` G8). Its cases call `standingOf`, `checksAt` and `checkChanges` directly over a temporary repository, and `checkOwed` with values. So each is `function now`. #1059's rows are the decisions inside `runChain`, which no case of this phase reaches.

**File sizes (read).** The largest changed file is `suite-turn.test.ts` at 545 lines. Every changed file holds under 800.

**The duplicates this read met (read).** None. Two pairs look alike but are not duplicates:
- `gate-course.test.ts` "fails with 1 where its line cannot be written" and `gate-reruns.test.ts` "fails with 1, and runs no file again, where the first run's line cannot be written". The first gate's run of test files passes in the first case and fails in the second, and the second asserts that no file runs again.
- `suite-turn.test.ts` "starts without its slots where the turn's port cannot be bound" calls `takeSlots` with a listen that refuses the turn's port, and `suite-turn-slots.test.ts` "starts without its slots where a slot's port is held…" with a listen that refuses a slot's port, another arm of `takeSlots`.

I compared no case against every other case of the suite, which is #1045's method.

**Runs of the phase (executed).** Each ran through the launcher, `node scripts/test-in-electron.mjs` in `apps/desktop`, at `2a0eca9f`.
- `node apps/desktop/scripts/tests-reading.mjs` over the paths the phase changed, but `scripts/suite-reads.mjs` and `apps/desktop/test/waits.ts`, lists 18 files: the 12 test files the phase changed or added, `citations.test.ts`, `file-sizes.test.ts`, `installed-electron.test.ts`, `launcher-list.test.ts`, `launcher-words.test.ts` and `stand-ins.test.ts`. I ran them together with the other 4 test files whose text names `suite-reads`, found by `grep -l suite-reads apps/desktop/test/*.test.ts`: `gate-course`, `records-place-config`, `repository-gate` and `tests-reading`, the last two of which import `scripts/suite-reads.mjs`. Each new file ran under `logic` and each parted file under `process`. The 22 files ran under a load of 17.40 before and 12.59 after: 160 tests, 159 passed.
- The one that failed is a case this phase did not change: `suite-turn.test.ts` "holds the turn while it waits for many slots, so a later run of one file waits until it has taken them, and starts after it (R11)". It failed at line 384, where it reads that the later run's vitest started after the second run's. Run alone next, `suite-turn.test.ts` passed its 18 tests under a load of 11.82 before and 9.31 after. So it failed in one run of two. The phase removed cases from its file and changed its header and an import, and no line its case or its helpers run.
- The listing for `scripts/suite-reads.mjs` over the phase's paths is 419 files, since every case that reaches the tree reads that file through `own-repository.ts`. The listing for `apps/desktop/test/waits.ts`, whose header comment alone changed, is 190 files. Both are the broad listing's, and the phase ran neither (`gaps.md` *Not verified*). For the comment, `skills/verify/SKILL.md` *The narrow command still has to be able to fail* asks that the module still imports, which the runs of `waits-calls.test.ts`, `waits.test.ts`, `suite-turn.test.ts` and `suite-turn-slots.test.ts` show, and `citations.test.ts` reads the comments.
- `--project=logic` over the 6 new files: 33 tests passed under a load of 9.13 before and 8.48 after. The longest file was `waits-calls.test.ts` at 2.60 s of the 5 s budget, whose cases wait on the real clock for spans of 100 ms to 300 ms by design, so A8 holds for this run.
- No slowed run. No case of a `process` file changed, and no hook or helper a staying case reads changed but in a comment: the headers of `apps/desktop/test/waits.ts` and `apps/desktop/scripts/suite-turn.mjs`. The parted files lost only their moved cases, the helpers and constants those cases alone read, and the imports those cases alone used. `docs/testing.md` *The runs of a work item* owes the slowed run for a changed case of `process`.
- `pnpm run typecheck` in `apps/desktop` at `2a0eca9f`: exit 0.
- No `agentic mutate` run: the phase moves cases and adds no behaviour (`skills/verify/SKILL.md` *The narrow command still has to be able to fail*, the row of names or places).

**What the two overlapping work items meet (read).** #1030's draft pull request #1066 changes the case "asks one slot for each file of `process`, `daemon`, `pty` and `app`…" and adds a case to its group, *the slots a run asks*, read by `git diff origin/release/v0.6.0...origin/test/1030-the-suites-wall-time-and-the-gate-and-load-after-the-cases-moved -- apps/desktop/test/suite-turn.test.ts` on 2026-12-08. That group now stands in `suite-turn-slots.test.ts`. So the item that merges second meets git's conflict at the lines that left `suite-turn.test.ts` (A7), and its merge puts #1030's change of that case, and its new case, in `suite-turn-slots.test.ts`, where its group stands. #1026's frame names `waits.test.ts`. Its cases of the bound for a state now stand in `waits-calls.test.ts`, and its case of the case limit stays in `waits.test.ts`.

**H1, the sorting record of each case of the suite and gate group and of the cases of `suite-turn.test.ts` that passed under the guard of `logic` (read).**

### `apps/desktop/test/file-sizes-notice.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| names with no argument each file under | function now | process | `scripts/file-sizes-notice.mjs#pastGuideNotice` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is the lines the command prints, run as `node` runs it, for the files of a working tree whose commits git holds. |
| says in one line that no file stands | function now | process | `scripts/file-sizes-notice.mjs#pastGuideNotice` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is the line the command prints, run as `node` runs it, where no file of that working tree stands past the guide. |
| names each file past the guide whose | function now | process | `scripts/file-sizes-notice.mjs#grewNotice` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is each file the working tree grew against the merge base git gives with a ref, a file git moved among them. |
| says in one line that no file grew | function now | process | `scripts/file-sizes-notice.mjs#grewNotice` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is the line for a working tree that git's reset and clean left with no file grown. |
| writes each line that names a file | function now | process | `scripts/file-sizes-notice.mjs#grewNotice` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is the annotation under GitHub Actions of each file the merge base git gives names. |
| says in one line which call of | function now | process | `scripts/file-sizes-notice.mjs#grewNotice` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is the call of git that fails for a ref that names no commit and for one that shares no history with HEAD. |
| says in one line which file or | function now | process | `scripts/file-sizes-notice.mjs#treeCounts` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is the line and the exit for a file and a folder the command cannot read, run as `node` runs it. |
| refuses in one line an argument other | function now | process | `scripts/file-sizes-notice.mjs` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is the command's exit and error line for each argument list, which the command gives before it reads git, run as `node` runs it. |

### `apps/desktop/test/gate-checks.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| owes the first check of the module's | function now | logic | `apps/desktop/src/daemon/chain/step.ts#checkOwed` | It joined `apps/desktop/test/gate-checks-values.test.ts`: it calls `checkOwed` with the checks and their standings given as values, and it passed under the guard of `logic` with the case's end. |
| owes the broad gate where it does | function now | logic | `apps/desktop/src/daemon/chain/step.ts#checkOwed` | It joined `apps/desktop/test/gate-checks-values.test.ts`: it calls `checkOwed` with the checks and their standings given as values, and it passed under the guard of `logic` with the case's end. |
| reads a check's command from `Broad gate` | function now | logic | `apps/desktop/src/daemon/gate-checks.ts#checkCommandOf` | It joined `apps/desktop/test/gate-checks-values.test.ts`: it calls `checkCommandOf` with config.json given as text, and it passed under the guard of `logic` with the case's end. |
| reads the command of every check of | function now | logic | `apps/desktop/src/daemon/gate-checks.ts#commandsOf` | It joined `apps/desktop/test/gate-checks-values.test.ts`: it calls `commandsOf` with config.json given as text, and it passed under the guard of `logic` with the case's end. |
| reads a check's input from its entry | function now | logic | `apps/desktop/src/daemon/gate-checks.ts#checkInputOf` | It joined `apps/desktop/test/gate-checks-values.test.ts`: it calls `checkInputOf` and `configPathOf` with config.json and the directory given as values, and it passed under the guard of `logic` with the case's end. |
| gives the repository's module's checks in its | function now | process | `apps/desktop/src/daemon/gate-checks.ts#checksAt` | Its fact is the checks of the module that each commit of a temporary repository holds, which `checksAt` reads through git. |
| holds each check by its own newest | function now | process | `apps/desktop/src/daemon/chain/standing.ts#standingOf` | Its fact is each check's standing at the head, which `standingOf` reads from the commits and the gate's record git holds after each change. |
| owes `lint` where a merge of the | function now | process | `apps/desktop/src/daemon/chain/standing.ts#standingOf` | Its fact is the standing after a merge git makes with the strategy `ours`, which leaves the head without the base's file. |
| holds a check whose input selects the | function now | process | `apps/desktop/src/daemon/chain/standing.ts#standingOf` | Its fact is the standing where a commit git holds changed the routing after the run of a check whose input selects every path. |
| names why it did not read a | function now | process | `apps/desktop/src/daemon/chain/standing.ts#standingOf` | Its fact is the standing where config.json, as git holds it at the head, names an input that does not read. |
| names each value of config.json a check | function now | process | `apps/desktop/src/daemon/gate-checks.ts#checkChanges` | Its fact is the values of config.json at the target and at the commit git gives as its merge base with the base, after a merge and on a branch with no shared history. |

### `apps/desktop/test/gate-course.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| runs the typecheck and every test file, | function now | process | `scripts/gate-course.mjs#course` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is what `scripts/gate.mjs`, run as `node` runs it with a stand-in `pnpm`, runs and says at a work item's first gate: the typecheck, every test file and the line written into the work item's record. |
| writes no line and runs no test | function now | process | `scripts/gate-course.mjs#course` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is what `scripts/gate.mjs`, run as `node` runs it with a stand-in `pnpm`, runs and says where the typecheck fails. |
| fails with 1 where its line cannot | function now | process | `scripts/gate-course.mjs#course` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is what `scripts/gate.mjs`, run as `node` runs it with a stand-in `pnpm`, runs and says where its line cannot be written. |
| reads its last run from the newest | function now | process | `scripts/gate-course.mjs#course` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is what `scripts/gate.mjs`, run as `node` runs it with a stand-in `pnpm`, runs and says after a run it reads from the newest line whose commit HEAD holds. |
| runs the typecheck alone for a change | function now | process | `scripts/gate-course.mjs#course` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is what `scripts/gate.mjs`, run as `node` runs it with a stand-in `pnpm`, runs and says for a change of code no test file reads and for a change of documents. |
| runs each file the line of a second run names | function now | process | `scripts/gate-course.mjs#course` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is what `scripts/gate.mjs`, run as `node` runs it with a stand-in `pnpm`, runs and says for the files a second run's line names and the built-app files a change of the `test:app` input reaches. |
| runs each file the line of a second run that | function now | process | `scripts/gate-course.mjs#course` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is what `scripts/gate.mjs`, run as `node` runs it with a stand-in `pnpm`, runs and says for the files a second run that failed names. |
| runs the files the last run failed | function now | process | `scripts/gate-course.mjs#course` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is what `scripts/gate.mjs`, run as `node` runs it with a stand-in `pnpm`, runs and says for a change of documents alone after a run that failed. |
| runs the typecheck and every test file where the change | function now | process | `scripts/gate-course.mjs#course` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is what `scripts/gate.mjs`, run as `node` runs it with a stand-in `pnpm`, runs and says for a change of the suite's harness and for a `Check inputs` that does not read. |
| runs the typecheck and every test file where the listing | function now | process | `scripts/gate-course.mjs#course` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is what `scripts/gate.mjs`, run as `node` runs it with a stand-in `pnpm`, runs and says where its listing of the files that read the change fails. |

### `apps/desktop/test/gate-reruns.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| runs the files that failed once more, | function now | process | `scripts/gate-course.mjs#course` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is what `scripts/gate.mjs`, run as `node` runs it with a stand-in `pnpm`, runs and says when the files that failed pass in the second run, with the folder of the records it removes. |
| appends the two lines to the trail/gate.md | function now | process | `scripts/gate-course.mjs#course` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is what `scripts/gate.mjs`, run as `node` runs it with a stand-in `pnpm`, runs and says of where its two lines stand, in the work item's `trail/gate.md` or printed. |
| passes where the work item's change holds | function now | process | `scripts/gate-course.mjs#course` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is what `scripts/gate.mjs`, run as `node` runs it with a stand-in `pnpm`, runs and says where the change holds a helper or a path of the harness and the second run passes. |
| runs the files that failed once more where | function now | process | `scripts/gate-course.mjs#course` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is what `scripts/gate.mjs`, run as `node` runs it with a stand-in `pnpm`, runs and says where no remote-tracking branch of main or of a release stands. |
| fails with the first run's code where | function now | process | `scripts/gate-course.mjs#course` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is what `scripts/gate.mjs`, run as `node` runs it with a stand-in `pnpm`, runs and says where the change holds a file that failed and passed in the second run. |
| reads the work item's change from the | function now | process | `scripts/gate-course.mjs#course` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is what `scripts/gate.mjs`, run as `node` runs it with a stand-in `pnpm`, runs and says where the change since the last run is the record alone and the work item's change, read from the nearest base, holds the file. |
| names a file the work item's change | function now | process | `scripts/gate-course.mjs#course` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is what `scripts/gate.mjs`, run as `node` runs it with a stand-in `pnpm`, runs and says where one file failed in both runs and the change holds the other. |
| fails with the second run's code where | function now | process | `scripts/gate-course.mjs#course` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is what `scripts/gate.mjs`, run as `node` runs it with a stand-in `pnpm`, runs and says where a file fails again. |
| runs no file again and writes no | function now | process | `scripts/gate-course.mjs#course` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is what `scripts/gate.mjs`, run as `node` runs it with a stand-in `pnpm`, runs and says for each record of a run that places its failure on no file. |
| writes no line for a second run | function now | process | `scripts/gate-course.mjs#course` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is what `scripts/gate.mjs`, run as `node` runs it with a stand-in `pnpm`, runs and says for a second run that leaves no record. |
| fails with 1, and runs no file | function now | process | `scripts/gate-course.mjs#course` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is what `scripts/gate.mjs`, run as `node` runs it with a stand-in `pnpm`, runs and says where the first run's line cannot be written. |
| ends that run with it, by the | running system | process | - | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is the gate's signal reaching the second run's process, a stand-in `pnpm` that would otherwise sleep 30 s. |

### `apps/desktop/test/reach-guard.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| names a path that exists under the | function now | logic | `apps/desktop/test/reach-guard.ts#reachOf` | It joined `apps/desktop/test/reach-guard-judgment.test.ts`: it calls `reachOf` with paths under a temporary folder that stands for the top, and it passed under the guard of `logic` with the case's end. |
| names no path that is the top | function now | logic | `apps/desktop/test/reach-guard.ts#reachOf` | It joined `apps/desktop/test/reach-guard-judgment.test.ts`: it calls `reachOf` with paths under a temporary folder that stands for the top, and it passed under the guard of `logic` with the case's end. |
| names no path under a `node_modules` folder, | function now | logic | `apps/desktop/test/reach-guard.ts#reachOf` | It joined `apps/desktop/test/reach-guard-judgment.test.ts`: it calls `reachOf` with paths under a temporary folder that stands for the top, and it passed under the guard of `logic` with the case's end. |
| names no path that is a declared | function now | logic | `apps/desktop/test/reach-guard.ts#reachOf` | It joined `apps/desktop/test/reach-guard-judgment.test.ts`: it calls `reachOf` with paths and declarations under a temporary folder that stands for the top, and it passed under the guard of `logic` with the case's end. |
| loads the guard as a setup file | function now | logic | `apps/desktop/vitest.config.mts#projectsOf` | It joined `apps/desktop/test/reach-guard-judgment.test.ts`: it reads the setup files of the projects `projectsOf` gives for a temporary folder, and it passed under the guard of `logic` with the case's end. |
| fails a case of every layer that | running system | process | - | The guard run did not run it, since its group's `beforeAll` starts three vitest runs of fixture files of its own; its fact is the guard's refusal of each read in those runs. |
| fails a case that starts a process | running system | process | - | The guard run did not run it, since its group's `beforeAll` starts three vitest runs of fixture files of its own; its fact is the guard's refusal of each start in those runs. |
| passes a case that reads or starts | running system | process | - | The guard run did not run it, since its group's `beforeAll` starts three vitest runs of fixture files of its own; its fact is what the guard lets through in those runs, processes that a fixture case starts among them. |
| admits a declaration only in the test | running system | process | - | The guard run did not run it, since its group's `beforeAll` starts three vitest runs of fixture files of its own; its fact is a declaration admitted in its own file alone, where two files run in two processes and in one. |

### `apps/desktop/test/repository-gate.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| runs the documents' leg and no typecheck | function now | process | `scripts/gate.mjs` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is what `scripts/gate.mjs`, run as `node` runs it with a stand-in `pnpm`, runs and says for a change of documents alone, and what `--decide` prints for it. |
| reads the change from the merge base, | function now | process | `scripts/gate.mjs` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is what `scripts/gate.mjs`, run as `node` runs it with a stand-in `pnpm`, runs and says with `--decide` where the release branch gained code after the branch was cut, read from the merge base git gives. |
| runs the typecheck and every test file at a first gate where the change holds a document | function now | process | `scripts/gate.mjs` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is what `scripts/gate.mjs`, run as `node` runs it with a stand-in `pnpm`, runs and says for a change of each document the suite reads, each committed on a branch git resets. |
| runs the typecheck and every test file at a first gate where the change holds a path | function now | process | `scripts/gate.mjs` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is what `scripts/gate.mjs`, run as `node` runs it with a stand-in `pnpm`, runs and says for a path outside the documents, committed, staged, changed in the working tree or not tracked. |
| runs the suite where a file outside | function now | process | `scripts/gate.mjs` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is what `scripts/gate.mjs`, run as `node` runs it with a stand-in `pnpm`, runs and says with `--decide` for a file that `git mv` moved into the documents. |
| runs the suite where the change is | function now | process | `scripts/gate.mjs` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is what `scripts/gate.mjs`, run as `node` runs it with a stand-in `pnpm`, runs and says with `--decide` for an empty change. |
| runs the typecheck and every test file where | function now | process | `scripts/gate.mjs` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is what `scripts/gate.mjs`, run as `node` runs it with a stand-in `pnpm`, runs and says where no remote-tracking branch of main or of a release stands. |
| runs no typecheck and no test file | function now | process | `scripts/gate-course.mjs#course` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is what `scripts/gate.mjs`, run as `node` runs it with a stand-in `pnpm`, runs and says where a merge of the base after the run brought documents alone. |
| names the run's commit as the base where its | function now | process | `scripts/gate-course.mjs#course` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is what `scripts/gate.mjs`, run as `node` runs it with a stand-in `pnpm`, runs and says where the run block holds AgenticSeal 0.50.0's plugin line. |
| reads the change since the run where | function now | process | `scripts/gate-course.mjs#course` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is what `scripts/gate.mjs`, run as `node` runs it with a stand-in `pnpm`, runs and says where a merge of the base after the run brought a code file. |
| reads from the nearest base, as a | function now | process | `scripts/gate-course.mjs#course` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is what `scripts/gate.mjs`, run as `node` runs it with a stand-in `pnpm`, runs and says for each record or routing it does not read as a last run, and for a detached HEAD. |
| names the run's commit as the base where only | function now | process | `scripts/gate-course.mjs#course` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is what `scripts/gate.mjs`, run as `node` runs it with a stand-in `pnpm`, runs and says where only the run's record followed the run, and after a change of code. |
| says in one line that the notice failed and | function now | process | `scripts/gate.mjs` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is what `scripts/gate.mjs`, run as `node` runs it with a stand-in `pnpm`, runs and says where the notice fails, for a base that shares no history with HEAD and for a HEAD with no commit. |
| prints after the documents' leg each file | function now | process | `scripts/file-sizes-notice.mjs#grewNotice` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is what `scripts/gate.mjs`, run as `node` runs it with a stand-in `pnpm`, runs and says of a file past the guide the change grew, after the documents' leg. |
| says in one line that the notice failed where | function now | process | `scripts/file-sizes-notice.mjs#treeCounts` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is what `scripts/gate.mjs`, run as `node` runs it with a stand-in `pnpm`, runs and says where a file under the folders cannot be read. |
| starts the run at once where the | function now | process | `scripts/gate-record.mjs#loadOf` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is what `scripts/gate.mjs`, run as `node` runs it with a stand-in `pnpm`, runs and says of the load the variable gives when the run started and when it ended. |
| says in its line that the load | function now | process | `scripts/gate-record.mjs#loadOf` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is what `scripts/gate.mjs`, run as `node` runs it with a stand-in `pnpm`, runs and says where the machine gives no load or no count of cores. |
| reads no load and writes no line | function now | process | `scripts/gate.mjs` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is what `scripts/gate.mjs`, run as `node` runs it with a stand-in `pnpm`, runs and says with `--decide`, which reads no load. |
| stops at the documents' leg where it | function now | process | `scripts/gate.mjs` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is what `scripts/gate.mjs`, run as `node` runs it with a stand-in `pnpm`, runs and says where the documents' leg fails. |
| refuses with --decide a base that names | function now | process | `scripts/gate.mjs` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is what `scripts/gate.mjs`, run as `node` runs it with a stand-in `pnpm`, runs and says for a `--decide` whose base names no commit, or that takes no base or more arguments. |
| gives each document by its path under | function now | process | `apps/desktop/test/own-repository.ts#ownFile` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its body calls `ownFile` with the documents of `scripts/suite-reads.mjs` and starts nothing, so a later guard run could sort it. |
| gives each place, a file or a | function now | process | `apps/desktop/test/own-repository.ts#ownPath` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its body calls `ownPath` with the places of `scripts/suite-reads.mjs` and starts nothing, so a later guard run could sort it. |
| names in the three maps only files | function now | process | `scripts/suite-reads.mjs` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its body reads with `existsSync` the paths of the three maps of `scripts/suite-reads.mjs` and starts nothing, so a later guard run could sort it. |

### `apps/desktop/test/slowed-process.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| blocks the process of a process, a | running system | process | - | The guard run did not run it, since its group's `beforeAll` starts three vitest runs of a fixture file of each layer; its fact is the blocks the slowing makes in the process of each layer's file in those runs. |
| blocks a process, a daemon or a | running system | process | - | The guard run did not run it, since its group's `beforeAll` starts three vitest runs of a fixture file of each layer; its fact is the blocks on real time under fake timers in those runs. |
| blocks nothing in a file of the | running system | process | - | The guard run did not run it, since its group's `beforeAll` starts three vitest runs of a fixture file of each layer; its fact is that no block comes in the runs and layers the slowing leaves alone. |
| reads the slowing from the variable: SLOWED_PROCESS | function now | process | `apps/desktop/test/slowed-process.ts#slowedProcessOf` | The guard run did not run it, since its group's `beforeAll` starts three vitest runs of a fixture file of each layer; its body calls `slowedProcessOf` with environments given as values and starts nothing, so a later guard run could sort it. |

### `apps/desktop/test/source-reads.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| gives the commit the source's HEAD names, | function now | process | `apps/desktop/src/daemon/source-reads.ts#SourceReads` | Its fact is the commit and the tree git fetches from a source repository at its `file://` address. |
| fetches a commit no branch's tip names | function now | process | `apps/desktop/src/daemon/source-reads.ts#SourceReads` | Its fact is a commit git fetches by its id from a source that serves a part of a commit. |
| refuses a source git cannot read with | function now | process | `apps/desktop/src/daemon/source-reads.ts#SourceReads` | Its fact is git's refusal of a missing source and of a commit the source does not hold. |
| ends a read the source does not | running system | process | - | Its fact is a git the limit ends, whose socket to a silent server of the case's own then closes; under the guard of `logic` its code caught the refusal and the end of the case failed it. |
| ends the git of a read under | running system | process | - | Its fact is a git group the close ends before it resolves, whose socket then closes; under the guard of `logic` its code caught the refusal and the end of the case failed it. |
| reads every file of a commit with | function now | process | `apps/desktop/src/daemon/source-reads.ts#SourceReads` | Its fact is the commands a git of the case's own on the PATH logs: one `cat-file --batch` and fetches that take the ids on their input. |
| refuses a commit whose plain files under | function now | process | `apps/desktop/src/daemon/source-reads.ts#SourceReads` | Its fact is what `git cat-file --batch` prints for the files of a commit of 65 MiB, which the read refuses past 64 MiB. |
| reads the checkout's commit with the bytes | function now | process | `apps/desktop/src/daemon/source-reads.ts#SourceReads` | Its fact is the files git holds at a checkout's commit, beside the empty read of a checkout with no commit. |

### `apps/desktop/test/suite-environment.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| puts on macOS a folder of the | function now | logic | `apps/desktop/scripts/test-in-electron.mjs#suiteEnvironment` | It joined `apps/desktop/test/suite-environment-reads.test.ts`: it calls `suiteEnvironment` with a stand-in for `xcrun` and a git's folders it makes under a temporary folder, and it passed under the guard of `logic` with the case's end. |
| leaves PATH as it is, and asks | function now | logic | `apps/desktop/scripts/test-in-electron.mjs#suiteEnvironment` | It joined `apps/desktop/test/suite-environment-reads.test.ts`: it calls `suiteEnvironment` with `PATH` values, platforms and stand-ins for `xcrun`, and it passed under the guard of `logic` with the case's end. |
| gives, with the git xcrun names, a | function now | process | `apps/desktop/scripts/test-in-electron.mjs#suiteEnvironment` | Its fact is the git `xcrun -f git` names, which finds its own programs, and the `PATH` the launcher's own run gives a stand-in Electron. |
| is given a global configuration of the | function now | logic | `apps/desktop/scripts/test-in-electron.mjs#suiteEnvironment` | It joined `apps/desktop/test/suite-environment-reads.test.ts`: it calls `suiteEnvironment` with an environment given as values, and it passed under the guard of `logic` with the case's end. |
| reads from that configuration the identity, no | function now | process | `apps/desktop/scripts/test-in-electron.mjs#writeGitHome` | Its fact is the configuration git lists from the file `writeGitHome` writes. |
| makes from the template folder a repository, | function now | process | `apps/desktop/scripts/test-in-electron.mjs#suiteEnvironment` | Its fact is the repositories `git init` makes from the template folder the environment names. |
| is what this run's git reads | function now | logic | `apps/desktop/scripts/test-in-electron.mjs#suiteEnvironment` | It joined `apps/desktop/test/suite-environment-reads.test.ts`: it reads the variables and the files this run's launcher gave its process, and it passed under the guard of `logic` with the case's end. |
| is written in the run's folder, as | function now | process | `apps/desktop/scripts/test-in-electron.mjs#writeStandIn` | Its fact is the wrapper run as a program, which sources the body beside it. |
| is what this run's stand-ins link to: | function now | logic | `apps/desktop/scripts/test-in-electron.mjs#writeStandIn` | It joined `apps/desktop/test/suite-environment-reads.test.ts`: it reads the wrapper this run's launcher wrote, and it passed under the guard of `logic` with the case's end. |
| stands in the repository's own configuration, made | function now | process | `apps/desktop/test/repositories.ts#temporaryRepository` | Its fact is the commits git makes under the identity of the repository's own configuration, with an environment that names no configuration. |

### `apps/desktop/test/suite-turn.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| asks one slot for each file of | function now | logic | `apps/desktop/scripts/suite-turn.mjs#slotsAsked` | It joined `apps/desktop/test/suite-turn-slots.test.ts`: it calls `slotsAsked` with words, the files of each layer and counts of cores given as values, and it passed under the guard of `logic` with the case's end. |
| is the constant where no variable names | function now | logic | `apps/desktop/scripts/suite-turn.mjs#turnPort` | It joined `apps/desktop/test/suite-turn-slots.test.ts`: it calls `turnPort` with environments given as values, and it passed under the guard of `logic` with the case's end. |
| names the holder of the turn its | function now | logic | `apps/desktop/scripts/suite-turn.mjs#takeSlots` | It joined `apps/desktop/test/suite-turn-slots.test.ts`: it calls `takeSlots` on ports of the loopback address that the case listens on in its own process, and it passed under the guard of `logic` with the case's end. |
| waits for the slots a run of | function now | logic | `apps/desktop/scripts/suite-turn.mjs#takeSlots` | It joined `apps/desktop/test/suite-turn-slots.test.ts`: it calls `takeSlots` twice on ports of the loopback address, in its own process, and it passed under the guard of `logic` with the case's end. |
| starts at once beside runs that leave | function now | logic | `apps/desktop/scripts/suite-turn.mjs#takeSlots` | It joined `apps/desktop/test/suite-turn-slots.test.ts`: it calls `takeSlots` three times on ports of the loopback address, in its own process, and it passed under the guard of `logic` with the case's end. |
| holds the turn while it waits for many slots, so a later run that | function now | logic | `apps/desktop/scripts/suite-turn.mjs#takeSlots` | It joined `apps/desktop/test/suite-turn-slots.test.ts`: it calls `takeSlots` three times on ports of the loopback address, in its own process, and it passed under the guard of `logic` with the case's end. |
| starts without its slots where a slot's | function now | logic | `apps/desktop/scripts/suite-turn.mjs#takeSlots` | It joined `apps/desktop/test/suite-turn-slots.test.ts`: it calls `takeSlots` on a port a server of the case's own holds and with a listen that refuses, and it passed under the guard of `logic` with the case's end. |

### `apps/desktop/test/test-failures.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| names each test file whose module failed | function now | logic | `apps/desktop/scripts/test-failures.mjs#TestFailures` | It joined `apps/desktop/test/test-failures-record.test.ts`: it hands the reporter modules given as values and reads the record it writes under a temporary folder, and it passed under the guard of `logic` with the case's end. |
| writes nothing and prints nothing where no | function now | logic | `apps/desktop/scripts/test-failures.mjs#TestFailures` | It joined `apps/desktop/test/test-failures-record.test.ts`: it hands the reporter modules given as values and reads the temporary folder it leaves empty, and it passed under the guard of `logic` with the case's end. |
| never throws, so the run's exit stays | function now | logic | `apps/desktop/scripts/test-failures.mjs#TestFailures` | It joined `apps/desktop/test/test-failures-record.test.ts`: it hands the reporter a path it cannot write and a module that throws, and it passed under the guard of `logic` with the case's end. |
| takes the variable out of the environment | function now | logic | `apps/desktop/scripts/test-failures.mjs#TestFailures` | It joined `apps/desktop/test/test-failures-record.test.ts`: it hands the reporter an environment given as values, and it passed under the guard of `logic` with the case's end. |
| is a reporter of the suite's configuration, | function now | logic | `apps/desktop/vitest.config.mts` | It joined `apps/desktop/test/test-failures-record.test.ts`: it reads the reporters of the suite's configuration, which it imports, and it passed under the guard of `logic` with the case's end. |
| writes each test file that failed, with | function now | process | `apps/desktop/scripts/test-failures.mjs#TestFailures` | Its fact is the record a run the launcher starts over a tree of its own writes. The guard refused that run in its group's `beforeAll`, whose code caught the refusal, so the case failed on its assertion in both runs. |
| gives its cases no variable, so a | function now | process | `apps/desktop/scripts/test-failures.mjs#TestFailures` | Its fact is what a case of a run the launcher starts saw of the variable. The guard refused that run in its group's `beforeAll`, whose code caught the refusal, so the case failed on its assertion in both runs. |

### `apps/desktop/test/waits.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| gives the find's value once it gives | function now | logic | `apps/desktop/test/waits.ts#until` | It joined `apps/desktop/test/waits-calls.test.ts`: it calls `until` with finds given as functions, and it passed under the guard of `logic` with the case's end. |
| fails after 30 s where the case | function now | logic | `apps/desktop/test/waits.ts#until` | It joined `apps/desktop/test/waits-calls.test.ts`: it calls `until` with `Date` alone faked, and it passed under the guard of `logic` with the case's end. |
| words the whole message where the caller | function now | logic | `apps/desktop/test/waits.ts#until` | It joined `apps/desktop/test/waits-calls.test.ts`: it calls `until` with a message of the caller's, and it passed under the guard of `logic` with the case's end. |
| gives undefined in place of failing where | function now | logic | `apps/desktop/test/waits.ts#within` | It joined `apps/desktop/test/waits-calls.test.ts`: it calls `within` with finds given as functions and `Date` alone faked, and it passed under the guard of `logic` with the case's end. |
| wait `STATE_MS` for a message where the | function now | logic | `apps/desktop/test/daemon-run.ts#client` | It joined `apps/desktop/test/waits-calls.test.ts`: it waits on the client of a WebSocket server the case starts in its own process, with `Date` alone faked, and it passed under the guard of `logic` with the case's end. |
| lets the span pass, and refuses a | function now | logic | `apps/desktop/test/waits.ts#pause` | It joined `apps/desktop/test/waits-calls.test.ts`: it calls `pause` with spans and reasons given as values, and it passed under the guard of `logic` with the case's end. |
| gives a case of every layer twice | running system | process | - | The guard run did not run it, since its group's `beforeAll` starts a vitest run of fixture files under the configuration's projects; its fact is the limit Vitest gives a case of each layer in that run. |
| reads nothing more once Vitest has ended | running system | process | - | The guard run did not run it, since its group's `beforeAll` starts a vitest run of fixture files under the configuration's projects; its fact is that a wait reads nothing after Vitest ended its case in that run. |

### `apps/desktop/test/worlds.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| builds once before the file's cases, and | function now | process | `apps/desktop/test/worlds.ts#copyWorld` | The guard run did not run it, since its file's world builds a repository, a worktree and a remote with git in a `beforeAll`; its fact is the commits, the worktree and the remote git reads in a copy. |
| makes a stand-in of the build, a | function now | process | `apps/desktop/test/worlds.ts#copyWorld` | The guard run did not run it, since its file's world builds a repository, a worktree and a remote with git in a `beforeAll`; its fact is the stand-in a copy holds, run as a program. |
| gives each case a copy that shares | function now | process | `apps/desktop/test/worlds.ts#copyWorld` | The guard run did not run it, since its file's world builds a repository, a worktree and a remote with git in a `beforeAll`; its fact is a commit and a push in one copy, which git reads as absent from the build and from another copy. |
| removes a copy at its case's cleanup, | function now | process | `apps/desktop/test/worlds.ts#copyWorld` | The guard run did not run it, since its file's world builds a repository, a worktree and a remote with git in a `beforeAll`; its fact is a copy of that world removed at its cleanup while the build stands. |
| is built before the group's cases | function now | process | `apps/desktop/test/worlds.ts#world` | The guard run did not run it, since its file's world builds a repository, a worktree and a remote with git in a `beforeAll`; its fact is a world a group's `beforeAll` builds with git. |
| is removed once the cases of the | function now | process | `apps/desktop/test/worlds.ts#world` | The guard run did not run it, since its file's world builds a repository, a worktree and a remote with git in a `beforeAll`; it passes only on what the group above left, a world that group's `afterAll` removed. |
| refuses a world whose git keeps the | function now | process | `apps/desktop/test/worlds.ts#readWorld` | The guard run did not run it, since its file's world builds a repository, a worktree and a remote with git in a `beforeAll`; its fact is a loose object of git that holds the folder's name. |
| refuses a world whose value holds a | function now | process | `apps/desktop/test/worlds.ts#readWorld` | The guard run did not run it, since its file's world builds a repository, a worktree and a remote with git in a `beforeAll`. `readWorld` refuses a value that holds a function before it reads a file, and the case starts git only to make the temporary repository whose folder the value names: a case *Scope*'s Out names, for #1065. |

**H2, the `check:` lines the phase's moves meet (read).** `git grep -n -E '^check:.*apps/desktop/test/(gate-checks|test-failures|suite-environment|waits|reach-guard|suite-turn)\.test\.ts( |$)' -- docs` at `2a0eca9f` lists 14 lines, 7 on each edition. No file under `docs/` differs between `440e37f4` and `2a0eca9f`.

I read each line's rule, the paragraph above the line, against each case that left the file.
- No operation of #1020's `## Rule changes` changes any of these lines: none of its `from:` lines equals one of them, which `grep -c -F -x` of each line as a `from:` line in that design shows. So each `from` quotes the line as the tree holds it at `2a0eca9f`.
- No earlier phase of this work item changes these lines.
- A new file is added at the line's end. No `process` file is dropped, since a case of each rule stays in each file the lines name.
- Each Korean line stands at the same line number in its `.ko.md` edition, with the same text, which a comparison of each pair shows. Its section is the nearest heading above it there.
- A script wrote each `from` and `to` from the line the tree holds and my verdict on the rule, and the same reason stands under both editions of a line.

- **The suite's git reads no person's configuration.** (`docs/testing.md` line 47)
  The cases that the launcher gives vitest a `GIT_CONFIG_GLOBAL` and a `GIT_TEMPLATE_DIR` of the run's own with `GIT_CONFIG_NOSYSTEM=1`, and that this run's git reads them, left `suite-environment.test.ts` for `suite-environment-reads.test.ts`. The cases of the identity, the signing and the template's empty folders, which git reads, stay there.

  ```
  change
  file: docs/testing.md
  section: Git in the tests
  from: check: apps/desktop/test/suite-environment.test.ts
  to: check: apps/desktop/test/suite-environment.test.ts apps/desktop/test/suite-environment-reads.test.ts
  ```

- **테스트 묶음의 git은 사람의 설정을 하나도 읽지 않습니다.** (`docs/testing.ko.md` line 47)
  The cases that the launcher gives vitest a `GIT_CONFIG_GLOBAL` and a `GIT_TEMPLATE_DIR` of the run's own with `GIT_CONFIG_NOSYSTEM=1`, and that this run's git reads them, left `suite-environment.test.ts` for `suite-environment-reads.test.ts`. The cases of the identity, the signing and the template's empty folders, which git reads, stay there.

  ```
  change
  file: docs/testing.ko.md
  section: 테스트 안의 git
  from: check: apps/desktop/test/suite-environment.test.ts
  to: check: apps/desktop/test/suite-environment.test.ts apps/desktop/test/suite-environment-reads.test.ts
  ```

- **Every wait of a test file or a helper goes through `apps/desktop/test/waits.ts`, whose bound for a state, 30 s, every layer takes, and a case that pressed an act the daemon carries out in git reads git once, after the daemon's answer to that act has reached the page; where the daemon answers before its act lands in git, the case waits for git itself under that bound.** (`docs/testing.md` line 93)
  The cases of the bound of 30 s a wait for a state takes, of the longer bound a case names, of the message a wait gives at its bound, of the daemon's client's bound, and of the reason the wait that measures time names left `waits.test.ts` for `waits-calls.test.ts`. The cases of the case limit of every layer, twice the bound, and of a wait that reads nothing once its case ended stay there.

  ```
  change
  file: docs/testing.md
  section: Waits
  from: check: apps/desktop/test/waits.test.ts apps/desktop/test/built-app-presses.test.ts apps/desktop/test/hand-git-view.test.ts
  to: check: apps/desktop/test/waits.test.ts apps/desktop/test/built-app-presses.test.ts apps/desktop/test/hand-git-view.test.ts apps/desktop/test/waits-calls.test.ts
  ```

- **테스트 파일과 도우미의 기다림은 모두 `apps/desktop/test/waits.ts`를 거치고, 모든 레이어가 그 모듈이 상태에 주는 한도 30초를 쓰며, 데몬이 git으로 하는 일을 누른 테스트는 그 일에 대한 데몬의 답이 페이지에 닿은 뒤에 git을 한 번 읽습니다. 데몬이 git에 그 일이 남기 전에 답한다면, 테스트는 같은 한도 안에서 git 자체를 기다립니다.** (`docs/testing.ko.md` line 93)
  The cases of the bound of 30 s a wait for a state takes, of the longer bound a case names, of the message a wait gives at its bound, of the daemon's client's bound, and of the reason the wait that measures time names left `waits.test.ts` for `waits-calls.test.ts`. The cases of the case limit of every layer, twice the bound, and of a wait that reads nothing once its case ended stay there.

  ```
  change
  file: docs/testing.ko.md
  section: 기다림
  from: check: apps/desktop/test/waits.test.ts apps/desktop/test/built-app-presses.test.ts apps/desktop/test/hand-git-view.test.ts
  to: check: apps/desktop/test/waits.test.ts apps/desktop/test/built-app-presses.test.ts apps/desktop/test/hand-git-view.test.ts apps/desktop/test/waits-calls.test.ts
  ```

- **A run of the launcher takes as many of the machine's slots as the files it runs at once, before vitest starts, and waits while too few are free; no agent reads a list of processes before a run, and nothing admits a run by a reading of the load.** (`docs/testing.md` line 140)
  The cases of the slots a run asks, none for `logic` files alone, of a run that waits and says which runs hold what it waits for, of the turn held while a run waits for many slots, and of a port a program that is no run holds or that cannot be bound left `suite-turn.test.ts` for `suite-turn-slots.test.ts`. The cases that start the launcher, its slots freed when its process ends and its runs side by side, stay there.

  ```
  change
  file: docs/testing.md
  section: The runs of a work item
  from: check: apps/desktop/test/suite-turn.test.ts
  to: check: apps/desktop/test/suite-turn.test.ts apps/desktop/test/suite-turn-slots.test.ts
  ```

- **실행기는 vitest를 띄우기 전에, 한꺼번에 돌릴 파일 수만큼 컴퓨터의 자리를 잡고, 빈 자리가 모자라면 기다립니다. 에이전트는 실행 앞에서 프로세스 목록을 읽지 않고, 어떤 실행도 부하를 읽어서 들여보내지 않습니다.** (`docs/testing.ko.md` line 140)
  The cases of the slots a run asks, none for `logic` files alone, of a run that waits and says which runs hold what it waits for, of the turn held while a run waits for many slots, and of a port a program that is no run holds or that cannot be bound left `suite-turn.test.ts` for `suite-turn-slots.test.ts`. The cases that start the launcher, its slots freed when its process ends and its runs side by side, stay there.

  ```
  change
  file: docs/testing.ko.md
  section: 작업 하나가 거치는 실행
  from: check: apps/desktop/test/suite-turn.test.ts
  to: check: apps/desktop/test/suite-turn.test.ts apps/desktop/test/suite-turn-slots.test.ts
  ```

- **A run of the gate that fails in test files runs those files once more at once, the gate fails where the work item's change holds one of them even though it then passes, and the gate writes one line for each run into the work item's record, passed or failed.** (`docs/testing.md` line 148)
  The cases of the record the reporter `apps/desktop/scripts/test-failures.mjs` writes to the file `OWLERY_TEST_FAILURES` names, each failing file with its cases beside the run's reason and its unhandled errors, left `test-failures.test.ts` for `test-failures-record.test.ts`. The cases of the record a run the launcher starts writes stay there, and no case left `gate-reruns.test.ts` or `gate-course.test.ts`.

  ```
  change
  file: docs/testing.md
  section: The runs of a work item
  from: check: apps/desktop/test/gate-reruns.test.ts apps/desktop/test/test-failures.test.ts apps/desktop/test/gate-course.test.ts
  to: check: apps/desktop/test/gate-reruns.test.ts apps/desktop/test/test-failures.test.ts apps/desktop/test/gate-course.test.ts apps/desktop/test/test-failures-record.test.ts
  ```

- **전체 검사의 실행이 테스트 파일에서 실패하면 그 파일들을 바로 한 번 더 돌립니다. 실패한 파일 가운데 작업의 변경에 든 파일이 있으면, 그 파일이 두 번째에 통과해도 전체 검사는 실패합니다. 전체 검사는 통과했든 실패했든 실행마다 한 줄을 작업의 기록에 남깁니다.** (`docs/testing.ko.md` line 148)
  The cases of the record the reporter `apps/desktop/scripts/test-failures.mjs` writes to the file `OWLERY_TEST_FAILURES` names, each failing file with its cases beside the run's reason and its unhandled errors, left `test-failures.test.ts` for `test-failures-record.test.ts`. The cases of the record a run the launcher starts writes stay there, and no case left `gate-reruns.test.ts` or `gate-course.test.ts`.

  ```
  change
  file: docs/testing.ko.md
  section: 작업 하나가 거치는 실행
  from: check: apps/desktop/test/gate-reruns.test.ts apps/desktop/test/test-failures.test.ts apps/desktop/test/gate-course.test.ts
  to: check: apps/desktop/test/gate-reruns.test.ts apps/desktop/test/test-failures.test.ts apps/desktop/test/gate-course.test.ts apps/desktop/test/test-failures-record.test.ts
  ```

- **A case reaches each file or folder of the repository that is no document of `scripts/suite-reads.mjs` by its path through `apps/desktop/test/own-repository.ts#ownPath`, and in every layer the suite refuses a read or a process start that names such a path the case did not take from there.** (`docs/testing.md` line 151)
  The cases of where the guard refuses, a path that exists under the top outside each `node_modules`, `apps/desktop/dist/`, `apps/desktop/test/` and `.git/` and under no declared place, and of the configuration that loads the guard in every layer, left `reach-guard.test.ts` for `reach-guard-judgment.test.ts`. The cases of the refused reads and starts in fixture runs stay there.

  ```
  change
  file: docs/testing.md
  section: The runs of a work item
  from: check: apps/desktop/test/reach-guard.test.ts
  to: check: apps/desktop/test/reach-guard.test.ts apps/desktop/test/reach-guard-judgment.test.ts
  ```

- **테스트는 `scripts/suite-reads.mjs`의 문서가 아닌 저장소의 파일이나 폴더에 그 경로로 닿을 때 `apps/desktop/test/own-repository.ts#ownPath`를 거치고, 테스트 묶음은 모든 레이어에서 거기서 받지 않은 그런 경로를 짚는 읽기와 프로세스 시작을 거절합니다.** (`docs/testing.ko.md` line 151)
  The cases of where the guard refuses, a path that exists under the top outside each `node_modules`, `apps/desktop/dist/`, `apps/desktop/test/` and `.git/` and under no declared place, and of the configuration that loads the guard in every layer, left `reach-guard.test.ts` for `reach-guard-judgment.test.ts`. The cases of the refused reads and starts in fixture runs stay there.

  ```
  change
  file: docs/testing.ko.md
  section: 작업 하나가 거치는 실행
  from: check: apps/desktop/test/reach-guard.test.ts
  to: check: apps/desktop/test/reach-guard.test.ts apps/desktop/test/reach-guard-judgment.test.ts
  ```

- **The gate's step runs the checks of the work item's inspector module one at a time, in the module's order, and stops at the first that fails, naming it.** (`docs/iadd.md` line 200)
  The cases of a check's command read from `Broad gate` or from its entry of `Heavy commands`, of its input read from its entry of `Check inputs`, of every command read before any and the step's stop that names the check and the key, and of the first check that does not hold being owed with no inspection owed meanwhile, left `gate-checks.test.ts` for `gate-checks-values.test.ts`. The cases of the module's checks at a commit and of whether each check's newest run holds at the head stay there.

  ```
  change
  file: docs/iadd.md
  section: A workflow as data
  from: check: apps/desktop/test/gate-checks.test.ts apps/desktop/test/workflow.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-command-workflows.test.ts
  to: check: apps/desktop/test/gate-checks.test.ts apps/desktop/test/workflow.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-command-workflows.test.ts apps/desktop/test/gate-checks-values.test.ts
  ```

- **전체 검사의 단계는 작업의 검수자 모듈에 있는 검사를 모듈의 순서대로 하나씩 돌리고, 처음 실패한 검사에서 그 이름을 밝히며 멈춥니다.** (`docs/iadd.ko.md` line 200)
  The cases of a check's command read from `Broad gate` or from its entry of `Heavy commands`, of its input read from its entry of `Check inputs`, of every command read before any and the step's stop that names the check and the key, and of the first check that does not hold being owed with no inspection owed meanwhile, left `gate-checks.test.ts` for `gate-checks-values.test.ts`. The cases of the module's checks at a commit and of whether each check's newest run holds at the head stay there.

  ```
  change
  file: docs/iadd.ko.md
  section: 데이터로서의 워크플로
  from: check: apps/desktop/test/gate-checks.test.ts apps/desktop/test/workflow.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-command-workflows.test.ts
  to: check: apps/desktop/test/gate-checks.test.ts apps/desktop/test/workflow.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-command-workflows.test.ts apps/desktop/test/gate-checks-values.test.ts
  ```

- **The inspection's prompt names each check of the work item's inspector module, and each change the branch made to a check's command or input.** (`docs/iadd.md` line 203)
  holds: No case that left `gate-checks.test.ts` states the inspection's prompt or a change the branch made to a check's command or input, and the case of `checkChanges`, which holds that change, stays there.

- **검수의 프롬프트는 작업의 검수자 모듈에 있는 검사를 하나하나 밝히고, 브랜치가 검사의 명령이나 입력을 바꾼 곳도 하나하나 밝힙니다.** (`docs/iadd.ko.md` line 203)
  holds: No case that left `gate-checks.test.ts` states the inspection's prompt or a change the branch made to a check's command or input, and the case of `checkChanges`, which holds that change, stays there.
