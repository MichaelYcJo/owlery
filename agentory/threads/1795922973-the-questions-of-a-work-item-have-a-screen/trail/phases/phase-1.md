# Phase 1: 1795922973-the-questions-of-a-work-item-have-a-screen

## What this phase found

### The merge of the release

The phase began by taking `origin/release/v0.3.0` at `d8964bee` with `git merge --no-ff`, which made `9d83af3f`. The merge stopped on no conflict, so no resolution was made and the message held no `# Conflicts:` line to strip. It brought in #372, #50, #222, #51, #220 and #52, which the frame had read on their branches or as empty frames.

### The frame against the merged tree

The frame was read against `9d83af3f`. These lines no longer hold there. Each is named with the fact the tree gives, and the ones that are not phase 1's are left to the phase that meets them.

- **#51 and #52 merged before this work, and #51's judgment is no question of the batch.** `frame/design.md` *Out, and why* says that until #51 lands the route question's default is the route the routing holds, and `frame/plan.md` *Overlap with the release* has #53 merge before #51 and #52, with #51 writing its judgment "as the route question's default and grounds through `withBatchQuestion`". On the merged tree #51 writes the judgment into the routing's `route` block (`record-blocks.ts#ROUTE_BLOCK`, `decision-record.ts#withRouteJudgment`). The daemon makes it after a creation from an issue (`daemon.ts`, the `createWorkItem` handler, `judgeRoute`), and the order owes it as the step `route` before the frame (`chain.ts#stepOwed`). The plan's *Judgments of the run* row of 2026-11-29 already records the order.
- **The batch at routing (Scope item 3, phase 2) would come before the judgment.** A route question written into the creation's commit is an open question, and `stepOwed` owes `parked` before `route`, so the judgment would wait for the person's answer and the question's default would be the unjudged rows. Phase 2 has to write the route question once `judgeRoute` has written the judgment, with the judged route as its default and the block's grounds as its grounds.
- **#52's frame stage does not call `batchAtFrame`.** `frame/design.md` *Data & interfaces* says "#52's frame stage is its one caller". `stage-records.ts#recordFrame` merged without it, and the framer's questions stand in the table of `frame/questions.md`. Phase 2 adds the call.
- **A start is held only where a question of the batch is open.** *Scope* item 4 refuses a start while the work item, or another of its request, holds an open question of the batch. A work item of the request that is still being framed holds no such question, so the others can start meanwhile. *Removes* says "Without it, the first work item framed would be built before the last one's questions are asked". On the merged tree the frame is itself a stage the chain runs from a start (#52), so refusing every start while the request is not ready would also refuse the frame of each work item still framing. The phase built *Scope* item 4's two sentences as written. Whether a request that is not ready holds its members, and how, is the framer's to settle.

### Decisions made while building

- **`withRoute` takes out the routing's `route` block.** *Scope* item 2 says `withRoute` "leaves every other line as it is". A routing can now hold #51's block, and `stepOwed` makes the judgment again where it judged the inspection alone before the build. Left in place, the block would let that judgment overwrite the person's answer once the work is built. `docs/iadd.md` *A work item's route* says "The person steps in by an edit of the rows that removes the block, and a routing with no block owes no judgment", and the person's answer in the batch is the person stepping in. So `withRoute` takes out each `route` block that reads.
- **An answer that names the route the routing holds still rewrites a routing whose block leaves the route to the orchestrator.** *Data & interfaces*, *The route question*, says `withRoute` writes the answer only where it differs from the route the routing holds. A person who takes the default would otherwise leave the block, and the judgment could come again. On the same grounds, `Daemon#reroutingOf` owes a rewrite where the route differs or where a block stands, and none otherwise.
- **The route's rows come from #372's table in `chain.ts`.** `decision-record.ts#withRoute(text, route, day)` takes the rows and the route's words. `chain.ts#rerouted(text, route, day)` reads them from `chain.ts#ROUTES` and refuses `left` and `direct`. `chain.ts` imports `decision-record.ts`, so the table cannot be read from there without a cycle. One table stands, as `skills/core/SKILL.md` *The rule a mechanism is kept against* asks.
- **`answerQuestions` answers the questions that park.** A question of the batch named there is refused with "Question N is asked in the batch, and is answered with the rest of its request on the question screen." Otherwise one work item's batch could be answered apart from its request, a route question with free text and no rewrite of the routing. Grounds: *Scope* item 7 and *Data & interfaces*, *The protocol*, where `asked: "park"` is the question `answerQuestions` answers. The protocol's comment on `answerQuestions` says so.
- **`answerBatch` checks every worktree before it writes any.** After the answers are checked against the records, `Daemon#answerBatch` asks `whyNoCommit` of each worktree, finds each directory, and rewrites each routing once without writing it. Only then does it write through `personWrote`. *Scope* item 5 asks for "every refusal `answerQuestions` makes for a work item's worktree" before any write. The checks and the writes do not hold the worktrees between them (`gaps.md` *Not done*).
- **The commit of a word carries `routing.md` where HEAD holds one and the worktree's differs from it** (`Daemon#routingOwed`). A routing that no commit holds is no word of the person's, and is left out. The subject is then "chore: record the person's answers and the route they chose". The docstring of `Daemon#commitWord` said no commit of a person's word holds `routing.md`, and it was rewritten in the same commit.
- **The lists stay the shape an earlier client reads.** A question carries `asked` and `sets` only where it is one of the batch's. A work item carries `request` and `noBatch` only where it holds one. A client reads their absence as a park and null (`shared/protocol.ts`, `Question` and `WorkItem`), so no comparison of the lists' fields changed for a work item that holds neither.
- **The creation sets no request yet.** *Scope* item 4 gives a request to every work item made from an issue. Phase 2 rewrites the creation's commit and phase 4 its message (`issues`). Phase 1 built the store's field, its count and `RepositoryStore#newRequest`. The cases give the request through the store's file (`test/daemon-run.ts#handedOver`, `test/repositories.ts#writeStore`). The phase that next changes the creation sets it.
- **`records-migration.ts` reads a record with the record's kinds.** The kinds a record holds are one export (`decision-record.ts#RECORD_KINDS`), and the migration's `now` reading of `decisions.md` takes it. The class was listed with `git grep -n "DECISION_BLOCK, QUESTION_BLOCK\]" -- apps pr-check`, which named `records-migration.ts:73` and `:233`, and the second reads the earlier grammar and stays.
- **The reader's sentence for an empty block names `batch:`.** A person sees it as an unread line of the record. The case that pins it, `test/daemon-inbox.test.ts` *sends a `route` block of the routing that the reader refuses as unread*, was changed with it. `docs/iadd.md` *A work item's directory* still names the blocks "opened by `decision:` or `question:`", and the design's third *Rule changes* operation rewrites it at the settle.

### Departures in where the cases stand

- **The two refusals of a start stand in `test/chain.test.ts`**, beside the refusal for an open question in the group of a chain's start, and not in `test/daemon-inbox.test.ts` as *User scenarios* row 4 says. `Daemon#whyNoChain` reaches the question arms only after a records root, a broad gate, a base and a commit after it, which `chain-run.ts#standing` builds, and its cases stand in that group.
- **No case calls `stepOwed` for a question of the batch.** `stepOwed` reads `Standing.openQuestion`, a boolean that `chain.ts#standingOf` sets from every open question the reader returns. Its group already holds the call with the boolean true. The fact this phase adds is that the reader returns a question of the batch open, which `test/decision-record.test.ts` *reads a question asked in the batch* pins, and the refusal of a start pins end to end.
- **A whole comparison of the store's file needed the fourth count.** `git grep -n "repositories.json" -- apps/desktop/test` lists every read of the file. Two cases compare it whole, `test/daemon-work-items.test.ts:1883` and `:2050`, and they take `nextRequestId: 1`. Every other read takes one field or matches a part.

### Seen red

Each new case was run against the code as merged before its code was written, or against the merged `daemon.ts` with the phase's set aside (`git stash push -- apps/desktop/src/daemon/daemon.ts`, then `git stash pop`):

- `test/decision-record.test.ts`: the twelve cases of *the batch of a work item's record* and the two changed reader cases, all red (`withBatchQuestion is not a function`, `rerouted is not a function`, and the reader's refusals of `asked:`).
- `test/settle.test.ts` *keeps a directory whose batch waits*: red, with the source set aside: the reader refused the three records, and the settle kept all three.
- `test/repositories.test.ts` *keeps the request*: red, `store.newRequest is not a function`.
- `test/view.test.ts` *the batch of a request*: red, the module `../src/shared/batch` did not stand.
- `test/daemon-inbox.test.ts` *the batch of a request*, three cases: red against the merged daemon. The first timed out on "This daemon does not know the request \"answerBatch\"", and the other two failed at their first refusal.
- `test/chain.test.ts` *refuses a work item whose record holds an open question of its batch*: red against the merged daemon, which gave "The work item waits for the answers to its open questions. Answer them first."
- `test/daemon-word.test.ts` *commits the routing a batch's answer rewrote*: red against the merged daemon, the unknown `answerBatch`.

### Mutations

`agentic mutate`, one break each, after the commit `a4935d3d`. Each verdict is `red` unless it says otherwise, and the failing line was read for its guard:

- `record-blocks.ts`: the refusal of `sets:` without `asked: batch` (M01) and of `sets:` with no option (M02).
- `decision-record.ts`: the refusal of `batch: none` beside a question of the batch (M03), of a second one (M04), the removal of the `route` block (M05), the `Inspection` row written after `Destination` (M06), the throw of `withBatchQuestion` beside `batch: none` (M07), the two throws of `withNoBatch` (M08, M09), the id a block of the batch does not give (M10), the refusal of the review alone under the pull request (M11), and `asked` read from the block (M13).
- `chain.ts`: the refusal of `left` and `direct` in `rerouted` (M12).
- `shared/batch.ts`: a work item stopped before its batch (M14), an archived one (M15), `ready` waiting for every work item (M16), the questions of the batch alone counted (M17), `batch: none` held as a batch (M18), the order of the ids (M19).
- `repositories.ts`: the check of a stored request (M20), the count raised past every request (M21), the count read from the file (M22), and a count that is no id read as none (M22b). M22 and M22b each survived first. M22 went red once the case read a count above every request the file holds (`1a8b676b`). M22b went red once the case read a count of 2.5 over a file with no request (`d5774fd6`).
- `daemon.ts`: the request's sentence of a start (M23), the batch's sentence (M24), the check of every worktree before a write (M25, red at the bytes read after the second worktree's HEAD was detached), an answer of a route question that names no option (M26), `answerQuestions` reading the questions that park (M27), a routing HEAD does not hold left out of a commit (M28), the routing in the commit (M29), no rewrite for the route the routing holds (M30), `noBatch` in the lists (M31), `asked` and `sets` on the batch's questions alone (M32), the routing written beside the record (M33), the refusal of a request that is not ready (M34), and the subject of a commit that holds the routing (M35).

The omission of `request` from the lists for a work item that holds none has no mutation of its own. The field list of `test/daemon-work-items.test.ts` (`WORK_ITEM_FIELDS`) holds it, and that file passed at the phase boundary.

### The phase boundary

Run in `apps/desktop`, one command at a time, with no other worktree's `agentic gate` in `ps`, at `82aca136`:

- `node scripts/test-in-electron.mjs test/decision-record.test.ts test/record-blocks.test.ts test/settle.test.ts`: 3 files, 145 cases passed.
- `node scripts/test-in-electron.mjs test/repositories.test.ts test/view.test.ts`: 2 files, 711 cases passed.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-inbox.test.ts`: 112 passed, after the sentence of an empty block was changed in its case (`f1fd2938`).
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-word.test.ts`: 54 passed.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/chain.test.ts`: 137 passed.
- `node scripts/test-in-electron.mjs test/records-migration.test.ts`: 13 passed. The phase changed the kinds it reads, and the plan's cell does not name it.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-work-items.test.ts`: 135 passed, after its two comparisons of the store's file took the fourth count (`82aca136`). The cell does not name it, and it reads the lists' field set and the store's file this phase changed.

The changed files were typechecked with a tsconfig of their own that extends `apps/desktop/tsconfig.json`, with no error. The cell's `OWLERY_BACKGROUND=1 pnpm run test:app` was not run, since the spawn excluded it (`gaps.md` *Not verified*).
