# Review round 2: 1795938782-load-flaky-cases-find-their-causes

```iadd
target: 53681dcb, fixes 25499c3e..53681dcb
```

This is a verifying round. It reviewed the code of the fix diff `25499c3e..53681dcb`: `f2530438`, which rewrites the docstring of `howFar` in `apps/desktop/test/work-item-form.test.ts`, and `483d7370`, which gives the three starting `beforeAll` hooks of `apps/desktop/test/machine-dialog.test.ts` a timeout. It also reviewed the two folds, `ded60c34` and `ae54a907`, and the close commit `53681dcb`. The range holds no merge of the base. The round read these records whole at `53681dcb`: `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md` and `changelog.md`. No `pr.md` and no `pr.<lang>.md` stand. It read `trail/phases/phase-3.md` and `phase-4.md` whole, and `trail/rounds/round-1.md` for its coordinates. No `agentory/parity.json` is declared.

Facts carried from round 1 and not established again: the order of the creation's steps at `apps/desktop/src/daemon/daemon.ts:1176-1205`, which the round opened again and found unchanged; the `app` project's lack of a `hookTimeout` (`apps/desktop/vitest.config.mts:38`), which phase 3 also reads; and the method of round 1's finding 3, an awk listing of each `beforeAll` hook's closing line in the test files that start the built app. The round ran that listing again rather than carrying its result.

`origin/release/v0.3.0` stood at `cad8c3c3` when the round fetched it. That is past this branch's merge base `aced9dfb`, by `3ba85fc6` (#445) and `cad8c3c3` (#449). This round reviews against the merge base. *Not judged* gives what the merge of the release meets.

## Findings

### 1. The fold of *Scope* item 3 states a universal about the built-app files that `screenshots.test.ts` already contradicts, and its decision has no row in *Judgments of the run*

```iadd
severity: should
location: `agentory/threads/1795938782-load-flaky-cases-find-their-causes/frame/design.md:49`, `agentory/threads/1795938782-load-flaky-cases-find-their-causes/frame/plan.md:64`
evidence: executed `for f in $(git grep -l -E 'BuiltApp\.start|startWithPane' -- test); do awk ... "$f"; done` from `apps/desktop` (prints each `beforeAll` hook's closing line; `screenshots.test.ts:1173` closes with `240_000`, `layers.test.ts:137` with `60_000`, the rest with `120_000`); executed `grep -rn -F "120 s" agentory/threads/1795938782-load-flaky-cases-find-their-causes` (prints `frame/design.md:49` and `trail/phases/phase-3.md:5`); read `git show ae54a907`, `apps/desktop/test/screenshots.test.ts:1173`, `frame/plan.md:60-66`, the plugin's `skills/implement/orchestration.md` *A decision made after the frame is committed is folded* and *The orchestrator writes its row before it sends a decision*
regression: round-1#3
```

Why it matters: the unit is the sentence that `ae54a907` added at the end of *Scope* item 3 (`frame/design.md:49`): "A hook that awaits the app's start takes the 120 s the built-app files give such a hook, since the start's cleanup now waits `APP_END_MS` (`machine-dialog.test.ts`'s three `beforeAll` hooks)." *Scope* item 3, which `frame/plan.md` phase 3 delivers, named only the hooks and cases that await `stop`. Round 1's close of finding 3 asked the orchestrator to fold that the class also reaches the hooks that await `start`. The fold wrote that reach as a claim about what every built-app file gives, and the defect comes from that claim.

There are two defects in the sentence and its record:

1. **The universal is false at the target.** The listing above prints `screenshots.test.ts:1173`, whose starting `beforeAll` closes with `240_000`. So "the 120 s the built-app files give such a hook" does not hold for every built-app file. Contract rule 19 also forbids the shape. A sentence that states what every file gives is made false by the next change to any one hook, and that change does not edit the sentence. The inspector reads *Scope* as the statement of what the work does and holds it against the tree, so the sentence gives the inspector a fact the tree does not hold.
2. **The decision has no row.** The fold widens the class *Scope* item 3 names, which changes what the frame says the work is. `skills/implement/orchestration.md` calls that a decision. The orchestrator writes each decision, with its grounds and the document it judged against, as a row of `frame/plan.md` *Judgments of the run*. The fold of round 1's findings 1 and 2 has its row (`plan.md:64`), and that row names "Round 1's findings 1 and 2" alone. The fold of finding 3 has none, so the settle that reads the rows will not see this decision. Suppose the fold is read instead as one whose source is what a fix changed. The same document then says such a fold "writes no new account of what was built", and this sentence is that kind of account. Whichever reading the orchestrator takes, the fold leaves the frame different from what that rule asks. Which party writes it, the framer for a decision or the orchestrator, is the orchestrator's to route.

The search for "120 s" is a sample under contract rules 12 and 19, because it misses a statement in other words. It prints `frame/design.md:49` and `trail/phases/phase-3.md:5`. The second is phase 3's record of the 120 s of the cases of `role-bundle.test.ts` and `keep-awake.test.ts`, which is a different fact and stays. The round read every file that states the present whole and found no other statement of this one. The snippet covers `design.md:49` and the missing row.

```markdown
frame/design.md:49, replace the last sentence of *Scope* item 3, from "A hook that awaits the app's start" to "three `beforeAll` hooks)." with:
A hook that awaits the app's start gets a timeout that holds the start's own waits and the `APP_END_MS` its cleanup waits: `machine-dialog.test.ts`'s `beforeAll` hooks at `:56`, `:264` and `:368` take `120_000`.

frame/plan.md *Judgments of the run*, a row after the row at :64:
| 2026-11-29 | *Scope* item 3's class of hooks also holds each hook that awaits the app's start, since the start's cleanup waits `APP_END_MS`. | Round 1's finding 3 and its close. | `frame/design.md` *Scope* item 3; contract rule 12 |
```

```iadd
verdict: fixed 5fa77480
location: `agentory/threads/1795938782-load-flaky-cases-find-their-causes/frame/design.md:49`, `agentory/threads/1795938782-load-flaky-cases-find-their-causes/frame/plan.md`
answer: the orchestrator writes the record's sentence, which names `machine-dialog.test.ts:56`, `:264` and `:368` alone, and adds the judgment row on *Scope* 3's reach.
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: each sentence the finding listed reads as its paste-ready fix at `53681dcb`. These are `frame/design.md:32`, `:48`, `:49`, `:72`, `:94` and `:100`, and `frame/plan.md:42`. The phase 2 search, run again from the top level, exits 0 and prints `apps/desktop/test/daemon-client.test.ts:106` and `:238` alone, which is what the search row and the *Verified by* cell now say. The finding's searches were also run again. `grep -rn -F "prints nothing"` prints round 1's own record and `trail/phases/phase-2.md:12`, phase 2's dated statement of the cell. `grep -rn -F "exported constant"` prints `trail/phases/phase-3.md:5`, a dated quotation, and `frame/design.md:49`, `:72` and `:94`. Each of those three names a constant `test/built-app.ts` exports (`built-app.ts:27`, `:33`). `CREATION_MS` stands at `work-item-form.test.ts:52` and is not exported, as `design.md:72` and `:100` now say. Executed and read.

```iadd
confirms: round-1#2
```
What holds: the docstring of `howFar` (`apps/desktop/test/work-item-form.test.ts:100-104`) now claims only what the message tells. A miss that names no folder stopped before the worktree. One that names the folder, the branch and the record as the last commit went past the record's commit, and the docstring says the message does not tell the later steps apart from a lost answer. The round read the claim against `howFar` (`:106-119`) and the steps at `daemon.ts:1176-1205`. `createWorktree` comes before `recordPicked`, and `beginSetup`, `readBranch`, `startSetup` and `startSession` all come before the send of `workItemCreated`, so the claim holds. The docstring also names the form's own reads among the `issue view` calls, as the finding's second limit asked. The fold reached `frame/design.md:50`, `frame/questions.md:14` and `:15`, and `gaps.md:11`. It also reached `frame/plan.md:13` and `:33`, which the paste-ready fix did not list. `grep -rn -F "did not reach the window"` prints `gaps.md:11` and `questions.md:15`, which ask the question in those words, and the docstring at `:104`. None of them claims the message answers it. The fix diff changes only the docstring in that file, so the round did not run the file again. Executed and read.

```iadd
confirms: round-1#3
```
What holds: `483d7370` closes the `beforeAll` hooks at `machine-dialog.test.ts:56`, `:264` and `:368` with `120_000`. Each hook awaits `BuiltApp.start` and then `app.until`. `built-app.ts:305` waits `APP_END_MS` in the start's cleanup, so 120 s holds the 30 s of `listed`, the 15 s of `until` and that cleanup. The listing the close names, run again, prints no starting hook under 120 s. `layers.test.ts:137` gives 60 s, and its hook starts no app: its `BuiltApp.start` stands in a fixture file's text (`layers.test.ts:122`). `git grep -n 'beforeEach('` over the files that start the app lists no hook that starts one. Each other start stands in a case or in a helper a case calls (`keep-awake.test.ts:156`, `korean-input.test.ts:327`, `role-bundle.test.ts:633`, `:671`, `daemon-restart.test.ts:292`, `launch.ts:208`, `:279`, `memory.ts:481`). So the class is whole by the method the close names. `node scripts/test-in-electron.mjs test/machine-dialog.test.ts` from `apps/desktop`, alone, passed 11 of 11. Executed. Finding 1 above, a `regression:` of this finding, stands on the frame sentence the fold added, not on the code.

What matched: `changelog.md` and `gaps.md` hold no sentence that the target contradicts. `gaps.md:11` was reworded in place, and no row of `## Not verified` or `## Not done` left the file in the fix diff. The `unverified` labels in `gaps.md:7-8` are honest, because no party ran the typecheck or the suites over the changed files. Read.

What matched: no other work item's frame at the target, or on `origin/release/v0.3.0`, changes `docs/roadmap.md` *Releases and the tracker*, the section this frame's *Grounding* cites. `grep -n -F 'Releases and the tracker' agentory/threads/*/frame/design.md` prints only the route work item's *Grounding* row. The *Rule changes* of the release's three other frames name `docs/product.md` and `docs/product.ko.md` or nothing. Executed and read.

The fix pass declined to add a read of `repositories.json` to the miss message, which round 1 left to its judgment. That is no finding: the frame and Q3 speak of the record's commit alone. Q3's *Options* cell (`frame/questions.md:15`) opens "answers it at the next miss" and then says that past the commit the message does not tell the cases apart. The cell's own words show the limit, so this is no finding either.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The merge of `origin/release/v0.3.0` at `cad8c3c3`. `git merge-tree --write-tree` exits 1 with a conflict in `apps/desktop/test/approval-line.test.ts`: the release's import line adds `RouteChoice`, and this branch's adds `STOP_MS`. The release's commits add no caller of `.stop()`, `stopNow(`, `BuiltApp.start`, `untilGone(`, `endNow(` or `toBeGreaterThanOrEqual(` under `apps/desktop/test/`. The round after the merge reviews the merge's resolution | `apps/desktop/test/approval-line.test.ts:29`, `frame/plan.md` *Overlap with the release* | the orchestrator, then the round after the merge |
| Whether the 30 s bounds hold in ten broad gates and ten runner runs in a row, and what throttles the background-started app | `frame/questions.md` Q1 and Q2, `gaps.md:9-10`, `:12` | the orchestrator's broad gates and the pull request's `check` |
| The typecheck and the `test:unit` and `test:app` suites over the changed files, labelled `unverified` | `gaps.md:7-8` | the orchestrator's broad gate |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/machine-dialog.test.ts`, from `apps/desktop`, alone, with the load near 7 and no other test run on the machine | exit 0: 11 cases passed in 6.8 s |
| phase 2's `git grep` of the plan's *Verified by* cell, from the repository's top level | exit 0: `daemon-client.test.ts:106` and `:238` |
| the awk listing of each `beforeAll` hook's closing line in the test files that call `BuiltApp.start` or `startWithPane`, from `apps/desktop` | 18 lines: `screenshots.test.ts:1173` with `240_000`, `layers.test.ts:137` with `60_000`, every other line with `120_000` |
| `git merge-tree --write-tree --name-only HEAD origin/release/v0.3.0` | exit 1: a conflict in `apps/desktop/test/approval-line.test.ts`, and `screenshots.test.ts` merged without one |
| `PYTHONDONTWRITEBYTECODE=1 python3 -B pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.0 --worktree`, before this record | exit 0, with the lines the hand-back quotes |
| the same command, with this record standing | exit 0: this record's finding 1 is open with no close block, and git carries no `trail/gate.md` and no `inspection.md`. It printed no notice at a line of `frame/design.md` |
