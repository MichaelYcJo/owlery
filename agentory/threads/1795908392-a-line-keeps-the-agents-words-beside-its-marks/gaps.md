# Closing memo: 1795908392-a-line-keeps-the-agents-words-beside-its-marks

## Not verified

| Item | Who must answer |
|---|---|
| Phase 1's run of the built-app layer, `cd apps/desktop && OWLERY_BACKGROUND=1 pnpm run test:app`, which its *Verified by* cell names once at the phase's end because the phase changes what the built app is built from. The phase ran one built-app file, `test/decisions-and-questions.test.ts`. The other built-app files, among them those that import `src/renderer/view.ts` (`test/machine-dialog.test.ts`, `test/terminal-basics.test.ts`, `test/theme-controls.test.ts`, `test/work-item-menu.test.ts`), have not run against the changed renderer. The spawn of phase 1 withheld the command from the crafter. | the orchestrator, as a heavy command taking its turn on the machine |
| Phase 1: the typecheck of the whole app, `pnpm --filter @owlery/desktop run typecheck`. The phase typechecked the four TypeScript files it changed, and the files they import, with a configuration that names them. | the orchestrator, at the broad gate |
| The whole suite and the broad gate, `node scripts/gate.mjs` | the orchestrator, after the review rounds settle |
| The line's layout in the themes and appearances other than the one the built app opens in. The built-app case measures the row in Night watch only, and no theme sets a face for the second row's parts at phase 1's last commit. | phase 2's screenshot run of every theme, and the review that reads its shots |

## Not done

Nothing.
