# Broad gate: 1797602923-korean-input-failed-and-nothing-kept-its-message

The gate at 79a93c20cb98 ran the typecheck and every test file for the change since origin/main at 180d4abe63fa: failed in `apps/desktop/test/daemon-files-starts.test.ts`, `apps/desktop/test/draft-releases-view.test.ts`, `apps/desktop/test/installed-electron.test.ts`, `apps/desktop/test/suite-turn.test.ts`. The 1-minute load was 26.71 when the run started and 5.43 when it ended, on 10 cores.

The gate at 79a93c20cb98 ran 4 test files again, since the run before failed: failed in `apps/desktop/test/daemon-files-starts.test.ts`, `apps/desktop/test/installed-electron.test.ts`, `apps/desktop/test/suite-turn.test.ts`. The 1-minute load was 5.43 when the run started and 9.72 when it ended, on 10 cores.

The gate at e8b9f4c6c6e1 ran the typecheck and 570 test files for the change since its last run at 79a93c20cb98: passed. The 1-minute load was 3.55 when the run started and 8.17 when it ended, on 10 cores.

```aicd
run: e8b9f4c6c against 180d4abe6
plugin: 0.63.2
```
