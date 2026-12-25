# Grounding: 1798136115-no-merge-while-the-chain-runs-again

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/aicd.md` *What holds for every workflow*, item 7 | Owlery merges only while no change of the route waits for its commit and no chain of the work item runs. M1 keeps this. The conditions of the watch's merge do not hold the press, so M6 stands as today |
| `docs/architecture.md` *Overall layout*, "A chain's start takes the worktree's turn before it reads whether it may start" | The turn that keeps a commit and a start out from between the last look and the merge |
| `docs/architecture.md` *Overall layout*, "Every git the daemon starts that can run a hook" | A hook can hold the worktree's turn for ten minutes, so the merge does not wait for it (*Scope* item 2) |
| `docs/architecture.md` *Overall layout*, the size of a file, and `scripts/file-sizes.mjs` | The new module and the new test file |
| `docs/testing.md`, the rule on the hosted suite | The suite runs on the hosted runner for a pull request into `main` alone, so no pull request of this work gives T3 |

## Facts

- **F1. What produced the issue's failure stood in the product, and #977 closed it.** `4d092f203`, in release 0.5.0, holds its records. Its phase 8 names the cause with a run: the watch merged at the head the inspection had cleared, while the person's change of the route was stored and its commit was owed. The chain rested at that moment. The failures of this case that #705 and #527 list are all from before that commit.
- **F2. The watch can still merge a head the person moved on from.** executed, on the fake adapter in a clone of the commit `frame/design.md` names, with a git that reads the head and gives its answer late. The last read of the head was taken before the change of the route. The change, to stop at the branch, was then stored and committed, and its own state was cleared, while the chain's start had not yet entered the running chains. The watch called `gh pr merge … --match-head-commit` at the old head. GitHub's own head check does not stop it, since GitHub still holds the old head. The span is the time git takes to answer, so it is narrow, and load widens it.
- **F3. The press of "Merge" has the same gap, and it is wider.** executed, the same way, with a held `gh`. The press reads the branch's head once, at its start, and never reads whether a change of the route waits. With the change's commit held in a hook, and again with the change committed and the chain about to start, the press merged at the old head. The span is the whole of the press's reads of GitHub.
- **F4. What produces both** is that the last look and the merge are no act of the worktree's turn, while each commit of Owlery's on the branch and each chain's start is one. A press that opens a pull request takes that turn already (`apps/desktop/src/daemon/daemon-open-pull-request.ts`), so the way exists.
- **F5. The case of the moved head has two races of its own, and the product has none there.** executed. The case lets the held git go before it makes its commit: with 1.5 s put between the two, the stage opened the pull request and the case failed. The case also counts reads of `routing.md`, and takes the second for the stage's: with one more such read before it, the hold catches another reader, the stage goes on, and the case failed with "Pull request #1 is open.". One of the runs with the commit first and nothing else changed ran out its 30 s wait under a load of 27, so putting the commit first alone is not enough. A hold on the stage's own read of the head, told by the stage standing at work in the store, passed four times in four with the extra read in place.
- **F6. The case of #393 scenario 32 races the pass that commits what is owed.** executed. It removes the hook and then makes the second change. With 8 s between the two, the pass committed the first change, and the case failed on the first change's rows. With the second change made before the hook goes, the case passed at once, and ran out its wait where the second change's own try failed first, since the next try waits a minute. With that order and short waits of the pass and its tries, it passed with the 8 s in place. The daemon commits the owed change as it should in each run.
- **F7. The other cases of the file that the issue's comments name.** The case of the short wait was corrected by `5ffeda861` (#1492). The two orders of commits in `apps/desktop/test/daemon-route-commit-panes.test.ts` (#527) are another file's; no later comment of #705 names them, and nobody ran them for this frame.
- **F8. How the worktree's turn is kept.** `apps/desktop/src/daemon/daemon.ts` holds one promise for each worktree, which each taker replaces with its own end, and nothing removes one that ended. So the tree has no read of whether a turn is free, and the build adds one.
- **F9. What holds two turns.** The daemon asks for a base's turn at the watch, the press and a release's close, and for none inside a worktree's turn. A start that brings a branch up to its base waits for the worktree's turn while it holds the base's. So base first, then worktree, is the one order that cannot lock.
- **F10. The hosted runner.** executed with `gh api`, 2026-12-25: a `unit` job of the release pull requests of 2026-12-24 took 17 to 20 minutes. The job's own limit is 30 minutes (`.github/workflows/check.yml`). GitHub runs five macOS jobs of this account at once (`CLAUDE.md` *Framing and research*, #1070).
- **F11. Lines.** `daemon-pull-request.ts` 995, `chain-pull-request.test.ts` 991, `daemon-merge-pull-request.ts` 305, `watch-merge.test.ts` 606. The limit is 1000 (`scripts/file-sizes.mjs`).

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| Correct the cases alone | Load widens F2's span, and a person who took the merge back finds the work merged | The product can merge what the person did not allow, shown by a run |
| Read the owed change and the chain once more, before the last read of the head as well as after | The change is stored, committed and cleared all while git answers, and both reads find nothing | It narrows the span and does not close it |
| Keep a mark on the work item from the change's commit until the chain's start | The start is refused, the mark goes, and the late answer still names the old head. A commit of another kind sets no mark | It closes the span for one kind of commit and leaves the press as it is |
| Wait for the worktree's turn, as the press that opens a pull request does | A hook holds a commit for ten minutes. The watch reads every repository's pull requests in one turn, so all of them wait, and so does each merge into that base | One repository's hook would hold every other one, which #1981 takes out elsewhere in this release |
| The last look stays in the two files that hold the merges | The press lacked the read of the head that the watch had since #977 | Two copies went apart once, and `daemon-pull-request.ts` is at its limit |
| Refuse the press while any change of the route waits for its commit | A hook that refuses every commit leaves the person no way to merge from the window | The press is the person's newer word |
| A longer wait, or a retry, in the two cases | The case fails again on a slower machine | It answers the symptom. What produces it is the case's own order |
| Count the hosted jobs of past release pull requests for T3 | They ran the cases before this work changed two of them | The issue asks that the corrected file pass |
| Leave T3 to the release pull requests to come | The issue stays open for ten releases, as it did after #977 | A run before the merge can make the ten jobs |
