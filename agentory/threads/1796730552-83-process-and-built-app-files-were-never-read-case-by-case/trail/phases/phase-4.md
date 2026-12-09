# Phase 4: 1796730552-83-process-and-built-app-files-were-never-read-case-by-case

## What this phase found

The phase started from `3de478b5`. Its build commit is `777d0f84`, which moves the cases of the chain command, records and pull request check group. No file under `apps/desktop/src` changed, and `apps/desktop/test/process-guard.ts` stands as `3de478b5` holds it. `git fetch origin release/v0.6.0` read the release branch at `174d592f` on 2026-12-08, and `git merge-base --is-ancestor origin/release/v0.6.0 HEAD` exited 0, so the branch then held every commit of the release branch. So no work of #1044's parts reached `round-commits.test.ts`'s imports before this phase, and the phase merged nothing.

**The frame holds (read).** I read `frame/design.md` *Scope* items 2 to 5, H1 to H3 and A2 to A8, and `frame/plan.md` *Phases* row 4, against the tree at `3de478b5`. I also read them against `docs/testing.md` *The layers* and the `## Rule changes` of #1020's work item, which the tree holds. Each of the 16 files *Scope* item 2 names for the group stands at its path with `// layer: process` as its first line. The phase meets no departure from the frame.

**The guard runs of H1 (executed).** Each run used the 16 files as `3de478b5` holds them. A script swapped each first line from `// layer: process` to `// layer: logic`, asserting each swap, and swapped it back after the run. `git status --porcelain` printed nothing before and after each run. The command, run in `apps/desktop`, was `node scripts/test-in-electron.mjs --reporter=json --outputFile=<scratch>/<name>.json` with the 16 files, each `test/<name>.test.ts`. The loads are the 1-minute figure of `sysctl -n vm.loadavg`. For the second run, contract rule 22's scratch index form put `process-guard.ts` into the worktree as `2918c077` holds it, and restored it from HEAD after the run.

| Run | `process-guard.ts` as at | Load before | Load after | Tests | Passed | Failed | Not run | Passed after a refused start |
|---|---|---|---|---|---|---|---|---|
| with the end of a case and its start (H3) | `3de478b5` | 2.35 | 2.72 | 186 | 9 | 124 | 53 | 0 |
| with no end of a case | `2918c077` | 2.84 | 2.84 | 186 | 9 | 124 | 53 | 0 |

A `diff` of the two runs' summaries, one line per case with its status and whether its failure holds the guard's sentence, prints nothing. So no case of the group caught a start the guard refused. Each of the 124 failing cases failed with the guard's sentence in both runs.

The 53 cases the run did not run are every case of five files:
- `agenticseal-changes.test.ts`, 9 cases;
- `chain-command-setup.test.ts`, 18 cases;
- `chain-command-workflows.test.ts`, 13 cases;
- `pr-check-hotfix.test.ts`, 7 cases;
- `pr-check-shots.test.ts`, 6 cases.

In each of these files, a `world` (`apps/desktop/test/worlds.ts#world`) of the file or of its group builds the file's repositories with git in a `beforeAll`, and the guard refused that build.

The groups of the nine passing cases have no `beforeAll` and no `afterAll`. Those groups are *the move of the records from the earlier form*, *the records place*, *a screenshot's link* and *the section of the screenshots' links in a body*. The `afterEach` hooks of their files run cleanups alone, and the one in `shot-links.test.ts` also resets `dropping.last`. So no refusal made outside a case passed unseen (H3's *Read by*).

I read the body of each case, all 186. Each table below has a row for every case the run reports. Each `it.each` row counts as its own case.

**The moves (executed).** The 9 passing cases moved to 3 new `logic` files, each holding one subject.
- I cut each range of lines through a script that asserted the range's first and last line and the lines on either side before it wrote anything.
- `git diff -U0` removed 160 lines from the three `process` files. I checked each against the lines of the three new files. Every removed line stands in a new file except seven lines of header comment and the three import lines that named the moved units. So each body and each expected value is what it was, and no comment inside a body changed.
- Each moved case keeps its group's name in its new file, so its full name is the one it had.
- The new files copy what the moved cases read:
  - `records-migration-texts.test.ts`: `F`, `A`, `GUARANTEE`, `INSPECTION`, `DECISIONS`, `REFUSALS` and `README`.
  - `records-place-workflow-text.test.ts`: `PR_CHECK`, `PLUGIN_ROOT_MARKER` and `PIN_HELD_FOR_THE_PLUGIN`. It imports `VERSION` and `WORKFLOW` from `records-place-cases.ts`.
  - `shot-links-texts.test.ts`: `DIRECTORY`, `FOLDER`, `BOARD`, `VIEW`, `HEAD` and `sectionAt`.
- The `process` files keep their own copies where a case that stays reads them. `records-place-workflow.test.ts` no longer holds `PR_CHECK`, `PLUGIN_ROOT_MARKER` or `PIN_HELD_FOR_THE_PLUGIN`, since none of its remaining cases reads them.
- `pnpm exec tsc --noEmit --noUnusedLocals` names no unused name in the six files the phase changed.

**The declarations of the places the moved cases reach (executed).** The five moved cases of `records-place-workflow.test.ts` reach the tree through `ownPath` and `ownFile`: `pr-check/`, `apps/desktop/package.json`, `agentory/README.md` and `.github/workflows/owlery-inspection.yml`. `scripts/suite-reads.mjs` now names `records-place-workflow-text.test.ts` in place of `records-place-workflow.test.ts` in each of those four entries, since no case that stays in the `process` file reaches the tree. The moved cases of `shot-links.test.ts` and `records-migration.test.ts` reach no path of the repository. `shot-links.test.ts` keeps its entry for `pr-check/lib/shots.py`, which the case that compares the reading with the check's Python reaches.

**The choices of the row *left to the build* (read).** The readers are the framer's fold, which reads each file a case joined in its row's `Grounds`, and the proofer.
- New `logic` files, each `apps/desktop/test/<name>.test.ts`: `records-migration-texts`, `records-place-workflow-text` and `shot-links-texts`.
- No `logic` file stood for the subject of `src/daemon/records-migration.ts`, of the workflow text of `src/daemon/records-place.ts`, or of `src/daemon/shot-links.ts` and the screenshots' section of `src/daemon/github.ts`.
  - `records-place-config.test.ts` is a `process` file.
  - `shot-links-stage.test.ts` is a `daemon` file.
  - `gate-outcome.test.ts` imports `records-place.ts` for the gate's input alone.
- The header of each parted file now names where its moved cases stand.

**Cases that start git only to reach a function that decides from files (read).** *Scope*'s Out names this class. Each such case is sorted `function now` and stays, and its row says so. In each case below, the function reads files and starts no process: `records-place.ts` and `records-migration.ts` import `execFile` alone, and the functions named are not `async`. Under `apps/desktop/src/daemon`, only `worktree-repository.ts`, `machine.ts` and `settle.ts` use a synchronous starter (`grep -l` of `execFileSync`, `spawnSync` and `execSync`), and no module that `records-place.ts` or `records-migration.ts` imports is one of them. Git only makes the temporary repository the files stand in:
- `records-place.test.ts`: "reads no root from a `README.md` that holds more than the daemon reads of a file…" (`readRecordsPlace`).
- `records-place-workflow.test.ts`: "reads an older check from Owlery's workflow in the working tree…" (`readRecordsPlace`) and "reads a folder as on the owl chain…" (`onOwlChain`).
- `records-migration.test.ts`: "names a root in the earlier form by its marker…" (`earlierRootOf`, `rootOf`, `readRecordsPlace`) and "names a worktree whose records stand in an earlier root alone…" (`earlierRecordsSays`, `heavyCommandsOf`, `readRecordsPlace`).

A third kind, where the call the case makes starts git itself and the case's fact is what a second function writes from the values that call read. #1065's title names a fixture or its text, so the orchestrator decides whether these join it:
- `settle.test.ts`: "writes each value of the record as the record holds it…" and "says so where the release holds no decision made without asking". `listMarkdown` writes from a reading's values, and `readSettle`, which the cases call to get the reading, asks git for the release's tag and the records HEAD holds.

Some cases decide before any process, but the process the case starts is the unit itself, so I named none of them for #1065:
- `rerun-unstarted.test.ts`: the refusals of an attempt that is no number and of an empty `RUN_ID` and `RUN_WORKFLOW`. The command ends before any call, and the case's fact is the command's exit and its error line, as `node` runs `.github/scripts/rerun-unstarted.mjs`, which exports no function.
- `agenticseal-changes.test.ts`: "names each missing, unknown, repeated or empty argument…". `argumentsOf` refuses before git, but it is no export, and the guard run did not run the case.

**A case the guard run did not run whose body needs no process (read).** In `pr-check-hotfix.test.ts`, "gives each hotfix title in a row of the check's results in both READMEs and in `pr-check/README.md`" reads three files of the tree and starts nothing. Its group's `world` builds in a `beforeAll`, so the guard refused the group's setup and the case did not run. It stays, as *Scope* item 3 keeps a case the guard run did not run. A run that holds it apart from that group could sort it.

**File sizes (read).** The largest changed file is `records-migration.test.ts` at 491 lines. Every changed file holds under 800.

**The duplicates this read met (read).** None. Two pairs look alike but are not duplicates:
- `shot-links.test.ts`'s count of the links and `pr-check-shots.test.ts`'s count are the daemon's reader (`shot-links.ts#unlinkedShots`) and the check's (`pr-check/lib/shots.py#count`), two units.
- `small-change.test.ts`'s parity case compares the daemon's count with the check's, which no other case of the file does.

I compared no case against every other case of the suite, which is #1045's method.

**Runs of the phase (executed).** Each ran through the launcher, `node scripts/test-in-electron.mjs` in `apps/desktop`, at `777d0f84`.
- `node apps/desktop/scripts/tests-reading.mjs` over the six test files the phase changed lists those six, `citations.test.ts` and `file-sizes.test.ts`. The 8 files ran together under a load of 2.32 before and 2.53 after, and all 63 tests passed. Each new file ran under `logic` and each parted file under `process`.
- `scripts/suite-reads.mjs`, the seventh path the phase changed, makes the listing 413 files, since every case that reaches the tree reads that file through `own-repository.ts`. That is the broad listing, and the phase did not run it (`gaps.md` *Not verified*). I ran the five test files that import `scripts/suite-reads.mjs` themselves, found by `grep -l suite-reads apps/desktop/test/*.test.ts`: `gate-course`, `reach-guard`, `records-place-config`, `repository-gate` and `tests-reading`. Their 59 tests passed under a load of 2.73 before and 2.80 after.
- `--project=logic` over the 3 new files: 9 tests passed under `logic`. Each file's time was under 0.01 s of the 5 s budget, so A8 holds for this run.
- No slowed run. No case of a `process` file changed, and no hook or helper a staying case reads changed. The parted files lost only their moved cases, the imports those cases alone used, and the constants those cases alone read. `docs/testing.md` *The runs of a work item* owes the slowed run for a changed case of `process`.
- `pnpm run typecheck` in `apps/desktop`: exit 0.
- No `agentic mutate` run: the phase moves cases and adds no behaviour (`skills/verify/SKILL.md` *The narrow command still has to be able to fail*, the row of names or places).

**H1, the sorting record of each case of the chain command, records and pull request check group (read).**

### `apps/desktop/test/agenticseal-changes.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| lists for each taken text, in the order | function now | process | `scripts/agenticseal-changes.mjs#changesList` | The guard run did not run it, since its file's world builds the stand-in clone of AgenticSeal with git in a `beforeAll`; its fact is the list the command prints, run as `node` runs it, from that clone's history. |
| says each text has nothing to weigh | function now | process | `scripts/agenticseal-changes.mjs#changesList` | The guard run did not run it, since its file's world builds the stand-in clone of AgenticSeal with git in a `beforeAll`; its fact is the list the command prints for releases the clone's tags name. |
| reads --to v1.2.0 as --to 1.2.0 | function now | process | `scripts/agenticseal-changes.mjs#changesList` | The guard run did not run it, since its file's world builds the stand-in clone of AgenticSeal with git in a `beforeAll`; its fact is the list the command prints for the tag the argument names. |
| reads each number of a release as | function now | process | `scripts/agenticseal-changes.mjs#changesList` | The guard run did not run it, since its file's world builds the stand-in clone of AgenticSeal with git in a `beforeAll`; its fact is the list the command prints up to the clone's tag `v1.10.0`. |
| writes nothing in the clone or the | running system | process | - | The guard run did not run it, since its file's world builds the stand-in clone of AgenticSeal with git in a `beforeAll`; its fact is two runs of the command at once, which leave the clone, its refs and the tree as they stood. |
| names each missing, unknown, repeated or empty | function now | process | `scripts/agenticseal-changes.mjs#main` | The guard run did not run it, since its file's world builds the stand-in clone of AgenticSeal with git in a `beforeAll`; its fact is the command's exit and error stream for each argument list, which the command gives before it starts git, as `node` runs it. |
| names a --repo that is no folder | function now | process | `scripts/agenticseal-changes.mjs#main` | The guard run did not run it, since its file's world builds the stand-in clone of AgenticSeal with git in a `beforeAll`; its fact is git's refusal of a folder, a git that does not start, and a call of git that fails on a missing object. |
| names each missing tag, of --to and | function now | process | `scripts/agenticseal-changes.mjs#main` | The guard run did not run it, since its file's world builds the stand-in clone of AgenticSeal with git in a `beforeAll`; its fact is the tags and paths the clone's git holds. |
| names a record it cannot read, one | function now | process | `scripts/agenticseal-changes.mjs#main` | The guard run did not run it, since its file's world builds the stand-in clone of AgenticSeal with git in a `beforeAll`; its fact is the command's refusal of the record beside it, run as a process with the clone. |

### `apps/desktop/test/chain-command-setup.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| writes the `Models` row `start --models` names | function now | process | `apps/desktop/src/daemon/chain-command-setup.ts#start` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is the routing the command commits and the stages `owed` hands from it. |
| refuses a `start --models` whose value does | function now | process | `apps/desktop/src/daemon/chain-command-setup.ts#start` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact holds that no commit follows the refusal, which git reads. |
| refuses to hand a stage where the | function now | process | `apps/desktop/src/daemon/chain-command-stages.ts#owed` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is the `Models` row the head commits, and not the row an edit no commit holds. |
| prints with `models` each stage's model in | function now | process | `apps/desktop/src/daemon/chain-command-setup.ts#models` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; it reads the repository's top through git, and the routing `start` commits. |
| refuses a start the daemon's chain refuses, | function now | process | `apps/desktop/src/daemon/chain-command-setup.ts#start` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its refusals stand on a change no commit holds, a branch with no commit after its base and a detached head, as git holds each. |
| writes the routing's `Automation` row with the | function now | process | `apps/desktop/src/daemon/chain-command-setup.ts#start` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is the routing the command commits and the head git reads after each start. |
| writes the route `OWLERY_ROUTE` names, with the | function now | process | `apps/desktop/src/daemon/chain-command-setup.ts#start` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is the routing and the round the command commits, and the stage lines a socket in this process hears. |
| refuses a start under the direct route, | function now | process | `apps/desktop/src/daemon/chain-command-setup.ts#start` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact holds that no commit follows each refusal, and the routing git commits after them. |
| prints the pane's question where no route | function now | process | `apps/desktop/src/daemon/chain-command-setup.ts#chooseRoute` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; it reads the worktree's branch and a head git detached, beside a socket in this process. |
| offers under a workflow of the skeleton | function now | process | `apps/desktop/src/daemon/chain-command-setup.ts#chooseRoute` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; it reads the workflow the head's commit names. |
| writes under a workflow of the skeleton | function now | process | `apps/desktop/src/daemon/chain-command-setup.ts#start` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is the routing the command commits and the gate `owed` names at the head. |
| prints the route that stands and asks | function now | process | `apps/desktop/src/daemon/chain-command-setup.ts#chooseRoute` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; it reads the routing the head commits and the route `route` commits. |
| keeps the labels the person chose as | function now | process | `apps/desktop/src/daemon/chain-command-setup.ts#chooseRoute` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; the command reads the worktree through git before it sends each route to a socket in this process. |
| refuses an answer with its sentence and | function now | process | `apps/desktop/src/daemon/chain-command-setup.ts#chooseRoute` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact holds that nothing was committed, which git reads. |
| passes on the refusal of a daemon | function now | process | `apps/desktop/src/daemon/chain-command-setup.ts#chooseRoute` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; the command reads the worktree through git before it asks a socket that keeps no route. |
| reads as no daemon a socket that | function now | process | `apps/desktop/src/daemon/chain-command-setup.ts#chooseRoute` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is the routing `start` commits after the socket's answers. |
| writes the route the daemon stores from | function now | process | `apps/desktop/src/daemon/chain-command-setup.ts#start` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is the routing each start commits, and no commit after the direct route's refusal. |
| runs each route a pane answered as | function now | process | `apps/desktop/src/daemon/chain-command-setup.ts#start` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is the routing `start` commits and the step `owed` reads at the head. |

### `apps/desktop/test/chain-command-workflows.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| hands each stage of a work item that | function now | process | `apps/desktop/src/daemon/chain-command-stages.ts#owed` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is the round's rules written from the bundle's workflow at the head, and the refusal of a workflow the loader refuses. |
| hands each stage of the workflow the | function now | process | `apps/desktop/src/daemon/chain-command-stages.ts#owed` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is the repository's workflow as the head commits it, and none of an edit no commit holds. |
| names in the round's and the inspection's | function now | process | `apps/desktop/src/daemon/chain-command-stages.ts#owed` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is the files git lists as changed since the fork, and the verdict block `inspect` commits. |
| hands the inspection of a work item | function now | process | `apps/desktop/src/daemon/chain-command-stages.ts#inspect` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is the module as the head commits it, and the verdict block `inspect` commits. |
| runs each check of the module the | function now | process | `apps/desktop/src/daemon/chain-command-stages.ts#gate` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is each check's command, run as a process at each `gate`, and a merge git makes. |
| tells, in the inspection's prompt, a check | function now | process | `apps/desktop/src/daemon/chain-command-stages.ts#owed` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is the commit of each check's run, which `gate` makes and records. |
| refuses the check owed where another check's | function now | process | `apps/desktop/src/daemon/chain-command-stages.ts#gate` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is the commands `gate` runs and the commits it reads. |
| refuses `gate`, `owed` at the inspection and `inspect`, naming each path | function now | process | `apps/desktop/src/daemon/chain-command-stages.ts#gate` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is the module's paths git reads as changed since the fork. |
| refuses `owed` at a stage it hands | function now | process | `apps/desktop/src/daemon/chain-command-stages.ts#owed` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is the list of accepted inspectors the base's commit holds, which git reads. |
| refuses `owed` at the judgment of the | function now | process | `apps/desktop/src/daemon/chain-command-stages.ts#owed` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is the list of accepted inspectors the base's commit holds, which git reads. |
| refuses `gate`, `owed` at the inspection and `inspect` with the workflow's | function now | process | `apps/desktop/src/daemon/chain-command-stages.ts#gate` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is the workflow the head commits names, and a reset git makes. |
| writes no verdict, with the sentence of | function now | process | `apps/desktop/src/daemon/chain-command-stages.ts#inspect` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; its fact is the routing of the inspected commit, and no verdict committed. |
| hands each stage on the model in | function now | process | `apps/desktop/src/daemon/chain-command-stages.ts#owed` | The guard run did not run it, since its file's world builds the repository with git in a `beforeAll`; it reads the routing and the workflow the head commits, beside the person's defaults. |

### `apps/desktop/test/inspection-sheet-records.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| reads the round records the branch's head | function now | process | `apps/desktop/src/daemon/inspection-sheet-records.ts#backRecords` | It reads the round records git holds at the head commit, and none the worktree holds alone. |
| reads the inspection's record from the newest | function now | process | `apps/desktop/src/daemon/inspection-sheet-records.ts#backRecords` | It reads the inspection and the rounds git holds at the head and at the cleared commit. |
| gives no record where the newest verdict | function now | process | `apps/desktop/src/daemon/inspection-sheet-records.ts#backRecords` | It reads the inspection git holds at the head of three branches. |
| names the oldest commit on the branch's | function now | process | `apps/desktop/src/daemon/inspection-sheet-records.ts#backRecords` | Its fact is the commit git lists after the cleared one on the head's own line, a merge among them. |
| names no commit where the head does | function now | process | `apps/desktop/src/daemon/inspection-sheet-records.ts#backRecords` | Its fact is a head git reset under the cleared commit, and a commit the repository does not hold. |
| gives the rounds in the order of | function now | process | `apps/desktop/src/daemon/inspection-sheet-records.ts#backRecords` | It reads the round records git holds at the head commit. |
| reads the refused calls of `trail/refusals.md` as | function now | process | `apps/desktop/src/daemon/inspection-sheet-records.ts#backRecords` | It reads the refused calls git holds at the head, and none of a row written and not committed. |
| names each stage the head's records say | function now | process | `apps/desktop/src/daemon/inspection-sheet-records.ts#backRecords` | It reads the records git holds at the head and the commit each names. |
| marks each round's commit whole, where its | function now | process | `apps/desktop/src/daemon/inspection-sheet-records.ts#commitMarks` | It reads the records git holds at the head and the whole commit git gives for a short one. |
| marks the newest verdict's commit with each | function now | process | `apps/desktop/src/daemon/inspection-sheet-records.ts#commitMarks` | It reads the inspection and the gate's record git holds at the head. |
| marks the commit that lapsed a lapsed | function now | process | `apps/desktop/src/daemon/inspection-sheet-records.ts#commitMarks` | Its fact is the commit git lists after the cleared one on the head's own line. |
| gives each verdict block before the newest | function now | process | `apps/desktop/src/daemon/inspection-sheet-records.ts#backRecords` | Its fact is each lapsing commit git lists, with the routing trailers git reads in it. |
| gives an earlier inspection no lapse and | function now | process | `apps/desktop/src/daemon/inspection-sheet-records.ts#backRecords` | Its fact is the commits git lists on the head's own line, and a cleared commit of the base it does not hold. |
| gives an earlier inspection that a later | function now | process | `apps/desktop/src/daemon/inspection-sheet-records.ts#backRecords` | Its fact is the commits git lists after each cleared run on the head's own line. |

### `apps/desktop/test/pr-check-hotfix.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| concludes neutral and exits 0 on a | function now | process | `pr-check/skills/code-review/scripts/chain_check.py` | The guard run did not run it, since its group's world builds the repositories with git in a `beforeAll`; its fact is what the check, run by `python3`, posts to a server in this process. |
| concludes neutral on a hotfix branch whose pull request | function now | process | `pr-check/skills/code-review/scripts/chain_check.py` | The guard run did not run it, since its group's world builds the repositories with git in a `beforeAll`; its fact is what the check, run by `python3`, posts for three branches and a base git changed. |
| reads the prefix as the base holds | function now | process | `pr-check/lib/config.py#hotfix_prefix` | The guard run did not run it, since its group's world builds the repositories with git in a `beforeAll`; its fact is the prefix the check, run by `python3`, reads from the base's commit. |
| passes a hotfix branch whose head holds | function now | process | `pr-check/skills/code-review/scripts/chain_check.py` | The guard run did not run it, since its group's world builds the repositories with git in a `beforeAll`; its fact is what the check, run by `python3`, posts for a cleared branch. |
| concludes neutral on a hotfix branch whose head holds | function now | process | `pr-check/skills/code-review/scripts/chain_check.py` | The guard run did not run it, since its group's world builds the repositories with git in a `beforeAll`; its fact is what the check, run by `python3`, posts where its count of the screenshots' links refuses. |
| titles a hotfix branch as holding no | function now | process | `pr-check/skills/code-review/scripts/chain_check.py` | The guard run did not run it, since its group's world builds the repositories with git in a `beforeAll`; its fact is what the check, run by `python3`, posts after commits git makes. |
| gives each hotfix title in a row | function now | process | - | The guard run did not run it, since its group's world builds the repositories with git in a `beforeAll`; its body reads the two READMEs and `pr-check/README.md` alone, so a later guard run could sort it. |

### `apps/desktop/test/pr-check-shots.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| passes a ready pull request whose body | function now | process | `pr-check/lib/shots.py#count` | The guard run did not run it, since its group's world builds the repositories with git in a `beforeAll`; its fact is the check's count, run by `python3`, against the objects git holds at each commit a link names. |
| refuses each screenshot the body links not, | function now | process | `pr-check/lib/shots.py#count` | The guard run did not run it, since its group's world builds the repositories with git in a `beforeAll`; its fact is the check's count, run by `python3`, for each body. |
| refuses a screenshot each of whose links | function now | process | `pr-check/lib/shots.py#count` | The guard run did not run it, since its group's world builds the repositories with git in a `beforeAll`; its fact is the object git holds for the path at each commit a link names. |
| refuses nothing where the work item committed | function now | process | `pr-check/lib/shots.py#files_at` | The guard run did not run it, since its group's world builds the repositories with git in a `beforeAll`; its fact is the files git carries under `screenshots/`, a submodule among them, and the body the check reads or does not. |
| posts the title of its own where | function now | process | `pr-check/skills/code-review/scripts/chain_check.py` | The guard run did not run it, since its group's world builds the repositories with git in a `beforeAll`; its fact is what the check, run by `python3`, posts to a server in this process. |
| counts each declared work item's screenshots apart, | function now | process | `pr-check/lib/shots.py#count` | The guard run did not run it, since its group's world builds the repositories with git in a `beforeAll`; its fact is the check's count, run by `python3`, for two work items git commits. |

### `apps/desktop/test/records-migration.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| names a root in the earlier form | function now | process | `apps/desktop/src/daemon/records-migration.ts#earlierRootOf` | `earlierRootOf`, `rootOf` and `readRecordsPlace` read files and start no process, and the case starts git only to commit the earlier root its repository holds: a case *Scope*'s Out names, for #1065. |
| plans one commit that moves each file | function now | process | `apps/desktop/src/daemon/records-migration.ts#planMigration` | Its fact is the plan of a repository git holds, and the head and status git reads before and after it. |
| makes the one commit the plan names: | function now | process | `apps/desktop/src/daemon/records-migration.ts#migrateRecords` | Its fact is the commit the move makes, which git's tree and log read. |
| rewrites the inspection's record, the decisions and | function now | logic | `apps/desktop/src/daemon/records-migration.ts#inspectionFromGuarantee` | It joined `apps/desktop/test/records-migration-texts.test.ts`: it calls the rewrites with records given as text, and it passed under the guard of `logic` with the case's end. |
| blocks the plan and commits nothing where | function now | process | `apps/desktop/src/daemon/records-migration.ts#planMigration` | The plan reads the records the commit holds through git, and the case reads that the head and the status stay. |
| blocks the plan where agentory/ holds something | function now | process | `apps/desktop/src/daemon/records-migration.ts#planMigration` | Each refusal stands on what git holds, ignores or has detached. |
| undoes the move where the repository's hook | function now | process | `apps/desktop/src/daemon/records-migration.ts#migrateRecords` | Its fact is the undo after a hook git runs refuses the commit. |
| moves what a branch kept under the | function now | process | `apps/desktop/src/daemon/records-migration.ts#planMigration` | Its fact is a merge git makes of a base that moved, and the commit of the move after it. |
| moves the threads/ a branch kept under | function now | process | `apps/desktop/src/daemon/records-migration.ts#migrateRecords` | Its fact is the commit of the move on a branch that merged a base git moved. |
| rewrites in place, under IADD's root, the | function now | process | `apps/desktop/src/daemon/records-migration.ts#migrateRecords` | Its fact is git's proposal of the records' place at a merge, and the move a hook refuses and then lets through. |
| rewrites where it stands a round the | function now | process | `apps/desktop/src/daemon/records-migration.ts#migrateRecords` | Its fact is the commit of one round's rewrite after a merge git made. |
| reads a round IADD's form wrote under | function now | process | `apps/desktop/src/daemon/records-migration.ts#planMigration` | The plan reads the rounds the commit holds through git. |
| names a worktree whose records stand in | function now | process | `apps/desktop/src/daemon/records-migration.ts#earlierRecordsSays` | `earlierRecordsSays`, `heavyCommandsOf` and `readRecordsPlace` read files and start no process, and the case starts git only to commit the earlier root its repository holds: a case *Scope*'s Out names, for #1065. |

### `apps/desktop/test/records-place-checkout.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| blocks a plan where the checkout holds | function now | process | `apps/desktop/src/daemon/records-place.ts#planRecords` | Its fact is the difference between the checkout and the commit git holds, an untracked root and a link among them. |
| blocks a plan where git holds a | function now | process | `apps/desktop/src/daemon/records-place.ts#planRecords` | Its fact is the index git holds against the checkout. |
| takes the root's name for the project's | function now | process | `apps/desktop/src/daemon/records-place.ts#planRecords` | Its fact is what the commit holds below the name, and what git ignores or stages there. |
| judges the root and the check by | function now | process | `apps/desktop/src/daemon/records-place.ts#planRecords` | Its fact is the text the commit holds against the checkout's, through git's status and the flags of its index. |
| commits its own files alone, so a | function now | process | `apps/desktop/src/daemon/records-place.ts#setUpRecords` | Its fact is the commit the setup makes beside an edit git keeps staged. |
| keeps a root the commit holds and | function now | process | `apps/desktop/src/daemon/records-place.ts#planRecords` | Its fact is a root a removal or git's sparse checkout leaves out of the checkout. |

### `apps/desktop/test/records-place-paths.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| blocks a plan where the project keeps | function now | process | `apps/desktop/src/daemon/records-place.ts#planRecords` | Its fact is what the commit git holds at the root's name. |
| blocks a plan where git ignores a path | function now | process | `apps/desktop/src/daemon/records-place.ts#planRecords` | Its fact is what git's ignore rules answer for the setup's paths. |
| blocks a plan where a root stands | function now | process | `apps/desktop/src/daemon/records-place.ts#planRecords` | Its fact is what git's ignore rules answer for a root that stands in the checkout. |
| blocks a plan where git ignores where | function now | process | `apps/desktop/src/daemon/records-place.ts#planRecords` | Its fact is what git's ignore rules answer for the paths of a work item's records. |
| blocks a plan where something other than a folder stands | function now | process | `apps/desktop/src/daemon/records-place.ts#planRecords` | Its fact is a link or a file at `threads/` in the commit, the index or the checkout, as git holds each. |
| blocks a plan where the commit holds | function now | process | `apps/desktop/src/daemon/records-place.ts#planRecords` | Its fact is the link and the folder the commit git holds. |
| blocks a plan where something other than a folder is | function now | process | `apps/desktop/src/daemon/records-place.ts#planRecords` | Its fact is a file at `.github` in the commit or in the index alone, as git holds it. |
| blocks a plan, on a disk that | function now | process | `apps/desktop/src/daemon/records-place.ts#planRecords` | Its fact is what the commit git holds under other letters, against what the disk finds. |

### `apps/desktop/test/records-place-workflow.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| reads an older check from Owlery's workflow | function now | process | `apps/desktop/src/daemon/records-place.ts#readRecordsPlace` | `readRecordsPlace` reads files and starts no process, and the case starts git only to make the temporary repository the workflow stands in: a case *Scope*'s Out names, for #1065. |
| reads a folder as on the owl | function now | process | `apps/desktop/src/daemon/records-place.ts#onOwlChain` | `onOwlChain` reads files and starts no process, and the case starts git only to make the temporary repository the workflows stand in: a case *Scope*'s Out names, for #1065. |
| offers the move of the check where | function now | process | `apps/desktop/src/daemon/records-place.ts#planRecords` | The plan reads the commit and the checkout through git, and the case reads that the head and the tree stay. |
| reads the list of accepted inspectors of | function now | process | `apps/desktop/src/daemon/records-place.ts#planRecords` | Its last part plans a move with git in repositories whose commit holds the place. |
| reads the hotfix prefix of the root's | function now | process | `apps/desktop/src/daemon/records-place.ts#planRecords` | Its last part plans a move with git in repositories whose commit holds the place. |
| offers no move where the plan writes | function now | process | `apps/desktop/src/daemon/records-place.ts#planRecords` | The plan reads what the commit holds through git. |
| blocks a move where the checkout does | function now | process | `apps/desktop/src/daemon/records-place.ts#planRecords` | Its fact is an edit git's status shows, stages or is told not to look at. |
| moves the check in one commit of | function now | process | `apps/desktop/src/daemon/records-place.ts#setUpRecords` | Its fact is the commit of the move in a clone, and the origin git does not move. |
| leaves the workflow as the commit holds | function now | process | `apps/desktop/src/daemon/records-place.ts#setUpRecords` | Its fact is a commit a hook git runs refuses. |
| refuses a move where the workflow changed | function now | process | `apps/desktop/src/daemon/records-place.ts#setUpRecords` | It needs a stand-in git on the path that edits the workflow while the plan runs again. |
| refuses, without waiting on it, a named | running system | process | - | Its fact is that the setup does not wait on a named pipe, against a writer process that opens it after the case's limit. |
| writes a workflow that fetches the check | function now | logic | `apps/desktop/src/daemon/records-place.ts#workflowText` | It joined `apps/desktop/test/records-place-workflow-text.test.ts`: it reads the workflow's text and the files of `pr-check/` in the tree through `ownPath`, and it passed under the guard of `logic` with the case's end. |
| names the root the taken check reads | function now | logic | `apps/desktop/src/shared/protocol-repository.ts#ROOT` | It joined `apps/desktop/test/records-place-workflow-text.test.ts`: it reads `pr-check/lib/optin.py` in the tree through `ownPath`, and it passed under the guard of `logic` with the case's end. |
| reads the version the clone step of | function now | logic | `apps/desktop/src/daemon/records-place.ts#pinnedVersion` | It joined `apps/desktop/test/records-place-workflow-text.test.ts`: it calls `pinnedVersion` with workflows given as text, and it passed under the guard of `logic` with the case's end. |
| tells an older version by its numbers, | function now | logic | `apps/desktop/src/daemon/records-place.ts#olderVersion` | It joined `apps/desktop/test/records-place-workflow-text.test.ts`: it calls `olderVersion` with versions given as values, and it passed under the guard of `logic` with the case's end. |
| holds Owlery's own workflow to the one | function now | logic | `apps/desktop/src/daemon/records-place.ts#workflowText` | It joined `apps/desktop/test/records-place-workflow-text.test.ts`: it reads `apps/desktop/package.json`, `agentory/README.md` and the workflow in the tree through `ownPath` and `ownFile`, and it passed under the guard of `logic` with the case's end. |

### `apps/desktop/test/records-place.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| plans the root's README.md, its config.json and | function now | process | `apps/desktop/src/daemon/records-place.ts#planRecords` | The plan reads the repository through git, and its stamp changes with a commit git makes. |
| sets up in one commit of the | function now | process | `apps/desktop/src/daemon/records-place.ts#setUpRecords` | Its fact is the commit the setup makes and the file it leaves staged. |
| refuses a setup whose stamp is not | function now | process | `apps/desktop/src/daemon/records-place.ts#setUpRecords` | Its stamp changes with a commit git makes, and the case reads that the head and the status stay. |
| keeps a root and its config.json, and | function now | process | `apps/desktop/src/daemon/records-place.ts#setUpRecords` | Its fact is the commit of the workflow alone beside a root git holds. |
| writes only what a root lacks: the | function now | process | `apps/desktop/src/daemon/records-place.ts#setUpRecords` | Its fact is the commit of the one file a root git holds lacks. |
| reads no root from a `README.md` that | function now | process | `apps/desktop/src/daemon/records-place.ts#readRecordsPlace` | `readRecordsPlace` reads files and starts no process, and the case starts git only to make the temporary repositories the root's files stand in: a case *Scope*'s Out names, for #1065. |
| reads no root at AgenticSeal's second name, | function now | process | `apps/desktop/src/daemon/records-place.ts#planRecords` | Its plan reads the commit, which holds the root at the second name, through git. |
| blocks a plan where no branch is | function now | process | `apps/desktop/src/daemon/records-place.ts#planRecords` | Its fact is a head git detached. |
| leaves nothing where the commit fails: the | function now | process | `apps/desktop/src/daemon/records-place.ts#setUpRecords` | Its fact is a commit a hook git runs refuses, and the index git reads after it. |
| ends a setup whose pre-commit hook never | running system | process | - | Its fact is the end of `git commit` and `git add` at their limit, against a hook and a clean filter that never end. |
| keeps a setup's commit that was made | running system | process | - | Its fact is the commit that stands where a post-commit hook never ends and the setup ends at its limit. |
| writes over nothing that appeared after the | function now | process | `apps/desktop/src/daemon/records-place.ts#setUpRecords` | It needs a stand-in git on the path that writes the person's file while the setup runs. |
| sets up in a repository with no | function now | process | `apps/desktop/src/daemon/records-place.ts#setUpRecords` | Its fact is the first commit of a repository git starts, and a hook git runs that refuses it. |

### `apps/desktop/test/rerun-unstarted.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| is rerun, once, with a line naming | function now | process | `.github/scripts/rerun-unstarted.mjs#main` | Its fact is the calls the command makes to a stand-in `gh` and the line it prints, run as the workflow runs it. |
| is rerun at a push run without | function now | process | `.github/scripts/rerun-unstarted.mjs#main` | Its fact is the calls the command makes to a stand-in `gh` and the line it prints, run as the workflow runs it. |
| reads the ref of a branch whose | function now | process | `.github/scripts/rerun-unstarted.mjs#main` | Its fact is the calls the command makes to a stand-in `gh` and the line it prints, run as the workflow runs it. |
| a job that ran and failed, beside | function now | process | `.github/scripts/rerun-unstarted.mjs#main` | Its fact is the calls the command makes to a stand-in `gh` and the line it prints, run as the workflow runs it. |
| a job a newer push cancelled while | function now | process | `.github/scripts/rerun-unstarted.mjs#main` | Its fact is the calls the command makes to a stand-in `gh` and the line it prints, run as the workflow runs it. |
| a job that GitHub says no runner took, but that has a conclusion other than cancelled | function now | process | `.github/scripts/rerun-unstarted.mjs#main` | Its fact is the calls the command makes to a stand-in `gh` and the line it prints, run as the workflow runs it. |
| a job that GitHub says no runner took, but that has a step | function now | process | `.github/scripts/rerun-unstarted.mjs#main` | Its fact is the calls the command makes to a stand-in `gh` and the line it prints, run as the workflow runs it. |
| a job that GitHub says no runner took, but that has a runner | function now | process | `.github/scripts/rerun-unstarted.mjs#main` | Its fact is the calls the command makes to a stand-in `gh` and the line it prints, run as the workflow runs it. |
| a job cancelled while it ran, which | function now | process | `.github/scripts/rerun-unstarted.mjs#main` | Its fact is the calls the command makes to a stand-in `gh` and the line it prints, run as the workflow runs it. |
| at attempt 5, the ceiling, where attempt | function now | process | `.github/scripts/rerun-unstarted.mjs#main` | Its fact is the calls the command makes to a stand-in `gh` and the line it prints, run as the workflow runs it. |
| of a pull request whose branch moved | function now | process | `.github/scripts/rerun-unstarted.mjs#main` | Its fact is the calls the command makes to a stand-in `gh` and the line it prints, run as the workflow runs it. |
| of a pull request from another repository, at a pull_request run | function now | process | `.github/scripts/rerun-unstarted.mjs#main` | Its fact is the calls the command makes to a stand-in `gh` and the line it prints, run as the workflow runs it. |
| of a pull request from another repository, at a pull_request_review run | function now | process | `.github/scripts/rerun-unstarted.mjs#main` | Its fact is the calls the command makes to a stand-in `gh` and the line it prints, run as the workflow runs it. |
| is rerun once at the first attempt | function now | process | `.github/scripts/rerun-unstarted.mjs#main` | Its fact is the calls the command makes to a stand-in `gh` and the line it prints, run as the workflow runs it. |
| is rerun beside a job no runner | function now | process | `.github/scripts/rerun-unstarted.mjs#main` | Its fact is the calls the command makes to a stand-in `gh` and the line it prints, run as the workflow runs it. |
| is not rerun at a later attempt, | function now | process | `.github/scripts/rerun-unstarted.mjs#main` | Its fact is the calls the command makes to a stand-in `gh` and the line it prints, run as the workflow runs it. |
| is not rerun where the pull request's | function now | process | `.github/scripts/rerun-unstarted.mjs#main` | Its fact is the calls the command makes to a stand-in `gh` and the line it prints, run as the workflow runs it. |
| a job whose install a person cancelled | function now | process | `.github/scripts/rerun-unstarted.mjs#main` | Its fact is the calls the command makes to a stand-in `gh` and the line it prints, run as the workflow runs it. |
| a job whose install passed and whose | function now | process | `.github/scripts/rerun-unstarted.mjs#main` | Its fact is the calls the command makes to a stand-in `gh` and the line it prints, run as the workflow runs it. |
| of the rerun ends the command non-zero, | function now | process | `.github/scripts/rerun-unstarted.mjs#main` | Its fact is the command's exit and the line it writes for a rerun the stand-in `gh` refuses. |
| of the read of the jobs ends | function now | process | `.github/scripts/rerun-unstarted.mjs#main` | Its fact is the command's exit and the line it writes for a read the stand-in `gh` refuses. |
| of an attempt that is no number | function now | process | `.github/scripts/rerun-unstarted.mjs#main` | Its fact is the command's exit and error line, which the command gives before any call, run as a process of its own. |
| of a value of the run that is empty, RUN_ID | function now | process | `.github/scripts/rerun-unstarted.mjs#main` | Its fact is the command's exit and error line, which the command gives before any call, run as a process of its own. |
| of a value of the run that is empty, RUN_WORKFLOW | function now | process | `.github/scripts/rerun-unstarted.mjs#main` | Its fact is the command's exit and error line, which the command gives before any call, run as a process of its own. |

### `apps/desktop/test/round-commits.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| lists each merge after the target with | function now | process | `apps/desktop/src/daemon/round-commits.ts#mergesAfter` | Its fact is the merges and resolutions git reads in a history it made, a merge of three parents among them. |
| gives the changes of the branch's own | function now | process | `apps/desktop/src/daemon/round-commits.ts#roundChanges` | Its fact is the diff git gives of the branch's own commits and a resolution. |
| gives the resolution's paths and diff of | function now | process | `apps/desktop/src/daemon/round-commits.ts#roundChanges` | Its fact is the diff git gives of a resolution that took the branch's side. |
| names the merge and the path its | function now | process | `apps/desktop/src/daemon/build-stages.ts#roundStage` | Its fact is the prompt written from the merges and the diff git reads. |
| gives the prompt it gives today, the | function now | process | `apps/desktop/src/daemon/build-stages.ts#roundStage` | Its fact is the prompt's diff, which git gives for two trees. |
| names the run of the newest verdict | function now | process | `apps/desktop/src/daemon/build-stages.ts#lapseOf` | Its fact is the commits git lists on the head's own line after the cleared commit. |

### `apps/desktop/test/settle.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| keeps a directory whose record holds a reversed | function now | process | `apps/desktop/src/daemon/settle.ts#readSettle` | `readSettle` asks git for the release's tag and for the records HEAD holds, and `command` asks git for the repository's top. |
| is run by the package's script, which | function now | process | `apps/desktop/scripts/settle.mjs` | Its fact is the script's run as a process of its own. |
| keeps a directory whose record holds an open | function now | process | `apps/desktop/src/daemon/settle.ts#readSettle` | `readSettle` asks git for the release's tag and for the records HEAD holds, and `command` asks git for the repository's top. |
| keeps a directory whose record holds a block | function now | process | `apps/desktop/src/daemon/settle.ts#readSettle` | `readSettle` asks git for the release's tag and for the records HEAD holds, and `command` asks git for the repository's top. |
| stops with exit 2 and names the record | function now | process | `apps/desktop/src/daemon/settle.ts#readSettle` | `readSettle` asks git for the release's tag and for the records HEAD holds, and `command` asks git for the repository's top. |
| stops with exit 2 and names the link | function now | process | `apps/desktop/src/daemon/settle.ts#readSettle` | `readSettle` asks git for the release's tag and for the records HEAD holds, and `command` asks git for the repository's top. |
| names a notice of the reader at | function now | process | `apps/desktop/src/daemon/settle.ts#readSettle` | `readSettle` asks git for the release's tag and for the records HEAD holds, and `command` asks git for the repository's top. |
| keeps a directory whose batch waits, an | function now | process | `apps/desktop/src/daemon/settle.ts#readSettle` | `readSettle` asks git for the release's tag and for the records HEAD holds. |
| keeps no directory whose decisions are decided, | function now | process | `apps/desktop/src/daemon/settle.ts#readSettle` | `readSettle` asks git for the release's tag and for the records HEAD holds, and `command` asks git for the repository's top. |
| keeps a directory by the record HEAD | function now | process | `apps/desktop/src/daemon/settle.ts#readSettle` | Its fact is the record HEAD holds, which git's tree gives, where the working tree lacks it. |
| reads nothing and keeps nothing in a | function now | process | `apps/desktop/src/daemon/settle.ts#command` | `readSettle` returns before git where no root stands, and `command` asks git for the repository's top. |
| lists the decisions of the work items | function now | process | `apps/desktop/src/daemon/settle.ts#readSettle` | Its fact is the release's tag and the pull request of the commit that added each routing, which git reads. |
| lists the work items added since the | function now | process | `apps/desktop/src/daemon/settle.ts#readSettle` | Its fact is the tree git holds at the ref `--since` names, and a tag git deletes. |
| stops with exit 2 where git cannot | function now | process | `apps/desktop/src/daemon/settle.ts#command` | Its fact is git's refusal of a ref, beside the usage's refusals. |
| names each block of the release the | function now | process | `apps/desktop/src/daemon/settle.ts#readSettle` | `readSettle` asks git for the release's tag and for the records HEAD holds, and `command` asks git for the repository's top. |
| writes each value of the record as | function now | process | `apps/desktop/src/daemon/settle.ts#listMarkdown` | `listMarkdown` writes the list from the reading's values, and the case reaches them through `readSettle`, which asks git for the release's tag and the records HEAD holds: a kind named for the orchestrator. |
| says so where the release holds no | function now | process | `apps/desktop/src/daemon/settle.ts#listMarkdown` | `listMarkdown` writes the sentence from the reading's values, and the case reaches them through `readSettle`, which asks git for the release's tag and the records HEAD holds: a kind named for the orchestrator. |

### `apps/desktop/test/shot-links.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| writes the form the check counts, each | function now | logic | `apps/desktop/src/daemon/shot-links.ts#shotLink` | It joined `apps/desktop/test/shot-links-texts.test.ts`: it calls `shotLink` and `linksOf` with paths and text, and it passed under the guard of `logic` with the case's end. |
| reads every link of a body as | function now | process | `apps/desktop/src/daemon/shot-links.ts#linksOf` | Its fact is that the reading matches `pr-check/lib/shots.py#links`, which `python3` runs. |
| refuses each file under the work item's | function now | process | `apps/desktop/src/daemon/shot-links.ts#unlinkedShots` | Its fact is the files git holds under `screenshots/` at the head commit. |
| refuses a file taken again after its | function now | process | `apps/desktop/src/daemon/shot-links.ts#unlinkedShots` | Its fact is the object git holds for a path at each commit a link names. |
| says each file it refused, those with | function now | process | `apps/desktop/src/daemon/shot-links.ts#refuseUnlinked` | Its sentences come from `unlinkedSays` with values, and its refusal reads the files git holds at the head commit. |
| stands in a new body after the | function now | process | `apps/desktop/src/daemon/github.ts#bodyRecords` | It reads the records and the screenshots git holds at the head commit. |
| gives no link of the section to | function now | process | `apps/desktop/src/daemon/github.ts#bodyRecords` | It reads the records and the screenshots git holds at the head commit. |
| is put after the inspection sheet of | function now | logic | `apps/desktop/src/daemon/github.ts#withShotsSection` | It joined `apps/desktop/test/shot-links-texts.test.ts`: it calls `withShotsSection` with bodies given as text, and it passed under the guard of `logic` with the case's end. |
| refuses a body that holds either of | function now | logic | `apps/desktop/src/daemon/github.ts#withShotsSection` | It joined `apps/desktop/test/shot-links-texts.test.ts`: it calls `withShotsSection` with bodies given as text, and it passed under the guard of `logic` with the case's end. |
| writes the section of the screenshots' links | function now | process | `apps/desktop/src/daemon/chain-command-stages.ts#body` | Its fact is the file the chain command's `body` writes for a work item its chain cleared in a temporary repository. |

### `apps/desktop/test/small-change.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| counts the paths and lines of the | function now | process | `apps/desktop/src/daemon/small-change.ts#readSmallChange` | Its fact is the count of the lines git's numstat gives for each history. |
| is not small by a bound the | function now | process | `apps/desktop/src/daemon/small-change.ts#readSmallChange` | Its fact is the lines git counts, and none for a binary file. |
| gives no count, and says why, where | function now | process | `apps/desktop/src/daemon/small-change.ts#readSmallChange` | A key that will not read is refused before git, and the case's other fact is a commit git does not list. |
| reads a key that names a member | function now | process | `apps/desktop/src/daemon/small-change.ts#readSmallChange` | Its count under the defaults is git's numstat of the history. |
| reads a config.json that is a link | function now | process | `apps/desktop/src/daemon/small-change.ts#readSmallChange` | A link to nowhere is refused before git, and the case's other fact is the count git gives under the defaults. |
| gives the answer pr-check/lib/small_change.py gives for | function now | process | `apps/desktop/src/daemon/small-change.ts#readSmallChange` | Its fact is the answers of the check's reader, which `python3` runs, against the daemon's for the same histories. |

**H2, the `check:` lines the phase's moves meet (read).** `git grep -n -E '^check:.*apps/desktop/test/(records-migration|records-place-workflow|shot-links)\.test\.ts( |$)' -- docs` at `777d0f84` lists 14 lines, 7 on each edition. No file under `docs/` differs between `3de478b5` and `777d0f84`.

I read each line's rule, the paragraph above the line, against each case that left the file.
- No operation of #1020's `## Rule changes` changes any of these lines: none of its `from:` lines equals one of them. So each `from` quotes the line as the tree holds it at `777d0f84`.
- Phase 1 of this work item changes lines 202, 345 and 360, and phase 3 changes line 202, each from the line as the tree holds it. The fold composes each line's operations.
- A new file is added at the line's end. A `process` file is dropped where no case of the rule stays in it.
- Each Korean line stands at the same line number in its `.ko.md` edition, with the same text, which a `diff` of each pair shows. Its section is the nearest heading above it there.
- A script wrote each `from` and `to` from the line the tree holds and my verdict on the rule, and the same reason stands under both editions of a line.
- Line 360 also takes `shot-links-texts.test.ts`, though it names no file of `shot-links`. *Scope* item 4 has a line take the `logic` file where a sentence of its rule states what a moved case asserts, and one of its sentences states the section of the screenshots' links that two moved cases hold.

One rule outside H2's class also states what moved cases assert: `docs/design.md` line 568, **The files are committed with the change, and the pull request's body shows each as `![what it shows](../blob/<commit>/<path>?raw=true)`.**, on the link's form and the section between `<!-- owlery:shots -->` and `<!-- /owlery:shots -->`. It ends with no `check:` line, so no line of it names a file a case left. Whether it takes one is the fold's to judge.

- **A Claude Code pane carries the Owl Chain where the folder it opens in holds Owlery's check.** (`docs/architecture.md` line 202)
  holds: No case that left `records-place-workflow.test.ts` states a pane or a folder on the Owl Chain, and the case of `onOwlChain` stays there. Phases 1 and 3 change this line, and keep `records-place-workflow.test.ts` on it.

- **Claude Code 칸은 자기가 열리는 폴더에 Owlery의 검사가 있으면 Owl Chain을 싣습니다.** (`docs/architecture.ko.md` line 202)
  holds: No case that left `records-place-workflow.test.ts` states a pane or a folder on the Owl Chain, and the case of `onOwlChain` stays there. Phases 1 and 3 change this line, and keep `records-place-workflow.test.ts` on it.

- **This repository's own records moved to IADD's forms with issue #354.** (`docs/architecture.md` line 250)
  The case that holds this repository's own workflow to the one a setup writes, and its pin to 0.1.0 while the records stood in the plugin's root, left `records-place-workflow.test.ts`, and no case that stays there states this repository's move.

  ```
  change
  file: docs/architecture.md
  section: Where Owlery started
  from: check: apps/desktop/test/pr-check-records.test.ts apps/desktop/test/records-place-workflow.test.ts
  to: check: apps/desktop/test/pr-check-records.test.ts apps/desktop/test/records-place-workflow-text.test.ts
  ```

- **이 저장소의 기록은 이슈 #354로 IADD의 형식으로 옮겼습니다.** (`docs/architecture.ko.md` line 250)
  The case that holds this repository's own workflow to the one a setup writes, and its pin to 0.1.0 while the records stood in the plugin's root, left `records-place-workflow.test.ts`, and no case that stays there states this repository's move.

  ```
  change
  file: docs/architecture.ko.md
  section: Owlery가 출발한 곳
  from: check: apps/desktop/test/pr-check-records.test.ts apps/desktop/test/records-place-workflow.test.ts
  to: check: apps/desktop/test/pr-check-records.test.ts apps/desktop/test/records-place-workflow-text.test.ts
  ```

- **A repository whose records stand in the earlier form moves to IADD's forms in one commit the person reads first.** (`docs/architecture.md` line 340)
  The case of the rewrites, `inspection.md` from `guarantee.md`, each opener to `iadd`, the verdict's words, and the stage and role in `trail/refusals.md` and in a question's `by:` line, left `records-migration.test.ts`. The cases of the plan and the commit stay there.

  ```
  change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: check: apps/desktop/test/records-migration.test.ts apps/desktop/test/records-dialog.test.ts apps/desktop/test/chain-command.test.ts apps/desktop/test/daemon-repositories-records-place.test.ts
  to: check: apps/desktop/test/records-migration.test.ts apps/desktop/test/records-dialog.test.ts apps/desktop/test/chain-command.test.ts apps/desktop/test/daemon-repositories-records-place.test.ts apps/desktop/test/records-migration-texts.test.ts
  ```

- **기록이 예전 형식인 저장소는 사람이 먼저 읽는 커밋 하나로 IADD의 형식으로 옮깁니다.** (`docs/architecture.ko.md` line 340)
  The case of the rewrites, `inspection.md` from `guarantee.md`, each opener to `iadd`, the verdict's words, and the stage and role in `trail/refusals.md` and in a question's `by:` line, left `records-migration.test.ts`. The cases of the plan and the commit stay there.

  ```
  change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: check: apps/desktop/test/records-migration.test.ts apps/desktop/test/records-dialog.test.ts apps/desktop/test/chain-command.test.ts apps/desktop/test/daemon-repositories-records-place.test.ts
  to: check: apps/desktop/test/records-migration.test.ts apps/desktop/test/records-dialog.test.ts apps/desktop/test/chain-command.test.ts apps/desktop/test/daemon-repositories-records-place.test.ts apps/desktop/test/records-migration-texts.test.ts
  ```

- **The PR check runs on GitHub without the app, and judges only a pull request that declares a work item.** (`docs/architecture.md` line 345)
  The case that the workflow fetches the check at the version's tag, falls back to the release's branch and runs `chain_check.py` under `pr-check/` left `records-place-workflow.test.ts`, and no case that stays there states what the workflow fetches or runs. Phase 1 changes this line too, adding `pr-check-folder.test.ts`.

  ```
  change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: check: apps/desktop/test/pr-check-records.test.ts apps/desktop/test/records-place-workflow.test.ts
  to: check: apps/desktop/test/pr-check-records.test.ts apps/desktop/test/records-place-workflow-text.test.ts
  ```

- **PR의 검사는 앱 없이 GitHub에서 돌고, 작업을 선언한 PR만 판정합니다.** (`docs/architecture.ko.md` line 345)
  The case that the workflow fetches the check at the version's tag, falls back to the release's branch and runs `chain_check.py` under `pr-check/` left `records-place-workflow.test.ts`, and no case that stays there states what the workflow fetches or runs. Phase 1 changes this line too, adding `pr-check-folder.test.ts`.

  ```
  change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: check: apps/desktop/test/pr-check-records.test.ts apps/desktop/test/records-place-workflow.test.ts
  to: check: apps/desktop/test/pr-check-records.test.ts apps/desktop/test/records-place-workflow-text.test.ts
  ```

- **The check posts its verdict on the pull request's head commit as a check run the job writes, and a pull request's body shows the inspection as its record holds it.** (`docs/architecture.md` line 360)
  The case that the workflow's job may write a check and posts `inspection` with the run's token left `records-place-workflow.test.ts`, and no case that stays there states the post. The rule's sentence that the daemon writes the screenshots' links between two marker lines of their own and rewrites that section states what the two cases of the section's place and its markers assert, which left `shot-links.test.ts` for `shot-links-texts.test.ts`. The line as `777d0f84` holds it names no file of `shot-links`. Phase 1 changes this line too.

  ```
  change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: check: apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-records.test.ts apps/desktop/test/pr-check-body.test.ts apps/desktop/test/pr-check-body-section.test.ts apps/desktop/test/pr-check-post.test.ts apps/desktop/test/records-place-workflow.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/inspection-sheet.test.ts apps/desktop/test/daemon-open-pull-request.test.ts
  to: check: apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-records.test.ts apps/desktop/test/pr-check-body.test.ts apps/desktop/test/pr-check-body-section.test.ts apps/desktop/test/pr-check-post.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/inspection-sheet.test.ts apps/desktop/test/daemon-open-pull-request.test.ts apps/desktop/test/records-place-workflow-text.test.ts apps/desktop/test/shot-links-texts.test.ts
  ```

- **검사는 잡이 쓰는 check run으로 판정을 PR의 head 커밋에 올리고, PR의 본문은 기록에 있는 그대로 검수를 보입니다.** (`docs/architecture.ko.md` line 360)
  The case that the workflow's job may write a check and posts `inspection` with the run's token left `records-place-workflow.test.ts`, and no case that stays there states the post. The rule's sentence that the daemon writes the screenshots' links between two marker lines of their own and rewrites that section states what the two cases of the section's place and its markers assert, which left `shot-links.test.ts` for `shot-links-texts.test.ts`. The line as `777d0f84` holds it names no file of `shot-links`. Phase 1 changes this line too.

  ```
  change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: check: apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-records.test.ts apps/desktop/test/pr-check-body.test.ts apps/desktop/test/pr-check-body-section.test.ts apps/desktop/test/pr-check-post.test.ts apps/desktop/test/records-place-workflow.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/inspection-sheet.test.ts apps/desktop/test/daemon-open-pull-request.test.ts
  to: check: apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-records.test.ts apps/desktop/test/pr-check-body.test.ts apps/desktop/test/pr-check-body-section.test.ts apps/desktop/test/pr-check-post.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/inspection-sheet.test.ts apps/desktop/test/daemon-open-pull-request.test.ts apps/desktop/test/records-place-workflow-text.test.ts apps/desktop/test/shot-links-texts.test.ts
  ```

- **A repository whose workflow fetches the check of an older Owlery than the app says so on its row, and a commit the person reads first moves the check.** (`docs/architecture.md` line 369)
  The cases of the version the clone step names and of an older version told by its numbers left `records-place-workflow.test.ts`, and the cases of the older check read from the working tree and of the move stay there.

  ```
  change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: check: apps/desktop/test/records-place-workflow.test.ts apps/desktop/test/daemon-repositories-records-place.test.ts apps/desktop/test/view-records.test.ts apps/desktop/test/view-lists.test.ts apps/desktop/test/view-menus.test.ts apps/desktop/test/records-dialog.test.ts
  to: check: apps/desktop/test/records-place-workflow.test.ts apps/desktop/test/daemon-repositories-records-place.test.ts apps/desktop/test/view-records.test.ts apps/desktop/test/view-lists.test.ts apps/desktop/test/view-menus.test.ts apps/desktop/test/records-dialog.test.ts apps/desktop/test/records-place-workflow-text.test.ts
  ```

- **워크플로가 앱보다 오래된 Owlery의 검사를 받는 저장소는 자기 줄에 그것을 알리고, 사람이 먼저 읽은 커밋 하나가 그 검사를 옮깁니다.** (`docs/architecture.ko.md` line 369)
  The cases of the version the clone step names and of an older version told by its numbers left `records-place-workflow.test.ts`, and the cases of the older check read from the working tree and of the move stay there.

  ```
  change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: check: apps/desktop/test/records-place-workflow.test.ts apps/desktop/test/daemon-repositories-records-place.test.ts apps/desktop/test/view-records.test.ts apps/desktop/test/view-lists.test.ts apps/desktop/test/view-menus.test.ts apps/desktop/test/records-dialog.test.ts
  to: check: apps/desktop/test/records-place-workflow.test.ts apps/desktop/test/daemon-repositories-records-place.test.ts apps/desktop/test/view-records.test.ts apps/desktop/test/view-lists.test.ts apps/desktop/test/view-menus.test.ts apps/desktop/test/records-dialog.test.ts apps/desktop/test/records-place-workflow-text.test.ts
  ```

- **A body that leaves a committed screenshot without its link is refused, by the daemon before it sends the body and by the check `inspection` on GitHub.** (`docs/design.md` line 612)
  The case of the link's form, read back to the file's path, left `shot-links.test.ts`, and the cases of the count that refuses a file stay there.

  ```
  change
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  from: check: apps/desktop/test/shot-links.test.ts apps/desktop/test/shot-links-stage.test.ts apps/desktop/test/pr-check-shots.test.ts
  to: check: apps/desktop/test/shot-links.test.ts apps/desktop/test/shot-links-stage.test.ts apps/desktop/test/pr-check-shots.test.ts apps/desktop/test/shot-links-texts.test.ts
  ```

- **커밋한 스크린샷의 링크를 빠뜨린 본문은 거절합니다. 데몬은 본문을 보내기 전에, 검사 `inspection`은 GitHub에서 거절합니다.** (`docs/design.ko.md` line 612)
  The case of the link's form, read back to the file's path, left `shot-links.test.ts`, and the cases of the count that refuses a file stay there.

  ```
  change
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  from: check: apps/desktop/test/shot-links.test.ts apps/desktop/test/shot-links-stage.test.ts apps/desktop/test/pr-check-shots.test.ts
  to: check: apps/desktop/test/shot-links.test.ts apps/desktop/test/shot-links-stage.test.ts apps/desktop/test/pr-check-shots.test.ts apps/desktop/test/shot-links-texts.test.ts
  ```
