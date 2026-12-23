# Grounding: a merge with a later edit is taken back

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the rule that opens "Where git cannot merge the base into the branch of a work item" | Which starts take a handed merge back, and that a person's press does not (*Scope*, Out 1 and 2). Its sentences on a refusal are the ones `## Rule changes` changes |
| `docs/architecture.md` *State lives in three places*, the rule that opens "An archive that removes a work item's folder keeps" | The copy's home (H1): plain files in the run folder. It says why neither a stash nor a ref in the person's repository serves |
| `docs/product.md` *What we deliberately don't do*, "Owlery deletes nothing of a person's work without that person's word" | A copy before every take-back, and copies that no time limit removes (*Scope* item 2, A11) |
| `docs/architecture.md` *Overall layout* | A module for each new subject, and the bound on a file's lines (F9) |

## Facts

- **F1. The defect stands at `e5d831c61`.** executed: in a scratch repository with a merge stopped in conflict, a path staged and edited again makes `git merge --abort` exit 128 with "Entry 'c.txt' not uptodate. Cannot merge." and "Could not reset index file to revision 'HEAD'.", and the merge stays under way. `apps/desktop/src/daemon/take-base.ts` then refuses the start with git's first line.
- **F2. What #1738 built.** It tells a refusal over the worktree from a lock and stops the chain on the first, and it takes a merge back only at a start after a rest or after the daemon's end. It repairs no refusal: `apps/desktop/test/daemon-merge-pass-left.test.ts` holds that the chain stops and the merge stands.
- **F3. What produces the refusal.** The take-back itself: `git merge --abort` is a `git reset --merge`, which refuses where a path's index entry differs from the commit and its file differs from the index. Git stages each file it merges by itself, so one edit of such a file, with nothing staged by the pass, is enough. The producer stands in this repository, in the daemon's choice of that command alone, and it is what the issue asks to change. The edits are the crafter's ordinary work, and a session can end at any point of it.
- **F4. Git refuses in more states than the issue names.** executed, one state at a time: each state of `frame/design.md` A2 makes the abort exit 128, with "not uptodate", "Untracked working tree file ... would be overwritten by merge" or "Updating ... would lose untracked files in it". Git names one path however many stand so.
- **F5. Where git does not refuse, it drops text without a word.** executed: the abort exits 0 and the text is gone from the worktree for a resolution not staged, a staged resolution, a new file staged, a file staged and then deleted, and a change from before the merge that the pass then staged. An untracked file and an unstaged edit of a file the merge did not change stay.
- **F6. Staging what stands and aborting again takes the merge back in every state of F4.** executed: after `git add` of the paths where the index differs from the commit, with what stands at, under or above each, and with ignored files forced in, the second abort exits 0 and the worktree holds the head before the merge. A `git add` of the one path git names, as the sentence of today advises, reaches the same end and leaves no copy.
- **F7. The written text can be told from git's own.** executed over 26 states: git keeps the tree of what its merge wrote, the conflict marks among it, as `AUTO_MERGE`, for a merge in conflict and for one a hook refused. The files that differ from it at those paths, with the staged texts that differ from the file, the commit and it, held every text that the take-back dropped, and none in the untouched state. Phase 1 found one state beyond the 26, executed: a `git stash apply` during the pass writes `AUTO_MERGE` anew, so it is trusted only where it is not newer than `MERGE_HEAD`.
- **F8. A hook can leave a merge git will not take back, and nothing says so today.** executed: a `pre-merge-commit` hook that edits a merged file and exits 1 leaves the merge under way, and the abort exits 128. `apps/desktop/src/daemon/take-base.ts` reads no result of its abort, and its sentence for a conflict says that the merge was taken back whatever the abort gave.
- **F9. Lines.** `scripts/file-sizes.mjs` names a file past 800 lines and refuses one past 1,000. `apps/desktop/src/daemon/daemon-chain-run.ts` holds 986 and `apps/desktop/src/daemon/daemon-chain-start.ts` 719.
- **F10. The chain's own sentence does not last through a rest.** `apps/desktop/src/daemon/daemon-usage-hold.ts` writes it again when the hold changes. A stage's failure stays with the stage, the approval line draws it, also for a stage a limit ended, and the next merge pass's prompt quotes it. No record in the repository takes it.
- **F11. Two readers compare the failure of a cut stage with a fixed text**: `apps/desktop/src/daemon/chain-restart.ts` and `apps/desktop/src/daemon/chain-start-refusal.ts`. So a clause after that text needs both changed (H2). A daemon of an earlier build that reads a store with such a clause refuses a start over a draft it would have taken, and loses nothing.
- **F12. A role session's commands read no file of the run folder** but its scratch folder: `apps/desktop/src/daemon/daemon-role-sessions.ts`. So the copy is the person's, and H2 says so.
- **F13. Where the daemon takes a merge back.** executed: `git grep -n -e '"--abort"' -- apps/desktop/src` prints the calls in the files of *Scope* item 1 and in no other. `apps/desktop/src/daemon/take-base.ts` holds two, and its `takeBackHanded` serves both the start after a rest and the start of a cut chain.
- **F14. A git that cannot write a folder fails with the same last line as a refusal.** executed: with a merged file's folder read-only, the abort exits 128 with "unable to unlink old" and "Could not reset index file". So the words tell no refusal from another failure, and the repair is tried after any failure (A6).

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| Keep `git merge --abort` alone and name every refused file in the sentence | A person cleans the worktree by hand after each such pass, and a chain that a limit ended stays stopped | The issue allows it, but the daemon can do the whole repair (F6), and the abort would still drop the text of F5 unsaid |
| Run `git add` on the refused files, abort again, and copy nothing | The pass's later edit is gone, and no sentence says so | It loses what the pass wrote |
| `git reset --hard` | An unstaged change of a file the merge never touched, which may be the person's, goes too | It drops more than the merge |
| `git stash` | Git refuses a stash while a path is unmerged, one stash list serves every worktree, and a filter can change the bytes | The archive's rule refuses it on the same grounds |
| A commit on a ref of the repository | State is written into the person's repository, and reading it takes a git command | The archive's rule refuses it |
| A commit of the half-made merge on the branch | The head moves, so the cleared inspection no longer stands at it, and a round would read half a resolution | The branch would hold a merge nobody made |
| Leave each file the merge did not change unstaged in the worktree, in place of copying it | The next start is refused over the change, or the next pass meets it with no word of whose it is | One rule for every path is simpler, and nothing is lost |
| Copy only where git refuses | A staged resolution goes without a word, as today (F5) | The same act loses it |
| Put the take-back into `apps/desktop/src/daemon/take-base.ts` | `apps/desktop/src/daemon/merge-pass-stages.ts` would take its take-back from the module of the base's fetch and merge, which would also hold the copies | A new subject lives in a module of its own |
| A field of its own on the stage for the copy | The window needs a change to draw it, and an earlier window shows nothing | The failure is drawn today (F10) |
| Take the merge back at a person's press too, now that a copy is kept | A resolution the person made and staged goes out of the worktree at their own press | #1738 decided it, and a copy does not make it welcome |
| Tell the crafter not to edit a file after staging it | A session cut between two edits leaves the same state, and git stages files itself (F3) | It changes no outcome of a cut session |
