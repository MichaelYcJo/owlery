# Grounding: a build that waits for archived work starts once that work merged

In the commands below, `<scratch>` is the framer's scratch directory. The branches of #1892 and #1894 were read on 2026-12-24 as the remote held them.

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the paragraph that opens "A work item's build waits until the pull request" | *Scope* items 1 and 4: a build starts once each named work item's stored pull request reads merged and the base holds the merge, and the chain's sentence names each one it waits for. |
| `docs/architecture.md` *Memory design* | M3: a feature costs nothing while nobody uses it. |
| `docs/architecture.md` *Overall layout* | *Scope* item 2: a new subject stands in a module of its own, and no file passes the limit of `scripts/file-sizes.mjs`. |

## Facts

- **F1. The defect of #1884 stands at the commit read, and it stands with #1892 and #1894 in the tree.** The watch follows a work item only while it is not archived, and the look for a pull request leaves archived ones out (`apps/desktop/src/daemon/pull-request-watch.ts`, `apps/desktop/src/daemon/pull-request-find.ts`). What produces the symptom is that rule, which is the change #1884 asks for. The case that opens "calls gh for no archived work item" of `apps/desktop/test/daemon-pull-request.test.ts` holds it. Read, and not run.
- **F2. The read #1892 adds does not mend it.** `apps/desktop/src/daemon/merged-meanwhile.ts` on that branch reads the stored pull request of a work item whose chain runs or whose pull request is about to be opened, and stores nothing where the work item is archived.
- **F3. The turn that reads the waits runs after a change that could begin or end one, but not after one made while the waiting chain's run reads the wait.** A chain that rests writes the store. A write that changes an archive, a chain's state or a pull request's state queues a turn while some chain rests on the wait, and so does the daemon's start. The turn reads the wait of each resting chain that is not archived (`apps/desktop/src/daemon/daemon-prerequisites.ts`). So a stored merge starts the build with no other wiring.
- **F4. The start's turn finds an archived work item whose folder and branch are gone.** The read of the archives' stores is queued as the archive's part is built, before the part that reads the waits is built and queues its first turn (`apps/desktop/src/daemon/daemon-archive.ts`, `apps/desktop/src/daemon/daemon.ts`). The case of `apps/desktop/test/daemon-prerequisites.test.ts` on a restart after such an archive (#1706, A10) holds the result.
- **F5. The watch's own read and its adoption do more than read.** Both rewrite the body for a cleared head the daemon did not send, merge where the route gave Owlery the merge, and owe the comments and the outputs of failed checks (`apps/desktop/src/daemon/daemon-pull-request.ts`). The store that the stage, the adoption and #1892's read share owes an output for each check the read lists failed, whatever the pull request's state (`apps/desktop/src/daemon/check-failures.ts`). So a waited-for work item needs a read and a store of its own (M5, M9).
- **F6. The look is what a second read in the watch's turn can stand beside.** The watch's timer waits for the earlier of its own next read and the look's, runs both in one turn, and the daemon's close waits for that turn (`apps/desktop/src/daemon/daemon-pull-request.ts`). `gh` runs in the repository's folder where the worktree's is gone.
- **F7. Two listed work items can hold one branch name.** An archive that removed a folder and a delete of its branch leave the name free, and a new work item of the same title takes it. `apps/desktop/test/daemon-prerequisites.test.ts` has a case on such a name (#1706). That is the ground of the exception in M4.
- **F8. Sizes.** Executed: `git merge-file -p` of the two branches' `apps/desktop/src/daemon/daemon-pull-request.ts` over their merge base, in `<scratch>`, exited 0, and `wc -l` gave 976 for the result. `wc -l` at the commit read gave `apps/desktop/src/daemon/daemon-prerequisites.ts` 353, `apps/desktop/src/daemon/pull-request-find.ts` 269, `apps/desktop/src/daemon/prerequisite-hold.ts` 171, `apps/desktop/test/daemon-pull-request.test.ts` 978, `apps/desktop/test/daemon-prerequisites.test.ts` 632. `apps/desktop/test/file-sizes.test.ts` refuses a file past 1,000.
- **F9. A daemon with no window ends while a build waits.** It counts a chain that rests on a usage limit as a reason to stay up, and none that rests on another wait (`apps/desktop/src/daemon/daemon-clients.ts`).
- **F10. The work sets no number.** It takes the rest wait that stands, `PR_REST_POLL_MS` of `apps/desktop/src/daemon/github.ts`.
- **F11. Which places hold the sentence M6 changes.** Executed: `git grep -n "archived without a merged"`. It printed `apps/desktop/src/daemon/prerequisite-hold.ts`, `apps/desktop/test/prerequisite-hold.test.ts` and `apps/desktop/test/daemon-prerequisites.test.ts`. The rows of the first test file store no open pull request on an archived work item and hold as they stand. The two lines of the second are those of *Scope* item 6.
- **F12. The work owes no screenshot.** It changes no path that the `screenshots` entry of `Check inputs` in `agentory/config.json` selects.
- **F13. The quoted texts of `## Rule changes` stand once each.** Executed over both editions of `docs/architecture.md` merged from the two branches as in F8, by a count of each `from`.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| Follow every archived work item whose pull request is open | Each one asks GitHub at every rest wait for as long as it stays archived. | #1884 asks that one nobody waits for costs no read. |
| Read the pull request once, when the wait is read | A merge that comes after that read is found by no later one, since nothing the wait reads has changed. | It repairs the moment and not the wait. |
| Tell the person to restore the work item | The person learns of it only by looking at a build that never starts. | A gap is not answered with a workaround (`CLAUDE.md` *Framing and research*). |
| Give the archived work item the watch's whole read | Owlery merges and edits the pull request of a work item the person put away. | F5. |
| Put the archived read into `apps/desktop/src/daemon/daemon-pull-request.ts` | The file passes its limit, or leaves the next change no room. | F8, and it is a judgment of its own. |
| Extend `apps/desktop/src/daemon/merged-meanwhile.ts` of #1892 | It is asked at a chain's turn and before a create, refuses an archived work item, and stores a merge alone through the shared store. This read runs on a timer, for archived work items alone, and also stores a closed one and one the look found. | The two share one call of `github.ts` and no judgment, so one module would hold two subjects. |
| Read only a pull request stored open, and leave the look as it is | A work item archived after its branch was pushed and before Owlery stored its pull request keeps the build waiting after the merge. | #1884's first *Done when* item holds for it too. |
| Name the archived work item in the sentence as today | The chain says that the work was put away without a merge, while Owlery reads that pull request and the person has only to merge it. | The sentence is where the person learns what the build waits for. |
| Have the build pass where the base holds #7's work by git alone | A squash merge leaves no commit of the branch in the base, so git shows nothing. | The merge commit is read from the pull request. |
