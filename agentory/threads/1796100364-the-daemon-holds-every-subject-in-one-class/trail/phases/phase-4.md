# Phase 4: 1796100364-the-daemon-holds-every-subject-in-one-class

## What this phase found

### The frame held

The frame holds for this phase. Each member, type and comment it names for the record, the person's word and the route stood at `56052568` where it says. G4 and H2 name `decided`, `routeAsked` and `routeKept` among the members code outside the class calls, and `daemon/main.ts` and the suite still called them at that commit. G5 names no member of these subjects, and `git grep -nP` over `apps/desktop/test` at that commit for a bracket after `daemon` or a cast to an object type that names one of the moved members printed no line. G3 names no import of these subjects' units from `daemon.ts`, and none stood at `56052568`. The phase met no keep file, since the frame has none.

### Three modules, in the form phase 1 set (H3)

The record stands in `RecordSubject`, in `apps/desktop/src/daemon/daemon-record.ts`. The person's word stands in `WordSubject`, in `apps/desktop/src/daemon/daemon-word.ts`. The route stands in `RouteSubject`, in `apps/desktop/src/daemon/daemon-route.ts`. Each module declares its options (`RecordOptions`, `WordOptions`, `RouteOptions`) and what it uses (`RecordUses`, `WordUses`, `RouteUses`), and its constructor copies each entry into a private field of the same name. The word and the route read the mark that the daemon closed through a private getter `closed`, as in phases 1 to 3. The record does not read the mark. None of the three modules imports anything from `./daemon`.

*Scope* item 3 lists the record and the person's word as one subject. The build cut it into two modules. The two together held 889 lines when the build first assembled them in one module, past the about 800 lines item 3 names. The seam is the commit: `RecordSubject` reads and writes the blocks of a work item's record and keeps what was last read of each, and `WordSubject` holds the four kinds a person sends, the commit of the person's words, its pass and its retries, and the turn of a worktree's commits. This is a cut the `left to the build` row on where a subject is cut allows, and that row asks this record to name it. Judged against `frame/design.md` *Scope* item 3 and `frame/plan.md` *Alternatives considered*.

The word and the route call each other's acts. The word's pass tries a change of the route (`tryRoute`), and the batch's answers read the route's models and the routing's text (`modelsAnsweredOf`, `routingTextOf`, `reroutingOf`, `routeOwedOf`). The route arms the word's pass (`armWordPass`) and takes the turn of a worktree (`inWorktree`). Each receives the other's acts by name, as arrows the root builds over the other subject. Each arrow's type is the other class's member type, as `RouteSubject["tryRoute"]`, so each moved line that calls `this.tryRoute(...)` stays as it was. The root builds the route before the word, and the route's arrows read `this.word` only when they are called, after the constructor ends. The word receives the record's `readRecord` and `flushTimes` the same way. Grounds: H3 has a module receive the other subjects' acts by name, and A4 has a body move whole. Judged against `frame/design.md` H3 and `frame/plan.md` A1 and A4.

### Where the shared state stands

The failed tries of a change of the route (`routeTries`), the work items whose change waits (`routeHeld`) and those whose try runs (`routeRunning`) stay fields of the root, built by it and passed by name to the route and the word. The route writes them, and the word's pass reads them to choose which work item it tries. That is state two subjects share, which H3 leaves to the root. The words under way (`words`) and the commits of the person's words (`wordCommits`) stay the root's too: `beginChain`, `close` and `commitWord` read them beside the word. The record's reads (`recordsRead`) and the times of its blocks (`times`) stay the root's: `workItemOf`, `unreadOf`, `paneStageOf`, `dropWorkItems`, `handOver` and the switch read them. The person's models of each stage (`stageModels`) and the ledger reach the route by name, as phase 3 passed them to the role sessions.

The state the word alone keeps moved with it: `owed`, `wordTries`, `wordHeld`, `wordQueued`, `wordRunning` and `wordTimer`. `wordTimer` is a public field, which the root's `close` clears. The route and the record keep no state of their own.

The root's constructor read the records of the archived work items, at the daemon's start, after it built `RecordTimes`. That start-up act moved into `RecordSubject`'s constructor, and the root builds the record at the place where those lines stood, as H3's rule on start-up acts states. The root builds the route and the word after the record, and the table of handlers after them. At `56052568` the table was built on the line before that read. `handlerTable` reads no state and starts nothing, as phase 3 found, so the order is not observable.

### What moved

Into `RecordSubject`, each whole:

- the body of `decided`;
- the methods `leftStep`, `writtenRecord`, `routeUnreadOf`, `readRecord` and `flushTimes`, and the start-up read of the archived work items' records;
- the interface `RecordRead`, and the constants and functions `DECISION_KINDS`, `recordedOf` and `NO_RECORD`.

Into `WordSubject`, each whole:

- the arms of `reverseDecision`, `markStepTaken`, `answerQuestions` and `answerBatch`, each as a method, re-indented, with its trailing `return;` dropped; the arm of `answerBatch` is the method `answerBatchAtRequest`, since the class already holds a method `answerBatch`, as phase 3 named `stopAtRequest`;
- the methods `personWrote`, `answerBatch`, `readOwed`, `readOwedAt`, `owesWord`, `wordOwedOf`, `tryWord`, `commitOwed`, `routingOwed`, `armWordPass`, `passWords`, `recordText` and `inWorktree`;
- the fields `owed`, `wordTries`, `wordHeld`, `wordQueued`, `wordRunning` and `wordTimer`;
- the types `OwedRead` and `WordTries`, and the constants and functions `COMMIT_CLOSE_WAIT_MS`, `WORD_PASS_MS`, `WORD_RETRY_MS`, `WORD_RETRY_MAX_MS`, `NO_BRANCH_TO_WRITE`, `inBatchSays`, `BATCH_SHAPE`, `wordSubject`, `owedCount` and `failedWhy`.

Into `RouteSubject`, each whole:

- the arms of `changeRoute` and `setStageModel`, as the methods `changeRouteAtRequest` and `setStageModel`, since the class already holds a method `changeRoute`;
- the bodies of `routeAsked` and `routeKept`;
- the methods `routedItem`, `changeRoute`, `commitRouteChange`, `routeCommitted`, `routeOwedOf`, `routingTextOf`, `tryRoute`, `modelsAnsweredOf`, `routeModelsOf`, `reroutingOf`, `stageModelsNow` and `routedModel`;
- the functions `sameRoute` and `cannotTakeSays`.

`realPathOf` moved to a new module of its own, `apps/desktop/src/daemon/daemon-folders.ts`. The route's `routedItem` reads it, and so do the root's `worktreeNamed` and `stageTold`. `joinedWithAnd` moved into `daemon-text.ts`, beside `cutText`. The word's `answerBatch` reads it, and so does the root's `batchHeld`. A function of one subject's module would have had the root import it from that subject, so each stands apart, as *Scope* item 3 places a function that reads no state of the daemon. These are cuts the `left to the build` row on where the modules stand allows.

The other units this phase moved that stood outside the class and read no state of the daemon stay in their subject's module, beside the class: `DECISION_KINDS`, `recordedOf` and `NO_RECORD` in `daemon-record.ts`, the sentences and functions of the word's list above in `daemon-word.ts`, and `sameRoute` and `cannotTakeSays` in `daemon-route.ts`. Phase 3 kept `shownCommand` and `withScratch` beside their classes the same way, and the `left to the build` row on where a subject is cut and whether two short ones join lets the build join them. A module of judgment for the word would hold about 60 lines. Judged against `frame/design.md` *Scope* item 3 and `frame/plan.md` A4 and that row.

`decided`, `routeAsked` and `routeKept` stay on `Daemon` (H2), each with its docblock, and each hands its call to the subject with the arguments it was given. The method on the subject carries a one-line docblock that cites the root's.

A member the root, the table or another subject calls lost its `private`, and nothing else in its line changed. A unit the root or another module now imports gained `export`, and nothing else in its line changed: `RecordRead`, `NO_RECORD`, `COMMIT_CLOSE_WAIT_MS`, `WORD_PASS_MS`, `WORD_RETRY_MS`, `WORD_RETRY_MAX_MS`, `NO_BRANCH_TO_WRITE`, `failedWhy`, `WordTries`, `realPathOf` and `joinedWithAnd`.

The root reaches a moved member as `this.record.<member>`, `this.word.<member>` or `this.route.<member>` in these units: the constructor's arrows, `decided`, `close` (`wordTimer`), `greet` (`stageModelsNow`), the switch's arms (`readRecord`, `flushTimes`), `dropWorkItems`, `handOver`, `workItemOf` (`routeOwedOf`, `wordOwedOf`), `stageTold`, `routeAsked`, `routeKept`, `runChain` (`commitRouteChange`), `chainDirectory` and `turnOf` (`inWorktree`), `runStage` (`routedModel`), `runFixPass`, `runRoute` (`routeModelsOf`), `runRuling` (`leftStep`), `mergeRead` (`recordText`) and `readCommits` (`readRecord`, `flushTimes`, `readOwedAt`).

### What this phase left in the root, and for which phase

- `routeRenamed` and `commitWord` stay. The arm of `renameWorkItem` alone calls them, to write the renamed branch into the work item's routing and commit it. The rename is the work items' (*Scope* item 3), which phase 5 moves, and the two go with it.
- The arms of `readBackRecords` and `readRecordFile` stay in the switch. They read the records at the head the gate and the inspection read (`recordsHead`, `workItemInspection`, `GATE_OUTPUT_CHARS`), which the gate's subject holds, in phase 8. The arm of `looked` stays for the clients' connection, in phase 9.
- `whyNoRun`, `works`, `paneStageOf`, `batchItemOf`, `commitBounds`, `mergeBase`, `readBranchNow`, `resumeChain`, `startRequest`, `queueChange`, `workflowNow`, `send`, `broadcast` and `broadcastInbox` stay in the root, and reach these subjects as arrows over the root's methods (A1). Each is the work items', the reads from outside, the chain's start, the chain's run or the clients' connection.
- `DIRECT_NO_CHAIN`, `BATCH_WAITS`, `ENV_GROUNDS`, `OWLERY_DECIDES` and `envFiles` stay. The chain's start reads them.

### *Scope* items 5 and 6

Item 5: no file imported a unit this phase moved from `daemon.ts` (G3), so no import outside the daemon's modules changed. The root imports `NO_RECORD`, `RecordRead` and `RecordSubject` from `./daemon-record`, `COMMIT_CLOSE_WAIT_MS`, `WordSubject` and `WordTries` from `./daemon-word`, `RouteSubject` from `./daemon-route`, `realPathOf` from `./daemon-folders`, and `joinedWithAnd` beside `cutText` from `./daemon-text`. The imports the moved bodies alone read left the root.

Item 6, the comments that cited a unit this phase moved, each now citing it where it stands:

- `chain-command.ts` (`Daemon#routeModelsOf`), `chain.ts` (`Daemon#commitRouteChange` three times, `Daemon#reroutingOf` and `Daemon#answerBatch`), `stage-records.ts` and `test/chain.test.ts` (`Daemon#commitRouteChange`), `daemon-panes.ts` (`daemon.ts#Daemon.readRecord`) and `daemon-role-sessions.ts` (`daemon.ts#Daemon.routedModel`);
- in the root, `DaemonOptions.wordPassMs` and `wordRetryMs`, which now name `daemon-word.ts` as phase 1 named `daemon-machine.ts`, `runRuling`'s citation of `Daemon#leftStep`, and the bare citations of `commitOwed`, `routingOwed`, `routedModel`, `commitRouteChange`, `routeCommitted`, `answerBatch`, `inWorktree`, `routeModelsOf` and `readOwedAt` in the root's docblocks;
- in the moved bodies, the bare citations of members that stay in the root (`startChain`, `batchItemOf`, `resumeChain`, `whyNoRun`, `paneStageOf`, `whyNoChain`, `mergeBase`, `runChain`, `readBranchNow` and `works`), and those of a member of another of the three subjects (`modelsAnsweredOf`, `tryRoute`, `inWorktree` and `leftStep`);
- in `daemon-word.ts`, the docblock of `wordSubject`, which cited `Daemon#routingOwed` and now cites `daemon-word.ts#WordSubject.routingOwed`. The build's commit, `5702814f`, wrote it as `WordSubject#routingOwed`, a form no other citation of the tree takes, and the commit after it, `d4ba078b`, wrote the file form. That commit changed one comment line and no line a case runs.

A citation of a member H2 keeps stays as it reads: `Daemon#decided` in the docblocks of the word's `commitOwed` and of the root's `runConvergence` and `runRuling`, and `Daemon#routeKept` in `chain-command.ts`. `DaemonOptions.commitCloseWaitMs` cites `COMMIT_CLOSE_WAIT_MS`, which the root imports, so it stays bare, as phase 3 kept `NO_FRAME_FOLDER` bare.

### What the next phases need

- The rename's `routeRenamed` and `commitWord` stay in the root for phase 5. `commitWord` reads `chains` and `wordCommits`, which stay the root's, and `works`.
- `readBackRecords` and `readRecordFile` stay in the switch for phase 8, and `looked` for phase 9.
- `RecordRead` and `NO_RECORD` come from `daemon-record.ts`, and `realPathOf` from `daemon-folders.ts`. `workItemOf`, `unreadOf` and `paneStageOf` read `recordsRead`, and the subject that takes them receives it by name.
- `routeTries`, `routeHeld` and `routeRunning` are read by the route and the word alone. Phase 9 meets item 1 with them as state two subjects share.
- The sizes, executed with `wc -l` at `5702814f`: `daemon.ts` 4,323 lines, `daemon-record.ts` 226, `daemon-word.ts` 708, `daemon-route.ts` 581, `daemon-folders.ts` 13, `daemon-text.ts` 21 and `daemon-handlers.ts` 87.

### The census of what moved, and why no case and no mutation run

The moved units are moves, so they owe no new case and no mutation run (`skills/verify/SKILL.md` *The narrow command still has to be able to fail*, the row *Names or places only*). The arms and the methods keep their bodies, and the existing cases send each kind this phase put in the table to a daemon a case started (*The runs* below).

The diff shows them as moves. `git diff --color-moved=plain --color-moved-ws=allow-indentation-change` over `daemon.ts`, `daemon-text.ts` and the four new modules, taken before the build's commit with the new files added with `-N`, marked 183 of the 226 added lines of `daemon-record.ts`, 543 of the 708 of `daemon-word.ts`, 416 of the 581 of `daemon-route.ts`, 8 of the 13 of `daemon-folders.ts` and 5 of the 10 added to `daemon-text.ts` as moved. The lines it marked as new are each module's header comment and imports, the interfaces of its options and uses, the fields and constructor lines of those uses, the getter `closed`, each arm's method line and its docblock, each moved line that lost `private` or gained `export`, and the comment lines that now cite a unit in the file form.

The census of the old spellings, each run from the repository's top:

- `git grep -nP "(daemon\.ts#|Daemon[#.])(<the names this phase moved>|handle)\b" <commit> -- . ':!agentory/threads'`, with each name of *What moved* above in the group, printed eight lines at `5702814f` and the same eight at `d4ba078b`, the head. Each cites a member that stays on `Daemon`. The header of `daemon-handlers.ts` cites `daemon.ts#Daemon.handle`. The subjects' docblocks of `decided`, `routeAsked` and `routeKept` cite those H2 members, as do `chain-command.ts` (`Daemon#routeKept`) and the docblocks of the word's `commitOwed` and of the root's `runConvergence` and `runRuling` (`Daemon#decided`). At `56052568` the search printed eighteen lines, the thirteen stale citations of `chain-command.ts`, `chain.ts`, `stage-records.ts`, `test/chain.test.ts`, `daemon-panes.ts`, `daemon-role-sessions.ts` and the root among them, so the pattern finds what stands.
- G9's search is under *The runs* below.

### The runs

- R2: `node scripts/test-in-electron.mjs` ran at `5702814f` over the files `node scripts/tests-reading.mjs` listed for the paths that commit changed, less the built-app files: 26 files, of which 3 are `logic`, 9 `process` and 14 `pty`. 25 files passed and 1 failed, 1,491 cases passed and 1 failed, exit 1. The failed case is in `test/chain-gate.test.ts`, the scenario F of the machine's turn: the first gate run's line in the runs' file held `peakMemory: null` where the case expects a number. `watchMemory` in `heavy-runs.ts` reads that number from `/bin/ps` while the run waits, and `gateRun` starts it; neither is in this phase's diff. The machine's load average stood at about 55 on 12 cores while the batch ran, with other sessions' runs beside it. `test/chain-gate.test.ts` alone ran again at `5702814f` after the batch: 20 cases passed, exit 0. The layers' report named eleven files past their budget, `chain.test.ts` the longest at 178.7 s. The report gives the run's times and does not fail it. The commit after it, `d4ba078b`, changed one comment line in `daemon-word.ts` and no line a case runs.
- R1: `pnpm run typecheck` in `apps/desktop` exited 0 at `d4ba078b`.
- R3: `OWLERY_BACKGROUND=1 pnpm run test:app` ran the 20 built-app files at `d4ba078b`, the 9 of the listing among them. 17 files passed, 1 failed and 2 were skipped, 291 cases passed, 1 failed and 11 were skipped, exit 1. The failed case is in `test/daemon-restart.test.ts`, which this phase did not change: "holds no such line where the daemon starts on a run folder without a daemon.json, or on one whose daemon.json names a daemon that still answers". It read one `listening on` line in the log where it expects two. The case reads the log once `daemon.json` names the second daemon, and `daemon/main.ts` writes `daemon.json` on the line before the one that logs `listening on`; neither file is in this phase's diff. `test/daemon-restart.test.ts` alone ran again under `test:app` at `d4ba078b` after the batch: 11 cases passed, exit 0. The skipped cases are those whose own variable the run does not set, in `role-session.test.ts` and `pane-session.test.ts` (`docs/testing.md` *The layers*). Those two files launch the person's `claude`, the phase's *Verified by* cell does not name them, and this phase did not take them.
- G9: `git grep --no-color --no-line-number -P 'from "\./daemon"' d4ba078b -- apps/desktop/src ':!apps/desktop/src/daemon/main.ts'` printed no line and exited 1.
- The real path of the phase's promise, a kind reaching its handler through the table, is R2's `pty` files and R3 (`frame/plan.md` *Phases*). Each kind this phase put in the table is sent to a daemon a case started, with no stand-in for the dispatch, in the files that `xargs grep -lE "type: \"<kind>\""` over the run's files listed: `reverseDecision` in `test/daemon-word.test.ts` and four more, `markStepTaken` in `test/daemon-word.test.ts` and `test/chain-pull-request.test.ts`, `answerQuestions` in `test/daemon-word.test.ts`, `test/daemon-inbox.test.ts` and `test/chain-judgments.test.ts`, and in R3's `test/machine-dialog.test.ts`, `test/role-bundle.test.ts` and `test/screenshots.test.ts`, `answerBatch` in `test/daemon-word.test.ts` and three more, `changeRoute` in `test/daemon-word.test.ts` and four more, and in R3's `test/daemon-restart.test.ts`, and `setStageModel` in `test/daemon.test.ts`. `routeAsked` and `routeKept` are called on a daemon a case started in `test/daemon-work-items.test.ts` and `test/daemon-word.test.ts`, and `decided` in `test/daemon-word.test.ts` and four more files that ran. The start-up read of an archived work item's record, which moved into `RecordSubject`'s constructor, runs in the case of `test/daemon-inbox.test.ts` that "lists an archived work item under `archived` with what its record holds, the blocks written since the last pass among them, reads it again at its own start", which ran in R2.
- The whole suite, the repository-wide typecheck and the documents' leg belong to the broad gate. They are `unverified` here, in the row of `gaps.md` `## Not verified`.
