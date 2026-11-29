# Closing memo: 1795922973-the-questions-of-a-work-item-have-a-screen

## Not verified

| Item | Who must answer |
|---|---|
| Phase 1's built-app files, `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop`, which `frame/plan.md` row 1 names because the phase changes the daemon the built app runs; the phase's spawn excluded the run | the orchestrator, at the broad gate |
| Phase 1's whole suite and the typecheck of the whole tree: each test file that reads `daemon.ts`, `chain.ts`, `shared/protocol.ts` or `repositories.ts` and is not among those `trail/phases/phase-1.md` *The phase boundary* lists, and each file the merge of `release/v0.3.0` at `9d83af3f` changed | the orchestrator, at the broad gate |
| Phase 2's built-app files, `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop`, which `frame/plan.md` row 2 names; the phase's spawn excluded the run. `test/work-item-form.test.ts` creates a work item from an issue in the built app, and its creation's commit now holds `decisions.md` | the orchestrator, at the broad gate |
| Phase 2's whole suite and the typecheck of the whole tree: each test file that reads `daemon.ts`, `chain.ts` or `stage-records.ts` and is not among those `trail/phases/phase-2.md` *The phase boundary* lists | the orchestrator, at the broad gate |

## Not done

- **A work item that can write no batch stops at each start while another work item of its request stands.** `Daemon#runChain` stops it before its round with `NO_BATCH_STOPS`, so it leaves its request and the rest goes on (*Scope* item 4). A person's next start puts it back in its request while it runs, and its records still owe no step that writes a batch, so it stops again, until the others are archived. Its records reach that state where a person's edit took the routing's `route` block out before the judgment, or where a picked branch's routing holds a `route` block judged before. Letting a person's start run it would let its build come before its request's answers, which the issue's *Done when* refuses, and no message says that a person's start means "go on without the request". `trail/phases/phase-2.md` names it for the framer.
- **`answerBatch`'s checks and its writes are not one act across the worktrees.** It checks every answer and every worktree before it writes any, and each write checks its record again in the worktree's turn. A word another client writes into one of the worktrees between the two can refuse a later work item's write after an earlier one's was written. Holding every worktree of a request across its writes would make `personWrote` take several worktrees' turns at once, and no message asks for that yet.
- **The window still answers a question of the batch as a park until phase 3.** `renderer/view.ts#parkedWith` and the view's answer form read every open question, and the daemon now refuses a question of the batch in `answerQuestions`. From phase 2 on, the judgment of a route left to the orchestrator and the frame write questions of the batch, so until phase 3 narrows the window's readers (*Scope* items 6 and 7) the view draws such a question as a park, and its "Send answers" is refused.
