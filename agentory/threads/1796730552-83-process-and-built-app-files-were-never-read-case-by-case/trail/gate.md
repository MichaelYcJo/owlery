# Broad gate: 1796730552-83-process-and-built-app-files-were-never-read-case-by-case

The gate at 0e15d999d6a3 ran the typecheck and every test file for the change since origin/release/v0.6.0 at b458d48301d0: failed in `apps/desktop/test/suite-turn.test.ts`. The 1-minute load was 10.88 when the run started and 4.29 when it ended, on 12 cores.

The gate at 0e15d999d6a3 ran 1 test file again, since the run before failed: passed, and the gate failed in `apps/desktop/test/suite-turn.test.ts`, which the work item's change holds. The 1-minute load was 4.29 when the run started and 4.46 when it ended, on 12 cores.

The gate at eaa06977be83 ran 1 test file for the change since its last run at 0e15d999d6a3: passed. The 1-minute load was 3.16 when the run started and 2.63 when it ended, on 12 cores.

```iadd
run: eaa06977 against b458d483
plugin: 0.52.0
```

The gate at 3f312c012d6e ran the typecheck and 221 test files for the change since its last run at eaa06977be83: passed. The 1-minute load was 8.91 when the run started and 6.49 when it ended, on 12 cores.

```iadd
run: 3f312c01 against 2f31f351
plugin: 0.52.0
```
