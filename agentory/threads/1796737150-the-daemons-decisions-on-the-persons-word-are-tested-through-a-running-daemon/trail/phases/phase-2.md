# Phase 2: 1796737150-the-daemons-decisions-on-the-persons-word-are-tested-through-a-running-daemon

## What this phase found

The phase started from `778a5238`, phase 1's last commit. Its build commits are `d6ce7f57`, the split with its `logic` cases, and `c611b9c2`, the cut of the daemon's cases.

**The frame holds, with the departures below (read).** *Scope* items 4, 5, 6, 7 and 9 hold for what the phase built, and so do A1 to A6 for phase 2. Every `chosen` row of `frame/plan.md` *Alternatives considered* that phase 2 meets is built as stated: the decisions stand in `word-commit.ts`, a module of their own, `WordSubject.commitOwed` calls them where it decided before, and `routingOwed`, `inWorktree`, `readOwedAt`, `wordOwedOf` and `armWordPass` keep their names and signatures. *Scope*, Out holds: `passWords`, `readOwed`, `routingOwed`'s comparison, the log of a failed commit and the chain's start after a step taken stay in their methods, unchanged. The departures are three sorts of G5 that the bodies overturn or narrow, each in *Departures from the frame* below.

### The split

**`apps/desktop/src/daemon/word-commit.ts` holds what the commit of the person's words decides at its turn, and `WordSubject.commitOwed` calls it where it decided before.** The decisions are `wordTurnOpens` (the work item the turn reads what is owed of, or nothing for a work item the store does not hold, an archived one, and one nothing starts in), `wordTurn` (once the record was read: nothing where nothing is owed or the work item has no directory or no branch, the words held where its chain runs or a session of it works, or the commit due), `wordCommit` (the paths, the subject and the trailer, once git has said whether the routing is owed) and `wordSubject`, which moved from `daemon-word.ts`, as `frame/design.md` *Removes* names.

**Each decision takes what the subject read, and a read the subject took after a check is handed as a function** (a choice of the `left to the build` row on the functions' shape, as phase 1 and `route-change.ts` took it). `wordTurnOpens` asks `whyNoRun` only of a work item the store holds that is not archived, and `wordTurn` reads what runs only where something is owed and the work item has a directory and a branch, as `commitOwed` read them before. The directory is read after `readOwed`'s await and handed as a value, since `commitOwed` read it there whatever the reading gave. The grounds are `frame/plan.md` *Alternatives considered*, the failure scenario of the chosen row on `word-taken.ts` and `word-commit.ts`.

**`wordTurn` hands back the reading it was given, so the subject reads the owed words and the record's text from the `due` arm** (the same row). `commitOwed` used `read.words` for the subject and the chain's start, and `read.text` for the failed try. Without the reading in the `due` arm, the subject would need a fallback for a reading the type no longer narrows, an arm no input reaches.

**`wordCommit`'s paths are typed `[string, ...string[]]`**, the type `worktree-stands.ts#commitPaths` asks for, so the record's path always leads.

**What else the phase changed.** `daemon-word.ts` lost the imports of `basename` and `ROUTING_TRAILER`, which only the moved lines used. Its header comment and `commitOwed`'s docstring name `word-commit.ts` and its functions, and `chain/record-names.ts` cites `word-commit.ts#wordSubject` (*Scope* item 9). The header comments of `daemon-word.test.ts` and `daemon-word-panes.test.ts` name `word-commit.test.ts`. The other files of `apps/desktop/src` that cite a unit of `daemon-word.ts` cite a unit this phase keeps: `git grep -n "daemon-word.ts#" -- apps/desktop/src` at `22b6c30c` names `chain/routing.ts`, `daemon-chain-stage.ts`, `daemon-chain-start.ts`, `daemon-line-comments.ts`, `daemon-reads.ts`, `daemon-route.ts`, `daemon-work-items.ts`, `word-commit.ts` and `word-taken.ts`, and `node apps/desktop/scripts/citations.mjs` from the top finds each unit declared (*Runs of the phase*).

### H1: the sorting record of the phase

#### `apps/desktop/test/daemon-word.test.ts`

| Case | Sort | Stands in | Function | Grounds |
|---|---|---|---|---|
| "commits a step the person marked taken" | cut | `daemon-word.test.ts` (`daemon`); `word-commit.test.ts` (`logic`) | `apps/desktop/src/daemon/word-commit.ts#wordSubject` | The subject that names one step, and the person's word for two steps, a step beside an answer and a step with the routing, are calls; the refusal of an id that names no step is `decision-record-text.ts#withStepTaken`'s, whose case asserts that sentence (`decision-record-text.test.ts`, line 539). What stays is the step's commit end to end, `done`, the commit of the record alone and the inbox that carries the step taken, with the refusal of a step taken already as the one refused arm end to end. |
| "commits nothing where the worktree leaves its branch" | kept | `daemon-word.test.ts` (`daemon`) | - | It pins the commit queue and git's check at the commit's turn (G3, the fifth row). |
| "leaves the record written and not committed while the work item's chain is running" | kept | `daemon-word.test.ts` (`daemon`) | - | The hold is `word-commit.ts#wordTurn` over `tryHeld`, a call, but the case holds the pass's commit once the chain has stopped, across the daemon's timer. |
| "says in the log why a record that git ignores" | kept | `daemon-word.test.ts` (`daemon`) | - | The refusal is git's, which `commitPaths` reaches; the log's condition stays in `commitOwed`. The case is git's refusal carried to the log end to end. |
| "commits the routing a batch's answer rewrote" | cut | `daemon-word.test.ts` (`daemon`); `word-commit.test.ts` (`logic`), `word-taken.test.ts` (`logic`) | `apps/desktop/src/daemon/word-commit.ts#wordCommit`, `#wordSubject`; `apps/desktop/src/daemon/word-taken.ts#routeRewrite` | The paths and the subject with the routing and without it are calls, and so is the routing's rewritten `Review` row, `routeRewrite`'s, whose assertion left the case. What stays is one commit of the two files after a failed commit is tried again, and the routing no commit holds left out of the second work item's commit, which `routingOwed` reads from git. A mutant that hands `wordCommit` the routing as not owed fails this case (*H3*). |
| "says a word waits for nothing while" | kept | `daemon-word.test.ts` (`daemon`) | - | The lists sent while the try's `git commit` is held are the daemon's messages across the commit's await. |

#### `apps/desktop/test/daemon-word-panes.test.ts`

| Case | Sort | Stands in | Function | Grounds |
|---|---|---|---|---|
| "leaves the record written and not committed while a headless session" | kept | `daemon-word-panes.test.ts` (`pty`) | - | The hold by a headless session and by a pane, and the commit once each stops, are the daemon's order across sessions and its timer. |
| "makes no commit of a word left for a working pane" | kept | `daemon-word-panes.test.ts` (`pty`) | - | That the turn commits nothing where a commit made meanwhile carried the word is `wordTurn`'s `none` arm, a call; the case holds that no `git add` runs at twenty turns of the pass after the pane's turn ends, across the daemon's timer. |
| "names the commit of a reversal and an answer" | moved | `word-commit.test.ts` (`logic`) | `apps/desktop/src/daemon/word-commit.ts#wordSubject` | The subject of a reversal and an answer owed together is a call. That one commit carries several words written while the turn waited is held by `daemon-word.test.ts` "makes the commits of one worktree one after another", whose second commit carries two reversals; that a word waits for a working pane and is committed once its turn ends is held by this file's first case; and that an answer is committed is held by `daemon-word.test.ts` "commits a reversal where no session of the work item is working". |

### Departures from the frame

- **G5 sorts "names the commit of a reversal and an answer" `cut`; the body makes it `moved`** (above). What G5 keeps of it, one commit that carries both once the pane's turn ends, is two facts that two kept cases already hold, so the case started a pane for the subject alone.
- **G5's grounds for "commits a step the person marked taken" keep no refusal; the case keeps the refusal of a step taken already.** `docs/testing.md` *A case that only reads an input is a call* keeps one case end to end for each arm, the input taken and the input refused, and `markStepTaken`'s answer of a refusal has no other daemon case (`git grep -n markStepTaken apps/desktop/test` at `c611b9c2` names this file and `chain-pull-request.test.ts`, whose step is taken).
- **The cut of "commits the routing a batch's answer rewrote" removes one assertion, the routing's rewritten row, and keeps the commit's subject in its `newest` assertion.** A kept or cut case that asserts a commit end to end asserts it whole, subject among it, as every kept case of the two files does; the subject's arms are the calls of `word-commit.test.ts`, and no daemon case is added or kept for an arm alone.
- **The cut titles name only what stays, and the cases keep their places** (a choice under the `left to the build` row on titles): the step's title drops the id that names no step. The routing case's title states what stays already.

### Seen red and mutation (H3)

Every run below took its test files with `--bail=1` in `--tests`, in `apps/desktop`, and the files named are the only files each mutant ran against. The scripts that build each command stand in the crafter's scratch folder.

- **`word-commit.ts`, 25 mutants** (`mutants_word_commit.py`), at `d6ce7f57`, against `test/word-commit.test.ts`: `25 mutants, 25 red, 0 SURVIVED`. They take out each clause of each of `wordSubject`'s three conditions and its `routed` choice of the answers' subject; in `wordTurnOpens`, the archived check, the ask of `whyNoRun`, the store's absence, and the order that asks `whyNoRun` before the archived check; in `wordTurn`, each of the three checks of `none`, the hold whole, and the hold read as the route's, which a pane's stage holds; in `wordCommit`, the routing's path, the order of the two paths, the `routed` handed to the subject and the directory's name in the trailer; and the branch of the `due` arm. These are the cases' red: each was written beside the module it calls, which no earlier tree held.
- **Guards of `word-commit.ts` no mutant took out (read):** `only !== undefined` and `step !== undefined` in `wordSubject`, which hold the type and no input reaches, since a length of one gives a first entry.
- **`daemon-word.ts`, 9 mutants** (`mutants_daemon_word.py`), at `c611b9c2`, against `test/daemon-word.test.ts` and `test/daemon-word-panes.test.ts`: `9 mutants, 5 red, 4 SURVIVED`. The red take out the lists sent where the words are held, what runs handed to `wordTurn`, the routing's ask of git (`routingOwed`) handed to `wordCommit` as not owed, which "commits the routing a batch's answer rewrote" fails, the commit's subject and its trailer.
- **The four survivors, run again over the 92 files of the layers `daemon` and `pty` that `node apps/desktop/scripts/tests-reading.mjs apps/desktop/src/daemon/daemon-word.ts` lists** (`mutants_daemon_word_survivors.py`, at `c611b9c2`, its baseline passing those 92 files in 349 s): `4 mutants, 0 red, 4 SURVIVED`. They are `commitOwed`'s return where `wordTurnOpens` gives nothing, `whyNoRun` handed to `wordTurnOpens` as always null, the lists sent where `wordTurn` gives `none`, and the record's text handed to `word-tries.ts#triedAgain` as empty. Each is a line `778a5238` held in its own words (`if (!held || held.item.archivedAt !== null || this.whyNoRun(workItemId) !== null) return;`, `return told();` and `text: read.text`), which the phase rewired to call the new functions and did not change. The phase ran no mutant at `778a5238`, so that these lines failed no case there too is read from their text, not run. `gaps.md` *Not done* gives why no daemon case is added.
- **The daemon's moved and cut cases add no behaviour.** The parts that stay ran with what they assert unchanged at `778a5238`'s code and at HEAD (*Runs of the phase*).

### H2: the time of each test file the phase changed (executed)

Each file ran alone, with `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`, at `778a5238` before the change and at `c611b9c2` after it. The time is the reporter's line for the file. The load is `sysctl -n vm.loadavg`'s 1-minute figure, read just before each run, a figure only; no run waited on it. The runs after came once the 92-file mutant run had ended, and the loads after stand about four times the loads before.

| File | Load before | Before, s | Load after | After, s |
|---|---|---|---|---|
| `daemon-word.test.ts` | 2.65 | 12.12 (20 tests) | 10.22 | 14.04 (20 tests) |
| `daemon-word-panes.test.ts` | 2.54 | 5.13 (5 tests) | 11.41 | 6.32 (4 tests) |
| `word-commit.test.ts` (new) | - | - | 11.68 | 0.01 (9 tests) |

| Source file | Lines at `778a5238` | Lines at `c611b9c2` |
|---|---|---|
| `apps/desktop/src/daemon/daemon-word.ts` | 641 | 633 |
| `apps/desktop/src/daemon/word-commit.ts` (new) | - | 66 |

The times after stand above the times before, under loads four times as high, so this pair of runs shows no saving and no loss, and the phase claims none. One case that started a pane left `daemon-word-panes.test.ts`; the case each other file holds starts a daemon as before.

### Runs of the phase (executed)

Each ran in the launcher's turn, in `apps/desktop`, unless it says otherwise.
- `node apps/desktop/scripts/tests-reading.mjs` over the six paths the phase changed (`git diff --name-only 778a5238 c611b9c2`) names 207 test files: 28 of `logic`, 43 of `process`, 60 of `daemon`, 32 of `pty` and 44 of `app`, as each file's first line names its layer. `chain/record-names.ts` is what most `logic` and `process` files read. The 163 files outside `app`, with `layers.test.ts` and `reach-guard.test.ts`, which hold the layers' heads and the guard of `logic`, ran together at `c611b9c2`, under loads of 15.57 before and 9.82 after: `node scripts/test-in-electron.mjs <165 files>`, exit 0, `Test Files 165 passed (165)`, `Tests 1946 passed (1946)`. `word-commit.test.ts`, `word-taken.test.ts`, `route-change.test.ts`, `citations.test.ts`, `file-sizes.test.ts`, `daemon-word.test.ts`, `daemon-word-panes.test.ts`, `daemon-word-questions.test.ts` and `daemon-route-commit-panes.test.ts` are among them. The 44 built-app files did not run (`gaps.md` *Not verified*).
- The cases *Scope* item 7 names, before any test file changed: `daemon-word.test.ts`, `daemon-word-panes.test.ts` and `daemon-route-commit-panes.test.ts` as `778a5238` holds them, against the split's code at `d6ce7f57`: exit 0, `Tests 32 passed`. The two cut files as `c611b9c2` holds them, with `daemon-word.ts` and `chain/record-names.ts` restored to `778a5238` through a scratch index (contract rule 22), `word-commit.ts` standing unread beside them: exit 0, 20 and 4 tests passed. At `c611b9c2` they passed in the run above.
- Each changed or added test file alone, before and after (H2): each passed.
- The changed files of the layers `daemon` and `pty`, slowed, at `c611b9c2`: `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-word.test.ts`, 20 tests in 31.3 s, passed; the same of `test/daemon-word-panes.test.ts`, 4 tests in 9.4 s, passed.
- `pnpm run typecheck` exited 0 at `c611b9c2`. `pnpm exec tsc --noEmit --noUnusedLocals` names no unused name in the files the phase changed but `commitFile` and `stopping` in `daemon-word.test.ts`, which `778a5238` leaves unused too; the phase left them as they stood.
- `node apps/desktop/scripts/citations.mjs` from the repository's top exited 0 at `c611b9c2`: "Each citation of a unit names a file that declares it." The form in `apps/desktop` was not run: it names files outside any change (#1069, and `trail/phases/phase-1.md` *Departures from the frame*).
- `node scripts/file-sizes-notice.mjs --grew 778a5238` from the top named no file past the guide.
- `frame/design.md` `## Rule changes`: the phase changes no document, and the operations that name `word-commit.test.ts` wait for the settle (`gaps.md` *Not verified*).
- The broad gate was not run; it is the orchestrator's.
