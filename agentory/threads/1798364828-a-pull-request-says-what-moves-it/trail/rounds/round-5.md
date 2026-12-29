# Review round 5: 1798364828-a-pull-request-says-what-moves-it

```aicd
target: dd6262e8598abef97b99cc5edbcb7edd09655ec0, fixes 51ae201a9..dd6262e85
```

## Findings

None.

## Confirmations

What matched: the merge lost no line of either side. The resolution differs from what git merges by itself in `apps/desktop/src/daemon/daemon-pull-request.ts`, in `pull-request-follow.ts` and `cut-stage-files.ts` beside it, in `apps/desktop/test/watch-marks.test.ts`, in both editions of `docs/architecture.md` and in two records. In the documents each side's words stand, and the resolution adds the push of the marks to the two sentences that list what waits.

What matched: the whole change of #2159 to `followHead` stands in `apps/desktop/src/daemon/pull-request-follow.ts:163` and `:173`: the wait after the last read of the branch's head and before the body's file is made, its sentence held as the person's, and a stored sentence that is kept only where it opens with `NOT_REWRITTEN`. The cases #2159 brought for it pass, and they fail with either line taken out. Nothing in the source names `followHead` any more.

What matched: the wait of the send stands in the right place, `apps/desktop/src/daemon/daemon-pull-request.ts:692`.
- It comes after `mergeOwed` found nothing else that holds the marks, so a hold that was there before keeps its own words, and before `send`, so nothing was asked of the remote yet. The read of a stored pull request and the look both pass it.
- It stands outside the turn of the worktree. `beforeTaking` takes that turn itself where something is owed, and `send` takes it for the push. Inside it, the wait would have found the turn taken by its own caller.
- `inTheWay` judges the merge and what runs once more in the turn of the push, as the merge does after its own wait.
- `bringUp.onRead` before it is right as it stands. With no head given it counts nothing and starts nothing, and it only frees a turn of the base that is no longer due. The merge's path calls it before its wait too.

What matched: the view names one party. The hold says "Owlery does not push the steps marked taken to the pull request", with why and that the chain looks at the records when it is started again. "Merge" says that Owlery pushes the marks once nothing else it judges holds the merge, and points at the hold beside it. The hold is the person's, as the one before a merge is. Where the wait itself made a commit, the branch holds more than marks, and the push is the person's by the rule that stands.

What matched: a send that owes nothing goes as before. `beforeTaking` answers null after a read of the store and of the run folder, with no turn, no call of git and none of GitHub. All other cases of `apps/desktop/test/watch-marks.test.ts` pass unchanged.

What matched: the sentence added to `changelog.md` is true: it covers records that were not put back and a commit that still waits, and the hold says so.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` grew by the call of the wait alone, which belongs to the merge's judgment that stands there. The other files the check names were grown by the base's commits.

Cases that drive another program:
- `apps/desktop/test/watch-marks.test.ts` "is not sent, and its body not written": the reads stand on the hold's sentence, shown reached by the wait before them, and on one more read that was asked for and answered.
- none in `apps/desktop/test/unsent-marks.test.ts`: a stand-in that throws where it is asked.

## Nits

| What differs | Location |
|---|---|
| The comments that list what waits name the merge, the press and the rewrite, and not the push of the marks | `apps/desktop/src/daemon/cut-stage-files.ts`, the opening comment and the one of `beforeTaking`; `apps/desktop/src/daemon/daemon-pull-request.ts`, the comment of `mergeRead` |
| The opening comment places the watch's rewrite of the body in `daemon-pull-request.ts`. It stands in `pull-request-follow.ts` | `apps/desktop/test/pull-request-left.test.ts` |
| The title says "and its body not written", which no line of the case reads | `apps/desktop/test/watch-marks.test.ts`, the new case |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the test files that read the change pass at the target, with the lint over the whole tree | `gaps.md` `## Not verified`, row 1 | the orchestrator's broad gate |
| The code #2159 brought in, beyond what this work calls of it | the merge's second parent | its own review |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/watch-marks.test.ts test/unsent-marks.test.ts test/pull-request-left.test.ts` | Exit 0, 57 passed. |
| `agentic mutate src/daemon/daemon-pull-request.ts`, the wait before `send` passed over, over the new case | Red. |
| `agentic mutate src/daemon/pull-request-follow.ts`, the wait before the rewrite passed over, and the test of `NOT_REWRITTEN` taken out, over `test/pull-request-left.test.ts` | 2 red. |
| `npx tsc --noEmit` | Exit 0. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | No line. |
| `node scripts/file-sizes-notice.mjs --grew 51ae201a9` | Seven files past the guide, one of them grown by this work, by 3 lines. |
| `node scripts/documents-check.mjs` | Passed, each document with its twin. |
