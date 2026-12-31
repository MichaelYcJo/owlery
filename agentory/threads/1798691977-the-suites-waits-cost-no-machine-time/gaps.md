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

## Not done

- **Runs that stand suspended at the front of the line hold up each start behind them by about 2 seconds for each of them**, counted from the time the run before leaves the line. At the base the runs behind asked all of them at once and knew already. Taking it away means asking runs farther ahead than the nearest, which *Scope* item 7 ends.
- **A run that could not ask a held port for 2 minutes goes past its holder.** In the line it then can start before a run that came earlier, and where it needs that holder's slots it starts without its own and says so. Waiting on for as long as the port is held would let an error that stays hold every run up. The 2 minutes count anew for the line, the turn and the slots, and a reading can add 10 seconds to each.
- **A holder that answered once, was then suspended, and can no longer be asked is waited for until it goes on, ends, or can be asked again.** The connection the run keeps to it says that it still stands there, and only a question that arrives tells a suspended one. It takes a suspension and an error that stays at one time.
- **A connection that is reset, or closed with no line, still reads as a holder that is ending where the run has no line from that holder yet**, as at the base. A run that lives and gives such an end, as one that has no file descriptor left could, is then passed in the line; a slot it holds is not taken, since the port stays bound. A run that gave its line first and resets the later questions was passed at the base, and is waited for now until its first connection ends.
- **A run that is held still for more than 22 seconds in every 2 minutes, while its error at a port stays, waits on for as long as both last.** A break in its questions begins the 2 minutes anew, so that a question asked long ago counts for nothing. It costs waiting alone. Read, and reckoned on the clock by itself: no wait of the launcher's own length, over 2 minutes, was run.
- **A run says once that it cannot ask a port, and that one sentence stands for every port.** It names the first such port and its error. A second port that cannot be asked, or another error, is not named, unless the run starts without its slots for it. Naming each would write up to a line for each place while the ports are used up.
- **A run of a worktree whose launcher does not hold this work asks the whole line as before**, until its branch merges the base. The two kinds keep one order.
