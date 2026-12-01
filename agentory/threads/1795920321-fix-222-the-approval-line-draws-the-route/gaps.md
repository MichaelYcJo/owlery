# Closing memo: 1795920321-fix-222-the-approval-line-draws-the-route

## Not verified

| Item | Who must answer |
|---|---|
| closed Phase 1: every built-app file, `OWLERY_BACKGROUND=1 pnpm run test:app`, which `plan.md` *Verified by* names for a phase that changes what the built app is built from. The spawn refused it on the shared machine. `approval-line.test.ts` and `screenshots.test.ts` ran alone. | answered by the orchestrator's broad gate, `trail/gate.md` `run: 1587e8e6 against aced9dfb`, whose suite (`pnpm -r run check`) runs the repository's typecheck and every layer's files, the built-app layer among them, and passed; and by PR #445's green `check` at its merge `3ba85fc6`, whose `unit` shards run the typecheck and the three layers and whose `app` job runs the built-app files. |
| closed Phase 1: the whole suite and the repository's typecheck. The typecheck ran over the changed files and what they import. | answered by the orchestrator's broad gate, `trail/gate.md` `run: 1587e8e6 against aced9dfb`, whose suite (`pnpm -r run check`) runs the repository's typecheck and every layer's files, the built-app layer among them, and passed; and by PR #445's green `check` at its merge `3ba85fc6`, whose `unit` shards run the typecheck and the three layers and whose `app` job runs the built-app files. |
| closed phase 1: the scene of `screenshots.test.ts`, which runs only under `OWLERY_SCREENSHOTS` and was skipped, and so its waits on the view's approval line | phase 2's screenshot run at `3f8071ed` passed every wait in each theme and appearance, 150 shots (`trail/phases/phase-2.md`) |
| closed Phase 2: every built-app file, `OWLERY_BACKGROUND=1 pnpm run test:app`, after the scene of the screenshot run changed. The run itself ran alone. | answered by the orchestrator's broad gate, `trail/gate.md` `run: 1587e8e6 against aced9dfb`, whose suite (`pnpm -r run check`) runs the repository's typecheck and every layer's files, the built-app layer among them, and passed; and by PR #445's green `check` at its merge `3ba85fc6`, whose `unit` shards run the typecheck and the three layers and whose `app` job runs the built-app files. |
| closed Phase 2: the whole suite and the repository's typecheck. The typecheck ran over the two changed screenshot files and what they import. | answered by the orchestrator's broad gate, `trail/gate.md` `run: 1587e8e6 against aced9dfb`, whose suite (`pnpm -r run check`) runs the repository's typecheck and every layer's files, the built-app layer among them, and passed; and by PR #445's green `check` at its merge `3ba85fc6`, whose `unit` shards run the typecheck and the three layers and whose `app` job runs the built-app files. |
| closed Round 1's fix pass: every built-app file, `OWLERY_BACKGROUND=1 pnpm run test:app`, the whole suite and the repository's typecheck after the fix of a work item with no route. `approval-line.test.ts` and the screenshot run ran alone, and the typecheck over the changed files. | answered by the orchestrator's broad gate, `trail/gate.md` `run: 1587e8e6 against aced9dfb`, whose suite (`pnpm -r run check`) runs the repository's typecheck and every layer's files, the built-app layer among them, and passed; and by PR #445's green `check` at its merge `3ba85fc6`, whose `unit` shards run the typecheck and the three layers and whose `app` job runs the built-app files. |
| closed The first local broad gate at `1587e8e6` failed `test/daemon-restart.test.ts` > "holds one line of a daemon that SIGTERM stopped…" with `expected [] to have a length of 1 but got +0`, the stop line not yet in `daemon.log`; this work changes nothing on that path, and the second gate passed | re-homed to #441, which finds why the daemon's stop line was not yet in `daemon.log` when a case read it. |

## Not done

Phase 1. `docs/product.md` item 1 of its list and its line in `docs/product.ko.md` still say "Each role has a place" and "역할마다 자리가 있고". Under a route, HEAD draws only the places the route holds and the places something says of. The frame's *Scope* names neither document, and its `## Rule changes` holds the no-change block, so the phase did not write them. Whether the line is rewritten in this pull request or stated in a rule change for the settle is the framer's fold, which the orchestrator orders.

Phase 1. The screenshot paragraph of `docs/design.md` and `docs/design.ko.md` still says "two finished places, one not started and the inspector's place" for the view's work item, which under the whole Owl Chain now holds no framer's place. `frame/design.md` *Scope* item 6 gives that sentence to phase 2, and the spawn kept phase 1 to *Scope* items 1 to 5, because #50 changes the same paragraph and `plan.md` *Overlap with the release* has #50 merge first.

Phase 2. Both items phase 1 left here are taken. The orchestrator folded `docs/product.md`'s line into `frame/design.md` `## Rule changes` for the settle (`65dab2f2`). Phase 2 rewrote the screenshot paragraph in both editions (`44a173e3`).

Phase 2. The shots of 14 of the run's 25 views are not committed. Each draws no approval line, draws it past the column's scroll, or draws it under a dialog's backdrop, where its drawing is the inbox's or the view's that the committed shots carry. `trail/phases/phase-2.md` names each.
- The screenshots this work commits, eleven views in every theme and appearance:
  ![desk-dark-direct](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/desk-dark-direct.png?raw=true)
  ![desk-dark-find](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/desk-dark-find.png?raw=true)
  ![desk-dark-finished](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/desk-dark-finished.png?raw=true)
  ![desk-dark-inbox](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/desk-dark-inbox.png?raw=true)
  ![desk-dark-inspection-only](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/desk-dark-inspection-only.png?raw=true)
  ![desk-dark-lapsed](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/desk-dark-lapsed.png?raw=true)
  ![desk-dark-menu](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/desk-dark-menu.png?raw=true)
  ![desk-dark-parked](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/desk-dark-parked.png?raw=true)
  ![desk-dark-reviewed](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/desk-dark-reviewed.png?raw=true)
  ![desk-dark-tabs](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/desk-dark-tabs.png?raw=true)
  ![desk-dark-view](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/desk-dark-view.png?raw=true)
  ![desk-light-direct](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/desk-light-direct.png?raw=true)
  ![desk-light-find](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/desk-light-find.png?raw=true)
  ![desk-light-finished](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/desk-light-finished.png?raw=true)
  ![desk-light-inbox](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/desk-light-inbox.png?raw=true)
  ![desk-light-inspection-only](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/desk-light-inspection-only.png?raw=true)
  ![desk-light-lapsed](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/desk-light-lapsed.png?raw=true)
  ![desk-light-menu](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/desk-light-menu.png?raw=true)
  ![desk-light-parked](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/desk-light-parked.png?raw=true)
  ![desk-light-reviewed](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/desk-light-reviewed.png?raw=true)
  ![desk-light-tabs](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/desk-light-tabs.png?raw=true)
  ![desk-light-view](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/desk-light-view.png?raw=true)
  ![night-watch-dark-direct](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/night-watch-dark-direct.png?raw=true)
  ![night-watch-dark-find](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/night-watch-dark-find.png?raw=true)
  ![night-watch-dark-finished](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/night-watch-dark-finished.png?raw=true)
  ![night-watch-dark-inbox](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/night-watch-dark-inbox.png?raw=true)
  ![night-watch-dark-inspection-only](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/night-watch-dark-inspection-only.png?raw=true)
  ![night-watch-dark-lapsed](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/night-watch-dark-lapsed.png?raw=true)
  ![night-watch-dark-menu](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/night-watch-dark-menu.png?raw=true)
  ![night-watch-dark-parked](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/night-watch-dark-parked.png?raw=true)
  ![night-watch-dark-reviewed](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/night-watch-dark-reviewed.png?raw=true)
  ![night-watch-dark-tabs](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/night-watch-dark-tabs.png?raw=true)
  ![night-watch-dark-view](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/night-watch-dark-view.png?raw=true)
  ![night-watch-light-direct](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/night-watch-light-direct.png?raw=true)
  ![night-watch-light-find](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/night-watch-light-find.png?raw=true)
  ![night-watch-light-finished](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/night-watch-light-finished.png?raw=true)
  ![night-watch-light-inbox](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/night-watch-light-inbox.png?raw=true)
  ![night-watch-light-inspection-only](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/night-watch-light-inspection-only.png?raw=true)
  ![night-watch-light-lapsed](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/night-watch-light-lapsed.png?raw=true)
  ![night-watch-light-menu](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/night-watch-light-menu.png?raw=true)
  ![night-watch-light-parked](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/night-watch-light-parked.png?raw=true)
  ![night-watch-light-reviewed](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/night-watch-light-reviewed.png?raw=true)
  ![night-watch-light-tabs](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/night-watch-light-tabs.png?raw=true)
  ![night-watch-light-view](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/night-watch-light-view.png?raw=true)
  ![register-dark-direct](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/register-dark-direct.png?raw=true)
  ![register-dark-find](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/register-dark-find.png?raw=true)
  ![register-dark-finished](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/register-dark-finished.png?raw=true)
  ![register-dark-inbox](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/register-dark-inbox.png?raw=true)
  ![register-dark-inspection-only](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/register-dark-inspection-only.png?raw=true)
  ![register-dark-lapsed](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/register-dark-lapsed.png?raw=true)
  ![register-dark-menu](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/register-dark-menu.png?raw=true)
  ![register-dark-parked](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/register-dark-parked.png?raw=true)
  ![register-dark-reviewed](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/register-dark-reviewed.png?raw=true)
  ![register-dark-tabs](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/register-dark-tabs.png?raw=true)
  ![register-dark-view](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/register-dark-view.png?raw=true)
  ![register-light-direct](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/register-light-direct.png?raw=true)
  ![register-light-find](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/register-light-find.png?raw=true)
  ![register-light-finished](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/register-light-finished.png?raw=true)
  ![register-light-inbox](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/register-light-inbox.png?raw=true)
  ![register-light-inspection-only](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/register-light-inspection-only.png?raw=true)
  ![register-light-lapsed](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/register-light-lapsed.png?raw=true)
  ![register-light-menu](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/register-light-menu.png?raw=true)
  ![register-light-parked](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/register-light-parked.png?raw=true)
  ![register-light-reviewed](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/register-light-reviewed.png?raw=true)
  ![register-light-tabs](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/register-light-tabs.png?raw=true)
  ![register-light-view](../blob/c144f214/agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/register-light-view.png?raw=true)
