# Grounding: a judgment whose commit is cut or refused stands, with what a person wrote on it

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the paragraph that says where the chain reads a work item stands | A cut chain goes on from its records, and the daemon keeps no position of its own. So what tells Owlery's write from a person's is read from the files, and not kept in the store (*Scope* items 1 and 2) |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the paragraph on a settlement, a weighing or a ruling left uncommitted | The next run already goes on from such blocks. *Scope* item 5 gives a refused commit the same end |
| `docs/architecture.md` *Records are committed to the repository*, the paragraph on the person's word | A word's commit carries the whole record, and the routing where an answer needs it. So a left judgment can reach the head by that commit (S6) |
| `docs/aicd.md` *A work item's route* | The person steps in by an edit of the routing's rows, so an uncommitted edit is a person's word on its way (*Scope* item 2) |
| `docs/architecture.md` *Overall layout* | A new subject takes a module of its own, and the count of lines a file may hold is that of `scripts/file-sizes.mjs` |

There is no index of the policy documents at `docs/README.md`, so the documents were found by the names `CLAUDE.md` gives.

## Facts

The probes F1 to F4: executed on 2026-12-24 at the commit `frame/design.md` names, in a clone in the framer's scratch directory, with a real git, a real `commit-msg` hook, and a second daemon on the first one's run folder. The sessions were the suite's stand-in. Each ran as `node scripts/test-in-electron.mjs test/<probe file>` in `apps/desktop`.

- **F1, the defect of #1941 stands.** executed. A judgment of direct on a built branch was cut in its commit. The next start ran one more session of the orchestrator, and the chain then stopped with "holds a change no commit holds, so the orchestrator's judgment is not written over it". The head had not moved, and both files stayed uncommitted.
- **F2, a refused commit gives the same defect without a cut.** executed. A hook refused the commit, the daemon lived on, and the next start ended as in F1.
- **F3, the defect of #1942 stands.** executed. A weighing's commit waited for the worktree's turn. The person's mark on its step was answered `done`, and the record read the step as `taken`. A hook then refused the commit, and the record held no decision and no step.
- **F4, a judgment left beside its questions.** executed. A work item made from an issue with no framer was cut after its judgment and its question were written. The next daemon stored the chain `stopped`, because the start is refused while the batch is open. The person's answer was committed with the judgment, the worktree was then clean, and the chain stayed `stopped`. The same work item with a framer resumed and ended as in F1.
- **F5, what produces the symptom of #1941.** read. The writer of the judgment writes the routing and then the record, and commits afterwards. At the next start it compares the worktree's routing with the head's and takes any difference for a person's edit, so its own write stops it (`apps/desktop/src/daemon/stages-before-build.ts`). The producer stands in the repository, and it is what the issue asks to change.
- **F6, what produces the symptom of #1942.** read. The act that records a judgment takes its blocks out whole where the commit fails (`apps/desktop/src/daemon/record-judgment.ts`). A person's word waits only for a commit that is under way and not for one that waits its turn, so it can be written on a block in between. The producer stands in the repository, and it is what the issue asks to change.
- **F7, the text can be made again from the file.** read. Everything the writer puts into the routing stands in the routing: the rows give the route, and the block gives the day, the commit read, the grounds and the model lines (`apps/desktop/src/daemon/chain/routing.ts`, `apps/desktop/src/daemon/routing-declaration.ts`). Only the orchestrator's words for how to look at the change stand nowhere but in the step.
- **F8, blocks left by a refused commit are found.** read. The settlement, the weighing and the ruling on an inspector's question are looked for before they are asked (`apps/desktop/src/daemon/judgment-left.ts`, `apps/desktop/src/daemon/chain/inspector-ruling.ts`). Owlery's decision that the rounds do not converge is read from the worktree's record as the orchestrator's `no` is. The convergence, the fold and the other rulings already stay after a failed commit.
- **F9, why the chain of F4 stays stopped.** read. The answers start a chain only where it is `parked` or rests on its request's hold (`apps/desktop/src/daemon/request-hold.ts`). A chain stored `stopped` also leaves its request (`apps/desktop/src/daemon/daemon-chain-start.ts`).
- **F10, a decision whose step was not written is taken out with no window for a word.** read. The two writes and the take-back run in one turn of the daemon's thread, so no word comes between them.
- **F11, the files near their bound.** executed, `wc -l`. `apps/desktop/src/daemon/daemon-chain-run.ts` holds 956 lines, `apps/desktop/src/daemon/daemon-chain-start.ts` 824 and `apps/desktop/test/chain-command-stages.test.ts` 996, where `scripts/file-sizes.mjs` refuses more than 1000.
- **F12, an edit made while the orchestrator judges.** read. The writer of the judgment refuses the answer where the worktree's head moved since the records were read, and where the routing differs from the head's. So an edit the person commits during the session is refused, as an uncommitted one is. Only an edit taken back during the session lets the answer be written.
- **F13, what a pane pays.** read. `owed` writes the prompt of the judgment from the head's records and does not look at the worktree's routing. So a pane whose `route` was refused is handed a new prompt, and so is one over a person's edit (`apps/desktop/src/daemon/chain-command-stages.ts`).

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| The symptom alone: the stop says that the left file may be Owlery's, and how to put it right | A person still has to act, and a session is still paid for | #1941 asks for no hand of a person |
| Every routing whose block names `orchestrator` is Owlery's | A row the person edited beside the block is committed as Owlery's, though the block says another route | The person's change would be taken without being read |
| The head's routing is put back at the next start, and the judgment is asked again | A person's edit goes, or a session is paid twice | It overwrites what #1941 protects |
| The routing is put back where the commit fails | A daemon that ended runs no such act | It leaves #1941 as it is |
| The daemon keeps a digest of what it wrote in its store | The store and the tree part where a pane or another machine takes the branch over | The policy has a cut chain go on from its records alone |
| The commit is built outside the worktree with git's own object commands | The repository's hooks do not run for it | A repository relies on its hooks for every commit of a record |
| The left judgment is replaced where the answer in hand names another route | A person's edit that happens to read as Owlery's is overwritten | Committing what stands loses nobody's text |
| A failed commit takes back only the blocks no person wrote on | A decision goes while its marked step stays, and two rules hold for one failure | Leaving every block is one rule, and the next run already reads it |
| A word is refused while a judgment's commit waits its turn | The person is told to come back because of a hook they cannot see | #1942 allows it, but keeping the word costs less and asks nothing |
| The start goes through with open questions, commits the left judgment and then parks | A press of the start with open questions would run a chain that can only park | The answer's commit carries the judgment already (F4), so resting `parked` is enough |
| The reading stands in `apps/desktop/src/daemon/judgment-left.ts` | That module finds blocks of the record by their round, and would answer for two files with two rules | A new subject takes its own module |
