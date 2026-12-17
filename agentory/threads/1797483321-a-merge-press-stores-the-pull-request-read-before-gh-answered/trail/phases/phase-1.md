# Phase 1: 1797483321-a-merge-press-stores-the-pull-request-read-before-gh-answered

## What this phase found

The frame held against the tree at `dbbac4872`: the press stored the copy it took at its start, `repositories.ts#RepositoryStore.setWorkItem` replaced the field whole, and G3's list of writers matched. No `chosen` row or handover was kept as anything but stated.

**The store of the press** is `daemon-merge-pull-request.ts#MergePullRequestSubject.store`, which takes the work item's pull request at the write, gives null where the daemon closed or the store holds no pull request at the address the press read, and otherwise stores what a function of that pull request gives. Both writes keep `held` and `mergeState` out of what stands (they stand only where the read gives them again), set `readAt` at the daemon's clock and `failure` as null where the read answered, and set nothing but `state` and the removal of `held` where the read after the merge failed. Judged against `frame/design.md` *Scope* items 1 to 3.

**A departure that is no statement to fold:** the first write returns the pull request as stored, and the press judges the offer, the state and the head by that object and not by the object of its read. G7 says the offer reads only fields the press's read sets, so no answer changes. The record of a hotfix merge takes `number` and `url` from the first write's pull request, since the second write may store nothing where the work item's pull request changed after GitHub merged.

**Gaps of the frame filled.** Where the daemon closes between the read's answer and the first write, the press refuses with "The daemon closed before Owlery stored what it read." (*Scope* item 3 names no sentence for it). Where the store holds another pull request at the first write, the sentence is "Work item N holds no pull request at <address> now, so Owlery does not merge it. Press Merge again.", which the case of S6 pins. The proofer of the round reads both.

**Choices from the `left to the build` rows.** For S2 the case has the read of a failed check's output store while `gh pr merge` is held, and for S1 the same read stores while the press's `gh pr view` is held. `pushed` is held by no case: no writer of G2 stores it without a head the person pushed, which a case of this file would have to build from a pushed branch, and *Scope* items 1 and 2 keep every field the press does not set whichever field a case uses. No further place outside the policy root stated what the press stores beyond G9's: the search `git grep -n -e "a press" -e "the press" -- apps/desktop/src` was read line by line, and the three comments of `daemon-pull-request.ts` G9 names changed, the file staying at 806 lines.

**No case for a store that holds no pull request.** The case of S6 reaches the store holding another address, by the watch's read of an answer that names another pull request. A store that holds none at the first write (`current == null`) has no case: it needs a work item deleted from disk while the press waits, and no writer of G2 clears a pull request. The arm is read and not run; mutant 3 below takes out the address comparison beside it, and S6 goes red.

**Cases.** S1, S2, S6 and S8 are new and S4's case gained the assertion against the first write's pull request and a moving clock. They are shown red against the code before the change, with the fix's path put back as `dbbac4872` holds it:

```
agentic red --from dbbac4872 --timeout 600 --tests "node apps/desktop/scripts/test-in-electron.mjs test/daemon-merge-pull-request.test.ts -t of.#1342" apps/desktop/src/daemon/daemon-merge-pull-request.ts
agentic red: red (exit 1 with the paths as dbbac4872 holds them, exit 0 at HEAD 96f1ffc35; 0 of 1 paths did not stand at dbbac4872, and 0 files of HEAD's were taken out; 15.7s)
```

The four failed on the lines that name their guard: S1 `expected 'unread' to be 'kept'`, S2 the stored pull request lacking `failedChecks[0].output` `kept`, S6 a `pullRequestMerged` where an `error` was asked, and S8 `mergeState: expected ... to not have property "mergeState"`. S4's extra assertion passes against the old code, whose failed read left the first write's fields as they were as well, so it is shown by the mutation below.

The seam the change touches is the press's two stores of the work item's pull request (`store`, the two calls of it). Each break is a mutation claim: batch one broke, in `daemon-merge-pull-request.ts`, the failed read's write (it sets `readAt`), the second write's `afterRead(current)` (it keeps `held` and `mergeState`), the address guard of `store`, the closing guard of `store`, and the first write (it adds `failedChecks: current.failedChecks ?? []`). The cases run were those of `test/daemon-merge-pull-request.test.ts`.

```
agentic mutate apps/desktop/src/daemon/daemon-merge-pull-request.ts --replace '{ ...withoutHeld(current), state: "merged" }' '{ ...withoutHeld(current), state: "merged", readAt: now() }' --replace '{ ...afterRead(current), ...again, state' '{ ...current, ...again, state' --replace 'current == null || current.url !== url' 'current == null' --replace 'if (this.closing.signal.aborted) return null;' '' --replace '...afterRead(current), ...viewed' '...afterRead(current), failedChecks: current.failedChecks ?? [], ...viewed' --timeout 600 --tests "node apps/desktop/scripts/test-in-electron.mjs test/daemon-merge-pull-request.test.ts --bail=1 --testTimeout=30000" --out <scratch>/mutants
agentic mutate: 5 mutants, 3 red, 2 SURVIVED, 0 with no verdict (537.0s)
```

Mutant 1 survived because the world's clock stood still, so the failed read's `readAt` equalled the first write's. The case of S4 then gained a clock that moves while the merge is asked, and mutant 1 alone was run again:

```
agentic mutate apps/desktop/src/daemon/daemon-merge-pull-request.ts --replace '{ ...withoutHeld(current), state: "merged" }' '{ ...withoutHeld(current), state: "merged", readAt: now() }' --timeout 600 --tests "node apps/desktop/scripts/test-in-electron.mjs test/daemon-merge-pull-request.test.ts --bail=1 --testTimeout=30000 -t read.after.the.merge.fails"
red: the cases failed against the mutation (exit 1) (244.3s)
```

Mutant 4 survived and stays so: the guard in `store` repeats what the press checks before it. The first write is reached after a `gh pr view` the daemon's close ends, and the second after the press's own `closing` check, so no case closes the daemon between a check and the store. The guard is kept as the old store held it.

**Suites.** `pnpm run typecheck` in `apps/desktop` exited 0. The files `node apps/desktop/scripts/tests-reading.mjs` printed for the three changed paths (181 files, listed with the three daemon and test paths) ran as one `node scripts/test-in-electron.mjs <files>` under the launcher's slots: 1 failed, 173 passed, 7 skipped. The failed case, `test/pane-links.test.ts`'s "shows a path's file in Finder ... (scenario C2)", a wrapped path's link in a built-app terminal, passed in the run of that file alone that followed (9 passed), so it failed in one run of two and is no result of this change. `test/daemon-merge-pull-request.test.ts` ran once more under `OWLERY_TEST_SLOW=1`, as the *Verified by* cell asks; it passed, 20 of 20. The repository's configuration holds no `Fast checks` key, so no run of it was taken. The run of the broad gate is the orchestrator's.
