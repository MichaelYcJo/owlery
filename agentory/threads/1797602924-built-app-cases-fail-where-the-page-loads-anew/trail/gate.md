# Broad gate: 1797602924-built-app-cases-fail-where-the-page-loads-anew

The gate at ec75d299c1eb ran the typecheck and every test file for the change since origin/main at 180d4abe63fa: failed in `apps/desktop/test/daemon-files-starts.test.ts`. The 1-minute load was 9.85 when the run started and 16.93 when it ended, on 10 cores.

The gate at ec75d299c1eb ran 1 test file again, since the run before failed: failed in `apps/desktop/test/daemon-files-starts.test.ts`. The 1-minute load was 16.93 when the run started and 6.60 when it ended, on 10 cores.

The gate at 22443a0abebf ran 1 test file for the change since its last run at ec75d299c1eb: passed. The 1-minute load was 13.56 when the run started and 10.09 when it ended, on 10 cores.

```aicd
run: 22443a0ab against 180d4abe6
plugin: 0.63.2
```

The gate at a68dedd12e8e ran the typecheck and every test file for the change since its last run at 22443a0abebf: passed. The 1-minute load was 22.68 when the run started and 9.35 when it ended, on 10 cores.

```aicd
run: a68dedd12 against 6c98f9cc4
plugin: 0.63.2
```
