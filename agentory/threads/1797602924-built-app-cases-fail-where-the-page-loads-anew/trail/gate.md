# Broad gate: 1797602924-built-app-cases-fail-where-the-page-loads-anew

The gate at 0a6d5b6a6972 ran the typecheck and every test file for the change since origin/main at 180d4abe63fa: failed in `apps/desktop/test/daemon-files-starts.test.ts`. The 1-minute load was 82.97 when the run started and 13.22 when it ended, on 10 cores.

The gate at 0a6d5b6a6972 ran 1 test file again, since the run before failed: failed in `apps/desktop/test/daemon-files-starts.test.ts`. The 1-minute load was 13.22 when the run started and 3.33 when it ended, on 10 cores.

```aicd
run: 0a6d5b6a6 against 180d4abe6
on-base-by-hand: `apps/desktop/test/daemon-files-starts.test.ts`
plugin: 0.63.2
```
