# Phase 4: 1796492565-nothing-in-the-app-merges-a-pull-request-nor-stops-a-merge-while-the-inspection-is-lapsed

## What this phase found

This is a repair phase. After the merge of the base `6e284cc9`, both cases of `apps/desktop/test/merge-pull-request-view.test.ts` failed with "gh pr merge was never called: []", and the cause was unknown. The phase found the cause before it changed anything, as `CLAUDE.md` *Framing and research* asks of a symptom.

**The symptom, run at both ends of the merge.** Each run took the file through `node scripts/test-in-electron.mjs` with `OWLERY_BACKGROUND=1`, in a clone under the crafter's scratch folder, at a 1-minute load of 2.5 to 3.4.

- At `bb175401`, the branch before the merge, the file passed, exit 0.
- At `3e3bd4ef`, the branch after the merges of the base `6e284cc9` and `3e3bd4ef`, both cases failed at `calledToMerge` after 30 s, each with "gh pr merge was never called: []". The list was empty, so the case's stand-in for `gh` was given no call at all, not even the press's `gh pr view`.
- At `3e3bd4ef`, `apps/desktop/test/merge-pull-request-way-back-view.test.ts` failed too, with "the window never showed Archive in the merge button's place". Its last press merges through the same kind of stand-in.

**The cause is in this work's two built-app files, which the merge left as they stood.** The base's `4d092f20` (#1006) changed `apps/desktop/test/built-app.ts#BuiltApp.start` for issue #855. A start now gives the daemon a `gh` of the suite's own unless the case names its own stand-in through the option `gh`. The start wraps the case's login shell, and puts the folder of that `gh` first on the `PATH` the shell answers the daemon's lookup with, and first on the app's own `PATH` (`ghFolderOf` and `shellFinding`). The suite's stand-in notes each call in the daemon's run folder, says that it answers no call, and exits 1. So the daemon of each of this work's two files called the suite's stand-in first, ahead of the case's stand-in that the case's login shell named, and the case's own list of calls stayed empty. The press's `gh pr view` failed there, and the press was refused before `gh pr merge`. The base's `4d092f20` gave the option to #64's `apps/desktop/test/open-pull-request-view.test.ts` and `apps/desktop/test/open-pull-request-way-back-view.test.ts`, as `gh: gh.gh[0]`. This work's two files were not in the base, so the merge, which met no conflict in them, left them without the option. That the daemon called the suite's stand-in is read from the code of `built-app.ts` at `3e3bd4ef`. The fix below turning both files green is the run that confirms it.

**The suspects the hand-over named are not the cause.** `calledToMerge` polls the case's own list of calls for 30 s, the bound `STATE_MS` of `apps/desktop/scripts/state-bound.mjs` gives a wait for a state. The `120_000` is the limit of the file's `beforeAll`, which the merge did not change. Neither changed between `bb175401` and `3e3bd4ef`, and no bound would have helped: the list stays empty however long the loop waits, because the calls go to another stand-in. `apps/desktop/test/waits.ts`, which the base added, changes no wait of this file. The phase leaves the loop as it stands. It is a wait on a state with the suite's bound, and the fix needs nothing more.

**The fix, in this work's change.** Each of the two files names its stand-in to the start with `gh: gh.gh[0]`, as the base's files of #64 do, and its header comment says that the start puts that folder first on the `PATH` in place of the suite's stand-in. Nothing in the base's code changed.

**The class, listed whole.** Method: every file under `apps/desktop/test` that calls `BuiltApp.start` and makes a stand-in for `gh` of its own (`ghStandIn(` or the fixture `sample-gh`), each read for a `gh:` option in its start. The list:

- `merge-pull-request-view.test.ts`: no option before this phase, now given.
- `merge-pull-request-way-back-view.test.ts`: no option before this phase, now given.
- `open-pull-request-view.test.ts`: given, by the base.
- `open-pull-request-way-back-view.test.ts`: given, by the base.
- `screenshots-app.ts`: given, by the base, as the fixture `sample-gh/gh`.

At `3e3bd4ef`, the other built-app files whose login shell answers `__owlery_path` name no `gh` of their own, so the suite's stand-in is the `gh` they mean to give. No file of this work calls the `Input` domain through `cdp`, which the base's `BuiltApp#cdp` now refuses. That was found by `git grep` over the test files this work changes.

**The runs of the phase.** Each run is in the worktree at the fix, through the session's lock, one run at a time.

- `merge-pull-request-view.test.ts` with `OWLERY_BACKGROUND=1`: 2 of 2 passed, at a load of 6.6.
- `merge-pull-request-way-back-view.test.ts` with `OWLERY_BACKGROUND=1`: 1 of 1 passed.
- The same two files with `OWLERY_TEST_SLOW=1`, one run each: 2 of 2 and 1 of 1 passed.
- `node apps/desktop/scripts/tests-reading.mjs` for the two changed paths printed those two files and `citations.test.ts` and `file-sizes.test.ts`, which passed together, 24 of 24.
- `pnpm run typecheck` in `apps/desktop` exited 0.

The red of each case is the run at `3e3bd4ef` above, which is the tree with the guard removed: the two files without the option.

**What this phase adds and leaves.** The phase adds no behaviour, so no unit was mutation-tested. It changes no path the screenshot run reads, so the run was not taken. `frame/plan.md` *Phases* holds no row for this phase, and the phase writes none. The rows of `gaps.md` *Not verified* name what it did not run.
