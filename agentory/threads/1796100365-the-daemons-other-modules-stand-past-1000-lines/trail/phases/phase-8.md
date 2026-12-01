# Phase 8: 1796100365-the-daemons-other-modules-stand-past-1000-lines

## What this phase found

**The frame holds against the tree.** At `d2543410`, `apps/desktop/test/records-place.test.ts` stood at 1,194 lines and `apps/desktop/test/pr-check.test.ts` at 1,361, as `frame/design.md` *Grounding* gives them at `39d33ea2`. `scripts/suite-reads.mjs` named `records-place.test.ts` as the one reader of `agentory/config.json` and of `agentory/README.md`, and `pr-check.test.ts` with `round-record.test.ts` as the readers of `pr-check/skills/code-review/scripts/chain_check.py`, as *Grounding* reads it. The phase changes no path under `apps/desktop/src` and no path the `test:app` entry of `Check inputs` in `agentory/config.json` selects, so the *Verified by* cell's C1, C2 and C4 are the runs it owes, and C3 is not owed.

**Which files this phase re-points.** The phase takes the reading of *Scope* item 9 that phases 6 and 7 took: it names each import and each `path#unit` citation inside the files this part splits or creates (`trail/phases/phase-7.md`). In the eleven files this phase writes, one import named a unit that an earlier phase moved: `recordFrame`, which phase 2 moved out of `stage-records.ts`. It is now imported from `src/daemon/stages-before-build.ts`, the module that defines it. No file this part made earlier imports or cites a unit of the two test files this phase splits, since no file imports a test file. The units this phase moves are the test files' own helpers, which no other file reads.

**The cut of `records-place.test.ts`, from the `left to the build` rows on which cases stay at the original test path and on the names of new files.** The cases read `src/daemon/records-place.ts` almost alone, so *Scope* item 7 has the cut follow the part of that module's work each set of cases holds. The base file holds one group, *the records place*, and each file opens that group with the same title:

- `apps/desktop/test/records-place.test.ts`, 273 lines, at the old path: the plan and the setup's commit. It holds the plan's files, the setup's one commit, the refused stamp, the root and the `config.json` a setup keeps, what a setup writes into a root that lacks it, the roots the daemon does not read, the plan with no branch checked out, and what a setup leaves where its commit fails, hangs or is ended.
- `apps/desktop/test/records-place-paths.test.ts`, 270 lines: the plans a path blocks. These are a project's own `agentory/`, a path git ignores, something other than a folder or a file where the setup writes, and a path under other letters on a disk that takes them as one.
- `apps/desktop/test/records-place-checkout.test.ts`, 270 lines: the plans where the checkout and the commit differ, with the root a sparse checkout leaves out.
- `apps/desktop/test/records-place-config.test.ts`, 133 lines: what the daemon reads of a root's `config.json`, the heavy commands, `Check inputs`, `Tests reading paths` and the proposed broad gate, with this repository's own declarations.
- `apps/desktop/test/records-place-workflow.test.ts`, 290 lines: Owlery's workflow of the check, the version it pins, a folder on the owl chain, the move of the check, what the workflow fetches, and this repository's own workflow.

The plans that a path blocks and the plans where the checkout and the commit differ were one stretch of about 520 lines at the base. They stand in two files by subject, so that each file stays near the 500 lines the files aim at.

**The cut of `pr-check.test.ts`, from the same rows.** The cases read `chain_check.py` alone, so the cut follows the part of the check's work each set of cases holds. Each file opens the group *the pull request check* with the same title and the same option, `{ timeout: 30_000 }`:

- `apps/desktop/test/pr-check.test.ts`, 449 lines, at the old path: the check's reading of a work item's records. It holds the routing and its trailer, the rounds, the root a setup or a move wrote, the frame and a reframe, the gate's record and the inspection as the daemon writes them, the judge who is one of the builders, a branch cleared through the chain command, and what the check says where a record is missing or not cleared. It keeps the group *the pr-check folder* whole.
- `apps/desktop/test/pr-check-body.test.ts`, 124 lines: the body arm, the inspection section of a pull request's body.
- `apps/desktop/test/pr-check-post.test.ts`, 276 lines: the check `inspection` that a run with `--post` posts, with its conclusion and its title, and the run's exit where GitHub refuses the post.
- `apps/desktop/test/pr-check-gate.test.ts`, 370 lines: the gate arm and the inspection arm over the commits after the gate's run and the cleared commit. It holds each merge of the base after the inspection, each declaration of the broad gate's input, the commit the inspection is owed on, and each history of a work item's head beside the daemon's reading of it.

The new files are named for the source and for the part of its work they hold, by the tree's convention that `frame/plan.md` *Alternatives considered* names. No new name is `protocol.test.ts`. Each set of cases moved whole and kept its base order inside its file.

**The shared helpers, from the plan's row on helpers several new test files share.** `apps/desktop/test/records-place-cases.ts`, 45 lines, holds `WORKFLOW`, `VERSION`, `PLUGIN_CHECK`, `OWN`, `differs`, `write`, `commitAll`, `head`, `status`, `tree`, `cleanups` and `repository`, each read by two or more of the five records place files. `apps/desktop/test/pr-check-cases.ts`, 270 lines, holds `bytecode` with its two hooks, `MARKER`, `write`, `commitAll`, `commitRoot`, `routing`, `cleanups`, the world builds `bare`, `rootedBuild`, `declaredBuild`, `featureBuild`, `reviewedBuild` and `clearedBuild`, and `check`, `nine`, `gated`, `section`, `inspected`, `REFUSED_CALLS`, `DAEMONS_LINES`, `bodySection`, `Sent`, `server`, `posting`, `run` and `mergeMain`. Each of them is read by two or more of the four check files, or by a helper the module holds. Helpers that one file reads stay in that file. `DECISIONS` and `PR_CHECK` stay in `pr-check.test.ts`, and `SECTION_IS` in the body file. `routedWith` stays in the post file, and `clearedHistory`, `Cleared`, `GATE_AT`, `gatedAtHead`, the check's lines and the daemon's sentences of a lapse, `MERGES`, `UNDECLARED`, `UNREAD_INPUT`, `DECLARED`, `declaredHistory` and `committed` stay in the gate file. `hanging` stays in `records-place.test.ts`, and `PR_CHECK`, `PLUGIN_ROOT_MARKER`, `PIN_HELD_FOR_THE_PLUGIN` and `placed` in the workflow file. `apps/desktop/test/records-place-cases.ts` keeps the two doc comments that stood above `OWN` at the base, the first of which describes `differs`, as the base held them.

**The hooks of the check's helpers, read before they moved.** The plan's row on shared helpers asks the build to read how a helper that registers a hook or builds a world behaves before it moves one. Each helper of that kind was read, and each was moved as follows:

- The two hooks that make and remove `bytecode` stood at the base file's top level, so they ran once for the file. They now stand at the top level of `pr-check-cases.ts`. Vitest runs each test file in its own module graph, since `apps/desktop/vitest.config.mts` sets no `isolate`, so the hooks register once in each test file that imports the module. After the base run and after C1's run, `find pr-check -name __pycache__` printed nothing. Python takes an empty `PYTHONPYCACHEPREFIX` as unset and writes its bytecode beside the scripts, so a file whose hooks had not run would have left a `__pycache__` under `pr-check/`. That reading of Python is `read`, and no probe tried it.
- `worlds.ts#world` registers its `beforeAll` and its `afterAll` in the group that calls it, as `trail/phases/phase-3.md` found. So no world moved into the helper module, which would build every world in each file that imports it. Each test file declares, inside its group, the worlds its cases copy, and the copy helpers of those worlds, under the base's comment on the worlds. `pr-check.test.ts` declares `bareWork`, `rootedWork`, `declaredWork`, `reviewedWork` and `clearedWork`. The body file declares `reviewedWork` and `clearedWork`, the post file `rootedWork`, `reviewedWork` and `clearedWork`, and the gate file `rootedWork` and `featureWork`. The copy helper `rootedRepository` carried the comment *A copy of the repository `repository` gives*, and neither the post file nor the gate file holds `repository`. In those two files its comment reads *A copy of the repository `rootedBuild` builds.*
- Each test file keeps its own `afterEach`, inside its group as at the base, and it drains the shared `cleanups` after each case of its file.

**A departure from *Scope*'s "a unit keeps its name, its signature and its body", in one constant.** At the base, `CHAIN_CHECK` was `ownScript("pr-check/skills/code-review/scripts/chain_check.py", __filename)`, evaluated in `pr-check.test.ts`. `own-repository.ts#ownScript` throws for a file `SCRIPT_READERS` does not name among the script's readers. Evaluated in `pr-check-cases.ts`, `__filename` would name the helper module, which is no test file. `apps/desktop/scripts/tests-reading.mjs` prints a script's readers from `SCRIPT_READERS`, so naming the helper module there would print a file that is no test file. So `CHAIN_CHECK` stands in `pr-check-cases.ts` as a `let` that holds `""` until `runsTheCheck(reader)` sets it through the same `ownScript` call, with `reader` in place of `__filename`. Each of the four test files calls `runsTheCheck(__filename)` at its top level, where the base evaluated `CHAIN_CHECK`. The bodies of `check` and `run` read `CHAIN_CHECK` as at the base, and the path they start is the same. The other way, which copies `check` and `run` into each file, adds their 45 lines to each of the three new check files, and the plan's row on shared helpers rejects copies. The proofer reads this departure; it is a choice of how a test helper moves, and no program, person or later phase reads it.

**H3, the suite's lists.** `scripts/suite-reads.mjs` names `apps/desktop/test/records-place-config.test.ts` as the reader of `agentory/config.json`, and that file with `apps/desktop/test/records-place-workflow.test.ts` as the readers of `agentory/README.md`. These are the two files whose cases call `ownFile`. It names `pr-check.test.ts`, `pr-check-body.test.ts`, `pr-check-gate.test.ts`, `pr-check-post.test.ts` and `round-record.test.ts` as the readers of `chain_check.py`. The first reader each list names is a file that calls `ownFile` or `runsTheCheck`.

**H2, the lines the diff does not move.** The comparison over the phase's commit, with the commands phase 1 gives, over `apps/desktop` and `scripts`:

```
git diff --no-color --no-renames -U0 d2543410 a2caec52 -- apps/desktop scripts | grep -E '^[+-]' | grep -vE '^(\+\+\+|---) ' > all
grep '^+' all | cut -c2- | LC_ALL=C sort > added
grep '^-' all | cut -c2- | LC_ALL=C sort > removed
LC_ALL=C comm -23 added removed > plus     # added and not removed
LC_ALL=C comm -13 added removed > minus    # removed and not added
```

It read 2,081 added lines and 1,866 removed lines, with 416 lines in `plus` and 201 in `minus`. Of those, 147 lines on each side are the helpers that left a group's body for a helper module's top level, two spaces less indented. With leading spaces taken off, the 147 of `plus` and the 147 of `minus` are the same lines, and `diff` of the two exited 0. They were found by these commands, which also give the two sets the tables below sort:

```
sed 's/^[[:space:]]*//' added | LC_ALL=C sort > added-w
sed 's/^[[:space:]]*//' removed | LC_ALL=C sort > removed-w
LC_ALL=C comm -23 added-w removed-w > plus-w    # 269 lines
LC_ALL=C comm -13 added-w removed-w > minus-w   # 54 lines
```

The lines added and not removed, with leading spaces taken off, by kind:

| Kind | Lines |
|---|---|
| A head comment line of each new file, the five lines added to the head comment of `pr-check.test.ts`, and the new head comment of `records-place.test.ts` | 58 |
| The base's comment above the group *the pull request check*, repeated in each new check file | 3 |
| The base's comment on the worlds, repeated in each new check file | 3 |
| A layer line opening each new test file, the line of the file its cases came from | 7 |
| An import line | 63 |
| A shared helper's declaration with `export` before it | 38 |
| A list of readers in `scripts/suite-reads.mjs` | 3 |
| `runsTheCheck`, its doc comment and `let CHAIN_CHECK = "";` with its comment | 11 |
| `runsTheCheck(__filename);` in each check test file | 4 |
| The doc comment of `cleanups` in each helper module | 2 |
| A world and its copy helper with the helper's comment, repeated in a file whose cases copy it, two of the comments reworded as above | 18 |
| A group's opening line, repeated in each new file | 7 |
| The `afterEach` that drains `cleanups`, its opening, its body line and its closing `});`, in each new test file | 21 |
| A group's closing `});` in each new test file | 7 |
| A blank line | 24 |

The lines removed and not added, with leading spaces taken off, by kind:

| Kind | Lines |
|---|---|
| The same 38 helper declarations without `export` | 38 |
| The old import lines whose names now stand in other lists of names | 8 |
| The base's head comment of `records-place.test.ts` | 4 |
| `const CHAIN_CHECK = ownScript("pr-check/skills/code-review/scripts/chain_check.py", __filename);` | 1 |
| The three lists of readers in `scripts/suite-reads.mjs` that the phase rewrote | 3 |

With `export ` taken off the 38 added declarations, each equals a removed one. No line of a case is in either set.

**S1, the same cases.** At `d2543410`, before the split, `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/records-place.test.ts test/pr-check.test.ts --reporter=json --outputFile=<scratch>/base.json` in `apps/desktop` exited 0. At `a2caec52`, C1's run below wrote its JSON report. Phase 1's command printed each report's cases as their status and full name. The base report was read with the file names `records-place.test.ts pr-check.test.ts`. The head report was read with the nine test files of the split: `records-place.test.ts records-place-paths.test.ts records-place-checkout.test.ts records-place-config.test.ts records-place-workflow.test.ts pr-check.test.ts pr-check-body.test.ts pr-check-post.test.ts pr-check-gate.test.ts`. Both listings hold the same 84 lines, every case `passed`, and `diff` of the two exited 0.

**S3, the size.** At `a2caec52`, `wc -l` gives the files the sizes in the lists above, 2,770 lines in all. The largest is `pr-check.test.ts` at 449, and no file stands past 800.

**H4, the original paths.** `apps/desktop/test/records-place.test.ts` and `apps/desktop/test/pr-check.test.ts` stand at `a2caec52` and hold 13 and 18 cases in C1's report. Each `check:` line that names either file still names a file that holds cases. `gaps.md` *Not done* says where the cases of the other rules moved.

**The census of a move.** No unit and no case changed its name. In the eleven files, `grep -nE 'from "(\.\./src/(daemon|shared)/|\./)?(protocol|worktrees|stage-records|decision-record|chain-command)"'` printed `pr-check.test.ts`'s import of `recordFrame` from `stage-records` before the correction above, and prints nothing at `a2caec52`. `grep -noE '[A-Za-z-]+\.(ts|mjs|py)#[A-Za-z_.]+'` prints `github.ts#inspectionSection`, `worlds.ts#world` and `chain_check.py#originals_of`, each a unit that stands in that file. `git grep -n 'records-place\.test\|pr-check\.test' -- . ':!apps/desktop/measurements' ':!agentory'` prints the `check:` lines of `docs/`, the sentence of `pr-check/README.md`, the comment of `apps/desktop/test/inspection-records.test.ts` and the list of `scripts/suite-reads.mjs`. `gaps.md` *Not done* names the first three, which stand outside this phase's files.

**How the files were made.** A script in the builder's scratch builds the eleven files from the committed text of the two files at `d2543410`. It asserts the first and the last line of every slice. For each line lifted from a group's body to a helper module's top level it asserts the two spaces it takes off, and it checks that every line of either base file that is not blank lands in an output. The head comments, the import lines, `runsTheCheck`, the reworded comment and the `export` before each shared helper are the script's own lines. The first output imported a superset of names. `npx tsc --noEmit --noUnusedLocals -p .` in `apps/desktop` named the unused ones, the script's import lines were corrected, and the same command then named no unused name in the eleven files. Over the project it exits 2, at `src/daemon/daemon.ts`, `test/daemon-inbox.test.ts`, `test/daemon.test.ts`, `test/decision-record.test.ts` and `test/machine-turns.test.ts`, files this phase does not change.

**The runs, at `a2caec52`.** No case was written new and no `agentic mutate` run is owed, since each case and each helper only moved (`skills/verify/SKILL.md`, the row on names or places only).

- C1: `node apps/desktop/scripts/tests-reading.mjs` over the twelve paths the phase changed printed fifteen test files, none of the layer `app`: the nine of the split, `documents-check.test.ts`, `repository-gate.test.ts`, `rerun-unstarted.test.ts`, `round-record.test.ts`, `tests-reading.test.ts` and `themes.test.ts`. With `test/layers.test.ts` they ran as `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <16 files> --reporter=json` in `apps/desktop`. 16 files and 160 cases passed, with exit 0. The moved cases ran on the real path the *Verified by* cell names. They ran `chain_check.py` with `python3` in temporary repositories, and they opened this repository's `agentory/config.json` and `agentory/README.md` through `ownFile`. The case of `repository-gate.test.ts` that opens each path as its first reader passed.
- C2: `pnpm run typecheck` in `apps/desktop` exited 0.
- C3 is not owed: the phase changes no path the `test:app` entry of `Check inputs` in `agentory/config.json` selects.
