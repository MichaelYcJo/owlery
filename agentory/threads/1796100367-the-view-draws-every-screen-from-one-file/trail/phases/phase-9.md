# Phase 9: 1796100367-the-view-draws-every-screen-from-one-file

## What this phase found

### The frame, judged before the build

The frame holds for this phase but for the places named under *Departures from the frame* below. At `85f4db1d`, `apps/desktop/src/renderer/renderer.ts` held 1,281 lines: the root, the "New work item" form, the menus' presses, the one `switch` of `onMessage`, and the units phase 8 left in the root for this phase. No other file imports `renderer.ts`, and `node apps/desktop/scripts/tests-reading.mjs` over the paths this phase changed prints no test file, so the built-app files are what read them.

Row 8 of `frame/plan.md` *Phases* holds one cell more than the table's header: an empty cell stands before its Status cell, which names `bf7454aa`. Phase 8's builder wrote that cell, and this phase's builder writes row 9's alone.

### Departures from the frame

**The lines that assigned the form's state outside the form.** `takeLists` and five places of `onMessage` assigned `formRequest`, `registering` or `registeredLate`. A module that imports a `let` cannot assign it, so those lines could not stay in the root once the form's state stands in `form.ts`. As phase 8 did for the rename dialog and the removal, the build moved each run of lines into a function of `form.ts`, which the root calls where the lines stood:

- `takeLateRegistration()` holds the six lines of `takeLists` that open the dialog of the records place for a registration whose repository the lists did not hold, at their indentation. The comment above them stays in `takeLists`.
- `takeCreated(message)` holds the `if` block of the `workItemCreated` arm that closes the form. The comment and the `tell` line above it stay in the handler, and read `formRequest` and `createdSays`, which `form.ts` exports.
- `takeHandedOver(message)` holds the `if` block of the `done` arm that closes the form after a hand-over. Its `return;` reads `return true;`, a `return false;` follows the block, and the handler calls it as `if (takeHandedOver(message)) return;`. The comment above it stays in the handler.
- `takeRegistered(message)` holds the `if` block of the `done` arm that ends the registration's wait, with its comment, in the same shape.
- `takeRegistrationRefused(message)` holds the line of the `error` arm that drops the registration.
- `takeFormRefusal(message, said)` holds the `if` branch of the `error` arm's last `if`, which shows the refusal in the form, with `return true;` at its end and `return false;` after it. The `else { tell(said); }` of that `if` reads `tell(said);` after `if (takeFormRefusal(message, said)) return;`, the shape of `takeRenameRefusal`.

The row "How a part of `renderer.ts` or of `work-item-view.ts` receives the state it shares with another part" of `frame/plan.md` *Alternatives considered* leaves this to the build. The departure is that `takeLists` and the handlers of `workItemCreated`, `done` and `error` change beyond a citation, where *Scope* promises units that move whole.

**The table of handlers.** The chosen row on `renderer.ts` of `frame/plan.md` *Alternatives considered* puts each kind of the daemon's messages through one table, and its handler calls each part in the order the `switch` had. The build wrote the table from the `switch` by a script, `table.py` in the builder's scratch directory:

- Each case's body is its handler's body, two spaces less indented.
- The `return;` that ended each case is gone, since a handler returns at its end. Each `return;` before a case's end stands.
- The braces of `case "ready": {`, `case "workItemCreated": {`, `case "workItemPlan": {` and `case "error": {` are gone, since a handler's body is a block.
- The kinds that shared one case's body share one function: `takeIssues` for `issues`, `issue` and `foundIssues`, and `takeOutput` for `replay` and `output`.
- The handlers of `exit` and `agent` hold a comment alone and take no parameter.

`onMessage` keeps its first two lines. It then calls the handler of the message's kind, where the table holds that kind as its own property. That test is a line beyond the move. The `switch` named no default, so a kind it did not name did nothing. Without the test, a kind the table does not hold would give `undefined` and throw at the call, and a kind spelled as a property every object inherits, such as `toString`, would call that property. A daemon of a later build can send a kind this window's build does not know. No case sends one, and `gaps.md` *Not verified* names the line.

Two comments name what the move put elsewhere, in a commit of their own, `84eba767`. The comment of the `recordFile` handler names the `error` handler, where it named the `error` arm. The comment of `afterRegistration` names `takeLateRegistration`, where it named `takeLists`, since the lines that open the dialog now stand in that function (*Scope* item 8).

### Decisions of the build

- **How the table is typed and where it stands**, left to the build by the row "How the table of handlers is typed and where it stands" of `frame/plan.md` *Alternatives considered*. `Handlers` maps each member of `ServerMessage["type"]` to a function of the message of that kind, `Extract<ServerMessage, { type: Kind }>`. So the typecheck refuses a table that lacks a kind, and each handler reads its message's fields at their kind's type. `HANDLERS` stands in `renderer.ts`, just before `onMessage`. Its handlers call the root's units, such as `takeLists`, `openSummary`, `openList`, `drawLists`, `readAgain`, `takeHeadlessSession`, `draws` and `refreshing`, so a module of its own would import the root, which imports it. `onMessage` casts the handler it looks up to a function of any `ServerMessage`, since TypeScript does not relate the kind that indexed the table to the message's type.
- **The modules' names**, left to the build by the row on the names of the modules of *Scope* items 1, 3 and 4. `form.ts` (478 lines) and `menus.ts` (146 lines) stand in `apps/desktop/src/renderer/` and bear the names of the modules of `./view/` whose words they draw, as `records.ts`, `removal.ts` and `accounts.ts` did at phase 8. `menus.ts` stands beside `menu.ts`, which draws a menu. The head of each says which it is.
- **What left the root.**
  - `form.ts`: the form's state, its elements, `issues`, `FORM`, `registering`, `registeredLate`, `REGISTERED_WAIT_MS`, the route's two choices, `afterRegistration`, the form's functions from `formPick` to `registerRepository`, and the six functions above. Its listeners stand, in their order, in `initForm`.
  - `menus.ts`: `rowButton`, `rowOf`, `lineIn`, `lineOf`, `pressMenu`, `openRepositoryMenu`, `openWorkItemMenu`, `onContextMenu` and `restore`. `initMenus` holds the listener of `contextmenu`.
  - `machine.ts`: `MACHINE`, the Machine dialog's wait on the daemon's answer, and `drawMachineDialog`.
  - `accounts.ts`: `drawAccountsDialog`.
  Each unit is the base's, `export` aside. `MACHINE` follows the elements `machine.ts` finds, and `drawMachineDialog` and `drawAccountsDialog` each follow the function that opens or draws their dialog, `openMachine` and `showAccounts`.
- **What stays in the root, with why.** *Scope* item 3 has the root connect to the daemon, hold which screen is in front, wire the parts and read the document's keys.
  - `openArchived` puts a screen in front, and reads `bringToFront` and `lists`. `pressMenu` calls it, so the root hands it to `menus.ts` at `initMenus(openArchived)`, and `menus.ts` holds it in a `let` of the same name. `pressMenu`'s body stands as it stood. This is the pattern of `initSummary`, under the row on shared state.
  - `onCommandKey`, `onKey` and `onMenuKey` are the document's keys. `onMenuKey` also reads `front`, `screens` and `listInFront`, and calls the menus through imports.
  - `drawLists`, `takeLists`, `readAgain`, `takeHeadlessSession` and `takeRepositories` each read several parts at one message. They are the handlers' calls of each part in its order, which the chosen row keeps in the root.
  - `markTaken` is a send that `initView` receives, with no state. It is none of the form, the menus or a dialog, and `work-item-view.ts`, whose press it serves, is phase 10's. Moving it there would change the parameters of `initView`, a unit this phase does not move.
  - The listener of the Machine button and the call of `initMachine` stay as the root's wiring. `initMachine` takes the dialog's Save from its caller since before this work, and moving the listener into `machine.ts` would change that unit's body and its parameter. The root imports `MACHINE` for both.
- **The order of the listeners.** `initForm()` stands where the form's first listener stood. `initWorkItemDialogs()` stood between the form's `close` listener and its `submit` listener, and now follows all of the form's listeners. It adds listeners to the elements of the rename, reverse, account and route dialogs alone, so no element's listeners change their order. `initMenus(openArchived)` stands where the listener of `contextmenu` stood, so the document's listeners keep their order.
- **When the form's elements are found.** `issues = issueField(…)` and the form's `byId` calls run as `form.ts` is evaluated, before the root's body, where they ran inside it. The dialogs' modules of phase 8 call `byId` at evaluation too, so the page's elements stand by then. No other module adds a listener to the elements `issueField` finds, the `work-item-issue…` ids.
- **Exports.** Each unit another module reads gained `export` and nothing else. Two of them are `let`s, `formRequest` and `createdSays`, which the `workItemCreated` handler reads and does not assign.
- **The imports of the folder.** `form.ts` imports `records.ts`, and `menus.ts` imports `work-item-dialogs.ts`, `repository-dialogs.ts`, `records.ts` and `removal.ts`. None of them imports `form.ts` or `menus.ts`, and no module but the root imports the root. Phase 6's script `circles.cjs` over `apps/desktop/src/renderer` printed `circles: 0`.
- **Citations** (*Scope* item 8). The new modules stand in the folder the units left, so a citation written from `src/renderer/` resolves from each of them. `git grep -n -E 'renderer\.ts|\./renderer\b|renderer/renderer' -- apps docs` outside `renderer.ts` prints the entry of `build.mjs`, which H3 keeps, and the citation of `onMessage` in `view/connection.ts`. `onMessage` stays in the root. For each unit that moved, `git grep -n -w <name> -- apps docs` outside the five files this phase changed prints no comment that names it with a file.
- **The heads.** The root's head comment names `./form`, `./menus` and `./machine` for what it no longer holds, and names the table and the wiring. The head of `machine.ts` names `MACHINE`. Each new module opens with a head comment that says what it holds.
- **The root's size.** At `84eba767`, `renderer.ts` stands at 735 lines, under 800 and over the 500 the work aims at. The table holds the handler of each kind in 225 of them, and the root's other units are the screens in front, the keys and the wiring of *Scope* item 3.

### How the move was shown to hold

The phase moves units, and turns a `switch` into a table with the same bodies. No unit adds behaviour, so the phase adds no case and owes no `agentic mutate` run (`skills/verify/SKILL.md` *The narrow command still has to be able to fail*, the row "Names or places only"). The six functions above hold lines of the base, and the test before the call keeps what the `switch` did for a kind it did not name.

- Phase 6's script `compare.cjs` compared each top-level unit of `form.ts`, `menus.ts`, `renderer.ts`, `machine.ts` and `accounts.ts` at `0a4eb976` with `renderer.ts`, `machine.ts` and `accounts.ts` at `85f4db1d`. Of 179 units, 162 stand there verbatim, 17 of them with `export` added. The other 17 are the six functions above, `initForm`, `initMenus` and the `let` it sets, `takeLists`, `Handlers`, `takeIssues`, `takeOutput`, `HANDLERS`, `onMessage`, and the root's calls `initForm();` and `initMenus(openArchived);`. At `84eba767` the comment of `afterRegistration` makes it the eighteenth.
- `compare-init.cjs` took the 15 statements of `initForm` and `initMenus` with two spaces of indentation off each line, and found 14 verbatim in `renderer.ts` at `85f4db1d`. The fifteenth is `openArchived = opens;`.
- A script found the lines of each of the six functions in `renderer.ts` at `85f4db1d`, contiguous, with `return true;` read as `return;` and `return false;` left out. `takeLateRegistration`'s lines stand there at their indentation, and the others four spaces deeper. `takeFormRefusal` is found that way but for its `return true;`, where the base's block had an `else`.
- The script `unswitch.py` wrote the table back as a `switch`, each handler's body under its `case` two spaces deeper with a `return;` at its end. `diff` of that and `onMessage` at `85f4db1d` printed the five places of the form's state above and no other line.
- `tsc --noEmit --noUnusedLocals` printed the same nine errors as at phases 1 to 8, none in a file this phase changed.
- The runs of the *Verified by* cell, at `0a4eb976`:
  - `types` exited 0, and again at `84eba767`, whose change is two comments.
  - `unit`: `node apps/desktop/scripts/tests-reading.mjs` over the five paths the phase changed printed no file and exited 0, so the run is not owed. The tree-wide files `test/layers.test.ts` and `test/tests-reading.test.ts` ran under `node scripts/test-in-electron.mjs` and exited 0, with 2 files and 8 cases passed.
  - The listing `cases` holds 1,392 entries, and `diff` with the listing phase 8 took at `bf7454aa` exits 0. That listing stands for the commit before this phase, since `bf7454aa` and `85f4db1d` differ in the work item's records alone (`git diff --quiet bf7454aa 85f4db1d -- apps docs` exits 0).
  - `app` ran once on the bundle of `0a4eb976` and exited 0, after the launcher waited for another worktree's run to end. 18 files passed and 2 were skipped, with 292 cases passed and 11 skipped, the counts phases 1 to 8 gave.
  - `size`: the files the phase added are `form.ts`, 478 lines, and `menus.ts`, 146 lines.
- The search of phase 7, run again at `0a4eb976`, printed the kept lines alone (`diff` with `frame/keep-7.txt` exits 0).
- Among the built-app files of the run `app`, `test/work-item-form.test.ts` drives the form, and `test/work-item-menu.test.ts` the menus. `test/records-dialog.test.ts` registers repositories the lists did not hold through the form's choice to register a repository alone. The daemon sends a `done` before the `inbox` that carries what it changed (the comment of `done` in `src/shared/protocol.ts`), so those cases take the path of `takeRegistered` and `takeLateRegistration`. No case sends the window a kind of message it does not know. That line is a reading and no run, and `gaps.md` *Not verified* names it.

### Keep files

No line of `frame/keep-7.txt` changed: no kept line stands in a file this phase changed.
