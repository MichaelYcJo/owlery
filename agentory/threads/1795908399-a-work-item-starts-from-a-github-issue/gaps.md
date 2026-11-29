# Closing memo: 1795908399-a-work-item-starts-from-a-github-issue

## Not verified

| Item | Who must answer |
|---|---|
| Phase 1's `OWLERY_BACKGROUND=1 pnpm run test:app`, which `frame/plan.md` names once at the phase's end: the built-app files other than `test/role-bundle.test.ts` load the daemon this phase changed, and none of them ran | the orchestrator, by that run |
| The broad gate over phase 1's tree: the whole suite of `apps/desktop` and the files of the unit suite that read a changed path and are not named in `trail/phases/phase-1.md` *Runs* | the orchestrator, by `node scripts/gate.mjs` |
| closed That a creation from an issue commits the record before `worktree-setup.ts#beginSetup` copies a path, which `daemon.ts`'s `createWorkItem` case orders and no case watches with a `.worktreeinclude` | read by review round 1, `trail/rounds/round-1.md` *Confirmations*, the paragraph on the undo: the record is committed in `recordPicked` before `beginSetup` runs |
| Phase 2's `OWLERY_BACKGROUND=1 pnpm run test:app`, which `frame/plan.md` names once at the phase's end: every built-app file loads the renderer phase 2 changed, and `test/daemon-restart.test.ts`, `test/korean-input.test.ts`, `test/notification-click.test.ts` and `test/theme-controls.test.ts` start `test/fixtures/receiver.sh`, which it changed; of them only `test/work-item-form.test.ts`, `test/work-item-menu.test.ts` and `test/screenshots.test.ts` ran | the orchestrator, by that run |
| The broad gate over phase 2's tree | the orchestrator, by `node scripts/gate.mjs` |
| closed The "Issue" field and its list in the themes Register and Desk: the screenshot run drew Night watch alone, and the list's ground, edge and selected row are the theme's tokens | seen in `register-dark-issues.png` and `desk-light-issues.png` of the run in every theme over `a9a7c320`, after the merge of `release/v0.3.0`: the list stands on its own ground with its edge, and the highlighted row is drawn as a selected line |
| The merge of `release/v0.3.0` (`4384fe55`) and the commits after it ran the files the merge's resolutions and the route's swap touched, `logic` and `process` three a command, each `pty` and built-app file alone. `OWLERY_BACKGROUND=1 pnpm run test:app` and the whole suite of `apps/desktop` did not run over the merged tree | the orchestrator, by `node scripts/gate.mjs` |
| The fix pass of round 1 ran `test/role-bundle.test.ts` and `test/daemon-work-items.test.ts`, each alone. The typecheck, `OWLERY_BACKGROUND=1 pnpm run test:app` and the whole suite of `apps/desktop` did not run over its tree, which changes `daemon.ts`, the bundle's `agents/inspector.md` and `agents/proofer.md`, and those two test files | the orchestrator, by `node scripts/gate.mjs` and `test:app` |

## Not done

- The issue's number stands on the lines of the inbox, the history and the archived screen, which `list.ts#lineElement` draws, and not on the sidebar's lines or the summary's. `trail/phases/phase-2.md` names it.
- The list of the issues assigned to the person is asked for 100 at most, as the newest are, and the field says a cut list's foot of the newest alone. A person assigned more than 100 open issues sees the first 100 of them, with no word that more stand.
- A person who works by the keyboard opens the issue of a line from its menu, "Open issue #<number> on GitHub": the number on the line takes no focus of its own, since it stands inside the line's button.

- A failure after the record's commit, in the setup's copy or the store's write, is not undone: the branch and its commit stay, as a creation's worktree stays today. `worktree-setup.ts#beginSetup` records a failed copy and does not throw for it, so the undo covers the steps that can fail, the branch's making, the records root's check, the directory's write and the commit. `trail/phases/phase-1.md` names this narrowing of `frame/design.md` *Scope* item 3.
- A creation from an issue on the route "Direct, no records" is refused by the daemon with a sentence the form shows under its buttons, since the direct route writes no directory under `agentory/threads/` (`docs/iadd.md` *A work item's route*) and the issue's record stands in one. The form still offers "Direct, no records" while an issue is picked; it learns of the refusal only at "Create". Issue #435 holds the form's side.
- The "Issue" field stands above "Name", as `frame/design.md` *Scope* item 6 places it, and #372's "Route" and "When it is done" stand under "Open", as `docs/design.md` *Components and their states* places them. The two are not side by side in the form.
- The screenshots this work commits, Night watch in both appearances:
  ![dark dialog](../blob/d65a7674/agentory/threads/1795908399-a-work-item-starts-from-a-github-issue/screenshots/night-watch-dark-dialog.png?raw=true)
  ![light dialog](../blob/d65a7674/agentory/threads/1795908399-a-work-item-starts-from-a-github-issue/screenshots/night-watch-light-dialog.png?raw=true)
  ![dark issues](../blob/d65a7674/agentory/threads/1795908399-a-work-item-starts-from-a-github-issue/screenshots/night-watch-dark-issues.png?raw=true)
  ![light issues](../blob/d65a7674/agentory/threads/1795908399-a-work-item-starts-from-a-github-issue/screenshots/night-watch-light-issues.png?raw=true)
  ![dark inbox](../blob/d65a7674/agentory/threads/1795908399-a-work-item-starts-from-a-github-issue/screenshots/night-watch-dark-inbox.png?raw=true)
  ![light inbox](../blob/d65a7674/agentory/threads/1795908399-a-work-item-starts-from-a-github-issue/screenshots/night-watch-light-inbox.png?raw=true)
  ![dark view](../blob/d65a7674/agentory/threads/1795908399-a-work-item-starts-from-a-github-issue/screenshots/night-watch-dark-view.png?raw=true)
  ![light view](../blob/d65a7674/agentory/threads/1795908399-a-work-item-starts-from-a-github-issue/screenshots/night-watch-light-view.png?raw=true)
  ![dark menu](../blob/d65a7674/agentory/threads/1795908399-a-work-item-starts-from-a-github-issue/screenshots/night-watch-dark-menu.png?raw=true)
  ![light menu](../blob/d65a7674/agentory/threads/1795908399-a-work-item-starts-from-a-github-issue/screenshots/night-watch-light-menu.png?raw=true)
