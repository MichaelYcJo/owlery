# Broad gate: 1797483315-merge-offered-while-the-pull-request-stage-stopped

The gate at 20cbc8848de5 ran the typecheck and every test file for the change since origin/release/v0.10.1 at 0bc2ffd562ab: failed in `apps/desktop/test/daemon-pull-request.test.ts`. The 1-minute load was 2.65 when the run started and 10.85 when it ended, on 12 cores.

The gate at 20cbc8848de5 ran 1 test file again, since the run before failed: passed. The 1-minute load was 10.85 when the run started and 7.44 when it ended, on 12 cores.

```iadd
run: 20cbc8848 against 0eadde94b
plugin: 0.61.1
```

The gate at c5a86f33f254 ran the typecheck and 234 test files for the change since its last run at 20cbc8848de5: failed in `apps/desktop/test/chain-pull-request.test.ts`. The 1-minute load was 5.90 when the run started and 5.85 when it ended, on 12 cores.

The gate at c5a86f33f254 ran 1 test file again, since the run before failed: passed. The 1-minute load was 5.85 when the run started and 3.98 when it ended, on 12 cores.

```iadd
run: c5a86f33f against 0eadde94b
plugin: 0.61.1
```
