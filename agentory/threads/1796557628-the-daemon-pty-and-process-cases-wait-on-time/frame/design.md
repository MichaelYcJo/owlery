# Design: the daemon's, pty and process cases wait on time or read before the daemon answers, and the suite keeps dead, useless and duplicated cases (#977)

## Grounding

The tree as read at `1f66f5615`, with #970's branch read at `7c3869799` (`git show origin/test/970-built-app-cases-keep-failing-on-the-hosted-runner:<path>`).

| Policy clause | What it fixes for this work |
|---|---|
| `docs/testing.md` *Waits* | A case waits on a state it can read, and a fixed wait is right only for a fact about time, with the comment that opens "A wait that measures time on purpose". *Scope* items 2 to 5 apply it to every layer, and the first six operations of `## Rule changes` state the one helper, the one bound and the daemon's sign for every layer. |
| `docs/testing.md` *The layers* | `process` and `pty` files start git, a `Daemon` or a pty from the case's own process, so a stall of that process slows the daemon a case starts (G3). *Scope* item 1 slows those two layers, and no other. |
| `docs/testing.md` *The runs of a work item* | A phase runs the files that read what it changed, a run that can hold a `pty` file takes the launcher's turn, and the broad gate runs the whole suite once. *Scope* item 1 extends the gate's slowed run that #970 adds, and the last four operations of `## Rule changes` state it. |
| `docs/testing.md` *The budget* | The gate's targets are read from one whole run. `frame/questions.md` Q1 gives the slowed run of the two layers its row once the orchestrator's broad gate has measured it. |
| `docs/testing.md` *A case that only reads an input is a call* | A case whose fact is how the daemon reads an input calls the reader. *Scope* item 6 keeps the cases of the issues end to end, since each issue's fact is the order of the daemon's acts. |
| `docs/roadmap.md` *Releases and the tracker* | A case that fails under load gets an issue that finds its cause, and the load is not its cause until a run shows it. *Scope* item 6 closes an issue where a run shows its case red as the issue saw it and the change turns it green. |
| `docs/architecture.md` *Overall layout*, with `scripts/file-sizes.mjs` | A new subject goes in a module of its own, and a file under `apps/desktop/test` stands around 800 lines and passes no 1000. *Scope* items 1 and 2 name the new modules (G9). |
| `CLAUDE.md` *Work items across sessions and machines* | A heavy check runs where its input changed. The slowed run of the two layers selects the files a change's test paths reach, as #970's selects the built-app files (`plan.md` *Alternatives considered*). |

The policy root has no index: `docs/README.md` does not stand (executed: `ls docs/`). Each `file:` of `## Rule changes` names `docs/testing.md` or its edition `docs/testing.ko.md`, read directly.

**G1. #970 holds the built-app side and changes the files this work builds on.** On its branch, `apps/desktop/test/built-app.ts` holds `STATE_MS = 30_000`, the default of `BuiltApp#until`, `#reload` and the presses; `apps/desktop/test/answered-acts.ts` holds the signs of the daemon's answer to a person's stage, unstage and commit; `scripts/gate-slowed.mjs` runs the built-app files a change's paths under `apps/desktop/test/` reach, once, with `OWLERY_TEST_SLOW=1`, through `pnpm --filter @owlery/desktop run test:app <files>`; and `apps/desktop/test/chain-run.ts`'s client gains an `ms` argument on `message`, `chain`, `asked` and `startChain`, with a comment that the `process` and `pty` files keep `WAIT_MS`, 20 s, "under their case limit of 20 s" (read; executed: `git diff origin/release/v0.5.0...origin/test/970-built-app-cases-keep-failing-on-the-hosted-runner`). #970's draft pull request #976 into `release/v0.5.0` was open on 2026-12-06 (executed: `gh pr list --state open`).

**G2. The wait helpers and their bounds today.** `apps/desktop/test/chain-run.ts` exports `until` with `WAIT_MS`, 20 s, and its client's `until` takes the same. `apps/desktop/test/daemon-run.ts`'s client's `until` gives up after 5 s. The projects `process` and `pty` carry a `testTimeout` of 20 s in `apps/desktop/vitest.config.mts` (read). `git grep -nE '(const|function) (pause|sleep|eventually|waitFor|until)\b|const until =|WAIT_MS|Date\.now\(\) \+' -- apps/desktop/test/` printed 145 lines in 57 files of every layer, `built-app.ts` and helpers #970 changes among them (executed). Over the 91 `process` and 75 `pty` files, the fixed waits `pause(N)`, `sleep(N)` and `setTimeout(…, N)` stand on 41 and 170 lines in 17 and 39 files, the comment "A wait that measures time on purpose" on 2 and 142 lines, and explicit bounds of `until` read 3 s 23 times, 5 s 4 times, 10 s 7 times, 15 s 5 times, 20 s 4 times, and once or more each 50 s, 60 s, 90 s and 180 s (executed: `grep -cE` and `grep -ohE` over the files whose first line names the layer). The searches read some spellings of a wait and are a sample.

**G3. A stall of the case's own process slows the daemon a case starts, and turned #925's case red.** In a `git clone --no-local` of this branch, a probe copy of `daemon-machine-queue.test.ts`, `test_tmp_slow.test.ts`, blocked its process's main thread with `Atomics.wait`, which uses no CPU, for a span after each span it ran. It ran through `OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs test/test_tmp_slow.test.ts` in `apps/desktop`, under the launcher's turn, at 1-minute loads between 4.9 and 6.2:

| Setting | The file's 18 cases | #925's case |
|---|---|---|
| none | 7.96 s | passed |
| 20 ms blocked after each 20 ms | 11.3 s, 1.42 times | passed |
| 30 ms blocked after each 10 ms, first run | 15.4 s, 1.94 times | failed with `expected 'working' to be 'queued'`, the hosted failure's message |
| 30 ms blocked after each 10 ms, second run | 15.3 s, 1.92 times | passed |

The same setting ran `daemon-route-commit.test.ts`'s 17 cases in 32.4 s against 19.8 s, 1.63 times, all green, and a 1 ms timer of that run ticked 4,476 times in its 32.4 s, which shows the block held (executed: `probe-*.txt` and `probe-lag-38030.txt` in `/private/tmp/claude-501/s/176091547912/scratchpad/1796557628-the-daemon-pty-and-process-cases-wait-on-time/frame/`). An earlier setting, which blocked 30 ms at each tick of a 10 ms interval and slowed each git start by 40 ms, took 52.9 s, 6.6 times, and also failed #925's case. The hosted runner took a built-app file about 1.9 times as long as the owner's Mac (#970's G10). One run is one reading, not a rate.

**G4. The daemon's signs, act by act, for the cases of the class.** Read from the cases and the daemon's code:
- The answers that carry the request's `requestId` are `done`, `error`, `started`, `indexChanged`, `committed`, `pushed` and the other answers of `apps/desktop/src/shared/protocol.ts`. `inbox` is a broadcast; `machine`, `heavyRuns` and `addEnded` answer one client with no `requestId`. `apps/desktop/test/daemon-run.ts#settled` sends a start the daemon refuses and waits for its `error`, after which every message the daemon sent for the requests before it has arrived (read).
- A person's change of route (`apps/desktop/src/daemon/daemon-route.ts`, `changeRouteAtRequest`) stores the route, answers `done`, sends the lists and only then commits (read). A failed try of the route's or the words' commit (`apps/desktop/src/daemon/word-tries.ts`, `apps/desktop/src/daemon/daemon-word.ts`) sends the lists only where `routeOwed` or `wordOwed` changes, so the second and later failures send nothing, and the tries take their time from `Date.now()`, not from the `now` option of `DaemonOptions`. A try in flight holds the record staged between its `git add` and its reset (`apps/desktop/src/daemon/worktree-stands.ts`, `commitPaths`) (read, from a reader's account this framer spot-checked in `daemon-route.ts`).
- A commit of the person's words reads no branch at once; the new commit reaches the lists at the next commit poll, 3 s by default (`apps/desktop/src/daemon/daemon-reads.ts`). A route commit and a chain's stage read the branch at once (`readBranchNow`) (read).
- The merge watch (`apps/desktop/src/daemon/daemon-pull-request.ts`, `mergeRead`) checks that no chain runs when its read starts, and reads no owed route change (read).
- The memory sampler of a broad gate (`apps/desktop/src/daemon/daemon-gate.ts`, `watchMemory`) samples at the gate's start and every 5 s, and no option of the daemon reaches it. The agents' measure ticks every `measureMs` (`apps/desktop/src/daemon/daemon-machine.ts`) and calls the case's own `memoryOf` (read).
- #629's case stands in `apps/desktop/test/daemon-restart.test.ts`, a file of the layer `app` (executed: `head -1`), and #970's branch already gives its wait for the chain's four stages `STATE_MS` (executed: `git show …:apps/desktop/test/daemon-restart.test.ts | grep -n STATE_MS`).

**G5. Each issue's case still stands, and two readings answer an issue's question.** Every case the issues name stands under the title the issue gives (read). The `output` that #905's case met comes from the work item's shell pane, whose default command prints a second line 0.3 s after its first (`apps/desktop/test/daemon-role-sessions-cases.ts`, `withWorkItem`), and a stopped headless session sends no `output`, so it is no defect of the daemon. #951's second resume finds the first one's whole path ended under load and answers rightly that the process runs; the case above it in the same file already holds the adapter's listing (read). `pty.test.ts`'s case of #642 waits for the output through `collect`, which gives up after 5 s (read).

**G6. #67's branch changes the merge watch's file.** `git diff origin/release/v0.5.0...origin/feat/67-nothing-in-the-app-merges-a-pull-request-nor-stops-a-merge-while-the-inspection-is-lapsed` printed a change of `apps/desktop/src/daemon/daemon-pull-request.ts` that adds the merge of a person's press and keeps `mergeRead`'s check of a running chain, and a comment of `apps/desktop/test/chain-run.ts` (executed, branch at `bb1754014` on 2026-12-06).

**G7. Vitest lists cases without running them only by a static parse.** `vitest list --staticParse --json` collects the cases from the files' syntax, with no global setup and no import, and cannot evaluate a `skipIf` or `runIf` or name a case that a loop or `.each` makes; `vitest list` without it imports every file and runs the app layer's global setup, which builds `dist/` (read: vitest 4.1.12's `dist/chunks/cac.*.js` and `cli-api.*.js`).

**G8. A sample of the dead, useless and duplicated cases.** A scan of the files' syntax with TypeScript 5.9.3 over 314 test files read 4,309 static call sites of `it` and `test`, a count of the syntax, since 37 files use `.each` (executed: `scan.js` and `near.js` in `/private/tmp/claude-501/s/176091547912/scratchpad/1796557628-the-daemon-pty-and-process-cases-wait-on-time/dead/`).
- Dead: no `.skip`, `.todo`, `.only`, `.fails`, `xit` or `xdescribe` stands, and 39 sites are gated by `skipIf` or `runIf`. All but three open on a variable a script of `apps/desktop/package.json` sets, or on the platform. The three, two cases of `pane-memory.test.ts` and one of `pane-first-start.test.ts` gated by `OWLERY_PANE_ACCOUNT`, run only where a person sets that variable by hand, which only the test files' comments name. No helper export is unused everywhere: 51 exports are imported by no other file and used in their own (executed).
- Useless: 18 cases hold no assertion in their own body, and the 8 read each assert through a helper or a wait that throws. 48 sites use `toBeDefined()`, `not.toBeNull()`, `not.toThrow()` or `toBeGreaterThanOrEqual(0)`, and those read check a value that can fail. No `expect(<literal>)` stands (executed; the reading is a sample of 8 and of a few matchers).
- Duplicated: no two bodies longer than 40 characters are the same once whitespace is normalised, and the three titles that stand more than once each name another subject. Of 21 pairs of titles across files that share 80 % of their words, 2 read as candidates: `repositories.test.ts` and `daemon-repositories.test.ts` on a hidden repository shown again, at two layers, and `chain-command.test.ts` and `chain-start-stopped.test.ts` on the refusal of scenario 6 of #457 (executed; the reading is a sample of 21 pairs).
- Rules: 396 `check:` lines in `docs/*.md` and `agentory/threads/*/frame/design.md` name 248 test files, and 66 test files are named by none. A `check:` line names a file, not a case (executed).

So by this sample the removals come to a few cases, and the phase's judgment is in reading each candidate's path.

**G9. Sizes.** `wc -l` printed 437 lines for `apps/desktop/test/daemon-run.ts`, 493 for `apps/desktop/test/chain-run.ts` and 53 for `apps/desktop/vitest.config.mts`, and #970's `scripts/gate-slowed.mjs` holds 98 (executed). The guide is 800 and the limit 1000 (read: `scripts/file-sizes.mjs`).

## Scope

In:

1. **The slowed process, in `apps/desktop/test/slowed-process.ts`, and the gate's slowed run of the layers `process` and `pty`.** The configuration loads the module for the projects `process` and `pty`, and it behaves as H1 states. `scripts/gate-slowed.mjs` lists and runs those layers' files as H2 states. Rows A1 to A4.
2. **One helper and one bound, in `apps/desktop/test/waits.ts`.** The module holds what H3 states. `STATE_MS` moves there from `apps/desktop/test/built-app.ts`, which takes it from there, and the case limit of the projects `process` and `pty` is read from it. Rows A5 and A6.
3. **Every wait of `apps/desktop/test/` goes through `waits.ts`.** The clients' `until` of `daemon-run.ts` and `chain-run.ts`, `chain-run.ts#until`, and each per-file helper that waits for a state or waits a span of time hand their work to the module, and the per-file copies go (`## Removes`). A wait for a state that names a bound shorter than `STATE_MS` takes `STATE_MS`, and a fixed wait with no comment that opens "A wait that measures time on purpose" waits for the state it stood in for, or gains that comment where its fact is a time. A built-app file or helper keeps each wait's bound and sign as #970 leaves them, and only calls the module in place of its own copy. Row A7.
4. **The time constants.** `waits.ts` holds the bound for a state, the polls' interval and the case limit's ratio to the bound. A number a case hands the daemon as an option, such as `wordRetryMs` or `measureMs`, and the span a wait that measures time on purpose waits, stay with their case: each is the case's input, and no bound of a wait.
5. **A case reads the daemon's record, store or git once the daemon's sign came.** A case of the layers `process` and `pty` that reads one of them after an act it sent waits first for a sign of G4: the reply with the act's `requestId`, the lists that carry the state the act set, `settled`'s refusal after the act's answer, or, for an act the daemon takes in its own time, a stand-in, a `gh` answer or a reader's promise the case holds until it has read. Row A8.
6. **The issues of the class.** Each case below waits as item 5 states, and phase 3 shows it red as it stands, under H1 or with what it races held to the losing order (row A9):

    | Issue | Case | Sign or hold | Closes |
    |---|---|---|---|
    | #510 | `chain-gate.test.ts`, scenario F | The case's fact is the gate that runs again alone; its first, failed run can end before the sampler's first read (G4), so the first ledger entry's peak is a number or `null`. | yes |
    | #580, #667 | `daemon-route-commit.test.ts`, "tries a change whose commit keeps failing again after a wait that doubles at each failure" | The lists that hold the branch's head after the case's commit, before the change, as `failedOnce` in the same file waits, so no move of the head brings a try early (G4); the gaps between the hook's starts stay lower bounds. | yes |
    | #580 | `daemon-route-commit.test.ts`, "writes `routing.md` back as it stood where the commit fails" | The lists' `routeOwed` that waits for a retry, then the next try held before it stages while the case reads the worktree. | yes |
    | #586 | `daemon-word.test.ts`, "answers `done` and keeps the record written where the commit fails" | The lists' `wordOwed` that waits for a retry, then the next try held before it stages while the case reads the index. | yes |
    | #627 | `daemon-word-questions.test.ts`, "refuses an `answerQuestions` that leaves an open question out" | The lists that hold the earlier answer's commit, before the case clears its messages; a failure names every message it read. | where phase 3 shows the poll's lists failing the case as it stands; otherwise it stays, with the failure's message now written |
    | #642 | `pty.test.ts`, "shows a command's UTF-8 output, Korean included" | The session's exit, under the one bound, and a failure that says whether the exit came with no output. | yes |
    | #705 | `chain-pull-request.test.ts`, scenario 9 | A count of the watch's reads of the pull request in place of the wait of 500 ms, and the daemon's change of item 7. | yes, with item 7 |
    | #832 | `daemon-word-questions.test.ts`, "writes the answers of every work item of a ready request at once" | `done` with the request's `requestId`, then the first lists after it. | yes |
    | #905 | `daemon-role-sessions-end.test.ts`, "stops a working session at a client's request" | The stop's own `done`, and only the messages the case asserts; G5 answers the issue's question. | yes |
    | #925 | `daemon-machine-queue.test.ts`, "starts a queued session where a measure raises the proposal above the agents that run" | The reader's `memoryOf` held until the case has read `queued`. | yes |
    | #951 | `daemon-resume.test.ts`, the two resumes of one pane sent at once | The adapter's listing held while the second resume is sent, as the case above it holds it. | yes |

7. **The merge watch holds while a person's change of route is owed (#705).** `apps/desktop/src/daemon/daemon-pull-request.ts`'s merge watch sends no `pr merge` for a work item whose route change is stored and whose commit is owed, and reads again, just before it merges, that no chain of the work item runs. A case shows the window red before the daemon changes. Row A10.
8. **The dead, useless and duplicated cases of the whole suite.** Phase 5 finds each with the methods of `plan.md` *Alternatives considered*, removes or merges each one found, and writes each with its grounds in its phase record (row A11). It removes no case that is the last case of its file holding a rule whose `check:` line names the file (G8).
9. **The rules.** The rules this work adds and changes in `docs/testing.md` and `docs/testing.ko.md` stand in `## Rule changes`, which the settle after the release writes. The build edits no document of `docs/`.
10. **The cases.** The cases of the slowed process stand in `apps/desktop/test/slowed-process.test.ts`, those of the one helper and bound in `apps/desktop/test/waits.test.ts`, and those of the gate's slowed run in #970's `apps/desktop/test/gate-slowed.test.ts`, the files the check lines of `## Rule changes` name.

Out:

- **The built-app issues #671, #672, #698, #654 and #636.** #701, #704 and #659 merged their fixes and reads in release 0.3.3, and each of #671, #672 and #636 stays open for its count of hosted `app` jobs (executed: `gh pr view 659`, `701` and `704`; read: each issue's *Done when*). #698 asks that a `BuiltApp` call of a case that ended fail at once, a property of the harness #970 moves and not a wait; H3's stop of a wait at its case's end is the part of it this work's helper holds. No run names #654's cause. This work's slowed run of the two layers reaches none of them, and their files' waits stay as #970 leaves them, *Scope* item 3 aside.
- **#629.** #970 gives its wait the bound of 30 s (G4), and its *Done when* is a count of ten gates and runner runs, which the orchestrator reads on the issue.
- **#630 and #650.** Each asks for a file's time in a quiet whole run and a cut where its cases' time stands (`docs/testing.md` *The budget*). This work's waits change those times, and the orchestrator reads the broad gate's layer report after it and comments on each.
- **The layer `logic`.** Its cases start no process and no daemon, so a stall of its process slows every act alike and races nothing.
- **A change of the daemon's code beyond item 7.** A per-try sign of the commits' retries, the daemon's own clock for them, and a read of the branch after a commit of the words fix no case here; *What the daemon could do beyond the issue* names them.
- **The roles' texts and `check.yml`.** For the reasons #970's frame gives for the same class.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| A1 The slowed process | Given `OWLERY_TEST_SLOW=1`, when a file of the layer `process` or `pty` runs, then its process blocks for 30 ms after each 10 ms it runs, from before its first case to its end. Given the variable absent or any other value, or a file of the layer `logic` or `app`, then nothing is blocked. | `apps/desktop/test/slowed-process.test.ts` |
| A2 The gate runs the touched daemon files slowed | Given a change whose paths under `apps/desktop/test/` reach files of the layers `process` and `pty`, when the suite passed, then the gate names those files and runs them once slowed, beside #970's slowed run of the built-app files, and fails where a slowed run fails, with no rerun alone. Given a change that reaches no file of the three layers, the gate says so and runs none. | `apps/desktop/test/gate-slowed.test.ts`, a case that runs `scripts/gate.mjs` itself |
| A3 Another run holds the machine | Given another worktree's run of a `pty` file, when the gate's slowed run of a list that holds a `pty` file starts, then it waits for the launcher's turn and says which run holds it. A list of `process` files alone takes no turn. | `apps/desktop/test/suite-turn.test.ts` holds the turn; the slowed run is a launcher run |
| A4 The gate is interrupted | When a signal ends the gate during its slowed run of the two layers, then the run ends and the gate ends by the same signal. | `apps/desktop/test/gate-slowed.test.ts` |
| A5 One bound | Given a wait for a state that names no bound, in any layer, then it fails after 30 s with a message that names what it waited for and the last value it read. Given a case of the layer `process` or `pty`, its limit stands at twice the bound, so a failed wait reports before Vitest ends the case. | `apps/desktop/test/waits.test.ts` |
| A6 A wait stops with its case | Given a case that Vitest ends at its limit while a wait of `waits.ts` still polls, then the wait reads its state no more under the cases after it. | `apps/desktop/test/waits.test.ts`, seen red with the stop taken out |
| A7 No other wait | Given the tree at the build's head, then no file of `apps/desktop/test/` but `waits.ts` defines a wait for a state or a fixed wait of its own, and each fixed wait carries the comment that opens "A wait that measures time on purpose". | The proofer, from the list `trail/phases/phase-2.md` gives |
| A8 A read after the daemon's sign | Given a case that sends an act and then reads the daemon's record, store or git, when the daemon answers late, as under H1, then the case reads once the sign of *Scope* item 5 came, and passes. | Each case of *Scope* item 6, under H1 |
| A9 The issues' cases | Given each case of *Scope* item 6 as it stood, when it runs under H1 or with what it races held to the losing order, then it fails as its issue says, and after the change it passes under H1. | `trail/phases/phase-3.md` names how each was seen red; `daemon-machine-queue.test.ts` under H1 for #925 (G3) |
| A10 No merge while a route change is owed | Given a work item whose person changed its route, with the change stored and its commit owed, or whose chain starts again, when the merge watch reads its pull request, then no `pr merge` is sent until the commit has landed and the watch has read again that no chain runs. | `chain-pull-request.test.ts`, a case seen red against the daemon as it stood |
| A11 A removal keeps every rule pinned | Given a case that phase 5 removes or merges, then its phase record names the kind, the grounds, and for a case in a file a `check:` line names, the case of that file that still holds the rule. | The proofer and the inspector, from `trail/phases/phase-5.md` |
| A12 The whole two layers slowed | Given this work's change of the helpers every daemon file imports, then the broad gate's slowed run runs every file of the layers `process` and `pty`, and each passes. | The orchestrator's broad gate, read in `trail/gate.md` |
| A13 The hosted runner | Given the head the inspection reads, when the draft pull request's `unit` jobs run up to three times, then no case of *Scope* item 6 fails. | The orchestrator, as `plan.md` phase 5 states |

## What the daemon could do beyond the issue

- **The lists could carry a retried commit's count of tries and the time of its next try, on the daemon's own clock.** A person whose route change or words wait for a retry would see when the next try comes, and a case would read the daemon's own times in place of a held try. Today a second failure sends nothing (G4). This is outside the issue's scope.
- **The daemon could read the branch at once after a commit of a person's words, as it does after a route commit.** The window shows that commit up to 3 s late today (G4), and a case would have the lists for its sign. It is cheap, and it changes what a person sees, so it is outside the issue's scope.
- **The retries of the commits could take their time from the `now` option of `DaemonOptions`.** A case could then drive the doubling of the waits with no wall time. This is outside the issue's scope.
- **The daemon could read each failed `unit` job of a pull request and count each `pty` case's hosted failures**, as #970 names for the `app` jobs. This is outside the issue's scope.
- **The daemon's gate stage gets the slowed run of the two layers with no change of the daemon**, since it runs the command `Broad gate` names. The work delivers it.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The variable `OWLERY_TEST_SLOW`, which #970's H1 reads for the built app's page, now also read by each process that runs a file of the layers `process` and `pty`. Where it holds `1` in the run's environment, that process blocks its main thread for 30 ms after each 10 ms it runs, by a wait that uses no CPU, from before the file's first case to the process's end. Where it is absent or holds any other value, nothing is blocked. The layers `logic` and `app` read nothing of it beyond #970's H1. | `scripts/gate-slowed.mjs` (phase 1); the slowed runs of phases 2 to 5; an agent that runs a file slowed by hand; `docs/testing.md` |
| H2 | The gate's slowed run, #970's H2 extended. Once the suite has passed, the gate takes the paths under `apps/desktop/test/` of the change its decision to run the suite read, and lists the files of the layers `process`, `pty` and `app` among what `Tests reading paths` prints for them. The built-app files run as #970's H2 states. The files of the layers `process` and `pty` run once in a launcher run of their own, `node scripts/test-in-electron.mjs <files>` in `apps/desktop`, with `OWLERY_TEST_SLOW=1` and `OWLERY_BACKGROUND=1`, whose launcher takes the machine's turn where a `pty` file is among them. Where the list is empty, the gate prints one line saying the change reaches no file of the three layers and exits 0. Otherwise it prints one line naming each run's files and the setting, exits 0 where each run passed and otherwise with the first failed run's exit code, and runs no file of a run again. Its last line gives the seconds each slowed run took, as #970's gives for the built-app run. A signal ends the run and the gate by that signal, a gate that cannot list the files fails with a line that says so, and no slowed run starts where the suite did not run or failed, as #970's H2 states. | The orchestrator and the inspector, through `trail/gate.md`; the daemon's gate stage; `docs/testing.md` |
| H3 | `apps/desktop/test/waits.ts`: `STATE_MS`, 30 000, the bound for a wait on a state in every layer; the polls' interval; one wait for a state, which polls a function until it gives a value, bounded by `STATE_MS` unless the caller names a longer bound, fails with a message naming what it waited for and the last value read, and reads nothing once Vitest has ended its case; and one wait that measures time on purpose, which takes the span and the reason. `apps/desktop/test/built-app.ts` imports `STATE_MS` from it and exports no copy, and `apps/desktop/test/chain-run.ts` exports no `until`. The case limit of the projects `process` and `pty` is twice `STATE_MS`, read from it. | Phases 3 to 5; every test file and helper; #67's cases once it merges the base; `docs/testing.md` |

## Rule changes

- change
  file: docs/testing.md
  section: Waits
  from: A wait on a state, such as `apps/desktop/test/chain-run.ts#until` or a wait for a client's message, ends when the state comes, so a slow run waits longer and a fast run no longer than it needs.
  to: A wait on a state, such as `apps/desktop/test/waits.ts#until` or a wait for a client's message, ends when the state comes, so a slow run waits longer and a fast run no longer than it needs.
- change
  file: docs/testing.ko.md
  section: 기다림
  from: `apps/desktop/test/chain-run.ts#until`이나 클라이언트의 메시지를 기다리는 것처럼 상태를 기다리면 그 상태가 오는 순간 끝납니다.
  to: `apps/desktop/test/waits.ts#until`이나 클라이언트의 메시지를 기다리는 것처럼 상태를 기다리면 그 상태가 오는 순간 끝납니다.
- change
  file: docs/testing.md
  section: Waits
  from: **A wait for a state in a built-app file, or in a helper it imports, takes the harness's one bound for a state, and a case that pressed an act the daemon carries out in git reads git once, after the window shows the daemon's answer.** The bound is 30 s, the default of `BuiltApp`'s waits, and a wait for a state takes no shorter one; a shorter bound is right only for a wait that measures time on purpose, under the first rule of this section.
  to: **Every wait of a test file or a helper goes through `apps/desktop/test/waits.ts`, whose bound for a state, 30 s, every layer takes, and a case that pressed an act the daemon carries out in git reads git once, after the window shows the daemon's answer.** A wait for a state takes no shorter bound; a shorter one is right only for a wait that measures time on purpose, under the first rule of this section, and the module's wait for that takes its reason. The case limit of the layers `process` and `pty` is twice the bound, so a wait that runs out names what it read before Vitest ends the case, and a wait reads nothing once its case has ended. Before issue #977 the daemon's client gave up after 5 s, the chain's after 20 s and other files' waits after 3 s to 15 s, so a wait could give up with time left to its case, and the case limit of 20 s stood under the built app's bound. In 2026-11 and 2026-12 cases gave up under load after 5 s, one of them with no message recorded (#627, #642).
    check: apps/desktop/test/waits.test.ts
- change
  file: docs/testing.ko.md
  section: 기다림
  from: **빌드한 앱 파일이나 그것이 import하는 도우미에서 상태를 기다릴 때는 하네스가 상태에 주는 한 가지 한도를 쓰고, 데몬이 git으로 하는 일을 누른 테스트는 창이 데몬의 답을 보인 뒤에 git을 한 번 읽습니다.** 그 한도는 `BuiltApp`의 기다림이 기본으로 쓰는 30초이고, 상태를 기다리는 데에는 그보다 짧은 한도를 쓰지 않습니다. 더 짧은 한도는 이 절의 첫 규칙대로 일부러 시간을 재는 기다림에만 맞습니다.
  to: **테스트 파일과 도우미의 기다림은 모두 `apps/desktop/test/waits.ts`를 거치고, 모든 레이어가 그 모듈이 상태에 주는 한도 30초를 쓰며, 데몬이 git으로 하는 일을 누른 테스트는 창이 데몬의 답을 보인 뒤에 git을 한 번 읽습니다.** 상태를 기다리는 데에는 그보다 짧은 한도를 쓰지 않습니다. 더 짧은 한도는 이 절의 첫 규칙대로 일부러 시간을 재는 기다림에만 맞고, 그런 기다림을 위한 모듈의 기다림은 그 까닭을 받습니다. `process`와 `pty` 레이어의 테스트 한도는 이 한도의 두 배이므로, 다 기다린 기다림은 Vitest가 테스트를 끝내기 전에 읽은 것을 말하고, 테스트가 끝난 뒤에는 기다림이 아무것도 읽지 않습니다. 이슈 #977 전에는 데몬의 클라이언트가 5초, 체인의 클라이언트가 20초, 다른 파일의 기다림이 3초에서 15초 뒤에 그만두었으므로 테스트에 시간이 남은 채로 기다림이 끝날 수 있었고, 20초인 테스트 한도는 빌드한 앱의 한도보다 짧았습니다. 2026-11과 2026-12에 테스트들이 부하 아래에서 5초 뒤에 기다림을 그만두었고, 그 가운데 하나는 메시지가 어디에도 남지 않았습니다(#627, #642).
    check: apps/desktop/test/waits.test.ts
- add
  file: docs/testing.md
  section: Waits
  to: **A case that reads the daemon's record, its store or git after an act it sent reads them once the daemon's sign that it answered the act has come, and a case whose fact turns on a timer of the daemon holds what the timer waits on rather than reading the wall clock.** A sign is the answer that carries the act's `requestId`, the lists that carry the state the act set, or the refusal `apps/desktop/test/daemon-run.ts#settled` waits for after the act's answer. For an act the daemon takes in its own time, such as the next try of a refused commit or a measure of the agents, the case holds the stand-in, the `gh` answer or the reader it gave the daemon until it has read, and then lets it go. The daemon runs in the case's own process, and on a slower machine its act lands after the case's read: on the hosted runner and in loaded gates in 2026-12, cases read the lists before the answer's `done` (#832), a session's state before a measure moved it (#925), and the index while a retry held the record staged (#586).
    check: apps/desktop/test/daemon-machine-queue.test.ts apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/daemon-word.test.ts
- add
  file: docs/testing.ko.md
  section: 기다림
  to: **자기가 보낸 일 뒤에 데몬의 기록이나 저장소나 git을 읽는 테스트는 데몬이 그 일에 답했다는 표시가 온 뒤에 읽고, 데몬의 타이머에 걸린 것이 사실인 테스트는 벽시계를 읽는 대신 그 타이머가 기다리는 것을 붙잡습니다.** 표시는 그 일의 `requestId`를 단 답, 그 일이 정한 상태를 담은 목록, 또는 그 일의 답 뒤에 `apps/desktop/test/daemon-run.ts#settled`가 기다리는 거절입니다. 거절된 커밋의 다음 시도나 에이전트 측정처럼 데몬이 제 때에 하는 일에서는, 테스트가 데몬에게 준 대역 스크립트나 `gh`의 답이나 읽는 함수를 다 읽을 때까지 붙잡았다가 놓습니다. 데몬은 테스트의 프로세스 안에서 돌고, 더 느린 기기에서는 데몬의 일이 테스트가 읽은 뒤에 끝납니다. 2026-12에 호스팅 러너와 부하가 걸린 전체 검사에서 테스트들이 답의 `done` 전에 목록을 읽었고(#832), 측정이 세션의 상태를 옮기기 전에 그 상태를 읽었고(#925), 다시 시도하는 커밋이 기록을 스테이징한 동안 인덱스를 읽었습니다(#586).
    check: apps/desktop/test/daemon-machine-queue.test.ts apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/daemon-word.test.ts
- change
  file: docs/testing.md
  section: The runs of a work item
  from: **After the suite passes, the broad gate runs once more, with the window's page slowed, each built-app file that the change's paths under `apps/desktop/test/` reach, and a phase that adds or changes a built-app case runs its file so once before it hands back.**
  to: **After the suite passes, the broad gate runs once more, slowed, each file of the layers `process`, `pty` and `app` that the change's paths under `apps/desktop/test/` reach, and a phase that adds or changes a case of those layers runs its file so once before it hands back.** The files of the layers `process` and `pty` run in a launcher run of their own, which takes the machine's turn where a `pty` file is among them.
    check: apps/desktop/test/gate-slowed.test.ts apps/desktop/test/slowed-page.test.ts apps/desktop/test/slowed-process.test.ts
- change
  file: docs/testing.ko.md
  section: 작업 하나가 거치는 실행
  from: **테스트 묶음이 통과하면 전체 검사는 바뀐 것 가운데 `apps/desktop/test/` 아래 경로가 닿는 빌드한 앱 파일을 창의 페이지를 느리게 해서 한 번 더 돌리고, 빌드한 앱 테스트를 더하거나 바꾼 단계는 넘기기 전에 그 파일을 그렇게 한 번 돌립니다.**
  to: **테스트 묶음이 통과하면 전체 검사는 바뀐 것 가운데 `apps/desktop/test/` 아래 경로가 닿는 `process`, `pty`, `app` 레이어의 파일을 느리게 해서 한 번 더 돌리고, 그 레이어의 테스트를 더하거나 바꾼 단계는 넘기기 전에 그 파일을 그렇게 한 번 돌립니다.** `process`와 `pty` 레이어의 파일은 따로 한 번의 실행기 실행으로 돌고, 그 가운데 `pty` 파일이 있으면 기기의 차례를 받습니다.
    check: apps/desktop/test/gate-slowed.test.ts apps/desktop/test/slowed-page.test.ts apps/desktop/test/slowed-process.test.ts
- add
  file: docs/testing.md
  section: The runs of a work item
  to: **Under `OWLERY_TEST_SLOW=1` the process that runs a file of the layer `process` or `pty` blocks itself for 30 ms after each 10 ms it runs, so the daemon a case starts in it, the daemon's timers and its reading of what its children print come later, and no other process of the machine is loaded.** The block is a wait that uses no CPU, so the run slows its own cases and not another worktree's. On 2026-12-06 it ran `daemon-machine-queue.test.ts` in 15.4 s against 7.96 s and turned #925's case red in one run of two, with the hosted runner's message, and ran `daemon-route-commit.test.ts` in 32.4 s against 19.8 s; a block of 20 ms after each 20 ms ran the first file in 11.3 s and turned nothing red. A phase runs its file slowed with `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`.
    check: apps/desktop/test/slowed-process.test.ts
- add
  file: docs/testing.ko.md
  section: 작업 하나가 거치는 실행
  to: **`OWLERY_TEST_SLOW=1` 아래에서 `process`나 `pty` 레이어의 파일을 돌리는 프로세스는 10ms 일할 때마다 30ms씩 스스로 멈추므로, 테스트가 그 안에서 띄운 데몬과 데몬의 타이머와 자식 프로세스의 출력을 읽는 일이 늦어지고, 기기의 다른 프로세스에는 부하를 주지 않습니다.** 멈춤은 CPU를 쓰지 않는 기다림이므로, 이 실행은 다른 worktree의 테스트가 아니라 제 테스트만 느리게 합니다. 2026-12-06에 이 설정은 `daemon-machine-queue.test.ts`를 7.96초 대신 15.4초에 돌렸고 두 번 가운데 한 번 #925의 테스트를 호스팅 러너의 메시지 그대로 실패시켰으며, `daemon-route-commit.test.ts`를 19.8초 대신 32.4초에 돌렸습니다. 20ms 일할 때마다 20ms 멈추는 설정은 앞의 파일을 11.3초에 돌렸고 아무것도 실패시키지 않았습니다. 단계는 `apps/desktop`에서 `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/<file>`로 그 파일을 느리게 돌립니다.
    check: apps/desktop/test/slowed-process.test.ts

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The bound of 20 s of the chain's waits | `apps/desktop/test/chain-run.ts#WAIT_MS` | `STATE_MS` of `apps/desktop/test/waits.ts` (*Scope* item 2) |
| The chain's own wait for a state | `apps/desktop/test/chain-run.ts#until` | The wait of H3; the chain client's `until` hands its work to it (*Scope* item 3) |
| The daemon client's own poll and its bound of 5 s | `apps/desktop/test/daemon-run.ts#client`, its `until` | The wait of H3 (*Scope* item 3) |
| The bound for a state in the built-app harness | `apps/desktop/test/built-app.ts#STATE_MS` | `apps/desktop/test/waits.ts#STATE_MS`, which `built-app.ts` takes (*Scope* item 2) |
| The per-file waits for a state | `apps/desktop/test/archive-earlier-daemon.test.ts#eventually`, `apps/desktop/test/daemon-restart.test.ts#eventually`, `apps/desktop/test/keep-awake.test.ts#until`, `apps/desktop/test/source-reads.test.ts#until`, `apps/desktop/test/worktree-snapshot.test.ts#until`, `apps/desktop/test/suite-turn.test.ts#until`, `apps/desktop/test/role-session-cases.ts#waitFor`, `apps/desktop/test/pane-first-start.test.ts#until`, the client `until` of `apps/desktop/test/accounts-cases.ts`, and the local `until` of `apps/desktop/test/chain-pull-request.test.ts`, `apps/desktop/test/machine-dialog.test.ts`, `apps/desktop/test/pane-memory.test.ts` and `apps/desktop/test/pane-session.test.ts` | The wait of H3 (*Scope* item 3) |
| The per-file fixed waits | `apps/desktop/test/archive-earlier-daemon.test.ts#sleep`, `apps/desktop/test/daemon-restart.test.ts#sleep`, `apps/desktop/test/launch.ts#sleep`, `apps/desktop/test/memory.ts#sleep`, `apps/desktop/test/daemon-inbox-cases.ts#pause`, `apps/desktop/test/daemon-role-sessions-cases.ts#pause`, `apps/desktop/test/interrupted-turn.ts#pause`, `apps/desktop/test/session-log.test.ts#pause`, `apps/desktop/test/pane-first-start.test.ts#pause`, and the local `pause` of `apps/desktop/test/daemon-machine-awake.test.ts`, `apps/desktop/test/daemon-machine-queue.test.ts`, `apps/desktop/test/daemon-pull-request.test.ts`, `apps/desktop/test/daemon.test.ts`, `apps/desktop/test/heavy-run.test.ts`, `apps/desktop/test/pane-memory.test.ts` and `apps/desktop/test/pane-session.test.ts` | The wait that measures time on purpose of H3, or a wait for the state the pause stood in for (*Scope* item 3) |
| The case limit of 20 s of the layers `process` and `pty` | `apps/desktop/vitest.config.mts#projectsOf`, its `testTimeout` | Twice `STATE_MS` (H3) |
| The wait of 500 ms that expects no merge | `apps/desktop/test/chain-pull-request.test.ts`, scenario 9 | A count of the watch's reads (*Scope* item 6) |

The cases phase 5 removes are named in its phase record, where `docs/running/the-agent-set.md` *What each party writes, and when* places a removal the frame could not name.

The slowed run this work extends adds no gate of its own: it widens #970's step to the two layers, and nothing that stood for this class before can go, since no check or step held it.

Framed 2026-12-06 by framer, before the build.
