# 1798364833-a-reversal-reads-applied-once-it-is — broad gate

```aicd
run: 2b4d0ba32 against d588a30e9
on-base-by-hand: `apps/desktop/test/held-answers.test.ts`, `apps/desktop/test/held-dialogs.test.ts`, `apps/desktop/test/notice-process-app.test.ts`
plugin: 0.69.9
```

The gate at 3097775500f8 ran the typecheck and every test file for the change since origin/release/next at d588a30e96a7: failed in `apps/desktop/test/held-answers.test.ts`, `apps/desktop/test/held-dialogs.test.ts`, `apps/desktop/test/notice-process-app.test.ts`. The 1-minute load was 3.35 when the run started and 9.80 when it ended, on 12 cores.
The run at 3097775500f8 skipped 18 test files whole, so what each reaches stays unrun by this run: `apps/desktop/test/editor-measurement.test.ts`, run by `measure:editors` with `OWLERY_MEASURE_EDITORS=1`; `apps/desktop/test/editor-typed.test.ts`, run by `editors:typed` with `OWLERY_EDITOR_TYPED=1`; `apps/desktop/test/launch.test.ts`, run by `measure:launch` with `OWLERY_MEASURE_LAUNCH=1`; `apps/desktop/test/memory.test.ts`, run by `measure:memory` with `OWLERY_MEASURE_MEMORY=1`; `apps/desktop/test/pane-first-start.test.ts`, run by `pane:first-start` with `OWLERY_PANE_FIRST_START=1`; `apps/desktop/test/pane-memory.test.ts`, run by `pane:memory` with `OWLERY_PANE_MEMORY=1`; `apps/desktop/test/pane-session.test.ts`, run by `pane:run` with `OWLERY_PANE_RUN=1`; `apps/desktop/test/pane-status-line.test.ts`, run by `pane:status-line` with `OWLERY_PANE_STATUS_LINE=1`; `apps/desktop/test/role-session-merge.test.ts`, run by `role:run:merge` with `OWLERY_ROLE_RUN=merge`; `apps/desktop/test/role-session-proposal-dialog.test.ts`, run by `role:run:proposal-dialog` with `OWLERY_ROLE_RUN=proposal-dialog`; `apps/desktop/test/role-session-proposal.test.ts`, run by `role:run:proposal` with `OWLERY_ROLE_RUN=proposal`; `apps/desktop/test/role-session-release-number.test.ts`, run by `role:run:release-number` with `OWLERY_ROLE_RUN=release-number`; `apps/desktop/test/role-session-resume.test.ts`, run by `role:refusal:resume` with `OWLERY_ROLE_REFUSAL=resume`; `apps/desktop/test/role-session-run-files.test.ts`, run by `role:run:run-files` with `OWLERY_ROLE_RUN=run-files`; `apps/desktop/test/role-session-settle.test.ts`, run by `role:run:settle` with `OWLERY_ROLE_RUN=settle`; `apps/desktop/test/role-session-stopped.test.ts`, run by `role:stopped` with `OWLERY_ROLE_REFUSAL=stopped`; `apps/desktop/test/role-session.test.ts`, run by `role:run` with `OWLERY_ROLE_RUN=1`, `role:refusal` with `OWLERY_ROLE_REFUSAL=1`, `role:refusal:inspector` with `OWLERY_ROLE_REFUSAL=inspector`, `role:refusal:crafter` with `OWLERY_ROLE_REFUSAL=crafter`, `role:refusal:crafter:build` with `OWLERY_ROLE_REFUSAL=crafter-build`, `role:refusal:framer` with `OWLERY_ROLE_REFUSAL=framer`, `role:run:framer` with `OWLERY_ROLE_RUN=framer`, `role:run:crafter` with `OWLERY_ROLE_RUN=crafter`, `role:run:cut` with `OWLERY_ROLE_RUN=cut`, `role:run:proofer` with `OWLERY_ROLE_RUN=proofer`; `apps/desktop/test/screenshots.test.ts`, run by `screenshots` with `OWLERY_SCREENSHOTS=1`.

The gate at 3097775500f8 ran 3 test files again, since the run before failed: failed in `apps/desktop/test/held-answers.test.ts`, `apps/desktop/test/held-dialogs.test.ts`, `apps/desktop/test/notice-process-app.test.ts`. The 1-minute load was 9.80 when the run started and 7.04 when it ended, on 12 cores.
The run at 3097775500f8 skipped no test file whole.

```aicd
run: 309777550 against d588a30e9
on-base-by-hand: `apps/desktop/test/held-answers.test.ts`, `apps/desktop/test/held-dialogs.test.ts`, `apps/desktop/test/notice-process-app.test.ts`
plugin: 0.69.9
```
