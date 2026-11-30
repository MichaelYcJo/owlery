# Review round 7: 1795924369-a-role-session-builds-what-the-design-says

```iadd
target: b09523f1, fixes 57b786b4..b09523f1
```

This is a verifying round. It reads what followed round 6's target. The range holds no merge, and `origin/release/v0.3.0` still stands at `7cfd1a29`, the merge base (executed: `git fetch origin`, `git rev-parse`, `git merge-base`). The range holds five commits. `83d06c89` is round 6's record. `e7d2f690` adds one case to `apps/desktop/test/chain.test.ts`. `4f5791fd` rewrites one sentence group of `trail/phases/phase-3.md:108`. `3ada11ba` adds two rows to `gaps.md`. `b09523f1` appends round 6's two close blocks and one row of `frame/plan.md` *Judgments of the run*. Only `e7d2f690` changes code, and it adds a case and changes no unit. The round ran the case in a `git clone --no-local` of the worktree at `b09523f1`, with the worktree's installed packages linked into the clone.

The work item's records were read whole at `b09523f1`: `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, `pr.md` and the three phase records, `trail/phases/phase-3.md` read through its sections on the merges and the gate's fix pass. The record language and `Commit and pull request language` are English, so no `pr.<lang>.md` stands. `routing.md`, `frame/design.md`, `frame/questions.md`, `changelog.md` and `pr.md` did not change in the range. The target contradicts no sentence of theirs that this round checked against the new case and the two closes. `pr.md` quotes *Judgments of the run* row 8, the title's `feat:`. The new row is appended last, so row 8 is still that row (read).

Carried from round 6 and opened again at the target, not searched for again: `stage-records.ts#recordBuild`'s commit (`apps/desktop/src/daemon/stage-records.ts:792`), `Daemon#runStage`'s hand-over of the refused calls and its count on the stage (`apps/desktop/src/daemon/daemon.ts:5279`, `:5286`), `BuiltApp#until`'s docstring (`apps/desktop/test/built-app.ts:347-352`) and `BuiltApp#missedPress` (`:422-437`). Round 3's finding 1 stands `deferred #497` and is not written up again. The broad gate's result at `c2719972` is the orchestrator's claim, carried as round 6 carried it.

## Findings

No finding. The orchestrator's cap (`frame/plan.md` *Judgments of the run*, the last row) asks that a defect below `must` be said here for an issue. This round found none of either kind in the range.

## Confirmations

```iadd
confirms: round-6#1
```
What holds: the case at `apps/desktop/test/chain.test.ts:1866` is round 6's snippet with two departures, as the close says. The adapter is `roles(...)` itself, without `noted`, and the case reads none of `noted`'s events. A comment says why `../outside.txt` is refused. `role-grants.ts:138` and `:180` resolve a relative path against the worktree, so the comment holds (read). The case passes at `b09523f1`, 1 passed and 183 skipped in its file (executed). With `refused: given.refused` taken out of `stage-records.ts:792`, it fails at `test/chain.test.ts:1878`, the read of `trail/refusals.md`, with ENOENT. The stage counts at `:1876` passed before that line (executed). So it fails on the guard round 6 named, the rows `recordBuild` writes, and it reproduces the close's own red. Its count assertion at `:1876` reads `ChainStage.refusals`, which `runStage` sets from `session.refusals.length` (`daemon.ts:5286`) for every kind. So the case's name, "counts each call … on its stage", claims nothing the case does not assert (read). Its row assertion at `:1879` pins the `Stage` cell `build 1` and `build 2`, *Scope* item 1. Its commit assertion at `:1882` pins `trail/refusals.md` among each phase record commit's paths, *Scope* item 7. Read against its group, `chain-judgments.test.ts:589` and `chain-inspection.test.ts:178` pin the same commit for a round, a fix pass and an inspection, and no case pinned it for a build. Round 6 showed that with 222 passing under the same mutation. So the case covers what its group did not.

```iadd
confirms: round-6#2
```
What holds: `trail/phases/phase-3.md:108` now gives both readings of a message that names no click. It cites `BuiltApp#until`'s docstring at `test/built-app.ts:347` and `BuiltApp#missedPress` at `:422`. Both coordinates stand at the target and say what the sentence says (read). The docstring's last clause gives the two readings. The `catch` of `missedPress` returns no words where the page cannot be read. "Issue #305 (open)" became "Issue #305 reports". The sentence about the last comment became "#305's first comment, of 2026-11-27, waits for such a failure". That is a dated comment and no state outside the branch. #305's comments were read again: the first, of 2026-11-27T01:02:17Z, waits for the next failure under the message #319 adds (executed: `gh api repos/{owner}/{repo}/issues/305/comments`). Round 6's search, widened to `(open)` and `recurrence`, prints `phase-3.md:108` for `#305` three times and for `reached the` once, now in the sentence that gives both readings. It also prints `gaps.md:28`, the judgment, and `frame/plan.md:109`, the new row, which names the sentences taken and states none of the facts. It prints `last comment`, `(open)` and `recurrence` nowhere (executed). A search on these words is a sample, since a statement in other words escapes it. The record states nothing the sources contradict.

What matched: the row of round 6's `## Not judged` on #305's fourth comment, which read one meaning into the message, is answered on the issue. A fifth comment, of 2026-11-30T12:50:01Z, corrects it with both readings and the two coordinates (executed: the same `gh api` call). That is outside the branch, and the record cites neither comment.

What matched: the new row of `frame/plan.md` *Judgments of the run* (`:109` of the file) holds against the records it cites. Round 4's four findings stand on records and on the real run's routing prose in a case. Round 5's one finding stands on *Overlap with the release*. Round 6's two stand on a case and a phase record. None is a defect of the product's behaviour, as the row says (read: the finding headings of `trail/rounds/round-4.md`, `round-5.md` and `round-6.md`). The row states what the work item decided, round 7 alone and then the broad gate and the inspection. It states no value of a state outside the branch.

What matched: the two `gaps.md` rows of `3ada11ba` label their runs honestly. The first leaves the typecheck, the lint and the whole suite after `e7d2f690` to the broad gate. It names the one file the pass ran and the two files that run the same writer and were not run. The pass changed no writer, so those two files read nothing new. The second row reports `test/chain.test.ts` at 114.9 s alone, against the `pty` layer's budget of 60 s a file. `scripts/layers.mjs:15` sets `BUDGET_MS.pty` to `60_000`. Its header says the reporter "blocks nothing" (`:6-7`, read). The row names the broad gate as its answerer, and it says the file was not timed before `e7d2f690`. This round did not time the whole file.

What matched: the close blocks of `b09523f1` name a place the fix changed on their `location:` lines: `apps/desktop/test/chain.test.ts:1866`, where the case opens, and `trail/phases/phase-3.md:108` (read). The suite stays `unverified`.

This round leaves nothing open. What comes due is the orchestrator's broad run, then the inspector's spawn after it.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The typecheck, the repository-wide lint and the whole suite at `b09523f1`; the suite is `unverified` | `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/gaps.md:29` | the orchestrator's broad gate |
| The time of `test/chain.test.ts` against the `pty` layer's file budget, at `b09523f1` and before `e7d2f690` | `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/gaps.md:30` | the orchestrator's broad gate, whose reporter prints each file's time |
| Scenario 14 of `test/machine-dialog.test.ts` under the whole suite's load | `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/gaps.md:28` | the orchestrator's broad gate; #305 for its cause |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/chain.test.ts -t "counts each call a build stage"` in `apps/desktop` of the clone at `b09523f1` | 1 passed, 183 skipped, exit 0 |
| The same, with `refused: given.refused` taken out of `stage-records.ts:792` | 1 failed, exit 1: ENOENT on `trail/refusals.md` at `test/chain.test.ts:1878` |
| `git grep -n -o -F -e "#305" -e "last comment" -e "reached the" -e "(open)" -e "recurrence" -- agentory/threads/1795924369-a-role-session-builds-what-the-design-says ':!*/trail/rounds/*'` at `b09523f1` | `frame/plan.md:109`, `gaps.md:28`, and `trail/phases/phase-3.md:108` three times for `#305` and once for `reached the` |
| `gh api repos/{owner}/{repo}/issues/305/comments` with each comment's date | five comments: 2026-11-27T01:02:17Z, 04:36:43Z, 14:23:11Z, 2026-11-30T12:37:42Z, and 12:50:01Z, the correction that gives both readings |

The mutation was made with the `Edit` tool in the clone and taken back the same way. `git diff --quiet` exits 0 in the clone afterwards (executed).
