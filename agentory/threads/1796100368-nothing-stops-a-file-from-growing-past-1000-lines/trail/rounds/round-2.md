# Review round 2: 1796100368-nothing-stops-a-file-from-growing-past-1000-lines

```iadd
target: ac4d338d, fixes 999fdb00..ac4d338d
```

This round verifies the fixes of round 1's two findings. The fix range is `999fdb00..ac4d338d`, the commits after round 1's record. `9a72f7e9` changes `pr.md` and adds a row to `frame/plan.md` *Judgments of the run*. `c428065e` changes `scripts/file-sizes-notice.mjs`, comments of `scripts/gate.mjs`, two test files and `changelog.md`. `ac4d338d` appends the close blocks to round 1. The range holds no merge of the base. The round carried round 1's coordinates for the gate's `notice()` and `treeCounts`, and opened them again at `ac4d338d`. It carried no verdict.

## Findings

### 1. The new row of *Judgments of the run* closes `#532` on the ground that every *Done when* item has its work, and it leaves out the clause "no file stands much past 800" while five files stand between 834 and 955 lines

```iadd
severity: should
location: `agentory/threads/1796100368-nothing-stops-a-file-from-growing-past-1000-lines/frame/plan.md:118`
evidence: read `agentory/threads/1796100368-nothing-stops-a-file-from-growing-past-1000-lines/frame/plan.md:118`, `agentory/threads/1796100368-nothing-stops-a-file-from-growing-past-1000-lines/frame/design.md` *Scope* (the first item out of scope) and G2, `agentory/threads/1796100368-nothing-stops-a-file-from-growing-past-1000-lines/pr.md:1`; executed `gh issue view 532 --json body`, its *Done when*; `node scripts/file-sizes-notice.mjs` at the worktree's top at `4713bf27`; `git show 39d33ea2:<path> | wc -l` against `wc -l <path>` for `apps/desktop/test/chain-run.ts`, `apps/desktop/test/chain-judgments.test.ts` and `apps/desktop/test/repositories.test.ts`; `gh pr view` of #565, #567, #568 and #569
regression: round-1#2
```

Why it matters: the unit is the row at `frame/plan.md:118`, which the orchestrator's fix `9a72f7e9` added. That commit also changed `pr.md:1` to `Closes #532`. The frame says this part "finishes the issue" (`frame/design.md`, its opening). Its *Scope* leaves a file between 800 and 1,000 lines standing until a change grows it and the proofer judges it. The fix wrote a row that closes the whole issue. Its grounds say that "each item of #532 *Done when* has its work", and they then list three of the five items. The defect comes from that list.

The first *Done when* item reads: "After the split, no file under `apps/desktop/src` or `apps/desktop/test` stands much past 800 lines, and none past 1,000 except a listed file with its reason". The row cites the second half and the gate's names. It says nothing on "much past 800". At `ac4d338d`, five files that are not listed stand past 800 lines:

- `apps/desktop/src/daemon/daemon.ts` at 834 and `apps/desktop/test/role-session.test.ts` at 863, which the splits left there.
- `apps/desktop/test/chain-run.ts` at 955, `apps/desktop/test/chain-judgments.test.ts` at 928 and `apps/desktop/test/repositories.test.ts` at 925. Each stood at that same count at the release's cut, `39d33ea2`. So no split touched them, no round judged them, and the notice never names them as grown.

The issue's own guide reads 800 as "around 800" and "not a hard cut", and the frame's *Scope* reads it the same way for this part. That is a defensible reading of "much past 800". The row, though, is where the judgment to close the issue stands, and it neither states this reading nor names the files. Its reader is the inspector holding `pr.md` against #532, and the owner seeing #532 close. That reader takes the clause as met without a word on it. The three untouched files, the largest at 955, then stand with no record that anybody weighed them.

The row's last clause, "the policy and the frame rule stand with their cases", holds for the frame rule. The policy section does not stand at this pull request's merge. It stands in `frame/design.md` *Rule changes*, and the release's settle writes it into `docs/architecture.md` (`frame/plan.md` A15). The fifth *Done when* item asks that it stand, so the row should say when it will. The row is also silent on the third and fourth items, the function context of a diff of one method, and the broad gate with the suite's case names.

This round does not choose the outcome. Closing on the guide's reading, or leaving the three untouched files to a follow-up issue, is the orchestrator's choice. The orchestrator replaces the row's `Judgment` cell with the text below, and keeps one of the two bracketed endings of its fourth sentence. It keeps `pr.md:1` as `Closes #532` where the cell closes the issue, and writes `Part of #532` there otherwise.

```markdown
Whether this pull request closes `#532` or is a part of it, which round 1's finding 2 asks: it closes it. `routing.md` gives the bound the part that finishes #532 and merges after the four splits, which merged as #565, #567, #568 and #569. No file under the two folders stands past 1,000 lines but the listed `index.html`, the case holds the limit, and the gate and `check` name each file past 800 that a change grew. Five files stand past 800 and under 1,000: `daemon.ts` at 834 and `role-session.test.ts` at 863, which the splits left there, and `chain-run.ts` at 955, `chain-judgments.test.ts` at 928 and `repositories.test.ts` at 925, which no split touched; "no file stands much past 800" is read as the issue's own guide, a file that "stands around 800" and no hard cut, as `frame/design.md` *Scope* leaves such a file standing until a change grows it and a round judges it [, and the three no split touched stand as they are | , and the three no split touched go to #<the follow-up issue>]. `Daemon` wires the subjects and one table carries every kind (#569), and a diff of one method of the daemon carries that method's file as its context. The frame rule stands in the framer text and the frame stage's prompt, each with its case; the policy section stands in `frame/design.md` *Rule changes* and reaches `docs/architecture.md` at the release's settle. The broad gate's pass is the orchestrator's broad run, and the suite keeps every case of the cut under its name (`trail/phases/phase-4.md`).
```

```iadd
verdict: fixed f4c842f5
answer: The orchestrator replaced the row's `Judgment` cell at `frame/plan.md:118` with the round's text and kept its second ending: the three files no split touched, `chain-run.ts`, `chain-judgments.test.ts` and `repositories.test.ts`, go to #572, filed 2026-12-01 in this milestone, which asks each to stand around 500 lines and under 800 and the chain's `pty` files past the layer's budget to come under it. The row's `Grounds` cell adds this round's finding and #572. `pr.md:1` keeps `Closes #532`. The fix touches the work item's records alone, so no test file reads it and no run is owed.
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: a failed read of the tree no longer changes the gate's exit code.
- Read: `treeCounts` at `scripts/file-sizes-notice.mjs:49-74` now throws a `NoticeFailure` for a folder's read other than `ENOENT` and for any file's read, and names the folder or the path. `notice()` at `scripts/gate.mjs:213` catches that class, says so in one line and goes on. `grewNotice` reaches the tree only through `treeCounts` and git only through `git()`, and both throw `NoticeFailure` alone, so no other error of git or of the file system leaves the notice uncaught.
- The class the close owed. The fix replaces no mechanism. It turns two throws into one class, and the third input, a folder that does not stand, is skipped as before. This round judges the defect no race: the window between `readdirSync` and `readFileSync` was one cause of it, but the fix decides nothing across that window. An `ENOENT` of the file's read goes through the same catch as `EACCES`, so no case of its own is owed. The close reports the two guards' mutants red and none surviving (read, as a claim). Reading the old code agrees: before the fix, the new cases met Node's uncaught stack and not the one line they match.
- Executed: `node scripts/test-in-electron.mjs test/file-sizes.test.ts test/file-sizes-notice.test.ts test/repository-gate.test.ts` in `apps/desktop` at `ac4d338d`: 3 files, 36 cases, exit 0. The gate's case (`apps/desktop/test/repository-gate.test.ts:326`) pins the leg's line, the notice's line naming `locked.ts`, the suite's line, exit 3 and one call of the stand-in `pnpm`. The command's case (`apps/desktop/test/file-sizes-notice.test.ts:168`) pins one line and exit 1 for a file with no argument and with `--grew`, and for a folder. Both cases assume a runner that is not root, and they say so.
- The statements of the fact. The four comments and `changelog.md:7` now name the read of the tree. `changelog.md:8`, the `to` of `frame/design.md` *Rule changes* and the gate's opening comment say "the notice fails", which now holds. The close names `frame/design.md` S12, S13 and H2 for the orchestrator, since they name a failed call of git alone. Each of them still holds: S12 and S13 say what a failed call of git does and do not say that only git fails, and H2's exit 0 is for a run that names files. So they are no finding.
- `c428065e` changes `scripts/file-sizes-notice.mjs`, which the finding's `location:` names, and HEAD descends from it.

```iadd
confirms: round-1#2
```
What holds: `routing.md` and `pr.md` now agree. `routing.md:30-31` gives the bound the part that finishes #532 and gives `Part of #532` to the other parts alone, and `pr.md:1` reads `Closes #532` (read). The `fixed` commit `9a72f7e9` changes `pr.md`, a place the finding's `location:` names, and HEAD descends from it. The row that commit adds is finding 1 above.

What matched: the fix range leaves nothing in the tree. Executed: `git status --short` printed only this record. At `ac4d338d`, `node scripts/file-sizes-notice.mjs --grew origin/release/v0.3.1` names no file the work grew past the guide, exit 0. The fix range grew no file past it either: its two test files stand at 191 and 380 lines.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate, the whole suite and the typecheck at the head the inspection reads, S13 on the real path, and S14 on GitHub's runner | `gaps.md` `## Not verified` | the orchestrator, after the rounds settle (contract rule 2) |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/file-sizes.test.ts test/file-sizes-notice.test.ts test/repository-gate.test.ts` in `apps/desktop` at `ac4d338d` | 3 files, 36 cases passed, exit 0 |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.3.1` at the worktree's top at `ac4d338d` | the one line that no file grew past the guide, exit 0 |
