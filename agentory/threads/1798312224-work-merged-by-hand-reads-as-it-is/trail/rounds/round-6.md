# Review round 6: 1798312224-work-merged-by-hand-reads-as-it-is

```aicd
target: 2ab14bcfd13b9ea67cc399996d5f0f0b00b66270, fixes 3fdf8f075..2ab14bcfd13b9ea67cc399996d5f0f0b00b66270
```

A verifying round over round 5's three closes, all by `3037b6e25`. The range changes texts, one comment and records, and no line of code runs otherwise. So what round 5's probes R1, R3, R7, R10 and R12 ran stands unchanged at this target, and no probe was run again.

## Findings

None.

## Confirmations

```aicd
confirms: round-5#1
```
What holds: `changelog.md` ties the shown step to a branch that stands, and says apart what goes and what can stay once both are deleted, before and after the commit, and what `git reset --hard` takes. That is what R1 and R3 showed. Both editions of `docs/architecture.md` name the limit after the sentence it bounds, and agree with the row of `gaps.md` on a worktree and a branch that are both gone.

```aicd
confirms: round-5#2
```
What holds: the clause on an answer given before the step was written stands in none of the four places any more, by `git grep` in both languages. The causes left, a folder that is gone, a worktree that cannot take the answer and another machine, are the ones that leave the step, and the sentence that follows still fits them.

```aicd
confirms: round-5#3
```
What holds: both editions bound the promise to work that has merged and say what the chain's next start commits before that, as R7 and R12 showed. The comment of `KeptCommit.blocks` says the same and no longer contradicts itself.

What matched: the records changed beside the closes. `confirms: round-3#1` in `round-4.md` names the inspection that confirmed the close and the places round 5 read. The row of the title's prefix in `frame/plan.md` keeps its decision. `inspection.md`, `trail/gate.md` and `pr.md` of the first pull request are out, to be written anew.

Cases that drive another program: none

One subject: `apps/desktop/test/daemon-prerequisites.test.ts` holds how a build waits for the work it is built after and starts once that merged. `3fdf8f075` took it further past the guide, and round 5 ran the notice before that commit. The two files round 5 named stand as it judged them.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite and the lint over the merged tree | the branch's head | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `git grep -n` of "before the step was written", "단계가 적히기 전", "tells none of them again" and "told to the person no more" over `docs`, `apps` and the work item's directory | the first two stand in earlier rounds' records alone, and in the name of a case of another work; the last two stand bounded to merged work in `docs/architecture.md:541` and `stage-commit-kept.ts:65` |
