# Closing memo: 1798691977-the-suites-waits-cost-no-machine-time

## Not verified

```aicd
unverified: 1
item: The suite over this change, each test file that reads `apps/desktop/test/waits.ts`, `apps/desktop/test/chain-run.ts` or `apps/desktop/test/chain-stages.ts` and is not named in the Verified by cells of phases 1 and 2 among them, with the repository-wide typecheck
answerer: the broad run: the orchestrator
state: open
```

```aicd
unverified: 2
item: S7 and #2221's third promise: the files that wait on a chain, and the five that read git in a wait, pass slowed beside other work. In `apps/desktop`, for each of the eight parts listed under this block: `OWLERY_TEST_SLOW=1 OWLERY_TEST_AT_ONCE=3,1 node scripts/test-in-electron.mjs --reporter=verbose <the part's files>`, then each failed file once more alone. Bound: 150 minutes in all and 20 for a part, the wait for slots not counted; a part that ends at its bound is named here. The run also answers Q2 of `frame/questions.md`: a case that comes to its limit of 60 s is named with its time
answerer: before the preflight: the orchestrator, by `skills/implement/before-the-preflight.md` *Orchestrator: the runs on the real path*
state: open
```

The parts of row 2, the files as `git grep -lF '.chain(' -- 'apps/desktop/test/*.test.ts'` printed them at `2ad633a83` with the five of #2221's item 3, one part a line:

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

nothing
