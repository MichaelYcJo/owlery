# Phase 6: 1798580922-the-daemon-cases-hold-under-load

## What this phase found

### Departures and choices

- **The wait before a signal is read from the timer that ran out last before it, and not from the timer that was set last.** S12 words the reading of the limit as "the timer set last before the first signal", and that of the close as "the longest timer the close sets before its signal". `apps/desktop/test/signals-sent.ts#waitedBefore` gives one reading for both: for each signal, the time that the timer which ran out last before it was set for. What S12 has each case show is the same. A timer that was set and has not run out, such as the ten minutes of another git of the same call, is then no wait before the signal, wherever it was set. Judged against *Scope* item 5d and S12 of `frame/design.md`.
- **The end of the caller's signal is read as the signal fires**, with no wait between the two, as S12 has it.
- **Two more cases of `merged-rounds.test.ts` that the frame does not name are now two cases each**: the one that opens "owes the round, the gate and the inspection the check asks for", which went through a squash with the earlier commits in the repository and then without them, and the one that opens "reads the line comments, the failures and the closing memo", which went through one shared commit and then two. *Scope* item 5a splits the file's longest case for its time under load. These two had the same shape, both histories under one limit of 60 s, and the first is the file's longest once the frame's case is split. Each history holds what it held. Judged against *Scope* item 5a and F16.
- **The search ends the commit's subject in `, try` and a number**, and leaves the rest of the message, the trailers among it. `frame/design.md` leaves the text to the build. It stops with an error at ten million tries.
- **`apps/desktop/test/commit-ids.ts` works for a repository whose ids are SHA-1 and a commit that is not signed**, which each of the four files makes. Each id it finds is git's own, since git writes the commit and gives the id back.

### A long case that a loaded machine can still end

**Two cases of `apps/desktop/test/daemon-merge-pass.test.ts` that this phase did not change fail slowed beside other work.** They wait once, under the suite's 30 s for a state, for a chain of five stages to end: "takes back, at the next daemon's start, the merge a daemon that ended during the pass left under way" and "has the orchestrator rule on a question the merge pass's answer asks". Slowed at 1-minute loads of 21 to 45, the first failed in both runs and the second in one. The first took 9.4 s in the run at plain speed and the second 7.6 s, and other cases of the file took 21 to 33 s slowed. In each failure the chain still went on: the last value read held the merge's commit. No fault was put in, so that the wait is too short for the whole chain is read from the times. The case of the file that this phase changed passed in each run. *Scope* does not name the two, so they stand in `gaps.md` *Not done*.

### Each fact the change changed

```
git grep -nE -- '--amend|sorts? (before|after|first)|headSorts|commit-ids' -- docs apps/desktop/test apps/desktop/scripts scripts
git grep -nE 'The daemon ended while|ownStartEnded|did not start again after the daemon' -- docs apps/desktop/test apps/desktop/scripts scripts
git grep -nE 'portRefused|port-claims|PortClaims' -- docs apps/desktop/test apps/desktop/scripts scripts
git grep -nE 'longestWait|waitedBefore|signals-sent|signalsSent' -- docs apps/desktop/test apps/desktop/scripts scripts
git grep -nE 'small by count or of the records alone|whichever of two such commits|in the repository and without' -- . ':!agentory'
```

- By the first, the tests that amend a commit once, `branch-rename`, `build-stages`, `chain-failed-questions`, `chain-word-during-build`, `cut-commit`, `cut-pass`, `daemon-reads-branches`, `git-past-settings`, `left-steps`, `pull-request-send-head`, `renamed-branch` and `watch-marks` in `apps/desktop/test`: none repeats it until an id sorts.
- By the first, `apps/desktop/test/earlier-musts.test.ts`, `apps/desktop/test/slowdowns.test.ts`, `apps/desktop/test/workflow-draft.test.ts` and `docs/roadmap.md`: each speaks of names that sort, or of the plugin's own words, and of no commit's id.
- By the second, `chain-cut-files`, `chain-handover-cut` and `daemon-merge-pass-left` in `apps/desktop/test`: each already waits for a sentence other than the load's own, or for the refusal's. One case of `chain-handover-cut` reads the load's own sentence, in an archived work item, whose chain no daemon starts. `chain-restart`, `chain-store`, `repositories`, `view-approval-line` and `view-line` read the sentence as a value. `cut-files-merge` stores a chain as stopped.
- By the third, `ready-keeper`, `ready-worktree-ports` and `worktree-ports` in `apps/desktop/test`, and the `check:` line of `docs/architecture.md` and of `docs/architecture.ko.md`: none states what P1 read of the machine.
- By the fourth, the three cases of `apps/desktop/test/worktree-stands.test.ts` and `apps/desktop/test/daemon-word.test.ts` that read `longestWait` or the signals alone: the reading stands as it was.
- The last prints nothing.

### Runs

Each run was `node scripts/test-in-electron.mjs` in `apps/desktop`, through the launcher. A fault was put in by hand, one at a time, in a clone of the branch outside the repository, and taken out after its run. No command of the plugin's put one in. A copy named `test/test_tmp_old_*` holds a file as `3a26543a2`, the head before this phase, holds it, and was removed after its run.

**S9, with a loop of `git commit --amend` in place of the search**, against the id that opens `0000`, seen red. The loop in the clone ended itself after 62 s, since Vitest cannot end one that holds the thread.

```
node scripts/test-in-electron.mjs test/commit-ids.test.ts -t "is found where it has to sort before"
      Tests  1 failed | 3 skipped (4)
```

It said "the loop still ran after 62 s and 4512 tries". The other faults of the search are seen red in the same file: the parents dropped from the text (4 of 4 cases failed), the committer's date replaced by another (3 failed, 1 passed), and before and after exchanged (4 of 4 failed).

**The cases of the four files against faults of the app.** With the base's round record not read for the target (`merged-rounds.ts#since`), each of the two cases the frame's split made is seen red, and so is each with a finding closed `fixed` no longer matched (`closes`).

```
node scripts/test-in-electron.mjs test/merged-rounds.test.ts -t "small by count|of the records alone"
      Tests  2 failed | 12 skipped (14)
```

**With the first of two shared commits taken in place of the one that holds the record**, the history of two is seen red and that of one passed.

```
node scripts/test-in-electron.mjs test/merged-rounds.test.ts -t "reads the line comments, the failures"
      Tests  1 failed | 1 passed | 12 skipped (14)
```

**With `shared-state.ts#sharedState` giving the first shared commit alone**, seen red in all three files.

```
node scripts/test-in-electron.mjs test/chain-command-shared-commits.test.ts test/chain-test-runner.test.ts test/pr-check-shared-commits.test.ts
      Tests  17 failed | 31 passed (48)
```

With the paths in conflict not named, the same command printed `Tests  8 failed | 40 passed (48)`.

**S10, with each daemon's own start of a cut chain held for 2 s**: the three cases as the base holds them are seen red, and the three as this phase leaves them passed.

```
node scripts/test-in-electron.mjs test/test_tmp_old_chain-run-files-live.test.ts test/test_tmp_old_chain-stage-questions.test.ts test/test_tmp_old_daemon-merge-pass.test.ts test/chain-run-files-live.test.ts test/chain-stage-questions.test.ts test/daemon-merge-pass.test.ts -t "keeps the names and the reads before the session|get their ruling, and the next build its draft|takes back no merge a person started"
      Tests  3 failed | 3 passed | 70 skipped (76)
```

Each of the three is seen red against its own fault: the names of a cut stage's files dropped at the store's load (`chain-run-files-live.test.ts`, 1 failed), the usage hold not read by the next daemon (`chain-stage-questions.test.ts`, 1 failed), and a person's merge taken back (`daemon-merge-pass.test.ts`, 1 failed).

**S11, with `port-claims.ts` no longer waiting for the choice before**, seen red in three runs of three, in the case P1 alone.

```
node scripts/test-in-electron.mjs test/port-claims.test.ts test/worktree-ports.test.ts
      Tests  1 failed | 20 passed (21)
```

**S11, with the default probe of `worktree-ports.ts` refusing no port**, seen red in the second case, and in the four of `worktree-ports.test.ts` that listen on a port. The fault stood in `portRefused` itself, which those four call too.

```
node scripts/test-in-electron.mjs test/port-claims.test.ts test/worktree-ports.test.ts
      Tests  5 failed | 16 passed (21)
```

**S12, with git's limit three times as long**, seen red in `worktree-stands.test.ts` "ends a commit whose pre-commit hook never ends at the limit", which read 5,937 ms against its 2,000. The copies of the base passed in this run and in the two after it.

```
node scripts/test-in-electron.mjs test/test_tmp_old_worktree-stands.test.ts test/test_tmp_old_daemon-word.test.ts test/worktree-stands.test.ts test/daemon-word.test.ts -t "ends a commit whose|ends the commit under way|ends at its close a commit under way"
      Tests  1 failed | 11 passed | 58 skipped (70)
```

**S12, with the end 3 s after the caller's signal**, seen red in `worktree-stands.test.ts` "ends the commit under way where the caller's signal fires" and in `daemon-word.test.ts` "ends at its close a commit under way".

```
node scripts/test-in-electron.mjs test/test_tmp_old_worktree-stands.test.ts test/test_tmp_old_daemon-word.test.ts test/worktree-stands.test.ts test/daemon-word.test.ts -t "ends a commit whose|ends the commit under way|ends at its close a commit under way"
      Tests  2 failed | 10 passed | 58 skipped (70)
```

**S12, with the close's wait six times as long**, seen red in `daemon-word.test.ts` "ends at its close a commit under way", which read 3,000 ms against its 500.

```
node scripts/test-in-electron.mjs test/test_tmp_old_worktree-stands.test.ts test/test_tmp_old_daemon-word.test.ts test/worktree-stands.test.ts test/daemon-word.test.ts -t "ends a commit whose|ends the commit under way|ends at its close a commit under way"
      Tests  1 failed | 11 passed | 58 skipped (70)
```

With SIGKILL sent beside SIGTERM, each of the 12 cases of this command failed, the copies of the base among them, so what phase 5 has them read is still read.

**The files this phase changes, at plain speed**, at a 1-minute load of 25 to 41, before two cases of `merged-rounds.test.ts` became four.

```
OWLERY_TEST_AT_ONCE=3,1 node scripts/test-in-electron.mjs test/commit-ids.test.ts test/merged-rounds.test.ts test/chain-command-shared-commits.test.ts test/chain-test-runner.test.ts test/pr-check-shared-commits.test.ts test/chain-run-files-live.test.ts test/chain-stage-questions.test.ts test/daemon-merge-pass.test.ts test/port-claims.test.ts test/worktree-stands.test.ts test/daemon-word.test.ts
      Tests  143 passed (143)
```

**The same files slowed**, with `OWLERY_TEST_SLOW=1`, after it. The one failure is of *A long case that a loaded machine can still end*.

```
OWLERY_TEST_SLOW=1 OWLERY_TEST_AT_ONCE=3,1 node scripts/test-in-electron.mjs test/commit-ids.test.ts test/merged-rounds.test.ts test/chain-command-shared-commits.test.ts test/chain-test-runner.test.ts test/pr-check-shared-commits.test.ts test/chain-run-files-live.test.ts test/chain-stage-questions.test.ts test/daemon-merge-pass.test.ts test/port-claims.test.ts test/worktree-stands.test.ts test/daemon-word.test.ts
      Tests  1 failed | 144 passed (145)
```

**The 40 files that `node apps/desktop/scripts/tests-reading.mjs` names for the paths this phase changes**, the changed files among them, at plain speed.

```
OWLERY_TEST_AT_ONCE=3,1 node scripts/test-in-electron.mjs $(node scripts/tests-reading.mjs $(git diff --name-only 3a26543a2 -- apps docs) | sed 's|apps/desktop/||')
      Tests  404 passed (404)
```

**S13, the 82 files that the words of F20 select and F20 did not run**, in the clone, with each daemon's own start of a cut chain held for 2 s. The words select 104 files at `362de49d4`, and 22 of those are among the 24 that F20 ran. No case failed, so there is no fourth case of the shape in them. The skipped file is `role-session-resume.test.ts`, which a person runs. `<the 82 files>` are those files, by their paths.

```
OWLERY_TEST_AT_ONCE=3,1 node scripts/test-in-electron.mjs <the 82 files>
      Tests  1022 passed | 1 skipped (1023)
```

A daemon held such a start in 15 of the files: `chain-branch-name`, `chain-cut-files`, `chain-cut-records`, `chain-failed-questions`, `chain-failed-steps`, `chain-handover-cut`, `chain-planted-gitlinks`, `chain-role-signing`, `chain-route-left`, `chain-session-commits`, `chain-stage-cut-worktree`, `chain-start`, `chain-workflow`, `daemon-merge-pass-left` and `disk-hold`. The files are chosen by words, so a case that stores a chain as running through a helper of another name is not among them.

**The checks**: `pnpm --filter @owlery/desktop run typecheck` and `node scripts/documents-check.mjs` each exited 0 over the tree this record is committed with.

Cases that drive another program:
- `apps/desktop/test/chain-run-files-live.test.ts` "keeps the names and the reads before the session where the daemon ends while the session runs": the read of the refusal and of the stage, the checkout of the branch and the case's own start, at lines 182 to 186, stand on the daemon's own start of the chain having ended, shown reached by the wait at line 181
- `apps/desktop/test/chain-stage-questions.test.ts` "get their ruling, and the next build its draft": the read of the rest and the start past the hold, at lines 285 and 286, stand on the daemon's own start of the chain having ended, shown reached by the wait at line 284
- `apps/desktop/test/daemon-merge-pass.test.ts` "takes back no merge a person started under way": the reads of the refusal and of the merge, at lines 220 and 221, stand on the daemon's own start of the chain having ended, shown reached by the wait at line 219
- `apps/desktop/test/cut-stages.ts` `ownStartEnded`: the wait those three make
- `apps/desktop/test/worktree-stands.test.ts` "ends a commit whose pre-commit hook never ends": the reads of the signals and of the waits before them, at lines 147, 148, 162 and 163, stand on each git having ended, shown reached by the awaited commit at lines 142 and 160
- `apps/desktop/test/worktree-stands.test.ts` "ends the commit under way where the caller's signal fires": the abort at line 228 stands on the hook having started, shown reached by the wait at line 226; the read at line 230 is of a call of this process that the abort makes before it returns; the one at line 233 stands on the commit having ended, shown reached by the awaited commit at line 231
- `apps/desktop/test/daemon-word.test.ts` "ends at its close a commit under way": the close at line 524 stands on the signing program having started, shown reached by the wait at line 521; the read of the signals and the waits, at line 529, stands on the close having ended, shown reached by the awaited close at line 524
- none in `apps/desktop/test/commit-ids.ts`, `apps/desktop/test/commit-ids.test.ts`, `apps/desktop/test/merged-rounds.test.ts`, `apps/desktop/test/chain-command-shared-commits.test.ts`, `apps/desktop/test/chain-test-runner.test.ts`, `apps/desktop/test/pr-check-shared-commits.test.ts`: gits and commands the case itself starts and waits for; `apps/desktop/test/port-claims.test.ts`: a probe of the case's own, and a listen of this process; `apps/desktop/test/signals-sent.ts`: the notes of this process's own calls
