# Inspection: 1798364833-a-reversal-reads-applied-once-it-is

`<clone>` is a clone of the audited commit, and `<scratch>` the inspection's scratch folder. Each run of test files is `node scripts/test-in-electron.mjs <files>` in `apps/desktop`. `$P` names the ten source files that `trail/phases/phase-4.md` lists.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| round-1#1: the case of S14 reads the inspection cleared before the reversal, and passes at the commit | `trail/rounds/round-1.md` finding 1, its `answer:` | `test/reversal-merge.test.ts -t S14` in `<clone>`, and the gate's output at the audited commit | does not hold: the case failed in each of 6 runs while other runs shared the machine, and passed in each of 4 runs on a quiet one. The gate's first run failed in it too, and its second passed. Each time line 65 read `undefined` for `cleared`. The line reads right after `ready`, which carries no `inspection` until the daemon first read the branch (`apps/desktop/src/daemon/daemon-work-items.ts#workItemOf`) |
| round-1#1: the case fails where both guards are broken | `trail/rounds/round-1.md` `## Probes` | the case with line 65 as a wait for `cleared`, alone and then over both breaks the round names, in `<clone>` | holds once line 65 waits: 3 runs of 3 passed, and the run over both breaks failed |
| round-1#1, first judged clause: a case holds the changed behaviour | `trail/rounds/round-1.md` finding 1 | the runs of the first row | does not hold: the case passes only where the daemon is ahead of it |
| round-1#1, second judged clause: no format another program reads is altered | `trail/rounds/round-1.md` finding 1 | `git show --stat 5957306f6` | holds: it changes one test file |
| round-1#2: the texts the pull request's body copies say what this pull request leaves to the later one | `trail/rounds/round-1.md` finding 2 | `git show 6c50d98bf`, and `git grep -n "withApplied(next" -- apps/desktop/src` | holds: both rows of *Removes* and *Operational impact* say it, and the write they leave stands in `apps/desktop/src/daemon/build-stages.ts` |
| The cases of S13 and S15 were seen red | `trail/phases/phase-4.md`, its first `agentic red` | `agentic red --from 62c61d263 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/reversal-merge.test.ts -t \"S13\|S15\"'" $P` | holds: red, both cases. With the claim's own command, which runs S14's case too, there was no baseline, since that case failed at HEAD |
| The row on a decision that is not heavy in `test/watch-merge-waits.test.ts` was seen red | `trail/phases/phase-4.md`, its second `agentic red` | the claim's command | holds: red |
| The cases on values and on the store were seen red | `trail/phases/phase-4.md`, its third `agentic red` | the claim's command without `test/reversal-merge.test.ts`, which the row on S13 and S15 answers | holds: red |
| Breaks of `apps/desktop/src/daemon/chain/says.ts` | `trail/phases/phase-4.md` | the claim's `agentic mutate` | holds: 3 red of 3 |
| Breaks of `apps/desktop/src/daemon/pull-request-watch.ts` | `trail/phases/phase-4.md` | the claim's `agentic mutate` | holds: 5 red of 5 |
| Breaks of `apps/desktop/src/shared/merge-left.ts` | `trail/phases/phase-4.md` | the claim's `agentic mutate` | holds: 3 red of 3 |
| Breaks of `apps/desktop/src/daemon/chain/pull-request.ts`, `apps/desktop/src/daemon/github.ts` and `apps/desktop/src/daemon/merge-holds.ts` | `trail/phases/phase-4.md` | the claim's `agentic mutate` for each | holds: red for each |
| The words that count heavy decisions alone are gone | `frame/design.md` *Removes*, its third row | `git grep -nE 'your reversal of [^ ]+ heavy' -- . ':!agentory/threads'` | holds: no line |
| Where a second decision is reversed while the first reversal stands, the person is told again where that decision was made before the first one | `changelog.md:12` | a probe in `<clone>` on the world of `test/heavy-merge-cases.ts`: the head holds decision 2 reversed, the person is told, a window reverses decision 1, and its commit is inspected and cleared again | does not hold: in 5 runs of 5 the hold came back and no second notice went. The list sent at the press still holds the first hold, so `apps/desktop/src/shared/merge-left.ts#mergeLeftNotifications` takes the new decision for one already told |
| `apps/desktop/test/held-answers.test.ts` fails at the base | `frame/plan.md` *Judgments of the run* | the row's command, in a clone at the base and in `<clone>` | holds: the same 2 cases failed at both |
| `apps/desktop/test/held-dialogs.test.ts` fails at the base | `frame/plan.md` *Judgments of the run* | the same runs | holds: the same case failed at both |
| `apps/desktop/test/notice-process-app.test.ts` fails at the base | `frame/plan.md` *Judgments of the run* | the same runs | holds: the same case failed at both |
| The gate failed only in the three files named by hand | `trail/gate.md`, its `on-base-by-hand:` line | the gate's output at the audited commit | does not hold: its first run failed in `apps/desktop/test/reversal-merge.test.ts` too, and the gate's closing line counts that failure as the change's own |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| A reversal reads as applied only where the pass that got it says that it carried it out and names what holds it | `apps/desktop/src/daemon/build-stages.ts#recordFixPass` | not in this pull request, which leaves the write as it is and closes no issue. `CLAUDE.md` *Work items across sessions and machines* has a unit that grows cut, with its finished part merged first, and `changelog.md` says that this is a part |
| Where the pass did not, the decision says so with the pass's reason, and the person can answer | the diff | not in this pull request, as the row above |
| A case holds each of the two, red against today's code | the diff | not in this pull request, as the first row |
| The comment of 2026-12-26: a merge given to Owlery waits while a reversal of the person's stands that no pass has answered | `apps/desktop/src/daemon/pull-request-watch.ts#unreadBeforeMerge`, `apps/desktop/src/daemon/chain/says.ts#recordHoldOf`, `apps/desktop/src/daemon/chain/pull-request.ts#mergeOwed` | holds: a reversal counts whatever its decision weighs, both while no commit holds it and while the head does |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `gaps.md:16`, "they are told once more when the hold comes back" | They are not told again where the second reversal is made while the hold stands, as the probe above shows. By the code, they are where it is made while the inspection has lapsed |
| `routing.md:11`, the `Branch` row, whose cell holds words after the branch's name | `node scripts/gate.mjs --work-item --head <the audited commit> --branch fix/2048-a-reversal-reads-applied-once-it-is` answers `none`, so `check.yml` would take the pull request for one that no work item names, and the gate kept no line of its run |

```aicd
target: 2b4d0ba327467fc543d3608fcac585da36fc7482 against d588a30e96a7c38ffdf4c9cc92c73a087b4248b4
confirms: round-1#2
Verdict: withheld reason: (1) round-1#1 does not hold: `apps/desktop/test/reversal-merge.test.ts:65` reads the inspection right after `ready`, before the daemon has read the branch, so the case of S14 passes only where the daemon is ahead of it, failed 6 runs of 6 beside other runs, and failed in the gate's first run at the audited commit, outside the files `trail/gate.md` names; the line has to wait until the inspection reads `cleared`. (2) `changelog.md:12` says that a person who reverses an earlier decision while the first reversal stands is told again, and `apps/desktop/src/shared/merge-left.ts#mergeLeftNotifications` tells them nothing where the hold stands at that press.
```
