# Review round 6: 1798349684-a-frame-not-built-reads-as-it-is

```aicd
target: 00023095833c22595f374d8b942e290be593499c, fixes 139f387f1..000230958
```

The range holds no merge of the base. It changes two comments and round 5's record, and no line that runs, so the round ran no case.

## Findings

None.

## Confirmations

```aicd
confirms: round-5#1
```
What holds: `apps/desktop/src/renderer/view/approval-line.ts:62` speaks of a place that has started, which `buildReached` settles before it reads `buildOwed`, so a committed plan with nothing built stays out of the sentence. The recorded round that ends the state too is in `WorkItem.buildOwed`, which the sentence cites. The sentences before it, on when the place has started, and after it, on "Not read", agree with it and with the code. `apps/desktop/src/renderer/view/stages.ts:16` names the crafter's place by its words, so a place whose pull request merged with a phase left, which takes the finished mark, is out of it, as in the design's row.

The close lists no path into or out of `buildReached`. The fix changed no code there. The round read each return of the function against the cases of the crafter's place in `apps/desktop/test/view-approval-line.test.ts`, and each has its case.

What matched: each text the branch adds or changes on when the crafter's place reads unfinished, read by its meaning against six states: a plan with nothing built, a build with a phase left, a build with no commit to count and a phase left, a round recorded, a pull request merged, and a stage of the crafter's that runs, failed or waits. No text says otherwise than the code in any of them:

- the comments of `apps/desktop/src/renderer/view/approval-line.ts`, those of `NOT_READ`, `buildReached`, `byRecords`, `approvalPlaces` and `placeStarted`, with the comments of `stages.ts` and `inspection.ts` beside it;
- the comments of `WorkItem.built` and `WorkItem.buildOwed` in `apps/desktop/src/shared/protocol-work-item.ts`, of `frameAt` in `apps/desktop/src/daemon/chain/standing.ts` and of `frameOf` in `apps/desktop/src/daemon/daemon-reads.ts`. They say when a build is owed, and none says that the place has started for it;
- the row "The approval line" of `docs/design.md`, with its sentence on the marks, and the item on the approval line of `docs/product.md`, which leaves the words to that row;
- the titles and comments of the cases of S10. Each title says what its case holds, and the one of the words names the branch with no build;
- `changelog.md`, `gaps.md`, and of the frame *Scope* item 3, S10, *Cases left out*, the second row of `## Rule changes`, C5 and phase 1's row. Those that name no build say only that the place does not read finished, which holds of "Not started" too.

The Korean editions are as round 5 read them: the range changes neither.

The diff touches no seam and owes no break.

The chains, as `CLAUDE.md` *Review* counts them: the round has no open finding, so none stands in a chain.

Cases that drive another program: none

## Nits

None.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite over both phases and the fixes | `agentory/threads/1798349684-a-frame-not-built-reads-as-it-is/gaps.md` `## Not verified` | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `git diff 139f387f1..000230958 -- apps docs` | two files, one comment in each |
