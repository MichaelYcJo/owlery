# Broad gate: 1797642904-a-broad-gates-record-does-not-say-which-files-it-skipped

The gate at 8ed18adac92b ran the typecheck and every test file for the change since origin/release/v0.11.0 at 13a46341dc37: failed in `apps/desktop/test/draft-releases-view.test.ts`. The 1-minute load was 295.28 when the run started and 13.88 when it ended, on 10 cores.
The run at 8ed18adac92b skipped 9 test files whole, so what each reaches stays unrun by this run: `apps/desktop/test/editor-measurement.test.ts`, run by `measure:editors` with `OWLERY_MEASURE_EDITORS=1`; `apps/desktop/test/editor-typed.test.ts`, run by `editors:typed` with `OWLERY_EDITOR_TYPED=1`; `apps/desktop/test/launch.test.ts`, run by `measure:launch` with `OWLERY_MEASURE_LAUNCH=1`; `apps/desktop/test/memory.test.ts`, run by `measure:memory` with `OWLERY_MEASURE_MEMORY=1`; `apps/desktop/test/pane-first-start.test.ts`, run by `pane:first-start` with `OWLERY_PANE_FIRST_START=1`; `apps/desktop/test/pane-memory.test.ts`, run by `pane:memory` with `OWLERY_PANE_MEMORY=1`; `apps/desktop/test/pane-session.test.ts`, run by `pane:run` with `OWLERY_PANE_RUN=1`; `apps/desktop/test/role-session.test.ts`, run by `role:run` with `OWLERY_ROLE_RUN=1`, `role:refusal` with `OWLERY_ROLE_REFUSAL=1`, `role:refusal:inspector` with `OWLERY_ROLE_REFUSAL=inspector`, `role:refusal:crafter` with `OWLERY_ROLE_REFUSAL=crafter`, `role:refusal:crafter:build` with `OWLERY_ROLE_REFUSAL=crafter-build`, `role:refusal:framer` with `OWLERY_ROLE_REFUSAL=framer`, `role:run:framer` with `OWLERY_ROLE_RUN=framer`, `role:run:crafter` with `OWLERY_ROLE_RUN=crafter`, `role:run:cut` with `OWLERY_ROLE_RUN=cut`, `role:run:proofer` with `OWLERY_ROLE_RUN=proofer`; `apps/desktop/test/screenshots.test.ts`, run by `screenshots` with `OWLERY_SCREENSHOTS=1`.

The gate at 8ed18adac92b ran 1 test file again, since the run before failed: passed. The 1-minute load was 13.88 when the run started and 15.35 when it ended, on 10 cores.
The run at 8ed18adac92b skipped no test file whole.

```aicd
run: 8ed18adac against 13a46341d
plugin: 0.63.2
```
