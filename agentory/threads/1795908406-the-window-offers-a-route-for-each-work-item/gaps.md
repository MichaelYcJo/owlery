# Closing memo: 1795908406-the-window-offers-a-route-for-each-work-item

## Not verified

| Item | Who must answer |
|---|---|
| Phase 1: the whole unit suite, the typecheck of the whole app and the broad gate, over `decision-record.ts` and `daemon.ts`, which most of the suite imports. Of the test files that import them, phase 1 ran `pr-check.test.ts`, `decision-record.test.ts`, `records-migration.test.ts`, `inspection-sheet-records.test.ts`, `chain-pull-request.test.ts` and `chain.test.ts` | the orchestrator, at the broad gate |
| Phase 1: the built-app files, which `docs/testing.md` *The runs of a work item* owes once at the end of a phase that changed what the built app is built from, as `decision-record.ts` and `daemon.ts` are. The spawn of phase 1 withheld `test:app` from the crafter | the orchestrator, by `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop` in its turn, or at the broad gate |
| Phase 2: the whole unit suite, the typecheck of the whole app and the broad gate, over `chain.ts`, `daemon.ts`, `chain-command.ts`, `stage-records.ts`, `inspection-state.ts` and `shared/protocol.ts`, which most of the suite imports. Of the test files that import them, phase 2 ran `chain.test.ts`, `chain-judgments.test.ts`, `chain-inspection.test.ts`, `chain-pull-request.test.ts`, `chain-gate.test.ts`, `daemon-inbox.test.ts`, `heavy-run.test.ts`, `chain-command.test.ts`, `inspection-state.test.ts`, `inspection-sheet-records.test.ts` and `role-bundle.test.ts` | the orchestrator, at the broad gate |
| Phase 2: the built-app files other than `role-bundle.test.ts`, which `docs/testing.md` *The runs of a work item* owes once at the end of a phase that changed what the built app is built from, as the modules above are. Among them, `decisions-and-questions.test.ts` holds a `git show` in a worktree with `heldGit`, and the order now makes one more `git show` there at each step (`trail/phases/phase-2.md` item 9). The spawn of phase 2 withheld `test:app` from the crafter | the orchestrator, by `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop` in its turn, or at the broad gate |

## Not done

nothing
