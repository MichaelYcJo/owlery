# Broad gate: 1797934796-a-delegated-merge-waits-while-its-release-closes

The gate at 7858200179d7 ran the typecheck and every test file for the change since origin/release/next at 3869435010a5: passed. The 1-minute load was 11.06 when the run started and 7.66 when it ended, on 12 cores.
The run at 7858200179d7 skipped 16 test files whole, so what each reaches stays unrun by this run: `apps/desktop/test/editor-measurement.test.ts`, run by `measure:editors` with `OWLERY_MEASURE_EDITORS=1`; `apps/desktop/test/editor-typed.test.ts`, run by `editors:typed` with `OWLERY_EDITOR_TYPED=1`; `apps/desktop/test/launch.test.ts`, run by `measure:launch` with `OWLERY_MEASURE_LAUNCH=1`; `apps/desktop/test/memory.test.ts`, run by `measure:memory` with `OWLERY_MEASURE_MEMORY=1`; `apps/desktop/test/pane-first-start.test.ts`, run by `pane:first-start` with `OWLERY_PANE_FIRST_START=1`; `apps/desktop/test/pane-memory.test.ts`, run by `pane:memory` with `OWLERY_PANE_MEMORY=1`; `apps/desktop/test/pane-session.test.ts`, run by `pane:run` with `OWLERY_PANE_RUN=1`; `apps/desktop/test/pane-status-line.test.ts`, run by `pane:status-line` with `OWLERY_PANE_STATUS_LINE=1`; `apps/desktop/test/role-session-merge.test.ts`, run by `role:run:merge` with `OWLERY_ROLE_RUN=merge`; `apps/desktop/test/role-session-proposal-dialog.test.ts`, run by `role:run:proposal-dialog` with `OWLERY_ROLE_RUN=proposal-dialog`; `apps/desktop/test/role-session-proposal.test.ts`, run by `role:run:proposal` with `OWLERY_ROLE_RUN=proposal`; `apps/desktop/test/role-session-release-number.test.ts`, run by `role:run:release-number` with `OWLERY_ROLE_RUN=release-number`; `apps/desktop/test/role-session-resume.test.ts`, run by `role:refusal:resume` with `OWLERY_ROLE_REFUSAL=resume`; `apps/desktop/test/role-session-settle.test.ts`, run by `role:run:settle` with `OWLERY_ROLE_RUN=settle`; `apps/desktop/test/role-session.test.ts`, run by `role:run` with `OWLERY_ROLE_RUN=1`, `role:refusal` with `OWLERY_ROLE_REFUSAL=1`, `role:refusal:inspector` with `OWLERY_ROLE_REFUSAL=inspector`, `role:refusal:crafter` with `OWLERY_ROLE_REFUSAL=crafter`, `role:refusal:crafter:build` with `OWLERY_ROLE_REFUSAL=crafter-build`, `role:refusal:framer` with `OWLERY_ROLE_REFUSAL=framer`, `role:run:framer` with `OWLERY_ROLE_RUN=framer`, `role:run:crafter` with `OWLERY_ROLE_RUN=crafter`, `role:run:cut` with `OWLERY_ROLE_RUN=cut`, `role:run:proofer` with `OWLERY_ROLE_RUN=proofer`; `apps/desktop/test/screenshots.test.ts`, run by `screenshots` with `OWLERY_SCREENSHOTS=1`.

```aicd
run: 785820017 against 386943501
plugin: 0.67.0
```

The gate at bd3b2888e6ae ran the typecheck and every test file for the change since its last run at 7858200179d7: failed in `apps/desktop/test/release-dialog.test.ts`. The 1-minute load was 4.15 when the run started and 16.71 when it ended, on 12 cores.
The run at bd3b2888e6ae skipped 16 test files whole, so what each reaches stays unrun by this run: `apps/desktop/test/editor-measurement.test.ts`, run by `measure:editors` with `OWLERY_MEASURE_EDITORS=1`; `apps/desktop/test/editor-typed.test.ts`, run by `editors:typed` with `OWLERY_EDITOR_TYPED=1`; `apps/desktop/test/launch.test.ts`, run by `measure:launch` with `OWLERY_MEASURE_LAUNCH=1`; `apps/desktop/test/memory.test.ts`, run by `measure:memory` with `OWLERY_MEASURE_MEMORY=1`; `apps/desktop/test/pane-first-start.test.ts`, run by `pane:first-start` with `OWLERY_PANE_FIRST_START=1`; `apps/desktop/test/pane-memory.test.ts`, run by `pane:memory` with `OWLERY_PANE_MEMORY=1`; `apps/desktop/test/pane-session.test.ts`, run by `pane:run` with `OWLERY_PANE_RUN=1`; `apps/desktop/test/pane-status-line.test.ts`, run by `pane:status-line` with `OWLERY_PANE_STATUS_LINE=1`; `apps/desktop/test/role-session-merge.test.ts`, run by `role:run:merge` with `OWLERY_ROLE_RUN=merge`; `apps/desktop/test/role-session-proposal-dialog.test.ts`, run by `role:run:proposal-dialog` with `OWLERY_ROLE_RUN=proposal-dialog`; `apps/desktop/test/role-session-proposal.test.ts`, run by `role:run:proposal` with `OWLERY_ROLE_RUN=proposal`; `apps/desktop/test/role-session-release-number.test.ts`, run by `role:run:release-number` with `OWLERY_ROLE_RUN=release-number`; `apps/desktop/test/role-session-resume.test.ts`, run by `role:refusal:resume` with `OWLERY_ROLE_REFUSAL=resume`; `apps/desktop/test/role-session-settle.test.ts`, run by `role:run:settle` with `OWLERY_ROLE_RUN=settle`; `apps/desktop/test/role-session.test.ts`, run by `role:run` with `OWLERY_ROLE_RUN=1`, `role:refusal` with `OWLERY_ROLE_REFUSAL=1`, `role:refusal:inspector` with `OWLERY_ROLE_REFUSAL=inspector`, `role:refusal:crafter` with `OWLERY_ROLE_REFUSAL=crafter`, `role:refusal:crafter:build` with `OWLERY_ROLE_REFUSAL=crafter-build`, `role:refusal:framer` with `OWLERY_ROLE_REFUSAL=framer`, `role:run:framer` with `OWLERY_ROLE_RUN=framer`, `role:run:crafter` with `OWLERY_ROLE_RUN=crafter`, `role:run:cut` with `OWLERY_ROLE_RUN=cut`, `role:run:proofer` with `OWLERY_ROLE_RUN=proofer`; `apps/desktop/test/screenshots.test.ts`, run by `screenshots` with `OWLERY_SCREENSHOTS=1`.

The gate at bd3b2888e6ae ran 1 test file again, since the run before failed: passed. The 1-minute load was 15.86 when the run started and 14.03 when it ended, on 12 cores.
The run at bd3b2888e6ae skipped no test file whole.

```aicd
run: bd3b2888e against 0323de109
plugin: 0.67.0
```

The gate at b51850ad99e5 ran no test file for the change since its last run at bd3b2888e6ae: passed.

```aicd
run: b51850ad9 against 0323de109
plugin: 0.67.0
```

The gate at ab718e44d113 ran no test file for the change since its last run at b51850ad99e5: passed.

```aicd
run: ab718e44d against 0323de109
plugin: 0.67.0
```
