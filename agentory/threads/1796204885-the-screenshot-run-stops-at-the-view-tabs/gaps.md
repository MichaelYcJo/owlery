# Closing memo: 1796204885-the-screenshot-run-stops-at-the-view-tabs

## Scope confirmation

The plan is issue #560's *Done when*, as `routing.md` states: name the cause of the stop at the view `tabs` by a run, and have the screenshot run pass `tabs` and every view after it at the head that holds the fix, with the machine loaded.

## Not verified

| Item | Who must answer |
|---|---|
| closed The whole suite, the repository-wide lint and the typecheck in one run: the broad gate, which no agent runs (contract rule 2) | executed `agentic gate --base origin/release/v0.3.3 --record` at `ab693018` against `5f460565`, 2026-12-02: BROAD GATE PASSED (`trail/gate.md`) — the orchestrator |
| closed The work item's `check` on GitHub at the pull request | the orchestrator, at the pull request Closed by the settle of release 0.3.3, answered: every job of `check` and the `inspection` check passed on this pull request (#664). |

## Not done

The change stands in the screenshot run's view steps, `apps/desktop/test/screenshots-views.ts`, and nowhere in `apps/desktop/src/`. The overflow of the tab strip that hid the blue tab is the app's, and is not changed here; `trail/phases/phase-1.md` gives the reason and the measurement. The same press without a check of what stands at the point is written in other test files outside the screenshot run. They are not changed, since none of them fails and this work's route is the screenshot run's case; the phase record lists them.

The work item commits no shots. Its diff changes no path under `apps/desktop/src/renderer/` or `apps/desktop/src/shared/`, so the window draws as it did. The shot of `tabs` does change, because the run now scrolls the strip before it takes the shot, and a work item that commits that view's shots takes it from the run at its own head.
