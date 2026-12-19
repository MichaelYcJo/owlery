# Phase 1: 1797662782-a-cut-short-snapshot-run-leaves-its-filter-spinning

## What this phase found

- **Seen red** (executed, 2026-12-19): with the filter's loop put back to `while :; do wait; done`, `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/worktree-snapshot.test.ts -t "on its own once"` in `apps/desktop` failed with `Error: timed out after 30000 ms waiting for the end of the filter once the process it started ended; the last value read was [false,true]`. The cleanup then ended the filter, and `pgrep -f "owlery-work-items-.*/hanging-filter.sh"` counted 0.
- **Green** (executed, at the phase's commit's tree): the same file, `Tests  17 passed (17)`, and again under `OWLERY_TEST_SLOW=1`, `Tests  17 passed (17)`. `pnpm run typecheck` exited 0. No filter was left after either run.
- The filter reads the started process's id from `$!` after the id files are written: the `mv` between them runs in the foreground, so `$!` still names the process started in the background.
- No departure from the frame.
