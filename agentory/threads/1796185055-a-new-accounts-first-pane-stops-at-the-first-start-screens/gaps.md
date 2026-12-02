# Closing memo: 1796185055-a-new-accounts-first-pane-stops-at-the-first-start-screens

## Not verified

| Item | Who must answer |
|---|---|
| closed the broad gate, `node scripts/gate.mjs`: the whole suite, the lint and the typecheck over the work item's tree. It also holds the test files that `node apps/desktop/scripts/tests-reading.mjs apps/desktop/package.json` lists and the phase's code paths do not, which phase 1 did not run (`trail/phases/phase-1.md`, the paragraph on the boundary run) | executed `agentic gate --base origin/release/v0.3.2 --record` at `d6619ca9` against `eec1b711`, 2026-12-02: BROAD GATE PASSED (`trail/gate.md`) — the orchestrator |
| closed the issue's first *Done when* item, in a real pane: a Claude Code pane under a signed-in account folder Owlery made, which nobody opened, reaches the session or the question of trust with no first-start screen, the person's theme kept (S1, S2, `frame/questions.md` Q1). H2's real pane case, `OWLERY_PANE_ACCOUNT=<folder> pnpm run pane:first-start` in `apps/desktop`, starts a session on the person's login and spends their usage, so phase 1 ran H2's stand-in case alone. The case fails where the folder's state file already holds the mark, so it needs a folder in the state Q1's option (a) or (b) gives | executed `OWLERY_PANE_ACCOUNT=<Owlery's account folder 1> pnpm run pane:first-start` in `apps/desktop` at `96b77091`, Claude Code 2.1.334, 2026-12-02, on Q1's option (a): the folder's `.claude.json` was copied aside and its `hasCompletedOnboarding` taken out before the run. Exit 0, both cases passed: the real pane case (H2, S1, S2) reached the session or the trust question with no first-start screen after the adapter's furnishing, which wrote the mark back. The folder had been opened once by hand earlier that day (#533's run), so the run shows a signed-in folder without the mark, not one `claude auth login` had just made. Afterwards the login in the file was the same account, and only `oauthAccount.profileFetchedAt` had changed — the orchestrator |

## Not done

nothing
