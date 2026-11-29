# Closing memo: the daemon names a merge of an unmerged branch

## Not verified

| Item | Who must answer |
|---|---|
| Phase 1's built-app batch, `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop`, which `frame/plan.md` row 1 names, since the built app is built from the daemon and the bundle. Its spawn left it to the broad gate | the orchestrator, at the broad gate |
| The test files of the first three layers that import a module phase 1 changed (`daemon.ts`, `chain.ts`, `chain-command.ts`, `worktrees.ts`, `shared/protocol.ts`) or one of the helpers `daemon-run.ts`, `chain-run.ts` and `chain-command-run.ts`, other than the five phase 1 ran: the list `grep -lE` over `apps/desktop/test/*.ts` prints for those imports | the orchestrator, at the broad gate |
| The whole suite, the typecheck and the broad gate `node scripts/gate.mjs` | the orchestrator, after the rounds settle |
| `worktrees.ts#takenWork` as built, run against this repository's two real cases of `frame/design.md` G6 (`aec7986a` against `84985880`, and `5e5a6e46` against `cad8c3c3^`). The framer's probe ran the same reading before the build, and the cases of scenarios 1 to 4 run it in temporary repositories | a measurement: the proofer of round 1, by a probe of the two commits |
| Phase 2's built-app batch, `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop`, which `frame/plan.md` row 2 names, since the renderer changed. Among its files are those of the app layer that import `renderer/view.ts` (`machine-dialog.test.ts`, `terminal-basics.test.ts`, `work-item-menu.test.ts`, `theme-controls.test.ts`). Its spawn left it to the broad gate | the orchestrator, at the broad gate |
| Scenario 10's shots read for what they show: the line of "Filter the history by tag" among those that need the person in both appearances of Night watch, with its sentence on its second row, cut by an ellipsis at the list's width | the proofer of round 1, reading the shots |

## Not done

- **The shots of phase 2's run of `pnpm run screenshots` other than the inbox's are not committed.** `frame/plan.md` row 2 names the inbox's shots, and the scene's new work item is the subject of no other view. The inbox's shots:

  ![Night watch light, inbox](../blob/84904ae14457ea7cd2993c58f203fc9e99463ba0/agentory/threads/1795962753-the-daemon-names-a-merge-of-an-unmerged-branch/screenshots/night-watch-light-inbox.png?raw=true)
  ![Night watch dark, inbox](../blob/84904ae14457ea7cd2993c58f203fc9e99463ba0/agentory/threads/1795962753-the-daemon-names-a-merge-of-an-unmerged-branch/screenshots/night-watch-dark-inbox.png?raw=true)
