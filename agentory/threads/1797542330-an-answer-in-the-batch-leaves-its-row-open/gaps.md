# Closing memo: 1797542330-an-answer-in-the-batch-leaves-its-row-open

## Not verified

| Item | Who must answer |
|---|---|
| A row of an answer an earlier build committed stays `open`: only the read of the code (`frame/design.md` S10, G6) shows that an answer already at HEAD owes nothing, and no case runs a daemon of an earlier build | the proofer, who reads `apps/desktop/src/daemon/frame-answers.ts#owedFramerAnswers`, which takes an answer only where the record at HEAD lacks it; the design leaves such rows as they stand (*Scope*, Out) |

## Not done

The fix pass of round 2 left one path of `daemon-word.ts#WordSubject.tryWord` held by no case: a word's call that returns because a try of the pass is queued, which under the order of the commits that stage the record a write meets only where that try waits behind an act of the worktree's turn that takes no such order, such as a push of the Changes tab. The guard stands as the base wrote it, and the pass's own check reads the same two sets before it queues a try. The next round reads whether a case is owed.

Items 2 and 3 of `frame/design.md` *What the daemon could do beyond the issue* were not built (item 1, the log line, was): each owes a new state of the view or a new section of the settle, and the frame places them outside the scope.
