# Closing memo: 1795974793-the-cases-that-failed-under-a-run-wait-for-what-they-read

## Not verified

| Item | Who must answer |
|---|---|
| Phase 1: the built-app files that read the changed helpers, directly or through `test/launch.ts` and `test/memory.ts`, under `OWLERY_BACKGROUND=1 pnpm run test:app`, which `frame/plan.md` *Phases* row 1 names. The crafter's spawn left that run to the broad gate | the orchestrator's broad gate |
| Phase 1: whether `daemon-work-items.test.ts` *lists after a restart the work items made before it …* reads a branch its first daemon made before the close, which one run of 15 under load showed (`trail/phases/phase-1.md`). Phase 2 does not decide it, and no phase of the plan names it | the orchestrator, whether a phase or an issue takes it |
| Phase 1: the whole suite and the repository-wide typecheck over the phase's commit. The phase ran its unit-layer readers and typechecked the files it changed alone | the orchestrator's broad gate |

## Not done

- **The retry of `apps/desktop/test/daemon-word.test.ts:1090`** (`rmSync` with `maxRetries: 10, retryDelay: 50`, in `holdingShell`) stays. Its writer is the stand-in for a pane's shell, whose trap writes `end` 200 ms after the signal the close sends (`Daemon#close` kills each pane and does not wait for it), and neither *Scope* item 1 nor item 2 reaches a pane's process. Routing it through `removeFolder` would turn a writer the frame keeps into a failure. Whether the close waits for its panes, or `frame/design.md`'s rule for `docs/testing.md` *Waits* names this removal, is the framer's fold (`trail/phases/phase-1.md`).
- **The removals of a daemon that runs in a process of its own** stay plain: `test/built-app.ts`'s removals of `userData`, and those of `role-bundle.test.ts`, `daemon-restart.test.ts`, `daemon-client.test.ts`, `launch.ts` and `launch.test.ts`. Their daemon is ended by a signal and the harness waits until its process is gone, *Scope* item 2 changes no such close, and every file but `daemon-client.test.ts` is of the layer `app`, whose run is the broad gate's here.
