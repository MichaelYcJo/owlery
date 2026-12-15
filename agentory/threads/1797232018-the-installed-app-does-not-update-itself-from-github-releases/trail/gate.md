# Broad gate: 1797232018-the-installed-app-does-not-update-itself-from-github-releases

The gate at 4043a8c7b113 ran the typecheck and every test file for the change since origin/release/v0.8.0 at 30c08b5f5a61: passed. The 1-minute load was 7.28 when the run started and 8.50 when it ended, on 12 cores.

```iadd
run: 4043a8c7b against 30c08b5f5
plugin: 0.60.1
```

The gate at d3d4c9cbd4ef ran the typecheck and every test file for the change since its last run at 4043a8c7b113: failed in `apps/desktop/test/chain-pull-request.test.ts`. The 1-minute load was 5.35 when the run started and 13.19 when it ended, on 12 cores.

The gate at d3d4c9cbd4ef ran 1 test file again, since the run before failed: passed. The 1-minute load was 13.19 when the run started and 7.49 when it ended, on 12 cores.

```iadd
run: d3d4c9cbd against 65097712d
plugin: 0.60.1
```
