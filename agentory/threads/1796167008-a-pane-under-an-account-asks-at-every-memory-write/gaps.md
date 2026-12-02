# Closing memo: 1796167008-a-pane-under-an-account-asks-at-every-memory-write

## Not verified

| Item | Who must answer |
|---|---|
| the broad gate, `node scripts/gate.mjs`: the whole suite, the lint and the typecheck over the work item's tree. It also holds the test files that `node apps/desktop/scripts/tests-reading.mjs apps/desktop/package.json` lists and the phase's code paths do not, which phase 1 did not run (`trail/phases/phase-1.md`, the paragraph on the boundary run) | the orchestrator's broad run |
| closed the issue's first *Done when* item, in a real pane: a Claude Code pane under an account whose folder keeps `projects` behind a link writes its auto-memory with no question (S1, `frame/questions.md` Q2). H2's real pane case under an account, `OWLERY_PANE_ACCOUNT=<folder> pnpm run pane:memory` in `apps/desktop`, starts a signed-in session and spends the person's usage, so phase 1 ran H2's stand-in case alone | executed `OWLERY_PANE_ACCOUNT=<Owlery's account folder 1> pnpm run pane:memory` in `apps/desktop` at `72afb1fd`, Claude Code 2.1.334, 2026-12-02: exit 0, its three cases passed; the account folder's first start, its theme and security screens, was answered once by hand before the run, since the folder had never started an interactive session — the orchestrator |
| closed the issue's second *Done when* item, in a real pane: a pane under System default writes its memory with no question where the machine's default folder keeps `projects` behind a link, and where it keeps its own `projects` the memory stays where it was (S2, S3). The same run's case under System default answers it | executed `OWLERY_PANE_ACCOUNT=<Owlery's account folder 1> pnpm run pane:memory` in `apps/desktop` at `72afb1fd`, Claude Code 2.1.334, 2026-12-02: exit 0, its three cases passed; the account folder's first start, its theme and security screens, was answered once by hand before the run, since the folder had never started an interactive session — the orchestrator |
| closed the issue's third *Done when* item, in a real pane: the hook events still reach the daemon from a pane whose command names the memory folder (S5). Each real pane case of the same run passes only where the pane's hook events arrived | executed `OWLERY_PANE_ACCOUNT=<Owlery's account folder 1> pnpm run pane:memory` in `apps/desktop` at `72afb1fd`, Claude Code 2.1.334, 2026-12-02: exit 0, its three cases passed; the account folder's first start, its theme and security screens, was answered once by hand before the run, since the folder had never started an interactive session — the orchestrator |

## Not done

nothing
