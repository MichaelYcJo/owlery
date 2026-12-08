# Phase 1: 1796730553-the-daemons-decisions-are-tested-through-a-running-daemon

## What this phase found

The phase started from `1d840fd0`, whose `apps`, `docs` and `scripts` match the base `174d592f` (`git diff --stat 174d592f 1d840fd0 -- apps docs scripts` printed nothing). Its build commits are `ebe47010`, `9d971116`, `d59b371f` and `9b345786`. The closing read of the range found that four case titles of `route-change.test.ts` named a `#393` scenario (31 in two of them, 20 and 25) that no record ties to the case, against the reasoning on titles below; `2733665e` takes those tags out, and the file passed at it, 27 tests.

**The frame holds, with the departures below (read).** *Scope* items 1 to 6, A1 to A6, H1 and H2 hold for what the phase built. Every chosen row of `frame/plan.md` *Alternatives considered* is built as stated. The departures are three sorts of G5 that the bodies overturn and two sentences of the frame that the bodies contradict. Each is in *Departures from the frame* below.

### The split

**`apps/desktop/src/daemon/route-change.ts` holds the route's decisions, and `RouteSubject` calls them where it read before.** The decisions are `changeTaken` (the person's change in the view), `commitTurn` (the commit's turn before git answers), `commitPlan` (what the commit writes once git has answered), `paneAnswerTaken` with `noRouteKeptSays` (a pane's answer), and `routeOwed` (what a change waits for in the lists). `sameRoute` and `cannotTakeSays` moved there from `daemon-route.ts`, as `frame/design.md` *Removes* names.

**A read the subject took after a check is handed to the decision as a function, which the decision calls where the subject read it (a choice of the `left to the build` row on the functions' shape).** A store's, a file's and a directory's read is cheap, but whether it runs at all depends on the checks before it. The subject read the routing's text only where a directory stands, the record only after the directories, and the clock only where it rewrites a routing. A value read before the decision would read what the subject skipped, and it would run a file's read for an item that a check refuses. A refused change then throws the read's error and not the refusal. With the reads as functions, every read keeps its place and its condition. The logic cases note each read a decision asks for, and assert the order for each arm that stops early: for example `changeTaken` reads only the work item for an archived one, and `commitTurn` asks nothing of what runs where the pull request merged. The grounds are `frame/plan.md` *Alternatives considered*, the failure scenario of the chosen row on `route-change.ts`, and the row on where the commit's plan is taken.

**`commitTurn` and `commitPlan` part at the await of `whyNoCommit`, as the subject parts there.** The subject reads the work item's directory before that await and the routing's text after it, as at `174d592f`. `commitPlan` takes git's reason as a value and returns the failed try for it, so its `failed` arm covers git's reason, the writer's refusal and two directories. The subject calls `commitPlan` inside the `try` that held the plan's reads before, so a read that throws still ends as a failed try with its message.

**`commitTurn`'s `left` arm joins two cases that both leave the change stored and return: the close or nothing to run, and a work item with no branch or no route** (a choice under the `left to the build` row). The subject does the same for both, and no case of the tree reaches the second (the subject's comment at `174d592f` says `changeRoute` never stores such a change).

**The cut titles name only what stays.** "declares the directory with the new route" lost its clause on the direct route and the pane. "refuses to keep a pane's answer, with" and "refuses the person's change of the route" name only the refusals they keep. "commits nothing for an archived work item," lost its clause on `routeOwed`. "writes nothing at the commit's turn where a person" lost its rebase and `routeOwed` clauses. "writes the change over the routing a" keeps its title, which names the routing written over and not the text the call now holds. Each keeps its `#393` tag as it stood, since no record in the tree says which scenario number names which clause (a choice under the `left to the build` row on titles).

### H1: the sorting record of the part

#### `apps/desktop/test/daemon-route-commit.test.ts`

| Case | Sort | Stands in | Function | Grounds |
|---|---|---|---|---|
| "declares the directory with the new route" | cut | `daemon-route-commit.test.ts` (`daemon`); `route-change.test.ts` (`logic`) | `apps/desktop/src/daemon/route-change.ts#commitPlan`, `#changeTaken`, `#paneAnswerTaken` | The calls hold the plan's `declare` where no directory names the branch and `none` for the direct route, a left route the routing holds refused as `already`, and a pane's answer refused where the direct route stands. What stays is the declaration's commit, with its subject, its path and its text, and the store clearing the change: the declaring arm's one case end to end. |
| "takes back the routing and the directory" | kept | `daemon-route-commit.test.ts` (`daemon`) | - | The write, the commit the hook refuses and the take back of the declared directory are the daemon's order of effects around git. |
| "says a change waits for nothing while" | kept | `daemon-route-commit.test.ts` (`daemon`) | - | The lists the daemon sends while the try's `git commit` is held are its messages across the commit's await. |

#### `apps/desktop/test/daemon-route-commit-panes.test.ts`

| Case | Sort | Stands in | Function | Grounds |
|---|---|---|---|---|
| "commits nothing while a pane's session of" | kept | `daemon-route-commit-panes.test.ts` (`pty`) | - | The hold by a pane's session and by a headless session, and the pass's commit once each stops, are the daemon's order across sessions and its timer. The hold itself is `word-tries.ts#tryHeld`, a call already (G4). |
| "commits nothing while a pane's stage stands" | kept | `daemon-route-commit-panes.test.ts` (`pty`) | - | The hold by a pane's stage and by the broad gate's turn, and the commit once each ends, for the same reason. |
| "commits the change over a `routing.md` that" | moved | `route-change.test.ts` (`logic`) | `apps/desktop/src/daemon/route-change.ts#commitPlan` | The plan writes over a routing whose `Branch` row a rename rewrote and keeps that row. That the commit writes over the worktree's text and not the head's stays held end to end by "commits the change at the message where nothing runs", whose note no commit holds. |
| "commits the change over the routing a" | kept | `daemon-route-commit-panes.test.ts` (`pty`) | - | It pins the change's commit before the record's word, and the word's refusal of the batch's answer, which is part 2's decision (`daemon-word.ts#WordSubject.answerBatch`). |
| "writes nothing at the commit's turn where a person" | cut | `daemon-route-commit-panes.test.ts` (`pty`); `route-change.test.ts` (`logic`) | `apps/desktop/src/daemon/route-change.ts#commitPlan` | The calls hold the failed try's sentence over a routing the writer refuses, and git's reason as the failed try; the rebase's words are `worktree-stands.ts#whyNoCommit`'s, whose cases name each mark. What stays is the commit the next pass makes once the routing reads, before a minute's wait is over. That needs the subject to record the routing's text at the failed try (`RouteSubject.routingTextOf`), and the word pass, a timer of `daemon-word.ts`, to try again on the changed text (`word-tries.ts#tryDue`). No other case shows that wiring across the timer. The rebase arm is cut. |
| "writes nothing at the commit's turn where a second" | moved | `route-change.test.ts` (`logic`) | `apps/desktop/src/daemon/route-change.ts#commitPlan` | Where no one directory names the branch and two do, the plan is the failed try with its sentence, and it reads nothing but the directories. |
| "writes the change over the routing a" | cut | `daemon-route-commit-panes.test.ts` (`pty`); `route-change.test.ts` (`logic`) | `apps/desktop/src/daemon/route-change.ts#commitPlan` | The call holds the text written over a routing a pane declared with the old answer. What stays is that the commit's turn reads the directory that stands at the turn, after the wait, and writes over it. At the message no directory stood, so a plan taken at the message would have declared one. |
| "commits the second of two changes alone" | kept | `daemon-route-commit-panes.test.ts` (`pty`) | - | The order across the commit's await, and the store clearing only the change its commit held. |
| "commits nothing for an archived work item," | cut | `daemon-route-commit-panes.test.ts` (`pty`); `route-change.test.ts` (`logic`) | `apps/desktop/src/daemon/route-change.ts#routeOwed`, `#commitTurn` | The calls hold that an archived work item's change waits for nothing and reads nothing of what runs, and that the turn leaves the change where nothing runs in the work item. What stays is the commit after the restore and the dropped change at the delete, the daemon's order across the archive's, the restore's and the delete's messages. The case's wait for the archive in the lists no longer reads `routeOwed`. |

#### `apps/desktop/test/daemon-route-work-item.test.ts`

| Case | Sort | Stands in | Function | Grounds |
|---|---|---|---|---|
| "refuses to keep a pane's answer, with" | cut | `daemon-route-work-item.test.ts` (`daemon`); `route-change.test.ts` (`logic`) | `apps/desktop/src/daemon/route-change.ts#paneAnswerTaken`, `#noRouteKeptSays` | Each refusal from values is a call: no route, the merge, a route that stands. What stays is the folder of no work item, which the subject reads from the store and the folder's real path (`RouteSubject.routedItem`), and the merge's refusal with nothing stored after it. The taken arm stands end to end in `daemon-route-work-item-panes.test.ts`. |
| "refuses the person's change of the route" | cut | `daemon-route-work-item.test.ts` (`daemon`); `route-change.test.ts` (`logic`) | `apps/desktop/src/daemon/route-change.ts#changeTaken` | Each refusal from values is a call, with the reads each leaves unread. What stays is a repository off the Owl Chain, with nothing stored and no file written, and the merge into a base the settings refuse, which `RepositoriesSubject.mergeBase` reads from git. |

#### `apps/desktop/test/chain-pane.test.ts`

| Case | Sort | Stands in | Function | Grounds |
|---|---|---|---|---|
| "commits nothing of a change stored" | kept | `chain-pane.test.ts` (`pty`) | - | Each assertion of its body reads an effect: no commit, no change of the worktree, the store's change cleared and the chain left resting. None is a value a function returns, so no part of the body moves. The decision is the `dropped` arm of `apps/desktop/src/daemon/route-change.ts#commitTurn`, whose call is a case of its own in `route-change.test.ts`, and this case is that arm's one case end to end. |

### Departures from the frame

- **G5 sorts "writes nothing at the commit's turn where a person" `moved`; the body makes it `cut`** (above). The body's retry within a minute is the subject's record of the text and the word pass's timer, which no call shows.
- **G5 sorts "writes the change over the routing a" `moved`; the body makes it `cut`** (above). Its body is the only one that changes what the commit's turn reads between the message and the turn, so it holds the order that `frame/plan.md` *Alternatives considered*'s row "Take the commit's plan from what the subject reads in the worktree's turn" chose.
- **G5 sorts "commits nothing of a change stored" `cut`; the body makes it `kept`** (above).
- **`frame/plan.md` *Alternatives considered*, the chosen row "Take the commit's plan from what the subject reads in the worktree's turn, after `whyNoCommit`, as today", says "commits the change over a `routing.md` that" and "commits the change over the routing a" pin a rename and a batch's rewrite "made while the change waited".** At `174d592f` both bodies make the rename and the batch's answer before the change is sent (`daemon-route-commit-panes.test.ts` lines 112 to 115 and 138 to 140). So neither shows that the text is read at the turn and not at the message. The case that shows it is the cut part of "writes the change over the routing a", whose directory is declared after the change was stored.
- **G5's grounds for "commits the change over a `routing.md` that" say "commits the change at the message where nothing runs" holds that the text is read at the commit's turn.** That case writes its note before the message, so it shows that the commit writes over the worktree's text and not the head's. That is the grounds H1 gives the row.

### Seen red and mutation

- **`route-change.test.ts` was seen red case by case through `agentic mutate`, at `9b345786` and at `d59b371f`.** The module does not exist before `ebe47010`, so against the old code every case fails at the import and none on its guard. 33 guards of the decisions were each taken out once instead (not every guard: the inspections at `b8479161` and `c5ebe7ea` found two clauses that no mutant took out: `route-change.ts:125`, which no case of `route-change.test.ts` fails without and the kept case `daemon-route-commit-panes.test.ts` "commits the change over the routing a batch's answer rewrote whose word waits" pins, as at `174d592f`; and `:138`, which no case pins): `agentic mutate src/daemon/route-change.ts --cwd <apps/desktop> --tests "node scripts/test-in-electron.mjs test/route-change.test.ts --bail=1"` with 33 `--replace` pairs at `d59b371f`: `33 mutants, 32 red, 1 SURVIVED`. The mutants remove the message's shape, the grounds' check and their trim, each refusal of `changeTaken`, the merge's clause, the stored route's clause, both clauses of `sameRoute` and the trim of `cannotTakeSays`, and in the other decisions each arm of `commitTurn`, `inChain`, each arm of `commitPlan`, the plan's text before, its trailer, the declaration's `in`, each refusal of `paneAnswerTaken` and the archived arm of `routeOwed`.
- **The survivor was the `judged` clause of `sameRoute`.** `changedInView` never writes a judged block, so no call of `changeTaken` can reach it. `9b345786` adds a direct call of `sameRoute` with two judged readings, and the same mutant then went red: `red: the cases failed against the mutation (exit 1)`, failing on that line's `[true, true, false]` against `[false, true, false]`.
- **`9d971116` adds the case of a `Merge` row the routing holds otherwise, written before the batch** after reading that no case would fail with the `Merge` clause of `sameRoute` removed; mutant 15 of the batch is that clause, red.
- **The daemon's moved and cut cases are renames and cuts, and add no behaviour.** The parts that stay run with what they assert unchanged, and they passed before at `1d840fd0` and after at `9b345786` (H2 and *Runs of the phase*).

### The launcher read `--bail 1` as a run of every file

A first batch of mutants ran its cases as `--tests "... --bail 1"`, and each mutant's run of one `logic` file waited about three minutes for the machine. `slotsAsked` in `apps/desktop/scripts/suite-turn.mjs` (read) marks the run's words unread where an option word holds no `=`, and then counts every file of every layer that takes a slot. So a one-file `logic` run with `--bail 1` asked for the whole machine. With `--bail=1` the second batch ran each mutant in about one second (executed). The first batch was stopped, and `agentic mutate` restored the file (`git status --porcelain` printed nothing of it). This is a cost of the launcher, outside this work item's scope, which the hand-back names for an issue.

### H2: the time of each test file the phase changed (executed)

Each file ran alone, with `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`, at `1d840fd0` before the change and at `9b345786` after it. The time is the reporter's line for the file. The load is `sysctl -n vm.loadavg`'s 1-minute figure, read just before each run, a figure only; no run waited on it. Other worktrees' suites ran on the machine throughout, and the loads after stand above the loads before.

| File | Load before | Before, s | Load after | After, s | Ratio |
|---|---|---|---|---|---|
| `daemon-route-commit.test.ts` | 7.69 | 5.4 | 9.05 | 5.2 | 0.96 |
| `daemon-route-commit-panes.test.ts` | 5.17 | 8.5 | 8.41 | 7.5 | 0.88 |
| `daemon-route-work-item.test.ts` | 5.52 | 3.9 | 8.46 | 4.2 | 1.08 |
| `route-change.test.ts` (new) | - | - | 8.42 | 0.2 | - |
| The four files | - | 17.8 | - | 17.1 | 0.96 |

| Source file | Lines at `1d840fd0` | Lines at `9b345786` |
|---|---|---|
| `apps/desktop/src/daemon/daemon-route.ts` | 608 | 527 |
| `apps/desktop/src/daemon/route-change.ts` (new) | - | 267 |

The four files took 0.7 s less after than before, 0.96 times as long. #1020's phase 4 read one run of one tree standing up to about a third above another, so this run shows no saving apart from that spread, and the phase claims none. `daemon-route-work-item.test.ts` ran 0.3 s longer after, with the same 11 tests and two of its cases shorter in body, which the same spread holds. The panes file lost two of its nine cases and its time fell by 1.0 s.

### Runs of the phase (executed)

Each ran in the launcher's turn, in `apps/desktop`.
- `node apps/desktop/scripts/tests-reading.mjs` over the seven paths the phase changed names 155 test files: 9 of `logic`, 10 of `process`, 60 of `daemon`, 32 of `pty` and 44 of `app`. It names every file whose import graph reaches `daemon.ts`, which imports `daemon-route.ts`, and every built-app file, whose bundle reaches it. The 111 files outside `app`, with `word-tries.test.ts`, `layers.test.ts` and `reach-guard.test.ts`, ran together at `9b345786`, under loads of 5.62 before and 9.67 after: `node scripts/test-in-electron.mjs <114 files>`, exit 0, 114 files and 1,182 tests passed. `citations.test.ts`, `file-sizes.test.ts`, `chain-pane.test.ts` and `daemon-route-work-item-panes.test.ts` are among them. The 44 built-app files did not run (`gaps.md` *Not verified*).
- Each changed or added test file alone, before and after (H2): each passed.
- The three changed `daemon` and `pty` files slowed, `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/<file>`, at `9b345786`: `daemon-route-commit.test.ts` 6 tests in 12.4 s, `daemon-route-commit-panes.test.ts` 7 in 17.5 s and `daemon-route-work-item.test.ts` 11 in 13.6 s, each passed.
- `pnpm run typecheck` exited 0 at `9b345786`. `pnpm exec tsc --noEmit --noUnusedLocals` names `ModelChoice` of `daemon-route.ts` among the files the phase changed, which `1d840fd0` imports unused too; the phase left it as it stood.
- `node apps/desktop/scripts/citations.mjs` exited 0 on the tree `d59b371f` committed, and `9b345786` changes a test file alone: "Each citation of a unit names a file that declares it." `repositories.ts`'s `setRoute` docstring now cites `route-change.ts#changeTaken` for whether the view takes a choice.
- The broad gate was not run; it is the orchestrator's.
