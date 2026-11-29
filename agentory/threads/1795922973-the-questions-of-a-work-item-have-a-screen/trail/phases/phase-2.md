# Phase 2: 1795922973-the-questions-of-a-work-item-have-a-screen

## What this phase found

### The frame against the tree

The frame was read at `59cff47a`, the branch's head as the phase began. It holds there with the departures below. The phase took Q3's default (a) by the orchestrator's judgment (`frame/plan.md` *Judgments of the run*, the second row): `batchAtFrame` writes one option, `Default`, for each row a person answers.

### Decisions made while building

- **The stop of a work item that can write no batch applies only while its request holds another work item.** *Scope* item 4 has `Daemon#runChain` stop every work item of a request that holds no batch and owes neither `route` nor `frame`. Each creation from one issue now makes a request of its own. Under the frame's words, such a work item alone in its request would stop at every start, since its records still owe no step that writes a batch, and nothing would ever run it. The stop exists so that the hold does not wait forever on it (*Removes*, the paragraph on the third sentence). A request with no other work item holds nothing back, so `Daemon#batchUnwritten` stops the work item only where `othersOfRequest` gives another work item that has not left the request. `test/chain.test.ts` *runs a work item that holds no batch and owes a round where its request holds no other work item* pins it. Judged against `frame/design.md` *Scope* item 4 and *Removes*. A work item whose request does hold another one still stops at each start while that one stands (`gaps.md` *Not done*), and that is the framer's to settle.
- **The frame writes a batch only for a work item made from an issue.** *Scope* item 3's third bullet names no condition, and the paragraph under the three bullets says "A work item made without an issue gets no batch". `recordFrame` writes the batch where the head holds the directory's `issue.md`, the same condition `recordRouteJudgment` reads. `test/chain.test.ts` *refuses, with nothing committed, a frame whose mark names another party* pins that a frame with no issue writes none.
- **The route question's default falls back to the `Review` row.** *Data & interfaces*, *The route question*, takes the default from `chain.ts#routeChoiceOf`. A routing whose rows read the review alone under a destination that opens the pull request would name a route the question does not offer, and the reader refuses a `default:` that names no option (`record-blocks.ts`, the check of `option:` and `default:`). That would refuse the judgment's commit. In that case `routeQuestion` takes the inspection alone where `Review` reads `straight to the PR`, and the whole Owl Chain otherwise. No route the orchestrator writes reaches that case, so no case pins it.
- **`batchAtFrame` names the line of the file, not the row's `#` cell.** *Data & interfaces* says it throws "with the row's number". A row whose cells do not split as its head's may hold no readable `#` cell, so the sentence names the 1-based line of `frame/questions.md`. It also throws where the head of a table that holds `Who can answer` lacks another column the batch reads. Without that throw, a framer's table written with another head would read as no question, and the frame would record `batch: none` for questions the framer meant for the person.
- **`recordFrame` prefixes `batchAtFrame`'s refusal with the file.** The stage stops with "The frame stage failed: <directory>/frame/questions.md does not give the batch its questions: line 5 holds 5 cells, and the table's head 6.", as `test/chain.test.ts` *commits with the frame of a work item made from an issue its batch* pins.
- **`batchAtFrame` is given the record's text with the head of a new record where none stands.** *Data & interfaces* gives it the empty text there. `recordFrame` calls it through `decision-record.ts#writeRecord`, which hands a change the head of a new record, so the record the frame writes opens as every record the daemon creates does.
- **`recordRouteJudgment` writes the record before the routing.** A record that stands and cannot be read then refuses the commit with nothing written. Written the other way round, such a refusal would leave the judged routing in the worktree with no commit, and the next judgment would refuse it as a person's edit.
- **The judgment's route question needs both guards of *Scope* item 3.** The first judgment of a work item whose record holds no batch is the only one that asks. A routing judged before this work, by #51 alone, holds a judgment and no batch, and its judgment made again on a built diff asks nothing. `test/chain-judgments.test.ts` *writes the route question of the batch into the judgment's one commit* holds that subcase, "a judgment before".
- **A creation that carries no route writes `batch: none` with the person's grounds.** *Scope* item 3's first bullet reads its condition from the routing and gives one sentence of grounds, "The person chose the route, and the route runs no design stage.". A client may send a creation from an issue with no route (`renderer/view.ts#routeOf` gives none where the form's route fields are hidden), and a branch the person picked holds a routing of its own. In both cases Owlery or the branch chose the route, and the grounds are not true. `FRAMED_NO_BATCH` has the same clause. The phase built the frame's sentence, and the framer settles the words.
- **The lists do not carry a question the judgment's commit wrote until the next read of the commits.** `Daemon#readCommits` reads every record at each interval (`commitPollMs`, 3 s by default). Neither the judgment's stage nor the frame's reads the record after its commit, so a window learns of the batch at that interval. The creation's `batch: none` reaches the lists at once, since the creation reads the record (`Daemon#readRecord`). No message asks for more, and phase 3 can read the record at the stage's end if the screen needs it sooner.
- **A judgment from a pane, or one right after a creation with nothing built, says that the chain goes on once the work is built.** `chain.ts#routeJudgedSays` gives that sentence, and the daemon's chain then rests `rested` with it. The record now holds an open question of the batch, and the next start is refused with `BATCH_WAITS`. The chain command's next `owed` prints the step `parked`. The sentence is the one #51 wrote, and the phase changed no word a person sees there. It is named for the orchestrator.

### Departures in where the cases stand

- **The chain command's judgment has its own case in `test/chain-command.test.ts`.** *User scenarios* row 3 says "a judgment through the chain command writes the same record", and its *Verifiable how* cell names no file for it. The case *writes, with the judgment `route` commits for a work item made from an issue, the route question of its batch* stands beside the chain command's other cases of a route, and the file ran at the phase boundary.
- **`routeQuestion` and `batchAtFrame` are called in `test/decision-record.test.ts`**, in a group of their own under *the batch of a work item's record*, as the row's cell says.
- **Three cases of `test/daemon-work-items.test.ts` changed their expected files.** The creation's commit now holds `decisions.md`, so *lists the open issues and reads one, and makes a work item from one* and *writes issue.md and the record of its batch, and no routing, into the directory that names a branch the person picked* list it, and the second case's name changed with it. `test/chain.test.ts` *runs a framer session in the worktree* lists it in the frame's commit, and reads its `batch: none`.

### Seen red

Each new or changed case was run against the source as `59cff47a` holds it, with the phase's three source files set aside (`git stash push -- src/daemon/daemon.ts src/daemon/stage-records.ts src/daemon/chain.ts`, then `git stash pop` after checking that the top stash was this branch's):

- `test/decision-record.test.ts`: the three cases of `batchAtFrame`, red at `batchAtFrame is not a function`; the case of `routeQuestion`, red at `routeQuestion is not a function` with `chain.ts` alone set aside.
- `test/daemon-work-items.test.ts`: the two cases whose commit lists changed, red at their file lists (lines 634 and 919), and the creation's case of *User scenarios* row 3, red at its first file list (line 728).
- `test/chain.test.ts`: the first frame case, red at the frame commit's files; the frame's batch case, red where the chain rested `framed` and never parked; the two cases of *User scenarios* row 14, red where the start of the first work item answered `done` in place of the third sentence.
- `test/chain-judgments.test.ts` *writes the route question of the batch into the judgment's one commit*: red at the judgment commit's files (line 627).
- `test/chain-command.test.ts` *writes, with the judgment `route` commits*: red at the commit's files (line 694).

The cases that assert something is not written or not stopped were green against that source, as they had to be, and take their red from the mutations below: *runs a work item that holds no batch and owes a round where its request holds no other work item* (D5), *writes no batch at the creation on a picked branch* (S12, S13), the line of *refuses, with nothing committed, a frame* that reads the record unchanged (S16), the tail of *refuses a work item whose record holds an open question of its batch* (D6), and the subcases of the judgment's case (S14a to S14c, S15).

### Mutations

`agentic mutate`, one break each, after the commit `661c513a`, every verdict `red`. The failing line of each was read for its guard:

- `chain.ts#routeQuestion`: the review alone offered under a destination that stops at the branch (C1), no question for a routing with no judgment (C2), the judged route as the default (C3), the judgment's grounds (C4).
- `stage-records.ts#personRows` and `#batchAtFrame`: open rows alone (S1), rows a person answers alone (S2), the count of cells (S3), the three values of `Who can answer` (S4), a missing column (S5), the question as grounds where the options cell is empty (S6), `\|` read as a word (S7), nothing for a record that holds its batch (S8), the route question (S9), `batch: none` where nothing was asked (S10).
- `stage-records.ts#recordIssue`: no batch beside a `route` block (S11) or beside `Planning` `framer` (S12), a record that holds its batch kept as it is (S13).
- `stage-records.ts#recordRouteJudgment`: no question after an earlier judgment (S14a), under `Planning` `framer` (S14b), or where the head holds no `issue.md` (S14c); a record that holds its batch kept as it is (S15); the question written at all, caught through the chain command (S17).
- `stage-records.ts#recordFrame`: no batch where the head holds no `issue.md` (S16).
- `daemon.ts`: the request a creation from an issue gives (D1), the hold read only for a work item that holds its batch (D2), the third sentence (D3), the stop (D4), the stop only beside another work item of the request (D5), the stop only for a work item that holds no batch (D6), the stop before a round (D7).

The stop before a fix pass, the gate, the inspection and the pull request stage has no mutation of its own. They share D7's condition, and no case reaches one of those steps with a work item that holds no batch.

### The phase boundary

Run in `apps/desktop` at `661c513a`, one command at a time, with no other worktree's `agentic gate`, screenshot run or vitest in `ps`:

- `node scripts/test-in-electron.mjs test/decision-record.test.ts test/chain-command.test.ts`: 2 files, 158 cases passed. The plan's cell names `test/decision-record.test.ts` alone; the phase changed `test/chain-command.test.ts`, a `process` file, so it ran beside it.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-work-items.test.ts`: 139 passed.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/chain.test.ts`: 141 passed.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/chain-judgments.test.ts`: 32 passed.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-inbox.test.ts`: 112 passed, and `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-word.test.ts`: 55 passed. The cell does not name either. Both hold phase 1's cases of a request's batch, which read the hold this phase narrowed.

The changed files were typechecked with a tsconfig of their own that extends `apps/desktop/tsconfig.json`, with no error. The cell's `OWLERY_BACKGROUND=1 pnpm run test:app` was not run, since the spawn excluded it (`gaps.md` *Not verified*).
