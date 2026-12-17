# Broad gate: 1797483324-a-reopened-pull-request-starts-its-failed-checks-over

The gate at 2d8840985a10 ran the typecheck and every test file for the change since origin/release/v0.10.1 at e30ff3022c3c: passed. The 1-minute load was 3.43 when the run started and 7.00 when it ended, on 12 cores.

```iadd
run: 2d8840985 against e30ff3022
plugin: 0.61.1
```

The gate at 4de2ab1a14a6 ran the typecheck and 243 test files for the change since its last run at 2d8840985a10: failed in `apps/desktop/test/daemon-prerequisites.test.ts`. The 1-minute load was 5.90 when the run started and 11.53 when it ended, on 12 cores.

The gate at 4de2ab1a14a6 ran 1 test file again, since the run before failed: passed. The 1-minute load was 10.85 when the run started and 8.97 when it ended, on 12 cores.

```iadd
run: 4de2ab1a1 against 0bc2ffd56
plugin: 0.61.1
```
