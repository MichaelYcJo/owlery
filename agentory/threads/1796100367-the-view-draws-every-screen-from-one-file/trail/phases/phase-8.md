# Phase 8: 1796100367-the-view-draws-every-screen-from-one-file

## What this phase found

### The frame, judged before the build

The frame holds for this phase but for one place, named under *A departure from the frame* below. `frame/plan.md` *Technical context* says `apps/desktop/src/renderer/renderer.ts` holds the window's root, the dialogs, the form and the one `switch` over the daemon's messages, and at `633122f4` it did: 2,554 lines, with each dialog's elements, its `Asking`, its state, its functions and the listeners of its buttons. No other file imports `renderer.ts`, and `node apps/desktop/scripts/tests-reading.mjs apps/desktop/src/renderer/renderer.ts` prints no test file, so the built-app files are what read it.

The phase moves the dialogs and leaves to phase 9 the "New work item" form, the menus' presses and the table of handlers, as rows 8 and 9 of `frame/plan.md` *Phases* split them. The dialog of the Machine is none of a repository, a work item, the accounts or the daemon's end: its module `src/renderer/machine.ts` stood before this work, and its `MACHINE`, the listener of its button and the call of `initMachine` stay in the root.

### A departure from the frame

`onMessage` in the root read and wrote the state of two dialogs this phase moves. Its `done` arm cleared `trashing`, the removal whose answer moves the repository's folder to the Trash, and `renameRequest`, the rename the rename dialog waits on. Its `error` arm cleared both, and on a refused rename showed the refusal in the dialog. A module that imports a `let` cannot assign it, so the root cannot keep those lines once the state stands in `removal.ts` and `work-item-dialogs.ts`.

The build kept each piece of state in the module of its dialog, and moved the lines of `onMessage` that touch it into four functions of that module, which `onMessage` calls at the place the lines stood:

- `takeTrashed(message)` in `removal.ts` holds the eight lines of the `done` arm that move the folder to the Trash.
- `takeTrashRefused(message)` in `removal.ts` holds the line of the `error` arm that drops the Trash's move. The comment above it stays in `onMessage`.
- `takeRenamed(message)` in `work-item-dialogs.ts` holds the four lines of the `done` arm that close the rename dialog.
- `takeRenameRefusal(message, said)` in `work-item-dialogs.ts` holds the six lines of the `error` arm that show a refused rename. Its `return;` reads `return true;`, and a `return false;` follows the block, so `onMessage` calls it as `if (takeRenameRefusal(message, said)) return;`, as it calls `takeRenamePlan` and the other readers of a refusal.

Each function's parameter is named `message`, so the lines it holds are those of `onMessage` at `633122f4` with their indentation alone changed, and its order among the other calls of its arm is the order the lines had. The plan's row "How a part of `renderer.ts` or of `work-item-view.ts` receives the state it shares with another part" leaves this to the build. The departure is that `onMessage`, a unit of `src/renderer/` that the phase does not move, changes in four places beyond a citation, where *Scope* promises units that move whole. The proofer reads the four places in `git diff 633122f4 bf7454aa -- apps/desktop/src/renderer/renderer.ts`. Phase 9 cuts `onMessage` into the table of handlers, where the handler of `done` and that of `error` call these functions in the same order (`frame/plan.md` *Alternatives considered*, the chosen row on `renderer.ts`).

### Decisions of the build

- **The modules' names and the cut**, left to the build by the row "The names of the modules of *Scope* items 1, 3 and 4 other than H1's, and a finer cut than the subjects' table where a subject's module would pass about 500 lines" of `frame/plan.md` *Alternatives considered*. Each stands in `apps/desktop/src/renderer/`, beside the root:
  - `dialog.ts` (76 lines): what a dialog's wait on the daemon's answer needs, `Asking`, `asking`, `forget`, `opened`, `ask`, `answered` and `waiting`, with what the root and several dialogs read, `dialogOpen`, `repositoryOf` and `PLAN_WAIT_MS`.
  - `dialog-lists.ts` (98 lines): the lists several dialogs draw, `namedLines`, `namedRows`, `drawnFrom`, `drawWhereChanged`, `lossRow`, `lossParts` and `drawSessions`.
  - `work-item-dialogs.ts` (285 lines): the dialogs of a work item, its rename, its account, its route and the reverse of a decision.
  - `repository-dialogs.ts` (169 lines): the dialogs of a repository, its settings, its icon, its new group and the list of the hidden repositories.
  - `records.ts` (175 lines): the dialog of a repository's records place.
  - `removal.ts` (373 lines): a repository's removal, a work item's archive and delete, and the daemon's end, the subject of `view/removal.ts`, whose words they draw.
  - `accounts.ts` (233 lines): the Accounts dialog.

  `removal.ts`, `records.ts` and `accounts.ts` bear the names of the modules of `./view/` whose words they draw, as `machine.ts` and `issue-field.ts` of `src/renderer/` do. The dialogs of a repository and of a work item that no single module of `./view/` speaks for stand in a module named for whose dialogs they are. `removal.ts` keeps the daemon's end with the removal's dialogs, since `view/removal.ts` holds its words and `drawSessions` draws its lists as it draws theirs.
- **Each module wires its own buttons in an `init…` function, which the root calls.** The listeners of a dialog's buttons, fields and close stood at the root's top level. They stand, in their order, in `initWorkItemDialogs`, `initRepositoryDialogs`, `initRecords`, `initRemoval` and `initAccounts`, each statement with two spaces more of indentation, and the root calls each function where the first of its statements stood. The ground is the pattern of `initMachine`, `initKeepAwake` and `initSettings`, and *Scope* item 3, by which the root wires the parts. No listener changes its element or its event, and each element's listeners keep their order, since no dialog's element has a listener of the root or of another module.
- **What stays in the root.** `readAgain`, `takeHeadlessSession`, `drawLists`, `drawAccountsDialog` and `drawMachineDialog` each read several dialogs at a daemon's message, and `afterRegistration`, `FORM`, `registering` and `registeredLate` belong to the form's registration. They stay in `renderer.ts` for phase 9's table and form. So do `markTaken` and `restore`, which send a request and open no dialog.
- **Two comments over declarations that leave for two modules.** At `633122f4` one comment named the repository "the settings dialog, the icon's dialog, the dialog of a new group and the removal's dialog are each open on", over `settingsOf`, `iconOf`, `groupOf` and, four lines below, `removing`. `settingsOf`, `iconOf` and `groupOf` stand in `repository-dialogs.ts`, whose copy of the comment names the first three dialogs alone, and `removing` stands in `removal.ts` under the comment "The repository the removal's dialog is open on." A copy that named the removal's dialog would name a variable its file does not hold.
- **Units that gained `export`.** Each unit another module reads gained `export` and nothing else, and the mover printed them. No unit of a dialog's module reads a unit of the root: the mover stops where one does, and none did.
- **The imports of the folder.** Each dialog's module imports `dialog.ts`, `dialog-lists.ts`, `shared.ts`, `sidebar.ts`, `sign-in-pane.ts` or a module of `./view/`, and no dialog's module imports another dialog's or the root. Phase 6's script `circles.cjs` over `apps/desktop/src/renderer` printed `circles: 0`.
- **Citations** (*Scope* item 8). The new modules stand in the folder the units left, so a citation written from `src/renderer/` resolves from each of them. `grep -n -E '(\(|\s)\.\.?/[a-z]'` over the seven modules, imports aside, prints `./menu`, `./work-item-view`, `./sign-in-pane`, `./view/`, `./view/removal`, `./view/records`, `./view/accounts` and `./view/route`, and each names a file or a folder that stands. Across the tree, `git grep -n -E 'renderer\.ts|\./renderer\b|renderer/renderer' -- apps docs` outside `renderer.ts` prints the entry of `build.mjs`, which H3 keeps, and the citation of `onMessage` in `view/connection.ts`, which stays in the root. A citation of a unit by its name alone, such as `takeAccountsAnswer` in the root's comment of `drawAccountsDialog` or `showAccounts` in `sign-in-pane.ts`, names no file and stands as it stood, as in phases 1 to 7.
- **The heads.** The root's head comment names the module of each dialog it no longer holds. Each new module opens with a head comment that says what it holds.

### How the move was shown to hold

The phase moves units and adds no behaviour. So it adds no case and owes no `agentic mutate` run (`skills/verify/SKILL.md` *The narrow command still has to be able to fail*, the row "Names or places only"). The four functions carved from `onMessage` hold its lines and add no branch.

- Phase 6's script `compare.cjs` compared each top-level unit of the seven modules and of `renderer.ts` with `renderer.ts` at `633122f4`. 304 of the 321 units stand there verbatim, `export` aside. The other 17 are the four functions above, the five `init…` functions and the root's five calls of them, `onMessage`, and the two comments above. The script `compare-init.cjs` took the 42 statements of the five `init…` functions with two spaces of indentation off each line, and found each verbatim in `renderer.ts` at `633122f4`. `diff` of `onMessage` at `633122f4` and at `bf7454aa` prints the four places above and no other line.
- `tsc --noEmit --noUnusedLocals` printed the same nine errors as at phases 1 to 7, none in a file this phase changed.
- The runs of the *Verified by* cell, at `bf7454aa`:
  - `types` exited 0.
  - `unit`: `node apps/desktop/scripts/tests-reading.mjs` over the eight paths the phase changed printed no file and exited 0, so the run is not owed. The tree-wide files `test/layers.test.ts` and `test/tests-reading.test.ts` ran under `node scripts/test-in-electron.mjs` and exited 0, with 2 files and 8 cases passed.
  - The listing `cases` holds 1,392 entries, and `diff` with the listing phase 7 took at `6b5db526` exits 0. That listing stands for the commit before this phase, since `6b5db526` and `633122f4` differ in the work item's records alone (`git diff --quiet 6b5db526 633122f4 -- apps docs` exits 0).
  - `app` ran once on the bundle of `bf7454aa` and exited 0. 18 files passed and 2 were skipped, with 292 cases passed and 11 skipped, the counts that phases 1 to 7 gave.
  - `size`: the files the phase added are the seven modules above, the longest `removal.ts` at 373 lines. None passes 800. `renderer.ts` stands at 1,281 lines, which phase 9 cuts.
- `test/work-item-menu.test.ts` drives the rename dialog to its `done` and to the refusal "Give the work item a name.", the paths of `takeRenamed` and `takeRenameRefusal`. No case moves a folder to the Trash, as that file's head says, so the branch of `takeTrashed` that moves one runs in no case. Its lines are those of `onMessage` at `633122f4` with their indentation changed, which is a reading and no run, and `gaps.md` *Not verified* names it.

### Keep files

No line of `frame/keep-7.txt` changed: no kept line stands in a file this phase changed.
