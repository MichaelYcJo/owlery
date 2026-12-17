# Broad gate: 1797483327-a-new-failed-check-event-shows-an-earlier-refusal

The gate at 6cc58bbf30a2 ran the typecheck and every test file for the change since origin/release/v0.10.1 at b4f105bb0f8f: failed in `apps/desktop/test/built-app-presses.test.ts`, `apps/desktop/test/pull-request-comments-view.test.ts`. The 1-minute load was 8.81 when the run started and 22.71 when it ended, on 12 cores.

The gate at 6cc58bbf30a2 ran 2 test files again, since the run before failed: passed. The 1-minute load was 22.71 when the run started and 8.38 when it ended, on 12 cores.

```iadd
run: 6cc58bbf3 against b4f105bb0
plugin: 0.61.1
```
