# Phase 6: 1798580922-the-daemon-cases-hold-under-load

## What this phase found

### Departures and choices

- **The wait before a signal is read from the timer that ran out last before it, and not from the timer that was set last.** S12 words the reading of the limit as "the timer set last before the first signal", and that of the close as "the longest timer the close sets before its signal". `apps/desktop/test/signals-sent.ts#waitedBefore` gives one reading for both: for each signal, the time that the timer which ran out last before it was set for. What S12 has each case show is the same. A timer that was set and has not run out, such as the ten minutes of another git of the same call, is then no wait before the signal, wherever it was set. Judged against *Scope* item 5d and S12 of `frame/design.md`.
- **The end of the caller's signal is read as the signal fires**, with no wait between the two, as S12 has it.
- **Two more cases of `merged-rounds.test.ts` that the frame does not name are now two cases each**: the one that opens "owes the round, the gate and the inspection the check asks for", which went through a squash with the earlier commits in the repository and then without them, and the one that opens "reads the line comments, the failures and the closing memo", which went through one shared commit and then two. *Scope* item 5a splits the file's longest case for its time under load. These two had the same shape, both histories under one limit of 60 s, and the first is the file's longest once the frame's case is split. Each history holds what it held. Judged against *Scope* item 5a and F16.
- **Two more long cases are split, after they ran out of their own limits in the slowed run of the files below.** The one of `chain-judgments.test.ts` that opens "settles the round at the next start" ran two chains on two daemons under one limit of 90 s, and is two cases now. The one of `chain-test-runner.test.ts` that opens "is cleared at the next read once an inspection clears" ran nine histories under one limit of 60 s, and is one case for each. Each history holds what it held, and no limit is raised. Judged against *Scope* item 5a.
- **The search ends the commit's subject in `, try` and a number**, and leaves the rest of the message, the trailers among it. `frame/design.md` leaves the text to the build. It stops with an error at ten million tries.
- **`apps/desktop/test/commit-ids.ts` works for a repository whose ids are SHA-1 and a commit that is not signed**, which each of the four files makes. Each id it finds is git's own, since git writes the commit and gives the id back.

### What one wait of 30 s held

**One wait held a chain of several stages, and nothing else held the chain.** The slowed runs of the first part of this phase ended two cases there. A slowed run of 2026-12-31 in the clone, at a 1-minute load of 15 to 45, then noted each change of the chain that the daemon's lists gave, in milliseconds from the client's start:

| Case | The chain's course | Where the wait ran out |
|---|---|---|
| "takes back, at the next daemon's start" (A8) | the crafter's pass begun at 11,428, the round at 18,379, the gate at 26,304 and ended at 27,847 | after the gate, before the inspection, the fourth of five stages |
| "has the orchestrator rule on a question" | the pass begun at 7,600, the ruling at 13,651, the round at 21,451, the gate at 26,483 and ended at 26,975 | after the gate, before the inspection, the fifth of six |
| "starts nothing while GitHub lists no check" | the pass begun at 13,684, the round at 20,117, the gate at 24,228, the inspection at 29,785, the pull request's stage at 33,234 | in the pull request's stage, the last of five |
| "gives the head back what the pass's own commit took" | the chain running at 13,489, the pass begun at 29,179 | in the crafter's pass, the first of five |

The time went between the stages, in the daemon's own reads and commits, 2 to 8 s before each stage and 16 s before the pass of the last case. A session of the fake adapter took 0.4 to 2 s. So *Scope* item 5f takes a wait of its own for the chain's start, for each stage's begin and for its end. The four cases above and the two others of the file with such a chain take it.

**Two cases of `chain-judgments.test.ts` had the same cause.** The orchestrator met them in a slowed run beside other files: "stays in the record where it is the ruling on an inspector's question" and "asks the judgment at a chain's second finding". A slowed run at a 1-minute load of 8 to 16 noted their chains' course. The wait after the first one's second start held six stages and took 21.6 s, from the inspection at stage 3 to the pull request at stage 8. The second one's wait held twelve stages and took 22.6 s. No stage took more than 2 s, and no gap between two more than 4 s. Seven more cases of the file held a wait of 20 to 26 s, over five to thirteen stages, so each wait of the file that follows a start waits for the chain's steps now. Three waits keep the client's own: that for a chain that parks and that after the person's answer, in one case, and the one after a person's stop or a limit in another.

**`daemon-merge-pass-limit.test.ts` had it too, and a broad gate of another work item met it.** "says on the pull request that the merge goes to the crafter" waited once for the five stages of the pass. The file's two waits for a chain at rest, on the limit and at the end of its route, take `chainEnds` now, with what tells that rest from the one before it. The case that gate met in `daemon-merge-pass.test.ts`, "has the orchestrator rule on a question", is one of the six that `b5c620454` mended.

**The search of S13 could not have named these, since it looked for another shape.** S13 looks for a case that reads a chain before the daemon's own start of it has ended. It chose its files by words of a chain stored as running, and held that start for 2 s. A wait over several stages holds none of those words, and passes with 2 s more. A search for this shape counts the stages that pass while a wait is under way.

**So each wait of the daemon's client was counted.** In the clone, the client of `chain-run.ts` noted for each of its waits the case's line, its time and the number of stages a running chain passed in it. The run took, at plain speed, the 109 files that build their cases on the client and read a chain's stages, rest or stop, with no built-app file and no file a person runs among them (`Tests  1301 passed (1301)`). A wait of a case's own that three or more stages passed in, and that ends at the chain's end, takes `chainEnds` now, in `chain-branch-name`, `chain-cut-files`, `chain-cut-records`, `chain-failed-questions`, `chain-handover`, `chain-handover-cut`, `chain-judgment-cut`, `chain-merge-cut`, `chain-no-request`, `chain-pull-request-merge`, `chain-resume`, `chain-route-change`, `chain-session-commits`, `chain-stage-questions`, `chain-start-stopped`, `chain-usage-hold`, `daemon`, `daemon-merge-pass-left`, `daemon-merge-pass-limit`, `daemon-new-inspection`, `daemon-prerequisites`, `daemon-reads-records`, `daemon-request-without-folder`, `daemon-usage-hold` and `disk-hold`, and in the two helpers of `cut-stages.ts`, which more files call.

**The count sees the client's waits alone**, and two waits of `waits.ts#until` beside it had the shape too. The slowed run of the files met both. `chain-session-commits.test.ts` waited once for the commit of a pass that ran again, over the chain's start, the pass's begin and its end, and takes `chainEnds`. `chain-branch-name.test.ts` "is committed by the chain of the next daemon" waited once for a chain's last commit. A wait for each of the four commits still ran out, at the first round's, since something else held that chain: the wait itself. Each read of it started a git and waited for it on the thread the daemon runs on, so slowed the chain got little of it. The case reads the daemon's store now, through `chainEnds`, and the same case slowed ended in 23.5 s where the other had failed after 51 s.

**Other waits start a git on the daemon's thread at each read, and stand as they were**: one or more in `chain-route-change`, `chain-session-records`, `chain-word-during-build`, `daemon-branch-follow` and `daemon-branch-name`. `git grep -nE 'until\(\(\) => \(?(!?subjects|commitsAfterMain|under|JSON.stringify\(subjects)\(' -- apps/desktop/test` lists those that call the reads by these names, which is a sample. `chain-route-change` passed in the slowed run below; the others were not run slowed.

**Left as they are, with three or more stages in one wait:**
- A wait for something else than the chain's end, which neither helper gives. In `daemon-prerequisites.test.ts`, the waits for the first work item's open pull request alone. In `chain-stage-questions.test.ts`, those for a finished round or a finished pull request stage. `chain-word-during-build.test.ts` `roundOne`, two waits of `chain-handover-cut.test.ts` for a session at work, and one wait each of `chain-resume`, `chain-session-records`, `chain-start`, `daemon-usage-hold` and `test-runner-merge`.
- The client's own `c.chain(id, state)`, one wait for a chain at rest or stopped: 181 such calls in 48 files passed three or more stages, up to ten. The longest took 8.4 s at plain speed, eight stages in `chain-gate.test.ts`. A wait for each step in that one function of `chain-run.ts` would mend them together.

**`chainEnds` waits for whatever comes next, and `chainPasses` for stages the case names.** The cases of `chain-judgments.test.ts` name the stages in what they read of the chain, and some start a chain again behind stages that failed. A merge handed over needs the names: its chain rests once with no stage before the daemon takes it up again, which `chainEnds` would give for the end. `chainEnds` takes the state the chain has to end in, and fails with what the chain says where it ended in another. It also takes what tells the end the case waits for from a rest or a stop before it.

**The helper of #2209 does not serve here.** `apps/desktop/test/chain-stages.ts` read the built app's page, and these cases have no page, only a daemon's lists. `chainPasses` and `chainEnds` stand in the same file, and the paragraph of `docs/testing.md` that names the file names them.

**The daemon probes no port past 47999.** `apps/desktop/src/daemon/worktree-ports.ts#chooseBlock` is the one caller of the probe. It probes the blocks of its pool and never a block a work item holds. The option that names another pool is given by cases alone, so the daemon a person runs takes `PORT_POOL`, 41000 to 47999. A person sets no block: one read from the store has to end at 65535 at the latest (`isPorts`), and is not probed. Read from the code.

### Each fact the change changed

```
git grep -nE -- '--amend|sorts? (before|after|first)|headSorts|commit-ids' -- docs apps/desktop/test apps/desktop/scripts scripts
git grep -nE 'The daemon ended while|ownStartEnded|did not start again after the daemon' -- docs apps/desktop/test apps/desktop/scripts scripts
git grep -nE 'portRefused|port-claims|PortClaims' -- docs apps/desktop/test apps/desktop/scripts scripts
git grep -nE 'longestWait|waitedBefore|signals-sent|signalsSent' -- docs apps/desktop/test apps/desktop/scripts scripts
git grep -nE 'small by count or of the records alone|whichever of two such commits|in the repository and without' -- . ':!agentory'
git grep -nE 'chain-stages|chainClears|chainPasses|chainEnds' -- docs apps/desktop scripts
```

- By the first, the tests that amend a commit once, `branch-rename`, `build-stages`, `chain-failed-questions`, `chain-word-during-build`, `cut-commit`, `cut-pass`, `daemon-reads-branches`, `git-past-settings`, `left-steps`, `pull-request-send-head`, `renamed-branch` and `watch-marks` in `apps/desktop/test`: none repeats it until an id sorts.
- By the first, `apps/desktop/test/earlier-musts.test.ts`, `apps/desktop/test/slowdowns.test.ts`, `apps/desktop/test/workflow-draft.test.ts` and `docs/roadmap.md`: each speaks of names that sort, or of the plugin's own words, and of no commit's id.
- By the second, `chain-cut-files`, `chain-handover-cut` and `daemon-merge-pass-left` in `apps/desktop/test`: each already waits for a sentence other than the load's own, or for the refusal's. One case of `chain-handover-cut` reads the load's own sentence, in an archived work item, whose chain no daemon starts. `chain-restart`, `chain-store`, `repositories`, `view-approval-line` and `view-line` read the sentence as a value. `cut-files-merge` stores a chain as stopped.
- By the third, `ready-keeper`, `ready-worktree-ports` and `worktree-ports` in `apps/desktop/test`, and the `check:` line of `docs/architecture.md` and of `docs/architecture.ko.md`: none states what P1 read of the machine.
- By the fourth, the three cases of `apps/desktop/test/worktree-stands.test.ts` and `apps/desktop/test/daemon-word.test.ts` that read `longestWait` or the signals alone: the reading stands as it was.
- The fifth prints nothing.
- By the last, the three built-app files that take `chainClears`, `chainClearsAndRests` or `chainStopsAtInspector`: those waits stand as they were.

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

**For the runs of S14 and S15**, a copy `test/test_tmp_old_*` holds the file as `cf16ffe99` holds it where no other commit is named, and `test/test_tmp_new_worktree-ports.test.ts` the file as it stands with port 65533 given in place of the one the system gives.

**S14, with 5.5 s before each turn of a chain**: the two cases of `daemon-merge-pass.test.ts` as they were are seen red, and as they are they passed.

```
node scripts/test-in-electron.mjs test/test_tmp_old_daemon-merge-pass.test.ts test/daemon-merge-pass.test.ts -t "takes back, at the next daemon|has the orchestrator rule on a question"
      Tests  2 failed | 2 passed | 16 skipped (20)
```

**S14, with the chain held after its round**, seen red in all four. As they are, the failures read "waiting for work item 1's chain: stage 3, `gate`, begun", and stage 4 where a ruling stands before it. As they were, they name no stage.

```
node scripts/test-in-electron.mjs test/test_tmp_old_daemon-merge-pass.test.ts test/daemon-merge-pass.test.ts -t "takes back, at the next daemon|has the orchestrator rule on a question"
      Tests  4 failed | 16 skipped (20)
```

With the merge that the ended daemon left not taken back, the case of the next daemon's start is seen red (1 failed).

**S14, with 4 s before each turn of a chain**: the two cases of `chain-judgments.test.ts` as they were are seen red. As they are, the second passed, and the first ran into its case's limit of 60 s, on a machine at work.

```
node scripts/test-in-electron.mjs test/test_tmp_old_chain-judgments.test.ts test/chain-judgments.test.ts -t "ruling on an inspector's question|asks the judgment at a chain's second finding"
      Tests  3 failed | 1 passed | 68 skipped (72)
```

**S14, with 4.5 s before each turn, for the first of the two alone**, at a 1-minute load of 9: as it was it is seen red, and as it is it passed.

```
node scripts/test-in-electron.mjs test/test_tmp_old_chain-judgments.test.ts test/chain-judgments.test.ts -t "ruling on an inspector's question"
      Tests  1 failed | 1 passed | 70 skipped (72)
```

**S14, with 5.5 s before each turn of a chain**: the case of `daemon-merge-pass-limit.test.ts` as `f3e0dced3` holds it is seen red, and as it is it passed.

```
node scripts/test-in-electron.mjs test/test_tmp_old_daemon-merge-pass-limit.test.ts test/daemon-merge-pass-limit.test.ts -t "says on the pull request that the merge goes to the crafter"
      Tests  1 failed | 1 passed | 10 skipped (12)
```

**S14, with 9 s before each turn of the next daemon's chain**: the case of `chain-branch-name.test.ts` as `cf16ffe99` holds it is seen red, and as it is it passed.

```
node scripts/test-in-electron.mjs test/test_tmp_old_chain-branch-name.test.ts test/test_tmp_new_chain-branch-name.test.ts -t "is committed by the chain of the next daemon where"
      Tests  1 failed | 1 passed | 30 skipped (32)
```

**The two split cases, each against a fault of the app.** With Owlery's decision that the rounds do not converge not read at a start, both cases of the decision are seen red, on the count of such decisions.

```
node scripts/test-in-electron.mjs test/chain-judgments.test.ts -t "settles the round at the next start without|goes on at the next start from the decision in the worktree"
      Tests  2 failed | 35 skipped (37)
```

With a third verdict that cleared not read as one, each of the nine histories is seen red.

```
node scripts/test-in-electron.mjs test/chain-test-runner.test.ts -t "is cleared at the next read once"
      Tests  9 failed | 21 skipped (30)
```

**S14, with the chain held after stage 4 of the first case and stage 10 of the second**, seen red in all four. As they are, the failures read "what comes after stage 4, `ruling`, finished" and "what comes after stage 10, `gate`, finished".

```
node scripts/test-in-electron.mjs test/test_tmp_old_chain-judgments.test.ts test/chain-judgments.test.ts -t "ruling on an inspector's question|asks the judgment at a chain's second finding"
      Tests  4 failed | 68 skipped (72)
```

A copy whose case names `rested` for a chain that stops is seen red with "work item 1's chain ended stopped and not rested" and what the chain says.

**S15, with port 65533**: the four cases as they were are seen red, the first with "options.port should be >= 0 and < 65536. Received type number (65536).", and as they are they passed.

```
node scripts/test-in-electron.mjs test/test_tmp_old_worktree-ports.test.ts test/test_tmp_new_worktree-ports.test.ts -t "skips the block of a port"
      Tests  4 failed | 4 passed | 22 skipped (30)
```

With the probe refusing nothing, the four as they are are seen red (4 failed).

**The files the phase changes, slowed, at `bb615d183`**, 37 of them, `<the 37 files>` being the `*.test.ts` files that the commits of the phase change, those of the base's merge left out. Four cases failed, none of them one mended before the run: the two waits beside the client and the two long cases above.

```
OWLERY_TEST_SLOW=1 OWLERY_TEST_AT_ONCE=3,1 node scripts/test-in-electron.mjs --reporter=verbose <the 37 files>
      Tests  4 failed | 520 passed (524)
```

**The four files those cases stand in, slowed, with the four mended**, at `f38b568b1`. The case of `chain-branch-name.test.ts` failed again, on the thread its own wait held.

```
OWLERY_TEST_SLOW=1 OWLERY_TEST_AT_ONCE=3,1 node scripts/test-in-electron.mjs --reporter=verbose test/chain-judgments.test.ts test/chain-branch-name.test.ts test/chain-session-commits.test.ts test/chain-test-runner.test.ts
      Tests  1 failed | 91 passed (92)
```

**That file slowed, with the case mended**, and the two files of a merge handed over beside it, at `c8964653e`. So each file the phase changes passed whole in its last slowed run. Between the runs, the files that passed in the first changed by no line, and `chain-stages.ts` by the type and the comment of `chainEnds`.

```
OWLERY_TEST_SLOW=1 OWLERY_TEST_AT_ONCE=3,1 node scripts/test-in-electron.mjs --reporter=verbose test/chain-branch-name.test.ts test/daemon-merge-pass-limit.test.ts test/daemon-merge-pass.test.ts
      Tests  32 passed (32)
```

**The other callers of `cut-stages.ts` and `chain-stages.ts`, the three built-app files among them, and six files that read the tests' own text**, at plain speed, at `bb615d183`: `Tests  213 passed (213)`, 28 files.

Cases that drive another program:
- `apps/desktop/test/chain-run-files-live.test.ts` "keeps the names and the reads before the session where the daemon ends while the session runs": the read of the refusal and of the stage, the checkout of the branch and the case's own start, at lines 182 to 186, stand on the daemon's own start of the chain having ended, shown reached by the wait at line 181
- `apps/desktop/test/chain-stage-questions.test.ts` "get their ruling, and the next build its draft": the read of the rest and the start past the hold, at lines 280 and 281, stand on the daemon's own start of the chain having ended, shown reached by the wait at line 279
- `apps/desktop/test/daemon-merge-pass.test.ts` "takes back no merge a person started under way": the reads of the refusal and of the merge, at lines 223 and 224, stand on the daemon's own start of the chain having ended, shown reached by the wait at line 222
- `apps/desktop/test/cut-stages.ts` `ownStartEnded`: the wait those three make
- `apps/desktop/test/daemon-merge-pass.test.ts`, the six cases that take `chainPasses`: the reads of the stages, the commits, the pushed head and the prompts after it stand on the chain's rest, shown reached by that call, at lines 69, 114, 133, 147, 159 and 209; the lists asked for at line 146 stand on the pull request held for its missing check, shown reached by the wait at line 143
- `apps/desktop/test/chain-judgments.test.ts`, the cases that take `chainEnds`: the reads of the stages, the records and the commits after it, and the next start where a case has one, stand on the chain's end, shown reached by that call after each start; no other act or read of a case changed
- `apps/desktop/test/chain-branch-name.test.ts` "is committed by the chain of the next daemon": the read of the commits after the wait stands on the chain's end, shown reached by `chainEnds` over the daemon's store
- The files the count named, listed above, `chain-session-commits.test.ts` among them, and the callers of `cut-stages.ts` `ended` and `ownStartEnded`: each act and read after a mended wait stands on the chain's end that the wait before it stood on, shown reached by `chainEnds`; no other act or read of a case changed
- `apps/desktop/test/chain-stages.ts` `chainPasses` and `chainEnds`: the waits those cases make
- `apps/desktop/test/worktree-stands.test.ts` "ends a commit whose pre-commit hook never ends": the reads of the signals and of the waits before them, at lines 147, 148, 162 and 163, stand on each git having ended, shown reached by the awaited commit at lines 142 and 160
- `apps/desktop/test/worktree-stands.test.ts` "ends the commit under way where the caller's signal fires": the abort at line 228 stands on the hook having started, shown reached by the wait at line 226; the read at line 230 is of a call of this process that the abort makes before it returns; the one at line 233 stands on the commit having ended, shown reached by the awaited commit at line 231
- `apps/desktop/test/daemon-word.test.ts` "ends at its close a commit under way": the close at line 524 stands on the signing program having started, shown reached by the wait at line 521; the read of the signals and the waits, at line 529, stands on the close having ended, shown reached by the awaited close at line 524
- none in `apps/desktop/test/commit-ids.ts`, `apps/desktop/test/commit-ids.test.ts`, `apps/desktop/test/merged-rounds.test.ts`, `apps/desktop/test/chain-command-shared-commits.test.ts`, `apps/desktop/test/chain-test-runner.test.ts`, `apps/desktop/test/pr-check-shared-commits.test.ts`: gits and commands the case itself starts and waits for; `apps/desktop/test/port-claims.test.ts`: a probe of the case's own, and a listen of this process; `apps/desktop/test/worktree-ports.test.ts`: a listen of this process; `apps/desktop/test/signals-sent.ts`: the notes of this process's own calls
