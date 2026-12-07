# Closing memo: 1796625299-the-suite-tests-nearly-everything-through-a-running-daemon-or-app

## Not verified

| Item | Who must answer |
|---|---|
| Row R1 on the real path, for part 6 of the issue: this work item's first broad gate, `node scripts/gate.mjs` from the repository's top, runs the typecheck and every test file, writes H2's line with `every test file` into this work item's `trail/gate.md`, and starts no slowed run. Phase 1 ran the gate only over stand-in repositories (`apps/desktop/test/gate-course.test.ts`, `apps/desktop/test/repository-gate.test.ts`). | The orchestrator, which takes the broad gate, as `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* states. |
| Rows R2, R5 and R6 on the real path: a gate of this work item that follows its first reads its last run from the line that gate wrote, runs the files that read the change since it with the files that line failed in, runs the files that failed once more, and fails where the work item's change holds one of them. Where no second gate of this work item comes, they stay unverified here. | The orchestrator, at the first work item whose gate follows another, as `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* states. |
| The whole suite at the head of phase 1. The listing names every test file for the phase's change, through `scripts/suite-reads.mjs` and the comments of `apps/desktop/test/slowed-process.ts`, `apps/desktop/test/slowed-page.ts` and `apps/desktop/scripts/state-bound.mjs`. The phase ran 9 of those files and the slowed run of the 5 `process` files it changed, and no whole run; `trail/phases/phase-1.md` gives the grounds. | The orchestrator, by the broad gate, as `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* states. |
| Row R14 on the real path: this work item's first broad gate runs every test file under the configuration and the launcher of phase 2, and the sum of its file times over its span, read against H4's count and against the load in H2's line, shows whether the layers `logic`, `process` and `pty` held that count of files at once. Phase 2 read the count only from the configuration's projects (`apps/desktop/test/layers.test.ts`) and ran no whole run. | The orchestrator, which takes the broad gate and reads its run, as `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* states. |
| Row R10 on the real path: a run of one test file that an agent starts while a broad gate runs starts beside the gate where a slot is free, and says which runs hold the slots it waits for where none is. Phase 2 showed both only with launchers over a stand-in for Electron, on ports of the case's own (`apps/desktop/test/suite-turn.test.ts`). Where the run of this work item shows neither, it stays unverified on the real path. | The orchestrator, as `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* states. |

## Not done

nothing
