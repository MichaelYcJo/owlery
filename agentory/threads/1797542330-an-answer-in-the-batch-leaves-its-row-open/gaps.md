# Closing memo: 1797542330-an-answer-in-the-batch-leaves-its-row-open

## Not verified

| Item | Who must answer |
|---|---|
| A row of an answer an earlier build committed stays `open`: only the read of the code (`frame/design.md` S10, G6) shows that an answer already at HEAD owes nothing, and no case runs a daemon of an earlier build | the proofer, who reads `apps/desktop/src/daemon/frame-answers.ts#owedFramerAnswers`, which takes an answer only where the record at HEAD lacks it; the design leaves such rows as they stand (*Scope*, Out) |

## Not done

The fix pass of round 1 left one instance of finding 3's class open. A stage's commit made by a pane's chain command runs in that command's own process (`apps/desktop/src/daemon/chain-command-stages.ts` calls `recordRound`, `recordFixPass`, `recordGate` and `recordVerdict` with no turn, so `stage-commit.ts#AT_ONCE`), and the daemon's turn of the worktree's commits does not order it. A person's answer of the batch that the daemon writes between that commit's write of the rows and its `git add` can still be committed there without its row. Path (a), which the orchestrator chose, orders the daemon's own commits alone, and closing this instance needs an order across two processes, which no unit of the frame names. The orchestrator answers whether it is filed as an issue.

Items 2 and 3 of `frame/design.md` *What the daemon could do beyond the issue* were not built (item 1, the log line, was): each owes a new state of the view or a new section of the settle, and the frame places them outside the scope.
