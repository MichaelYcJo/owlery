# Broad gate: 1798111404-a-branchs-new-name-reaches-its-records

The gate at 5736e387e141 ran the typecheck and every test file for the change since origin/release/next at f106e7c1a592: failed in `apps/desktop/test/chain-gate.test.ts`. The 1-minute load was 12.98 when the run started and 8.15 when it ended, on 10 cores.
The run at 5736e387e141 skipped 17 test files whole, so what each reaches stays unrun by this run: `apps/desktop/test/editor-measurement.test.ts`, run by `measure:editors` with `OWLERY_MEASURE_EDITORS=1`; `apps/desktop/test/editor-typed.test.ts`, run by `editors:typed` with `OWLERY_EDITOR_TYPED=1`; `apps/desktop/test/launch.test.ts`, run by `measure:launch` with `OWLERY_MEASURE_LAUNCH=1`; `apps/desktop/test/memory.test.ts`, run by `measure:memory` with `OWLERY_MEASURE_MEMORY=1`; `apps/desktop/test/pane-first-start.test.ts`, run by `pane:first-start` with `OWLERY_PANE_FIRST_START=1`; `apps/desktop/test/pane-memory.test.ts`, run by `pane:memory` with `OWLERY_PANE_MEMORY=1`; `apps/desktop/test/pane-session.test.ts`, run by `pane:run` with `OWLERY_PANE_RUN=1`; `apps/desktop/test/pane-status-line.test.ts`, run by `pane:status-line` with `OWLERY_PANE_STATUS_LINE=1`; `apps/desktop/test/role-session-merge.test.ts`, run by `role:run:merge` with `OWLERY_ROLE_RUN=merge`; `apps/desktop/test/role-session-proposal-dialog.test.ts`, run by `role:run:proposal-dialog` with `OWLERY_ROLE_RUN=proposal-dialog`; `apps/desktop/test/role-session-proposal.test.ts`, run by `role:run:proposal` with `OWLERY_ROLE_RUN=proposal`; `apps/desktop/test/role-session-release-number.test.ts`, run by `role:run:release-number` with `OWLERY_ROLE_RUN=release-number`; `apps/desktop/test/role-session-resume.test.ts`, run by `role:refusal:resume` with `OWLERY_ROLE_REFUSAL=resume`; `apps/desktop/test/role-session-settle.test.ts`, run by `role:run:settle` with `OWLERY_ROLE_RUN=settle`; `apps/desktop/test/role-session-stopped.test.ts`, run by `role:stopped` with `OWLERY_ROLE_REFUSAL=stopped`; `apps/desktop/test/role-session.test.ts`, run by `role:run` with `OWLERY_ROLE_RUN=1`, `role:refusal` with `OWLERY_ROLE_REFUSAL=1`, `role:refusal:inspector` with `OWLERY_ROLE_REFUSAL=inspector`, `role:refusal:crafter` with `OWLERY_ROLE_REFUSAL=crafter`, `role:refusal:crafter:build` with `OWLERY_ROLE_REFUSAL=crafter-build`, `role:refusal:framer` with `OWLERY_ROLE_REFUSAL=framer`, `role:run:framer` with `OWLERY_ROLE_RUN=framer`, `role:run:crafter` with `OWLERY_ROLE_RUN=crafter`, `role:run:cut` with `OWLERY_ROLE_RUN=cut`, `role:run:proofer` with `OWLERY_ROLE_RUN=proofer`; `apps/desktop/test/screenshots.test.ts`, run by `screenshots` with `OWLERY_SCREENSHOTS=1`.

The gate at 5736e387e141 ran 1 test file again, since the run before failed: passed. The 1-minute load was 8.15 when the run started and 14.58 when it ended, on 10 cores.
The run at 5736e387e141 skipped no test file whole.

```aicd
run: 5736e387e against f106e7c1a
plugin: 0.69.2
```

The gate at 43ab9b0216b1 ran the typecheck and 3 test files for the change since its last run at 5736e387e141: passed. The 1-minute load was 29.38 when the run started and 36.19 when it ended, on 10 cores.
The run at 43ab9b0216b1 skipped no test file whole.

```aicd
run: 43ab9b021 against f106e7c1a
plugin: 0.69.2
```
