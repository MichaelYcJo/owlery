# Phase 5: 1796100364-the-daemon-holds-every-subject-in-one-class

## What this phase found

### The frame held

The frame holds for this phase. Each member, type and comment it names for the repositories and the work items stood at `4a1cd3cf` where it says. G4 and H2 name `stageTold` among the members code outside the class calls, and `daemon/main.ts` still called it at that commit. G5 names no member of these subjects. `git grep -nP` over `apps/desktop/test` at `4a1cd3cf` for a bracket after `daemon` or a cast to an object type that names `archiving`, `deleting`, `renaming`, `records`, `repositoryChains` or `paneStages` printed no line. G3 names no import of these subjects' units from `daemon.ts`, since none of them was exported. The phase met no keep file, since the frame has none.

### Three modules, in the form phase 1 set (H3)

The repositories stand in `RepositoriesSubject`, in `apps/desktop/src/daemon/daemon-repositories.ts`. The work items stand in two modules. `WorkItemsSubject`, in `apps/desktop/src/daemon/daemon-work-items.ts`, holds what a person sets on a work item, its rename, archive, restore and deletion, the end of its sessions, why nothing runs in it, the stage a pane told of it, and a work item as the lists carry it. `CreationSubject`, in `apps/desktop/src/daemon/daemon-creation.ts`, holds a work item's creation, from issues and by hand-over among it, its plan, the fetch of its base, and the lists, the searches and the reads of the issues a creation picks from. Each module declares its options (`RepositoriesOptions`, `WorkItemsOptions`, `CreationOptions`) and what it uses (`RepositoriesUses`, `WorkItemsUses`, `CreationUses`), and its constructor copies each entry into a private field of the same name. The work items read the mark that the daemon closed through a private getter `closed`, as in phases 1 to 4. The repositories and the creation do not read the mark. None of the three modules imports anything from `./daemon`.

*Scope* item 3 lists the work items as one subject. The build cut it into two modules, at the creation. The two hold 662 and 473 lines, so one module would have held about 1,100, past the about 800 lines item 3 names. The creation is the seam with the fewest crossings: it calls the work items' `workItemOf` alone, and the work items call nothing of it. This is a cut the `left to the build` row on where a subject is cut allows, and that row asks this record to name it. Judged against `frame/design.md` *Scope* item 3 and `frame/plan.md` *Alternatives considered*.

A moved body that calls another subject's act as `this.<subject>.<act>` keeps that line: the subject receives the other subject under the name the root holds it by, typed as a `Pick` of the acts it calls, as phase 3 did. The work items receive `accountsSubject`, `machine`, `roleSessions`, `record`, `word` and `route` so, and the creation receives `machine`, `panes` and `record`. A moved body that calls a member of another of this phase's subjects as `this.<act>` receives that act by name, as an arrow the root builds over the other subject, typed as the other class's member type, as phase 4 did. The repositories receive the work items' `endSessions`, `dropWorkItems`, `archivingSays`, `runningTold` and `deleteOne` so. The creation receives the repositories' `chosenBase`, `mergeBase`, `personMergesOf` and `readRecords`, and the work items' `workItemOf`. A member that stays in the root reaches each subject as an arrow over the root's method (A1). Grounds: H3 has a module receive what it uses by name, and A4 has a body move whole. Judged against `frame/design.md` H3 and S6, and `frame/plan.md` A1 and A4.

### Where the shared state stands

The work items an archive is ending the sessions of (`archiving`) and those a delete is under way for (`deleting`) stay fields of the root, built by it and passed by name to the work items and the repositories. The work items' archive, delete and `whyNoRun` read and write them, and so does the repositories' removal, which refuses an archive under way and holds each work item it deletes. The work items whose branch is being renamed (`renaming`) stay the root's too: the work items' rename writes them, and the root's `readBranch` reads them. That is state several subjects share, which H3 leaves to the root.

The counts of a work item's new commits (`commitCounts`), how far its branch stands from its base (`aheadCounts`) and what was last read of its branch (`branches`) stay the root's: the creation writes them, the work items read and drop them, and the reads of commits and of a branch, which phase 6 moves, write them. The record's reads (`recordsRead`) and the times of its blocks (`times`), the chains (`chains`), the commits of the person's words (`wordCommits`), the fetches of a base (`fetches`) and the signal of the daemon's end (`ending`) reach these subjects by name, as earlier phases passed them.

The state each subject alone keeps moved with it: the records place each repository's checkout last held (`records`) and the chain its panes would run (`repositoryChains`) went to the repositories, and the stage a pane told of each work item (`paneStages`) went to the work items. The creation keeps no state of its own.

The work items' module declares `BranchReading`, the type of one entry of `branches`, and the creation imports it. The root's field keeps the inline type it had, which is the same type, so the typecheck holds the three in step.

None of the three subjects had a start-up act in the root's constructor, so H3's rule on such acts moves nothing here. The root builds the work items, the repositories and the creation after the word, and the table of handlers after them. `handlerTable` reads no state and starts nothing, as phases 3 and 4 found, so the order is not observable.

### What moved

Into `RepositoriesSubject`, each whole:

- the arms of `addRepository`, `setRepository`, `removeRepository`, `planRecords`, `setUpRecords` and `addGroup`, each as a method of its kind's name, re-indented, with its trailing `return;` dropped;
- the fields `records` and `repositoryChains`;
- the methods `chosenBase`, `repositoryOf`, `personMergesOf`, `mergeBase`, `readRecords`, `unreadRecords`, `version` and `migrates`;
- the functions `personMergesSetting`, `isTextOrNull`, `isDeletion` and `characters`.

Into `WorkItemsSubject`, each whole:

- the arms of `setWorkItem`, `planRename`, `renameWorkItem`, `archiveWorkItem`, `restoreWorkItem`, `readLoss` and `deleteWorkItem`, in the same way;
- the body of `stageTold`;
- the field `paneStages`;
- the methods `whyNoRun`, `runningIn`, `runningTold`, `archivingSays`, `dropWorkItems`, `deleteOne`, `endSessions`, `worktreeNamed`, `workItemOf`, `paneStageOf`, `dropStageOf`, `routeRenamed`, `commitWord` and `works`;
- the functions `removedBranch`, `isIds` and `isRunning`.

Into `CreationSubject`, each whole:

- the arms of `createWorkItem`, `listIssues`, `readIssue`, `searchIssues`, `planWorkItem` and `fetchBase`, in the same way;
- the methods `issuesRepository`, `pickedIssue`, `recordPicked` and `handOver`;
- the functions `checkNaming`, `undoCreation`, `checkFolder`, `issuesOf` and `handsOver`.

`routeRenamed` and `commitWord`, which phase 4 left in the root, moved with the rename, as phase 4's record asked. `whyNoRun`, `works`, `paneStageOf` and `dropStageOf`, which phases 3 and 4 left in the root for a later subject, are the work items': each says something of one work item, as the lists carry it or as a start reads it. `worktreeNamed` names a folder by its work item, as phase 1's record read it. `chosenBase`, `mergeBase`, `personMergesOf` and `repositoryOf` are the repositories': each reads a repository's settings or its records place. These are the cuts the `left to the build` row on where a subject is cut allows.

The arms keep the name of their kind, as phase 3 named them. The arms `readLoss`, `listIssues`, `readIssue`, `searchIssues`, `planRecords` and `setUpRecords` share a name with a module function their bodies call bare, and so does the repositories' method `repositoryOf`, with the function of `worktrees.ts` that `addRepository` and `mergeBase` call. A bare name in a method reaches the module's import and never a member of the class, so each call reaches what it reached in the root, where `repositoryOf` already stood beside that function.

The functions this phase moved that stood outside the class and read no state of the daemon stay in their subject's module, beside the class: `personMergesSetting`, `isTextOrNull`, `isDeletion` and `characters` in `daemon-repositories.ts`, about 30 lines; `removedBranch`, `isIds` and `isRunning` in `daemon-work-items.ts`, about 10; and `checkNaming`, `checkFolder`, `issuesOf` and `handsOver` in `daemon-creation.ts`, about 50. `undoCreation` removes a worktree and a branch, so it is an act and stands with the creation's acts. *Scope* item 3 and A4 place a function that reads no state in a module apart from the acts. Phases 3 and 4 kept such units beside their classes the same way, and the `left to the build` row on where a subject is cut and whether two short ones join lets the build join a module that short to its subject's module, and asks the phase record to name each such cut. Judged against `frame/design.md` *Scope* item 3 and `frame/plan.md` A4 and that row.

`deleteOne`'s docblock stood at `4a1cd3cf` above `issuesRepository`, with that method's own one-line docblock between them and `deleteOne` further down. It moved whole and now stands above `deleteOne`. No line of it changed, and no line a case runs.

`stageTold` stays on `Daemon` (H2), with its docblock, and hands its call to the work items with the argument it was given. The method on the subject carries a one-line docblock that cites the root's.

A member the root, the table or another subject calls lost its `private`, and nothing else in its line changed. `isIds` and `isRunning` gained `export`, since the repositories' removal reads them, and nothing else in their lines changed.

The root reaches a moved member as `this.workItems.<member>` or `this.repositories.<member>` in these units: the constructor's arrows of the machine (`worktreeNamed`), the panes (`whyNoRun`, `dropStageOf`), the role sessions (`whyNoRun`), the route (`whyNoRun`, `works`, `paneStageOf`, `mergeBase`) and the word (`whyNoRun`, `works`, `paneStageOf`), `stageTold`, `lists` (`repositoryOf`, `workItemOf`), `workItemList` (`workItemOf`), and the chain's, the gate's and the reads' units that call `whyNoRun`, `works`, `readRecords` or `personMergesOf`.

### What this phase left in the root, and for which phase

- `readBranch`, `readBranchNow`, `githubCli` and `commandEnvironment` stay. The creation and the work items reach them as arrows over the root's methods. They are the reads from outside and the pull request's, in phase 6.
- `judgeRoute` and `startHandedOver` stay. The creation reaches them as arrows. They are the chain's start, in phase 7.
- `dropGateOutput` and `stopGate` stay. The work items and the creation reach them as arrows. They are the gate's, in phase 8.
- `commitBounds`, `workItemList` and `lists` stay. `commitBounds` reads the options and the signal of the daemon's end, which every subject that commits receives, and `lists` and `workItemList` are the lists the clients' connection sends, in phase 9.
- `archiving`, `deleting`, `renaming`, `commitCounts`, `aheadCounts` and `branches` stay root fields, as *Where the shared state stands* above says. Phase 9 meets item 1 with them as state several subjects share.

### *Scope* items 5 and 6

Item 5: no file imported a unit this phase moved from `daemon.ts` (G3), so no import outside the daemon's modules changed. The root imports `RepositoriesSubject`, `WorkItemsSubject` and `CreationSubject`. The imports the moved bodies alone read left the root.

Item 6, the comments that cited a unit this phase moved, each now citing it where it stands:

- `chain.ts` (`Daemon#personMergesOf`, `Daemon#handOver`), `daemon-route.ts` (`daemon.ts#Daemon.mergeBase`, `whyNoRun`, `works` and `paneStageOf`) and `daemon-word.ts` (`daemon.ts#Daemon.whyNoRun` twice and `daemon.ts#Daemon.paneStageOf`);
- `daemon-panes.ts`, whose bare citation of `whyNoRun` now names `daemon-work-items.ts#WorkItemsSubject.whyNoRun`;
- in the root, the bare citations of `pickedIssue` in `close`'s docblock, `workItemOf` in `turnGiver`'s, `endSessions` in `stageTold`'s, `handOver` in `startHandedOver`'s, `whyNoRun` in five docblocks and `works` in two;
- in the moved bodies, the bare citations of members that stay in the root (`close`, `judgeRoute` and `startHandedOver` in the creation, `commitBounds` in the work items), and those of a member of another of the three subjects (`readRecords` in the creation, `whyNoRun` in the repositories), and the sentence of `dropWorkItems`'s docblock that named "the `createWorkItem` case", which now names `daemon-creation.ts#CreationSubject.createWorkItem`.

A citation of a member H2 keeps stays as it reads, as the subject's docblock of `stageTold` cites `daemon.ts#Daemon.stageTold`. A citation of a member of the same class stays bare, as `stageTold` in the work items' docblocks of `paneStages`, `endSessions` and `paneStageOf`.

### What the next phases need

- `whyNoRun`, `works`, `paneStageOf`, `worktreeNamed` and `workItemOf` stand on the work items, and the root reaches them as `this.workItems.<member>`. A phase that moves a unit calling one receives it by name as an arrow typed `WorkItemsSubject["<member>"]`.
- `readRecords` and `personMergesOf` stand on the repositories. Phase 6's `readCommits` calls `readRecords`, and its `mergeRead` calls `personMergesOf`.
- `BranchReading` of `daemon-work-items.ts` is the type of an entry of `branches`. Phase 6, which moves the reads that write `branches`, can name the root's field by it.
- `handlerTable` holds every kind but `stopGate`, `readGateOutput`, `readBackRecords` and `readRecordFile`, which phase 8 moves, and `looked` and `readLists`, which phase 9 moves.
- The sizes, executed with `wc -l` at `e7171e6d`: `daemon.ts` 3,287 lines, `daemon-repositories.ts` 399, `daemon-work-items.ts` 662, `daemon-creation.ts` 473 and `daemon-handlers.ts` 112.

### The census of what moved, and why no case and no mutation run

The moved units are moves, so they owe no new case and no mutation run (`skills/verify/SKILL.md` *The narrow command still has to be able to fail*, the row *Names or places only*). The arms and the methods keep their bodies, and the existing cases send each kind this phase put in the table to a daemon a case started (*The runs* below).

The diff shows them as moves. `git diff --color-moved=plain --color-moved-ws=allow-indentation-change` over `daemon.ts` and each new module, taken before the build's commit with the new files added with `-N`, marked 301 of the 399 added lines of `daemon-repositories.ts`, 478 of the 662 of `daemon-work-items.ts` and 331 of the 473 of `daemon-creation.ts` as moved. The lines it marked as new are each module's header comment and imports, the interfaces of its options and uses and the type `BranchReading`, the fields and constructor lines of those uses, the getter `closed`, each arm's method line and its docblock, `stageTold`'s method line and docblock, each moved line that lost `private` or gained `export`, and the comment lines that now cite a unit in the file form.

The census of the old spellings, each run from the repository's top:

- `git grep -nP "(daemon\.ts#|Daemon[#.])(<the names this phase moved>|archiving|deleting|renaming|handle)\b" <commit> -- . ':!agentory/threads'`, with each name of *What moved* above in the group, printed two lines at `e7171e6d`. The header of `daemon-handlers.ts` cites `daemon.ts#Daemon.handle`, and the work items' docblock of `stageTold` cites that H2 member. At `4a1cd3cf` the search printed ten lines, the nine stale citations of `chain.ts`, `daemon-route.ts` and `daemon-word.ts` among them, so the pattern finds what stands.
- G9's search is under *The runs* below.

### The runs

Each run below was taken at the tree of `e7171e6d`, the build's commit, from `apps/desktop` unless it says otherwise. The records of this phase were not yet committed, and no run reads them.

- R2: `node apps/desktop/scripts/tests-reading.mjs` over the nine paths that commit changed printed 35 test files, 9 of them of the layer `app`. The other 26, of which 3 are `logic`, 9 `process` and 14 `pty`, ran as `node scripts/test-in-electron.mjs <the 26 files>`: 26 files and 1,492 cases passed, exit 0. The phase added no test file, so `test/layers.test.ts` was not owed. The layers' report named eleven files past their budget, `chain.test.ts` the longest at 139.2 s. The report gives the run's times and does not fail it.
- R1: `pnpm run typecheck` exited 0.
- R3: `OWLERY_BACKGROUND=1 pnpm run test:app` ran the 20 built-app files, the 9 of R2's listing among them. 18 files passed and 2 were skipped, 292 cases passed and 11 were skipped, exit 0. The skipped cases are those whose own variable the run does not set, in `role-session.test.ts` and `pane-session.test.ts` (`docs/testing.md` *The layers*). Those two files launch the person's `claude`, the phase's *Verified by* cell does not name them, and this phase did not take them.
- G9: `git grep --no-color --no-line-number -P 'from "\./daemon"' e7171e6d -- apps/desktop/src ':!apps/desktop/src/daemon/main.ts'`, from the repository's top, printed no line and exited 1.
- Every kind of `ClientMessage` reaches the table, the `switch` or the hello: the kinds of the table's entries, the `case` lines of the `switch` and `hello`, sorted, against the kinds `protocol.ts` declares, sorted, compared with `diff`, printed nothing and exited 0. The table holds 48 kinds, and the `switch` holds `stopGate`, `readGateOutput`, `readBackRecords`, `readRecordFile`, `looked` and `readLists`.
- The real path of the phase's promise, a kind reaching its handler through the table, is R2's `pty` files and R3 (`frame/plan.md` *Phases*). Each kind this phase put in the table is sent to a daemon a case started, with no stand-in for the dispatch, in the files that `xargs grep -lE "type: \"<kind>\""` over the run's files listed: `addRepository`, `planRecords`, `setUpRecords`, `addGroup`, `listIssues`, `readIssue`, `searchIssues`, `fetchBase` and `planRename` in `test/daemon-work-items.test.ts`; `setRepository` there and in `test/accounts.test.ts`; `planWorkItem` there and in `test/daemon.test.ts`; `removeRepository` there, in `test/daemon.test.ts` and in `test/daemon-inbox.test.ts`; `restoreWorkItem` there, in `test/daemon-inbox.test.ts` and in `test/daemon-word.test.ts`; `createWorkItem` in `test/daemon-work-items.test.ts` and seven more, and in R3's `test/approval-line.test.ts`, `test/inspection-sheet-view.test.ts`, `test/role-bundle.test.ts` and `test/role-session.test.ts`; `setWorkItem` in `test/daemon-work-items.test.ts` and four more, and in R3's `test/inspection-sheet-view.test.ts` and `test/work-item-menu.test.ts`; `renameWorkItem` in `test/daemon-work-items.test.ts` and three more, and in R3's `test/approval-line.test.ts`, `test/inspection-sheet-view.test.ts`, `test/screenshots.test.ts` and `test/work-item-menu.test.ts`; `archiveWorkItem` in `test/daemon-work-items.test.ts` and six more, and in R3's `test/decisions-and-questions.test.ts`; and `readLoss` and `deleteWorkItem` each in `test/daemon-work-items.test.ts` and five more. A creation that hands its issues over runs in `test/daemon-work-items.test.ts` and `test/chain-handover.test.ts`. The stage lines that reach `stageTold` are sent on the turn socket of a daemon a case started in `test/chain-command.test.ts`, `test/daemon-word.test.ts`, `test/daemon-inbox.test.ts` and `test/heavy-run.test.ts`.
- The whole suite, the repository-wide typecheck and the documents' leg belong to the broad gate. They are `unverified` here, in the row of `gaps.md` `## Not verified`.
