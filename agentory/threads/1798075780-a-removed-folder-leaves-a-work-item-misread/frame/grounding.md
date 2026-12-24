# Grounding: a work item without its folder is read from its branch by every reader of its record

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Records are committed to the repository*, the paragraph that opens "A work item's records are the one source" | *Scope* items 1 and 3: the worktree's file comes first, the branch's head answers where the folder is gone, and no word is written without a worktree. |
| the same section, the paragraph that opens "A reversal the merged commit does not hold" | R4. The paragraph states today's limit, which this work ends. |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the paragraph that opens "A hand-over's batch is written when it is ready" | Q1 to Q5: the request waits for a work item that holds no batch, and not for a folder. |
| `docs/architecture.md` *Memory design* | R8: a pass asks git for nothing more where no head moved. |

## Facts

Each run below was made on 2026-12-24 at the commit `frame/design.md` names, in a clone in scratch, by probe files in `apps/desktop/test` run as `node scripts/test-in-electron.mjs test/<probe>`, each with exit 0. Git was real, and so was the daemon.

- **F1. Each of the four parts of #1922 was run.** Executed.
  - *The hold* stands, and it needs no restart. With both members' batches answered and both folders standing, nothing held. After one folder was removed, the hold read "The work item waits for its request's other work items to be framed", in the running daemon and after a restart. The record the daemon held of that member carried its batch at the same time.
  - *The reversal* stands after a restart: with the folder gone the lists named no late reversal, and with the folder back they named it.
  - *The facts of the head* stand after a restart: no route, roles, skeleton, inspection or mark, and every commit counted as the build's. The workflow was read. With the daemon running and the head unmoved, the facts stayed. The sheet was refused with "The worktree … is gone".
  - *The route* does not stand as the issue words it. The daemon answered `done`, stored the new route and showed it with nothing owed. It committed nothing while the folder was gone, and committed the change once the folder was back. `spawn git ENOENT` came from the question whether the worktree can take a commit, asked by itself in a folder that is gone. So a person reads those words only where the folder goes between the daemon's own look at the folder and that question; that last step is read, and not run.
- **F2. What produces it.** Each reader finds the work item's directory by itself, in the worktree, and gives "none" where the folder does not stand. #1902 gave the lists' record a reading from the branch, and that reading keeps no word of which directory it found.
- **F3. The readers need the directory's name and no file on disk.** Executed: with the worktree removed, the readers of the inspection, what came back, the marks, the sheet's records, the standing, the taken work and the build's commits were given the repository's folder and the directory's path under it. Each gave the bytes it gave with the folder standing, though the repository's checkout held no such directory.
- **F4. What git costs.** Executed, by noting git's calls, for one work item whose records held a round, a gate and an inspection.

  | When | Git processes |
  |---|---|
  | a pass with the head unmoved, folder standing or gone | 1 for the repository |
  | a pass at a new head, folder standing | 69 for the work item |
  | a read of the record from the branch | 3 for the work item |

  So a work item without a folder costs, at a new head and once after a start, what one with a folder costs, and 3 more. The start itself reads the 3 for each such work item, 16 work items at once and 5 seconds together (`apps/desktop/src/daemon/start-reads.ts`), and today the first pass reads the 3 once more. The 69 grows with the records, so it is a measure and no bound. What bounds the first pass after a start with many work items is the machine's cores and its limit of processes, for work items with a folder as for those without. This work sets no number.
- **F5. The class, searched whole.** Executed: `git grep -n "workItemDirectory(" -- apps/desktop/src`, with each use of a work item's worktree in `apps/desktop/src/daemon`; each caller was read. The readers that misread a folder gone by hand are those of `frame/design.md` *Scope* items 1 to 3. The issue names neither the look for a pull request, the refusal of a batch, nor the leave of a request at the daemon's start. The others need a worktree and refuse without one, or say that it is gone.
- **F6. The leave of a request at the start runs before any branch is read.** `apps/desktop/src/daemon/daemon-chain-start.ts` judges it as it is made, and `apps/desktop/src/daemon/daemon-archive.ts` reads the branches after that and before the daemon takes a client.
- **F7. A chain that rests on the hold is turned only by an answer to the batch or by the run of another member** (`apps/desktop/src/daemon/daemon-chain-start.ts`). So a hold that reads right starts nothing by itself, which is why Q2 is a result of its own.
- **F8. In the pass, the facts of the head and the record of a work item without a folder are read side by side** (`apps/desktop/src/daemon/daemon-reads.ts`). The facts need what the record's read finds, so the order between the two is part of the work.
- **F9. #1301 rewrites the read of one branch in the same file.** Read at `cd49e15b7`, a commit of its branch: a read is written in one step at its end, and only where no later read was taken.

## Alternatives dropped

| Alternative | Why it was dropped |
|---|---|
| Each reader falls back to the branch by itself | Each of them would decide which place wins, and would ask git for the directory again. |
| Keep the last facts of the head on disk, so a restart has them | It is a second home for what the branch holds, and it is wrong at a new commit. |
| Put a worktree of the branch in a scratch folder and read there | It writes into the repository's list of worktrees and costs a checkout for each work item. |
| Read every record at the branch's head, with the folder standing too | A word no commit holds would leave the lists, and the worktree's record has to win. |
| Leave the member without a folder out of its request | A question it still holds open would no longer hold the build of the others. |
| Keep the change of the route and commit it when the folder is back, with words that say so | #1922 asks for the refusal, and each other word of the person's is refused so since #1902. |
| Read the facts of the head again at each pass while the folder is gone | It costs a full read every three seconds for a head that did not move. |
| Put the place into `apps/desktop/src/daemon/daemon-record.ts` with no module of its own | That file answers for what was read of a record; which place is read is another judgment, with four readers outside it. |
