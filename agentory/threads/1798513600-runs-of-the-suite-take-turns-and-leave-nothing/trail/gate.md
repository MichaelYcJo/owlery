# Broad gate: 1798513600-runs-of-the-suite-take-turns-and-leave-nothing

The gate at 3bab62e9e270 ran the typecheck and every test file for the change since origin/release/next at cd996b0c80cc: failed in `apps/desktop/test/held-answers.test.ts`, `apps/desktop/test/held-dialogs.test.ts`, `apps/desktop/test/notice-process-app.test.ts`, `apps/desktop/test/ready-setup-run-pty.test.ts`. The 1-minute load was 6.82 when the run started and 9.11 when it ended, on 12 cores.
The run at 3bab62e9e270 skipped 18 test files whole, so what each reaches stays unrun by this run: `apps/desktop/test/editor-measurement.test.ts`, run by `measure:editors` with `OWLERY_MEASURE_EDITORS=1`; `apps/desktop/test/editor-typed.test.ts`, run by `editors:typed` with `OWLERY_EDITOR_TYPED=1`; `apps/desktop/test/launch.test.ts`, run by `measure:launch` with `OWLERY_MEASURE_LAUNCH=1`; `apps/desktop/test/memory.test.ts`, run by `measure:memory` with `OWLERY_MEASURE_MEMORY=1`; `apps/desktop/test/pane-first-start.test.ts`, run by `pane:first-start` with `OWLERY_PANE_FIRST_START=1`; `apps/desktop/test/pane-memory.test.ts`, run by `pane:memory` with `OWLERY_PANE_MEMORY=1`; `apps/desktop/test/pane-session.test.ts`, run by `pane:run` with `OWLERY_PANE_RUN=1`; `apps/desktop/test/pane-status-line.test.ts`, run by `pane:status-line` with `OWLERY_PANE_STATUS_LINE=1`; `apps/desktop/test/role-session-merge.test.ts`, run by `role:run:merge` with `OWLERY_ROLE_RUN=merge`; `apps/desktop/test/role-session-proposal-dialog.test.ts`, run by `role:run:proposal-dialog` with `OWLERY_ROLE_RUN=proposal-dialog`; `apps/desktop/test/role-session-proposal.test.ts`, run by `role:run:proposal` with `OWLERY_ROLE_RUN=proposal`; `apps/desktop/test/role-session-release-number.test.ts`, run by `role:run:release-number` with `OWLERY_ROLE_RUN=release-number`; `apps/desktop/test/role-session-resume.test.ts`, run by `role:refusal:resume` with `OWLERY_ROLE_REFUSAL=resume`; `apps/desktop/test/role-session-run-files.test.ts`, run by `role:run:run-files` with `OWLERY_ROLE_RUN=run-files`; `apps/desktop/test/role-session-settle.test.ts`, run by `role:run:settle` with `OWLERY_ROLE_RUN=settle`; `apps/desktop/test/role-session-stopped.test.ts`, run by `role:stopped` with `OWLERY_ROLE_REFUSAL=stopped`; `apps/desktop/test/role-session.test.ts`, run by `role:run` with `OWLERY_ROLE_RUN=1`, `role:refusal` with `OWLERY_ROLE_REFUSAL=1`, `role:refusal:inspector` with `OWLERY_ROLE_REFUSAL=inspector`, `role:refusal:crafter` with `OWLERY_ROLE_REFUSAL=crafter`, `role:refusal:crafter:build` with `OWLERY_ROLE_REFUSAL=crafter-build`, `role:refusal:framer` with `OWLERY_ROLE_REFUSAL=framer`, `role:run:framer` with `OWLERY_ROLE_RUN=framer`, `role:run:crafter` with `OWLERY_ROLE_RUN=crafter`, `role:run:cut` with `OWLERY_ROLE_RUN=cut`, `role:run:proofer` with `OWLERY_ROLE_RUN=proofer`; `apps/desktop/test/screenshots.test.ts`, run by `screenshots` with `OWLERY_SCREENSHOTS=1`.

The gate at 3bab62e9e270 ran 4 test files again, since the run before failed: failed in `apps/desktop/test/held-answers.test.ts`, `apps/desktop/test/held-dialogs.test.ts`, `apps/desktop/test/notice-process-app.test.ts`. The 1-minute load was 9.11 when the run started and 3.59 when it ended, on 12 cores.
The run at 3bab62e9e270 skipped no test file whole.

```aicd
run: 3bab62e9e against d588a30e9
on-base-by-hand: `apps/desktop/test/held-answers.test.ts`, `apps/desktop/test/held-dialogs.test.ts`, `apps/desktop/test/notice-process-app.test.ts`
plugin: 0.69.9
```

The gate at 6064b61b05d7 ran 3 test files for the change since its last run at 3bab62e9e270: failed in `apps/desktop/test/held-answers.test.ts`, `apps/desktop/test/held-dialogs.test.ts`, `apps/desktop/test/notice-process-app.test.ts`. The 1-minute load was 6.08 when the run started and 2.96 when it ended, on 12 cores.
The run at 6064b61b05d7 skipped no test file whole.

The gate at 6064b61b05d7 ran 3 test files again, since the run before failed: failed in `apps/desktop/test/held-answers.test.ts`, `apps/desktop/test/held-dialogs.test.ts`, `apps/desktop/test/notice-process-app.test.ts`. The 1-minute load was 2.96 when the run started and 2.97 when it ended, on 12 cores.
The run at 6064b61b05d7 skipped no test file whole.

```aicd
run: 6064b61b0 against d588a30e9
on-base-by-hand: `apps/desktop/test/held-answers.test.ts`, `apps/desktop/test/held-dialogs.test.ts`, `apps/desktop/test/notice-process-app.test.ts`
plugin: 0.69.9
```
