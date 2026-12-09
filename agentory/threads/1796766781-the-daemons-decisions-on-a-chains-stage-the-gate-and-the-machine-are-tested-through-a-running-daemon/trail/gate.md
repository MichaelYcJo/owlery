# Broad gate: 1796766781-the-daemons-decisions-on-a-chains-stage-the-gate-and-the-machine-are-tested-through-a-running-daemon

The gate at 7ed84264cfc1 ran the typecheck and every test file for the change since origin/release/v0.6.0 at 044d29ff7c76: passed. The 1-minute load was 14.50 when the run started and 7.56 when it ended, on 12 cores.

```iadd
run: 7ed84264 against 044d29ff
plugin: 0.52.0
```

The gate at 0da285926d27 ran the typecheck and every test file for the change since its last run at 7ed84264cfc1: failed in `apps/desktop/test/running-case.test.ts`, `apps/desktop/test/suite-turn.test.ts`. The 1-minute load was 15.49 when the run started and 13.23 when it ended, on 12 cores.

The gate at 0da285926d27 ran 2 test files again, since the run before failed: passed. The 1-minute load was 13.23 when the run started and 12.70 when it ended, on 12 cores.

```iadd
run: 0da28592 against 8d402b6f
plugin: 0.52.0
```
