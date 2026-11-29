# Closing memo: the daemon names a merge of an unmerged branch

## Not verified

| Item | Who must answer |
|---|---|
| closed Phase 1's built-app batch, `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop`, which `frame/plan.md` row 1 names, since the built app is built from the daemon and the bundle. Its spawn left it to the broad gate | answered by the orchestrator's broad gate, `trail/gate.md` `run: 18601bb6 against 23c32bdd`, whose suite `pnpm -r run check` runs every layer, the app layer among them |
| closed The test files of the first three layers that import a module phase 1 changed (`daemon.ts`, `chain.ts`, `chain-command.ts`, `worktrees.ts`, `shared/protocol.ts`) or one of the helpers `daemon-run.ts`, `chain-run.ts` and `chain-command-run.ts`, other than the five phase 1 ran: the list `grep -lE` over `apps/desktop/test/*.ts` prints for those imports | answered by the orchestrator's broad gate, `trail/gate.md` `run: 18601bb6 against 23c32bdd`, whose suite `pnpm -r run check` runs every layer, the app layer among them |
| closed The whole suite, the typecheck and the broad gate `node scripts/gate.mjs` | answered by the orchestrator's broad gate, `trail/gate.md` `run: 18601bb6 against 23c32bdd`, whose suite `pnpm -r run check` runs every layer, the app layer among them |
| closed `worktrees.ts#takenWork` as built, run against this repository's two real cases of `frame/design.md` G6 (`aec7986a` against `84985880`, and `5e5a6e46` against `cad8c3c3^`). The framer's probe ran the same reading before the build, and the cases of scenarios 1 to 4 run it in temporary repositories | answered by review round 1, `trail/rounds/round-1.md` *Confirmations*: the built reader names both real cases of G6 |
| closed Phase 2's built-app batch, `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop`, which `frame/plan.md` row 2 names, since the renderer changed. Among its files are those of the app layer that import `renderer/view.ts` (`machine-dialog.test.ts`, `terminal-basics.test.ts`, `work-item-menu.test.ts`, `theme-controls.test.ts`). Its spawn left it to the broad gate | answered by the orchestrator's broad gate, `trail/gate.md` `run: 18601bb6 against 23c32bdd`, whose suite `pnpm -r run check` runs every layer, the app layer among them |
| closed Scenario 10's shots read for what they show: the line of "Filter the history by tag" among those that need the person in both appearances of Night watch, with its sentence on its second row, cut by an ellipsis at the list's width | answered by review round 1, `trail/rounds/round-1.md` *Confirmations*, which read the shots |
| closed The fix pass of round 1's view "took" read for what it shows: the whole sentence of the commit the branch took after the approval line and before the commits, wrapped, in `--state-failed`, in both appearances of Night watch. The preview draws it by the same `shared.ts#detail`, and no shot shows the preview of that work item, since the inbox's preview shows another | answered by review round 2, `trail/rounds/round-2.md` *Confirmations*, which read the shots |

## Not done

- **The shots of the fix pass's run of `pnpm run screenshots` other than the inbox's and the view "took"'s are not committed.** `frame/design.md` *Scope* item 10 names those two, and the scene's work item of *Scope* item 10 is the subject of no other view. The shots of both, from one run at `2ac60561`:

  ![Night watch light, inbox](../blob/83c1f3643c29aec570e23e22ca9b62eb7e169cab/agentory/threads/1795962753-the-daemon-names-a-merge-of-an-unmerged-branch/screenshots/night-watch-light-inbox.png?raw=true)
  ![Night watch dark, inbox](../blob/83c1f3643c29aec570e23e22ca9b62eb7e169cab/agentory/threads/1795962753-the-daemon-names-a-merge-of-an-unmerged-branch/screenshots/night-watch-dark-inbox.png?raw=true)
  ![Night watch light, took](../blob/83c1f3643c29aec570e23e22ca9b62eb7e169cab/agentory/threads/1795962753-the-daemon-names-a-merge-of-an-unmerged-branch/screenshots/night-watch-light-took.png?raw=true)
  ![Night watch dark, took](../blob/83c1f3643c29aec570e23e22ca9b62eb7e169cab/agentory/threads/1795962753-the-daemon-names-a-merge-of-an-unmerged-branch/screenshots/night-watch-dark-took.png?raw=true)
