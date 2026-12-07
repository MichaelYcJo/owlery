# Review round 2: 1796625299-the-suite-tests-nearly-everything-through-a-running-daemon-or-app

```iadd
target: 0db2ec7d, fixes 46492dc6..0db2ec7d
```

This round verifies the fix pass after round 1. Its range holds the round 1 record (`bb3f0c38`), the fold `f132e369`, the fix commits `7be3ecaa`, `0b69e143`, `00fa203f` and `ff774f62`, the changelog fragment `9ddb4772` and the closes `0db2ec7d`. The range holds no merge of the base: `origin/release/v0.5.0` still stands at `bbacdfcd`, the merge base, after a fetch. The round read `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md` and `changelog.md` whole at `0db2ec7d`, with the phase records and round 1's record and its close blocks.

Carried from round 1 as coordinates and not established again: where each subject of the frame stands (`scripts/gate-course.mjs`, `scripts/gate-record.mjs`, `scripts/gate-load.mjs`, `apps/desktop/scripts/suite-turn.mjs`), and the units round 1 found to match H1's first gate, H4, H5 and `## Removes`. The fix diff changes none of those units outside `scripts/gate-course.mjs#course` and `scripts/gate-record.mjs#lineOf` and `#LINE`, which this round read again. Each verdict below is this round's.

## Findings

None.

## Confirmations

```iadd
confirms: round-1#1
```
What holds: `git diff --stat origin/release/v0.5.0 HEAD -- docs/architecture.md docs/architecture.ko.md` prints nothing at `0db2ec7d` (executed), so both editions hold the base's sentence on the daemon's second run. The two `change` operations stand at `frame/design.md:388-397`, with the round's `from:` and `to:` word for word. The probe of `## Probes` placed every pending design's operations in merge order with the plugin's `skills/settle/scripts/rule_changes.py` over the documents at HEAD (executed). It placed 192 operations of 12 designs and refused none, 30 of them this design's. This design placed last, after work item `1796490241`'s four `change` operations on *Code runs the order, the orchestrator judges*. The placed `docs/architecture.md` and `docs/architecture.ko.md` each hold the new sentence once and the replaced words in none. The frame's sentences are folded: the policy clause row at `frame/design.md:35`, G24's last sentences at `:157`, and *Scope* item 6 at `:188` (read). Round 1's evidence search, `git grep -n -e "neither rule changes" -e "10 minutes at most" -e "길어야 10분" -- docs agentory/threads/1796625299-the-suite-tests-nearly-everything-through-a-running-daemon-or-app`, prints the lines the close names and no `neither rule changes` (executed). `frame/plan.md` *Phases* row 3 states no edit of the documents in its *Delivers* cell. Its Status cell names `aceaafcb`, which is the phase's record of its commits (read).

```iadd
confirms: round-1#2
```
What holds: R4 at `frame/design.md:225` and the `to:` of the operations at `:331` and `:338` say that a change of documents alone runs no typecheck and no test file but the files the last run failed in, and the documents' leg alone at a first gate and after a gate that passed. `scripts/gate-course.mjs#taken` (`:396-399`) returns no typecheck and the last run's failed files that the tree still holds for such a change, and a first gate has no failed files (read). The case at `apps/desktop/test/gate-course.test.ts:238` holds it, and it passed in this round's run of `## Probes` (executed). Round 1's evidence search for the two old sentences prints R4's heading and round 1's own lines alone (executed).

```iadd
confirms: round-1#3
```
What holds: the fold rejected the round's proposed fix and chose another (`frame/plan.md:32-34`): a second run's line names each held file that failed in the first run and passed in the second, both after `passed` and after its own failing files. H2 at `frame/design.md:243` and R6 at `:227` state that form. The build holds it word for word. `scripts/gate-course.mjs#course` (`:481-500`) reads the second run's failing files, then the work item's change from the nearest base, and passes `held` as the first run's failed files that did not fail again and that the change holds, whichever way the second run ended. `scripts/gate-record.mjs#lineOf` (`:73-78`) writes `, and the gate failed in … , which the work item's change holds` after either result. `#LINE` (`:84-90`) reads `passed`, `failed in …` and either of them followed by that clause. `#linesIn` (`:98-110`) takes every path after the first `failed in`, so the next gate runs the second run's failing files and the held files together (read). The round's scenario is held by the two new cases: `apps/desktop/test/gate-reruns.test.ts:227` writes the line `failed in B, and the gate failed in A` and fails with the second run's code. `apps/desktop/test/gate-course.test.ts:225` reads that line and runs `a` and `b` and not `c`, which only the first run failed in. Both passed in this round's run (executed).

The build's `seen red` claims were read against the old code, not re-run. The old `LINE` refuses the new form, so the old gate falls back to the first run's line and also runs `c.test.ts`. The old course wrote `held: []` where the second run failed, so its line names `B` alone. Both readings agree with the close. The fix replaces the reading of `LINE`. The three forms the old pattern read still match the new one, and the cases the close names hold them. The course's two branches after the second run became one. Its four outcomes stay, each held by a case of `gate-reruns.test.ts`: a pass where the change holds no failing file, a fail with the first run's code, a fail with the second run's code, and no line where the second record names no file. The mutation figures of the close are its claim and were not run again.

The fix adds one new failure path. `changedPaths` now runs after a second run that failed as well as after one that passed. A call of git that fails there ends the gate at 1, under the head comment's rule for a failing call of git (`scripts/gate-course.mjs:58-60`), and the gate writes no second line. The next gate then reads the first run's line, which names every file that failed, so it runs more files and never fewer. That path fails closed, so it is no finding.

```iadd
confirms: round-1#4
```
What holds: the case "runs the typecheck and every test file where no remote-tracking branch of main or of a release stands and no last run does, and its line says it had no base" is gone from `apps/desktop/test/gate-course.test.ts`. `git grep -n "where no remote-tracking branch of main or of a release stands and no last run does" -- apps` prints nothing (executed). Row R3's gate with no base stays held by `apps/desktop/test/repository-gate.test.ts:200`, and a first gate's line in the record by `gate-course.test.ts:143` and the case under it (read).

What matched: each new case against its group. `gate-course.test.ts:225` holds the new form of the line, a second run that failed with a held file. The case at `:212` of the same group holds the form after `passed` alone, and no other case of the group reads the new form. `gate-reruns.test.ts:227` holds the writing of that form and the second run's code, and it holds that a held file that failed in both runs is not named again. The case at `:203` of the group *a file the work item's change holds (R5, R6)* holds the writing after `passed` and the first run's code. Neither new case repeats a case of its group.

What matched: `changelog.md`, written by `9ddb4772`. Each bullet states what the build ships: the course, the second run and its codes, the line and its new form, no slowed run and no wait in the gate, the slots, the share of the cores and the daemon's second run (read against H1, H2, H4, H5 and `scripts/gate-course.mjs`). The table `### Process changes` ends the file in the shape the plugin's `templates/records/process.md` gives. Its two rows cite `63f98b1e` and `87a5e8a3`, which HEAD holds and which each change `CLAUDE.md` (executed: `git show --stat`). The sentences they name stand in `CLAUDE.md` at HEAD: a session outside a pane keeps `install` one at a time under its own lock, each run of the desktop suite takes its slots in the launcher, and the broad gate runs every test file at a work item's first run and what reads the change after it (read).

What matched: the fold's new rows of `frame/plan.md` *Alternatives considered* (`:32-34`) and G15's second run of the placing (`frame/design.md:103`), whose count of 192 operations of 12 designs this round's probe gives again. The head comments of `scripts/gate-course.mjs` (`:38-56`) and `scripts/gate-record.mjs` (`:12-24`, `:30-33`) state the line's new form and the next gate's reading of it as the code does (read). `git grep -n -e "The gate at" -e "the gate failed in" -e "which the work item's change holds" -- apps/desktop/src apps/desktop/role-bundle docs CLAUDE.md .github scripts` prints `scripts/gate-record.mjs` alone (executed). So no reader of the line's form outside the gate's own modules meets the new form. The sample searched those words, and a reader that matches the line by other words is outside it.

One subject: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` named no file at `0db2ec7d` (executed), so no file of this change owes a line here. The fix pass changed no `File length` key.

Nothing stays open after this round. The suite stays labelled `unverified`. What comes due is the orchestrator's: first its runs on the real path that `gaps.md` *Not verified* names, then the work item's first broad gate, in the order the plugin's `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives them, and then the inspector's spawn.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether two thirds of the cores lengthens the `unit` shards of `check` on GitHub's runner, carried from round 1 | `frame/questions.md` Q6, `apps/desktop/scripts/layers.mjs#filesAtOnce` | The orchestrator, on this work item's pull request |
| Rows R1, R2, R5, R6, R10, R14 and R15 on the real path, the second run's new line among R6's | `gaps.md` *Not verified* | The orchestrator, as each row names |
| Whether one slot for each core holds the load under the cores when runs of one file stand beside a whole run, carried from round 1 | `frame/plan.md:47`, `apps/desktop/scripts/suite-turn.mjs` | The work item of the measured runs, as `frame/design.md` *Scope* names |

## Probes

| Command | Result |
|---|---|
| `test_tmp_place.py` in the round's scratch folder: the plugin's `skills/settle/scripts/rule_changes.py`, `pending`, `order` and `apply_op`, over every design under `agentory/threads/` in merge order, in memory over the policy documents at HEAD | 192 operations of 12 designs placed and none refused, 30 of them this design's. This design placed last, after `1796490241`'s operations on *Code runs the order, the orchestrator judges*. The placed `docs/architecture.md` and `docs/architecture.ko.md` each held the new sentence on the second run once and the old words in none |
| `node scripts/test-in-electron.mjs test/gate-course.test.ts test/gate-reruns.test.ts` in `apps/desktop`, through the session's runner of heavy commands | 2 files and 22 cases passed in 4.3 s |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` | No file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines |
