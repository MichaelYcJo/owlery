# Closing memo: 1796625299-the-suite-tests-nearly-everything-through-a-running-daemon-or-app

## Not verified

| Item | Who must answer |
|---|---|
| Row R1 on the real path, for part 6 of the issue: this work item's first broad gate, `node scripts/gate.mjs` from the repository's top, runs the typecheck and every test file, writes H2's line with `every test file` into this work item's `trail/gate.md`, and starts no slowed run. Phase 1 ran the gate only over stand-in repositories (`apps/desktop/test/gate-course.test.ts`, `apps/desktop/test/repository-gate.test.ts`). | The orchestrator, which takes the broad gate, as `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* states. |
| Rows R2, R5 and R6 on the real path: a gate of this work item that follows its first reads its last run from the line that gate wrote, runs the files that read the change since it with the files that line failed in, runs the files that failed once more, and fails where the work item's change holds one of them. Where no second gate of this work item comes, they stay unverified here. | The orchestrator, at the first work item whose gate follows another, as `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* states. |
| The whole suite at the head of phase 1. The listing names every test file for the phase's change, through `scripts/suite-reads.mjs` and the comments of `apps/desktop/test/slowed-process.ts`, `apps/desktop/test/slowed-page.ts` and `apps/desktop/scripts/state-bound.mjs`. The phase ran 9 of those files and the slowed run of the 5 `process` files it changed, and no whole run; `trail/phases/phase-1.md` gives the grounds. | The orchestrator, by the broad gate, as `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* states. |

## Not done

nothing
