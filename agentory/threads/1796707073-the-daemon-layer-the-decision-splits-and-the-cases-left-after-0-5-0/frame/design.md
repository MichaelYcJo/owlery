# Design: the layer `daemon`, the decision splits, and the cases left after 0.5.0 (#1020)

## Grounding

The tree as read at `f7a93d13`, whose `apps/`, `scripts/`, `docs/` and `.github/` are those of `1d049cea`, the commit the branch was cut from.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/testing.md` *The layers* | A file names the lightest layer its cases need, each guard holds in every layer lighter than the first that may do what it refuses, and a behaviour is tested at the lightest layer that can show it. `pty` is today the lightest layer that may start a `Daemon`, and the same layer may start a pane, so no guard tells the two apart. *Scope* items 1 and 3, H1 and the first three pairs of operations of `## Rule changes` stand on it. |
| `docs/testing.md` *A case that only reads an input is a call* | A case whose fact a function decides becomes a call, and one case end to end stays for each arm. *Scope* items 3 and 5 stand on it. |
| `docs/testing.md` *One world per file* | A file builds each world once and a case takes a copy. *Scope* item 3 stands on it where a case's work items stand in the store before its daemon starts. The owner's decision of 2026-12-08 changes it: a world that more than one file names is built once for a run, which *Scope* item 9 builds and `## Rule changes` writes as the section *One world per run*. |
| `docs/testing.md` *Stand-ins* | A run by any other means than the launcher writes each stand-in whole. H5 holds a world store the same way: only a run the launcher starts has one. |
| `docs/testing.md` *The runs of a work item* | A run takes a slot for each file of the layers that start processes; a role session leaves to the broad gate each file its sandbox refuses; a phase that changes a case of a heavy layer runs its file slowed once; and the files before the built app run at once in one count. Each of these sentences names the layers it covers, so each changes by an operation of `## Rule changes`, and each phase's *Verified by* cell stands on the section. |
| `docs/testing.md` *The budget* | A file's time alone is the reading a phase uses to compare a file before and after a change (H4). Two of its sentences name "the three layers before the built app", which `## Rule changes` rewrites. |
| `docs/testing.md` *`check` on GitHub* | The shards slice "the three layers' files", which `## Rule changes` rewrites. |
| `docs/architecture.md` *Overall layout*, with `scripts/file-sizes.mjs` | A test file past 800 lines is named to review and one past 1,000 fails. *Scope* item 3 stands on it where a file parts by layer. |
| `docs/architecture.md` *What a session survives* | The window of a newer build attaches to the daemon an earlier build started, so a window and a daemon of two builds talk. H2 is stated for both directions (A8). |
| `CLAUDE.md` *Framing and research* | What produces the symptom is named before the fix (G2); a class is stated with how to find its members (*Scope* items 3 and 5); the part headed *What the daemon could do beyond the issue*; no other product is named. |
| `CLAUDE.md` *Work items across sessions and machines* | Its sentence on the launcher's slots names the layers `process`, `pty` and `app`, so *Scope* item 1 changes it in place: `CLAUDE.md` stands outside the policy root. |

**G1. The earlier frames, read from the local clone (executed, 2026-12-08).** The branches of #1011's work items (2), (3) and (5) are gone from `origin` (`git branch -r` lists none). Their commits stand in this clone's objects and were read with `git show <commit>:<path>`: work item (3)'s frame at `f55e7318` and as folded at `7f6069f2`; work item (5)'s frame at `be21e527`; work item (1)'s frame at `b715cdac`; and the records each work item's squash merge carried, at `0cf10894` (#1025, work item (5)), `9e445a2d` (#1027, work item (2)) and `4b14a150` (#1028, work item (3)). The settle `4e055f39` removed them from the tree. Every commit the spawn named was read.

**G2. What produces the symptom (read).** The issue's symptom is that daemon cases start a daemon and real panes they do not read, and that decisions are tested through effects. Three things in the repository produce it, and no run outside it adds to it.
- A creation always opens a pane. `apps/desktop/src/shared/protocol.ts` types `createWorkItem`'s `kind` as a required `PaneKind`, and `apps/desktop/src/daemon/daemon-creation.ts` starts the session pane of every creation that hands no issue over, after the setup pane where the setup runs a command. So a case whose fact is the creation cannot leave its pane out, and a world built once does not hold it (work item (3)'s `trail/phases/phase-2.md` *Departures from the frame, each with its grounds*, at `4b14a150`).
- No layer refuses a pane where a daemon is allowed. `apps/desktop/scripts/layers.mjs` holds four layers, and the first that allows a `Daemon` also allows a pane. A case that opened a pane it never read failed nothing, so each new case copied its neighbours (#1011's comment of 2026-12-07T13:37).
- The daemon's decisions stand inside its subjects, between reads of git and effects (#1011's design at `b715cdac` G6, and work item (3)'s design at `7f6069f2` G8). A case of such a decision reaches it only through a daemon.

This work changes the first two (*Scope* items 1 and 2). The third is the split, which this frame cuts into a second work item (*Scope*, Out; G7).

**G3. Under the guard of `process`, a daemon runs and a pane's start fails, and one start the daemon catches is silent (executed and read). This is the structural assumption of H1.** In a `git clone --no-local` of this worktree at `f7a93d13` under the framer's scratch folder, with this worktree's `node_modules` folders linked in, the first lines of `apps/desktop/test/daemon-reads-build-commits.test.ts` and `apps/desktop/test/daemon-machine.test.ts` were changed to `// layer: process`, and `node scripts/test-in-electron.mjs` ran both in `apps/desktop` (1-minute load 3.08 before and 4.31 after). `daemon-reads-build-commits.test.ts` passed its 8 cases in 1.3 s. `daemon-machine.test.ts` passed 11 cases and failed 3, each after a 30 s wait, with the guard's sentence "A case of a `process` file started a pty" reported as an uncaught exception from `PanesSubject.start`. So a daemon starts, serves clients and reads git under the guard, and a pane a client's `start` opens fails the run. `apps/desktop/src/daemon/daemon-panes.ts#PanesSubject.startSetup` catches a throw of the setup pane's start and records a failed setup (read), so a case whose creation runs a setup command would pass under the guard as it stands, its pane refused and nothing failed. *Scope* item 1 closes that gap.

**G4. The `pty` files at the base, and why their pane starts are a class no spelling lists (executed).** `grep -l '^// layer: pty$' apps/desktop/test/*.test.ts` lists 71 files at `f7a93d13`. A `grep -c` of the lines that open a case reads about 874 cases in them: 198 in the 15 files that open `chain-`, 36 in the 10 files that open neither `chain-` nor `daemon`, 258 in `daemon.test.ts` and the 18 files `daemon-a*` to `daemon-m*`, and 382 in the 27 files `daemon-n*` to `daemon-z*`. Eight modules under `apps/desktop/test` that are no test file send `createWorkItem` or `start` (`git grep -l -E 'type: "createWorkItem"|type: "start"'`), `daemon-run.ts`, `screenshots-app.ts` and six files of shared cases, so a case starts a pane through a helper whose name says nothing of it, and a search of spellings is a sample. The run of each file under the guard of H1 fails each case that starts a pane, by whatever path, and is the method that makes that part of the class whole. Whether a failing case reads its pane is a read of its body.

**G5. The places that list the layers (executed).** `git grep -n -E` for the layers' names, "three layers" and the layer line, outside the test files and the records, at `f7a93d13`, prints: `apps/desktop/scripts/layers.mjs` (`LAYERS`, `BUDGET_MS`, `layerOf`, `filesByLayer`, and the comment of `filesAtOnce`), `apps/desktop/vitest.config.mts` (the projects and their comments), `apps/desktop/scripts/suite-turn.mjs` (`SLOT_LAYERS` and its comments), `apps/desktop/package.json` (`test:unit`, which names `--project logic --project process --project pty`), `apps/desktop/scripts/test-in-electron.mjs` and `apps/desktop/scripts/tests-reading.mjs` (comments), `apps/desktop/test/pty-guard.ts` (the guard's sentence), `apps/desktop/test/slowed-process.ts` and `apps/desktop/test/built-app.ts` (comments), `.github/workflows/check.yml` (two comments and the step name "the three layers, shard … of 3"), `CLAUDE.md` *Work items across sessions and machines*, and `docs/testing.md` with `docs/testing.ko.md`. `scripts/gate-course.mjs` reads only the files of `app` (read). `apps/desktop/scripts/tests-reading.mjs` reads each project's setup files from the projects vitest resolves (read), so a project `daemon` that loads `slowed-process.ts` is listed with no change of its code.

**G6. The `process` and built-app files work item (5)'s phase 2 left, as a class (executed).** For each squash merge into the release branch after work item (5)'s frame that changed test files, `git diff --name-only --diff-filter=AMR <merge>^ <merge> -- apps/desktop/test`, over `36c6762e` (#869, #1019), `be12e31c` (#619, #1022), `c4d0adea` (#67, #1023), `9e445a2d` (#1027) and `4b14a150` (#1028), keeping the files whose first line at `f7a93d13` names `process` or `app`, lists: `branch-since-base`, `build-stages`, `chain-command-comments`, `chain-command-inspection-reads`, `chain-command-own-ends`, `chain-command-stages`, `chain-command`, `chain-standing`, `claude-accounts`, `gate`, `heavy-run-command`, `inspection-state`, `installed-electron`, `pr-check-body-section`, `pr-check-gate`, `pr-check-post`, `pr-check-records`, `pr-check-small-change`, `pull-request-send-head`, `pull-request`, `record-blocks`, `role-bundle`, `stage-records`, `stages-before-build` and `suite-turn` of `process`, and `merge-pull-request-view`, `merge-pull-request-way-back-view`, `open-pull-request-view`, `open-pull-request-way-back-view`, `records-dialog`, `screenshot-command` and `screenshots` of `app`, each `apps/desktop/test/<name>.test.ts`. Work item (5)'s phase 1 sorted `screenshots.test.ts` at its merged body (its design at `0cf10894`, *Scope*, Out), so it is no member. Work item (5)'s design also gives this issue `daemon-restart.test.ts`, whose two groups wait for the files of the daemon's cases.

**G7. Why the split is a work item of its own (executed and read).** The rows sorted `after a split` in the records the release's merges carried name their unit: 71 rows name `apps/desktop/src/daemon/daemon-chain-run.ts`, 14 `daemon-word.ts`, 12 each `daemon-route.ts` and `daemon-pull-request.ts`, 6 each `daemon-gate.ts` and `daemon-chain-stage.ts`, 5 `daemon-reads.ts`, 4 `daemon-chain-start.ts`, and 1 or 2 each another nine units (`grep '| after a split |'` over the phase records at `9e445a2d`, `4b14a150` and `0cf10894`, counted by the backticked path). Work item (3)'s G9 at `7f6069f2` sorts 118 more rows `after a split` by title over the 22 subjects of its G8, and no phase read their bodies. The files of those subjects and of `chain/standing.ts`, `stages-before-build.ts` and `pull-request-send.ts` hold 12,594 lines at `f7a93d13` (`wc -l` over the 28 files). A decision a split takes out of a subject is a new subject, which `agents/framer.md` *A new subject lives in a module of its own* places in a module named in a *Scope* item before the build, and the frame can name those modules only once the units are read, which *Scope* items 3 and 5 do first.

**G8. What a check of the tree holds each phase's commit to (read and executed).** `apps/desktop/test/layers.test.ts` holds each test file to a layer line and holds the guards. `scripts/file-sizes.mjs` names a file under `apps/desktop/test` past 800 lines and refuses one past 1,000, through `apps/desktop/test/file-sizes.test.ts`. `apps/desktop/test/citations.test.ts` holds each comment that cites a unit to where the unit stands. `apps/desktop/test/reach-guard.test.ts` with `scripts/suite-reads.mjs` holds each case that reaches a path of the repository to a declaration that names its file, so a case that moves takes its declaration with it, as work item (5)'s phase 1 found (`trail/phases/phase-1.md` at `0cf10894`). The documents' leg holds each `check:` line to a file that exists, and 64 of the 71 `pty` files are named by a `check:` line of `docs/*.md` at `f7a93d13` (executed: the targets of each `check:` line, joined with G4's list).

**G9. #1008's clears in this work's files (executed).** `git grep -c 'messages.length = 0' -- apps/desktop/test` at `f7a93d13` names `chain-gate`, `chain-inspection`, `chain-judgments-route`, `chain-judgments`, `chain-pull-request`, `chain-start`, `chain-workflow`, `daemon-archive`, `daemon-gate`, `daemon-inbox`, `daemon-reads-branches`, `daemon-record-reads`, `daemon-repositories`, `daemon-word-questions`, `daemon-work-items-archive`, `daemon-work-items` and `shot-links-stage`, each `.test.ts`, with the helpers `daemon-run.ts` and `daemon-work-items-cases.ts`. #1008 is open (executed: `gh issue view 1008`).

**G10. The policy root holds no index, and each document has a Korean edition (executed: `ls docs agentory`).** Each `file:` of `## Rule changes` is the document's path, and each operation on a document carries one on its `.ko.md` edition. `agentory/follow-up.md` does not stand.

**G11. The `check:` lines whose rule stood on a case phase 3 moved (executed and read, at `07cc0393`).** `git diff 6c7fe73c 55e1bb83 -- apps/desktop/test`, read for the case titles it removes and adds, shows phase 3's moves. The case "waits as a chain's first stage again…" left `chain-start.test.ts`, the cases "refuses a second start while the chain runs…" and "starts the chain of a work item whose one working pane's turn the person interrupted…" left `chain-start-stopped.test.ts`, and the case "commits nothing of a change stored before its pull request merged…" left `chain-pull-request.test.ts`, each for `chain-pane.test.ts`. The case "queues the first stage with its place on the line where a pane that counts holds the one place…" left `chain-handover.test.ts` for `chain-handover-pane.test.ts`, and two cases of a headless session that holds the next stage went the other way. `git grep -n -E '^check:' -- docs`, kept to the lines that name one of the five files a case left, lists lines in `docs/architecture.md`, `docs/iadd.md`, `docs/product.md` and `docs/testing.md`, each with the same line in its `.ko.md` edition. Each line's rule was read against each case that left a file it names.
- `docs/architecture.md` *Memory design*, the rule opening **A headless session over the cap on agents waits in a queue**, names `chain-start.test.ts`. Its sentence "A stage of a chain that is already running starts first, then a chain's first stage" stands on the case that moved to `chain-pane.test.ts`, and on the case "starts the sessions that wait for the machine in their order…", which stays in `chain-start.test.ts`. Its line names both files.
- `docs/iadd.md` *A work item's route* names `chain-pull-request.test.ts`. Its sentence that a change in the view is committed before the next step owed is read, never while a stage runs, stands on the case that moved to `chain-pane.test.ts`. Its last sentence, that an edit can take the merge away and never grants it, stands on cases that stay in `chain-pull-request.test.ts`, "merges nothing from the person's change…" among them. Its line names both files.
- `docs/architecture.md` *Code runs the order, the orchestrator judges*, the rule opening **A route the person changes in the work item's view is committed before the next step owed is read**, states the same sentence at length. Its line names `daemon-route-commit.test.ts`, `chain.test.ts` and `chain-route-change.test.ts`, and no file a case left. Phase 3's record says this line names `chain-pull-request.test.ts`, and the line does not. Its sentences on a pane's session that works and on a chain not started again once its pull request merged stand on the case that moved to `chain-pane.test.ts`, so its line names that file too, as the other statement of the sentence above.
- No case that left a file stands under the rule of any other line the command lists. The cases that left `chain-start-stopped.test.ts` hold a start refused while a pane's session works, or taken once its turn was interrupted. The rules whose lines name that file state a chain's base, a branch that took another work item's commits, and a hand-over's batch. The case that left `chain-handover.test.ts` holds a stage queued behind a pane. The rules whose lines name that file and not `chain-handover-pane.test.ts` state the orchestrator's judgments and the asking under `agentic`. The rule of `docs/product.md` opening **The "New work item" form takes the work item's route** names `chain-pull-request.test.ts` for the merge into a delegated branch: its line took that file in `5467eda37` (#423), an ancestor of `193766255` (#511), which wrote the case that moved. Its line names none of the files of the two route rules above, which hold the commit of a change.

**G12. What makes each file build its world again (read, at `732a74c7`).** Phase 4 measured the group of `daemon-hand-git.test.ts` and its new part at 1.42 times the one file's time (`trail/phases/phase-4.md` H4). Four things in the repository produce that cost, and no run outside it adds to it.
- `apps/desktop/test/worlds.ts#world` keeps what it built in the memory of the module that called it. It builds in that file's `beforeAll` and removes the build in its `afterAll`, so nothing it built outlives the file.
- vitest runs each test file in a module graph of its own, in a process of its pool. `apps/desktop/vitest.config.mts` sets no `pool` and no `isolate`, and vitest 4.1.12, the version `apps/desktop/node_modules/vitest` holds, takes `forks` as its default pool (read in its `dist`). So two files of one run cannot share what either built in memory.
- A helper module that calls `world` when it loads registers the build in every file that imports it, whether or not a case of that file takes a copy: `apps/desktop/test/hand-git-cases.ts#stored` declares two worlds through `daemon-run.ts#storedWorlds`, and `apps/desktop/test/merge-pull-request-cases.ts` declares the stage `cleared`. Each part of a file split by layer imports the helpers of its source, so each part builds every world they declare.
- The launcher's slots do not produce it. `apps/desktop/scripts/test-in-electron.mjs` makes one folder of its own for each run, writes the wrapper of the stand-ins there, names it to every file of the run and removes it once vitest exits, after `SIGINT`, `SIGTERM` and `SIGHUP` too (read). The files of one run therefore share one folder that the run's end removes, and two runs at once have two such folders. That folder is where a build that outlives a file can stand.

The cost is not the split's alone. In a run of the whole suite at `732a74c7`, 15 files each build the stage `built` and 10 each build `paneWorkWorld` (G13). This work changes the first producer, the one the decision names, and the third falls with it: a world that several files name is built once for a run, whichever file declared it (*Scope* item 9, H5).

**G13. The worlds that take the world store, as a class (executed, at `732a74c7`).** `git grep -n -E '(^|[^A-Za-z_.])world\(' -- apps/desktop/test` lists every call of `world` outside `worlds.ts` and its test. Each call's build was read for whether it is one call of a function another module of `apps/desktop/test` exports. The test files that reach each such call were joined to it: the file itself, or each test file that imports the helper module holding the call. The script that joined them stands at `<scratchpad>/<work-item-id>/frame-3/test_tmp_world_class.mjs`, and its output reads, by build and arguments, with the count of test files that reach it: `chain-run.ts#stageWorld("built")` 15, `daemon-run.ts#paneWorkWorld()` 10, `chain-command-run.ts#commandWorld()` 9, `chain-run.ts#stageWorld("cleared")` 8, `daemon-run.ts#noBranchWorld()` 5, `chain-command-run.ts#commandWorld("true", null)` 4, `chain-run.ts#standingWorld(["Other work"])` 4, `pr-check-cases.ts#clearedBuild()` 4, `pr-check-cases.ts#rootedBuild()` 4, `chain-run.ts#stageWorld("gated")` 3, `pr-check-cases.ts#reviewedBuild()` 3, and `pr-check-cases.ts#declaredBuild()` 2. Eleven more builds of exported functions are reached by one file each. The script read 26 calls as a build of their file's own body. Three of them are builds of an exported function all the same: the call in `daemon-run.ts#storedWorlds` builds `storedWorkItemsWorld` with the titles each file names, which are a variable there, and two calls of `pr-check-records.test.ts` build `reviewedBuild` with an argument the script did not parse. The script reads spellings, so its list is a sample of the class. The phase that builds *Scope* item 9 reads each call the `git grep` above lists at its start, which is the method that makes the class whole.

**G14. A run of each file alone cannot show the shared build, and a run of the group's files together can (read and executed).** H4 times each file in a run of its own. Each such run is a run of the suite, so with the world store each file alone still builds every world it names, and the group's sum of its files' times alone stays as phase 4 measured it. The build a group saves stands in one run that holds the group's files together. In such a run the file that waits for another's build counts the wait in its own time, so the sum of file times shows the saving no better than the run alone does. The CPU seconds of the whole run do show it. `/usr/bin/time -p` counts the CPU of every process the launcher's tree waited for: `node` starting a child that starts a grandchild, which burned one second, printed `user 1.05` (`<scratchpad>/<work-item-id>/frame-3/test_tmp_rusage.mjs`, run on 2026-12-08). H4's table for *Scope* item 9's phase gives both.

## Scope

The issue holds four parts: work item (3)'s phases 3 and 4, work item (5)'s phase 2, the reads of each case's body that the comments of 2026-12-08 moved here, and #1011's *What to do* item 2, the split. This work item builds the first three, and item 9, which the owner's decision after phase 4 adds. The split is a second work item (Out), framed from what this one's reads record.

In:

1. **A layer `daemon` stands between `process` and `pty`, and a pane's start fails a case of `daemon`, `process` or `logic` wherever it is caught (H1).** The places of G5 change to hold it: `apps/desktop/scripts/layers.mjs`, `apps/desktop/vitest.config.mts`, `apps/desktop/scripts/suite-turn.mjs`, `apps/desktop/package.json`'s `test:unit`, `apps/desktop/test/pty-guard.ts`, the comments of `apps/desktop/scripts/test-in-electron.mjs`, `apps/desktop/scripts/tests-reading.mjs`, `apps/desktop/test/slowed-process.ts` and `apps/desktop/test/built-app.ts`, the comments and the step name of `.github/workflows/check.yml`, and the sentence of `CLAUDE.md` *Work items across sessions and machines* that names the layers whose files take a slot. The guard fails the case whose daemon caught its throw, as `startSetup` catches it (G3). `apps/desktop/test/daemon-reads-build-commits.test.ts`, which G3 ran whole under the guard, takes the line `// layer: daemon` in the same phase, its cases read as item 3 states, so the project holds a file from that phase on.
2. **A creation that names no kind of pane opens no session pane (H2).** `apps/desktop/src/shared/protocol.ts` types the field and the answer, `apps/desktop/src/daemon/daemon-creation.ts` makes the work item without the session pane, and the window's handler of `workItemCreated` in `apps/desktop/src/renderer/renderer.ts` takes no pane where the answer carries none. The window's form keeps sending a kind (Out).
3. **Each `pty` file is run under the guard of H1, each of its cases is read at its body and sorted, and each case stands in the lightest layer its body needs (H3).** The class is every file under `apps/desktop/test` whose first line reads `// layer: pty` at the commit a phase starts from, as G4's command lists them. For each case:
   - A case that starts no pane stands in a file of `daemon`, or of a lighter layer where it starts no daemon.
   - A case that starts a pane and reads none of it is a member of the class the comment of 2026-12-08T03:06 gives. Its members are the cases the guard's run fails whose bodies read no pane, found in every file of the class and not from a list. Its work items stand in the store before its daemon starts (`apps/desktop/test/daemon-run.ts#withStoredWorkItems`, `apps/desktop/test/chain-run.ts#standing`), or its creation names no kind (H2) where the creation is its fact, and it stands in `daemon`.
   - A case that reads a pane stays in `pty`. To read a pane is to read its output or its input, its exit, its session taken back or resumed, or what the daemon keeps of a pane only while it runs, and the case's row names which (H3).
   - A case whose fact a function decides becomes a call in a file of `logic` or `process`, as work item (3)'s *Scope* items 2 and 3 state at `7f6069f2`: a case a light file already holds goes, with the case that holds its fact named in H3, and a case that feeds a table of values through a daemon keeps one row end to end.
   - A case sorted `after a split` stays where its layer allows, and its row names its unit (H3).
   - A case of a file the suite skips unless the file's own script in `apps/desktop/package.json` runs it stays in that file, at the layer the file's other cases need, and its row says what its body needs (`frame/plan.md` *Alternatives considered*).

   A file whose cases part by layer parts into files of one layer each, each holding one subject. A `check:` line names 64 of these files (G8). The part that holds the cases a `check:` line's rule stands on keeps the file's path. Where that rule stands on cases of two parts, the phase names the line as a departure in its record, and the frame is folded with an operation of `## Rule changes` on each edition, whose line then names each file that holds a case of the rule. The phase finds the lines as G11 found phase 3's: each `check:` line under `docs/` that names a file a case left, listed by `git grep -n -E '^check:' -- docs`, its rule read against each case that left, and the line of another rule that states the same sentence.
4. **The three files #869 and #67 also changed are read as work item (3)'s phases 1 and 2 read the others.** `apps/desktop/test/comment-stages.test.ts`, `daemon-line-comments.test.ts` and `daemon-open-pull-request.test.ts` take item 3, and beyond it work item (3)'s *Scope* item 4 at `7f6069f2`: a kept case that takes a second or more alone waits for no interval of the daemon's that it does not assert.
5. **The `process` and built-app files work item (5) left are read at each case's body and sorted (H3).** The class is the union of three lists, each made by a command or a record: the files of G6 with `daemon-restart.test.ts`; each file of work item (5)'s `trail/phases/phase-1.md` *The `process` files the phase read and left*, at `0cf10894`; and each built-app file whose table in that record says its cases were read by title and by what each body and its group's hooks start. Where a body shows that a function decides a case's fact, the case becomes a call as item 3 states. Three moves the earlier frame fixed stand:
   - the case of `chain-command-stages.test.ts` that prints `chains` as an empty list goes (`## Removes`);
   - each case of `screenshot-command.test.ts` takes the layer its body needs, which work item (5)'s G8 at `be21e527` reads as `logic` for every case;
   - the two groups of `daemon-restart.test.ts` that use `apps/desktop/test/chain-run.ts#standing` alone, "the inspection after a restart of the daemon" and "the person's change of the route across a close of the daemon", leave the built-app file for the file of the daemon's cases of their subject, at the layer their cases need.
6. **Each of #1008's clears in a file this work rewrites is read (G9).** The phase's record names each as safe, with why, or as fixed.
7. **Each phase measures each file it changed, alone, before and after, and phase 5 the files and groups H4 names for it (H4).**
8. **The policy states the layer, and each `check:` line names the files whose cases hold its rule once a phase moved them (G11)**, by the operations of `## Rule changes`, which the settle writes.
9. **A world that more than one file names is built once for a run of the suite, and each file takes its copies from that build (H5).** The owner decided it on 2026-12-08, after phase 4: "공용테스트는 모듈은 한번만실행시켜서하면되잖아". The run's world store is a subject of its own and stands in `apps/desktop/test/world-store.ts`. The cases of H5, the launcher's removal of the store's worlds among them, stand in `apps/desktop/test/world-store.test.ts`, which the rule's `check:` lines in `## Rule changes` name. `apps/desktop/test/worlds.ts` gives a file the form that names a shared build, and `apps/desktop/scripts/test-in-electron.mjs` makes the store and removes what it holds. The class of worlds that take the form is every call of `world` whose build is one call of a function another module of `apps/desktop/test` exports, with arguments JSON can write. The phase reads each call the `git grep` of G13 lists at its start: a call of that class takes the form, wherever it stands, in a test file or a helper module; a call whose build is its file's own body stays as it is, and the phase record names each such call with its file. The comments that say a file builds its world once, in `worlds.ts`, `daemon-run.ts`, `hand-git-cases.ts`, `merge-pull-request-cases.ts` and wherever else the phase's read finds one, say what H5 does.

Out:

- **The split of the daemon's decisions from their effects, #1011's *What to do* item 2, is a second work item of #1020**, framed once this work's phases have written H3. G7 gives why: its units are named by H3's rows `after a split`, most of which no phase has read at their bodies yet, and each decision it moves takes a module this frame cannot name before those reads. `frame/plan.md` *Alternatives considered* gives the cut, and `frame/questions.md` Q1 its place in the release.
- **A creation with no pane offered to a person.** The form keeps sending a kind. *What the daemon could do beyond the issue* names it.
- **A guard against a `Daemon` in `process` or `logic`.** `frame/plan.md` *Alternatives considered* gives the row.
- **The waits and limits of the files beyond item 4's three.** Work item (3)'s phase 2 read the daemon files' waits and work item (2) the chain's. #1026 takes the case limits and the wait bounds.
- **The dead and duplicated cases beyond those a body read meets, and the measured whole runs**, which are #1011's work item (6) with #1030. H3 names each duplicate a read meets.
- **The seconds of the `pr-check` files' git histories**, which no sort reaches (work item (3)'s design at `7f6069f2`, *What the daemon could do beyond the issue*).
- **A world kept from one run for the next, or shared between two runs at once.** Each run builds its own (H5). `frame/plan.md` *Alternatives considered* gives the row.

## What the daemon could do beyond the issue

- **Offer a work item that opens no pane.** H2 gives the daemon a creation with no pane, and a work item handed to the chain by hand runs its stages as headless sessions, so the shell pane its creation opens is one nobody asked for. A choice in the form is cheap once H2 stands, and it changes what a person sees, so it is an issue to file and no part of this work.
- **Name a case that met a guard across runs.** The daemon reads every gate's per-file report. A case that a guard failed, or a file a change moved past its budget, could be listed beside its layer line at the next review, where the proofer reads a new case's layer by hand today.
- **Keep the sorting records across work items.** H3's rows stand in phase records that the settle removes. Kept by the daemon, they would answer at the next frame which cases of a file were read at their bodies, which three frames of #1011 had to rebuild from removed records.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| A1. A `daemon` file runs a daemon | Given a test file whose first line is `// layer: daemon`, when the suite or the launcher runs it, then it runs in the project `daemon`, and its cases start a `Daemon`, connect clients and run git. | `apps/desktop/test/layers.test.ts`; the run of `daemon-reads-build-commits.test.ts` in phase 1, whose report names the layer |
| A2. A pane's start fails the case, wherever it is caught | Given a case of a `daemon`, `process` or `logic` file, when its code or the daemon it started starts a pane or a pty, then the case fails with the guard's sentence, which names the file's layer and `// layer: pty`. This holds where the daemon catches the throw, as it catches the setup pane's (G3). | cases of `layers.test.ts`, one of them a creation whose setup runs a command |
| A3. A file that names no layer still stops the suite | Given a test file whose first line is none of the five layer lines, when any run starts, then the suite stops before a file runs, naming the file and the five lines. | `layers.test.ts` |
| A4. The report and the budget hold the layer | Given a run that holds a `daemon` file, when it ends, then the report prints the layer's line with its file count, its sum and its longest file, and names a `daemon` file past 60 s. | `apps/desktop/test/test-times.test.ts` |
| A5. Every run that held a daemon case still runs it, once | Given the files that leave `pty` for `daemon`, then `test:unit` runs each, with or without `--shard`, in one shard; the launcher takes a slot for each as for a `pty` file; the files of `logic`, `process`, `daemon` and `pty` run at once in one count; a run under `OWLERY_TEST_SLOW=1` slows the file's process; and the listing names each `daemon` file for a change of `apps/desktop/test/slowed-process.ts`. | `layers.test.ts`, `apps/desktop/test/suite-turn.test.ts`, `apps/desktop/test/slowed-process.test.ts`, `apps/desktop/test/tests-reading.test.ts`; `check`'s shards at the pull request |
| A6. A branch cut before this work | Given a branch whose daemon cases open with `// layer: pty`, when it merges the base, then its files run as they did, since `pty` still allows a `Daemon`. | H1's allowance of `pty`; no case |
| A7. A creation with no kind opens no pane | Given a client's `createWorkItem` with no `kind` and no setup command, then the daemon makes the work item as it makes one with a kind, answers `workItemCreated` with `session: null`, sends the inbox that lists it, and starts no pane, so the case passes in a `daemon` file. Given one whose setup runs a command, then the setup pane starts as today. Given one with a kind, then nothing changes. | a case of a `daemon` file for the first; the creation's existing cases for the other two |
| A8. A window and a daemon of two builds | Given the window of this build and a daemon an earlier build started, or the reverse, when a person creates a work item, then the creation opens its pane as before, since the window sends a kind in each creation. | the built-app cases of the form's creation, unchanged |
| A9. The heavy layers hold only what needs them | Given the whole suite after this work, then each case of a `daemon`, `process` or `logic` file passes under the guard, and each case of a `pty` file has a row of H3 that names what of its pane it reads. | the broad gate's first run, the orchestrator's; H3 |
| A10. No fact is lost | Given a case a phase removes, then the case H3 names as holding its fact asserts each value the removed case asserted. Given a case moved to a call, when the line of the unit that decides its fact is changed, then the moved case fails. | H3; the builder's mutation run of each moved case's unit, in its phase record |
| A11. The files are lighter in fact | Given a phase's H4, then no row of a file whose cases stayed in it, and no row of a group of files between which the phase moved cases, has an `After` above its `Before` by more than the spread of two runs of one tree, or the record says what kept it above. | H4, read by the orchestrator and the inspector |
| A12. Two runs at once, and an interrupted run | Given two runs of the suite at once, then each `daemon` file takes its slot as a `pty` file does, each run builds its shared worlds in a world store of its own, and no file of one run copies a world the other built. Given a run ended by `SIGINT`, `SIGTERM` or `SIGHUP`, then no daemon of a case outlives its file's process, as today, and once vitest has exited the launcher removes each world the run's store holds. Given a run killed with no signal it can catch, then its built worlds stay in the temporary folder, as its own folder stays today. | `suite-turn.test.ts` for the slots; cases of the launcher and of `world-store.test.ts` for the store's place and its removal; the daemon's end is today's behaviour and gains no case |
| A13. A world several files name is built once in a run | Given two files of one run that name the same shared build with the same arguments, when they run at once or one after the other, then the build runs once, in the first file that asks, and every case of both files takes a copy of it. Given one of those files run alone, then it builds the world itself. Given two files that name one build with different arguments, then each world is built once, and neither file copies the other's. | cases of `world-store.test.ts`; for each group of phases 3 and 4, the run of its files together before and after, in H4 |
| A14. A shared build that fails | Given a shared build that throws, or whose file's process ends before the build finishes, when another file of the run asks for it, then that file fails in its `beforeAll`, naming the build and its arguments with the error or the process, and no file of the run builds it again. | cases of `world-store.test.ts` |
| A15. A branch cut before the world store | Given a branch whose files call `world` with a build of their own, when it merges the base, then each such world is built in its file, as before. | H5's form for a file's own build; no case |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The layer `daemon`.** Its line is `// layer: daemon`, a test file's first line. It is the third of five layers, in the order `logic`, `process`, `daemon`, `pty`, `app`, in `apps/desktop/scripts/layers.mjs`. A case of it may do what a case of `process` may, and start a `Daemon` and connect clients to it. It may start no pane and no pty: in its project node-pty resolves to `apps/desktop/test/pty-guard.ts`, as in `logic` and `process`, and the built-app check holds as in every layer but `app`. In each of those three layers the guard fails the case whose code started a pane or a pty, where the daemon caught the guard's throw too, and its sentence names the running file's layer and `// layer: pty`. `pty` still allows a `Daemon`. The budget of a `daemon` file is 60 s. Wherever the suite, the launcher, the listing, a slowed run and `check` treat a `pty` file by its layer, they treat a `daemon` file the same: the count of files at once, the slot a file takes, the slowing of its process under `OWLERY_TEST_SLOW=1`, `test:unit` and its shards, and its case limit. | the phases that read the cases, 3, 4, 6 and 7; each later author of a test file, and review; the second work item, whose moved cases leave that layer for calls; #1026's frame, which reads each project's limits; `apps/desktop/scripts/test-times.mjs` and `check`'s step summary; a role session's phase, which leaves a `daemon` file to the broad gate |
| H2 | **A creation with no kind of pane.** A client's `createWorkItem` may leave out `kind`. The daemon then makes the work item as it makes one with a kind, starts no session pane, and starts the setup pane only where the creation's setup runs a command it carries. It answers `workItemCreated` with `session: null`. A creation that carries `kind` is unchanged, and so is a hand-over, which reads no kind. `apps/desktop/src/shared/protocol.ts` types `kind` as optional on `createWorkItem` and `session` as `SessionInfo` or `null` on `workItemCreated`. | phases 3, 4 and 6, whose cases create work items that way; the window, `apps/desktop/src/renderer/renderer.ts`, which takes a pane only from a `session` that is not null; any later client of the protocol |
| H3 | **The sorting record of each file a phase reads**, in the phase record of the phase that read it, `trail/phases/phase-N.md` under `## What this phase found`, in the form of H3 of #1011's work item (1) at `b715cdac`: one table headed by the file's path in backticks, with the columns `Case`, `Sort`, `Stands in`, `Function or tangle` and `Grounds` in that order. `Case` holds the title's opening words, enough to name one case. `Sort` is `function now`, `after a split` or `running system`, as #1011's design G8 at `b715cdac` defines them. `Stands in` is the layer the case stands in when the phase closes, one of `logic`, `process`, `daemon`, `pty` and `app`, or `removed`. `Function or tangle` is `path#unit`, the subject's method for a row `after a split`, or `-`. `Grounds` is one sentence: for a moved case, the file and the call that hold it; for a removed case, the case that holds its fact; for a case of `pty`, what of its pane it reads; for a case of `daemon` that started a pane before, how it leaves its pane. Every case of every file the phase read has a row, and the record names each file it parted with the files it parted into. | the second work item's frame and build, which take the rows `after a split` by their unit; #1011's work item (6), which takes the rows `removed` and the duplicates; the proofer; the inspector; the orchestrator |
| H4 | **The time table of a phase**, in the same phase record: one table with the columns `File`, `Before, s`, `After, s` and `Ratio`, one row for each file the phase changed or added, a file it added reading `-` as `Before` and as `Ratio`. The files between which the phase moved cases, each file a case left and each file a case joined, form a group: a file that parts into several is a group with its parts, and a file that takes cases from several is a group with each file it took them from. Below the file rows, one row for each group, its `File` cell reading `Group:` and the group's paths, gives the sum of the group's times before and after and its ratio, and is the row A11 reads for those files. A last row gives the sums of the file rows. Each time is the file's run alone through `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`. Above the table stand the two commits the runs were made at and the 1-minute load of `sysctl -n vm.loadavg` before each run. Phase 5's file table holds the files of the groups of phases 3 and 4 and the files it added, and no other file whose world it changed: a file run alone builds each world it names both before the store and after it (G14), so its row would compare nothing the store changes. Phase 5 also gives, below that table, one table of the groups of phases 3 and 4: each group as phase 3's record names the files between which its cases moved, and as each `Group:` row of phase 4's two tables names one. It has the columns `Group`, `Before, s`, `After, s`, `CPU before, s` and `CPU after, s`. Each row is one run of the group's files together through `node scripts/test-in-electron.mjs test/<file> …` in `apps/desktop`, under `/usr/bin/time -p`, at the commit phase 5 starts from and at its build commit: the run's wall time as the launcher's report prints it, and the sum of `user` and `sys` that `time` prints (G14). The 1-minute load before each run stands above it. | the orchestrator; the inspector; #1011's work item (6) with #1030, which measures the whole runs and what sets their wall time |
| H5 | **The run's world store.** The launcher makes a folder inside the run's own folder and names it to every process of the run. A run by any other means names none. `apps/desktop/test/worlds.ts` gives a test file two forms. `world(build)` builds a file's own world as today, in the file's `beforeAll`, and removes it in its `afterAll`. The second form names a function another module of `apps/desktop/test` exports, and its arguments; it is refused where its arguments hold a value JSON cannot write. Its key is the path of the exporting module under `apps/desktop/test`, the function's name and its arguments as JSON, so two files share a build only where all three are the same. In a run that names a store, the first file that asks for a key builds that world in its own process, in its `beforeAll`, under its own layer's guard. Every other file that asks for the key waits, in its `beforeAll`, for that build to finish, and takes its copies from it as `worlds.ts#copyWorld` takes them. A build that threw, or whose building process ended before it finished, fails each file that waits for it, naming the key with the error or the process, and no file of the run builds the key again. No file removes a world the store holds. The launcher removes each once vitest has exited, before it removes its own folder, after vitest ended by itself and after `SIGINT`, `SIGTERM` or `SIGHUP`. Where the run names no store, the second form builds and removes the world in its file as `world(build)` does. A shared build starts no pane, since the file that asks first may be of any layer that names it, and a run of each such file alone holds that under its guard. A file's wait for another file's build stands under vitest's limit of a hook, 10 s by default in vitest 4.1.12, which `apps/desktop/vitest.config.mts` does not set; a build in a file's own `beforeAll` stands under the same limit today. | phases 6 and 7, whose split files name a shared build in the second form; each later author of a test file, and review; #1026's frame, which reads the limits and waits of the suite and meets this wait; the launcher's cases and `world-store.test.ts` |

## Rule changes

- change
  file: docs/testing.md
  section: The layers
  from: The line is one of `// layer: logic`, `// layer: process`, `// layer: pty` and `// layer: app`.
  to: The line is one of `// layer: logic`, `// layer: process`, `// layer: daemon`, `// layer: pty` and `// layer: app`.
- change
  file: docs/testing.ko.md
  section: 레이어
  from: 첫 줄은 `// layer: logic`, `// layer: process`, `// layer: pty`, `// layer: app` 가운데 하나입니다.
  to: 첫 줄은 `// layer: logic`, `// layer: process`, `// layer: daemon`, `// layer: pty`, `// layer: app` 가운데 하나입니다.
- change
  file: docs/testing.md
  section: The layers
  from: | `logic` | call code in its own process, and read and write files under a temporary folder | beside the other files of the first three layers | each starter of `node:child_process` throws (`test/process-guard.ts`) |
    | `process` | also start git or another process, and build a world | beside the other files of the first three layers | node-pty resolves to `test/pty-guard.ts`, whose `spawn` throws |
    | `pty` | also start a `Daemon`, a pane or a pty | beside the other files of the first three layers | `buildApp` and `BuiltApp.start` of `test/built-app.ts` throw |
    | `app` | also start the built app | three files at a time, after the other three layers | none |
  to: | `logic` | call code in its own process, and read and write files under a temporary folder | beside the other files of the first four layers | each starter of `node:child_process` throws (`test/process-guard.ts`) |
    | `process` | also start git or another process, and build a world | beside the other files of the first four layers | node-pty resolves to `test/pty-guard.ts`, whose `spawn` throws |
    | `daemon` | also start a `Daemon` and connect clients to it | beside the other files of the first four layers | node-pty resolves to `test/pty-guard.ts`, as in `process` |
    | `pty` | also start a pane or a pty | beside the other files of the first four layers | `buildApp` and `BuiltApp.start` of `test/built-app.ts` throw |
    | `app` | also start the built app | three files at a time, after the other four layers | none |
- change
  file: docs/testing.ko.md
  section: 레이어
  from: | `logic` | 자기 프로세스 안에서 코드를 부르고, 임시 폴더 아래 파일을 읽고 씁니다 | 앞의 세 레이어의 다른 파일들과 나란히 돕니다 | `node:child_process`의 프로세스 시작 함수가 모두 예외를 던집니다(`test/process-guard.ts`) |
    | `process` | 여기에 더해 git이나 다른 프로세스를 띄우고, 월드를 만듭니다 | 앞의 세 레이어의 다른 파일들과 나란히 돕니다 | node-pty가 `test/pty-guard.ts`로 바뀌고, 그 `spawn`이 예외를 던집니다 |
    | `pty` | 여기에 더해 `Daemon`, 칸, pty를 띄웁니다 | 앞의 세 레이어의 다른 파일들과 나란히 돕니다 | `test/built-app.ts`의 `buildApp`과 `BuiltApp.start`가 예외를 던집니다 |
    | `app` | 여기에 더해 빌드한 앱을 띄웁니다 | 다른 세 레이어가 끝난 뒤 한 번에 세 파일씩 돕니다 | 없습니다 |
  to: | `logic` | 자기 프로세스 안에서 코드를 부르고, 임시 폴더 아래 파일을 읽고 씁니다 | 앞의 네 레이어의 다른 파일들과 나란히 돕니다 | `node:child_process`의 프로세스 시작 함수가 모두 예외를 던집니다(`test/process-guard.ts`) |
    | `process` | 여기에 더해 git이나 다른 프로세스를 띄우고, 월드를 만듭니다 | 앞의 네 레이어의 다른 파일들과 나란히 돕니다 | node-pty가 `test/pty-guard.ts`로 바뀌고, 그 `spawn`이 예외를 던집니다 |
    | `daemon` | 여기에 더해 `Daemon`을 띄우고 클라이언트를 붙입니다 | 앞의 네 레이어의 다른 파일들과 나란히 돕니다 | `process`에서처럼 node-pty가 `test/pty-guard.ts`로 바뀝니다 |
    | `pty` | 여기에 더해 칸과 pty를 띄웁니다 | 앞의 네 레이어의 다른 파일들과 나란히 돕니다 | `test/built-app.ts`의 `buildApp`과 `BuiltApp.start`가 예외를 던집니다 |
    | `app` | 여기에 더해 빌드한 앱을 띄웁니다 | 다른 네 레이어가 끝난 뒤 한 번에 세 파일씩 돕니다 | 없습니다 |
- add
  file: docs/testing.md
  section: The layers
  to: **A case that starts a `Daemon` and no pane stands in a file of the layer `daemon`, and a case of `daemon`, `process` or `logic` fails where its code starts a pane or a pty, a start the daemon catches among them.** Until issue #1020 the layer `pty` held both kinds of case, and a daemon case that opened a pane it never read failed nothing: `apps/desktop/test/daemon-run.ts#withWorkItems` opened a shell pane for each work item it made, and on 2026-12-07 1,097 s of the `pty` layer's 1,716 s stood in cases that started a daemon and read no pane (issue #1011). In `daemon` node-pty resolves to `test/pty-guard.ts`, as in `logic` and `process`, and the guard fails the case where the daemon caught its throw too, as the daemon catches a setup pane's. A case that then waits for the pane fails at its wait's bound, beside the guard's sentence. A file whose case reads a pane, its output, its input, its exit or its session taken back or resumed, stands in `pty`. A case whose work items are not its fact takes them from the store before its daemon starts, and a creation that is its fact names no kind of pane, so the daemon opens none.
    check: apps/desktop/test/layers.test.ts
- add
  file: docs/testing.ko.md
  section: 레이어
  to: **`Daemon`을 띄우고 칸은 띄우지 않는 테스트는 `daemon` 레이어의 파일에 두고, `daemon`, `process`, `logic` 레이어의 테스트는 그 코드가 칸이나 pty를 띄우면 실패합니다. 데몬이 그 예외를 잡아도 마찬가지입니다.** 이슈 #1020 전까지는 `pty` 레이어가 두 가지 테스트를 함께 담았고, 읽지도 않는 칸을 여는 데몬 테스트는 아무것도 실패시키지 않았습니다. `apps/desktop/test/daemon-run.ts#withWorkItems`는 만드는 작업 항목마다 셸 칸을 열었고, 2026-12-07에 `pty` 레이어의 1,716초 가운데 1,097초는 데몬을 띄우고 칸은 읽지 않는 테스트였습니다(이슈 #1011). `daemon`에서는 `logic`, `process`에서처럼 node-pty가 `test/pty-guard.ts`로 바뀌고, 데몬이 그 예외를 잡았을 때에도 가드가 테스트를 실패시킵니다. 데몬은 준비 칸이 시작하다 던진 예외를 잡습니다. 그 뒤에 칸을 기다리는 테스트는 기다림의 한도에서 가드의 문장과 함께 실패합니다. 칸의 출력, 입력, 종료, 되찾거나 다시 이은 세션 가운데 하나를 읽는 테스트가 있는 파일은 `pty`에 둡니다. 작업 항목이 사실이 아닌 테스트는 데몬을 띄우기 전에 저장소에 둔 작업 항목을 쓰고, 생성이 사실인 테스트는 칸의 종류를 적지 않아서 데몬이 칸을 열지 않게 합니다.
    check: apps/desktop/test/layers.test.ts
- remove
  file: docs/testing.md
  section: One world per file
- add
  file: docs/testing.md
  section: The layers
  to: ## One world per run
    
    **A world is built once for a run of the suite, and each case takes a copy of it.** A world is the repositories, worktrees, remotes and run folders a case starts from, under one temporary folder. `apps/desktop/test/worlds.ts#world` is called in a file's or a group's body. It builds in a `beforeAll`, so no case's time holds the build. Its `copy` copies the folder for a case, writes the copy's folder wherever a file of the world held the world's, and starts no process. On 2026-11-28 a world of one work item took 525 ms and 38 git processes to build, and a copy of it 15 ms and none.
    check: apps/desktop/test/worlds.test.ts
    
    **A world whose build is a function another module of `apps/desktop/test` exports is built by the first file of the run that asks for it, and every other file of the run copies that build.** vitest runs each test file in a process of its own, so a world that each file kept in its own memory was built again by every file that named it. On 2026-12-08 the two files that `daemon-hand-git.test.ts` was split into took 1.42 times as long, each run alone under a higher load, as the one file had, and each built the worlds of the helper module they share; 15 files of the suite each built the stage `built` (issue #1020). The launcher makes a world store in the run's own folder. A world is keyed there by the module that exports its build, the build's name and its arguments, so two files share a build only where all three are the same. The file that asks first builds the world in its own process, in its `beforeAll` and under its own layer's guard, so a shared build starts no pane. Every other file that asks waits for that build in its `beforeAll`. A build that failed, or whose file's process ended before it finished, fails each file that waits for it, naming the build, and no file of the run builds it again.
    check: apps/desktop/test/world-store.test.ts
    
    **No file removes a world of the store, and the launcher removes each once vitest has exited.** It removes them before its own folder, whether vitest ended by itself or after `SIGINT`, `SIGTERM` or `SIGHUP`. Two runs at once have a store each, and no run copies a world another run built, so no run starts from a world that an earlier run's code built. A run by any other means than the launcher has no store, and builds each shared world in each file that names it. A world whose build is its file's own body is built in that file and removed in the file's `afterAll`.
    check: apps/desktop/test/world-store.test.ts
    
    **A world holds no function and no loose git object that names its folder, and the copy refuses a world that does.** A function's closure keeps the old folder, and git stores a loose object compressed, so the copy could rewrite the name in neither. The refusal comes at the build, before any case.
    
    **A chain's case starts from the world of its own stage.** `apps/desktop/test/chain-run.ts#stageWorld` builds a world at the stage `built`, `settled`, `gated` or `cleared`, each holding the records the daemon's own chain wrote up to that stage on the fake adapter, and `standing` starts a case's `Daemon` on a copy of the world its option `world` names. A case whose fact is a stage before its own, such as a fix pass's session, a later round or the ledger, starts from `built` and runs that stage. A case whose options no other case of its file shares may build its own world.
- remove
  file: docs/testing.ko.md
  section: 파일마다 월드 하나
- add
  file: docs/testing.ko.md
  section: 레이어
  to: ## 실행마다 월드 하나
    
    **월드는 테스트 묶음을 한 번 돌릴 때 한 번만 만들고, 테스트마다 그 복사본을 받습니다.** 월드(world)는 테스트가 출발하는 저장소, worktree, 원격, 실행 폴더를 임시 폴더 하나 아래 모은 것입니다. `apps/desktop/test/worlds.ts#world`는 파일이나 묶음(`describe`)의 본문에서 부릅니다. 만드는 일은 `beforeAll`에서 하므로 어떤 테스트의 시간에도 들지 않습니다. `copy`는 테스트마다 폴더를 복사하고, 월드의 파일이 월드의 폴더를 적어 둔 자리마다 복사본의 폴더를 적으며, 프로세스를 하나도 띄우지 않습니다. 2026-11-28에 작업 하나를 담은 월드는 만드는 데 525 ms와 git 프로세스 38개가 들었고, 그 복사본은 15 ms에 프로세스 0개였습니다.
    check: apps/desktop/test/worlds.test.ts
    
    **`apps/desktop/test`의 다른 모듈이 내보낸 함수로 만드는 월드는 그 실행에서 처음 요청한 파일이 만들고, 같은 실행의 다른 파일은 모두 그 월드를 복사합니다.** vitest는 테스트 파일마다 따로 프로세스를 띄우므로, 파일마다 제 메모리에 두던 월드는 그 월드를 쓰는 파일마다 다시 만들어졌습니다. 2026-12-08에 `daemon-hand-git.test.ts`에서 나뉜 두 파일은 하나씩 따로, 더 높은 부하 아래에서 돌렸을 때 원래 파일 하나의 1.42배가 걸렸고, 둘 다 함께 쓰는 도우미 모듈의 월드를 각자 만들었습니다. 테스트 묶음의 파일 15개는 각자 `built` 단계를 만들었습니다(이슈 #1020). 실행기는 실행 자신의 폴더 안에 월드 보관소를 만듭니다. 보관소는 월드를 그 빌드를 내보낸 모듈, 빌드의 이름, 인자로 구별하므로, 두 파일은 셋이 모두 같을 때만 빌드를 함께 씁니다. 처음 요청한 파일은 자기 프로세스에서, 자기 `beforeAll` 안에서, 자기 레이어의 가드 아래 월드를 만들므로, 함께 쓰는 빌드는 칸을 띄우지 않습니다. 요청한 다른 파일은 모두 자기 `beforeAll`에서 그 빌드를 기다립니다. 빌드가 실패했거나, 빌드가 끝나기 전에 그 파일의 프로세스가 끝났으면, 그 빌드를 기다리는 파일은 모두 빌드의 이름을 적고 실패하며, 그 실행의 어느 파일도 그 빌드를 다시 하지 않습니다.
    check: apps/desktop/test/world-store.test.ts
    
    **보관소의 월드는 어느 파일도 지우지 않고, 실행기가 vitest가 끝난 뒤에 모두 지웁니다.** vitest가 스스로 끝났든 `SIGINT`, `SIGTERM`, `SIGHUP` 뒤에 끝났든, 실행기는 자기 폴더를 지우기 전에 그 월드들을 지웁니다. 동시에 도는 두 실행은 보관소를 하나씩 따로 가지고, 어느 실행도 다른 실행이 만든 월드를 복사하지 않으므로, 앞선 실행의 코드가 만든 월드에서 출발하는 실행은 없습니다. 실행기가 아닌 방법으로 돌린 실행에는 보관소가 없어서, 함께 쓰는 월드를 그 월드를 쓰는 파일마다 만듭니다. 파일 자신의 본문으로 만드는 월드는 그 파일에서 만들고, 그 파일의 `afterAll`에서 지웁니다.
    check: apps/desktop/test/world-store.test.ts
    
    **월드는 함수도, 자기 폴더를 적은 git의 느슨한 객체(loose object)도 담지 않고, 담은 월드는 복사가 거절합니다.** 함수의 클로저는 옛 폴더를 쥐고 있고, git은 느슨한 객체를 압축해서 두므로, 복사는 어느 쪽의 이름도 고쳐 쓸 수 없습니다. 거절은 테스트가 돌기 전, 월드를 만들 때 옵니다.
    
    **체인의 테스트는 자기 단계의 월드에서 출발합니다.** `apps/desktop/test/chain-run.ts#stageWorld`는 `built`, `settled`, `gated`, `cleared` 단계의 월드를 만들고, 각 월드는 가짜 어댑터 위에서 데몬 자신의 체인이 그 단계까지 쓴 기록을 담습니다. `standing`은 옵션 `world`가 가리키는 월드의 복사본 위에 테스트의 `Daemon`을 띄웁니다. 수정 패스의 세션, 뒤 회차, 장부처럼 자기 앞 단계가 사실인 테스트는 `built`에서 출발해 그 단계를 돌립니다. 같은 파일의 다른 테스트와 옵션을 함께 쓰지 않는 테스트는 자기 월드를 만들어도 됩니다.
- change
  file: docs/testing.md
  section: The budget
  from: The wall time of the three layers before the built app follows the sum of their files' times
  to: The wall time of the layers before the built app follows the sum of their files' times
- change
  file: docs/testing.ko.md
  section: 예산
  from: 빌드한 앱 앞의 세 레이어가 끝나는 시간은 그 파일들의 시간 합을 따릅니다.
  to: 빌드한 앱 앞의 레이어들이 끝나는 시간은 그 파일들의 시간 합을 따릅니다.
- change
  file: docs/testing.md
  section: The budget
  from: | The three layers before the built app, on the owner's Mac | 90 s |
  to: | The layers before the built app, on the owner's Mac | 90 s |
- change
  file: docs/testing.ko.md
  section: 예산
  from: | 소유자의 Mac에서 빌드한 앱 앞의 세 레이어 | 90초 |
  to: | 소유자의 Mac에서 빌드한 앱 앞의 레이어들 | 90초 |
- change
  file: docs/testing.md
  section: The runs of a work item
  from: A run takes one slot for each file of the layers `process`, `pty` and `app` its words select
  to: A run takes one slot for each file of the layers `process`, `daemon`, `pty` and `app` its words select
- change
  file: docs/testing.ko.md
  section: 작업 하나가 거치는 실행
  from: 실행은 고른 파일 가운데 `process`, `pty`, `app` 레이어의 파일 하나에 자리 하나를 잡되
  to: 실행은 고른 파일 가운데 `process`, `daemon`, `pty`, `app` 레이어의 파일 하나에 자리 하나를 잡되
- change
  file: docs/testing.md
  section: The runs of a work item
  from: and writes each file of the layers `pty` and `app` it owes as a row of `gaps.md` *Not verified*, which the broad gate answers.
  to: and writes each file of the layers `daemon`, `pty` and `app` it owes as a row of `gaps.md` *Not verified*, which the broad gate answers.
- change
  file: docs/testing.ko.md
  section: 작업 하나가 거치는 실행
  from: 돌려야 하는 `pty`와 `app` 레이어의 파일은 하나씩 `gaps.md` *Not verified*의 행으로 쓰고
  to: 돌려야 하는 `daemon`, `pty`, `app` 레이어의 파일은 하나씩 `gaps.md` *Not verified*의 행으로 쓰고
- change
  file: docs/testing.md
  section: The runs of a work item
  from: **A phase that adds or changes a case of the layers `process`, `pty` and `app` runs its file slowed once before it hands back, and the broad gate runs no file slowed.**
  to: **A phase that adds or changes a case of the layers `process`, `daemon`, `pty` and `app` runs its file slowed once before it hands back, and the broad gate runs no file slowed.**
- change
  file: docs/testing.ko.md
  section: 작업 하나가 거치는 실행
  from: **`process`, `pty`, `app` 레이어의 테스트를 더하거나 바꾼 단계는 넘기기 전에 그 파일을 느리게 해서 한 번 돌리고, 전체 검사는 어떤 파일도 느리게 돌리지 않습니다.**
  to: **`process`, `daemon`, `pty`, `app` 레이어의 테스트를 더하거나 바꾼 단계는 넘기기 전에 그 파일을 느리게 해서 한 번 돌리고, 전체 검사는 어떤 파일도 느리게 돌리지 않습니다.**
- change
  file: docs/testing.md
  section: The runs of a work item
  from: and the process that runs a file of the layer `process` or `pty` slows itself as this section's rule on that process states.
  to: and the process that runs a file of the layer `process`, `daemon` or `pty` slows itself as this section's rule on that process states.
- change
  file: docs/testing.ko.md
  section: 작업 하나가 거치는 실행
  from: `process`나 `pty` 레이어의 파일을 돌리는 프로세스는 이 절에서 그 프로세스를 다루는 규칙대로 스스로 느려집니다.
  to: `process`, `daemon`, `pty` 레이어의 파일을 돌리는 프로세스는 이 절에서 그 프로세스를 다루는 규칙대로 스스로 느려집니다.
- change
  file: docs/testing.md
  section: The runs of a work item
  from: **Under `OWLERY_TEST_SLOW=1` the process that runs a file of the layer `process` or `pty` blocks itself for 30 ms after each 10 ms it runs
  to: **Under `OWLERY_TEST_SLOW=1` the process that runs a file of the layer `process`, `daemon` or `pty` blocks itself for 30 ms after each 10 ms it runs
- change
  file: docs/testing.ko.md
  section: 작업 하나가 거치는 실행
  from: **`OWLERY_TEST_SLOW=1` 아래에서 `process`나 `pty` 레이어의 파일을 돌리는 프로세스는 10ms 일할 때마다 30ms씩 스스로 멈추므로
  to: **`OWLERY_TEST_SLOW=1` 아래에서 `process`, `daemon`, `pty` 레이어의 파일을 돌리는 프로세스는 10ms 일할 때마다 30ms씩 스스로 멈추므로
- change
  file: docs/testing.md
  section: The runs of a work item
  from: **The files of the layers `logic`, `process` and `pty` run at once in the count
  to: **The files of the layers `logic`, `process`, `daemon` and `pty` run at once in the count
- change
  file: docs/testing.ko.md
  section: 작업 하나가 거치는 실행
  from: **`logic`, `process`, `pty` 레이어의 파일을 한꺼번에 몇 개 돌릴지는
  to: **`logic`, `process`, `daemon`, `pty` 레이어의 파일을 한꺼번에 몇 개 돌릴지는
- change
  file: docs/testing.md
  section: The runs of a work item
  from: A file of `process` or `pty` starts git, scripts and a daemon beside its own process, so one file asks for more than one core.
  to: A file of `process`, `daemon` or `pty` starts git, scripts and a daemon beside its own process, so one file asks for more than one core.
- change
  file: docs/testing.ko.md
  section: 작업 하나가 거치는 실행
  from: `process`나 `pty` 파일 하나는 제 프로세스 옆에서 git과 스크립트와 데몬을 띄우므로, 파일 하나가 코어를 하나보다 많이 씁니다.
  to: `process`, `daemon`, `pty` 파일 하나는 제 프로세스 옆에서 git과 스크립트와 데몬을 띄우므로, 파일 하나가 코어를 하나보다 많이 씁니다.
- change
  file: docs/testing.md
  section: The runs of a work item
  from: The three layers take one count, because Vitest refuses projects that run together with different counts
  to: The four layers take one count, because Vitest refuses projects that run together with different counts
- change
  file: docs/testing.ko.md
  section: 작업 하나가 거치는 실행
  from: 세 레이어는 같은 수를 씁니다.
  to: 네 레이어는 같은 수를 씁니다.
- change
  file: docs/testing.md
  section: `check` on GitHub
  from: vitest sorts the three layers' files by the SHA-1 of each file's path
  to: vitest sorts the files of the layers before the built app by the SHA-1 of each file's path
- change
  file: docs/testing.ko.md
  section: GitHub의 `check`
  from: vitest는 세 레이어의 파일을 경로의 SHA-1 순서로 늘어놓고
  to: vitest는 빌드한 앱 앞의 레이어들의 파일을 경로의 SHA-1 순서로 늘어놓고
- change
  file: docs/architecture.md
  section: Memory design
  from: check: apps/desktop/test/daemon-machine-queue.test.ts apps/desktop/test/chain-start.test.ts apps/desktop/test/view-machine.test.ts apps/desktop/test/view-line.test.ts apps/desktop/test/view-facts.test.ts apps/desktop/test/view-connection.test.ts
  to: check: apps/desktop/test/daemon-machine-queue.test.ts apps/desktop/test/chain-start.test.ts apps/desktop/test/chain-pane.test.ts apps/desktop/test/view-machine.test.ts apps/desktop/test/view-line.test.ts apps/desktop/test/view-facts.test.ts apps/desktop/test/view-connection.test.ts
- change
  file: docs/architecture.ko.md
  section: 메모리 설계
  from: check: apps/desktop/test/daemon-machine-queue.test.ts apps/desktop/test/chain-start.test.ts apps/desktop/test/view-machine.test.ts apps/desktop/test/view-line.test.ts apps/desktop/test/view-facts.test.ts apps/desktop/test/view-connection.test.ts
  to: check: apps/desktop/test/daemon-machine-queue.test.ts apps/desktop/test/chain-start.test.ts apps/desktop/test/chain-pane.test.ts apps/desktop/test/view-machine.test.ts apps/desktop/test/view-line.test.ts apps/desktop/test/view-facts.test.ts apps/desktop/test/view-connection.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: check: apps/desktop/test/daemon-route-commit.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-route-change.test.ts
  to: check: apps/desktop/test/daemon-route-commit.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-route-change.test.ts apps/desktop/test/chain-pane.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: check: apps/desktop/test/daemon-route-commit.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-route-change.test.ts
  to: check: apps/desktop/test/daemon-route-commit.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-route-change.test.ts apps/desktop/test/chain-pane.test.ts
- change
  file: docs/iadd.md
  section: A work item's route
  from: check: apps/desktop/test/routing-declaration.test.ts apps/desktop/test/daemon-route-commit.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-route-change.test.ts apps/desktop/test/chain-pull-request.test.ts
  to: check: apps/desktop/test/routing-declaration.test.ts apps/desktop/test/daemon-route-commit.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-route-change.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/chain-pane.test.ts
- change
  file: docs/iadd.ko.md
  section: 작업의 경로
  from: check: apps/desktop/test/routing-declaration.test.ts apps/desktop/test/daemon-route-commit.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-route-change.test.ts apps/desktop/test/chain-pull-request.test.ts
  to: check: apps/desktop/test/routing-declaration.test.ts apps/desktop/test/daemon-route-commit.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-route-change.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/chain-pane.test.ts

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The case that prints `chains` as an empty list at `owed` for a fix pass, a duplicate (work item (5)'s G7 at `be21e527`) | `apps/desktop/test/chain-command-stages.test.ts#prints \`chains\` as an empty list at \`owed\` for a fix pass` | `apps/desktop/test/chain-finding-chains.test.ts`, a `logic` file, holds each of its four standings as a call of `chainsOf`, and the command's printing of `chains` stays in the case of the same file that prints each open finding at a chain's third finding. |

A case that a phase finds a light file already holds, or that its read finds dead or duplicated, goes with its row `removed` in H3, which names the case that holds its fact. The frame cannot name those before the reads.

Framed 2026-12-08 by framer, before the build.
