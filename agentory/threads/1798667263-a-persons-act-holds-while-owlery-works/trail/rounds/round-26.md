# Review round 26: 1798667263-a-persons-act-holds-while-owlery-works

```aicd
target: 119b9c0bc15b4c84498a2e0ed9eafebb8e87bc89, fixes df01e52adb826714019cc7bd5fced4ecd4522e95..119b9c0bc15b4c84498a2e0ed9eafebb8e87bc89
```

This round reads the repair of the withheld inspection, and asks of each sentence of the phase that says an act is refused or held in which state it is untrue. The repair changes the records and both editions of `docs/architecture.md`, and no code. Nothing is open.

The reading began on a trial diff the orchestrator made before the commit. One sentence and three wordings said more than the code there. 119b9c0bc holds their repair, and *Confirmations* names them.

## Findings

None.

## Confirmations

What matched: the repair of what the inspection withheld for. `docs/architecture.md:717`, its Korean twin and `changelog.md` say that a merge GitHub holds after Owlery's call ended, or whose end Owlery could not read, refuses no act, and that GitHub can still merge. The note of the merge ends with the watch's read, or with the press, whatever `merge-end.ts#mergeBecame` found. So the sentence covers a merge queue, an end no read gives, and a press of "Merge" that is stored as merged while a queue still holds it.

What matched: what this round found on the trial diff, read at the target.

- An opening had the same gap, and no sentence named it. Where `gh pr create` passed its time limit, the chain said that the call was stopped, and a removal, a delete and an archive pressed then were each answered as done, with neither a pull request nor the pushed branch named (*Probes*). GitHub can have taken the request before the call was stopped. The run does not show whether it did. `changelog.md` says now that an act is refused while Owlery opens the pull request, and that one is not refused where GitHub gave that call no answer in time. Both editions of `docs/architecture.md:717` say the same of an opening whose call ended with no answer, and `gaps.md` names both states with issue #2261.
- "unless your act is refused or you take it back" stood beside the sentence that "Cancel" does not take an act back. It reads now "or you restore the work item".
- "your act is carried out" left out that the act can be refused on another ground. It reads now "your act is not refused for it".
- *Scope* 10 of `frame/design.md` refused an act "while one is under way", which a merge in a queue is. It names Owlery's call now, as S24 does.

What matched: the bullet on a person's own press of "Open pull request" that `changelog.md` no longer holds. The daemon answers that press as `docs/architecture.md` says, and after a delete the window mostly does not show it, so the note promises nothing of it.

What matched: each other sentence of the phase that says an act is refused or held, or keeps something from happening. The refusals of `work-item-writes.ts#writingSays`, the questions of `user-flow.md`, the comment of `removeRepository` in `apps/desktop/src/shared/protocol.ts` and the looks in `docs/architecture.md:690`, `:693` and `:714` speak of what Owlery itself does at that moment, and hold. Three are untrue in a narrow state in which nobody would act wrongly on them, and stay:

- The bold sentence of `docs/architecture.md:717` after an archive was restored. The rule itself gives the hold from the press to the answer.
- "The chain goes on if that is refused." where git also refuses the commit of a changed route. The chain then stops and says why.
- "your change is committed after it" in `changelog.md` where the pull request merges before that commit. The change is then dropped.

What matched: whether what worked before still works, and whether the tests protect the change. No line under `apps` differs from round 25's target.

Cases that drive another program: none

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|

## Probes

The run is `node scripts/test-in-electron.mjs` in `apps/desktop` of a clone at round 25's target, whose `apps` the target holds unchanged.

| Command | Result |
|---|---|
| `test_tmp_open.test.ts`, a scratch file: the stage's `gh pr create` held past a time limit of 4 seconds, and then a removal, a delete and an archive that keeps the folder | The chain stopped with `The pull request stage failed: gh pr create did not end within 4 seconds and was stopped.` The head stood on the remote. Each act was answered `done`, with no sentence |
| `git diff --stat df01e52ad 119b9c0bc -- apps` | Nothing |
