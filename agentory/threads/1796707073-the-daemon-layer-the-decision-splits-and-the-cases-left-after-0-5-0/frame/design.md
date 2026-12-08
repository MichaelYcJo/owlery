# Design: the layer `daemon`, the decision splits, and the cases left after 0.5.0 (#1020)

## Grounding

The tree as read at `f7a93d13`, whose `apps/`, `scripts/`, `docs/` and `.github/` are those of `1d049cea`, the commit the branch was cut from.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/testing.md` *The layers* | A file names the lightest layer its cases need, each guard holds in every layer lighter than the first that may do what it refuses, and a behaviour is tested at the lightest layer that can show it. `pty` is today the lightest layer that may start a `Daemon`, and the same layer may start a pane, so no guard tells the two apart. *Scope* items 1 and 3, H1 and the first three pairs of operations of `## Rule changes` stand on it. |
| `docs/testing.md` *A case that only reads an input is a call* | A case whose fact a function decides becomes a call, and one case end to end stays for each arm. *Scope* items 3 and 5 stand on it. |
| `docs/testing.md` *One world per file* | A file builds each world once and a case takes a copy. *Scope* item 3 stands on it where a case's work items stand in the store before its daemon starts. The section stands as it is: *Scope* item 9 measured what a world built once for a run would save, and the saving did not hold the change (G12 to G14). |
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

This work changes the first two (*Scope* items 1 and 2). The third is the split, which leaves this work item for #1044 (*Scope*, Out; G7).

**G3. Under the guard of `process`, a daemon runs and a pane's start fails, and one start the daemon catches is silent (executed and read). This is the structural assumption of H1.** In a `git clone --no-local` of this worktree at `f7a93d13` under the framer's scratch folder, with this worktree's `node_modules` folders linked in, the first lines of `apps/desktop/test/daemon-reads-build-commits.test.ts` and `apps/desktop/test/daemon-machine.test.ts` were changed to `// layer: process`, and `node scripts/test-in-electron.mjs` ran both in `apps/desktop` (1-minute load 3.08 before and 4.31 after). `daemon-reads-build-commits.test.ts` passed its 8 cases in 1.3 s. `daemon-machine.test.ts` passed 11 cases and failed 3, each after a 30 s wait, with the guard's sentence "A case of a `process` file started a pty" reported as an uncaught exception from `PanesSubject.start`. So a daemon starts, serves clients and reads git under the guard, and a pane a client's `start` opens fails the run. `apps/desktop/src/daemon/daemon-panes.ts#PanesSubject.startSetup` catches a throw of the setup pane's start and records a failed setup (read), so a case whose creation runs a setup command would pass under the guard as it stands, its pane refused and nothing failed. *Scope* item 1 closes that gap.

**G4. The `pty` files at the base, and why their pane starts are a class no spelling lists (executed).** `grep -l '^// layer: pty$' apps/desktop/test/*.test.ts` lists 71 files at `f7a93d13`. A `grep -c` of the lines that open a case reads about 874 cases in them: 198 in the 15 files that open `chain-`, 36 in the 10 files that open neither `chain-` nor `daemon`, 258 in `daemon.test.ts` and the 18 files `daemon-a*` to `daemon-m*`, and 382 in the 27 files `daemon-n*` to `daemon-z*`. Eight modules under `apps/desktop/test` that are no test file send `createWorkItem` or `start` (`git grep -l -E 'type: "createWorkItem"|type: "start"'`), `daemon-run.ts`, `screenshots-app.ts` and six files of shared cases, so a case starts a pane through a helper whose name says nothing of it, and a search of spellings is a sample. The run of each file under the guard of H1 fails each case that starts a pane, by whatever path, and is the method that makes that part of the class whole. Whether a failing case reads its pane is a read of its body.

**G5. The places that list the layers (executed).** `git grep -n -E` for the layers' names, "three layers" and the layer line, outside the test files and the records, at `f7a93d13`, prints: `apps/desktop/scripts/layers.mjs` (`LAYERS`, `BUDGET_MS`, `layerOf`, `filesByLayer`, and the comment of `filesAtOnce`), `apps/desktop/vitest.config.mts` (the projects and their comments), `apps/desktop/scripts/suite-turn.mjs` (`SLOT_LAYERS` and its comments), `apps/desktop/package.json` (`test:unit`, which names `--project logic --project process --project pty`), `apps/desktop/scripts/test-in-electron.mjs` and `apps/desktop/scripts/tests-reading.mjs` (comments), `apps/desktop/test/pty-guard.ts` (the guard's sentence), `apps/desktop/test/slowed-process.ts` and `apps/desktop/test/built-app.ts` (comments), `.github/workflows/check.yml` (two comments and the step name "the three layers, shard … of 3"), `CLAUDE.md` *Work items across sessions and machines*, and `docs/testing.md` with `docs/testing.ko.md`. `scripts/gate-course.mjs` reads only the files of `app` (read). `apps/desktop/scripts/tests-reading.mjs` reads each project's setup files from the projects vitest resolves (read), so a project `daemon` that loads `slowed-process.ts` is listed with no change of its code.

**G6. The `process` and built-app files work item (5)'s phase 2 left, as a class (executed).** For each squash merge into the release branch after work item (5)'s frame that changed test files, `git diff --name-only --diff-filter=AMR <merge>^ <merge> -- apps/desktop/test`, over `36c6762e` (#869, #1019), `be12e31c` (#619, #1022), `c4d0adea` (#67, #1023), `9e445a2d` (#1027) and `4b14a150` (#1028), keeping the files whose first line at `f7a93d13` names `process` or `app`, lists: `branch-since-base`, `build-stages`, `chain-command-comments`, `chain-command-inspection-reads`, `chain-command-own-ends`, `chain-command-stages`, `chain-command`, `chain-standing`, `claude-accounts`, `gate`, `heavy-run-command`, `inspection-state`, `installed-electron`, `pr-check-body-section`, `pr-check-gate`, `pr-check-post`, `pr-check-records`, `pr-check-small-change`, `pull-request-send-head`, `pull-request`, `record-blocks`, `role-bundle`, `stage-records`, `stages-before-build` and `suite-turn` of `process`, and `merge-pull-request-view`, `merge-pull-request-way-back-view`, `open-pull-request-view`, `open-pull-request-way-back-view`, `records-dialog`, `screenshot-command` and `screenshots` of `app`, each `apps/desktop/test/<name>.test.ts`. Work item (5)'s phase 1 sorted `screenshots.test.ts` at its merged body (its design at `0cf10894`, *Scope*, Out), so it is no member. Work item (5)'s design also gives this issue `daemon-restart.test.ts`, whose two groups wait for the files of the daemon's cases.

**G7. Why the split leaves this work item (executed and read).** The rows sorted `after a split` in the records the release's merges carried name their unit: 71 rows name `apps/desktop/src/daemon/daemon-chain-run.ts`, 14 `daemon-word.ts`, 12 each `daemon-route.ts` and `daemon-pull-request.ts`, 6 each `daemon-gate.ts` and `daemon-chain-stage.ts`, 5 `daemon-reads.ts`, 4 `daemon-chain-start.ts`, and 1 or 2 each another nine units (`grep '| after a split |'` over the phase records at `9e445a2d`, `4b14a150` and `0cf10894`, counted by the backticked path). Work item (3)'s G9 at `7f6069f2` sorts 118 more rows `after a split` by title over the 22 subjects of its G8, and no phase read their bodies. The files of those subjects and of `chain/standing.ts`, `stages-before-build.ts` and `pull-request-send.ts` hold 12,594 lines at `f7a93d13` (`wc -l` over the 28 files). A decision a split takes out of a subject is a new subject, which `agents/framer.md` *A new subject lives in a module of its own* places in a module named in a *Scope* item before the build, and the frame can name those modules only once the units are read, which *Scope* items 3 and 5 do first.

**G8. What a check of the tree holds each phase's commit to (read and executed).** `apps/desktop/test/layers.test.ts` holds each test file to a layer line and holds the guards. `scripts/file-sizes.mjs` names a file under `apps/desktop/test` past 800 lines and refuses one past 1,000, through `apps/desktop/test/file-sizes.test.ts`. `apps/desktop/test/citations.test.ts` holds each comment that cites a unit to where the unit stands. `apps/desktop/test/reach-guard.test.ts` with `scripts/suite-reads.mjs` holds each case that reaches a path of the repository to a declaration that names its file, so a case that moves takes its declaration with it, as work item (5)'s phase 1 found (`trail/phases/phase-1.md` at `0cf10894`). The documents' leg holds each `check:` line to a file that exists, and 64 of the 71 `pty` files are named by a `check:` line of `docs/*.md` at `f7a93d13` (executed: the targets of each `check:` line, joined with G4's list).

**G9. #1008's clears in this work's files (executed).** `git grep -c 'messages.length = 0' -- apps/desktop/test` at `f7a93d13` names `chain-gate`, `chain-inspection`, `chain-judgments-route`, `chain-judgments`, `chain-pull-request`, `chain-start`, `chain-workflow`, `daemon-archive`, `daemon-gate`, `daemon-inbox`, `daemon-reads-branches`, `daemon-record-reads`, `daemon-repositories`, `daemon-word-questions`, `daemon-work-items-archive`, `daemon-work-items` and `shot-links-stage`, each `.test.ts`, with the helpers `daemon-run.ts` and `daemon-work-items-cases.ts`. #1008 is open (executed: `gh issue view 1008`).

**G10. The policy root holds no index, and each document has a Korean edition (executed: `ls docs agentory`).** Each `file:` of `## Rule changes` is the document's path, and each operation on a document carries one on its `.ko.md` edition. `agentory/follow-up.md` does not stand.

**G11. The `check:` lines whose rule stood on a case phase 3 moved (executed and read, at `07cc0393`).** `git diff 6c7fe73c 55e1bb83 -- apps/desktop/test`, read for the case titles it removes and adds, shows phase 3's moves. The case "waits as a chain's first stage again…" left `chain-start.test.ts`, the cases "refuses a second start while the chain runs…" and "starts the chain of a work item whose one working pane's turn the person interrupted…" left `chain-start-stopped.test.ts`, and the case "commits nothing of a change stored before its pull request merged…" left `chain-pull-request.test.ts`, each for `chain-pane.test.ts`. The case "queues the first stage with its place on the line where a pane that counts holds the one place…" left `chain-handover.test.ts` for `chain-handover-pane.test.ts`, and two cases of a headless session that holds the next stage went the other way. `git grep -n -E '^check:' -- docs`, kept to the lines that name one of the five files a case left, lists lines in `docs/architecture.md`, `docs/iadd.md`, `docs/product.md` and `docs/testing.md`, each with the same line in its `.ko.md` edition. Each line's rule was read against each case that left a file it names.
- `docs/architecture.md` *Memory design*, the rule opening **A headless session over the cap on agents waits in a queue**, names `chain-start.test.ts`. Its sentence "A stage of a chain that is already running starts first, then a chain's first stage" stands on the case that moved to `chain-pane.test.ts`, and on the case "starts the sessions that wait for the machine in their order…", which stays in `chain-start.test.ts`. Its line names both files.
- `docs/iadd.md` *A work item's route* names `chain-pull-request.test.ts`. Its sentence that a change in the view is committed before the next step owed is read, never while a stage runs, stands on the case that moved to `chain-pane.test.ts`. Its last sentence, that an edit can take the merge away and never grants it, stands on cases that stay in `chain-pull-request.test.ts`, "merges nothing from the person's change…" among them. Its line names both files.
- `docs/architecture.md` *Code runs the order, the orchestrator judges*, the rule opening **A route the person changes in the work item's view is committed before the next step owed is read**, states the same sentence at length. Its line names `daemon-route-commit.test.ts`, `chain.test.ts` and `chain-route-change.test.ts`, and no file a case left. Phase 3's record says this line names `chain-pull-request.test.ts`, and the line does not. Its sentences on a pane's session that works and on a chain not started again once its pull request merged stand on the case that moved to `chain-pane.test.ts`, so its line names that file too, as the other statement of the sentence above.
- No case that left a file stands under the rule of any other line the command lists. The cases that left `chain-start-stopped.test.ts` hold a start refused while a pane's session works, or taken once its turn was interrupted. The rules whose lines name that file state a chain's base, a branch that took another work item's commits, and a hand-over's batch. The case that left `chain-handover.test.ts` holds a stage queued behind a pane. The rules whose lines name that file and not `chain-handover-pane.test.ts` state the orchestrator's judgments and the asking under `agentic`. The rule of `docs/product.md` opening **The "New work item" form takes the work item's route** names `chain-pull-request.test.ts` for the merge into a delegated branch: its line took that file in `5467eda37` (#423), an ancestor of `193766255` (#511), which wrote the case that moved. Its line names none of the files of the two route rules above, which hold the commit of a change.

**G12. Phase 4's 1.42 came from the machine's load, and not from a second build (executed, `trail/phases/phase-5.md` *What the 1.42 of phase 4 was*).** Phase 4 measured the group of `daemon-hand-git.test.ts` and its new part at 1.42 times the one file's time, 14.80 s before the split and 20.96 s after, under a 1-minute load of 12.72 before and of 19.20 and 16.78 after (`trail/phases/phase-4.md` H4). At `3e95a046`, under loads of 2.73 and 2.54, the two files ran alone in 12.59 s and 1.85 s, and together in 12.8 s. Each file does build each world it names again, which is what the owner's decision after phase 4 meant to remove (read at `732a74c7`): `apps/desktop/test/worlds.ts` keeps what it built in the memory of the module that called it, from the file's `beforeAll` to its `afterAll`; vitest 4.1.12 runs each test file in a process of its own pool, `forks` by default, which `apps/desktop/vitest.config.mts` does not change; and a helper module that calls `world` when it loads registers the build in every file that imports it. G13 gives what that second build costs.

**G13. A second build of a world costs little (executed, `trail/phases/phase-5.md`, the table of builds).** Phase 5 timed once, alone and under the guard of `daemon`, each world that two or more test files of a whole run build at `3e95a046`, under a 1-minute load of 2.63 to 2.68, and counted the files that build each. Each build took 32 to 1,014 ms. Summed over every file beyond the first that builds a world, a whole run spends about 12.5 s of file time on builds that a store would make once, 7.1 s of it in `stageWorld("cleared")` of `apps/desktop/test/chain-run.ts`, which eight files build. `apps/desktop/scripts/layers.mjs` runs the files before the built app several at once, so a run's wall time would fall by a part of that sum. Phase 4 read one file's run alone standing about a third above another run of the same tree, and 12.5 s of file time in a whole run stands inside that spread.

**G14. A run of a group's files together does not show the saving apart from noise (executed, `trail/phases/phase-5.md`, the table of groups).** Each group of phases 3 and 4 was run with its files together through the launcher under `/usr/bin/time -p`, at `3e95a046` and with the store at `aa0469ba`, its CPU read as `user` plus `sys`. In the six groups whose files name one shared world, the CPU moved by at most 1.3 s either way. The hand-git group read 9.38 s before and 9.31 s after, against the 0.11 s of the two builds it shares, and the largest fall, 0.98 s in the group of `daemon-merge-pull-request.test.ts`, is about the one build of `stageWorld("cleared")` that group shares.

**G15. The `check:` lines whose rule stood on a case any phase moved or removed (executed and read, at `38bd6ff6`).** G11's method, run once over every phase.
- *The files a case left.* For each test file that `git diff --name-status fdd48cd3 38bd6ff6 -- apps/desktop/test` names as changed or deleted, a script under the framer's scratch folder read the case titles at both commits, and for each title gone from its file, the file that holds it at `38bd6ff6`. `fdd48cd3` is the release branch's commit that phase 4 merged and the base of the branch's own commits. The titles gone from `layers`, `reach-guard`, `slowed-process`, `suite-turn` and `tests-reading`, each `.test.ts`, are phase 1's renames of the same cases, each file holding as many cases or more after. One case of `daemon-reads-build-commits.test.ts` was removed in phase 1, and no `check:` line names that file. The rest list the files a case left: the files of phase 3's and phase 7's records, `daemon-made-accounts.test.ts`, and each file phases 4 and 6 parted or gave a case.
- *The lines.* `git grep -n -E '^check:' 38bd6ff6 -- 'docs/*.md' ':!docs/*.ko.md'`, kept to the lines that name one of those files. Each line's rule, from the line above its check line to the check line, was read against each case that left a file the line names for a file the line does not name. A line takes the file a case joined where a sentence of its rule states what that case asserts, and drops a file where no case of the file stands under its rule. The other statement of a sentence takes the file with it, as G11 gives.
- *What the read gives.* `## Rule changes` writes each line that changes, on each edition: the `.ko.md` holds each English line once, by `grep -xF`. The read differs from the phase records at one line. `docs/architecture.md` *Memory design*, the rule opening **The daemon reads the machine at its start and proposes each cap**, keeps its line: its caps are the cap on agents and the cap on worktrees, the case "takes a cap a person sets, … keeps it in `limits.json` for the daemon started next" holds its last sentence in `daemon-machine.test.ts`, and the scrollback that moved to `daemon-machine-panes.test.ts` is no cap the daemon proposes from the machine. `trail/phases/phase-4.md` names that line as a departure. Every other line the phase records name as a departure changes, and so do the lines on `chain-pane.test.ts` of G11.
- *No change.* The other lines the command lists hold no rule a case that left states. Among them, the rule opening **The inspection sheet is composed from the committed records** names `daemon-reads-records.test.ts`, and the case that left it for `daemon-reads-records-pane.test.ts`, a pane that prints `Verdict: cleared`, stands under the rule opening **Whether an inspection is cleared is read from the branch's head commit alone**, whose sentence "a pane's output … decide nothing" it asserts and whose line takes the file. The queue's rule in *Memory design* takes `daemon-machine.test.ts` for the queued session ended at an archive, and not `daemon-machine-panes.test.ts`, whose count of agents as a pane opens was in `daemon-machine.test.ts` before, which the line did not name.
- *The fix pass of round 1 (executed and read, at `7a9a7b76`).* `8c2ca805` moved the two cases of `spanLines` and `spanAddress` out of `daemon-line-comments.test.ts` into the `logic` file `line-comment-spans.test.ts`. `grep -rn 'daemon-line-comments' docs/` lists three check lines on each edition: `docs/product.md` *File explorer and editor*, and two in `docs/architecture.md`. The rule of *File explorer and editor* opening **Line comments wait as pending until the person sends them** states that a person "comments on one line or a span of lines", which the two cases assert of a span's lines and its address, so its line takes the new file on each edition. The rule of `docs/architecture.md` opening **The daemon keeps each work item's pending line comments in `line-comments.json`** states where the comments are kept, and the rule opening **A batch of line comments reaches the crafter through the order** states how a send reaches the crafter. Neither states what the two cases assert, so neither line changes.

## Scope

The issue held four parts: work item (3)'s phases 3 and 4, work item (5)'s phase 2, the reads of each case's body that the comments of 2026-12-08 moved here, and #1011's *What to do* item 2, the split. This work item builds the first and the third. Of the second it builds what item 5 names: the files of G6 with `daemon-restart.test.ts`, and the three moves work item (5)'s frame fixed. Item 9 measures the world store the owner's decision after phase 4 asked for. The rest of the second part leaves for #1043, and the split for #1044 (Out). The owner cut them into issues of their own on 2026-12-08: "단위가 크니까 이슈를 두개로 분리해서 핸들링해야하는게아니냐". #1020's comment of that day narrows #1020 to this work item, so this work item's pull request carries `Closes #1020` and `Part of #1011`.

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
5. **The `process` and built-app files of G6, with `daemon-restart.test.ts`, are read at each case's body and sorted (H3).** The class is the files G6's command lists, without `screenshots.test.ts`, and `daemon-restart.test.ts`, as `trail/phases/phase-7.md` lists them at `4c7e57a1`. The two other lists of work item (5)'s files leave for #1043 (Out). Where a body shows that a function decides a case's fact, the case becomes a call as item 3 states. Three moves the earlier frame fixed stand:
   - the case of `chain-command-stages.test.ts` that prints `chains` as an empty list goes (`## Removes`);
   - each case of `screenshot-command.test.ts` takes the layer its body needs, which work item (5)'s G8 at `be21e527` reads as `logic` for every case;
   - the two groups of `daemon-restart.test.ts` that use `apps/desktop/test/chain-run.ts#standing` alone, "the inspection after a restart of the daemon" and "the person's change of the route across a close of the daemon", leave the built-app file for the file of the daemon's cases of their subject, at the layer their cases need.
6. **Each of #1008's clears in a file this work rewrites is read (G9).** The phase's record names each as safe, with why, or as fixed.
7. **Each phase measures each file it changed, alone, before and after, and phase 5 the files and groups H4 names for it (H4).**
8. **The policy states the layer, and each `check:` line names the files whose cases hold its rule once a phase moved them (G11, G15)**, by the operations of `## Rule changes`, which the settle writes.
9. **What a world built once for a run of the suite would save is measured, and the world store that would build it is dropped on that measurement (G12 to G14).** The owner asked on 2026-12-08, after phase 4, that a world several files name be built once for a run: "공용테스트는 모듈은 한번만실행시켜서하면되잖아". Phase 5 built a world store at `bc7c9b16` and measured each shared build and each group of phases 3 and 4 against it, and the store's code was reverted at `3f1b68a5`, so the tree under `apps/` and `scripts/` at `3f1b68a5` stands as at `3e95a046`. Each file goes on building each world it names, as `docs/testing.md` *One world per file* states.

Out:

- **The split of the daemon's decisions from their effects, #1011's *What to do* item 2, is #1044's.** Its class is H3's rows `after a split`. G7 gives why it is no part of this work item: its units are named by those rows, and each decision it moves takes a module that no frame can name before the rows' bodies are read. `frame/plan.md` *Alternatives considered* gives the cut, and `frame/questions.md` Q1 its place in the release.
- **The `process` and built-app files of work item (5) beyond item 5's class are #1043's**, with the question of a `process` file's cases that need only `logic`. They are each file of work item (5)'s `trail/phases/phase-1.md` *The `process` files the phase read and left*, at `0cf10894`, and each built-app file whose table in that record says its cases were read by title and by what each body and its group's hooks start. `trail/phases/phase-7.md` names each under *The files left* (H3). `frame/plan.md` *Alternatives considered* gives the cut at phase 7.
- **A creation with no pane offered to a person.** The form keeps sending a kind. *What the daemon could do beyond the issue* names it.
- **A guard against a `Daemon` in `process` or `logic`.** `frame/plan.md` *Alternatives considered* gives the row.
- **The waits and limits of the files beyond item 4's three.** Work item (3)'s phase 2 read the daemon files' waits and work item (2) the chain's. #1026 takes the case limits and the wait bounds.
- **The dead and duplicated cases beyond those a body read meets, and the measured whole runs**, which are #1011's work item (6) with #1030. H3 names each duplicate a read meets.
- **The seconds of the `pr-check` files' git histories**, which no sort reaches (work item (3)'s design at `7f6069f2`, *What the daemon could do beyond the issue*).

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
| A12. Two runs at once, and an interrupted run | Given two runs of the suite at once, then each `daemon` file takes its slot as a `pty` file does. Given a run ended by `SIGINT`, `SIGTERM` or `SIGHUP`, then no daemon of a case outlives its file's process, as today. | `suite-turn.test.ts` for the slots; the daemon's end is today's behaviour and gains no case |
| A13. What a world built once for a run would save is measured | Given each world that two or more test files of a whole run build, then phase 5's record gives the build's time alone under the guard of `daemon` and the count of files that build it. Given each group of phases 3 and 4, then the record gives the run of its files together, with and without a world store, its wall time and its CPU seconds. | `trail/phases/phase-5.md`, read by the orchestrator, who decided on the store from it (G13, G14) |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The layer `daemon`.** Its line is `// layer: daemon`, a test file's first line. It is the third of five layers, in the order `logic`, `process`, `daemon`, `pty`, `app`, in `apps/desktop/scripts/layers.mjs`. A case of it may do what a case of `process` may, and start a `Daemon` and connect clients to it. It may start no pane and no pty: in its project node-pty resolves to `apps/desktop/test/pty-guard.ts`, as in `logic` and `process`, and the built-app check holds as in every layer but `app`. In each of those three layers the guard fails the case whose code started a pane or a pty, where the daemon caught the guard's throw too, and its sentence names the running file's layer and `// layer: pty`. `pty` still allows a `Daemon`. The budget of a `daemon` file is 60 s. Wherever the suite, the launcher, the listing, a slowed run and `check` treat a `pty` file by its layer, they treat a `daemon` file the same: the count of files at once, the slot a file takes, the slowing of its process under `OWLERY_TEST_SLOW=1`, `test:unit` and its shards, and its case limit. | the phases that read the cases, 3, 4, 6 and 7; each later author of a test file, and review; #1044, whose moved cases leave that layer for calls; #1043, whose sorted cases take the lightest layer; #1026's frame, which reads each project's limits; `apps/desktop/scripts/test-times.mjs` and `check`'s step summary; a role session's phase, which leaves a `daemon` file to the broad gate |
| H2 | **A creation with no kind of pane.** A client's `createWorkItem` may leave out `kind`. The daemon then makes the work item as it makes one with a kind, starts no session pane, and starts the setup pane only where the creation's setup runs a command it carries. It answers `workItemCreated` with `session: null`. A creation that carries `kind` is unchanged, and so is a hand-over, which reads no kind. `apps/desktop/src/shared/protocol.ts` types `kind` as optional on `createWorkItem` and `session` as `SessionInfo` or `null` on `workItemCreated`. | phases 3, 4 and 6, whose cases create work items that way; the window, `apps/desktop/src/renderer/renderer.ts`, which takes a pane only from a `session` that is not null; any later client of the protocol |
| H3 | **The sorting record of each file a phase reads**, in the phase record of the phase that read it, `trail/phases/phase-N.md` under `## What this phase found`, in the form of H3 of #1011's work item (1) at `b715cdac`: one table headed by the file's path in backticks, with the columns `Case`, `Sort`, `Stands in`, `Function or tangle` and `Grounds` in that order. `Case` holds the title's opening words, enough to name one case. `Sort` is `function now`, `after a split` or `running system`, as #1011's design G8 at `b715cdac` defines them. `Stands in` is the layer the case stands in when the phase closes, one of `logic`, `process`, `daemon`, `pty` and `app`, or `removed`. `Function or tangle` is `path#unit`, the subject's method for a row `after a split`, or `-`. `Grounds` is one sentence: for a moved case, the file and the call that hold it; for a removed case, the case that holds its fact; for a case of `pty`, what of its pane it reads; for a case of `daemon` that started a pane before, how it leaves its pane. Every case of every file the phase read has a row, and the record names each file it parted with the files it parted into. Phase 7's record also names, under *The files left*, each file of work item (5)'s two other lists that it did not sort, and under *A case that needs only `logic` in a `process` file*, those cases by file, with the guard's run that found them. The records stand on this work item's branch, and on the release branch's history once it merges, until the settle removes them. | #1044's frame and build, which take the rows `after a split` by their unit; #1043's frame, which takes phase 7's *The files left* and its section on the cases that need only `logic`, and sorts no file an H3 table here already sorted; #1011's work item (6), which takes the rows `removed` and the duplicates; the proofer; the inspector; the orchestrator |
| H4 | **The time table of a phase**, in the same phase record: one table with the columns `File`, `Before, s`, `After, s` and `Ratio`, one row for each file the phase changed or added, a file it added reading `-` as `Before` and as `Ratio`. The files between which the phase moved cases, each file a case left and each file a case joined, form a group: a file that parts into several is a group with its parts, and a file that takes cases from several is a group with each file it took them from. Below the file rows, one row for each group, its `File` cell reading `Group:` and the group's paths, gives the sum of the group's times before and after and its ratio, and is the row A11 reads for those files. A last row gives the sums of the file rows. Each time is the file's run alone through `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`. Above the table stand the two commits the runs were made at and the 1-minute load of `sysctl -n vm.loadavg` before each run. Phase 5, the measurement of *Scope* item 9, gives its file table over the files of the groups of phases 3 and 4 and the files it added, and below that table one table of those groups: each group as phase 3's record names the files between which its cases moved, and as each `Group:` row of phase 4's two tables names one. It has the columns `Group`, `Before, s`, `After, s`, `CPU before, s` and `CPU after, s`. Each row is one run of the group's files together through `node scripts/test-in-electron.mjs test/<file> …` in `apps/desktop`, under `/usr/bin/time -p`, at the commit phase 5 started from and at the commit that built the store: the run's wall time as the launcher's report prints it, and the sum of `user` and `sys` that `time` prints. The 1-minute load before each run stands above it. | the orchestrator; the inspector; #1011's work item (6) with #1030, which measures the whole runs and what sets their wall time |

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
  section: Overall layout
  from: check: apps/desktop/test/keep-awake.test.ts apps/desktop/test/keep-awake-wants.test.ts apps/desktop/test/keep-awake-hold.test.ts apps/desktop/test/keep-awake-store.test.ts apps/desktop/test/daemon-machine-awake.test.ts
  to: check: apps/desktop/test/keep-awake.test.ts apps/desktop/test/keep-awake-wants.test.ts apps/desktop/test/keep-awake-hold.test.ts apps/desktop/test/keep-awake-store.test.ts apps/desktop/test/daemon-machine-awake.test.ts apps/desktop/test/daemon-machine-awake-panes.test.ts
- change
  file: docs/architecture.ko.md
  section: 전체 구성
  from: check: apps/desktop/test/keep-awake.test.ts apps/desktop/test/keep-awake-wants.test.ts apps/desktop/test/keep-awake-hold.test.ts apps/desktop/test/keep-awake-store.test.ts apps/desktop/test/daemon-machine-awake.test.ts
  to: check: apps/desktop/test/keep-awake.test.ts apps/desktop/test/keep-awake-wants.test.ts apps/desktop/test/keep-awake-hold.test.ts apps/desktop/test/keep-awake-store.test.ts apps/desktop/test/daemon-machine-awake.test.ts apps/desktop/test/daemon-machine-awake-panes.test.ts
- change
  file: docs/architecture.md
  section: Overall layout
  from: check: apps/desktop/test/line-state.test.ts apps/desktop/test/daemon-inbox.test.ts apps/desktop/test/last-look.test.ts
  to: check: apps/desktop/test/line-state.test.ts apps/desktop/test/daemon-inbox.test.ts apps/desktop/test/last-look.test.ts apps/desktop/test/daemon-inbox-reads.test.ts
- change
  file: docs/architecture.ko.md
  section: 전체 구성
  from: check: apps/desktop/test/line-state.test.ts apps/desktop/test/daemon-inbox.test.ts apps/desktop/test/last-look.test.ts
  to: check: apps/desktop/test/line-state.test.ts apps/desktop/test/daemon-inbox.test.ts apps/desktop/test/last-look.test.ts apps/desktop/test/daemon-inbox-reads.test.ts
- change
  file: docs/architecture.md
  section: What a session survives
  from: check: apps/desktop/test/daemon-client.test.ts apps/desktop/test/daemon-restart.test.ts apps/desktop/test/daemon.test.ts apps/desktop/test/discovery.test.ts apps/desktop/test/stop-record.test.ts apps/desktop/test/view-connection.test.ts apps/desktop/test/view-removal.test.ts
  to: check: apps/desktop/test/daemon-client.test.ts apps/desktop/test/daemon-restart.test.ts apps/desktop/test/daemon.test.ts apps/desktop/test/discovery.test.ts apps/desktop/test/stop-record.test.ts apps/desktop/test/view-connection.test.ts apps/desktop/test/view-removal.test.ts apps/desktop/test/daemon-panes-alive.test.ts
- change
  file: docs/architecture.ko.md
  section: 세션이 견디는 것
  from: check: apps/desktop/test/daemon-client.test.ts apps/desktop/test/daemon-restart.test.ts apps/desktop/test/daemon.test.ts apps/desktop/test/discovery.test.ts apps/desktop/test/stop-record.test.ts apps/desktop/test/view-connection.test.ts apps/desktop/test/view-removal.test.ts
  to: check: apps/desktop/test/daemon-client.test.ts apps/desktop/test/daemon-restart.test.ts apps/desktop/test/daemon.test.ts apps/desktop/test/discovery.test.ts apps/desktop/test/stop-record.test.ts apps/desktop/test/view-connection.test.ts apps/desktop/test/view-removal.test.ts apps/desktop/test/daemon-panes-alive.test.ts
- change
  file: docs/architecture.md
  section: What a session survives
  from: check: apps/desktop/test/daemon-conversations.test.ts apps/desktop/test/claude-conversations.test.ts apps/desktop/test/view-conversations.test.ts
  to: check: apps/desktop/test/daemon-conversations.test.ts apps/desktop/test/claude-conversations.test.ts apps/desktop/test/view-conversations.test.ts apps/desktop/test/daemon-conversations-no-pane.test.ts
- change
  file: docs/architecture.ko.md
  section: 세션이 견디는 것
  from: check: apps/desktop/test/daemon-conversations.test.ts apps/desktop/test/claude-conversations.test.ts apps/desktop/test/view-conversations.test.ts
  to: check: apps/desktop/test/daemon-conversations.test.ts apps/desktop/test/claude-conversations.test.ts apps/desktop/test/view-conversations.test.ts apps/desktop/test/daemon-conversations-no-pane.test.ts
- change
  file: docs/architecture.md
  section: Agent adapters
  from: check: apps/desktop/test/daemon-role-sessions.test.ts apps/desktop/test/daemon-role-sessions-end.test.ts apps/desktop/test/daemon-work-items-archive.test.ts apps/desktop/test/daemon-repositories.test.ts apps/desktop/test/claude-adapter.test.ts
  to: check: apps/desktop/test/daemon-role-sessions.test.ts apps/desktop/test/daemon-role-sessions-end.test.ts apps/desktop/test/daemon-work-items-archive.test.ts apps/desktop/test/daemon-repositories.test.ts apps/desktop/test/claude-adapter.test.ts apps/desktop/test/daemon-work-items-archive-panes.test.ts
- change
  file: docs/architecture.ko.md
  section: 에이전트 어댑터
  from: check: apps/desktop/test/daemon-role-sessions.test.ts apps/desktop/test/daemon-role-sessions-end.test.ts apps/desktop/test/daemon-work-items-archive.test.ts apps/desktop/test/daemon-repositories.test.ts apps/desktop/test/claude-adapter.test.ts
  to: check: apps/desktop/test/daemon-role-sessions.test.ts apps/desktop/test/daemon-role-sessions-end.test.ts apps/desktop/test/daemon-work-items-archive.test.ts apps/desktop/test/daemon-repositories.test.ts apps/desktop/test/claude-adapter.test.ts apps/desktop/test/daemon-work-items-archive-panes.test.ts
- change
  file: docs/architecture.md
  section: Authentication of the Claude adapter
  from: check: apps/desktop/test/accounts.test.ts apps/desktop/test/daemon-accounts.test.ts apps/desktop/test/daemon-made-accounts.test.ts apps/desktop/test/claude-accounts.test.ts apps/desktop/test/daemon-role-sessions.test.ts apps/desktop/test/daemon-panes-claude.test.ts apps/desktop/test/claude-adapter.test.ts apps/desktop/test/claude-launch.test.ts apps/desktop/test/fake-adapter.test.ts apps/desktop/test/hooks.test.ts
  to: check: apps/desktop/test/accounts.test.ts apps/desktop/test/daemon-accounts.test.ts apps/desktop/test/daemon-made-accounts.test.ts apps/desktop/test/claude-accounts.test.ts apps/desktop/test/daemon-role-sessions.test.ts apps/desktop/test/daemon-panes-claude.test.ts apps/desktop/test/claude-adapter.test.ts apps/desktop/test/claude-launch.test.ts apps/desktop/test/fake-adapter.test.ts apps/desktop/test/hooks.test.ts apps/desktop/test/daemon-accounts-panes.test.ts
- change
  file: docs/architecture.ko.md
  section: Claude 어댑터의 인증
  from: check: apps/desktop/test/accounts.test.ts apps/desktop/test/daemon-accounts.test.ts apps/desktop/test/daemon-made-accounts.test.ts apps/desktop/test/claude-accounts.test.ts apps/desktop/test/daemon-role-sessions.test.ts apps/desktop/test/daemon-panes-claude.test.ts apps/desktop/test/claude-adapter.test.ts apps/desktop/test/claude-launch.test.ts apps/desktop/test/fake-adapter.test.ts apps/desktop/test/hooks.test.ts
  to: check: apps/desktop/test/accounts.test.ts apps/desktop/test/daemon-accounts.test.ts apps/desktop/test/daemon-made-accounts.test.ts apps/desktop/test/claude-accounts.test.ts apps/desktop/test/daemon-role-sessions.test.ts apps/desktop/test/daemon-panes-claude.test.ts apps/desktop/test/claude-adapter.test.ts apps/desktop/test/claude-launch.test.ts apps/desktop/test/fake-adapter.test.ts apps/desktop/test/hooks.test.ts apps/desktop/test/daemon-accounts-panes.test.ts
- change
  file: docs/architecture.md
  section: Authentication of the Claude adapter
  from: check: apps/desktop/test/accounts.test.ts apps/desktop/test/claude-accounts.test.ts apps/desktop/test/daemon-made-accounts.test.ts apps/desktop/test/daemon-accounts.test.ts
  to: check: apps/desktop/test/accounts.test.ts apps/desktop/test/claude-accounts.test.ts apps/desktop/test/daemon-made-accounts.test.ts apps/desktop/test/daemon-accounts.test.ts apps/desktop/test/daemon-accounts-panes.test.ts
- change
  file: docs/architecture.ko.md
  section: Claude 어댑터의 인증
  from: check: apps/desktop/test/accounts.test.ts apps/desktop/test/claude-accounts.test.ts apps/desktop/test/daemon-made-accounts.test.ts apps/desktop/test/daemon-accounts.test.ts
  to: check: apps/desktop/test/accounts.test.ts apps/desktop/test/claude-accounts.test.ts apps/desktop/test/daemon-made-accounts.test.ts apps/desktop/test/daemon-accounts.test.ts apps/desktop/test/daemon-accounts-panes.test.ts
- change
  file: docs/architecture.md
  section: Reading usage limits
  from: check: apps/desktop/test/accounts.test.ts apps/desktop/test/daemon-accounts.test.ts apps/desktop/test/claude-adapter.test.ts apps/desktop/test/claude-launch.test.ts apps/desktop/test/claude-streams.test.ts
  to: check: apps/desktop/test/accounts.test.ts apps/desktop/test/daemon-accounts.test.ts apps/desktop/test/claude-adapter.test.ts apps/desktop/test/claude-launch.test.ts apps/desktop/test/claude-streams.test.ts apps/desktop/test/daemon-accounts-panes.test.ts
- change
  file: docs/architecture.ko.md
  section: 사용량 읽기
  from: check: apps/desktop/test/accounts.test.ts apps/desktop/test/daemon-accounts.test.ts apps/desktop/test/claude-adapter.test.ts apps/desktop/test/claude-launch.test.ts apps/desktop/test/claude-streams.test.ts
  to: check: apps/desktop/test/accounts.test.ts apps/desktop/test/daemon-accounts.test.ts apps/desktop/test/claude-adapter.test.ts apps/desktop/test/claude-launch.test.ts apps/desktop/test/claude-streams.test.ts apps/desktop/test/daemon-accounts-panes.test.ts
- change
  file: docs/architecture.md
  section: What each session loads
  from: check: apps/desktop/test/hooks.test.ts apps/desktop/test/issue-record.test.ts apps/desktop/test/daemon-creation-issues.test.ts
  to: check: apps/desktop/test/hooks.test.ts apps/desktop/test/issue-record.test.ts apps/desktop/test/daemon-creation-issues.test.ts apps/desktop/test/daemon-creation-panes.test.ts
- change
  file: docs/architecture.ko.md
  section: 세션마다 싣는 것
  from: check: apps/desktop/test/hooks.test.ts apps/desktop/test/issue-record.test.ts apps/desktop/test/daemon-creation-issues.test.ts
  to: check: apps/desktop/test/hooks.test.ts apps/desktop/test/issue-record.test.ts apps/desktop/test/daemon-creation-issues.test.ts apps/desktop/test/daemon-creation-panes.test.ts
- change
  file: docs/architecture.md
  section: State lives in three places
  from: check: apps/desktop/test/repositories.test.ts apps/desktop/test/repositories-file.test.ts apps/desktop/test/daemon-repositories.test.ts
  to: check: apps/desktop/test/repositories.test.ts apps/desktop/test/repositories-file.test.ts apps/desktop/test/daemon-repositories.test.ts apps/desktop/test/daemon-repositories-panes.test.ts
- change
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  from: check: apps/desktop/test/repositories.test.ts apps/desktop/test/repositories-file.test.ts apps/desktop/test/daemon-repositories.test.ts
  to: check: apps/desktop/test/repositories.test.ts apps/desktop/test/repositories-file.test.ts apps/desktop/test/daemon-repositories.test.ts apps/desktop/test/daemon-repositories-panes.test.ts
- change
  file: docs/architecture.md
  section: State lives in three places
  from: check: apps/desktop/test/worktree-setup.test.ts apps/desktop/test/daemon-panes-setup.test.ts apps/desktop/test/hooks.test.ts
  to: check: apps/desktop/test/worktree-setup.test.ts apps/desktop/test/daemon-panes-setup.test.ts apps/desktop/test/hooks.test.ts apps/desktop/test/daemon-panes-setup-no-pane.test.ts
- change
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  from: check: apps/desktop/test/worktree-setup.test.ts apps/desktop/test/daemon-panes-setup.test.ts apps/desktop/test/hooks.test.ts
  to: check: apps/desktop/test/worktree-setup.test.ts apps/desktop/test/daemon-panes-setup.test.ts apps/desktop/test/hooks.test.ts apps/desktop/test/daemon-panes-setup-no-pane.test.ts
- change
  file: docs/architecture.md
  section: State lives in three places
  from: check: apps/desktop/test/worktree-ports.test.ts apps/desktop/test/hooks.test.ts apps/desktop/test/gate-environment.test.ts apps/desktop/test/repositories.test.ts apps/desktop/test/daemon-archive.test.ts
  to: check: apps/desktop/test/worktree-ports.test.ts apps/desktop/test/hooks.test.ts apps/desktop/test/gate-environment.test.ts apps/desktop/test/repositories.test.ts apps/desktop/test/daemon-archive.test.ts apps/desktop/test/daemon-archive-panes.test.ts
- change
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  from: check: apps/desktop/test/worktree-ports.test.ts apps/desktop/test/hooks.test.ts apps/desktop/test/gate-environment.test.ts apps/desktop/test/repositories.test.ts apps/desktop/test/daemon-archive.test.ts
  to: check: apps/desktop/test/worktree-ports.test.ts apps/desktop/test/hooks.test.ts apps/desktop/test/gate-environment.test.ts apps/desktop/test/repositories.test.ts apps/desktop/test/daemon-archive.test.ts apps/desktop/test/daemon-archive-panes.test.ts
- change
  file: docs/architecture.md
  section: State lives in three places
  from: check: apps/desktop/test/worktree-archive.test.ts apps/desktop/test/daemon-archive.test.ts
  to: check: apps/desktop/test/worktree-archive.test.ts apps/desktop/test/daemon-archive.test.ts apps/desktop/test/daemon-archive-panes.test.ts
- change
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  from: check: apps/desktop/test/worktree-archive.test.ts apps/desktop/test/daemon-archive.test.ts
  to: check: apps/desktop/test/worktree-archive.test.ts apps/desktop/test/daemon-archive.test.ts apps/desktop/test/daemon-archive-panes.test.ts
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: check: apps/desktop/test/inspection-state.test.ts apps/desktop/test/daemon-reads-records.test.ts apps/desktop/test/daemon-restart.test.ts apps/desktop/test/pr-check-gate.test.ts
  to: check: apps/desktop/test/inspection-state.test.ts apps/desktop/test/daemon-reads-records.test.ts apps/desktop/test/pr-check-gate.test.ts apps/desktop/test/daemon-reads-records-pane.test.ts
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: check: apps/desktop/test/inspection-state.test.ts apps/desktop/test/daemon-reads-records.test.ts apps/desktop/test/daemon-restart.test.ts apps/desktop/test/pr-check-gate.test.ts
  to: check: apps/desktop/test/inspection-state.test.ts apps/desktop/test/daemon-reads-records.test.ts apps/desktop/test/pr-check-gate.test.ts apps/desktop/test/daemon-reads-records-pane.test.ts
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: check: apps/desktop/test/worktree-stands.test.ts apps/desktop/test/daemon-word.test.ts apps/desktop/test/word-tries.test.ts apps/desktop/test/decision-record-text.test.ts apps/desktop/test/records-place.test.ts
  to: check: apps/desktop/test/worktree-stands.test.ts apps/desktop/test/daemon-word.test.ts apps/desktop/test/word-tries.test.ts apps/desktop/test/decision-record-text.test.ts apps/desktop/test/records-place.test.ts apps/desktop/test/daemon-word-panes.test.ts
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: check: apps/desktop/test/worktree-stands.test.ts apps/desktop/test/daemon-word.test.ts apps/desktop/test/word-tries.test.ts apps/desktop/test/decision-record-text.test.ts apps/desktop/test/records-place.test.ts
  to: check: apps/desktop/test/worktree-stands.test.ts apps/desktop/test/daemon-word.test.ts apps/desktop/test/word-tries.test.ts apps/desktop/test/decision-record-text.test.ts apps/desktop/test/records-place.test.ts apps/desktop/test/daemon-word-panes.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: check: apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/daemon-record-reads.test.ts apps/desktop/test/chain-handover.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-judgments-route.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/view-decisions.test.ts
  to: check: apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/daemon-record-reads.test.ts apps/desktop/test/chain-handover.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-judgments-route.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/view-decisions.test.ts apps/desktop/test/daemon-record-reads-pane.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: check: apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/daemon-record-reads.test.ts apps/desktop/test/chain-handover.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-judgments-route.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/view-decisions.test.ts
  to: check: apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/daemon-record-reads.test.ts apps/desktop/test/chain-handover.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-judgments-route.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/view-decisions.test.ts apps/desktop/test/daemon-record-reads-pane.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: check: apps/desktop/test/daemon-route-commit.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-route-change.test.ts
  to: check: apps/desktop/test/daemon-route-commit.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-route-change.test.ts apps/desktop/test/chain-pane.test.ts apps/desktop/test/daemon-route-commit-panes.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: check: apps/desktop/test/daemon-route-commit.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-route-change.test.ts
  to: check: apps/desktop/test/daemon-route-commit.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-route-change.test.ts apps/desktop/test/chain-pane.test.ts apps/desktop/test/daemon-route-commit-panes.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: check: apps/desktop/test/daemon-open-pull-request.test.ts apps/desktop/test/pull-request-send.test.ts
  to: check: apps/desktop/test/daemon-open-pull-request.test.ts apps/desktop/test/pull-request-send.test.ts apps/desktop/test/daemon-open-pull-request-pane.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: check: apps/desktop/test/daemon-open-pull-request.test.ts apps/desktop/test/pull-request-send.test.ts
  to: check: apps/desktop/test/daemon-open-pull-request.test.ts apps/desktop/test/pull-request-send.test.ts apps/desktop/test/daemon-open-pull-request-pane.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: check: apps/desktop/test/daemon-merge-pull-request.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/repositories.test.ts
  to: check: apps/desktop/test/daemon-merge-pull-request.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/repositories.test.ts apps/desktop/test/daemon-merge-pull-request-pane.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: check: apps/desktop/test/daemon-merge-pull-request.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/repositories.test.ts
  to: check: apps/desktop/test/daemon-merge-pull-request.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/repositories.test.ts apps/desktop/test/daemon-merge-pull-request-pane.test.ts
- change
  file: docs/architecture.md
  section: Memory design
  from: check: apps/desktop/test/daemon-machine-queue.test.ts apps/desktop/test/chain-start.test.ts apps/desktop/test/view-machine.test.ts apps/desktop/test/view-line.test.ts apps/desktop/test/view-facts.test.ts apps/desktop/test/view-connection.test.ts
  to: check: apps/desktop/test/daemon-machine-queue.test.ts apps/desktop/test/chain-start.test.ts apps/desktop/test/view-machine.test.ts apps/desktop/test/view-line.test.ts apps/desktop/test/view-facts.test.ts apps/desktop/test/view-connection.test.ts apps/desktop/test/chain-pane.test.ts apps/desktop/test/daemon-machine.test.ts
- change
  file: docs/architecture.ko.md
  section: 메모리 설계
  from: check: apps/desktop/test/daemon-machine-queue.test.ts apps/desktop/test/chain-start.test.ts apps/desktop/test/view-machine.test.ts apps/desktop/test/view-line.test.ts apps/desktop/test/view-facts.test.ts apps/desktop/test/view-connection.test.ts
  to: check: apps/desktop/test/daemon-machine-queue.test.ts apps/desktop/test/chain-start.test.ts apps/desktop/test/view-machine.test.ts apps/desktop/test/view-line.test.ts apps/desktop/test/view-facts.test.ts apps/desktop/test/view-connection.test.ts apps/desktop/test/chain-pane.test.ts apps/desktop/test/daemon-machine.test.ts
- change
  file: docs/architecture.md
  section: Screen framework: Electron
  from: check: apps/desktop/test/daemon.test.ts apps/desktop/test/daemon-inbox.test.ts apps/desktop/test/daemon-word.test.ts apps/desktop/test/daemon-pull-request.test.ts apps/desktop/test/refresh.test.ts apps/desktop/test/notification-click.test.ts apps/desktop/test/view-connection.test.ts apps/desktop/test/daemon-restart.test.ts
  to: check: apps/desktop/test/daemon.test.ts apps/desktop/test/daemon-inbox.test.ts apps/desktop/test/daemon-word.test.ts apps/desktop/test/daemon-pull-request.test.ts apps/desktop/test/refresh.test.ts apps/desktop/test/notification-click.test.ts apps/desktop/test/view-connection.test.ts apps/desktop/test/daemon-restart.test.ts apps/desktop/test/daemon-inbox-reads.test.ts
- change
  file: docs/architecture.ko.md
  section: 화면 프레임워크: Electron
  from: check: apps/desktop/test/daemon.test.ts apps/desktop/test/daemon-inbox.test.ts apps/desktop/test/daemon-word.test.ts apps/desktop/test/daemon-pull-request.test.ts apps/desktop/test/refresh.test.ts apps/desktop/test/notification-click.test.ts apps/desktop/test/view-connection.test.ts apps/desktop/test/daemon-restart.test.ts
  to: check: apps/desktop/test/daemon.test.ts apps/desktop/test/daemon-inbox.test.ts apps/desktop/test/daemon-word.test.ts apps/desktop/test/daemon-pull-request.test.ts apps/desktop/test/refresh.test.ts apps/desktop/test/notification-click.test.ts apps/desktop/test/view-connection.test.ts apps/desktop/test/daemon-restart.test.ts apps/desktop/test/daemon-inbox-reads.test.ts
- change
  file: docs/iadd.md
  section: A work item's route
  from: check: apps/desktop/test/routing-declaration.test.ts apps/desktop/test/daemon-route-commit.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-route-change.test.ts apps/desktop/test/chain-pull-request.test.ts
  to: check: apps/desktop/test/routing-declaration.test.ts apps/desktop/test/daemon-route-commit.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-route-change.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/chain-pane.test.ts apps/desktop/test/daemon-route-commit-panes.test.ts
- change
  file: docs/iadd.ko.md
  section: 작업의 경로
  from: check: apps/desktop/test/routing-declaration.test.ts apps/desktop/test/daemon-route-commit.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-route-change.test.ts apps/desktop/test/chain-pull-request.test.ts
  to: check: apps/desktop/test/routing-declaration.test.ts apps/desktop/test/daemon-route-commit.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-route-change.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/chain-pane.test.ts apps/desktop/test/daemon-route-commit-panes.test.ts
- change
  file: docs/product.md
  section: What we promise
  from: check: apps/desktop/test/daemon-record-reads.test.ts apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/view-decisions.test.ts
  to: check: apps/desktop/test/daemon-record-reads.test.ts apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/view-decisions.test.ts apps/desktop/test/daemon-record-reads-pane.test.ts
- change
  file: docs/product.ko.md
  section: 무엇을 약속하는가
  from: check: apps/desktop/test/daemon-record-reads.test.ts apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/view-decisions.test.ts
  to: check: apps/desktop/test/daemon-record-reads.test.ts apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/view-decisions.test.ts apps/desktop/test/daemon-record-reads-pane.test.ts
- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: check: apps/desktop/test/view-decisions.test.ts apps/desktop/test/view-questions.test.ts apps/desktop/test/view-summary.test.ts apps/desktop/test/daemon-record-reads.test.ts apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/daemon-word.test.ts
  to: check: apps/desktop/test/view-decisions.test.ts apps/desktop/test/view-questions.test.ts apps/desktop/test/view-summary.test.ts apps/desktop/test/daemon-record-reads.test.ts apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/daemon-word.test.ts apps/desktop/test/daemon-record-reads-pane.test.ts apps/desktop/test/daemon-word-panes.test.ts
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: check: apps/desktop/test/view-decisions.test.ts apps/desktop/test/view-questions.test.ts apps/desktop/test/view-summary.test.ts apps/desktop/test/daemon-record-reads.test.ts apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/daemon-word.test.ts
  to: check: apps/desktop/test/view-decisions.test.ts apps/desktop/test/view-questions.test.ts apps/desktop/test/view-summary.test.ts apps/desktop/test/daemon-record-reads.test.ts apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/daemon-word.test.ts apps/desktop/test/daemon-record-reads-pane.test.ts apps/desktop/test/daemon-word-panes.test.ts
- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: check: apps/desktop/test/daemon-panes-setup.test.ts apps/desktop/test/view-line.test.ts apps/desktop/test/view-facts.test.ts apps/desktop/test/view-form.test.ts
  to: check: apps/desktop/test/daemon-panes-setup.test.ts apps/desktop/test/view-line.test.ts apps/desktop/test/view-facts.test.ts apps/desktop/test/view-form.test.ts apps/desktop/test/daemon-panes-setup-no-pane.test.ts
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: check: apps/desktop/test/daemon-panes-setup.test.ts apps/desktop/test/view-line.test.ts apps/desktop/test/view-facts.test.ts apps/desktop/test/view-form.test.ts
  to: check: apps/desktop/test/daemon-panes-setup.test.ts apps/desktop/test/view-line.test.ts apps/desktop/test/view-facts.test.ts apps/desktop/test/view-form.test.ts apps/desktop/test/daemon-panes-setup-no-pane.test.ts
- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: check: apps/desktop/test/branch-since-base.test.ts apps/desktop/test/daemon-reads-branches.test.ts apps/desktop/test/view-facts.test.ts
  to: check: apps/desktop/test/branch-since-base.test.ts apps/desktop/test/daemon-reads-branches.test.ts apps/desktop/test/view-facts.test.ts apps/desktop/test/daemon-reads-branches-pane.test.ts
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: check: apps/desktop/test/branch-since-base.test.ts apps/desktop/test/daemon-reads-branches.test.ts apps/desktop/test/view-facts.test.ts
  to: check: apps/desktop/test/branch-since-base.test.ts apps/desktop/test/daemon-reads-branches.test.ts apps/desktop/test/view-facts.test.ts apps/desktop/test/daemon-reads-branches-pane.test.ts
- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: check: apps/desktop/test/view-summary.test.ts apps/desktop/test/last-look.test.ts apps/desktop/test/daemon-inbox.test.ts
  to: check: apps/desktop/test/view-summary.test.ts apps/desktop/test/last-look.test.ts apps/desktop/test/daemon-inbox.test.ts apps/desktop/test/daemon-inbox-reads.test.ts
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: check: apps/desktop/test/view-summary.test.ts apps/desktop/test/last-look.test.ts apps/desktop/test/daemon-inbox.test.ts
  to: check: apps/desktop/test/view-summary.test.ts apps/desktop/test/last-look.test.ts apps/desktop/test/daemon-inbox.test.ts apps/desktop/test/daemon-inbox-reads.test.ts
- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: check: apps/desktop/test/worktrees.test.ts apps/desktop/test/daemon-creation.test.ts apps/desktop/test/daemon-work-items.test.ts apps/desktop/test/daemon-reads-branches.test.ts
  to: check: apps/desktop/test/worktrees.test.ts apps/desktop/test/daemon-creation.test.ts apps/desktop/test/daemon-work-items.test.ts apps/desktop/test/daemon-reads-branches.test.ts apps/desktop/test/daemon-creation-panes.test.ts apps/desktop/test/daemon-reads-branches-pane.test.ts
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: check: apps/desktop/test/worktrees.test.ts apps/desktop/test/daemon-creation.test.ts apps/desktop/test/daemon-work-items.test.ts apps/desktop/test/daemon-reads-branches.test.ts
  to: check: apps/desktop/test/worktrees.test.ts apps/desktop/test/daemon-creation.test.ts apps/desktop/test/daemon-work-items.test.ts apps/desktop/test/daemon-reads-branches.test.ts apps/desktop/test/daemon-creation-panes.test.ts apps/desktop/test/daemon-reads-branches-pane.test.ts
- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: check: apps/desktop/test/view-route.test.ts apps/desktop/test/protocol.test.ts apps/desktop/test/view-menus.test.ts apps/desktop/test/view-decisions.test.ts apps/desktop/test/work-item-form.test.ts apps/desktop/test/daemon-route-work-item.test.ts apps/desktop/test/hooks.test.ts apps/desktop/test/pane-chain.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/chain-pull-request.test.ts
  to: check: apps/desktop/test/view-route.test.ts apps/desktop/test/protocol.test.ts apps/desktop/test/view-menus.test.ts apps/desktop/test/view-decisions.test.ts apps/desktop/test/work-item-form.test.ts apps/desktop/test/daemon-route-work-item.test.ts apps/desktop/test/hooks.test.ts apps/desktop/test/pane-chain.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/daemon-route-work-item-panes.test.ts
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: check: apps/desktop/test/view-route.test.ts apps/desktop/test/protocol.test.ts apps/desktop/test/view-menus.test.ts apps/desktop/test/view-decisions.test.ts apps/desktop/test/work-item-form.test.ts apps/desktop/test/daemon-route-work-item.test.ts apps/desktop/test/hooks.test.ts apps/desktop/test/pane-chain.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/chain-pull-request.test.ts
  to: check: apps/desktop/test/view-route.test.ts apps/desktop/test/protocol.test.ts apps/desktop/test/view-menus.test.ts apps/desktop/test/view-decisions.test.ts apps/desktop/test/work-item-form.test.ts apps/desktop/test/daemon-route-work-item.test.ts apps/desktop/test/hooks.test.ts apps/desktop/test/pane-chain.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/daemon-route-work-item-panes.test.ts
- change
  file: docs/product.md
  section: File explorer and editor
  from: check: apps/desktop/test/daemon-hand-git.test.ts apps/desktop/test/index-acts.test.ts apps/desktop/test/hand-git-view.test.ts
  to: check: apps/desktop/test/daemon-hand-git.test.ts apps/desktop/test/index-acts.test.ts apps/desktop/test/hand-git-view.test.ts apps/desktop/test/daemon-hand-git-pane.test.ts
- change
  file: docs/product.ko.md
  section: 파일 탐색기와 편집기
  from: check: apps/desktop/test/daemon-hand-git.test.ts apps/desktop/test/index-acts.test.ts apps/desktop/test/hand-git-view.test.ts
  to: check: apps/desktop/test/daemon-hand-git.test.ts apps/desktop/test/index-acts.test.ts apps/desktop/test/hand-git-view.test.ts apps/desktop/test/daemon-hand-git-pane.test.ts
- change
  file: docs/product.md
  section: File explorer and editor
  from: check: apps/desktop/test/daemon-line-comments.test.ts apps/desktop/test/comment-stages.test.ts apps/desktop/test/line-comments-view.test.ts
  to: check: apps/desktop/test/daemon-line-comments.test.ts apps/desktop/test/comment-stages.test.ts apps/desktop/test/line-comments-view.test.ts apps/desktop/test/line-comment-spans.test.ts
- change
  file: docs/product.ko.md
  section: 파일 탐색기와 편집기
  from: check: apps/desktop/test/daemon-line-comments.test.ts apps/desktop/test/comment-stages.test.ts apps/desktop/test/line-comments-view.test.ts
  to: check: apps/desktop/test/daemon-line-comments.test.ts apps/desktop/test/comment-stages.test.ts apps/desktop/test/line-comments-view.test.ts apps/desktop/test/line-comment-spans.test.ts
- change
  file: docs/product.md
  section: What we deliberately don't do
  from: check: apps/desktop/test/daemon-work-items-archive.test.ts apps/desktop/test/daemon-repositories.test.ts apps/desktop/test/worktree-loss.test.ts apps/desktop/test/worktree-archive.test.ts apps/desktop/test/daemon-archive.test.ts
  to: check: apps/desktop/test/daemon-work-items-archive.test.ts apps/desktop/test/daemon-repositories.test.ts apps/desktop/test/worktree-loss.test.ts apps/desktop/test/worktree-archive.test.ts apps/desktop/test/daemon-archive.test.ts apps/desktop/test/daemon-archive-panes.test.ts apps/desktop/test/daemon-work-items-archive-panes.test.ts apps/desktop/test/daemon-repositories-panes.test.ts
- change
  file: docs/product.ko.md
  section: 일부러 하지 않는 것
  from: check: apps/desktop/test/daemon-work-items-archive.test.ts apps/desktop/test/daemon-repositories.test.ts apps/desktop/test/worktree-loss.test.ts apps/desktop/test/worktree-archive.test.ts apps/desktop/test/daemon-archive.test.ts
  to: check: apps/desktop/test/daemon-work-items-archive.test.ts apps/desktop/test/daemon-repositories.test.ts apps/desktop/test/worktree-loss.test.ts apps/desktop/test/worktree-archive.test.ts apps/desktop/test/daemon-archive.test.ts apps/desktop/test/daemon-archive-panes.test.ts apps/desktop/test/daemon-work-items-archive-panes.test.ts apps/desktop/test/daemon-repositories-panes.test.ts
- change
  file: docs/testing.md
  section: Waits
  from: check: apps/desktop/test/daemon-machine-queue.test.ts apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/daemon-word.test.ts
  to: check: apps/desktop/test/daemon-machine-queue.test.ts apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/daemon-word.test.ts apps/desktop/test/daemon-machine.test.ts
- change
  file: docs/testing.ko.md
  section: 기다림
  from: check: apps/desktop/test/daemon-machine-queue.test.ts apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/daemon-word.test.ts
  to: check: apps/desktop/test/daemon-machine-queue.test.ts apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/daemon-word.test.ts apps/desktop/test/daemon-machine.test.ts

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The case that prints `chains` as an empty list at `owed` for a fix pass, a duplicate (work item (5)'s G7 at `be21e527`) | `apps/desktop/test/chain-command-stages.test.ts#prints \`chains\` as an empty list at \`owed\` for a fix pass` | `apps/desktop/test/chain-finding-chains.test.ts`, a `logic` file, holds each of its four standings as a call of `chainsOf`, and the command's printing of `chains` stays in the case of the same file that prints each open finding at a chain's third finding. |

A case that a phase finds a light file already holds, or that its read finds dead or duplicated, goes with its row `removed` in H3, which names the case that holds its fact. The frame cannot name those before the reads.

Framed 2026-12-08 by framer, before the build.
