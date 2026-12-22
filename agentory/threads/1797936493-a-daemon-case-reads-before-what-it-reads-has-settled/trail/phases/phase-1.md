# Phase 1: 1797936493-a-daemon-case-reads-before-what-it-reads-has-settled

## What this phase found

**The limit of a world's hook**, the row of `frame/plan.md` left to the build: `CASE_MS`, 60 s. A build does what a case that built its own world would do. In the records of eight whole runs of 2026-12-22 on the owner's Mac and of the hosted runs 50739390406, 50746572785, 50811916012 and 51026821812, the longest build that passed under Vitest's 10 s took 9.9 s (`daemon-open-pull-request.test.ts`), and the longest of a build with a limit of its own 12.7 s (`daemon-merge-leaves.test.ts`). `scripts/derive-limits.mjs` over the same records gives more than the row's cap for the layers that build worlds, so the cap was taken. Judged against `docs/testing.md` *Waits*.

**No `hookTimeout` for every layer**, the row "rejected, unless the recorded times show other hooks near 10 s". They show some, up to 15.7 s in `slowed-process.test.ts`, and each states its own limit. The row stays rejected.

**A file the frame does not name changed.** `daemon-merge-leaves.test.ts` set its world's limit of 210 s through `vi.setConfig`. `world` now names a limit itself, which would have cut that to 60 s, so the file hands its limit to `world`.

**A departure from the row's `Verified by`.** `node scripts/tests-reading.mjs apps/desktop/src/daemon/release-merge.ts` names 221 test files, the built app's among them. The phase ran 11 files, since the orchestrator asked for narrow runs on a loaded machine; the rest is a row of `gaps.md`.

**Statements of the frame checked.**

- That the hosted runner has 3 cores: `apps/desktop/scripts/layers.mjs` and `apps/desktop/measurements/suite-times.md` say so. No job's log read here prints a count of cores.
- That #1739 changes `watch-merge.test.ts` and `daemon-release-close.test.ts`: its branch, read on 2026-12-22, also changes `daemon-release-hold.test.ts`, `daemon-release-settle.test.ts`, `held-release.ts`, `pull-request-owed.test.ts`, `pull-request-watch.test.ts`, `release-hold.test.ts`, `release-settle-world.ts`, `releases.test.ts` and `repositories.test.ts`. This work changes none of them. The cases of #1753 stand on `release-settle-world.ts`, so the one that merges second runs them again.

**S2 is read, not run.** Of the four reads, `gh repo view` alone can throw; the other three turn a failure into a sentence. `Promise.all` throws the first rejection in time, and the wait after it changes no error.

**#1755's cause.** That the merge threw and ended its turn while a read's process ran was seen in the case below. That such a process wrote into the folder during its removal is read from the code; the hosted failure was not reproduced.

**What the cases of #1753 can see.** The read that begins a judgment keeps the sentence that a session works, so a judgment begun after another ended brings that sentence once more. One begun beside a judgment that runs changes no sentence. The case for that (A7, A13) counts the starts again once the settle's pull request is open, after the running session ended, and was left as it is; it fails under its guard's break below.

**Claims.** Each command was typed at the worktree's top or in `apps/desktop`; `<t>` stands for `node scripts/test-in-electron.mjs`, `<out>` for a scratch folder.

The new case of `release-merge.test.ts` against the merge as it stood, the new group of `worlds.test.ts` against `world` as it stood, and the case of #1812 where a `readLists` makes no read of a pull request due:

```
agentic red --from 651063a8b --tests "pnpm --filter @owlery/desktop exec <t> test/release-merge.test.ts" apps/desktop/src/daemon/release-merge.ts
agentic red: red (exit 1 with the paths as 651063a8b holds them, exit 0 at HEAD 6c72bd229; 0 of 1 paths did not stand at 651063a8b, and 0 files of HEAD's were taken out; 59.8s)
agentic red --timeout 1500 --from 651063a8b --tests "pnpm --filter @owlery/desktop exec <t> test/worlds.test.ts" apps/desktop/test/worlds.ts
agentic red: red (exit 1 with the paths as 651063a8b holds them, exit 0 at HEAD 6c72bd229; 0 of 1 paths did not stand at 651063a8b, and 0 files of HEAD's were taken out; 678.1s)
agentic mutate apps/desktop/src/daemon/daemon-clients.ts --cwd apps/desktop --timeout 1500 --replace "const { commits, pullRequests } = this.readOutside();" "const [commits, pullRequests] = [this.reads.readCommitsNow(), new Promise<void>(() => undefined)];" --tests "<t> test/daemon-pull-request.test.ts -t 'has passed where gh has not answered'" --out <out>
red: the cases failed against the mutation (exit 1) (110.3s)
```

S5, in a scratch copy whose fake adapter starts each session 3 s late. The breaks are, in order: a judgment that stopped begins another; an open pull request begins another; the setting turned off still settles; a judgment that runs begins another. Each case the issue names failed under the break of its guard:

```
agentic mutate apps/desktop/src/daemon/daemon-release-settle.ts --replace 'if (end !== null && "stopped" in end) return end.stopped;' 'if (end !== null && "stopped" in end && atTip === null) return end.stopped;' --tests "<t> test/daemon-release-settle-judgment.test.ts -t <the A6 and the failed-session case>"
red: the cases failed against the mutation (exit 1) (754.7s)
agentic mutate apps/desktop/src/daemon/daemon-release-settle.ts --replace 'if (step.does === "say") return step.says;' <begins a judgment first where the pull request is open and the last one ended> --tests "<t> … -t <the first case and A11>"
red: the cases failed against the mutation (exit 1) (56.4s)
agentic mutate apps/desktop/src/daemon/daemon-release-close.ts --replace 'if (settles) {' 'if (settles || asRead.id > 0) {' --tests "<t> … -t <the failed-session case>"
red: the cases failed against the mutation (exit 1) (19.9s)
agentic mutate apps/desktop/src/daemon/daemon-release-settle.ts --replace <the line that returns where a judgment runs> '' --tests "<t> … -t <A7, A13>"
red: the cases failed against the mutation (exit 1) (20.4s)
```

The first break fails the two cases at their wait for the stopped sentence, before their count, and the cases as they stood fail there too. The second break is the one the cases as they stood missed:

```
agentic mutate <the second break> --tests "<t> … -t <the first case and A11>", with the case file of 651063a8b
SURVIVED: the cases passed against the mutation, so nothing they run watches this unit (44.1s)
```

**Ten runs of each case under a delay**, in the same scratch copy, by `{ repeats: 9 }`. All passed, in one run at exit 0: the five cases of #1753 with the adapter's start 3 s late; the case of #1812 with its stand-in 1 s late against a `listsWaitMs` of 300 ms; both cases of a failed `gh repo view` with each other call of the stand-in 1 s late; and ten worlds whose build waits 11 s.

**The set run** at `6c72bd229`, in `apps/desktop`, ended at exit 0 with 11 files and 169 cases passed: `<t>` with `release-merge`, `worlds`, `daemon-release-settle-judgment`, `daemon-pull-request`, `daemon-merge-leaves`, `limits`, `derive-limits`, `citations`, `file-sizes`, `daemon-release-close` and `daemon-release-settle`, each as `test/<name>.test.ts`. `pnpm --filter @owlery/desktop run typecheck` and `node scripts/documents-check.mjs` ended at exit 0.

**For the size notice:** `daemon-pull-request.test.ts` grew from 957 to 960 lines, past the guide of 800. It holds one subject, the watch of an open pull request.

**Other calls that make several reads at once and throw before the others settle**, for the orchestrator to file. They were found by reading each `Promise.all` of `src/daemon`, `src/main` and `src/shared`; none was run. A loop that starts reads by another form was not searched for.

- With a process of `gh` among the reads: `daemon-pull-request.ts#mergeRead`, whose `pushTarget` can throw inside the merge's turn while `gh repo view` runs, the same defect as #1755's; `issues.ts#listIssues`; `daemon-release-settle.ts#startSettle`.
- With reads of git or of files alone: `daemon-release-settle.ts#settleAt`, `daemon-release-close.ts#openClose` and `#merge`, `release-settle-judgment-git.ts#readJudgmentTip`, `commit-reads.ts#diffBetween` and `#changedOutside`, `round-commits.ts#roundChanges`, `file-reads.ts#changedPaths`, `#readFolder` and `#inTurns`, `diff-reads.ts#inTurns`, `worktree-archive.ts#contentOf` and `#readArchive`, `worktrees.ts#basesOf`, `#planWorktree` and `#makeBranch`, `ready-made-from.ts#madeFromNow`, `workflow-repository.ts#heldWithFolder`, `stage-records.ts#inspectionStage`, `test-runner-changes.ts#runnerChanges`, `inspection-sheet-records.ts#commitMarks`, `daemon-adoptions.ts#listSource`, and `records-place.ts#planRecords`.
- Only where git cannot start: `settle-removal.ts#planSettle`, `records-migration.ts#planned`, `daemon-adoptions.ts#checkoutAt`.
