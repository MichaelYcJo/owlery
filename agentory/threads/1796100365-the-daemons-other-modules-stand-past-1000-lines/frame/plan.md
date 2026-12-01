# Implementation Plan: the daemon's other modules stand past 1,000 lines (#532, part)

## Technical context

The tree as read at `39d33ea2`.

The work builds on the five source files and the eight test files `frame/design.md` *Scope* names, on `scripts/suite-reads.mjs`, and on the helper modules of `apps/desktop/test` that are no test file, as `test/chain-run.ts` and `test/chain-command-run.ts` are. The structural assumptions are the facts of `frame/design.md` *Grounding*: other parts' files import the five source files by path, nothing opens them as text, none is an entry point of the build, none reaches `daemon.ts` or holds module state, and the suite's lists and the `role:` scripts name test files by path.

The commands the phases cite, each run in `apps/desktop` unless it says otherwise:

- **C1, the three layers before the built app.** `node scripts/test-in-electron.mjs <files>`, where the files are the test files the phase changed or created, `test/layers.test.ts`, and each test file of the layers `logic`, `process` and `pty` that `node apps/desktop/scripts/tests-reading.mjs <paths the phase changed>`, run from the repository's top, prints.
- **C2, the typecheck.** `pnpm run typecheck`.
- **C3, the built-app files.** `OWLERY_BACKGROUND=1 pnpm run test:app`.
- **C4, the phase's own showing.** `wc -l` over the files the phase's diff names (S3), the comparison of removed and added lines (S4), and the two listings of full case names (S1), by the commands the phase's record gives (H2).

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Each of the five source files stays at its path and exports every name it exports at the base, and this part edits an import only in the files it splits or creates (H1) | A name left out of an old path's exports breaks an importer nobody edited, which C2 shows. Until a later work takes the re-exports out, the listing of test files that read a new module names every test file that imports the old path, as it does at the base. | chosen: the other parts of #532 move the files that import these modules, so an edit of an import there meets a file another part is taking apart. With the old paths whole, the parts build, review and merge beside each other. |
| Point every importer at its new module in this part, and leave no export at an old path | This part then edits `daemon.ts`, `chain.ts`, the renderer and the other parts' test files. Whichever work item merges second meets a file the first split into several, fixes each import after its build, and owes a round that reads the fix. | rejected |
| Units move whole: the modules stay sets of functions that take what they read, cut into smaller files | A file after the cut still holds parsing beside the git or disk act that calls it. | chosen: the premise is that these modules reach no field of `Daemon` and hold no state of their own, which `frame/design.md` *Grounding* shows by its search. A whole move is what S4 and S1 can show. |
| Redraw each module as a core of pure functions and a shell of acts in this part | Bodies change, so S4 cannot tell a move from an edit, and a change of behaviour stands among several thousand moved lines that no case was written to catch. | rejected |
| `protocol.ts` is split by subject and stays the entry that exports every name | A type's home is one more file to find, and an importer of the entry still reads every subject's file through it, as it reads the one file at the base. | chosen: the file holds functions that judge, the match of a branch pattern among them, so it is no list without logic and cannot stand on the bound part's list of exceptions. Its importers stay unedited (H1). |
| Leave `protocol.ts` whole as a listed exception | Issue #532 lets only a list with no logic stand past 1,000 lines. With its functions moved out, the file still makes every agent that touches one message read every subject's types. | rejected |
| Each of the eight test file paths stands at the head and holds cases (H4) | A `check:` line keeps naming a file that no longer holds every case of its rule, until the line is pointed at the new file. | chosen: the `check:` lines of the policy documents, the `role:` scripts, `pr-check/README.md` and the first readers of `scripts/suite-reads.mjs` name these paths, and each keeps a target without an edit. |
| Remove each original test file and name every new file by its subject | Each `check:` line that names the file then names nothing, in both editions of the policy documents, and the scripts and lists that name it change with it. | rejected |
| State a `change` operation for each `check:` line in this design's `## Rule changes` | One line names test files of several parts, so the operations of several designs quote the same line and each makes the others' `from` history. The new files' names are not known before the build. | rejected |
| `role-session.test.ts` keeps its cases and the conditions that select them, and its helpers move to a helper module | The file stays the longest of this part, near the guide. | chosen: the suite runs none of its cases, so a mistake in moving a case shows only in a run on the person's login. Helpers are held by C2. |
| Split the cases of `role-session.test.ts` by the run each takes | Each `role:` script of `package.json` then has to name the file of its case, and no run of the suite shows a script that names the wrong one. | rejected |
| A helper that the cases of several new test files share moves into a helper module that is no test file | A helper that registers a hook or builds a world behaves by the file that calls it, which the build reads before it moves one. | chosen: a copy in each file is a set of added lines S4 lists, and the copies drift. The tree keeps such helpers in modules like `test/chain-run.ts`. |
| One phase for the whole part | A round reads every file of the part in one range, and a failure names no subject. | rejected |
| Which unit goes to which module, where a subject's cut runs, and which subject stays in the file at an old path | none | left to the build: H1 holds every name at its old path whatever the cut, so no importer, program or later phase reads it. `frame/design.md` *Scope* names the subjects the framer read, and issue #532 lets the code show others. A subject the framer's list lacks, or a unit the build places with another subject to keep the modules free of an import cycle, is this row's choice and no gap; the phase's record names it, and *Scope* item 3 states the cut phase 3 took. |
| The names and the folders of the new files | none | left to the build: no program reads a new file's name but the lists H3 names, which the same phase writes. The tree's convention is a flat folder and a test file named for the source its cases read. |
| The form of a re-export at an old path, by name or as a whole module | none | left to the build: H1 states what the path exports, and both forms give it. |
| Which cases stay in the file at an original test path | none | left to the build: H4 asks that the file holds cases. |
| How the two listings and the comparison of H2 are produced | none | left to the build: the proofer reruns the commands the phase's record gives. vitest's JSON reporter, passed through the launcher's words, is one way to list full names; the framer did not run it. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | *Scope* items 1 and 9, and item 6 for `decision-record.test.ts`; H1 for `decision-record.ts`, H2, H4 | C1, C2, C3, C4. The run on the real path is C1's cases, which call the moved units on real files and real git, and C3, which starts the built app. | b8463823 |
| 2 | nothing | *Scope* items 2 and 9; H1 for `stage-records.ts`, H2 | C1, C2, C3, C4. The run on the real path is as in phase 1, with the chain's cases that commit a stage's records among C1's files. | 6a0f2b81 |
| 3 | nothing | *Scope* items 3 and 9, and item 6 for `chain-command.test.ts`; H1 for `chain-command.ts`, H2, H4 | C1, C2, C3, C4. The run on the real path is the cases of the chain command, which run its subcommands in a real repository, and C3, whose build writes `dist/chain.js`. | 856555a0 |
| 4 | nothing | *Scope* items 4 and 9 for `worktrees.ts`; H1 for `worktrees.ts`, H2 | C1, C2, C3, C4. The run on the real path is C1's cases, which run the moved units on real git. | 4a52b5b3 |
| 5 | H1 | *Scope* item 6 for `worktrees.test.ts`; H2, H4 | C1, C2, C3, C4. C3 is owed because the *Judgments of the run* row that gives this phase the re-pointing of seven files under `apps/desktop/src/daemon/` changes files the built app is built from. | b4fa11ca |
| 6 | nothing | *Scope* items 5 and 9 for `protocol.ts`; H1 for `protocol.ts`, H2 | C1, C2, C3, C4. The run on the real path is C3, in which the daemon and the window exchange the messages the file types. | b7d2ac7b |
| 7 | nothing | *Scope* item 7 for `claude-adapter.test.ts` and `accounts.test.ts`; H2, H4 | C1, C2, C4. | a507d36b |
| 8 | nothing | *Scope* item 7 for `records-place.test.ts` and `pr-check.test.ts`, and item 9 for `scripts/suite-reads.mjs`; H2, H3, H4 | C1 with `test/repository-gate.test.ts` and `test/tests-reading.test.ts` among its files, C2, C4. The run on the real path is the moved cases, which run `chain_check.py` with `python3` and open this repository's `agentory/config.json` and `agentory/README.md` in the tree. | a2caec52 |
| 9 | nothing | *Scope* item 8; H2, H4 | C2, C4, and `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/role-session.test.ts`, which collects the file and skips its cases. The run on the real path is `pnpm run role:refusal`. The build does not take it, because it starts the person's `claude`, an agent; the orchestrator takes it. | bf14fd40 |

Each phase leaves the tree whole: its commit typechecks and its files pass before the next phase starts. Phases 1 to 4 and 6 to 9 stand on nothing of each other and may be built in another order; phase 5 follows phase 4.

## Overlap with the release

Read on 2026-12-01: each item's issue, and each item's frame where its branch held one. The daemon root's part was read at `a6d6611d`, the bound's part at `b4266dc0` and #558 at `f560cda6`. The branches of the chain's part and the view's part held `routing.md` and no frame.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| The chain's part of #532 | No file. Its `chain.ts` and its test files import `worktrees.ts`, `decision-record.ts` and `stage-records.ts`, which H1 keeps whole. `chain-command.test.ts` of this part, the test files phase 3 split from it and their helper module `test/chain-command-cases.ts` import helpers of `test/chain-run.ts`, which that part may change. | That part | It carries the version move and the workflow's pin, so the release orders it first. This part's merge of the base then reads `test/chain-run.ts` as that part left it, and C2 names each helper that moved. |
| The daemon root's part of #532 | `accounts.test.ts` and `role-session.test.ts`, whose imports from `daemon.ts` that part's frame points at its modules, and the comments in this part's source files that cite a unit of `Daemon`, which that part's frame rewrites. `daemon.ts` imports the four daemon modules and `protocol.ts` (H1). | This part | It is the smaller diff and stands on nothing of that part, and that part's frame states the same order. That part's merge of the base then finds those imports and comments in the files this part made, and its typecheck names each import. |
| The view's part of #532 | No file. The renderer's files and `work-item-menu.test.ts` import `protocol.ts` and `worktrees.ts` (H1). Both select the paths of the `screenshots` entry of `Check inputs`. | Either | Neither edits what the other reads. |
| The bound's part of #532 | No file. Its case counts the lines of the files this part leaves, and its frame adds a unit to `scripts/suite-reads.mjs` or `apps/desktop/scripts/tests-reading.mjs`, the first of which phase 8 edits. | This part | A check that reads the whole tree merges after the content it reads, and that part's build waits for the splits. Its list of exceptions takes no file of this part (S3). |
| #558 | `apps/desktop/src/shared/protocol.ts`, where its frame gives the work item's message a field. It reads the routing's rows through `decision-record.ts` and changes nothing there. | This part | #558 changes few lines beside a move of whole files, its build waits for the view's part, and its frame states the same order. It then adds its field to the file that holds the type after the move. |

## Operational impact

No migration, no new environment variable, no new dependency and no stored format. This pull request carries no version move.

- **The suite holds more test files.** Each new file starts its own worker and builds its own worlds, so the sum of the files' times grows, and vitest's shards in `check` take other files than before, since a shard is chosen by a file's path. The reporter shows both, and no target of `docs/testing.md` *The budget* moves.
- **Heavy runs.** Each phase that changes a file under `apps/desktop/src` owes the built-app run (C3). Phase 6 changes paths the `screenshots` entry of `Check inputs` selects, while it changes nothing the window draws and commits no shot; whether the screenshot run is taken is the orchestrator's, by `CLAUDE.md` *Work items across sessions and machines*.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-01 | Which party answers the gaps phase 3's builder filled against *Scope* item 3 of `frame/design.md`: the framer, before phase 4 spawns. The gaps: `route` stands with the stages in `chain-command-stages.ts`, not with `choose-route`, since it reads the stages' units and the other place makes an import cycle; item 3 names no subject for `models`, `migrate` and `body`, and the build put `models` and `migrate` with `choose-route` and `start` in `chain-command-setup.ts`, and `body` with the stages. | `trail/phases/phase-3.md` of this work item (build `4b4d5cd4`, `856555a0`), the crafter's hand-back | the plugin's `skills/implement/orchestration.md` *The framer writes a decision's fold* (a gap a builder filled reaches the framer) |
| 2026-12-01 | Which phase re-points the imports and `worktrees.ts#<unit>` citations that phases 2 and 3's files still hold of the units phase 4 moved out of `worktrees.ts` (`build-stages.ts`, `chain-command-here.ts`, `chain-command-setup.ts`, `chain-command-stages.ts`, `stage-commit.ts`, `stage-records.ts`, `stages-before-build.ts`): phase 5, beside its own row. *Scope* item 9 already owes it, since this part made those files; phase 4 left it because the orchestrator's spawn named only the files that phase splits. | `trail/phases/phase-4.md` and `gaps.md` *Not done* of this work item (build `4a52b5b3`) | `frame/design.md` *Scope* item 9 |
| 2026-12-01 | Whether the departure phase 8's builder names goes to the framer before phase 9: no. `CHAIN_CHECK` could not move into `pr-check-cases.ts` as it stood, since `ownScript` reads `__filename` and refuses a file `SCRIPT_READERS` does not list; it became a `let` that `runsTheCheck(__filename)` sets from each of the four check files with the same `ownScript` call, and the bodies of `check` and `run` are unchanged. No program, person or later phase reads the choice, and the case names and results stand (S1), so no premise of the frame failed. The review round reads it in `git diff d2543410 a2caec52 -- apps/desktop/test/pr-check*.ts` against *Scope*'s promise that a unit keeps its body. | `trail/phases/phase-8.md` | `frame/design.md` *Scope* |
