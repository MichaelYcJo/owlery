# Closing memo: 1798691977-the-suites-waits-cost-no-machine-time

## Not verified

```aicd
unverified: 1
item: The suite over this change, each test file that reads `apps/desktop/test/waits.ts`, `apps/desktop/test/chain-run.ts`, `apps/desktop/test/chain-stages.ts` or `apps/desktop/test/daemon-run.ts` and is not named in the Verified by cells of phases 1 and 2 among them, with the repository-wide typecheck
answerer: the broad run: the orchestrator
state: closed
closure: ran `agentic gate` at `dbc9903ee17964d05e157213c9ff65c60c667447`: exit 0, as `trail/gate.md` says
```

```aicd
unverified: 2
item: S7 and #2221's third promise: the files that wait on a chain, and the five that read git in a wait, pass slowed beside other work. In `apps/desktop`, for each part listed under this block: `OWLERY_TEST_SLOW=1 OWLERY_TEST_AT_ONCE=3,1 node scripts/test-in-electron.mjs --reporter=verbose <the part's files>`, then each failed file once more alone. Bound: 150 minutes in all and 20 for a part, the wait for slots not counted; a part that ends at its bound is named here. What ran on 2026-12-31 at `7bfc82e4d`: the eight parts, 13 to 15 minutes at most for a part and 86 in all; 1,183 of 1,186 cases passed, and three came to their limit of 60 s with the chain still at work (Q2 of `frame/questions.md`). The same command then ran once over the 29 files under `Left` below, whose waits or cases the fix pass of round 1 changed, with the tests of `40f56259c`: 389 of 392 cases passed, no wait gave up, and three others came to 60 s with the chain still at work, two of `chain-stage-cut.test.ts` and one of `daemon-release-hold.test.ts`. They are split or shorter in `9364addb3`, where these two files ran slowed once more, each by itself: 20 of 20 cases passed, the longest in 19.9 s
answerer: before the preflight: the orchestrator, by `skills/implement/before-the-preflight.md` *Orchestrator: the runs on the real path*
state: closed
closure: ran `OWLERY_TEST_SLOW=1 OWLERY_TEST_AT_ONCE=3,1 node scripts/test-in-electron.mjs --reporter=verbose` at `ed425af23`: over the parts this row names, the eight earlier ones at the commit it names, on 2026-12-31. The orchestrator read the logs of all eleven parts. No wait gave up in any of them. Six cases came to the case's own limit of 60 s while their chain still stepped, each beside its files' others, and each is split or shorter now; the two files of the last three ran slowed once more by themselves at `9364addb3`, 20 of 20.
```

```aicd
unverified: 3
item: The whole suite and the typecheck over the tree, with the change to the line's module
answerer: the broad run
state: closed
closure: ran `agentic gate` at `101e39d9aed0022f02a0a16c965a5f2a24c61105`: exit 0, as `trail/gate.md` says, which names the 18 files it skipped whole, each with the command that runs it
```

Left of row 2, the test files whose waits or cases the fix pass of round 1 changed, themselves or through `cut-daemon-run.ts` and `stay-merges.ts`, one part a line:

```
test/chain-failed-questions.test.ts test/chain-judgment-cut.test.ts test/chain-resume.test.ts test/chain-session-records.test.ts test/chain-stage-refused.test.ts test/daemon-bring-up.test.ts test/daemon-merge-pass-limit.test.ts test/daemon-pull-request-chain-run.test.ts test/daemon-stay-answered.test.ts test/daemon-stay-offline.test.ts
test/chain-failed-steps.test.ts test/chain-merged-by-hand.test.ts test/chain-route-left.test.ts test/chain-stage-cut.test.ts test/chain-start.test.ts test/daemon-gate.test.ts test/daemon-notices-run.test.ts test/daemon-release-hold.test.ts test/daemon-stay-limit.test.ts test/daemon-stay-persons.test.ts
test/chain-gate.test.ts test/chain-merged-meanwhile.test.ts test/chain-run-steps.test.ts test/chain-stage-questions.test.ts test/chain-word-during-build.test.ts test/daemon-issue-done.test.ts test/daemon-prerequisites.test.ts test/daemon-releases.test.ts test/daemon-stay-merge.test.ts
```

The parts of row 2 that ran, the files as `git grep -lF '.chain(' -- 'apps/desktop/test/*.test.ts'` printed them at `2ad633a83` with the five of #2221's item 3, one part a line:

```
test/chain-branch-name.test.ts test/chain-gate-failures.test.ts test/chain-inspection-cut.test.ts test/chain-merged-by-hand.test.ts test/chain-resume.test.ts test/chain-session-away.test.ts test/chain-start-beside.test.ts test/cut-files-merge.test.ts test/daemon-merge-leaves.test.ts test/daemon-prerequisites.test.ts test/daemon-usage-hold.test.ts test/pull-request-send.test.ts
test/chain-build-cut.test.ts test/chain-gate-leftovers.test.ts test/chain-inspection.test.ts test/chain-merged-meanwhile.test.ts test/chain-reversal-answers.test.ts test/chain-session-commits.test.ts test/chain-start-stopped.test.ts test/daemon-branch-follow.test.ts test/daemon-merge-pass-left.test.ts test/daemon-pull-request-chain-run.test.ts test/daemon-wait-stop.test.ts test/shot-links-stage.test.ts
test/chain-build.test.ts test/chain-gate-where.test.ts test/chain-judgment-cut.test.ts test/chain-no-request.test.ts test/chain-role-signing.test.ts test/chain-session-records.test.ts test/chain-start.test.ts test/daemon-branch-name.test.ts test/daemon-merge-pass-limit.test.ts test/daemon-pull-request-retry.test.ts test/daemon-wait-word.test.ts test/test-runner-merge.test.ts
test/chain-cut-files.test.ts test/chain-gate.test.ts test/chain-judgments-route.test.ts test/chain-pane.test.ts test/chain-route-change.test.ts test/chain-stage-cut-worktree.test.ts test/chain-store.test.ts test/daemon-bring-up.test.ts test/daemon-merge-pass.test.ts test/daemon-release-hold.test.ts test/disk-hold.test.ts test/view-line.test.ts
test/chain-failed-questions.test.ts test/chain-handover-cut.test.ts test/chain-judgments.test.ts test/chain-pull-request-fork.test.ts test/chain-route-left.test.ts test/chain-stage-cut.test.ts test/chain-usage-hold.test.ts test/daemon-budgets.test.ts test/daemon-merge-pull-request.test.ts test/daemon-role-sessions-stopped.test.ts test/line-state.test.ts test/watch-run-checks.test.ts
test/chain-failed-steps.test.ts test/chain-handover-models.test.ts test/chain-left-steps.test.ts test/chain-pull-request-merge.test.ts test/chain-run-bounds.test.ts test/chain-stage-questions.test.ts test/chain-word-during-build.test.ts test/daemon-gate.test.ts test/daemon-new-inspection.test.ts test/daemon-stage-turn.test.ts test/merge-ask.test.ts
test/chain-frame-cut.test.ts test/chain-handover-pane.test.ts test/chain-memo.test.ts test/chain-pull-request.test.ts test/chain-run-files.test.ts test/chain-stage-recorded.test.ts test/chain-workflow.test.ts test/daemon-hand-save.test.ts test/daemon-odd-base.test.ts test/daemon-stay.test.ts test/pr-check-body.test.ts
test/chain-frame.test.ts test/chain-handover.test.ts test/chain-merge-cut.test.ts test/chain-restart.test.ts test/chain-run-steps.test.ts test/chain-stage-refused.test.ts test/comment-stages.test.ts test/daemon-loose-records.test.ts test/daemon-open-pull-request.test.ts test/daemon-unruled-questions.test.ts test/pr-check.test.ts
```

```aicd
unverified: 4
item: A run of one test file starts beside a wide run that waits, with this branch's launcher on the machine's own ports (S8 of #2223)
answerer: before the preflight: the orchestrator, under skills/implement/before-the-preflight.md *Orchestrator: the runs on the real path*. In apps/desktop of a checkout of the branch, on a Mac of 10 cores, with OWLERY_BACKGROUND=1 set for each: (1) start 'node scripts/test-in-electron.mjs --all --project pty', which asks 7 slots, and wait until vitest prints a file; (2) start the same words again and wait until it says that it waits for 7 of the machine's 10 slots; (3) start 'node scripts/test-in-electron.mjs test/suite-ended-runs.test.ts', which asks one. The promise holds where the third says that it takes 1 of the machine's 10 slots that --project pty does not need, runs its cases before the second prints a file, and the second prints one only after the first has ended. The second can be ended then with SIGTERM to its launcher. Bound: 30 minutes. Stages: the wait for the first run's slots, the three starts, their ends. Limits outside the repository: the Mac's 10 cores, and the runs of other sessions, since nobody passes a waiting run of an older launcher, so none of them may stand in the line as the third starts
state: closed
closure: ran `node scripts/test-in-electron.mjs test/suite-ended-runs.test.ts` at `94ec31e9d5038a8963d85caedbcf399729734ab0`: beside `node scripts/test-in-electron.mjs --all --project pty` twice, with OWLERY_BACKGROUND=1, on 2027-01-01 from 09:59 to 10:03, other worktrees' small runs holding slots meanwhile. The first wide run held 7 slots. The second said that it waits for 7 of the machine's 10 slots, and started after 75 s, when the first had ended. The run of one file came 2.6 s after the second, said that it takes 1 of the 10 slots that the second does not need, started after 51 s, about 21 s before the second, and passed its 14 cases. It waited those 51 s because no slot stood free. Not read: whether its first case ended before the second wide run printed a file
```

```aicd
unverified: 5
item: The whole suite and the typecheck over the tree, with the spare slots of the launcher
answerer: the broad run: the orchestrator
state: closed
closure: ran `agentic gate` at `aff076b3f45219ef039da8c7c5c447ad230aaa37`: exit 0, as `trail/gate.md` says, which names the 18 files it skipped whole, each with the command that runs it
```

## Not done

- **Runs that stand suspended at the front of the line hold up each start behind them by about 2 seconds for each of them**, counted from the time the run before leaves the line. At the base the runs behind asked all of them at once and knew already. Taking it away means asking runs farther ahead than the nearest, which *Scope* item 7 ends.
- **A run that could not ask a held port for 2 minutes goes past its holder.** In the line it then can start before a run that came earlier, and where it needs that holder's slots it starts without its own and says so. Waiting on for as long as the port is held would let an error that stays hold every run up. The 2 minutes count anew for the line, the turn and the slots, and a reading can add 10 seconds to each.
- **A holder that answered once, was then suspended, and can no longer be asked is waited for until it goes on, ends, or can be asked again.** The connection the run keeps to it says that it still stands there, and only a question that arrives tells a suspended one. It takes a suspension and an error that stays at one time.
- **A connection that is reset, or closed with no line, still reads as a holder that is ending where the run has no line from that holder yet**, as at the base. A run that lives and gives such an end, as one that has no file descriptor left could, is then passed in the line; a slot it holds is not taken, since the port stays bound. A run that gave its line first and resets the later questions was passed at the base, and is waited for now until its first connection ends.
- **A run that is held still for more than 22 seconds in every 2 minutes, while its error at a port stays, waits on for as long as both last.** A break in its questions begins the 2 minutes anew, so that a question asked long ago counts for nothing. It costs waiting alone. Read, and reckoned on the clock by itself: no wait of the launcher's own length, over 2 minutes, was run.
- **A run says once that it cannot ask a port, and that one sentence stands for every port.** It names the first such port and its error. A second port that cannot be asked, or another error, is not named, unless the run starts without its slots for it. Naming each would write up to a line for each place while the ports are used up.
- **A run that waits for the system to have room for a bind waits 2 minutes in all, over its whole wait.** A shortage that comes back after those starts it without its slots at once, as at the base. A run with the turn keeps the turn meanwhile, and names no spare slot where it had not chosen yet, so the runs behind it wait with it. A run that finds no place of the line for the shortage waits with none, so one that came later can go before it.
- **A run of a worktree whose launcher does not hold this work asks the whole line as before**, until its branch merges the base. It names no spare slot and takes none, and nobody passes it while it waits, since it does not say how many slots it asks. So a small run waits as before wherever such a run holds the turn or stands ahead of it. In the mixes of three builds in `trail/phases/phase-3.md` 3 of 170 runs started past the run with the turn, and 100 of 310 did with this work's launchers alone.
- **A wide run can wait longer than before, up to the bound of S9**, where only small runs hold slots and some stand free: later small runs take the free ones it could have started on. `trail/phases/phase-3.md` has a scene of it, 32.5 s in place of 10.5 s. Keeping the free slots first would end it, and would make the small runs wait beside free slots, which #2223 asks to end.
- **A small run that arrives before the wide run has chosen its slots waits for its next reading**, about 10 s later at most, since the line of the holder names no spare slot until then. The wide run chooses once it has read who holds the slots, which a holder that gives no line can make take 2 s. H2 allows it: a waiting run reads the names and is not told of new ones.
- **Runs that each ask several slots can keep each other from the spare ones for a reading or more**, 10 s each, since a run that gets only some of them lets them go. The turn still comes to each in its order.
- **A run that went past a suspended holder of the turn has no turn, so it names no spare slot.** The runs behind it wait until it has its slots, as before. Where that holder goes on, two runs take slots at one time, and the one without the turn can take one that the holder kept. The holder then waits for that run too. It takes a suspension of the run that holds the turn, and one run for each such suspension can do it.
- **A run suspended farther ahead in the line than the nearest one is taken for one that waits until it is found.** Where it may ask every slot, the runs behind it start on no spare slot until the runs between have left and it has been asked.
