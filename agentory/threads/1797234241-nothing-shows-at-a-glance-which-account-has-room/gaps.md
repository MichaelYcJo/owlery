# Closing memo: 1797234241-nothing-shows-at-a-glance-which-account-has-room

## Not verified

| Item | Who must answer |
|---|---|
| The daemon's reading of a login under an API key, S5 of `frame/design.md`, on the real path: a work item's stage run under an account logged in to Claude Code with an API key, whose `accounts` message then carries `keyed` true. Phase 1's cases show it through the fake adapter reporting a cost not converted (`trail/phases/phase-1.md`). No machine of the run holds such a login, and the run spends that key's money. | a person, as `frame/questions.md` Q4 names; its default leaves the mark to the cases |
| The whole suite, the repository's lint and its typecheck over the work item's tree, which phase 1's scoped runs do not stand in for. | the orchestrator, at the broad gate after the build and the review rounds |
| `apps/desktop/test/machine-dialog.test.ts` on the work item's tree: in phase 3's runs it failed in 4 of 11 runs at this work item's commits, `220ae8403` and `d0e424215`, three times with the window's page loaded again under the case opening "lays out six panes in three columns" and once with a process left standing at the app's stop, and passed in 4 of 4 runs at the merge base with `origin/release/v0.8.0` (`trail/phases/phase-3.md` *The suite commands*). Whether this work makes the failure, or the machine's load alone does, is not settled. | the orchestrator, at the broad gate, which runs the file again and reads it against the base |
| The screenshot run of every theme in one run: `OWLERY_SCREENSHOT_THEMES=all` at `da990d36e` ended at the case's limit of 300 s after 329 of its 426 shots, so the shots committed come from that run for Night watch and Register and from a second run of Night watch and Desk, which took 268 s (`trail/phases/phase-4.md` *The suite commands*). The limit in `apps/desktop/test/screenshots.test.ts` no longer holds a run of three themes. | the orchestrator, who decides whether the limit or the run's form changes, in this work or in an issue of its own |

## Not done

The `screenshots` entry of `Check inputs` in `agentory/config.json` names `apps/desktop/test/screenshots-usage.ts`, which phase 4 adds, and does not name `apps/desktop/test/screenshots-release.ts`, which #919 added and which this work does not change, so a change of the release view alone starts no screenshot run. Naming it is outside this work's request; the orchestrator reads it as a leftover for #919's line of work.

No phase writes the operations of `frame/design.md` `## Rule changes` into `docs/`: in this repository the settle applies them at the release, so each `from:` text stays in `docs/` as the settle and the inspector read it. Phase 2 wrote the operations of the usage meter's and the usage panel's rows and of the row of *The patterns of the nearest products* at `52e219d19`, and took them back at `59388c864` on the orchestrator's correction (`trail/phases/phase-2.md`).
