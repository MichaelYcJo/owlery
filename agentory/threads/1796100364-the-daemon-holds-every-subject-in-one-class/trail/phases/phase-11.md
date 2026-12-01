# Phase 11: 1796100364-the-daemon-holds-every-subject-in-one-class

## What this phase found

### The frame held for this phase

At `ec3b0468`, the head this phase started from, `apps/desktop/test/daemon-work-items.test.ts` held 3,562 lines and `apps/desktop/test/daemon-inbox.test.ts` 2,589, as the spawn said, and the subject modules of phases 1 to 9 stood under `apps/desktop/src/daemon/` as `trail/phases/phase-9.md` lists them. The frame states nothing about these two files that the tree contradicts. Phase 10 committed its split (`0f4f1170`) while this phase built, and the build commit `065d00e3` stands on it. Phase 10's files read none of this phase's files, and this phase's files read none of phase 10's.

### Which group went where, and why

`frame/plan.md` *Alternatives considered* leaves to the build which cases of a group stand in which file and where the shared functions go. The build kept each top-level group whole wherever the group fits in one file, and cut only the two groups whose files would otherwise pass about 800 lines: "the inbox", which alone held 1,220 lines, and "what a person sets on a work item", which held 929. A group whose cases read two modules stands with the module most of its cases read. Each file opens with `// layer: pty`, since every case of it starts a `Daemon` (`docs/testing.md` *The layers*).

| File | Lines | Groups, from which file | Module its cases read |
|---|---|---|---|
| `daemon-work-items.test.ts` | 386 | "what a person sets on a work item": the pin, the mute, the group and the rename (work items) | `daemon-work-items.ts` |
| `daemon-work-items-archive.test.ts` | 545 | the same group: the archive, the restore and the delete (work items) | `daemon-work-items.ts` |
| `daemon-work-items-pane-stage.test.ts` | 174 | "the stage a pane's session runs" (inbox) | `daemon-work-items.ts` (`stageTold`, `paneStageOf`) |
| `daemon-creation.test.ts` | 670 | "work items" and "the fetch of a base" (work items) | `daemon-creation.ts` |
| `daemon-creation-issues.test.ts` | 532 | "a work item made from an issue" (work items) | `daemon-creation.ts` |
| `daemon-route-work-item.test.ts` | 392 | "the route of a work item" (work items) and "the person's change of the route that no commit holds" (inbox) | `daemon-route.ts` |
| `daemon-panes-setup.test.ts` | 262 | "the setup of a new worktree" (work items) | `daemon-panes.ts` |
| `daemon-repositories.test.ts` | 625 | "repositories" (work items) | `daemon-repositories.ts` |
| `daemon-repositories-records-place.test.ts` | 257 | "the records place of a repository" (work items) | `daemon-repositories.ts` |
| `daemon-inbox.test.ts` | 502 | "the inbox": the inbox every client is told of, the answer before it, a pane's end, name and colour, the counts read at a hello, `readLists` and the client that left before its `ready`; and "the last look" (inbox) | `daemon-clients.ts` |
| `daemon-panes-agent-state.test.ts` | 567 | "the inbox": the kinds of pane offered, the agent's state from its events, the question, the silent pane and the interrupted turn (inbox) | `daemon-panes.ts` |
| `daemon-reads-branches.test.ts` | 329 | "the inbox": the commits, the counts ahead and behind, and the branch a read makes (inbox) | `daemon-reads.ts` |
| `daemon-reads-records.test.ts` | 284 | "the inspection a work item's head holds", "the work a branch took from another work item's branch" and "the records of the back of an inspection" (inbox) | `daemon-reads.ts` |
| `daemon-record-reads.test.ts` | 454 | "the decisions made without asking", "what a work item's records say of its chain" and "the issue a work item was picked from" (inbox) | `daemon-record.ts` |
| `daemon-word-questions.test.ts` | 313 | "the questions an earlier build parked a work item with" and "the batch of a request" (inbox) | `daemon-word.ts` |

Grounds for the placements a reader could take otherwise:

- *Scope* item 7 has each of the four paths hold "the cases of the subject its name says". No module is named for the inbox. The inbox is the lists the daemon sends its clients, which `daemon-clients.ts` sends (`ClientsSubject.lists`, `broadcastInbox`, `answerReadLists`), so `daemon-inbox.test.ts` keeps the cases of the group "the inbox" that read the clients' connection, and the group "the last look" (`ClientsSubject.looked`). Its three cases of `setPane` and its two of a pane's close read the panes' handlers too; each asserts what every client is told, so they stand with the clients' connection. `daemon-work-items.test.ts` keeps what a person sets on a work item, which `daemon-work-items.ts` handles (`setWorkItem`, `planRename`, `renameWorkItem`). The `addGroup` cases of that group read `daemon-repositories.ts`, and stay in the group, whose name a case keeps (S2).
- The group "work items" holds, beside the creation, the start of a pane in a work item, which the panes' module answers. It stands whole in `daemon-creation.test.ts`, under the 800 lines, since most of its cases create a work item.
- "the decisions made without asking" reads both `RecordSubject.decided` and `readRecord` and `WordSubject.reverseDecision`. Most of its cases write and read the record, so it stands with `daemon-record.ts`.
- The names carry a suffix that says the subject wherever phase 10 could take the module's bare name for its own split (`daemon-panes-*`, `daemon-reads-*`, `daemon-route-*`, `daemon-record-*`, `daemon-word-*`), as the spawn asked. No name of this phase is one phase 10 made: phase 10 committed `daemon-machine*.test.ts`, `daemon-panes-claude.test.ts`, `daemon-panes-sessions.test.ts`, `daemon-pull-request.test.ts`, `daemon-reads-record-file.test.ts`, `daemon-role-sessions*.test.ts` and `daemon-route-commit.test.ts` at `0f4f1170`.
- The stage a pane's session runs stands in a file of its own and not beside the settings: the file of the settings imports `settled` from `daemon-work-items-cases.ts`, and the stage's group, from `daemon-inbox.test.ts`, names the word in a comment but calls no `settled`. Two groups that each meant a different `settled` would have needed one of them renamed in a case body.

Judged against `frame/design.md` *Scope* item 7 and `frame/plan.md` *Alternatives considered*, the `left to the build` row on which cases stand in which file, and `skills/implement/SKILL.md` *The frame is judged before it is built to*.

### The shared set-up of the two groups that were cut

Each group that went to more than one file took its set-up into a module of its own, as the merged part for the daemon's other modules did with `test/role-session-cases.ts`:

- `apps/desktop/test/daemon-inbox-cases.ts` holds the lines that opened "the inbox" before its first case: the type `Inbox`, `START`, `pause`, `repository`, `commit`, `inboxes` and `stateOf`.
- `apps/desktop/test/daemon-work-items-cases.ts` holds the lines that opened "what a person sets on a work item": `repository`, `silent`, `withWorkItem`, the count `refused` and `settled`, and `lossOf`, which stood further down the group. `lossOf` takes its request's id from the same count as `settled`, so the two must share one `let refused`, and an importer cannot write a binding it imports: `lossOf` therefore moved with `settled` and is the one declaration that moved out of the middle of a group.

Each line moved two spaces left and took `export` before its declaration; no other character changed. Every other declaration that stood between two cases (`answerTo`, `branched`, `listsIn`, `ASKING`, `SILENT`, `INTERRUPTED`, `ARCHIVED`, `allExited`, `archivedInbox`, `CHANGED`, `UNFORCED`, `pathsIn`, and each group's own opening lines where the group stayed whole) stands at its place in the file whose cases read it. Each file that a world serves builds it once for itself (`docs/testing.md` *One world per file*): `paneWork` in `daemon-creation.test.ts`, `daemon-inbox.test.ts` and `daemon-panes-agent-state.test.ts`; `noBranch` in `daemon-work-items.test.ts`, `daemon-reads-branches.test.ts` and `daemon-reads-records.test.ts`; and `oddTitle` in `daemon-reads-branches.test.ts`.

### State an earlier case left: none that a case leans on

The census of what a case can leave for a later one: each `let` at a file's top or a group's top in the two files at `ec3b0468` (`grep -nE '^(let|var) |^  (let|var) '`), the worlds, and the `cleanups` and the counter of `test/daemon-run.ts`. It prints three counters, `refused` of "repositories" (from 700), of "what a person sets on a work item" (from 900) and of "the last look" (from 900), beside `daemon-run.ts`'s own `refused` (from 900). A world is copied afresh for each case, and `daemon-run.ts` runs every case's cleanups after it. So the only state that runs on from one case to the next is the request id a counter gives next. A case reads that id only to wait for the answer to its own request, and the ids the cases send of themselves stay at or under 101 in "what a person sets on a work item", so any number from the counter is one the case's daemon has not seen. "repositories" and "the last look" stand whole in one file each, so their counts run as before. After the cut of "what a person sets on a work item", each of its two files starts the count at 900. No case leaned on the value an earlier case left, so the phase wrote no set-up to stand for one and owes no `agentic mutate` run for one. A mutation of the count would hold whether two requests of one case get two ids, which is no state an earlier case left.

A comment in a moved case that points at a neighbour would read false once the neighbour moved. `grep -n -i -E 'this file|above|below|case before|previous case|next case|earlier case|same file'` over the new files, and a search of the two cut groups for a comment that names a case, `before`, `earlier`, `later`, `above` or `below`, print one such comment: "as in the case before" in "the work a branch took from another work item's branch". That group stands whole in `daemon-reads-records.test.ts`, so its case before is the same case. This is a sample: a search of words finds the spellings it names.

### The runs

Each run below was taken from `apps/desktop`.

- R2 before the split, at `ec3b0468`: `node scripts/test-in-electron.mjs test/daemon-work-items.test.ts test/daemon-inbox.test.ts --reporter=json --outputFile=<scratch>/before.json` exited 0: 259 cases, 259 passed (`daemon-inbox.test.ts` 114 cases in 70.2 s, `daemon-work-items.test.ts` 145 in 46.5 s, the two files beside each other in one run).
- `node apps/desktop/scripts/tests-reading.mjs` over the 17 paths this phase changed, from the repository's top, printed the 15 test files of the table above and no other file.
- R2 after the split, at the tree of `065d00e3`: `node scripts/test-in-electron.mjs <the 15 files> --reporter=json --outputFile=<scratch>/after.json` exited 0: 259 cases, 259 passed. The file times, the 15 files beside each other in one run: `daemon-word-questions.test.ts` 18.1 s, `daemon-record-reads.test.ts` 14.1 s, `daemon-reads-records.test.ts` 12.0 s, `daemon-work-items-archive.test.ts` 11.3 s, `daemon-panes-agent-state.test.ts` 9.4 s, `daemon-creation.test.ts` 8.4 s, `daemon-inbox.test.ts` 8.3 s, `daemon-repositories.test.ts` 7.7 s, `daemon-creation-issues.test.ts` 7.5 s, `daemon-work-items.test.ts` 7.3 s, `daemon-work-items-pane-stage.test.ts` 4.8 s, `daemon-reads-branches.test.ts` 4.4 s, `daemon-route-work-item.test.ts` 4.0 s, `daemon-panes-setup.test.ts` 3.4 s, `daemon-repositories-records-place.test.ts` 2.7 s. Each stands under the 60 s budget of the layer `pty`, where the two files before stood past it in the budget report the spawn cites. Their sum, 123.4 s, is 6.7 s over the two files' 116.7 s before: the worlds the new files build and each file's own start. The split was made for the files' size (`docs/testing.md` *The budget*), and these times are those of one run on one machine.
- S2: the sorted full names of the two reports, written by `names.py` under the scratch directory, compared with `diff before-names.txt after-names.txt`, printed nothing and exited 0, at 259 names each.
- Every line of a case's body stands unchanged: a count of each non-empty line of the two files at `ec3b0468` against each line of the 17 files at `065d00e3` (`lines.py` under the scratch directory; phase 10's commit `0f4f1170` left the two files as they stood) leaves 77 lines that only the old files hold and 301 that only the new files hold. The 77 are the old headers, the old import lines, and the opening lines of the two cut groups and `lossOf` at two more spaces of indent. The 301 are the new headers, the new import lines, the worlds' declarations, the two describe lines and three closing lines of the groups that were cut, and those same opening lines with `export` and two spaces less. The cases' lines were cut from the file at the head by line ranges, by `split.py` under the scratch directory, and no hand edited them.
- R1: `pnpm run typecheck` exited 0 at `065d00e3`, with a clean tree. A probe with `--noUnusedLocals` named no import of the 17 files that no line reads. It names `d` in the case of `daemon-word-questions.test.ts` that archives a work item and answers its questions, which the case's body declared in `daemon-inbox.test.ts` too, and which the move keeps.
- No unit adds behaviour: the phase moves cases and their set-up and changes no source file. So no case was written new and no `agentic mutate` run is owed (`skills/verify/SKILL.md` *The narrow command still has to be able to fail*, the row of names or places only). R3 is not owed, since no path under `apps/desktop/src/` changed.
- The census of the old paths, `git grep -n -E 'daemon-(inbox|work-items)\.test' -- . ':!agentory/threads' ':!apps/desktop/measurements'`, prints the `check:` lines of `docs/architecture.md`, `docs/product.md`, `docs/iadd.md` and their Korean editions alone. *Scope* leaves those lines to the hand that re-points them after the parts of #532 merge, and both paths stay files of the tree. No comment under `apps/` or `scripts/` names either file.
- The whole suite, the repository-wide typecheck and the documents' leg belong to the broad gate. They are `unverified` here, in the row of `gaps.md` `## Not verified`.

### What the next phases need

This is the last phase of `frame/plan.md` *Phases*. The bound's part of #532 reads the size of each file this phase made; none passes 670 lines.
