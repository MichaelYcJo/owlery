# Closing memo: 1797542330-an-answer-in-the-batch-leaves-its-row-open

## Not verified

| Item | Who must answer |
|---|---|
| closed A row of an answer an earlier build committed stays `open`: only the read of the code (`frame/design.md` S10, G6) shows that an answer already at HEAD owes nothing, and no case runs a daemon of an earlier build | Answered by round 1's reading (`trail/rounds/round-1.md` *Not verified*): `frame-answers.ts#owedFramerAnswers` takes only an answer that the record at HEAD lacks, so an answer an earlier build committed owes no row, and probe P4 ran that path at the act level (read, executed by the round). |
| closed The screenshot run owed by `Check inputs` (`screenshots` selects `apps/desktop/src/shared/`, whose `protocol.ts` comments changed): the work item changes nothing the window draws and commits no shot. | The orchestrator's run of 2026-12-18 at `82ed19322` (the branch's merge of the release branch): `pnpm --filter @owlery/desktop run screenshots` exited 0, `Test Files 1 passed`, no shot changed in the tree, and `/tmp/owlery-screenshots` did not stand after it (executed). |

## Not done

The fix pass of round 2 left one path of `daemon-word.ts#WordSubject.tryWord` held by no case: a word's call that returns because a try is queued. The queued try can be the pass's or an earlier word's. A write meets it where that try waits in the worktree's turn: behind an act of the turn that takes no order of the commits that stage the record, such as a push of the Changes tab, or behind a stage's commit or the chain's merge of the base, which holds the turn while it waits for that order behind the write. The guard stands as the base wrote it, and the queued try reads the record when it runs. Round 3 read that no case is owed, since the change left what that path does as the base had it (its confirmation of `round-2#2`).

Items 2 and 3 of `frame/design.md` *What the daemon could do beyond the issue* were not built (item 1, the log line, was): each owes a new state of the view or a new section of the settle, and the frame places them outside the scope.
