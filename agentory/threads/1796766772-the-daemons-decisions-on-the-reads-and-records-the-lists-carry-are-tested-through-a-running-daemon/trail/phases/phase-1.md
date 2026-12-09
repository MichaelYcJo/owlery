# Phase 1: 1796766772-the-daemons-decisions-on-the-reads-and-records-the-lists-carry-are-tested-through-a-running-daemon

## What this phase found

The phase started from `607d2542`. Its build commit is `d6b42ee9`. Every run below ran at `d6b42ee9` unless the line names another commit. The closing read of the range found a comment of the fence case in `daemon-record-reads.test.ts` that still spoke of two unread lines after the cut kept one. `584cfc6e` corrects that comment alone, and the file passed at it, 14 tests (executed).

**The frame holds, with the departures below (read).** *Scope* items 1, 2 and 4, item 5 for the phase's rows, item 7, A1 to A4, H1 to H4 and *Removes* rows 1 and 2 hold for what the phase built. A3 holds as the fold at `fcc748ce` words it, and not as it read when the phase was built. The copies of an option, a step, and a refusal or notice in `records-sent.ts` are told apart by no value the record's reader gives. An input with one field more tells each apart, and no case holds them, as the inspection at `c5966079` showed (H3 below). Every `chosen` row of `frame/plan.md` *Alternatives considered* that phase 1 meets is built as stated. The departures are in *Departures from the frame* below.

### The split

**`apps/desktop/src/daemon/decision-handed.ts#decisionHanded` holds the check of a decision a stage hands the daemon, and `DECISION_KINDS` moved there from `daemon-record.ts`.** It takes the decision as whatever arrived. It gives the decision kept, `DecisionKept`, with its kind and each text trimmed and cut at `STATE_TEXT_CHARS`, or `undefined` for a refusal. `RecordSubject.decided` reads the store, then calls it, and refuses where either refuses, before it asks the writer, as at `607d2542` (O1). The refusal carries no sentence, because at `607d2542` the refusal is a bare `undefined` that `decided` returns. *What the daemon could do beyond the issue* names a sentence for it as a later change, so the phase adds none.

**`apps/desktop/src/daemon/records-sent.ts#recordSent` holds the mapping of a record's read into `RecordRead`, and `recordedOf` moved there.** `RecordSubject.readRecord` reads `decisions.md`, `issue.md`, the times store, `routing.md` and the chain's records in the order it read them at `607d2542`, and then hands what it read to `recordSent`. The record arrives as the reader gave it, or as `{ cannotRead: <sentence> }` where the read threw. `recordSent` writes the line "the record cannot be read: ..." from that sentence. It also adds `file: "routing.md"` to each line of the routing that the reader does not read. `routeUnreadOf` now gives `routeUnread`'s lines as they stand. `timedBlocks` gives the times store the blocks it keeps a time for. It gives none for a record that cannot be read, as at `607d2542`, where the refused record held no block. `RecordRead` and `NO_RECORD` stay in `daemon-record.ts`. `records-sent.ts` imports the type `RecordRead` from there (*Scope* item 7, and the `chosen` row on the names other modules read).

**Choices taken under the `left to the build` rows of `frame/plan.md` *Alternatives considered*.**
- *The names, arguments and value shapes of the new functions.* The function takes the times store's answer as a value, a map from a block's id to its time, as G3 states. It takes no read handed as a function: neither function runs a read that the subject guards with a check. Phase 2 reads `records-sent.ts` as this phase leaves it (H4).
- *Whether `leftStep` trims through `decision-handed.ts`.* It does not. `leftStep` keeps its own trim and cut, and no line of it changed. A step has other fields than a decision. `decisionHanded` reads its input as whatever arrived, while `leftStep` takes typed texts.
- *Whether a cut case keeps its title.* Each cut case keeps the opening words that G5 and H1 name it by. Its title drops the clauses whose fact moved. "writes what was decided, its grounds and" also drops "and takes each of the four kinds", whose fact moved, and whose count was already wrong at `607d2542`: `DECISION_KINDS` holds seven kinds. In its place the title says what the case keeps: "and returns the decision as read back with the daemon's time".
- *Each further citation of a unit that moved.* `node apps/desktop/scripts/citations.mjs`, run from the repository's top, exited 0 at `d6b42ee9` and printed "Each citation of a unit names a file that declares it." (executed). The header comment of `daemon-record-reads.test.ts` now names `decision-handed.test.ts` and `records-sent.test.ts`. `RecordRead`'s docstring cites `records-sent.ts#recordSent`.

### H1: the sorting record of the phase's rows

#### `apps/desktop/test/daemon-record-reads.test.ts`

| Case | Sort | Stands in | Function | Grounds |
|---|---|---|---|---|
| "writes what was decided, its grounds and" | cut | `daemon-record-reads.test.ts` (`daemon`); `decision-handed.test.ts` (`logic`) | `apps/desktop/src/daemon/decision-handed.ts#decisionHanded` | The calls hold the trim and the cut of each of the four texts and each of the seven kinds taken. What stays is one decision whose texts carry white space at their ends and pass 2,000 characters, written trimmed and cut and returned so with the daemon's time (W1). The phase also keeps the decision whose text holds a line break, written on one line, because no other case pins the writer's one line for the decided text (*Departures from the frame*). |
| "writes nothing and tells no client for" | cut | `daemon-record-reads.test.ts` (`daemon`); `decision-handed.test.ts` (`logic`) | `apps/desktop/src/daemon/decision-handed.ts#decisionHanded` | The calls hold each refusal of a kind, a text, a weight and an author. What stays is one empty text refused with no file, no line of the log and no lists (O1). It also keeps the store's and the writer's refusals with no lists (O2): a work item not kept, a work item named by a string, one with no directory and one with two directories. Every assertion after the refusals, and the call that takes the decision, stand as at `607d2542`. |
| "sends a fence that opens like an" | cut | `daemon-record-reads.test.ts` (`daemon`); `records-sent.test.ts` (`logic`) | `apps/desktop/src/daemon/records-sent.ts#recordSent` | The call holds the refusals and the notices in the order of their line. What stays is one fence that the reader names as not read, written into `decisions.md`, reaching the lists as an unread line at its line, and the next decision written after it (W2). |
| "sends a `route` block of the routing" | cut | `daemon-record-reads.test.ts` (`daemon`); `records-sent.test.ts` (`logic`) | `apps/desktop/src/daemon/records-sent.ts#recordSent` | The call holds the routing's lines placed after the record's, with `file` naming `routing.md`. What stays is one `route` block the reader refuses, written into `routing.md`, reaching the lists as an unread line with `file` naming `routing.md` (W3). `decisions.md` is no longer written in the case. |
| "sends each decision as its block stands:" | moved | `records-sent.test.ts` (`logic`) | `apps/desktop/src/daemon/records-sent.ts#recordSent` | The call holds each state with its reversal and where it landed, from the same text and with the same expected value. That `readRecord` hands the record's decisions on stays read by cases that stay. G9 names "reads the record as the store" and "reverses a decision at a `reverseDecision`" among the cases W4 turned red at `578d2b5d`. At `d6b42ee9`, W4 turned the pane case "writes a decision into the record of one work item" red first (H3). |

The world `["Taken in"]` of the file's `storedWorlds` went with the moved case: no other case named it.

### Departures from the frame

- **G5's "What stays" for "writes what was decided, its grounds and" leaves out the decision whose text holds a line break. The phase keeps it.** G5 gives that line to the writer (`decision-record-text.ts#withDecision`). At `607d2542`, `agentic mutate src/daemon/decision-record-text.ts --replace '["decided:", oneLine(decision.decided)],' '["decided:", decision.decided],' --tests "node scripts/test-in-electron.mjs test/decision-record-text.test.ts test/decision-record.test.ts --bail=1"` gave `SURVIVED`: the writer's two test files passed 87 tests (executed). The same mutant over `daemon-record-reads.test.ts` and `daemon-record-reads-pane.test.ts` was red at `607d2542`, failing that line, "expected undefined to be 'Start from main.'" (executed). So the line was the only one of these four files to pin it. The phase keeps it, as H3 asks of a mutant red at the base. The mutant was red again at `d6b42ee9`, failing the same line (executed). Whether another file of the suite pins it, nobody has run.
- **The phase keeps every assertion of each part that stays as it read at `607d2542`.** No `toEqual` became a `toMatchObject`. In the fence case the record file now holds the fence alone. The route case writes no `decisions.md`, and its expected value holds the routing's line alone.

### H3: the mutation account (executed)

Each run below was made with `agentic mutate`, `--cwd` set to `apps/desktop` and `--bail=1` written with its `=`. Each was made at `d6b42ee9`, except the base run named in *Departures*. `git status --porcelain` printed nothing after each run.

**`decision-handed.ts`.** `agentic mutate src/daemon/decision-handed.ts --tests "node scripts/test-in-electron.mjs test/decision-handed.test.ts --bail=1"`, with 22 `--replace` pairs, printed `22 mutants, 22 red, 0 SURVIVED`. The mutants took out these clauses:
- `"local"` of `DECISION_KINDS`, and the refusal of a decision that is no object;
- the check of the kind, of the type of the decided text and of the grounds, and of the type of the weight and of who decided where given;
- the trim and the cut of each of the four texts;
- the empty check of each of the four texts;
- the defaults to null of the weight and of who decided, and the weight's text as kept.

Every clause of the function was taken out by one mutant.

**`records-sent.ts`.** `agentic mutate src/daemon/records-sent.ts --tests "node scripts/test-in-electron.mjs test/records-sent.test.ts --bail=1"`, with 26 `--replace` pairs, printed `26 mutants, 23 red, 3 SURVIVED`. The red mutants took out these clauses:
- in `timedBlocks`: the arm of a record that cannot be read, the questions, and the state;
- the verdict's null arm and its cut;
- the sentence of a record that cannot be read, and its line;
- in each decision: the weight's absence, the reversal, the `carried` and the `applied` arm of where it landed, the time, and `says`;
- in each question: the batch's fields, the answer and the time;
- the null arm of `noBatch`;
- the sort of the unread lines, the notices, the routing's `file`, and the routing's lines placed after the record's;
- the issue, and the cut of the chain's records.

The three that survived copy fields that the reader already gives alone. On any record that `readDecisionRecord` gives, the copy changes nothing:
- `records-sent.ts:78`, each option's copy as `{ label, implies }`. `decision-record-text.ts#questionOf` builds each option with those two fields alone.
- `records-sent.ts:80`, each step's copy. `decision-record-text.ts#stepOf` builds a step with those six fields alone.
- `records-sent.ts:81`, each refusal's and notice's copy as `{ line, why }`. `readDecisionRecord` maps its refusals to those two fields, and `record-blocks.ts` builds each notice with those two fields alone.

The same copies stood in `readRecord` at `607d2542` (read). They are guards that no mutant took out. They hold the shape a client is sent against a later reader that gives more fields. An input with one field more tells each copy apart, and no case of `records-sent.test.ts` holds them, as the inspection at `c5966079` showed with a probe of its own.

**G3's orders and G9's handings at `d6b42ee9`.** Each mutant ran alone over `daemon-record.ts` with `--tests "node scripts/test-in-electron.mjs test/daemon-record-reads.test.ts test/daemon-record-reads-pane.test.ts --bail=1"`, so its output named the case that failed. A batch of all seven printed `7 mutants, 7 red, 0 SURVIVED` before the single runs. With `--bail=1` each run stops at its first failing case, so the case named is the first that failed, and no run read whether any other case fails.

| # | The mutant at `d6b42ee9` | The first case that failed |
|---|---|---|
| O1 | `decided` asks the writer with the decision as it arrived where `decisionHanded` refused it, and refuses after the write | "writes nothing and tells no client for", at its assertion that the log holds no line (it held one) |
| O2 | `broadcastInbox` moved before the check of the writer's answer | the same case, at its assertion that the client was sent only the start's `error` (it was sent `inbox`, `inbox`, `error`) |
| O3 | `writtenRecord` sends the lists before it reads the record again | `daemon-record-reads-pane.test.ts` "writes a decision into the record of one work item", at the first `inbox`'s work items |
| W1 | `decided` hands the writer the texts as they arrived, in place of the kept ones | "writes what was decided, its grounds and", at its first assertion |
| W2 | `readRecord` hands `recordSent` the record with no notice | "sends a fence that opens like an", whose wait for the unread line ran out at 30 s, "the last value read was []" |
| W3 | `readRecord` reads `routing.md` and hands `recordSent` no line of it | "sends a `route` block of the routing", whose wait ran out the same way |
| W4 | `readRecord` hands `recordSent` the record with no decision | `daemon-record-reads-pane.test.ts` "writes a decision into the record of one work item", where `decided` returned nothing |

W2 and W3 go red at the wait's bound and not at an assertion. Each case's part that stays holds that one unread line alone, so its inbox never comes. At `607d2542` the same case had a second unread line beside it, so the wait ended and an assertion failed (G9). No mutant of G3 or G9 that was red at the base survived at `d6b42ee9`.

**The new cases seen red.** Before `d6b42ee9`, `decision-handed.ts` and `records-sent.ts` do not exist, so against the old code every case of the two files fails at its import and on no guard of its own. Each guard was shown red by its mutant instead, as above.

### H2: the time of each test file the phase changed (executed)

Each file ran alone with `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`: at `607d2542` before the change, and at `d6b42ee9` after it. The time is the reporter's line for the file. The load is `sysctl -n vm.loadavg`'s 1-minute figure, read just before each run. Other worktrees' runs of the suite ran on the machine throughout, and the loads after stand above the loads before.

| File | Load before | Before, s | Load after | After, s |
|---|---|---|---|---|
| `daemon-record-reads.test.ts` (15 tests, then 14) | 6.54 | 5.7 | 15.90 | 5.8 |
| `daemon-record-reads-pane.test.ts`, unchanged, run for O3 | 6.69 | 2.4 | 15.11 | 1.2 |
| `decision-handed.test.ts` (new, 8 tests) | - | - | 14.22 | 0.0 |
| `records-sent.test.ts` (new, 12 tests) | - | - | 14.22 | 0.2 |

| Source file | Lines at `607d2542` | Lines at `d6b42ee9` |
|---|---|---|
| `apps/desktop/src/daemon/daemon-record.ts` | 244 | 217 |
| `apps/desktop/src/daemon/decision-handed.ts` (new) | - | 36 |
| `apps/desktop/src/daemon/records-sent.ts` (new) | - | 85 |

The phase claims no saving. The daemon file lost one case and the bodies of four others, and its time moved by 0.1 s, under a load more than twice the load before. #1020's phase 4 read one run of one tree up to about a third above another. Each case the phase cut still starts a daemon on a copy of its world, which is where the file's time stands. The pane file did not change, and its two times stand only as the spread of one file between two runs.

### Runs of the phase (executed)

Each ran in the launcher's turn, in `apps/desktop`.
- `node apps/desktop/scripts/tests-reading.mjs` over the six paths `git diff --name-only 607d2542 d6b42ee9` printed names 152 test files: 7 of `logic`, 9 of `process`, 60 of `daemon`, 32 of `pty` and 44 of `app`. The 108 files outside `app` ran together at `d6b42ee9`, at loads of 10.75 before and 28.09 after: `node scripts/test-in-electron.mjs <108 files>`, exit 0, 108 files and 1,070 tests passed. `decision-handed.test.ts`, `records-sent.test.ts`, `daemon-record-reads.test.ts`, `daemon-record-reads-pane.test.ts`, `citations.test.ts` and `file-sizes.test.ts` are among them. The 44 built-app files did not run (`gaps.md` *Not verified*).
- Each changed or added test file alone, before and after (H2): each passed.
- The changed `daemon` file slowed, and the pane file that pins O3, with `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/<file>`: `daemon-record-reads.test.ts` 14 tests in 14.4 s, and `daemon-record-reads-pane.test.ts` 1 in 3.8 s. Each passed.
- `pnpm run typecheck` exited 0.
- `node apps/desktop/scripts/citations.mjs`, run from the repository's top, exited 0.
- The broad gate was not run. It is the orchestrator's.
