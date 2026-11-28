# Review round 2: 1795860148-the-suite-is-layered-and-each-case-is-cheap

```iadd
target: e2053795, fixes c2c9d796..e2053795
```

This is a verifying round. Its code is `git diff c2c9d796..e2053795`, which holds the fix commits `0286261c`, `cf6bf721` and `76b2a17d`, the orchestrator's `c1d3bdb1` and `e2053795`, and the record commits `ef69d0e4` and `a784e463`. The range holds no merge. The worktree of the branch stood clean at `e2053795` before this record. This round read `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md` and `pr.md` whole at the target. It read `trail/phases/phase-6.md` whole and the other phase records for the coordinates the findings name. No `pr.<lang>.md` stands, since the pull request's language is English. `<scratch>` is the session's scratchpad folder, and this round's scratch folder is `<scratch>/1795860148-the-suite-is-layered-and-each-case-is-cheap/round-2`. Every test run used `ELECTRON_OVERRIDE_DIST_PATH` naming the main checkout's Electron, as `/Users/x/Documents/GitHub/owlery/node_modules/.pnpm/electron@45.3.3/node_modules/electron/dist/Electron.app/Contents/MacOS`, with one command at a time.

Carried from round 1 as coordinates, and not re-established here: the commit `76a3fcb1` of whole run M3 (`<scratch>/200/m3-meta.txt`, which `suite-times.md:28` also names), and phase 5's first commit after it (`trail/phases/phase-5.md:5`). Re-established at the target: the launcher's git folder (`apps/desktop/scripts/test-in-electron.mjs:57-63`), the passing states of `check` (`.github/workflows/check.yml`, the step's `case` lines), the documents' leg, the listing of the `check:` targets and the gate's decision, which *Probes* holds. Round 1's verdicts on code outside the fix diff, such as the stand-ins, the worlds, `chain_check.py` and the gate, are outside this round's bound and are not repeated here.

## Findings

### 1. Three `check:` lines still lack a split chain file whose case asserts the rule's fact, and two cells of phase 6's table rest on other grounds than the line

```iadd
severity: should
location: `docs/architecture.md:293`, `docs/architecture.ko.md:293`, `docs/architecture.md:323`, `docs/architecture.ko.md:323`, `docs/product.md:78`, `docs/product.ko.md:78`, `agentory/threads/1795860148-the-suite-is-layered-and-each-case-is-cheap/trail/phases/phase-6.md:25`, `agentory/threads/1795860148-the-suite-is-layered-and-each-case-is-cheap/trail/phases/phase-6.md:41`, `agentory/threads/1795860148-the-suite-is-layered-and-each-case-is-cheap/trail/phases/phase-6.md:52`, `agentory/threads/1795860148-the-suite-is-layered-and-each-case-is-cheap/trail/phases/phase-6.md:56`, `agentory/threads/1795860148-the-suite-is-layered-and-each-case-is-cheap/trail/phases/phase-6.md:71`, `agentory/threads/1795860148-the-suite-is-layered-and-each-case-is-cheap/trail/phases/phase-6.md:80`, `agentory/threads/1795860148-the-suite-is-layered-and-each-case-is-cheap/gaps.md:31`
evidence: executed `grep -n -E '^\s*(describe|it|test)(\.each\([^)]*\))?\(' <file>` over the nine split files (`round-2/titles.txt`), `python3 round-2/rules.py` (each `check:` line naming a split file with its rule's paragraph, `round-2/rules.txt`), `python3 round-2/coords.py` (the test line each coordinate of phase 6's table names, `round-2/coords.txt`), `grep -n -E '^\s*it\(' daemon-work-items.test.ts daemon-inbox.test.ts daemon-word.test.ts daemon.test.ts` for the account, the ledger, the queue, `readLists` and a commit's limit, and `git grep -n -i -w "seven\|46" -- agentory/threads/1795860148-the-suite-is-layered-and-each-case-is-cheap ':!*/rounds/*'` and `git grep -l agentEventFor -- apps/desktop/test`; read `apps/desktop/test/chain-gate.test.ts:87-133`, `apps/desktop/test/chain-inspection.test.ts:193-226`, `apps/desktop/test/chain-inspection.test.ts:228`, `apps/desktop/test/daemon.test.ts:85-98`, `apps/desktop/test/daemon.test.ts:254-264`, `apps/desktop/test/daemon.test.ts:368-375`, `apps/desktop/test/daemon.test.ts:996-1012`, `apps/desktop/test/daemon-inbox.test.ts:63`, `apps/desktop/test/daemon-inbox.test.ts:77`, `apps/desktop/test/daemon-work-items.test.ts:40`, `apps/desktop/test/daemon-work-items.test.ts:53`, `docs/architecture.md:292-293`, `docs/architecture.md:322-323`, `docs/architecture.md:340-341`, `docs/product.md:77-78`
reopens: round-1#1
```

Why it matters: a `check:` line tells the next session which files hold the cases of its rule, and `gaps.md:31` hands phase 6's table to the proofer and the inspector to read each line against. A change to one of these rules is checked against the files the line names, and a file that holds a case of it is missed. *Scope* item 14 asks that each line pointed at the split files name "each file that holds a case of its rule".

The close of round 1's finding 1 does not hold for the class. Line 48 now holds: it names `daemon.test.ts`, whose case at `daemon.test.ts:294` maps `StopFailure` (executed: `git grep -l agentEventFor -- apps/desktop/test` still prints that file alone). But the close says the pass read each of the 53 lines "against the cases of the nine files", and the table's criterion is that "a split file holds a case of a rule where the case asserts a fact the rule's paragraph states, as its outcome" (`phase-6.md:25`). By that criterion three lines still miss a file. One of them, line 293, is a unit `0286261c` changed.

- **`docs/architecture.md:293`, the inspection record, lacks `chain-gate.test.ts`.** The rule says "The inspected commit is the commit of the newest run of `trail/gate.md`". `chain-gate.test.ts:87`, whose title says "the inspector then clears that commit", asserts at `:131-132`, under the comment "Each inspection names the commit its gate passed on", that the `target:` lines of runs 1, 2 and 3 of `inspection.md` are the three commits the gate ran on. The table cites `chain-gate:87` for lines 259, 290, 341 and `iadd.md:144`, and not for 293.
- **`docs/architecture.md:323`, the orchestrator's two judgments, lacks `chain-inspection.test.ts`.** The rule says the daemon asks the orchestrator agent "what a stage's question is decided as, and the agent starts, orders and skips no stage". `chain-inspection.test.ts:193` "has the question of an undecided verdict ruled on by the orchestrator": the stages run inspection, ruling, gate, inspection, the ruling is committed as a decision `by: orchestrator`, and the daemon then runs the gate again. `chain-inspection.test.ts:228` parks the work item where the orchestrator cannot decide. The table rests line 323 on `chain-judgments:215` to `:494`, which holds the same ruling for a crafter's questions (`chain-judgments:331`) and a proofer's (`:379`).
- **`docs/product.md:78`, the inspection on the pull request, lacks `chain-gate.test.ts`.** The rule says an inspection is cleared "where nothing but the closing records differs between the inspected commit and that head, and a round read every commit that changed anything else", and that any other commit lapses it. `chain-gate.test.ts:87` asserts both end to end: a commit that the next commit takes back runs no gate and no inspection, a commit of the work item's directory that is no closing record "owes the gate and the inspection again and no round", and a change of a source file "owes a round, then the gate and the inspection". The table rests line 78 on `chain:126`, `:160`, `:175` and `:180`, the calls of the step owed that hold the same fact.

Two cells of the table rest on other grounds than their lines.

- **`docs/architecture.md:124`, `phase-6.md:41`.** The cell rests `daemon.test.ts` on `daemon:85`, `:254` and `:368`, "the account a pane and a headless session say they run under". Those cases assert a session survives its client, ends, or runs on the fake adapter, and `accountId: 0` is one key of the session object each one compares whole. `daemon-inbox.test.ts:63` (at `:77`) and `daemon-work-items.test.ts:40` (at `:53`) compare the same object with the same key, and the line names neither file. So the cell's grounds would put both files on the line. The case that does hold the rule's fact is `daemon:996`, whose kept entry holds `account: { id: 0, name: "System default" }`, "each entry of the cost ledger names the account its stage ran under". That case keeps `daemon.test.ts` on the line by itself.
- **`docs/iadd.md:144`, `phase-6.md:71`.** The cell opens "the seven invariants" and names cases for the first and the third to the seventh, and none for the second, "One commit". `chain:160`, `:175`, `:180` and `chain-gate:87` hold it. The line names those files already.

The method of this round was a whole read by title of the four chain files after `chain.test.ts` (`chain-judgments`, `chain-gate`, `chain-inspection`, `chain-pull-request`), against each line that named `chain.test.ts` before phase 6 and that leaves one of them out: lines 259, 290, 293, 323, 326, 335, 338, 341, 344, 347, 487 and `product.md:78`. Each title that states a sentence of the paragraph had its body read. The four daemon files were searched by the words of each rule: the account, the ledger, the queue, the disk, `readLists`, `refreshUsage`, `migrate` and a commit's limit. That part is a sample, and *Not judged* holds the rest. Two edges were read and are not findings: `chain-inspection:367` and `:397` start the step the records owe on a chain an earlier build stored, which line 335's sentence on reading the records also states, and the table gives it to the rename's rules; and `chain-gate:448`, `chain-inspection:276` hold that a block no commit holds leaves its stage owed, which line 341 names.

The lines, each replacing its line in both editions:

```text
docs/architecture.md:293 and docs/architecture.ko.md:293:
check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/chain-command.test.ts apps/desktop/test/inspection-records.test.ts apps/desktop/test/record-blocks.test.ts apps/desktop/test/pr-check.test.ts

docs/architecture.md:323 and docs/architecture.ko.md:323:
check: apps/desktop/test/role-bundle.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-inspection.test.ts

docs/product.md:78 and docs/product.ko.md:78:
check: apps/desktop/test/inspection-state.test.ts apps/desktop/test/pr-check.test.ts apps/desktop/test/view.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts
```

The record. `git grep -n -i -w "seven\|46"` over the work item's records, rounds aside, printed `phase-6.md:25` and `gaps.md:31` as the statements of the count of changed lines, and `phase-6.md:71` for the invariants. A count in other words escapes that search, so this is a sample, and the fix pass owes any other statement of the count it meets.

```markdown
phase-6.md:25, its last two sentences become:
Seven lines changed in round 1's fix pass, at `48`, `124`, `149`, `259` and `293` of `docs/architecture.md`, `docs/iadd.md:144` and `docs/product.md:38`, each with its twin, and round 2's fix pass changed `293` again, `323` and `docs/product.md:78`, each with its twin. The other lines name the files the read found. In the last column, `daemon:294` is the title line of a case in `apps/desktop/test/daemon.test.ts`, and so for each file's short name, at the fix pass's commit.

phase-6.md:41, the row of line 124, its last two cells:
| `daemon.test.ts`, `daemon-word.test.ts` | daemon:996, the account each ledger entry names; daemon-word:1113 to :1400. The account of a listed session, which daemon:85, :254 and :368 compare as one key of the session's shape, daemon-inbox:63 and daemon-work-items:40 compare alike, so it is no case of this rule |

phase-6.md:52, the row of line 293, its last two cells:
| `chain.test.ts`, `chain-judgments.test.ts`, `chain-gate.test.ts`, `chain-inspection.test.ts`, `chain-pull-request.test.ts` | chain:892; chain-judgments:494, both fix passes' sessions among the builders; chain-gate:87, each inspection's target the commit its gate passed on; chain-inspection:75, :134, :306, :324, :338; chain-pull-request:115, the block's lines on who built, who inspected and what produced it |

phase-6.md:56, the row of line 323, its last two cells:
| `chain.test.ts`, `chain-judgments.test.ts`, `chain-inspection.test.ts` | chain:516 to :628; chain-judgments:215 to :494; chain-inspection:193, :228, an inspector's question ruled on by the orchestrator, and parked where it cannot decide |

phase-6.md:71, the row of iadd.md:144, its last cell:
| the seven invariants: chain-inspection:75 for the first; chain:160, :175, :180 and chain-gate:87 for the second; chain-judgments:533 and chain-inspection:177 for the third; chain:82 to :194 for the fourth; chain-gate:87 for the fifth; chain-inspection:134, :306 for the sixth; chain-pull-request:241 for the seventh |

phase-6.md:80, the row of product.md:78, its last two cells:
| `chain.test.ts`, `chain-gate.test.ts`, `chain-inspection.test.ts` | chain:126, :160, :175, :180, :670; chain-gate:87, a commit of the directory that is no closing record owes the gate and the inspection again, and a source file's change owes a round; chain-inspection:448, :488 |

gaps.md:31, its first cell:
| Phase 6 and the fix passes of rounds 1 and 2: each `check:` line it pointed at the split files names the files whose cases hold its rule. The phase chose them by reading each rule against the titles of the nine files' cases, the fix passes read the lines again against the cases and changed those `trail/phases/phase-6.md` *The check lines* names, and no command can tell a file that holds a case of the rule from one that holds none (`trail/phases/phase-6.md` *The check lines*, whose table gives the cases each line rests on) | the proofer, by reading each line of that table against its rule and its cases |
```

```iadd
verdict: fixed 5d266c1e
location: `docs/architecture.md:90`, `docs/architecture.ko.md:90`
answer: Applied the three lines in both editions as given, after reading `chain-gate.test.ts:87-133` and `chain-inspection.test.ts:193-228` against `docs/architecture.md:293`, `:323` and `docs/product.md:78`; rewrote `trail/phases/phase-6.md`'s cells of those lines, the cell of line 124 to rest on `daemon:996`, and the cell of `docs/iadd.md:144` with `chain:160`, `:175`, `:180` and `chain-gate:87` for the second invariant; and replaced the count of changed lines in `phase-6.md:25` and `gaps.md:31`. The read of the daemon side, every title of the four daemon files against each line that named `daemon.test.ts` before phase 6 and the bodies the paragraph after `phase-6.md:25` lists, found one more line short: `daemon-work-items:1361`, `:2214` and `:2492` assert line 90's `failed` with `stopped: "request"` for a run that a removal, an archive or a delete stopped at the person's word, so `docs/architecture.md:90` and its twin gain `daemon-work-items.test.ts`, at the location above, and the cells of lines 65, 102, 118, 250 and 478 and of `docs/product.md:59` and `:176` gain cases of files they already named; `daemon:2609` is added to the verdicts that rest on less than a case whose fact is the rule. The evidence's `git grep -n -i -w "seven\|46"` rerun at `5d266c1e` prints `phase-6.md:25`, whose "Seven lines changed in round 1's fix pass" counts that named pass, and `phase-6.md:81`, the seven invariants of `docs/iadd.md`, both standing, and lines of other subjects (`frame/design.md:52`, `:60`, `frame/plan.md:8`, `gaps.md:14`, `phase-2.md:208`, `phase-4.md:23`, `:31`, `phase-5.md:11`); `git grep -l agentEventFor -- apps/desktop/test` prints `apps/desktop/test/daemon.test.ts` alone. `node scripts/documents-check.mjs` and the plan's listing over the 78 targets each exit 0, and each twin's `check:` lines are the same.
```

### 2. The widened notice of phase 8's move reads as #377's the note on the daemon's close, which this item builds

```iadd
severity: should
location: `agentory/threads/1795860148-the-suite-is-layered-and-each-case-is-cheap/frame/design.md:78`
evidence: executed `git diff --stat origin/release/v0.2.2...e2053795 -- apps/desktop/src`, `git log --oneline -1 4ce7d630`; read `agentory/threads/1795860148-the-suite-is-layered-and-each-case-is-cheap/frame/design.md:78`, `agentory/threads/1795860148-the-suite-is-layered-and-each-case-is-cheap/frame/design.md:246-251`, `agentory/threads/1795860148-the-suite-is-layered-and-each-case-is-cheap/frame/design.md:271-278`
regression: round-1#4
```

Why it matters: the notice is where the inspector learns what of the frame is this item's scope. Read as it stands, it tells the inspector that the change to `src/daemon/daemon.ts#close` in this diff belongs to #377, and the frame's one account of that change is then a sentence to set aside.

The unit is the notice at `frame/design.md:78`, which `e2053795` widened. It now says "every other sentence of this frame and of `frame/plan.md` that gives the daemon's own reads of git to this item", and among them "the notes after phases 2 and 3", is to be read as #377's starting design. The notes after phase 2 are the bullets under *What phase 2 found* (`frame/design.md:246-251`). Their fourth bullet, `:250`, says "The daemon's close waits for its reads of git under way (`4ce7d630`)". That sentence gives the daemon's own reads of git to this item, so the notice's words take it in. It is this item's: `git log` names `4ce7d630` "fix: the daemon's close waits for the reads of git under way", and the diff of `apps/desktop/src` changes `src/daemon/daemon.ts` (14 lines), the only file of the daemon it changes. The frame gives phase 2 *Scope* items 6 and 7 (`frame/plan.md:86`) and folds the close's wait as what phase 2 found. The fix named the moved sentences by their sections rather than by the sentences themselves, and the section *What phase 2 found* holds both the moved sentence (`:251`, "*Scope* item 17 cuts the first") and the close's wait (`:250`), which stays.

The sentence of the notice from "So does every other sentence" to "*What breaks in six months*." becomes:

```markdown
So does every other sentence of this frame and of `frame/plan.md` that gives the daemon's own reads of git to this item, its phase 8 or its *Scope* item 17, among them the opening paragraph's "a daemon that asks git less", the owner's taking it in under *What the daemon could do beyond the issue*, the row of *Alternatives considered* that chose it, the words of *What phase 2 found* that *Scope* item 17 cuts the daemon's own git work, the last bullet of *What phase 3 found*, and the kept counts in *What breaks in six months*. The bullet of *What phase 2 found* on the daemon's close is this item's: the close waits for the reads of git under way (`4ce7d630`, `src/daemon/daemon.ts#close`).
```

```iadd
verdict: fixed 9489e9ec
answer: The orchestrator's `9489e9ec` replaced the notice's sentence at `frame/design.md:78` with the one above: in place of "the notes after phases 2 and 3" it names the words of *What phase 2 found* that *Scope* item 17 cuts the daemon's own git work and the last bullet of *What phase 3 found*, and a new sentence says that the bullet of *What phase 2 found* on the daemon's close is this item's (`4ce7d630`, `src/daemon/daemon.ts#close`). This pass read the hunk in its `agentic range` file, and it stands so at `5d266c1e`.
```

### 3. `frame/questions.md` still says this work item cuts the daemon's reads of git, and `gaps.md` holds two budgets to whole run M4

```iadd
severity: should
location: `agentory/threads/1795860148-the-suite-is-layered-and-each-case-is-cheap/frame/questions.md:24`, `agentory/threads/1795860148-the-suite-is-layered-and-each-case-is-cheap/gaps.md:12`, `agentory/threads/1795860148-the-suite-is-layered-and-each-case-is-cheap/gaps.md:14`
evidence: executed `grep -n -i "phase 8\|item 17\|daemon's reads\|daemon's own git\|fewer git\|asks git less\|readBranch\|standsAt\|refsOf\|kept count\|M4" frame/questions.md gaps.md changelog.md pr.md routing.md trail/phases/*.md` in the work item's directory, `git diff --stat origin/release/v0.2.2...e2053795 -- apps/desktop/src`; read `agentory/threads/1795860148-the-suite-is-layered-and-each-case-is-cheap/frame/questions.md:18-24`, `agentory/threads/1795860148-the-suite-is-layered-and-each-case-is-cheap/gaps.md:12`, `agentory/threads/1795860148-the-suite-is-layered-and-each-case-is-cheap/gaps.md:14`, `agentory/threads/1795860148-the-suite-is-layered-and-each-case-is-cheap/gaps.md:40`, `apps/desktop/measurements/suite-times.md:46-61`
reopens: round-1#4
```

Why it matters: the inspector reads `frame/questions.md` and `gaps.md` against the tree. One says this item cuts some of the daemon's reads of git, which it does not, and the other says the budget of nine files waits on a whole run this item never makes.

The close of round 1's finding 4 does not hold for the class. What holds: `frame/design.md:201`, `:328` and `:330` are rewritten in place and now say what `test-in-electron.mjs:57-63` and `check.yml` do, and `e2053795` removed the two folds that repeated them. The notice now reads as #377's every sentence "of this frame and of `frame/plan.md`" that gives the daemon's own git to this item. Its reach ends at those two files, and the search printed three sentences outside them.

- `frame/questions.md:24`: "Which of the daemon's git reads this work item cuts and which stay", answered by *The daemon's reads of git* and the rows on the daemon's fewer processes. This item cuts none: the diff of `apps/desktop/src` changes `daemon.ts#close` and `#readBranchNow` for the close's wait, and two comments of the renderer.
- `gaps.md:12` and `:14`, the closed rows of phases 2 and 3, end "The reframe holds the budget to whole run M4 (`frame/design.md` *The targets*)". Whole run M4 left with phase 8 (`frame/plan.md:90`, `:119`). The item's last whole run is M3, which read `chain.test.ts` at 66.2 s past the budget and the other eight files of the chain and the daemon under it (`suite-times.md:46-61`). `gaps.md:40` already names `chain.test.ts` under *Not done*.

The search is on words, so a sentence in other words escapes it, and this list is a sample. `pr.md:6` and the dated rows of `trail/phases/phase-2.md` and `phase-3.md` state the move or a measurement of their commit, and stand.

```markdown
frame/questions.md:24 becomes:
- Which of the daemon's git reads phase 8 would cut and which would stay: `frame/design.md` *The daemon's reads of git* and *Out, and why*, and `frame/plan.md` *Alternatives considered*, the rows from the daemon's fewer processes to the read of refs from files. Phase 8 left this work item for issue #377 (`frame/plan.md` *Judgments of the run*), and this item cuts none of the daemon's reads of git.

gaps.md:12, the last sentence of its second cell becomes:
The reframe held the budget to whole run M4, which left this work item for issue #377 with phase 8. Whole run M3 at `76a3fcb1` read `chain.test.ts` at 66.2 s, past the budget, which *Not done* names, and the other four under it (`apps/desktop/measurements/suite-times.md`)

gaps.md:14, the last sentence of its second cell becomes:
The reframe held the budget to whole run M4, which left this work item for issue #377 with phase 8. Whole run M3 at `76a3fcb1` read the four at 46.5 to 55.5 s, under the budget (`apps/desktop/measurements/suite-times.md`)
```

```iadd
verdict: fixed 9489e9ec
answer: The orchestrator's `9489e9ec` rewrote `frame/questions.md:24` to ask which of the daemon's reads phase 8 would cut and to say that phase 8 left for #377 and this item cuts none of them, and the last sentence of the second cell of `gaps.md:12` and `:14` to say that the budget was held to whole run M4, which left with phase 8, and what whole run M3 at `76a3fcb1` read: `chain.test.ts` at 66.2 s past the budget, which *Not done* names, and the four daemon files at 46.5 to 55.5 s. The evidence's `grep` rerun in the work item's directory at `5d266c1e` prints `frame/questions.md:24`, `gaps.md:12` and `:14`, each as rewritten; `pr.md:6`, which quotes the judgment that moved phase 8; `trail/phases/phase-2.md:12`, `:14`, `:160`, `:193` and `phase-3.md:25`, `:33`, `:41`, which state what those phases found at their commits; and `phase-6.md:11`, which records the departure from M4. Each stands.
```

## Confirmations

```iadd
confirms: round-1#2
```
What holds: each fact has one source at the target (read). What a case of each layer may do stands in the table of `docs/testing.md:10-15` alone, and in 「레이어」 of the twin. `docs/testing.md:3` now says so, and says the file budget stands in `apps/desktop/scripts/layers.mjs` and is not restated. `BUDGET_MS` at `layers.mjs:15` holds the values, and `docs/testing.md:71` names it and states none. The head comment of `layers.mjs:1-7` lists no permission and points at *The layers*. The stop `filesByLayer` throws (`layers.mjs:41`) ends "docs/testing.md *The layers* says what a case of each layer may do", and `apps/desktop/test/layers.test.ts:67` compares the whole message with `toBe`, so a message changed without its pin fails the case. The fix pass's red run was not repeated (read). `layers.test.ts` and `test-times.test.ts`, which imports `layers.mjs`, passed: 2 files, 11 cases (executed). The comments of `test/process-guard.ts:1`, `test/pty-guard.ts:1`, `test/built-app.ts:27` and `vitest.config.mts:8` still cite `(scripts/layers.mjs)` beside the guard each states, and that file now points on to `docs/testing.md`. Each comment states its own guard, so this is no second statement of the permissions, and no agent acts on it at a step.

```iadd
confirms: round-1#3
```
What holds: `apps/desktop/measurements/suite-times.md:3` says "283 s at whole run M3, after its phases 1 to 4 and 7", which the row `:28`, "M3, after phase 7" at `76a3fcb1`, agrees with (read). `git grep -n -F "1 to 5 and 7" e2053795` prints round 1's record alone, its evidence line and its quote (executed).

What matched in the fix diff, apart from the findings:

- The seven lines `0286261c` changed stand the same in each twin, at the same line numbers. `diff` of each pair's `check:` lines printed nothing for `architecture`, `iadd`, `product` and `testing` (executed). The other cells of the table were read against the case each coordinate names (`round-2/coords.txt`), and each names a case of its rule. Some coordinates end a range at a line inside a case, such as `daemon-work-items:1496`, and the case they end on is part of the range. The drop of `daemon-work-items.test.ts` from line 149 holds: no case of the four daemon files sends `refreshUsage`, and `refreshesUsage` stands only in the key lists of `ready` at `daemon-work-items.test.ts:97` and `daemon.test.ts:2149` (executed).
- `frame/design.md:201` names `<home>/git/bin` with the links to the prefix's `etc`, `libexec` and `share`, as `test-in-electron.mjs:57-63` makes them. The cell of `check` at `frame/design.md:328` passes `success suite success success` and `success documents skipped skipped` alone, as the step of `check.yml` does. `frame/design.md:330` gives Python 3.12 to the `unit` jobs alone (read).
- `gaps.md:31` widens phase 6's row to the fix pass and leaves it open for the proofer, and its question is the one finding 1 answers. No row of `## Not verified` left in the range without the word `closed`: `git diff c2c9d796..e2053795 -- '*/gaps.md'` changes one line, and its new line carries the same item (read).
- The fix diff adds no test file and no case. The one case it changes, `layers.test.ts:67`, changes the string it expects with the message.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The `check:` lines that named `daemon.test.ts` before phase 6, each read case by case against every case of `daemon-inbox.test.ts`, `daemon-word.test.ts` and `daemon-work-items.test.ts`. This round searched those files by each rule's words, a sample (finding 1) | `docs/architecture.md`, `docs/product.md` and their twins | the fix pass of finding 1, under contract rule 12 |
| The whole suite, the typecheck and the built-app files. This round ran two test files of the layers `logic` and `process` and no built-app file | the tree at `e2053795` | the orchestrator, at the broad gate (contract rule 2) |
| `check` on GitHub, as round 1 left it: the matrix's one result, the shards and the step summary | `.github/workflows/check.yml` | the orchestrator, from the pull request's first `check` run (*Q3*, *Q7*) |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/layers.test.ts test/test-times.test.ts` in `apps/desktop` at `e2053795`, load 1.55 before and after | 2 files, 11 passed, exit 0 |
| `node scripts/documents-check.mjs` at the worktree's top | "The documents' leg passed: 8 documents, each with its Korean twin.", exit 0 |
| `git grep -h -o -P '^\s*check: \K.*' -- 'docs/*.md' \| tr ' ' '\n' \| LC_ALL=C sort -u`, then `xargs ls` over the list | exit 0, 78 paths |
| `node scripts/gate.mjs --decide --base origin/release/v0.2.2` | `suite` on the output, the reason naming `.github/workflows/check.yml` on the error output, exit 0 |
| `python3 round-2/coords.py` over `trail/phases/phase-6.md` *The check lines* | each coordinate of the last column with the test line it names at the target (`round-2/coords.txt`) |
| `git grep -n -F "1 to 5 and 7" e2053795` | `trail/rounds/round-1.md:82`, `:87`, `:97` alone |
| `git grep -l agentEventFor -- apps/desktop/test` | `apps/desktop/test/daemon.test.ts` alone |
