# Grounding: a chain that stopped reads as it is (#2026, #2074)

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md`, *Code runs the order, the orchestrator judges*, the rule that opens "A work item whose chain does not run has one way on for that chain, or none" | The daemon judges a press by the rule the window draws the button by, and merged work is offered none. *Scope* item 2 holds the two places left outside it to it |
| `docs/architecture.md`, *Records are committed to the repository*, the rule that opens "The daemon commits a person's word" | A word stands committed or is said not to be, and a commit that fails is tried again. S16 follows it |
| `docs/architecture.md`, *Overall layout*, the rule that opens "A chain's start takes the worktree's turn" | The one start outside the repository's order is known and written there, and its reason is not. *Scope* item 5 adds it |
| `docs/architecture.md`, *Measure before building*, the rule that opens "What happens while no window is connected" | The window and the daemon tell by one rule, so S9 is written once |
| `docs/testing.md`, *The layers* | The line's rows are cases of `logic`, the crossings cases of `daemon`, and one case of `app` holds what the window draws |

## Facts

- **F1, what produces #2074.** `apps/desktop/src/shared/line-state.ts` asks for a stopped chain before it asks for the pull request, and so it asks for the request's wait, the usage limit and a request not yet ready. Its rows for a lapsed inspection and for another work item's commit read the merge first. So the cause is one, for each row that comes from the chain or the request.
- **F2, what the store does at the merge.** Nothing takes a stop off the store when the merge is read, and every start of merged work is refused, so each chain that waited is stored `stopped` once its hold ends. `apps/desktop/src/daemon/merged-meanwhile.ts` stops a running chain whose pull request merged. `apps/desktop/src/shared/notices.ts` tells each of these stops as "Needs you".
- **F3, the buttons.** `apps/desktop/src/shared/new-inspection.ts` and `apps/desktop/src/shared/pull-request-retry.ts` refuse merged work, and the window and the daemon read both. `apps/desktop/src/renderer/view/usage-hold.ts` and `apps/desktop/src/renderer/view/wait.ts` read the chain alone, so "Start now", "Start without…" and "Stop" stand on merged work, where the start is refused. "Start without…" writes and commits into the merged branch's plan first. The list was made from the messages `apps/desktop/src/daemon/daemon-handlers.ts` takes: of those that start or stop a chain by themselves, the two of `new-inspection.ts` and `pull-request-retry.ts` read the merge and the other three do not.
- **F4, what produces the false stop.** Executed on 2026-12-27, a probe in a clone at the commit `frame/design.md` names, with a real daemon and real git: the start that brings the branch up to the base and the start after a changed route, called together on a chain at the end of its route. The store then held `stopped` with "The chain did not start again after the change of its route. The chain of work item 1 is already running." while the daemon held the chain's run. The refusal is stored with no question whether a chain runs.
- **F5, every pair of writers that can cross.** Listed from each write of a chain into the store that `git grep` prints of the store's two calls that take one. The start that brings a branch up to its base is the one start outside the repository's queue, so it can cross each start inside it. Those that store their refusal are:

  | A start in the queue | What it stores over the running chain |
  |---|---|
  | after the answers a parked chain waited for | `stopped`, "did not go on after the answers" |
  | after a changed route, or a step taken where the person chose the merge | `stopped`, as F4 shows |
  | after the daemon's end cut the chain | `stopped`, "did not start again after the daemon's end" |
  | at the request's turn | `stopped`; or, where the hold still stands, the rest it read before the start, which is older than the run |
  | after a creation | `stopped`, whatever refused it |
  | at the turn of the work it is built after | `stopped` |
  | at the turn of the usage limit | `stopped` |

  The other starts answer the person's press and store nothing, but for a press that goes back to a request's hold, which only a stopped chain takes. Of the writers that are no start, "Stop" of a wait takes the queue and the worktree's turn and reads whether a chain runs, and the stages, the gate, the pull request stage and the wait's line write from inside the run. So the pairs above are the whole list, and one act mends them all.
- **F6, what a wrong stop costs after a daemon's end.** The store reads a chain stored `running` as cut and has it go on at the next start. One stored `stopped` is left. So the false stop loses the run where the daemon ends.
- **F7, what produces the stop over a word.** Executed on 2026-12-27, in the same clone, with a decision turned over by the window's message: during the start's reads of git, the message was answered, and the chain stopped before any session with "the worktree holds a change no commit holds to a record the build does not write, at …/decisions.md"; the daemon committed the word after the stop. Sent after the build's session had begun and before its record was committed, the word failed the finished build with the same sentence, so the session's work has to be run again. A word's commit waits while the chain runs (`apps/desktop/src/daemon/word-commit.ts`), and every stage's commit but a build's takes `decisions.md` along as it stands. The build alone refuses it (`apps/desktop/src/daemon/build-stages.ts`), which `git grep -n 'uncommittedPaths(' -- apps/desktop/src` and a read of each caller showed.
- **F8, the order of a word and a start.** A word is written at once and its commit is queued behind the start in the worktree's turn. The start waits only for words that were being written before it. So no order of the start alone keeps a word out of the first stage.
- **F9, a word is known by its bytes.** `apps/desktop/src/daemon/decision-record-text.ts` reads the words a record owes from the head's text and the worktree's. The daemon commits such a change as the person's once no chain runs, whoever wrote it. #2037 changes that.
- **F10, the limits of a file's lines.** `scripts/file-sizes.mjs` sets the limit at 1000 and the guide at 800. Executed, `wc -l`, under `apps/desktop/src/`: `daemon/daemon-chain-run.ts` 952, `daemon/daemon-chain-start.ts` 870, `daemon/daemon-word.ts` 849, `daemon/decision-record-text.ts` 669, `daemon/build-stages.ts` 642, `shared/notices.ts` 369, `shared/line-state.ts` 203, `daemon/chain-restart.ts` 148, `shared/work-item-reads.ts` 61.
- **F11, the subjects of the word's commits** are among those a build reads as Owlery's own (`apps/desktop/src/daemon/chain/record-names.ts`), so a commit of S13 between two stages of a phase refuses no later one.
- **F12, the limits outside the repository** that the time of the run on the real path stands within: the account's usage limit and the speed of the agent's service, which nobody measured for this run.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| #2074: take the stop off the store when the merge is read | The view no longer says that the chain stopped, which the issue asks for, and work merged under an earlier build keeps its stop | It loses the fact and needs a write for each work item that merged before |
| #2074: put the merge before row 4 alone | Merged work whose chain waited still reads as working, and its request's wait still asks for the person | The cause is one for each of these rows (F1) |
| #2074: put the merge first of all rows | A question of its own, a waiting pane and a running chain vanish behind "Merged" | The issue has what was left for the person still count |
| #2074: hide the two places in the window alone | The daemon still takes the press, and commits into the merged branch | The window and the daemon decide by one reading |
| #2026: put the start that brings a branch up to its base into the repository's queue | It waits for minutes behind a clone or a setup command while it holds its base's turn, so each merge into that base waits too | It mends the crossing by a wait, and one act that asks whether a chain runs mends each pair |
| #2026: refuse only the sentence "is already running" | A start refused for another reason, or the request's turn that writes its older rest, still writes over the run | The state of the run decides, and not a sentence |
| #2026: the start waits for the words before it stores `running` | A word a moment later, between two stages or during the build stops the chain the same way | It answers the symptom at one moment (F8) |
| #2026: commit the person's word before every stage | A commit more for each word, and a cleared head moves for a word the next record would have carried. #1959 left the word to the next stage's commit on purpose | Only the build refuses a word |
| #2026: refuse a press, or hold it, while the chain starts | The person's word is refused for a reason of Owlery's own | The word is the person's to give at any time |
| #2026: let a build ignore every change of `decisions.md` | A session's own decision, or a question of an earlier stage that no commit holds, is committed as if it had been judged | H2 tells the word from it by the two texts |
| #2026: read whether a change is the word alone in a module of its own | Two readings of a record's words stand apart, and a new kind of word is added to one | It answers the same subject as the reading of the words a record owes, in `apps/desktop/src/daemon/decision-record-text.ts` |
| #2026: a module of its own for the act that stores a refusal | What a refusal is stored as and whether it is stored stand in two places | `frame/plan.md` *Alternatives considered*, row 5 |
