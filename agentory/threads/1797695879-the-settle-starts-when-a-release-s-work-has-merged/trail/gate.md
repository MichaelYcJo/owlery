# Broad gate: 1797695879-the-settle-starts-when-a-release-s-work-has-merged

The gate at 558862aa108d ran the typecheck and every test file for the change since origin/release/v0.12.0 at 3ae66377ccf8: failed in `apps/desktop/test/menu-dialogs.test.ts`. The 1-minute load was 10.14 when the run started and 11.40 when it ended, on 10 cores.
The run at 558862aa108d skipped 10 test files whole, so what each reaches stays unrun by this run: `apps/desktop/test/editor-measurement.test.ts`, run by `measure:editors` with `OWLERY_MEASURE_EDITORS=1`; `apps/desktop/test/editor-typed.test.ts`, run by `editors:typed` with `OWLERY_EDITOR_TYPED=1`; `apps/desktop/test/launch.test.ts`, run by `measure:launch` with `OWLERY_MEASURE_LAUNCH=1`; `apps/desktop/test/memory.test.ts`, run by `measure:memory` with `OWLERY_MEASURE_MEMORY=1`; `apps/desktop/test/pane-first-start.test.ts`, run by `pane:first-start` with `OWLERY_PANE_FIRST_START=1`; `apps/desktop/test/pane-memory.test.ts`, run by `pane:memory` with `OWLERY_PANE_MEMORY=1`; `apps/desktop/test/pane-session.test.ts`, run by `pane:run` with `OWLERY_PANE_RUN=1`; `apps/desktop/test/pane-status-line.test.ts`, run by `pane:status-line` with `OWLERY_PANE_STATUS_LINE=1`; `apps/desktop/test/role-session.test.ts`, run by `role:run` with `OWLERY_ROLE_RUN=1`, `role:refusal` with `OWLERY_ROLE_REFUSAL=1`, `role:refusal:inspector` with `OWLERY_ROLE_REFUSAL=inspector`, `role:refusal:crafter` with `OWLERY_ROLE_REFUSAL=crafter`, `role:refusal:crafter:build` with `OWLERY_ROLE_REFUSAL=crafter-build`, `role:refusal:framer` with `OWLERY_ROLE_REFUSAL=framer`, `role:run:framer` with `OWLERY_ROLE_RUN=framer`, `role:run:crafter` with `OWLERY_ROLE_RUN=crafter`, `role:run:cut` with `OWLERY_ROLE_RUN=cut`, `role:run:proofer` with `OWLERY_ROLE_RUN=proofer`; `apps/desktop/test/screenshots.test.ts`, run by `screenshots` with `OWLERY_SCREENSHOTS=1`.

The gate at 558862aa108d ran 1 test file again, since the run before failed: passed, and the gate failed in `apps/desktop/test/menu-dialogs.test.ts`, which the work item's change holds. The 1-minute load was 11.40 when the run started and 12.52 when it ended, on 10 cores.
The run at 558862aa108d skipped no test file whole.

The gate at ff9af7e88202 ran the typecheck and 3 test files for the change since its last run at 558862aa108d: passed. The 1-minute load was 31.25 when the run started and 18.01 when it ended, on 10 cores.
The run at ff9af7e88202 skipped no test file whole.

```aicd
run: ff9af7e88 against 3ae66377c
plugin: 0.63.3
```
