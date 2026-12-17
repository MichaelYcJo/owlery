# Closing memo: 1797542339-screenshots-print-the-run-temporary-folder

## Not verified

| Item | Who must answer |
|---|---|
| The whole suite and the repository-wide lint and typecheck as the broad gate runs them: phase 1 ran the 301 files of the listing for its paths and `pnpm run typecheck` once, and no other file | the orchestrator, by the broad gate (`skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*) |
| The case of `apps/desktop/test/screenshots.test.ts` under `OWLERY_TEST_SLOW=1` ends at its limit of 300 s, in the build's run at HEAD (`Test timed out in 300000ms`, waiting at the click of `#accounts-add`) and in a run of the tree of `origin/release/v0.10.2`'s test folder (the same sentence, waiting at a menu item), both beside other runs on the machine, so the file's slowed run is no verdict on this change | the orchestrator, who files it as a follow-up since `agentory/follow-up.md` is not the builder's to write |
| Two screenshot runs at one time from two worktrees: no run of the phase met another screenshot run, so the wait of S4 was held by the cases of `apps/desktop/test/screenshots-folder.test.ts` on a folder and a port of their own, and by no second real run | the orchestrator, who sees the first two screenshot runs of the release that start beside each other |
