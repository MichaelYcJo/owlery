# Phase 2: 1795922966-a-role-session-frames-the-work

## What this phase found

**The order reads the build where a framer is named, as it read it for a route left to the orchestrator.** #51's `Standing.built` was read only where a `route` block stands. `standingOf` now also reads it where `Planning` names a framer, and reads `framed` only there. So a branch with no such row costs no more git reads than before. `stepOwed` owes the frame after `parked` and `route`, and before every other step, under every route. A branch that holds a build or a round record reads as it did. Judged against `frame/design.md` *Scope* item 8.

**What Owlery leaves beside the frame's commit is the work item's record of decisions and of refused calls, as for every record.** *Scope* item 10 asks that "the worktree holds no change outside the `frame/` folder". `commitRecords` takes `decisions.md` and `trail/refusals.md` into every record's commit. A person's word saved during the stage stands in `decisions.md`. So `recordFrame` refuses a change outside `frame/` but for those two files, and commits them with the frame. The case of `chain.test.ts` that commits a frame with `decisions.md` beside it pins this. It departs from the item's sentence, and is the framer's to fold.

**The signatures beside the frame's.** `frame/design.md` *Data & interfaces* gives `frameStage(place, standing, others)`. The prompt names the work item's name where the head holds no issue's record, and only the daemon holds that name, so the function takes it as a fourth argument: `frameStage(place, standing, others, name)`. The sheet's `Back` gains `before`, the frame stage's lines, which `shared.ts` draws above the rounds in a section of the class `before`, styled as `after` is. `chain.ts` holds `FRAME_FOLDER`, `DESIGN_FILE`, `FRAME_FILES` and `FRAME_SUBJECT`, which `stage-records.ts` and `daemon.ts` read. `chain-records.ts` still spells `frame/design.md` itself, as before this work. `chain-command.ts` exports `FRAME_IN_A_PANE`, the two sentences `owed` prints with the steps `frame` and `framed`.

**The chain command prints the two steps with a sentence, and the pane's skill names neither.** `frame/design.md` *Out* keeps `skills/inspection/SKILL.md` free of a frame stage. `owed`'s JSON carries `says`, which tells the pane's session to build and commit, or to start the chain in Owlery. A subcommand that records a stage refuses at either step, naming the frame, or the build of the frame that stands.

**`inspection-state.ts` names the two steps where an inspection lapsed.** `owedSays` gives "The frame is owed after the cleared commit" and "The build of the frame is owed after the cleared commit". `stageName` cannot name the step `framed`, which is no stage. *Scope* item 12 says that either step reads as `none`. That holds for the inspection a head holds with no verdict, which `owedSays` never reads.

**The screenshot run shows a frame stage that failed, and not one at work.** The scene's comment says that no shot shows a stage at work, since a chain stored running is read as stopped at the daemon's start. So the scene's twelfth work item, the sixth it stores, holds a routing that names a framer. Its chain is stored stopped at a frame stage that failed, and the view "frame" shows the framer's place failed, with the stage's failure under the places. The note "Framing" of a place at work is pinned by `view.test.ts`. The shots of that view in Night watch's dark and light appearances are committed (`60a57a38`). The run made 156 shots in every theme and appearance (executed).

**A defect of phase 1, found by the typecheck.** `view.ts#ROLE_STAGE_SAYS` is typed over every role of `ROLE_STAGES`. Phase 1 added the framer to `ROLE_STAGES` and not to this table, so the project's typecheck would have refused `view.ts`. Phase 1 named no typecheck run. This phase ran `node_modules/.bin/tsc -p <scratch>/tsconfig.changed.json`. That configuration extends `apps/desktop/tsconfig.json` and lists the 26 `.ts` files the branch changed since `937151d2`, and `typeRoots` names the app's `node_modules/@types`. It first printed `TS2688` for the type folder, and once that folder was named it printed nothing, after `"Framer, frame"` was added to the table (executed). The search of phase 1 for tables typed over the roles, `grep -rn 'Record<RoleStage\["role"\]'`, missed this one, whose key is written `NonNullable<HeadlessInfo["role"]>["role"]`.

**The approval line's row of `docs/design.md` says what the code draws.** "No route holds the framer's place, since the role bundle holds no framer" now reads "No route holds the framer's place, since no route the window offers runs the frame stage". A routing the window writes answers `Planning` `the session` (`chain.ts#routingText`). The notes of a place at work name "Framing" first. The screenshot paragraph counts twelve work items and names the view of the one whose frame stage failed. The Korean edition says the same, and `node scripts/documents-check.mjs` passed: 8 documents, each with its Korean twin (executed). The sentence "which holds no framer's place" holds, and stays.

**The kept lines of phase 1's search stand in `frame/keep-1.txt`.** The search printed 17 lines at `1498c989`, and the file now holds them, so the search's `diff` printed nothing and exited 0 (executed). The rewrite of the approval line's row took one line out of the search. The lines are of three kinds, which `frame/design.md` *Kept lines* names one of:
- A policy document's statement that the bundle holds no framer: `docs/iadd.md`, `docs/iadd.ko.md`, `docs/roadmap.md` and `docs/roadmap.ko.md`, which the frame names.
- Another work item's records, each dated to its own frame, phase or round: one line of #372's `frame/design.md`, ten of #222's directory and one of #51's `trail/rounds/round-6.md`. The settle after their release removes those directories.
- `docs/design.md` *A pull request that changes the window carries its screenshots*, the paragraph whose line holds "which holds no framer's place", which holds at HEAD. The line is the whole paragraph, so a later change of the paragraph changes the kept line.
The second and third kinds are the framer's to fold into *Kept lines*.

**Other choices of the build.**
- The bundle `README.md`'s first paragraph and `workflow.ts#SKELETON`'s comment name the frame in the order, as phase 1's record asked.
- `chain-command.test.ts`'s case tells the frame steps from the daemon's turn socket: each `owed` tells it that the stage ended, and no prompt and no rules file is written.
- The end-to-end case of `chain.test.ts` reads the stage's run stopped and exited before the chain rests: `start framer 1`, `stop framer 1`, `exit framer 1`.

**Seen red.** Each case was written against code this phase also wrote. Each was then seen red with one unit mutated through `agentic mutate`, each mutant red and none survived (executed):
- `chain.ts`, four mutants against `chain.test.ts -t frame`: the build left out of the frame's condition, `framed` never owed, `framed` never read, and the build not read for a framer.
- `stage-records.ts`, six mutants against the same cases: the mark's party, the change outside `frame/`, the head that moved, a missing file, a `Reframed` line read as the foot, and the draft not listed.
- `daemon.ts`, two mutants against the same cases: the rest's sentence, and a frame not committed. Two more against the case of the other work items: no list of them, and no frame read on their heads.
- `chain-command.ts`, `owed`'s two steps against `chain-command.test.ts -t framer`.
- `inspection-sheet.ts`, the frame's line kept out of `before`, against `inspection-sheet.test.ts`.
- `decision-record.ts`, `Planning` read from another row, against `decision-record.test.ts`.
- `view.ts`, `STAGES.frame` with no place, against `view.test.ts`.

**The phase boundary, at `1498c989`, from `apps/desktop`, each command alone (executed):**
- `node scripts/test-in-electron.mjs test/chain.test.ts`: 130 passed. The read of the range found that `Daemon#framesBeside` held no case, and `2873b404` adds one: the file then passed 131 at that commit.
- `node scripts/test-in-electron.mjs test/chain-command.test.ts test/inspection-state.test.ts test/decision-record.test.ts`: 148 passed.
- `node scripts/test-in-electron.mjs test/view.test.ts test/inspection-sheet.test.ts test/chain-records.test.ts`: 673 passed.
- `node scripts/test-in-electron.mjs test/pr-check.test.ts`: 32 passed.
- `node scripts/test-in-electron.mjs test/daemon-inbox.test.ts`: 109 passed.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/approval-line.test.ts`: 9 passed.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/inspection-sheet-view.test.ts`: 2 passed.
- `OWLERY_BACKGROUND=1 OWLERY_SCREENSHOT_THEMES=all OWLERY_SCREENSHOT_DIR=<scratch> pnpm run screenshots`: 1 passed, 7 skipped, 156 files.
- From the repository's top, `node scripts/documents-check.mjs`: passed.

`daemon.ts` and the bundle's `README.md` changed too, so two files the *Verified by* cell does not name ran under the same runner: `node scripts/test-in-electron.mjs test/daemon.test.ts`, 174 passed, and `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/role-bundle.test.ts`, 30 passed. `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/screenshots.test.ts` ran the file's own cases, 7 passed and 1 skipped (executed).
