# Phase 3: 1796100364-the-daemon-holds-every-subject-in-one-class

## What this phase found

### The frame held

The frame holds for this phase. Each path, member, type and import it names stood at `97a21c25` where it says. G3's importers of `PaneCommand`, `PaneStart` and `HEADLESS_LIMIT_MS` were still the importers at that commit, and `test/daemon.test.ts` imported `HEADLESS_KEPT` beside `HEADLESS_LIMIT_MS`, which G3 does not name. The phase met no keep file, since the frame has none.

### Two subjects, in the form phase 1 set (H3)

The panes stand in `PanesSubject`, in `apps/desktop/src/daemon/daemon-panes.ts`. The role sessions stand in `RoleSessionsSubject`, in `apps/desktop/src/daemon/daemon-role-sessions.ts`. Each module declares its options (`PanesOptions`, `RoleSessionsOptions`) and what it uses (`PanesUses`, `RoleSessionsUses`), and its constructor copies each entry into a private field of the same name. The mark that the daemon closed is read through a private getter `closed`, as in phases 1 and 2. Neither module imports anything from `./daemon`.

One part of the form is new. A moved body calls another subject's act as `this.accountsSubject.<act>` or `this.machine.<act>`. To keep those lines as they were, each subject receives the other subject under that name, typed as a `Pick` of the acts it calls: `accountsSubject` and `machine` in `PanesUses` and `RoleSessionsUses`. The `Pick` names each act, so the module still receives each act by name, and it receives neither the daemon nor its state whole. Grounds: H3 has a module receive what it uses by name, and A4 has a body move whole. Passing each act as its own function would have rewritten every such line, which `git diff --color-moved` would then show as new code. Judged against `frame/design.md` H3 and S6, and `frame/plan.md` A1 and A4.

### Where the shared state stands

The maps of the panes (`sessions`) and of the headless sessions (`headless`) stay fields of the root, built by it and passed by name. Other subjects read and write them: the machine and the accounts read both, `dropWorkItems`, `runningIn`, `stopCounts`, `checkIdle`, `stageTold` and `works` stay in the root and read them, and `dropWorkItems` deletes from both. That is the state several subjects share, which *Scope* item 1 leaves to the root.

So H4 holds for `headless` as the member the class declares, under its name, with the map's entries as the role sessions keep them at each read. The handoff said this phase moves `headless`. What moved is the logic that writes the map's entries. The map itself is not replaced at any point, so the cases of G5 read the value of the moment through the same field.

The store of the ledger (`Ledger`) stays built by the root and passed by name. The role sessions write it, and the root's `routeModelsOf`, `resumeCut`, `runRoute`, `gateRun` and `runPullRequest` read it, so it is a store several subjects read (H3). The person's models of each stage (`StageModelsStore`) stays the root's for the same reason, and reaches the role sessions as `stageModels`. The state the role sessions alone keep moved with them: `nextHeadlessId`, `endedHeadless`, `queued`, `queueJoins` and `draining`. The panes' `nextId` moved with the panes.

Neither subject had a start-up act in the root's constructor, so H3's rule on such acts moves nothing here. The root builds both subjects after the ledger, since the role sessions receive the ledger. The table of handlers is now built after them, where it was built before `RecordTimes` and `Ledger`. `handlerTable` reads no state and starts nothing (read: `daemon-handlers.ts`), so the order is not observable.

### What moved

Into `PanesSubject`, each whole:

- the arms of `start`, `runSetup`, `attach`, `detach`, `forget`, `close`, `setPane`, `input` and `resize`, each as a method of its kind's name, re-indented, with its trailing `return;` dropped; the arm of `changeAccount` held one call of the method of that name, so the table calls the method and the arm went;
- the body of `agentEvent`;
- the methods `changeAccount`, `standsEnded`, `closePane`, `worktreeFor`, `paneBase`, `paneRoute`, `paneIssue`, `paneStart`, `startSession`, `spawnPane`, `watchProcess`, `startSetup`, `setupExited`, `silentStartOver`, `followLog`, `endLog`, `interruptedTurn`, `reportsState` and `continues`;
- the field `nextId`;
- the types `PaneCommand`, `PaneStart` and `Session`, and the constants and functions `INTERRUPTED_TEXT`, `shownCommand`, `SILENT_START_MS`, `END_WAIT_MS` and `CONVERSATION_ID`.

Into `RoleSessionsSubject`, each whole:

- the arm of `stopHeadless`, as the method `stopAtRequest`, since the class already holds a method `stopHeadless`, and the arm of `readLedger`, as `readLedger`;
- the body of `startRoleSession`;
- the methods `stopHeadless`, `writableOf`, `commandsOf`, `makeScratch`, `dropScratch`, `startHeadless`, `beginHeadless`, `headlessChanged`, `enter`, `queueNow` and `drainQueue`;
- the fields `nextHeadlessId`, `endedHeadless`, `queued`, `queueJoins` and `draining`;
- the types `HeadlessSession` and `QueuedSession`, and the constants and functions `NO_FRAME_FOLDER`, `HEADLESS_LIMIT_MS`, `HEADLESS_KEPT`, `SCRATCH_FOLDER`, `withScratch` and `ROLE_FEATURES`.

`STATE_TEXT_CHARS` and `cutText` moved to a new module of their own, `apps/desktop/src/daemon/daemon-text.ts`. `agentEvent` reads `cutText`, and so do the record's, the commits', the chain's and the inspection's code that stays in the root. A module of one subject would have had the others import a function of the panes, so the function stands apart, as *Scope* item 3 places a function that reads no state of the daemon. This is a cut the `left to the build` row on where the modules stand allows.

The other units this phase moved that stood outside the class and read no state of the daemon stay in their subject's module, beside the class: `shownCommand` and the sentence `INTERRUPTED_TEXT` in `daemon-panes.ts`, and `withScratch` and the sentence `NO_FRAME_FOLDER` in `daemon-role-sessions.ts`. *Scope* item 3 and A4 place such units in a module apart from the acts. A module of judgment would hold one function and one sentence for each subject, a few lines each. The `left to the build` row on where a subject is cut and whether two short ones join lets the build join a module that short to its subject's module, and asks the phase record to name each such cut. Phase 2 left `REFRESH_PROMPT` in `daemon-accounts.ts` the same way. Judged against `frame/design.md` *Scope* item 3 and `frame/plan.md` A4 and that row.

`agentEvent` and `startRoleSession` stay on `Daemon` (H2), each with its docblock, and each hands its call to the subject with the arguments it was given. The method on the subject carries a one-line docblock that cites the root's.

A member the root or the table calls lost its `private`, and nothing else in its line changed. A unit another module or the root now imports gained `export`, and nothing else in its line changed: `shownCommand`, `END_WAIT_MS`, `Session`, `NO_FRAME_FOLDER`, `HeadlessSession`, `ROLE_FEATURES`, `STATE_TEXT_CHARS` and `cutText`.

The root reaches a moved member as `this.panes.<member>` or `this.roleSessions.<member>` in these units: the constructor's arrows of the accounts (`startSession`, `closePane`) and of the machine (`queueNow`, `drainQueue`), `agentEvent`, `close` (`endLog`, `queued`, `enter`), the arm of `createWorkItem` (`startSetup`, `startSession`), `dropWorkItems` (`endedHeadless`), `handOver` (`startSetup`), `endSessions` (`stopHeadless`), `startRoleSession` and `runStage` (`writableOf`, `beginHeadless`). The root imports `END_WAIT_MS` for `endSessions`, `shownCommand` for the creations, `NO_FRAME_FOLDER` for `runStage`, `ROLE_FEATURES` for `whyNoChain` and `cutText`.

`whyNoRun`, `queueChange`, `dropStageOf`, `sendOutput`, `checkIdle`, `workflowNow`, `sessionList` and `headlessList` stay in the root. Each is the work items', the route's, the clients' connection's or the chain's, and each reaches a subject as an arrow over the root's method (A1). `sendOutput` reads the clients and the panes each receives, which is the clients' connection of *Scope* item 3.

### *Scope* items 4, 5 and 6

Item 4: `hooks.ts` and `pane-chain.ts` import `PaneCommand` and `PaneStart` from `./daemon-panes`. G9's search prints no line and exits 1 (*The runs* below).

Item 5: `test/daemon-work-items.test.ts` imports `PaneStart` from `../src/daemon/daemon-panes`. `test/daemon.test.ts` imports `HEADLESS_KEPT` and `HEADLESS_LIMIT_MS`, and `test/role-session.test.ts` imports `HEADLESS_LIMIT_MS`, from `../src/daemon/daemon-role-sessions`.

Item 6, the comments that cited a unit this phase moved, each now citing it where it stands:

- `adapters/claude-roles.ts` (`Daemon#commandsOf`, `Daemon#writableOf`), `role-grants.ts` (both) and `test/daemon-word.test.ts` (`Daemon#changeAccount`);
- `daemon-accounts.ts`, whose `AccountsUses` cited `daemon.ts#Session` and the root's close of a pane;
- `chain.ts` (`daemon.ts#withScratch`, twice) and `test/role-session.test.ts` (`Daemon#makeScratch`);
- in the root, `DaemonOptions.headlessLimitMs` and `keptHeadless`, which now name `daemon-role-sessions.ts` as phase 1 named `daemon-machine.ts`, the six comments that cite `STATE_TEXT_CHARS`, and `sessionsIdle`'s citation of `headlessChanged`;
- in the moved bodies, the bare citations of members that stay in the root: `readRecord` in `paneIssue`'s docblock, and `routedModel`, `sessionsIdle` and `broadcastInbox` in `beginHeadless` and `headlessChanged`.

A bare citation of a name the file imports stays bare, as `NO_FRAME_FOLDER` in the root's `startRoleSession` and `runStage`. A citation of a member H2 keeps stays as it reads, as `Daemon#startRoleSession` in `test/daemon-run.ts`.

One comment this phase made stale stands, for phase 9. `apps/desktop/src/renderer/view.ts` line 1389 says the window's wait is "the time the daemon gives a silent pane before the window says it waits (src/daemon/daemon.ts, `SILENT_START_MS`)", and `SILENT_START_MS` now stands in `daemon-panes.ts`. The frame's *Overlap with the release* row for the view's part of #532 gives its comments to phase 9, at the head it builds on, because the view's part splits `view.ts`. `gaps.md` `## Not done` holds the row.

### What the next phases need

- `Session` and `HeadlessSession` now come from `daemon-panes.ts` and `daemon-role-sessions.ts`. A later subject that reads a pane or a headless session declares its own narrow type, as the machine and the accounts do.
- `whyNoRun` stays in the root for phase 5, with `archiving` and `deleting`, which it reads.
- `queueChange` and `changing` stay in the root. Phase 9 meets H4 for `changing`.
- `this.roleSessions.queued` and `this.roleSessions.endedHeadless` are public fields, read by `close` and `dropWorkItems`. A phase that moves `dropWorkItems` reaches them the same way.
- `cutText` stands in `daemon-text.ts` for the later subjects that read it.
- `view.ts` line 1389 cites `SILENT_START_MS` as a constant of `daemon.ts`, for phase 9.
- The sizes, executed with `wc -l` at `e773be83`: `daemon.ts` 5,425 lines, `daemon-panes.ts` 715, `daemon-role-sessions.ts` 609, `daemon-text.ts` 14 and `daemon-handlers.ts` 77.

### The census of what moved, and why no case and no mutation run

The moved units are moves, so they owe no new case and no mutation run (`skills/verify/SKILL.md` *The narrow command still has to be able to fail*, the row *Names or places only*). The arms and the methods keep their bodies, and the existing cases send each kind this phase put in the table to a daemon a case started (*The runs* below).

The diff shows them as moves. `git diff --color-moved=plain --color-moved-ws=allow-indentation-change` over `daemon.ts` and the three new modules, taken before the build's commit with the new files added with `-N`, marked 586 of the 715 added lines of `daemon-panes.ts`, 496 of the 609 of `daemon-role-sessions.ts` and 9 of the 14 of `daemon-text.ts` as moved. The lines it marked as new are each module's header comment and imports, the interfaces of its options and uses, the fields and constructor lines of those uses, the getter `closed`, each arm's method line and its docblock, each moved line that lost `private` or gained `export`, and the four comment lines that now cite a root member in the file form.

The census of the old spellings, each run from the repository's top:

- `git grep -nP "(daemon\.ts#|Daemon[#.])(<the names this phase moved>|handle)\b" <commit> -- . ':!agentory/threads'`, with each name of *What moved* above in the group, printed seven lines at `426ae4c2`, the head. Each cites a member that stays on `Daemon`. The header of `daemon-handlers.ts` cites `daemon.ts#Daemon.handle`. The subjects' docblocks of `agentEvent` and `startRoleSession` cite those H2 members, and `test/daemon-run.ts` cites `Daemon#startRoleSession`. `github.ts`, `test/daemon-word.test.ts` and `test/repositories.ts` cite `Daemon#close`, the root's close of the daemon, which stays; the name matches the panes' arm of the kind `close`, a different unit. At `e773be83` the search printed ten lines: these seven, and two in `chain.ts` and one in `test/role-session.test.ts`. The second commit, `426ae4c2`, re-pointed those three after R2. At `97a21c25` it printed thirteen, the stale citations of `adapters/claude-roles.ts`, `role-grants.ts`, `daemon-accounts.ts` and `test/daemon-word.test.ts` among them, so the pattern finds what stands.
- G9's search is under *The runs* below.

### The runs

- R2: `node scripts/test-in-electron.mjs` ran at `e773be83` over the files `node scripts/tests-reading.mjs` listed for the paths that commit changed, less the built-app files: 35 files, of which 8 are `logic`, 13 `process` and 14 `pty`. 35 files and 1,757 cases passed, exit 0. The layers' report named ten `pty` files past their budget of 60 s a file, `chain.test.ts` the longest at 153.4 s. The report gives the run's times and does not fail it. The commit after it, `426ae4c2`, changed three comment lines in `chain.ts` and `test/role-session.test.ts`, and no line a case runs.
- R1: `pnpm run typecheck` in `apps/desktop` exited 0 at `426ae4c2`.
- R3: `OWLERY_BACKGROUND=1 pnpm run test:app` ran the 20 built-app files at `426ae4c2`, the 10 of the listing among them. 18 files passed and 2 were skipped, 292 cases passed and 11 were skipped, exit 0. The skipped cases are those whose own variable the run does not set, as in `role-session.test.ts` and `pane-session.test.ts` (`docs/testing.md` *The layers*). Those two files hold the runs of a real Claude Code session, as a role and in a pane, and launch the person's `claude`. The phase's *Verified by* cell does not name them, so this phase did not take them.
- G9: `git grep --no-color --no-line-number -P 'from "\./daemon"' -- apps/desktop/src ':!apps/desktop/src/daemon/main.ts'` printed no line and exited 1 at `426ae4c2`.
- The real path of the phase's promise, a kind reaching its handler through the table, is R2's `pty` files and R3 (`frame/plan.md` *Phases*). Each kind this phase put in the table is sent to a daemon a case started, with no stand-in for the dispatch, in the files that `xargs grep -lE "type: \"<kind>\""` over the run's files listed: `start` in `test/daemon.test.ts` and ten more, `attach` in `test/daemon.test.ts` and `test/daemon-work-items.test.ts`, `detach` and `forget` in `test/daemon.test.ts`, `input` in `test/daemon.test.ts`, `test/daemon-inbox.test.ts` and `test/screenshots.test.ts`, `resize` in `test/daemon.test.ts` and `test/daemon-word.test.ts`, `setPane` in `test/daemon-inbox.test.ts`, `test/daemon-word.test.ts` and `test/screenshots.test.ts`, `close` in `test/daemon.test.ts` and six more, `runSetup` in `test/daemon.test.ts`, `test/daemon-work-items.test.ts` and `test/chain-handover.test.ts`, `changeAccount` in `test/daemon-word.test.ts`, `stopHeadless` in `test/daemon.test.ts` and `test/chain.test.ts`, and `readLedger` in `test/daemon.test.ts`, `test/accounts.test.ts` and four more files that ran. The headless sessions those cases start run through a stand-in adapter of a role, which stands in for the agent and not for the code this phase moved.
- The whole suite, the repository-wide typecheck and the documents' leg belong to the broad gate. They are `unverified` here, in the row of `gaps.md` `## Not verified`.
