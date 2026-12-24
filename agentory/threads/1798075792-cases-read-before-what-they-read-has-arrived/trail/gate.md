# Broad gate: 1798075792-cases-read-before-what-they-read-has-arrived

The gate at 00a13cf997c6 ran the typecheck and every test file for the change since origin/release/next at 52b3ac93bcef: passed. The 1-minute load was 42.77 when the run started and 5.09 when it ended, on 12 cores.
The run at 00a13cf997c6 skipped 17 test files whole, so what each reaches stays unrun by this run: `apps/desktop/test/editor-measurement.test.ts`, run by `measure:editors` with `OWLERY_MEASURE_EDITORS=1`; `apps/desktop/test/editor-typed.test.ts`, run by `editors:typed` with `OWLERY_EDITOR_TYPED=1`; `apps/desktop/test/launch.test.ts`, run by `measure:launch` with `OWLERY_MEASURE_LAUNCH=1`; `apps/desktop/test/memory.test.ts`, run by `measure:memory` with `OWLERY_MEASURE_MEMORY=1`; `apps/desktop/test/pane-first-start.test.ts`, run by `pane:first-start` with `OWLERY_PANE_FIRST_START=1`; `apps/desktop/test/pane-memory.test.ts`, run by `pane:memory` with `OWLERY_PANE_MEMORY=1`; `apps/desktop/test/pane-session.test.ts`, run by `pane:run` with `OWLERY_PANE_RUN=1`; `apps/desktop/test/pane-status-line.test.ts`, run by `pane:status-line` with `OWLERY_PANE_STATUS_LINE=1`; `apps/desktop/test/role-session-merge.test.ts`, run by `role:run:merge` with `OWLERY_ROLE_RUN=merge`; `apps/desktop/test/role-session-proposal-dialog.test.ts`, run by `role:run:proposal-dialog` with `OWLERY_ROLE_RUN=proposal-dialog`; `apps/desktop/test/role-session-proposal.test.ts`, run by `role:run:proposal` with `OWLERY_ROLE_RUN=proposal`; `apps/desktop/test/role-session-release-number.test.ts`, run by `role:run:release-number` with `OWLERY_ROLE_RUN=release-number`; `apps/desktop/test/role-session-resume.test.ts`, run by `role:refusal:resume` with `OWLERY_ROLE_REFUSAL=resume`; `apps/desktop/test/role-session-settle.test.ts`, run by `role:run:settle` with `OWLERY_ROLE_RUN=settle`; `apps/desktop/test/role-session-stopped.test.ts`, run by `role:stopped` with `OWLERY_ROLE_REFUSAL=stopped`; `apps/desktop/test/role-session.test.ts`, run by `role:run` with `OWLERY_ROLE_RUN=1`, `role:refusal` with `OWLERY_ROLE_REFUSAL=1`, `role:refusal:inspector` with `OWLERY_ROLE_REFUSAL=inspector`, `role:refusal:crafter` with `OWLERY_ROLE_REFUSAL=crafter`, `role:refusal:crafter:build` with `OWLERY_ROLE_REFUSAL=crafter-build`, `role:refusal:framer` with `OWLERY_ROLE_REFUSAL=framer`, `role:run:framer` with `OWLERY_ROLE_RUN=framer`, `role:run:crafter` with `OWLERY_ROLE_RUN=crafter`, `role:run:cut` with `OWLERY_ROLE_RUN=cut`, `role:run:proofer` with `OWLERY_ROLE_RUN=proofer`; `apps/desktop/test/screenshots.test.ts`, run by `screenshots` with `OWLERY_SCREENSHOTS=1`.

```aicd
run: 00a13cf99 against 52b3ac93b
plugin: 0.67.0
```

The gate at 1ee463634ee5 ran the typecheck and 111 test files for the change since its last run at 00a13cf997c6: passed. The 1-minute load was 21.71 when the run started and 11.78 when it ended, on 12 cores.
The run at 1ee463634ee5 skipped 2 test files whole, so what each reaches stays unrun by this run: `apps/desktop/test/role-session-settle.test.ts`, run by `role:run:settle` with `OWLERY_ROLE_RUN=settle`; `apps/desktop/test/role-session-stopped.test.ts`, run by `role:stopped` with `OWLERY_ROLE_REFUSAL=stopped`.

```aicd
run: 1ee463634 against 52b3ac93b
plugin: 0.67.0
```
