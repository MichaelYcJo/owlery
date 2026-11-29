# Closing memo: 1795922973-the-questions-of-a-work-item-have-a-screen

## Not verified

| Item | Who must answer |
|---|---|
| Phase 1's built-app files, `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop`, which `frame/plan.md` row 1 names because the phase changes the daemon the built app runs; the phase's spawn excluded the run | the orchestrator, at the broad gate |
| Phase 1's whole suite and the typecheck of the whole tree: each test file that reads `daemon.ts`, `chain.ts`, `shared/protocol.ts` or `repositories.ts` and is not among those `trail/phases/phase-1.md` *The phase boundary* lists, and each file the merge of `release/v0.3.0` at `9d83af3f` changed | the orchestrator, at the broad gate |

## Not done

- **The creation gives no request yet.** Phase 1 built the store's `request`, its count and `RepositoryStore#newRequest`, and no creation calls them. The creation is rewritten by phase 2, which writes the batch in its commit, and by phase 4, which hands over several issues. Setting the request of a work item made from one issue is left to phase 2, the first phase that changes the creation.
- **A request that is not ready holds none of its work items.** `Daemon#whyNoChain` refuses a start only while a question of the batch stands open, in the work item or another of its request, as *Scope* item 4 says. A work item with `batch: none` can start while another of its request is still being framed. Refusing every start of a request that is not ready would also refuse the frame stage of the work items still framing, since #52 runs the frame from a start. `trail/phases/phase-1.md` names it for the framer.
- **`answerBatch`'s checks and its writes are not one act across the worktrees.** It checks every answer and every worktree before it writes any, and each write checks its record again in the worktree's turn. A word another client writes into one of the worktrees between the two can refuse a later work item's write after an earlier one's was written. Holding every worktree of a request across its writes would make `personWrote` take several worktrees' turns at once, and no message asks for that yet.
- **The window still answers a question of the batch as a park until phase 3.** `renderer/view.ts#parkedWith` and the view's answer form read every open question, and the daemon now refuses a question of the batch in `answerQuestions`. No record holds a question of the batch until phase 2 writes one, and phase 3 narrows the window's readers (*Scope* items 6 and 7).
