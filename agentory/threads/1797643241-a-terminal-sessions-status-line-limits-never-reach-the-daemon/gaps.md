# Closing memo: 1797643241-a-terminal-sessions-status-line-limits-never-reach-the-daemon

## Not verified

| Item | Who must answer |
|---|---|
| closed The screenshot run, since the diff changes `apps/desktop/src/shared/protocol-ledger.ts` and `apps/desktop/test/screenshots-scene.ts`, both selected by the `screenshots` entry of `Check inputs` in `agentory/config.json`, in comments alone. | Closed 2026-12-19 by the orchestrator's run at `f2abf96ee`, beside the broad gate: `OWLERY_BACKGROUND=1 pnpm run screenshots` in `apps/desktop`, exit 0, `test/screenshots.test.ts` passed in 296 s; no shot in the tree changed (`git status` clean after it), and the work item commits none. |
| closed Row S15 of `frame/design.md` *User scenarios & acceptance*, the issue's second *Done when* item under a real login: a Claude Code pane under a subscription login hands over `rate_limits` in the form the stand-in run read (`frame/design.md` G1), and the daemon keeps it under the pane's account. The run is `OWLERY_PANE_ACCOUNT=<a signed-in account folder> pnpm run pane:status-line` in `apps/desktop`; it spends a little of that account's usage. Phase 1 ran the stand-in case of the same file with no login (`trail/phases/phase-1.md`); no party of the run holds a login. | A measurement nobody has taken, closed by the settle of release 0.11.0: re-homed to #1096, open in `owner: by hand`, since #1602 is `Part of #1096` and the issue's comment of 2026-12-19 names this run, `OWLERY_PANE_ACCOUNT=<a signed-in account folder> pnpm run pane:status-line` in `apps/desktop` under a subscription login. The rule of `docs/architecture.md` *Reading usage limits* that a pane's status line hands its limits to the daemon rests on it. |

## Not done

nothing
