# Questions for the planner: the inbox tells each work item's state on one line (#56), and the view's commits show why (#426)

The issues left these judgments open, and the tree answered each. The grounds stand where each line points, and are not restated here.

- How many values a line takes, given *Done when* 1's "four states" and the re-triage's routes that never clear: six. `frame/plan.md` *Alternatives considered*, the rows "Six values" and "Exactly four values".
- Whether the daemon or the window composes the state: the daemon, through a rule both call. *Alternatives considered*, the first three rows and the last.
- Whether an inspection lapsed is a state of its own or a moment of waiting: its own, with the signal. *Alternatives considered*, the row "`lapsed` as a moment of `waiting`".
- Whether a heavy decision unread or a step left makes a cleared line wait: no. *Alternatives considered*, the row "A heavy decision unread".
- The order of the groups, the bell's count, and the keys that move between states. *Alternatives considered*, the rows "Order the groups", "The bell counts" and "Move between groups".
- Which state a line takes while its request is still being framed: `working`. `frame/plan.md` *Overlap with the release*, the row #53.
- Which state a merged or closed pull request gives: `finished`, before a cleared inspection. `frame/design.md` *Scope* item 1, arm 14.
- Where #426's marks are read from: the view's `BackRecords`. *Alternatives considered*, the rows on #426.

| # | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|
| Q1 | A look is the window's copy of the work items (`protocol.ts:714#Look`). Does the copy a window of this build sends with `looked` carry `WorkItem.state`, so the summary compares the look's state with today's, or does the summary recompute both sides? The tree cannot say which is cheaper until the look's writer and reader are changed together, and no probe can run the summary without building it. | the work | Carry it: the summary reads `state` on both sides and calls `lineStateOf` only for a look written before this work. Recompute: the look stays as it is, and the summary calls `lineStateOf` on the look's copies with the look's sessions | Carry it, with the fallback of *Scope* item 7 | open |
| Q2 | Which built-app files beyond the six phase 1 names assert a line's group, its heading or a state's words in the page. The tree names the six by a search for those words, which finds only the spellings it was given. | the work | Each file the phase finds joins its last built-app batch | The six files of phase 1's *Verified by* cell | open |
| Q3 | Whether, in the screenshot run's scene, the lapsed work item's round target, its inspected commit and the commit that lapsed it all stand among the 20 commits the view lists, so `lapsed-commits` shows the three marks on rows and not in the foot. Only the run's scene, built by `pnpm run screenshots`, holds those commits, and that run is phase 4's. | a measurement | They stand: the shot shows three marked rows. One does not: the shot shows the foot's sentence, and phase 4 commits fewer commits in that work item's worktree, or keeps the shot as the foot's | They stand, since the scene commits that work item's records and one commit after them | open |
| Q4 | #371's words for a line whose route took no inspector. #371 holds no branch and no frame at the read, so its words are not written anywhere the tree holds. | the work | #371 merges first: this work's `finished`, `reviewed` line reads its constant as it stands. This work merges first: #371 changes `REVIEWED_LINE` in one place | `REVIEWED_LINE` as it stands at `2bd45770` | open |
