# Closing memo: 1795922973-the-questions-of-a-work-item-have-a-screen

## Not verified

| Item | Who must answer |
|---|---|
| Phase 1's built-app files, `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop`, which `frame/plan.md` row 1 names because the phase changes the daemon the built app runs; the phase's spawn excluded the run | the orchestrator, at the broad gate |
| Phase 1's whole suite and the typecheck of the whole tree: each test file that reads `daemon.ts`, `chain.ts`, `shared/protocol.ts` or `repositories.ts` and is not among those `trail/phases/phase-1.md` *The phase boundary* lists, and each file the merge of `release/v0.3.0` at `9d83af3f` changed | the orchestrator, at the broad gate |
| Phase 2's built-app files, `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop`, which `frame/plan.md` row 2 names; the phase's spawn excluded the run. `test/work-item-form.test.ts` creates a work item from an issue in the built app, and its creation's commit now holds `decisions.md` | the orchestrator, at the broad gate |
| Phase 2's whole suite and the typecheck of the whole tree: each test file that reads `daemon.ts`, `chain.ts` or `stage-records.ts` and is not among those `trail/phases/phase-2.md` *The phase boundary* lists | the orchestrator, at the broad gate |
| Phase 3's built-app files, `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop`, which `frame/plan.md` row 3 names; the phase's spawn excluded the run. Every built-app file loads the window this phase changed, and `trail/phases/phase-3.md` *The phase boundary* names the three the phase ran alone | the orchestrator, at the broad gate |
| Phase 3's whole suite and the typecheck of the whole tree: each test file that reads `daemon.ts`, `chain.ts`, `stage-records.ts`, `chain-command.ts` or a file of `src/renderer/` and is not among those `trail/phases/phase-3.md` *The phase boundary* lists | the orchestrator, at the broad gate |

## Not done

- **`answerBatch`'s checks and its writes are not one act across the worktrees.** It checks every answer and every worktree before it writes any, and each write checks its record again in the worktree's turn. A word another client writes into one of the worktrees between the two can refuse a later work item's write after an earlier one's was written. Holding every worktree of a request across its writes would make `personWrote` take several worktrees' turns at once, and no message asks for that yet.
- **A request's second "Send answers" before the daemon has answered is held by no case.** `renderer/question-screen.ts#sendAnswers` sends nothing for a request whose `answerBatch` is on its way, as the park's form does, and the daemon refuses a question it no longer holds open. No case presses twice within the daemon's answer, which takes a few milliseconds in the built app, so a case would race the daemon and pass or fail by its timing.
