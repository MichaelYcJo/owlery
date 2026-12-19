# Broad gate: 1797642898-gh-stand-ins-note-a-call-before-they-read-its-answer

The gate at bced8bdc1985 ran the typecheck and every test file for the change since origin/release/v0.11.0 at 581a65dd151f: failed in `apps/desktop/test/daemon-restart.test.ts`, `apps/desktop/test/korean-input.test.ts`, `apps/desktop/test/machine-dialog.test.ts`, `apps/desktop/test/menu-dialogs.test.ts`, `apps/desktop/test/settings-budgets.test.ts`, `apps/desktop/test/unsaved-edit-kept.test.ts`. The 1-minute load was 70.11 when the run started and 78.67 when it ended, on 10 cores.
The run at bced8bdc1985 skipped 9 test files whole, so what each reaches stays unrun by this run: `apps/desktop/test/editor-measurement.test.ts`, run by `measure:editors` with `OWLERY_MEASURE_EDITORS=1`; `apps/desktop/test/editor-typed.test.ts`, run by `editors:typed` with `OWLERY_EDITOR_TYPED=1`; `apps/desktop/test/launch.test.ts`, run by `measure:launch` with `OWLERY_MEASURE_LAUNCH=1`; `apps/desktop/test/memory.test.ts`, run by `measure:memory` with `OWLERY_MEASURE_MEMORY=1`; `apps/desktop/test/pane-first-start.test.ts`, run by `pane:first-start` with `OWLERY_PANE_FIRST_START=1`; `apps/desktop/test/pane-memory.test.ts`, run by `pane:memory` with `OWLERY_PANE_MEMORY=1`; `apps/desktop/test/pane-session.test.ts`, run by `pane:run` with `OWLERY_PANE_RUN=1`; `apps/desktop/test/role-session.test.ts`, run by `role:run` with `OWLERY_ROLE_RUN=1`, `role:refusal` with `OWLERY_ROLE_REFUSAL=1`, `role:refusal:inspector` with `OWLERY_ROLE_REFUSAL=inspector`, `role:refusal:crafter` with `OWLERY_ROLE_REFUSAL=crafter`, `role:refusal:crafter:build` with `OWLERY_ROLE_REFUSAL=crafter-build`, `role:refusal:framer` with `OWLERY_ROLE_REFUSAL=framer`, `role:run:framer` with `OWLERY_ROLE_RUN=framer`, `role:run:crafter` with `OWLERY_ROLE_RUN=crafter`, `role:run:cut` with `OWLERY_ROLE_RUN=cut`, `role:run:proofer` with `OWLERY_ROLE_RUN=proofer`; `apps/desktop/test/screenshots.test.ts`, run by `screenshots` with `OWLERY_SCREENSHOTS=1`.

The gate at bced8bdc1985 ran 6 test files again, since the run before failed: passed. The 1-minute load was 78.67 when the run started and 108.27 when it ended, on 10 cores.
The run at bced8bdc1985 skipped no test file whole.

```aicd
run: bced8bdc1 against 581a65dd1
plugin: 0.63.2
```
