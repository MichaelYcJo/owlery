# Closing memo: 1796278131-the-screenshot-run-list-names-no-frame-stage-view

## Scope confirmation

The plan is issue #495's *Done when*, as `routing.md` states: both editions of `docs/design.md` name the frame stage's view among the screenshot run's views, in the words `apps/desktop/test/screenshots.ts` gives its scene, and the list names every view the run takes and no other; with the version move to 0.3.4 and the inspection workflow's pin, which this work item carries as the release's first pull request.

## Not verified

| Item | Who must answer |
|---|---|
| closed The whole suite, the repository-wide lint and the typecheck in one run: the broad gate | executed `agentic gate --base origin/release/v0.3.4 --record` at `29e2ab25` against `e71a17ad`, 2026-12-03: BROAD GATE PASSED (`trail/gate.md`) — the orchestrator |
| closed The screenshot run at the head, since the diff changes `docs/design.md`, which the `screenshots` entry of `Check inputs` selects | executed `pnpm --filter @owlery/desktop run screenshots` at `5f3d6cb3`, 2026-12-03: 1 test passed, 76 screenshots, one for each of the 38 views of `VIEWS` in each appearance of Night watch, `frame` among them, showing the framer's place failed with the stage's failure under the approval line — the orchestrator |
| closed The work item's `check` on GitHub at the pull request | the orchestrator, at the pull request. Closed by the settle of release 0.3.4, answered: every check GitHub ran on this pull request (#721) at its head `7f451bad` passed, `check`, `records`, `inspection`, `app` and the three `unit` jobs among them (workflow runs 47049193807 and 47049193842), before its merge on 2026-12-03 |

## Not done

The work item commits no shots. Its diff changes no path under `apps/desktop/src/`, so the window draws as it did; the list in `docs/design.md` names what the run already takes.
