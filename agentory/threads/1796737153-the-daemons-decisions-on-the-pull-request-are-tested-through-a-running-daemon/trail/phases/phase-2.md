# Phase 2: 1796737153-the-daemons-decisions-on-the-pull-request-are-tested-through-a-running-daemon

## What this phase found

The phase started from `d66a2576`, phase 1's last record commit. Its build commit is `4b744d88` (the split and the cases).

**The frame holds, with the departures below (read).** *Scope* items 2 to 6 hold for the watch, and so do A1 to A6, H1 and H2 for what the phase built. The chosen row of `frame/plan.md` *Alternatives considered* on the two modules is built as stated for `pull-request-watch.ts`. G6's thirteen rows of phase 2 hold as sorted, and G5's rows hold as split and kept.

### The split

**`apps/desktop/src/daemon/pull-request-watch.ts` holds the watch's decisions, and `PullRequestSubject` calls them where it judged before.**

- `watches` and `watchedNow` decide which work items a turn reads, and `owesMerge` whether a work item owes Owlery a merge. The subject's private `watched` and `watchedNow` stay as one-line calls of them, so the citations of those two names in the subject's comments still hold.
- `rewriteOf` decides whether a read rewrites the body for GitHub's head, and gives the branch and the directory the body is composed from.
- `mergeChosen` decides whether the person chose the merge, from the stored route, before the reads it gates.
- `unreadBeforeMerge` counts what the person has still to read or take. It replaces `PullRequestSubject.unreadOf` and the count of the steps marked taken that stood beside it.
- `mergeTurn` decides what a read does with `mergeOwed`'s answer and the merge asked before at the same head and checks.
- `mergeRefusedSays` is the hold a merge that did not go through leaves.

The subject keeps every read of git and `gh`, the try around the merge's reads that logs a failed read and holds nothing (G3 item 4), the routing's gate before the reads (G5), the second read of the head with `mergeWaits` (G3 item 3), the call of `gh pr merge`, the record of each merge asked, every store and log, in their order.

**The directory a rewrite needs is handed to `rewriteOf` as a function, which it calls only after every other condition holds (a choice under the `left to the build` row on the functions' shape).** The subject read the directory only after those conditions, and a read before them would read the worktree for a pull request it rewrites no body of. The other reads the watch's decisions take are reads of the daemon's maps and the clock. `watches` and `owesMerge` take those through `WatchReads` as functions, so a case can note that an archived work item reads nothing of the chains, and that an open pull request reads nothing of the branch. `rewriteOf` and `unreadBeforeMerge` take them as values, since no other condition gates them and none writes anything. The grounds are `frame/plan.md` *Alternatives considered*, the failure scenario of the chosen row, and `frame/design.md` G3 item 7.

**`readPullRequest` now calls `followHead` at each read, and `rewriteOf` holds the condition that stood before the call (`readPullRequest` line 385 at `545e37ce`).** G5 splits line 385 with `followHead`'s lines 421 to 423, as one decision. Before the call, the condition read `viewed.state` and `before.pushed`. `rewriteOf` reads `read.state` and `read.pushed` in their place. `read` takes `state` and `head` from `viewed`, and `pushed` from `before`, since `gh pr view`'s answer holds no `pushed`. So the two are the same values (read: `github.ts#Viewed` at `4b744d88`). `followHead` now reads the daemon's two maps and the clock at each read, where it read them only after that condition before. None of those reads writes anything.

**Titles (the `left to the build` row on titles).** The four cut cases of `chain-pull-request.test.ts` take titles that name only what stays in them. H1 names each by its old opening words, and by its new opening words in the `Stands in` cell.

### H1: the sorting record of the part

#### `apps/desktop/test/daemon-open-pull-request.test.ts`

| Case | Sort | Stands in | Function | Grounds |
|---|---|---|---|---|
| "has the watch rewrite no body where" | moved | `pull-request-watch.test.ts` (`logic`) | `apps/desktop/src/daemon/pull-request-watch.ts#rewriteOf` | The call "rewrites no body of a pull request it read closed or merged at a cleared head the person pushed, and reads no directory" holds it. The rewrite's arms end to end stay in "has the watch rewrite the body of a pull request the press opened" and the two cases of a failed rewrite. |

#### `apps/desktop/test/chain-pull-request.test.ts`

| Case | Sort | Stands in | Function | Grounds |
|---|---|---|---|---|
| "pushes the head the stage checked," | kept | `chain-pull-request.test.ts` (`daemon`) | - | G3 item 1. |
| "writes the back of the inspection" | kept | `chain-pull-request.test.ts` (`daemon`) | - | It compares the body the stage sends with what `readBackRecords` and `readLedger` give the window, two paths of the running daemon. |
| "updates the open pull request of" | kept | `chain-pull-request.test.ts` (`daemon`) | - | G3 item 2. The body over a person's lines is `withInspectionSection`'s and `withBackSection`'s (G4). |
| "runs no stage and calls no" | kept | `chain-pull-request.test.ts` (`daemon`) | - | Its decision is `pullRequestOwed`, a case already (G4). The case is that arm end to end. |
| "pushes nothing more and calls gh" | kept | `chain-pull-request.test.ts` (`daemon`) | - | Its decision stands in `runChain` and `stepOwed`, part 11's (#1059, `frame/questions.md` Q1). |
| "stops the chain where gh fails" | kept | `chain-pull-request.test.ts` (`daemon`) | - | `gh`'s sentences are `sendHead`'s (G4). The case is the refused arm of an answer of `gh` end to end. |
| "stops the stage, pushes nothing and" | kept | `chain-pull-request.test.ts` (`daemon`) | - | G3 item 1. |
| "holds the merge the person delegated" | cut | `chain-pull-request.test.ts` (`daemon`), now "merges nothing the person delegated while the commit"; `pull-request-watch.test.ts` (`logic`) | `apps/desktop/src/daemon/pull-request-watch.ts#unreadBeforeMerge` | The calls hold the counts of a heavy decision unread, of one the look holds, of a step left and of a step marked taken that the record at the head does not hold taken. What stays: no merge while the mark's commit is held, the inspection and the stage again once it lands, and the merge at the head they pushed once the look holds the decision. The case drops the two waits for the hold's sentence and the assertion that the step holds the merge after the look. |
| "makes no merge where git cannot" | kept | `chain-pull-request.test.ts` (`daemon`) | - | G3 item 4. |
| "says on the pull request why" | cut | `chain-pull-request.test.ts` (`daemon`), now "keeps on the pull request the hold of a merge GitHub refused"; `pull-request-watch.test.ts` (`logic`) | `apps/desktop/src/daemon/pull-request-watch.ts#mergeTurn`, `#mergeRefusedSays` | The hold into another base is `mergeOwed`'s (G4). The calls hold the refused merge's sentence and the ask only once the head or the checks changed. What stays: one `gh pr merge` at the head with `--match-head-commit` across the reads, the refused merge's hold kept across them, a second merge after the checks change, and the hold cleared once it went through (G3 item 7). The case drops the wait for the base's hold, and builds the hold it waits for with `mergeRefusedSays` from `gh`'s line. |
| "merges nothing from the person's change" | cut | `chain-pull-request.test.ts` (`daemon`), title kept to its first clause; `pull-request-watch.test.ts` (`logic`) | `apps/desktop/src/daemon/pull-request-watch.ts#mergeChosen`, `#watches` | The calls hold the person's choice read from the stored route, and the open pull request read whatever the route. `mergeOwed`'s hold where the person did not choose the merge stood in `pull-request.test.ts` at `4b744d88`, and stands in `pull-request-owed.test.ts` since the merge of the base at `a714003f` brought #1043. What stays: no merge across the watch's reads while the change's commit is held, the head unmoved, its commit once the hook is gone, and no `gh pr close` and no merge across the reads after it. The case drops the wait for the base's hold, the wait for the sentence where the person did not choose the merge, and the stored state `open` after the change. |
| "makes no merge where a commit" | cut | `chain-pull-request.test.ts` (`daemon`), now "commits at once the person's change in the work item's view to the merge"; `pull-request-watch.test.ts` (`logic`) | `apps/desktop/src/daemon/pull-request-watch.ts#mergeChosen`, `#watches` | The hold where the routing at the head answers `Owlery` and the stored route is not the merge is `mergeChosen`'s with `mergeOwed`'s, and it stays end to end in "sends no merge while the person's change of the route to the merge is stored", which this phase did not change. No read of a running chain's pull request is `watches`'. What stays: the change committed at the message, the chain started again, no merge while it runs, and the merge at the head it cleared. The case drops the three reads of the watch before the change, the assertion of no merge across them and the sentence of the hold. |

The phase sorts 1 `moved`, 4 `cut` and 8 `kept`, as G6's rows for phase 2 do.

### Seen red and mutation

- **`pull-request-watch.test.ts` cannot run against the code before the change.** The module does not exist at `d66a2576`, so every case fails at the import and none on its guard. Each guard of the module was taken out once instead.
- **46 mutants, one for each guard of the module, each red (executed).** The guards were listed by taking `pull-request-watch.ts` apart condition by condition, read by read and sentence by sentence. The run at `4b744d88` was `agentic mutate src/daemon/pull-request-watch.ts --cwd <apps/desktop> --replace … (46 pairs) --tests "node scripts/test-in-electron.mjs test/pull-request-watch.test.ts --bail=1"`. It ran from a script under the crafter's scratch folder that passes the pairs as one argument list. It printed `agentic mutate: 46 mutants, 46 red, 0 SURVIVED, 0 with no verdict (85.1s)`. The mutants are:
  - in `mergeChosen` and `owesMerge`: the stored route's merge, the person's choice, the routing the branch's reading found, and the branch read before the person's choice;
  - in `watches`: the archived work item, the chain that runs, the open pull request, a stored pull request that is not open, no branch, no merge owed, the archived work item read after the chain, the branch read before the open pull request, and the branch read before its own check;
  - in `watchedNow`: every work item while a client is connected, only those owing a merge while none is, and only those it watches;
  - in `rewriteOf`: the open pull request, the head the daemon sent, no branch, the reading at another head, an inspection that is not cleared, a failed rewrite at another head, the rest wait's bound and the rest wait, no directory, and the directory read before the other checks;
  - in `unreadBeforeMerge`: the decisions the look holds, the look of another work item, a decision that no longer stands decided, a decision that is not heavy, one the look holds, a step left, the steps marked taken, no record in the worktree, and the record at the head;
  - in `mergeTurn`: `mergeOwed`'s hold, the count of the checks, the checks and the head in what was asked, the hold the earlier merge left, the earlier merge at the same head and checks, and the method;
  - in `mergeRefusedSays`: the trim of `gh`'s full stops, an error's message in place of its `String`, Owlery's words, and the full stop at its end.
- **The failing line of the five mutants of an order was read (executed), each a single `agentic mutate` run of that mutant alone with the same `--tests`.**
  - The branch read before the person's choice fails "owes a merge the person chose without reading the branch" on `[ 'reading 7' ]` against `[]`.
  - The archived work item read after the chain fails "reads no work item that is archived, before it asks whether its chain runs" on `[ 'chainRuns 7' ]` against `[]`.
  - The branch read before the open pull request fails "reads an open pull request … without asking whether it owes a merge" on `[ 'chainRuns 7', 'reading 7' ]` against `[ 'chainRuns 7' ]`.
  - The branch read before its own check fails "… asks nothing of the branch where it has none" on the same two lists.
  - The directory read before the other checks fails "rewrites an open pull request at a head the person pushed …" on two reads of the directory against one.

  The other 41 were read by their verdict line alone, which names no case.
- **No mutant of the merge's decisions survived `pull-request-watch.test.ts`, so no mutant ran against another file.** `frame/plan.md` phase 2's *Verified by* cell asks for that run only where one survives.
- **What no mutant took out (read).**
  - No line of `daemon-pull-request.ts` was mutated. The phase left the subject's wiring of each read into the functions to the daemon's cases, which passed at `4b744d88`, and ran no mutant of it. Round 1's probes ran one for each read (`trail/rounds/round-1.md` *Probes*). Each went red: `lastLook`, the record's text and the record at the head into `unreadBeforeMerge`, `follows` and `prRestPollMs` into `rewriteOf`, and `mergeAsks` into `mergeTurn`. The wiring of `recordsRead` into `unreadBeforeMerge` was held by no case at `4b744d88`: its mutant `read: undefined` survived (round 1, finding 2). The fix pass of round 1 adds the case that holds it.
  - The subject's `this.clients.size > 0`, handed to `watchedNow` as `connected`, was not mutated.
  - After the cut, no case of `chain-pull-request.test.ts` holds a delegated merge end to end while a heavy decision stands unread, or while a step stands left before the person marks it. `unreadBeforeMerge`'s cases count each, `mergeOwed`'s case, in `pull-request.test.ts` at `4b744d88` and in `pull-request-owed.test.ts` since the merge of the base at `a714003f`, holds the merge on a count, and the subject's wiring of the look and of the record's text, in the worktree and at the head, into the count is held end to end by the merge that waits for the look and for the mark's commit.

### H2: the time of each test file the phase changed (executed)

Each file ran alone with `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`, at `d66a2576` before and at `4b744d88` after. The time is the reporter's line for the file. The load is `sysctl -n vm.loadavg`'s 1-minute figure, read just before each run. It is a figure only, and no run waited on it.

| File | Load before | Before, s | Load after | After, s | Tests before, after |
|---|---|---|---|---|---|
| `chain-pull-request.test.ts` | 2.18 | 57.8 | 12.94 | 89.4 | 23, 23 |
| `daemon-open-pull-request.test.ts` | 2.72 | 18.9 | 15.96 | 22.7 | 12, 11 |
| `pull-request-watch.test.ts` (new) | - | - | 14.78 | 0.1 | -, 23 |

The time of each of the four cut cases, before and after, in ms: "holds the merge the person delegated" 6465 and 6249; "says on the pull request why" 3374 and 4130; "merges nothing from the person's change" 3552 and 4578; "makes no merge where a commit" 3701 and 4430. The cases the phase did not touch took about twice their time before, as "pushes nothing more and calls gh" did, 5015 and 10140.

| Source file | Lines at `d66a2576` | Lines at `4b744d88` |
|---|---|---|
| `apps/desktop/src/daemon/daemon-pull-request.ts` | 579 | 543 |
| `apps/desktop/src/daemon/pull-request-watch.ts` (new) | - | 179 |
| `apps/desktop/test/chain-pull-request.test.ts` | 761 | 751 |
| `apps/desktop/test/daemon-open-pull-request.test.ts` | 388 | 376 |
| `apps/desktop/test/pull-request-watch.test.ts` (new) | - | 211 |

Each changed daemon file ran longer after, under a load five to six times the load before, and so did every case the phase did not touch. So this run shows no saving and no cost of the phase, and the phase claims neither. Each cut case ran about as long after as before while the untouched cases doubled. That suggests the cut shortened them, and these runs cannot measure by how much. `chain-pull-request.test.ts` ran 57.8 s alone before, against the daemon layer's budget of 60 s a file, and the reporter named it past its budget in each run after, alone and in the listed run.

### Runs of the phase (executed)

Each ran in the launcher's turn, in `apps/desktop`, unless the line names the repository's top.

- `node apps/desktop/scripts/tests-reading.mjs` over the five paths `4b744d88` changed names 151 test files: 6 of `logic`, 9 of `process`, 60 of `daemon`, 32 of `pty` and 44 of `app`. They are phase 1's 151, with `pull-request-watch.test.ts` in place of `pull-request-press.test.ts`. The 107 files outside `app`, with `layers.test.ts` and `reach-guard.test.ts`, ran together at `4b744d88` under loads of 28.83 before and 11.03 after: `node scripts/test-in-electron.mjs <109 files>`, exit 0, 109 files and 1,089 tests passed. The reporter named `chain-judgments.test.ts` (87.5 s) and `chain-pull-request.test.ts` (82.6 s) past the daemon layer's budget of 60 s. The 109 include:
  - the files of G3 items 1 to 4 and 7: `chain-pull-request.test.ts`, `pull-request.test.ts`, `pull-request-send-head.test.ts` and `daemon-pull-request.test.ts`;
  - `daemon-open-pull-request.test.ts`, `daemon-open-pull-request-pane.test.ts`, `pull-request-press.test.ts` and `pull-request-watch.test.ts`;
  - `citations.test.ts` and `file-sizes.test.ts`.

  On the real path, the cases of G3 items 1 to 4 and 7 passed in that run. "sends no merge while the person's change" and "sends no merge from a read of the watch", which this phase did not change, are among them. Each starts a `Daemon` on a real repository with a bare remote, which a stand-in `gh` answers in place of GitHub. The 44 built-app files did not run (`gaps.md` *Not verified*).
- Each changed or added test file alone, before and after (H2), each passed. `pull-request-watch.test.ts` ran in the project `logic`, under that layer's guard (A2).
- The two changed `daemon` files ran slowed at `4b744d88`, with `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/<file>`. `chain-pull-request.test.ts` passed 23 tests in 227.1 s, under a load of 14.78 at its start. `daemon-open-pull-request.test.ts` passed 11 tests in 60.5 s, under a load of 13.19. The reporter named each past the budget of 60 s a file, and both runs exited 0. The slowed files were not run at `d66a2576`, so no record says how near the budget they stood before.
- `pnpm run typecheck` exited 0 at `4b744d88`.
- `node apps/desktop/scripts/citations.mjs`, run from the repository's top, exited 0 at `4b744d88`: "Each citation of a unit names a file that declares it."
- `node scripts/file-sizes-notice.mjs --grew d66a2576`, from the top, printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines.
- The broad gate was not run; it is the orchestrator's.

### Departures from the frame, and a gap

- **`frame/plan.md` phase 2's *Verified by* cell is "As phase 1", whose command is `node scripts/citations.mjs` in `apps/desktop`.** The phase took it as `node apps/desktop/scripts/citations.mjs` from the top, the form the spawn named and phase 1's record gives the grounds of.
- **A gap of the frame: the `check:` line of `docs/architecture.md`'s rule opening **A review that does not converge** (line 451 at `d66a2576`), with its `.ko.md` line, names `chain-pull-request.test.ts` and neither `pull-request-watch.test.ts` nor `pull-request.test.ts`.** The rule says a delegated merge waits until the person's look holds a deferred finding's `heavy:` line, and that a `follow-up` finding's step holds it until the person marks the step taken. The cut of "holds the merge the person delegated" took out the two end-to-end assertions of those holds before the look and before the mark. The case keeps the merge that waits for the look and for the mark's commit. The counts are `unreadBeforeMerge`'s, in `pull-request-watch.test.ts`, and the hold on a count is `mergeOwed`'s, in `pull-request.test.ts` at `4b744d88` and in `pull-request-owed.test.ts` since the merge of the base at `a714003f`. G9 and `## Rule changes` read line 418 alone for this phase. Whether line 451 takes `pull-request-watch.test.ts` is the framer's to decide. It joins the fold that phase 1's leftovers wait for.
- **G3 item 7's first order is confirmed unpinned (read).** No case asserts that `gh repo view` is absent where a work item owes a merge and the routing at the head does not answer `Merge | Owlery`. `grep -n '"repo"\|repo view' apps/desktop/test/*.test.ts` at `4b744d88` lists the watch's lines in `chain-pull-request.test.ts` alone: the stand-in's answers to `repo`, and one list of calls that holds `repo view`, in a case whose routing answers `Owlery`. Its other lines are other subjects': the merge press, the shared repository's dialog, the publish mark, the screenshots and `repositoryFacts` itself. None asserts the watch's call absent. The phase keeps the gate in the subject, as G5 does, and `gaps.md` *Not done* names the order.
- ***Scope* item 2 says the subject keeps every read.** As in phase 1, each read is still the subject's, written over its own state, git, the worktree or the store. `rewriteOf` now makes the read of the directory, at the same point and under the same checks, and its cases hold that order.
