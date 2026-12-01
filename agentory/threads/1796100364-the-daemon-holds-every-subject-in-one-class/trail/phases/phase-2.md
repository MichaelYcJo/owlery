# Phase 2: 1796100364-the-daemon-holds-every-subject-in-one-class

## What this phase found

### The frame held

The frame holds for this phase. Each path, member and import it names stood at `3b387d69` where it says. G3 named `accounts.test.ts` as the one file that imports `REFRESH_PROMPT`, and no file imported `REFRESH_LIMIT_MS`. No unit this phase moved stands in a file another part of #532 moves. The phase met no keep file, since the frame has none.

### The accounts' part, in the form phase 1 set (H3)

The accounts stand in `AccountsSubject`, in `apps/desktop/src/daemon/daemon-accounts.ts`, in the form phase 1 recorded. The module declares `AccountsOptions`, the narrow types `AccountsPane` and `AccountsHeadless`, and `AccountsUses`. `AccountsUses` names the shared state (`store`, `accounts`, `sessions`, `headless`, `clients`) and the acts of other subjects (`isClosed`, `send`, `broadcast`, `broadcastInbox`, `startSession`, `closePane`). The constructor copies each into a private field of the same name. The mark that the daemon closed is read through a private getter `closed`, as in phase 1. The module imports nothing from `./daemon`, so G9's search prints no line of it.

One part of the form is new. `endAdd` takes the pane whose sign-in ended and hands it back to the root's `closePane`, which takes the root's `Session`. A narrow type would not let that pane reach `closePane`, so the class takes the pane's type as a type parameter, and the root builds `AccountsSubject<Session>`. The parameter is named `Session`, so the signature of `endAdd` moved unchanged (`pane?: Session`). The handler table names the accounts' handlers as a `Pick` of the class (`Subjects.accounts` in `daemon-handlers.ts`), since those methods do not depend on the pane's type.

Grounds: H3 has a module receive what it uses by name, and A4 has a body move whole. A cast in the root's arrow would also have reached `closePane`, but the typecheck would no longer hold the pane's type. Judged against `frame/design.md` H3 and `frame/plan.md` A1 and A4.

### Where the account store stands

`AccountStore` is built by the root and passed by name as `accounts`. The store is shared state, not the accounts' alone. A pane's start (`startSession`), a headless session's start (`beginHeadless`), a headless session's limit event and a pane's exit (`watchProcess`) read or write it, and phase 3 moves those. The clear of the settings that name no account kept, which the root's constructor ran right after building the store, moved whole into the subject's constructor. The root builds the subject at the place that clear stood, so the clear runs at the same point of the daemon's start.

### What moved

These units moved whole into `AccountsSubject`:

- the arms of `setDefaultAccount`, `renameAccount` and `readSignIn`, each as a method of its kind's name, re-indented, with its trailing `return;` dropped;
- the fields `refreshes`, `refreshStops` and `adds`;
- the clear of the settings in the constructor;
- the methods `accountSetting`, `foldersOf`, `loginsOf`, `readLogin`, `runningUnder`, `addAccount`, `endAdd`, `removeAccount`, `signIn`, `accountNamed`, `furnish`, `broadcastAccounts`, `conversationsOf`, `accountsMessage` and `refreshUsage`;
- the constants `REFRESH_LIMIT_MS` and `REFRESH_PROMPT`.

A member the root still calls lost its `private`, and nothing else in its line changed. The arms of `addAccount`, `removeAccount`, `signIn` and `refreshUsage` each held one call of the method of the same name, so the table calls the method and the arm went.

One member is new and holds no logic. `stopRefreshes` holds the two lines `Daemon#close` ran to stop each refresh, and gives the stops back. The close pushes them at the place those lines stood, so the close keeps its order.

The root reaches a moved member as `this.accountsSubject.<member>` in these units: `listen` (`endAdd`), `close` (`stopRefreshes`), `greet` (`accountsMessage`), the arms of `start`, `setRepository` and `setWorkItem` (`accountSetting`), `changeAccount`, a headless session's limit event, `beginHeadless`, `startSession`, `watchProcess`, `startRoleSession` and `readAgentNotice`. The root's field is named `accountsSubject` because the root's `accounts` stays the store. The bodies that stay read `this.accounts` as the store and need no change.

*Scope* item 5: `test/accounts.test.ts` now imports `REFRESH_PROMPT` from `../src/daemon/daemon-accounts`. *Scope* item 6: the comment of `Daemon#startRoleSession` cited `accountSetting` as a member of the class, and now cites `daemon-accounts.ts#AccountsSubject.accountSetting`. The comment of `DaemonOptions.refreshLimitMs` cited `REFRESH_LIMIT_MS`, and now names `daemon-accounts.ts`, as phase 1 did for `MEASURE_MS`.

### A departure from *Scope* item 3's list: the change of a pane's account stays for the panes

`changeAccount` and `standsEnded` stay in the root for phase 3, and so does the arm of `changeAccount` in the `switch`. *Scope* item 3 gives "their change on a running pane" to the accounts. The departure is a choice of the `left to the build` row on where a subject of *Scope* item 3 is cut.

Grounds: the body of `changeAccount` acts on the pane's process. It ends the process, waits for its exit within `END_WAIT_MS`, starts a new one through `spawnPane` and `options.commandFor` with `paneStart`, and follows it with `watchProcess`. It writes eleven fields of the root's `Session` and its `info`, and `standsEnded` is called by it alone. In the accounts' module it would need four acts of the panes (`standsEnded`, `spawnPane`, `watchProcess`, `paneStart`), the option `commandFor`, the root's types `PaneCommand` and `PaneStart`, and `END_WAIT_MS`. Those types and that constant stand in `daemon.ts`, and `endSessions` reads `END_WAIT_MS` too, so the module would have to import from `./daemon` or keep a second copy. In the panes' module it needs two acts of the accounts beyond those a pane's start already calls (`accountSetting`, `furnish`, `foldersOf`): `accountNamed` and `conversationsOf`. Judged against `frame/design.md` *Scope* item 3, H3 and S6, and `frame/plan.md` *Alternatives considered*, the row on where a subject is cut.

### What the next phases need

- Phase 3 moves `changeAccount`, `standsEnded` and the arm of `changeAccount`, with the panes. Their bodies call `this.accountsSubject.accountSetting`, `accountNamed`, `furnish`, `conversationsOf` and `foldersOf`, and read the store as `this.accounts`. `startSession` and `beginHeadless` call `this.accountsSubject.furnish` and `foldersOf`, and `watchProcess` calls `this.accountsSubject.readLogin`, `broadcastAccounts` and `endAdd`.
- The accounts' `startSession` and `closePane` are arrows over the root's methods until phase 3 moves the panes. The root's `sessions`, `headless` and `clients` reach the accounts as shared state.
- `AccountsSubject<Session>` takes the root's pane type. Where phase 3 moves `Session` out of `daemon.ts`, the root's field and its `new AccountsSubject<Session>` name the type from its new place.
- This phase moved none of the six members of H4, and each stays declared on `Daemon` under its name: `headless`, `clients`, `readingCommits`, `changing`, `branchReads` and `startRequest`.
- `daemon.ts` stands at 6,484 lines, `daemon-accounts.ts` at 477 and `daemon-handlers.ts` at 61 (executed: `wc -l` at `c0e01366`).

### The census of what moved, and why no case and no mutation run

The moved units are moves, so they owe no new case and no mutation run (`skills/verify/SKILL.md` *The narrow command still has to be able to fail*, the row *Names or places only*). The diff shows them as moves. `git diff --color-moved=plain --color-moved-ws=allow-indentation-change` over `daemon.ts` and `daemon-accounts.ts`, taken before the build's commit, marked 377 added lines of `daemon-accounts.ts` as moved. The 100 it marked as new are the module's header, its imports, its interfaces, its fields and constructor lines of `AccountsUses`, `closed`, `stopRefreshes`, the three arms' method lines, and each moved method's line that lost `private`.

The existing cases prove the moved units at their new place, in R2 and R3. Each kind this phase put in the table is sent to a daemon that a case of `test/accounts.test.ts` started.

The census of the old spellings, each run from the repository's top:

- `git grep -nE '(daemon\.ts#|Daemon[#.])(accountSetting|foldersOf|loginsOf|readLogin|runningUnder|addAccount|endAdd|removeAccount|signIn|accountNamed|furnish|broadcastAccounts|conversationsOf|accountsMessage|refreshUsage|refreshes|refreshStops|adds|setDefaultAccount|renameAccount|readSignIn|REFRESH_LIMIT_MS|REFRESH_PROMPT|handle)' c0e01366 -- . ':!agentory/threads'` printed one line, the header of `daemon-handlers.ts`, which cites `daemon.ts#Daemon.handle`, a member that stays. It printed the same line at `3b387d69`. The pattern finds that known line, so it can find a citation, and no comment cited a unit this phase moved in that form.
- ``git grep -nE '`(accountSetting|foldersOf|loginsOf|readLogin|runningUnder|endAdd|accountNamed|furnish|broadcastAccounts|conversationsOf|accountsMessage|refreshes|refreshStops|adds)`' c0e01366 -- apps/desktop/src/daemon/daemon.ts`` printed no line and exited 1. The same search with `accountSetting` alone, at `3b387d69`, printed the comment of `Daemon#startRoleSession` that this phase re-pointed.
- `git grep -nP 'import .*\b(REFRESH_PROMPT|REFRESH_LIMIT_MS)\b.*from "(\.\./src/daemon|\.)/daemon"' c0e01366 -- apps/desktop` printed no line and exited 1. At `3b387d69` it printed the import of `test/accounts.test.ts` that this phase changed.
- G9's search, `git grep --no-color --no-line-number -P 'from "\./daemon"' -- apps/desktop/src ':!apps/desktop/src/daemon/main.ts'`, run on the working tree after the build, printed the lines of `hooks.ts` and `pane-chain.ts` alone. Both stand until phase 3.

A first form of the citation census, with `\b` after the group, printed nothing at both commits, including the known `handle` line. `git grep -E` on this machine does not read `\b`, so that search was broken, and the search above drops it.

### The runs

Each run below was taken at the tree of `c0e01366`, from `apps/desktop`.

- R1: `pnpm run typecheck` exited 0.
- R2: `node apps/desktop/scripts/tests-reading.mjs` over the four paths the phase changed printed 27 test files, 8 of them of the layer `app`. The other 19 ran as `node scripts/test-in-electron.mjs <the 19 files>`. All 19 files and 1,121 cases passed, exit 0. The phase added no test file, so `test/layers.test.ts` was not owed. The reporter named nine `pty` files and one `process` file past their budget in that run, with `chain.test.ts` the longest at 141.4 s. `accounts.test.ts`, whose import line this phase changed, was not among them. A file's time read beside other worktrees' runs meets no budget (`docs/testing.md` *The budget*).
- R3: `OWLERY_BACKGROUND=1 pnpm run test:app` ran the 20 built-app files, the 8 of R2's listing among them. 18 files passed and 2 were skipped, 292 cases passed and 11 were skipped, exit 0. The skipped cases are those whose own variable the run does not set, as in `role-session.test.ts` and `pane-session.test.ts` (`docs/testing.md` *The layers*). `theme-controls.test.ts`, a built-app file that sends `addAccount` to the built app's daemon, passed among them.
- The real path of the phase's promise, each account kind reaching its handler through the table, is R2's `pty` files and R3. The cases of `test/accounts.test.ts` send `addAccount`, `setDefaultAccount`, `renameAccount`, `removeAccount`, `signIn`, `refreshUsage` and `readSignIn` to a daemon they started, with no stand-in for the dispatch. The cases of `test/daemon-word.test.ts` that send `changeAccount`, which still reaches the root's `switch`, passed in R2 too.
