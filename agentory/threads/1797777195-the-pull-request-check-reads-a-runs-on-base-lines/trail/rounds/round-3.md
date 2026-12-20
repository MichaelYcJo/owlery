# Review round 3: 1797777195-the-pull-request-check-reads-a-runs-on-base-lines

```aicd
target: 961a59fb6, fixes 87381076f..961a59fb6
```

This is a verifying round over `7c7369a4f`, which fixes round 2's finding 1, `ec6cacd00`, which commits round 2's record with its close, and `961a59fb6`, an edit of `gaps.md` by the orchestrator. Round 3 carried from round 2 only coordinates: where `scripts/gate-course.mjs#lastRunIn` reads a line of the gate's own before a run block (`:273-287`). Each verdict below was reached again at `961a59fb6`.

## Findings

### 1. `961a59fb6` deletes the memo row on #1685's rerun instead of closing it, so no record of the work item says the rerun is still owed

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1797777195-the-pull-request-check-reads-a-runs-on-base-lines/gaps.md:10`, `agentory/threads/1797777195-the-pull-request-check-reads-a-runs-on-base-lines/frame/plan.md`
evidence: executed `git diff 87381076f..961a59fb6 -- agentory/threads/1797777195-the-pull-request-check-reads-a-runs-on-base-lines/gaps.md`, which shows the row removed and no line added with the same item, and `grep -n "1685" agentory/threads/1797777195-the-pull-request-check-reads-a-runs-on-base-lines/frame/plan.md`, which prints only the first judgment's account of the failure; read the plugin's `skills/implement/SKILL.md:689-707`
regression: round-2
```

Why it matters: the unit is the `## Not verified` table of `gaps.md`, which `961a59fb6` changed. That commit names no finding, so the line names round 2's fix range. No frame stands to set the change beside. The removed row was "#1685's `inspection` check passing once it runs again after this merges", the issue's third *Done when* bullet. The plugin's `skills/implement/SKILL.md:689-690` says an item is closed by marking it and never by deleting it. Its lines `703-707` leave a deleted row to this reading alone, because no check at the pull request refuses one.

The commit message gives the reason: the memo holds what this diff cannot show, and the orchestrator takes the rerun after the merge. That reason is sound for moving the item. A deletion is the wrong way to move it, though. `agentic pr-body` copies the memo into the pull request's body, and the inspector reads it. After the deletion, neither the body nor any record of the work item says that the issue's third bullet waits on a rerun after the merge, and `frame/plan.md` *Judgments of the run* records no such move. A reader of the merged pull request takes #1687 as done when #1685 may still be blocked.

The removed row's `Who must answer` cell opened `after the pull request:`, which is none of the five openings the plugin's records arm takes (`skills/implement/SKILL.md:650-671`). So the row could not stay open as written either. The close below moves the item into a judgment row and closes the memo row on that record.

```markdown
<!-- frame/plan.md, Judgments of the run: a new row -->
| 2026-12-21 | Where #1685's rerun goes: the issue's third *Done when* bullet, #1685's `inspection` check passing once it runs again after this pull request merges, is an act after the merge that this diff cannot show. The orchestrator takes it after the merge by rerunning #1685's `inspection` run, and it leaves the closing memo. | `gh issue view 1687`, *Done when*; #1685's `inspection` run fetches `pr-check/` from `release/next` | the plugin's `skills/implement/SKILL.md` *4. The closing memo holds only what the diff cannot show* |

<!-- gaps.md, Not verified: the row restored, closed on that record -->
| closed #1685's `inspection` check passing once it runs again after this merges, since it fetches `pr-check/` from `release/next` | recorded in `frame/plan.md`: the judgment of 2026-12-21 hands the rerun to the orchestrator after the merge |
```

```aicd
verdict: fixed 5237f559d
answer: Restored the row as closed, its second cell `recorded in frame/plan.md`, and added the row of *Judgments of the run* that hands #1685's rerun to the orchestrator after the merge, as the record gives both.
location: `agentory/threads/1797777195-the-pull-request-check-reads-a-runs-on-base-lines/gaps.md`, `agentory/threads/1797777195-the-pull-request-check-reads-a-runs-on-base-lines/frame/plan.md`
```

## Confirmations

```aicd
confirms: round-2#1
```
What holds: `docs/aicd.md:123` now says that `scripts/gate-course.mjs` reads a block with any of the three lines as no last run. It says this matters only in a record with no line of the gate's own naming a commit HEAD holds, because the gate reads such a line first, and that only there does the broad gate after the block run every test file. That matches `lastRunIn` (`scripts/gate-course.mjs:273-287`, read). `docs/aicd.ko.md:123` says the same in Korean. `git grep -n -F -e "as no last run" -e "마지막 실행으로 받지 않으므로" -- . ':!agentory'` printed `docs/aicd.md:123` as the only statement of this fact, beside the five unrelated lines round 2 named (executed). The Korean phrase of round 2's search is gone, since the rewritten Korean sentence ends `받지 않습니다`, which the diff shows. No other sentence of the bullet changed (read, `git diff 87381076f..961a59fb6 -- docs`).

What matched: the fix diff touches no code, so it touches no seam of the row of `skills/verify/SKILL.md` *The narrow command still has to be able to fail* and the round owes no break (read, `git diff --stat 87381076f..961a59fb6`).

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/next` at `961a59fb6` named no file: "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/next." (executed, exit 0).

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` at `961a59fb6` printed no line for the cases the change adds or changes (executed, exit 0).

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether #1685's `inspection` check passes when it runs again after this pull request merges | the issue's third *Done when* bullet | the orchestrator, after the merge |
| The whole desktop suite and the typecheck, which no round ran | `gaps.md` *Not verified*, first row | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `git diff 87381076f..961a59fb6 -- docs agentory/threads/1797777195-the-pull-request-check-reads-a-runs-on-base-lines/gaps.md` | Showed the two rewritten doc sentences, and in `gaps.md` the one row on #1685's rerun removed with no line added in its place. |
| `python3 -B pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/next --root <root> --worktree` | Exited 0. It refused only this record's finding 1, as open for want of a close block, and named the gate record and the inspection as not yet written. |
