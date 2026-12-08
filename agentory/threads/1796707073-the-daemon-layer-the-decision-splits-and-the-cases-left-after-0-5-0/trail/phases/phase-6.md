# Phase 6: 1796707073-the-daemon-layer-the-decision-splits-and-the-cases-left-after-0-5-0

## What this phase found

The phase started from `deeaf61c`. Its build commit is `9e4670ca`, and `a4a26e34` shortens two waits of `daemon-open-pull-request.test.ts` (*Scope* item 4, below). The closing read of the range found that `daemon-inbox-cases.ts`'s header did not name `daemon-reads-branches-pane.test.ts`, which imports it; `2b15dbf1` names it, and the eight files `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/daemon-inbox-cases.ts` lists passed at it, 104 tests. `git diff --stat deeaf61c 2b15dbf1 -- apps/desktop/src` prints nothing.

**The frame holds (read).** `frame/design.md` H1 to H4 and *Scope* items 3, 4, 6 and 7 hold for the files of the phase. The build met no case whose body H3's sorts do not cover. One sort of work item (3)'s G9 at `7f6069f2` was overturned by the body: the cut of a question's text in `daemon-panes-agent-state.test.ts` is applied inside `daemon-panes.ts#PanesSubject`, so its row reads `after a split` (H3 below).

**The class is 27 files, found by G4's command at `deeaf61c` (executed).** `grep -l '^// layer: pty$' apps/desktop/test/*.test.ts`, kept to the names from `daemon-n` to `daemon-z`, lists them. They hold 352 cases, 382 tests with the rows of their `it.each` tables. `daemon-panes-alive.test.ts`, which phase 4 made, is among them, and its four rows here are phase 4's. `daemon-reads-build-commits.test.ts` opens with `// layer: daemon` since phase 1, so the command does not list it.

**How the cases that start a pane were found (executed).** All 27 files were given `// layer: daemon` and ran together at `deeaf61c` under the guard, with the JSON reporter, under a 1-minute load of 2.60: `node scripts/test-in-electron.mjs --reporter=default --reporter=json --outputFile.json=<file> <27 files>` in `apps/desktop`. The run took 985 s, since each case whose pane the guard refused waits 30 s for an answer. 4 files passed whole and 23 failed, with 245 of 382 tests failing:

| File | Tests | Passed under the guard |
|---|---|---|
## daemon-new-inspection.test.ts 6/6 passed, file status passed
## daemon-open-pull-request.test.ts 13/14 passed, file status failed
## daemon-panes-agent-state.test.ts 1/28 passed, file status failed
## daemon-panes-alive.test.ts 0/4 passed, file status failed
## daemon-panes-claude.test.ts 0/15 passed, file status failed
## daemon-panes-sessions.test.ts 1/12 passed, file status failed
## daemon-panes-setup.test.ts 1/18 passed, file status failed
## daemon-pull-request.test.ts 11/11 passed, file status passed
## daemon-reads-branches.test.ts 10/19 passed, file status failed
## daemon-reads-record-file.test.ts 0/2 passed, file status failed
## daemon-reads-records.test.ts 12/13 passed, file status failed
## daemon-record-reads.test.ts 14/16 passed, file status failed
## daemon-repositories-records-place.test.ts 10/11 passed, file status failed
## daemon-repositories.test.ts 8/22 passed, file status failed
## daemon-resume.test.ts 0/15 passed, file status failed
## daemon-role-sessions-end.test.ts 0/14 passed, file status failed
## daemon-role-sessions-grants.test.ts 0/5 passed, file status failed
## daemon-role-sessions-ledger.test.ts 0/10 passed, file status failed
## daemon-role-sessions.test.ts 0/25 passed, file status failed
## daemon-route-commit.test.ts 5/14 passed, file status failed
## daemon-route-work-item.test.ts 4/14 passed, file status failed
## daemon-shared-github.test.ts 6/6 passed, file status passed
## daemon-word-questions.test.ts 11/11 passed, file status passed
## daemon-word.test.ts 20/25 passed, file status failed
## daemon-work-items-archive.test.ts 1/22 passed, file status failed
## daemon-work-items-pane-stage.test.ts 0/11 passed, file status failed
## daemon-work-items.test.ts 3/19 passed, file status failed

Each failing case was then read at its body, and each passing case for what it reads (H3 below). Every failing case started a pane: through a creation that named a kind, through `start`, or through a helper that creates with the kind `shell`, `daemon-run.ts#withWorkItems`, `daemon-work-items-cases.ts#withWorkItem` and `daemon-role-sessions-cases.ts#withWorkItem`.

**Which files take `daemon` whole, which part, and which stay (left to the build).**
- Whole, with no change but their first line: `daemon-new-inspection.test.ts`, `daemon-pull-request.test.ts`, `daemon-shared-github.test.ts` and `daemon-word-questions.test.ts`.
- Whole, once their work items are created with no kind of pane (H2): `daemon-work-items.test.ts`, whose calls of `daemon-work-items-cases.ts#withWorkItem` now pass `null`; `daemon-role-sessions-end.test.ts`, `daemon-role-sessions-grants.test.ts`, `daemon-role-sessions-ledger.test.ts` and `daemon-reads-record-file.test.ts`, whose helper `daemon-role-sessions-cases.ts#withWorkItem` now names no kind unless its new fourth argument names `shell`; and `daemon-repositories-records-place.test.ts`, whose one creation names none.
- Parted, the pane-free cases keeping the path under `daemon`, their creations naming no kind, and the cases that read a pane moving to a new `pty` file:
  - `daemon-open-pull-request.test.ts` gives the press refused while a pane's stage stands to `daemon-open-pull-request-pane.test.ts`.
  - `daemon-reads-records.test.ts` gives the head's inspection beside a pane that prints a verdict to `daemon-reads-records-pane.test.ts`.
  - `daemon-record-reads.test.ts` gives the decision written while the work items' panes run to `daemon-record-reads-pane.test.ts`.
  - `daemon-reads-branches.test.ts` gives the commit read beside the shell pane listed with no agent state to `daemon-reads-branches-pane.test.ts`.
  - `daemon-repositories.test.ts` gives four removals that meet a running pane to `daemon-repositories-panes.test.ts`.
  - `daemon-route-commit.test.ts` gives nine changes held by a working pane or its stage to `daemon-route-commit-panes.test.ts`.
  - `daemon-route-work-item.test.ts` gives the route a pane is started with, twice, and the route sent while a working pane holds the commit, to `daemon-route-work-item-panes.test.ts`.
  - `daemon-word.test.ts` gives five words held by a working pane to `daemon-word-panes.test.ts`.
  - `daemon-work-items-archive.test.ts` gives eight archives and deletes that meet a running pane to `daemon-work-items-archive-panes.test.ts`.
  - `daemon-role-sessions.test.ts` gives the ids counted apart from a pane's to `daemon-role-sessions-panes.test.ts`.
- Parted the other way, the `pty` cases keeping the path: `daemon-panes-setup.test.ts` gives the plan, a creation that runs no command and a setup pane that could not start to the new `daemon-panes-setup-no-pane.test.ts` (`daemon`). `daemon-panes-agent-state.test.ts` gives the kinds `ready` offers, and `daemon-panes-sessions.test.ts` a hook carried as a neutral event, to `daemon.test.ts`, whose subject is the daemon's server and its hello. Neither case starts a pane, and each passed under the guard.
- Kept in `pty` whole, each case reading its pane: `daemon-panes-alive.test.ts`, `daemon-panes-claude.test.ts`, `daemon-resume.test.ts` and `daemon-work-items-pane-stage.test.ts`.

**The names of the new files, and the helpers they share (left to the build).** Each part takes its source's name with `-pane` where it holds one case and `-panes` where it holds more, or `-no-pane` where it is the `daemon` part, as phase 4 named them. The helpers that a source and its part both use moved out of the test files into modules of their own: `daemon-route-commit-cases.ts` and `daemon-word-cases.ts`, both new. The other parts define the few helpers they use, as the sources did. `daemon-work-items-cases.ts`'s header names the new archive part. No helper changed what it does except `daemon-role-sessions-cases.ts#withWorkItem`, as above. `node apps/desktop/scripts/tests-reading.mjs` names, for each new module, the two files that import it with `citations.test.ts` and `file-sizes.test.ts`.

**Bodies the phase changed, past the line of the layer and the creations' kinds.** Each moved case holds its body unchanged; `node` compared each with the text it left, and the comparison printed "same text" for each. The cases kept under `daemon` changed only where a pane the case did not read left a trace:
- `daemon-role-sessions-end.test.ts`: two cases took the pane's `output` out of their read of every message, and the comment that named the work item's shell pane; they now read every message. Two cases gave the pane a command that exits at once so that only the headless session held the daemon, and one waited for that exit; both now create with no kind and wait for nothing.
- `daemon-role-sessions-ledger.test.ts`: the delete and the archive named the creation's pane among what runs, and now name nothing running.
- `daemon-repositories.test.ts`: the name's case took the pane's `output` out of its read, and now reads every message; the two cases of a headless session gave the pane a command that exits at once and waited for its exit, and now create with no kind and wait for nothing.
- `daemon-work-items-archive.test.ts`: five cases gave the pane a command that exits at once and waited until no pane ran (`allExited`, now gone with its last caller), and now create with `null` and wait for nothing. Seven named the creation's pane among what runs, and now name nothing running. "answers an archive and a restore that name no work item it holds" read the pane listed alive after the refusals, and now reads that the lists hold no pane.
- `daemon-route-work-item.test.ts`: the refused change of route named a pane in its archive, and now names nothing running; its daemon's pane command is gone.
- `daemon-record-reads.test.ts`: the case of `record-times.json` gave its daemon a silent pane command, which is gone.
- `daemon-panes-setup-no-pane.test.ts`: the creation and the lists the two moved setup cases read held the creation's pane, and now hold none; their creations name no kind.
- `daemon-open-pull-request.test.ts`: the two waits of *Scope* item 4 below.

**Departures: the `check:` lines whose rule now stands on cases of two files (*Scope* item 3, G11's method, read).** `git grep -n -E '^check:' -- 'docs/*.md' ':!docs/*.ko.md'`, kept to the lines that name one of the files a case left, listed 46 lines. Each line's rule was read against each case that left. Each line below takes the named file, on the `.md` and on the same line of the `.ko.md`, which `grep -cxF` found once in each edition. The fold is the orchestrator's, after phase 7 (`frame/plan.md` *Judgments of the run*; `gaps.md`).
- `docs/architecture.md` line 469, *A person's press in a work item's view opens its pull request*: its sentence that the press is refused while a pane's stage stands stands on the case now in `daemon-open-pull-request-pane.test.ts`.
- `docs/architecture.md` line 363, an inspection read from the head commit alone: its sentence that a pane's output decides nothing stands on the case now in `daemon-reads-records-pane.test.ts`.
- `docs/architecture.md` line 406, `docs/product.md` line 14 and `docs/product.md` line 38, the decisions made without asking: the decision written with its grounds and sent to every client stands on the case now in `daemon-record-reads-pane.test.ts`. Line 38's sentence that the view says a word no commit holds and why stands too on the cases now in `daemon-word-panes.test.ts`, so line 38 takes both files.
- `docs/product.md` lines 47 and 59, a branch's counts and the branch Owlery makes at the first commit: the case now in `daemon-reads-branches-pane.test.ts` asserts the branch made at the read and its count ahead of the base.
- `docs/architecture.md` line 115, a headless run stopped at a request: the delete that stops a headless session, in `daemon-work-items-archive-panes.test.ts`, asserts it failed and that a request stopped it.
- `docs/architecture.md` line 299, a repository removed on its own and written nowhere in the person's repository: the removal that ends a running pane, in `daemon-repositories-panes.test.ts`, asserts both.
- `docs/product.md` line 209, Owlery deletes nothing without the person's word: the refused and the forced deletes now in `daemon-work-items-archive-panes.test.ts`, and the removal that deletes the work items now in `daemon-repositories-panes.test.ts`, stand on it, so line 209 takes both files.
- `docs/architecture.md` line 439 and `docs/iadd.md` line 63, the route a person changes in the view: the changes a working pane or its stage holds now stand in `daemon-route-commit-panes.test.ts`. `frame/design.md` `## Rule changes` already changes both lines for phase 3's `chain-pane.test.ts`, so the fold adds the file to those operations.
- `docs/product.md` line 62, the form's route and the route named to each pane: the route each pane is started with, and the route sent while a working pane holds the commit, now stand in `daemon-route-work-item-panes.test.ts`.
- `docs/architecture.md` line 366, a word written while a session works is committed once it has ended: the cases now in `daemon-word-panes.test.ts`.
- `docs/architecture.md` line 302 and `docs/product.md` line 41, the setup a repository names and a setup that fails: the creation that runs no command but the one it carries, the setup pane that could not start and the plan now stand in `daemon-panes-setup-no-pane.test.ts`.
- No departure for the other lines. `docs/architecture.md` lines 360, 308, 430, 314, 54, 436, 654, 124, 127, 143, 37, 43, 45 and 48, `docs/product.md` lines 101, 71, 94, 77 and 44, `docs/iadd.md` lines 233, 82, 180, 186 and 214, and `docs/testing.md` line 102 hold no case that left, read at their rules' sentences. Line 48 names `daemon-panes-sessions.test.ts` for the API error's turn; the hook case that left is a `PreToolUse` carried as a neutral event, and no sentence of line 48 states it. The two cases that joined `daemon.test.ts` stand under no line that names their source.

**#1008's clears in the files this phase rewrote (*Scope* item 6, read).** `grep -n 'messages.length = 0'` over the files the phase changed lists 22 clears.
- The moved cases keep theirs with their bodies: `daemon-record-reads-pane.test.ts` lines 28 and 29, `daemon-repositories-panes.test.ts` line 141, `daemon-work-items-archive-panes.test.ts` lines 65 and 114. Each was as safe in its source as it is now.
- `daemon-word-questions.test.ts` lines 46, 82 and 132 and `daemon-record-reads.test.ts` lines 103, 147, 159 and 397 stand in bodies the phase did not change.
- `daemon-work-items-cases.ts#withWorkItem` line 49 empties `messages` after the rename's inbox. `daemon-work-items.test.ts` lines 105, 130, 178, 322, 334 and 346, `daemon-work-items-archive.test.ts` lines 56 and 292 and `daemon-reads-branches.test.ts` line 307 follow an answer or an inbox the case awaited. Twelve reads after those clears take the type of every message, the reading #1008 names, by `grep -n 'c\.messages\.map((m) => m\.type)\|expect(c\.messages)\|c\.messages\.slice(0'` over the three files: `daemon-work-items.test.ts` lines 53, 64, 96, 139, 168, 202, 224, 333, 338 and 372, and `daemon-work-items-archive.test.ts` lines 65 and 141. Each follows the answers of the acts sent before its clear, as it did with a pane. With no pane, no pane's start or exit can send a message after the clear, so each is safe on the ground it stood on before, with one source of a late message fewer.

**`daemon-open-pull-request.test.ts` (*Scope* item 4, executed and read).** The file ran alone in 32.8 s after the build. Its hotfix case waited up to 3 s for the daemon's read of the branches after the base moved, and the four cases of the watch for the reads after each commit they make, at the default of 3,000 ms of `daemon-reads.ts#ReadsSubject`'s poll. No case asserts that interval. `a4a26e34` gives each of those daemons `commitPollMs: 50`, and the file then ran alone in 16.6 s under a load of 3.93, its 13 cases passing. Its cases of a second or more after that: "ties the branch's one open pull request" (1.5 s), "refuses with the daemon's sentence" (1.6 s) and "runs one press of a work item at a time" (1.6 s) each start two or three daemons on copies of their worlds and wait on answers; the watch's four cases (1.1 to 2.4 s) wait on the watch's reads 100 ms apart, which they assert. `daemon-line-comments.test.ts` and `comment-stages.test.ts`, the item's two other files, were read by phases 4 and 3.

**A10 (read).** No case moved to a function call and none was removed, so no unit adds behaviour and no `agentic mutate` run is owed. The kept "function now" rows keep one arm end to end, and the call that holds each stands where its row names.

**Seen red (not shown).** The assertions changed above that a list holds no pane, and the reads of every message that no longer take a pane's output out, were not shown red. In the layer `daemon` the guard fails a case whose daemon starts a pane before any of those assertions reads it, as phase 4 found for "answers a start in a work item whose folder is gone". `gaps.md` *Not done* names this.

The line numbers of this record are those at `a4a26e34`.

**H3 (read).** One table for each file of the class, headed by the path it had at `deeaf61c`. A row of a case that moved names the file it stands in now. A sort of `after a split` or `function now`, and each row's unit, are the sort work item (3)'s `frame/design.md` G9 at `7f6069f2` gives the same title, but for the one row the body overturned. G9 has no row for these cases, whose rows say `running system`: the four of `daemon-panes-alive.test.ts`, which take phase 4's sorts, "starts the setup pane of a creation that names no kind" of phase 2, "answers a framer session's writes" of `daemon-role-sessions-grants.test.ts`, and "commits at a daemon's start a word" and "commits nothing for the blocks a stage" of `daemon-word.test.ts`. "Passed under the guard of `daemon`" is the result at `9e4670ca` (executed, *Runs of the phase* below). A `pty` row's case failed under the guard in the run above.

### `apps/desktop/test/daemon-new-inspection.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| refuses a press on a cleared inspection | running system | daemon | - | Its work items stand in the store before its daemon starts (`daemon-run.ts#withStoredWorkItems` or `chain-run.ts#standing`); it starts no pane, and passed under the guard of `daemon`. |
| runs no round after a small hand | running system | daemon | - | Its work items stand in the store before its daemon starts (`daemon-run.ts#withStoredWorkItems` or `chain-run.ts#standing`); it starts no pane, and passed under the guard of `daemon`. |
| refuses a press on a lapsed inspection | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-start.ts#ChainStartSubject.startInspection` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| runs a fix pass and a later | running system | daemon | - | Its work items stand in the store before its daemon starts (`daemon-run.ts#withStoredWorkItems` or `chain-run.ts#standing`); it starts no pane, and passed under the guard of `daemon`. |
| offers a first inspection on a branch | running system | daemon | - | Its work items stand in the store before its daemon starts (`daemon-run.ts#withStoredWorkItems` or `chain-run.ts#standing`); it starts no pane, and passed under the guard of `daemon`. |
| refuses a first inspection on the direct | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-start.ts#ChainStartSubject.startInspection` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |

### `apps/desktop/test/daemon-open-pull-request.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| pushes a cleared head by its id | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| opens a ready pull request on a | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| refuses a head that holds no cleared | after a split | daemon | `apps/desktop/src/daemon/daemon-open-pull-request.ts#OpenPullRequestSubject.openAtRequest` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| ties the branch's one open pull request | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| refuses with the daemon's sentence and calls | after a split | daemon | `apps/desktop/src/daemon/daemon-open-pull-request.ts#OpenPullRequestSubject.openAtRequest` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| refuses while the daemon's chain of the | after a split | daemon | `apps/desktop/src/daemon/daemon-open-pull-request.ts#OpenPullRequestSubject.openAtRequest` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| refuses while a stage of a pane's | after a split | pty | `apps/desktop/src/daemon/daemon-open-pull-request.ts#OpenPullRequestSubject.openAtRequest` | It reads the refusal while a pane's stage stands, which the daemon keeps only while the pane runs. It stands in `daemon-open-pull-request-pane.test.ts` now. |
| reads the inspection at the head again | after a split | daemon | `apps/desktop/src/daemon/daemon-open-pull-request.ts#OpenPullRequestSubject.openAtRequest` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| runs one press of a work item | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| has the watch read a pull request | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| has the watch rewrite the body of | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| has the watch try a failed rewrite of a head again only | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| has the watch try a failed rewrite of a head again once | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| has the watch rewrite no body where | after a split | daemon | `apps/desktop/src/daemon/daemon-open-pull-request.ts#OpenPullRequestSubject.openAtRequest` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |

### `apps/desktop/test/daemon-panes-agent-state.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| offers in `ready` the kinds of pane | running system | daemon | - | It reads the kinds of pane `ready` offers, and starts no pane; it passed under the guard of `daemon`. It stands in `daemon.test.ts` now. |
| tells a session's state as its agent's | running system | pty | - | It reads the state a pane's agent events give. |
| sends an inbox when the state changes, | running system | pty | - | It reads the inboxes a pane's state changes send. |
| keeps a pane of a kind that | running system | pty | - | It reads the state of a shell pane and a Claude Code pane. |
| lists a session that waits as waiting | running system | pty | - | It reads a waiting pane listed to a later client. |
| carries with a session's state the time | running system | pty | - | It reads the time, the tool and the text of a pane's state. |
| lists a Claude Code session whose turn | running system | pty | - | It reads the waiting state of a pane's turn that ended on an API error. |
| leaves a working Claude Code session working | running system | pty | - | It reads a pane left working at a subagent's error. |
| reads no session log of a pane whose | running system | pty | - | It reads that no session log of a pane is read after an API error. |
| keeps what the event that began a | running system | pty | - | It reads the state's time, text and tool kept through later events of the pane. |
| lists a session whose agent asks a | running system | pty | - | It reads the question a pane's agent asks, as its state. |
| keeps 2000 characters of a question's text, | after a split | pty | `apps/desktop/src/daemon/daemon-panes.ts#PanesSubject` | It reads the question a pane's agent asks, as the pane's state; the subject cuts each field of the questions, and `daemon-text.test.ts` holds `daemon-text.ts#cutText` alone by a call, so the sort of work item (3)'s G9, `function now`, does not hold. |
| lists a pane that sent no event | running system | pty | - | It reads a silent pane called waiting. |
| (each) never calls a pane waiting by silence | running system | pty | - | It reads that a pane with an event is never called waiting by silence. |
| takes the waiting of a silent pane | running system | pty | - | It reads the waiting of a silent pane taken away at its session's start. |
| keeps the time of the silence, and | running system | pty | - | It reads the time of the silence kept for a pane. |
| keeps a silent pane of a kind | running system | pty | - | It reads a silent shell pane kept at no state. |
| never calls a pane waiting whose process | running system | pty | - | It reads a pane whose process exited never called waiting. |
| sends nothing for the silence of a | running system | pty | - | It reads a closed pane's silence sending nothing. |
| calls no pane waiting after the daemon | running system | pty | - | It reads no silence called after the close while a pane's process lives. |
| lists a Claude Code session whose tool | running system | pty | - | It reads the interruption from a pane's session log. |
| lists a Claude Code session whose reply | running system | pty | - | It reads the interrupted reply of a pane. |
| keeps an interrupted session waiting, from the | running system | pty | - | It reads an interrupted pane kept waiting. |
| leaves a session working where its session | running system | pty | - | It reads a pane's session log that never stands or is removed. |
| watches a session log again at the | running system | pty | - | It reads a pane's session log watched again. |
| reads no session log of a pane that | running system | pty | - | It reads no session log of a pane that is not working. |
| reads no session log after the daemon | running system | pty | - | It reads no session log after the close while a pane's process lives. |

### `apps/desktop/test/daemon-panes-alive.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| stays while a session is alive, though | running system | pty | - | It reads that the daemon, which runs a live pane, never asks to exit, which the daemon holds only while the pane runs. |
| sends in `ready` lists that a load reads as a daemon that runs something while a pane | running system | pty | - | It reads the lists of `ready` while a pane is alive, which the daemon lists only while the pane runs. |
| sends in `ready` lists that a load reads as a daemon that runs something while a headless | running system | pty | - | It reads the work item's pane listed as not alive once its process exited, the pane's exit. |
| counts the panes that are alive, and | running system | pty | - | It reads the count of live panes and of a pane whose agent works, which the daemon keeps only while those panes run. |

### `apps/desktop/test/daemon-panes-claude.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| launches a Claude Code pane of a work item on | running system | pty | - | It reads the command, the folder and the settings each Claude Code pane is started with, the pane's start. |
| names in the command of a Claude | running system | pty | - | It reads the projects folder named in a Claude Code pane's command, the pane's start. |
| launches a Claude Code pane of a work item whose worktree holds Owlery's | running system | pty | - | It reads the bundle, the run folder's head and the chain command's launcher a pane is started with, the pane's start. |
| (each) launches a Claude Code pane of a work item whose worktree holds %s | running system | pty | - | It reads the arguments and the variables a Claude Code pane of a worktree on no chain of Owlery's is started with, the pane's start. |
| gives a pane none of the pane | running system | pty | - | It reads the variables each pane is started with, the pane's start. |
| leaves every file under the person's Claude | running system | pty | - | It reads each folder a pane on the owl chain is started with, through its process's end. |
| changes a running Claude Code pane's account: | running system | pty | - | It reads the pane's process ended and started again under the new account, its start and its state. |
| tells a Claude Code pane of a | running system | pty | - | It reads the issue's record a changed pane is started with again, the pane's start. |
| drops the stage a changed pane's session | running system | pty | - | It reads the stage a pane told dropped at the exit of the process a change ends, while the pane stays. |
| keeps the name and the colour `setPane` | running system | pty | - | It reads a pane's name and colour through a change of its account, and a sign-in pane's. |
| refuses with its reason, and ends nothing, | running system | pty | - | It reads each refused change leaving its pane running, and the pane's exit. |
| drops on a changed pane what the | running system | pty | - | It reads the state a changed pane's events give and what its old process left, and its output. |
| starts no process for a change whose | running system | pty | - | It reads the pane that ends as its process ended, and its output. |
| refuses a change whose pane's process has | running system | pty | - | It reads a pane whose process outlives the change's wait, and its exit. |

### `apps/desktop/test/daemon-panes-sessions.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| starts a session and streams its output | running system | pty | - | It reads the pane's output as it streams. |
| keeps a session alive when its client | running system | pty | - | It reads the pane kept alive and its output replayed to a client that comes back. |
| sends a reconnecting client each line once: | running system | pty | - | It reads each line of the pane's output once, replayed and live. |
| sends a session's output only to the | running system | pty | - | It reads which clients receive the pane's output. |
| sends a client that detached no further | running system | pty | - | It reads the pane's output a detached client no longer receives, and its replay. |
| forgets a session's kept output at a | running system | pty | - | It reads the pane's kept output forgotten and the replay after. |
| keeps the modes a session's program set | running system | pty | - | It reads the modes the pane's program set, kept first in the replay. |
| ends a session's output with the exit | running system | pty | - | It reads the pane's exit line in its output and its replay. |
| takes a size sent for a session | running system | pty | - | It reads a size taken for a pane whose process exited. |
| tells every client when a session ends, | running system | pty | - | It reads the pane's end told to every client and listed. |
| gives each session's process the pane's id | running system | pty | - | It reads the pane's id and the hook socket its process is given, from its output. |
| carries a hook as a neutral event, | running system | daemon | - | It reads the agent event the daemon sends for a hook, with no pane started, and passed under the guard of `daemon`. It stands in `daemon.test.ts` now. |

### `apps/desktop/test/daemon-panes-setup.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| copies the included ignored paths and runs | running system | pty | - | It reads the setup pane started before the creation's pane, its output and its end. |
| starts the setup pane of a creation | running system | pty | - | It reads the setup pane a creation with no kind starts, its output and its end. |
| records a command that exits with another | running system | pty | - | It reads the setup pane's end with another code, and the creation's pane alive. |
| records a command whose process a signal | running system | pty | - | It reads the setup pane's end by a signal. |
| runs the command though an included path | running system | pty | - | It reads the setup pane's end after a failed copy. |
| runs the setup's command with the work item's block in | running system | pty | - | It reads the block in the setup pane's output, at the creation and at a run again. |
| runs the setup's command with the work item's block where | running system | pty | - | It reads the block in the setup pane's output under the shell `SHELL` names. |
| gives a work item in a repository | running system | pty | - | It reads the one pane the creation named, listed alone. |
| runs at a creation no command but | running system | daemon | - | Its creations named the kinds `claude` and `shell` only to have work items, and now name none, so no pane opens (H2) and the lists it reads hold none where they held the creations' panes; it passed under the guard of `daemon`. It stands in `daemon-panes-setup-no-pane.test.ts` now. |
| records a setup whose pane the person | running system | pty | - | It reads the setup pane closed and archived before its command ended. |
| keeps a setup running while its command | running system | pty | - | It reads the setup kept running while another pane of the work item exits. |
| leaves a setup that runs as the | running system | pty | - | It reads the setup pane cut by the daemon's stop, read at the next daemon. |
| names after a restart no pane of | running system | pty | - | It reads the pane id a new daemon gives again, no setup pane, and the setup run again in a pane. |
| runs the setup again at a person's | running system | pty | - | It reads the setup run again in a new pane, and the earlier setup pane taken off the lists. |
| refuses to run the setup again while | after a split | pty | `apps/desktop/src/daemon/daemon-panes.ts#PanesSubject.runSetup` | It reads the refusals while the setup pane's command runs, and that pane's close. |
| records a setup whose pane could not | running system | daemon | - | Its creation named the kind `claude` only to have a work item, and now names none, so no pane opens (H2) and the lists it reads hold none where they held the creation's pane; the setup pane's start throws in the daemon's own code, before any pty. It passed under the guard of `daemon`. It stands in `daemon-panes-setup-no-pane.test.ts` now. |
| starts no setup pane where an archive | running system | pty | - | It reads that no setup pane starts where an archive began, beside the creation's pane. |
| names in a plan the command .worktreesetup | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. It stands in `daemon-panes-setup-no-pane.test.ts` now. |

### `apps/desktop/test/daemon-pull-request.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| reads the pull request at a client's | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| reads again soon while GitHub's head is | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| lists a failed check with its address, | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| reads a merged and a closed pull | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| keeps what the last read gave where | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| says where no gh stands on the | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| calls gh for no work item while | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| reads the pull request again at a | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| answers a `readLists` once `listsWaitMs` has passed | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| reads the pull request again after the | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| ends at its close the watch's call | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |

### `apps/desktop/test/daemon-reads-branches.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| shows a commit made in a work | running system | pty | - | It reads the shell pane its creation opened as listed with no agent state, what the daemon keeps of the pane while it runs. It stands in `daemon-reads-branches-pane.test.ts` now. |
| asks git for a branch's log and | running system | daemon | - | Its creation named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| reads the branches of a repository's two | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| tells every client how far a work item's branch is ahead of its | running system | daemon | - | Its creation named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| tells every client how far a work item's branch is ahead of a | running system | daemon | - | Its creation named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| gives a work item cut from no | running system | daemon | - | Its creation is its fact, and named the kind `shell`; it now names none and opens no pane (H2), and passed under the guard of `daemon`. |
| gives a work item whose branch is | running system | daemon | - | Its creation named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| tells every client of a branch that | running system | daemon | - | Its creation named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| reads a work item with no branch | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| makes the branch owlery/<slug of the title> | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| names the branch it makes after the | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| numbers the branch it makes -2 where | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| takes up the branch its worktree's HEAD names, | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| takes up the branch its worktree's HEAD names | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| reads the base's hotfix prefix at the | running system | daemon | - | Its creation is its fact, and named the kind `shell`; it now names none and opens no pane (H2), and passed under the guard of `daemon`. |
| makes no branch at the base commit | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| makes no branch while a rebase is | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| sends no inbox while the counts stay | running system | daemon | - | Its creation named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| gives a work item from before the | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |

### `apps/desktop/test/daemon-reads-record-file.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| answers a `readRecordFile` with the text the | running system | daemon | - | Its work item's creation, `daemon-role-sessions-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| reads no record's text for a `readRecordFile` | running system | daemon | - | Its work item's creation, `daemon-role-sessions-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |

### `apps/desktop/test/daemon-reads-records.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| sends the route left to the orchestrator | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| lapses a cleared work item within the | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| lapses a cleared work item when the | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| sends the commits the records at the | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| sends a lapsed inspection's sentence cut at | after a split | daemon | `apps/desktop/src/daemon/daemon-reads.ts#ReadsSubject` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| sends a work item with no `inspection` | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| sends no inspection for a work item | running system | pty | - | It reads what the pane printed, a verdict the daemon does not take, beside the head's inspection. It stands in `daemon-reads-records-pane.test.ts` now. |
| sends `took` at the head that merged | function now | daemon | `apps/desktop/src/daemon/chain/standing.ts#whyTookUnmerged` | The function this row names decides it, and `chain-standing.test.ts` holds it by a call; the case keeps one arm end to end through the daemon's socket, starts no pane, and passed under the guard of `daemon`. |
| still names the merge where the stored | function now | daemon | `apps/desktop/src/daemon/chain/standing.ts#whyTookUnmerged` | The function this row names decides it, and `chain-standing.test.ts` holds it by a call; the case keeps one arm end to end through the daemon's socket, starts no pane, and passed under the guard of `daemon`. |
| answers a `readBackRecords` with what the records | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| answers a `readBackRecords` of a work item | after a split | daemon | `apps/desktop/src/daemon/daemon-reads.ts#ReadsSubject.readBackRecords` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| names the commit that lapsed an inspection, | after a split | daemon | `apps/desktop/src/daemon/daemon-reads.ts#ReadsSubject.readBackRecords` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| sends each earlier inspection the head's records | after a split | daemon | `apps/desktop/src/daemon/daemon-reads.ts#ReadsSubject.readBackRecords` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |

### `apps/desktop/test/daemon-record-reads.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| writes a decision into the record of | running system | pty | - | It reads that the lists keep the shell pane each work item's creation opened (`daemon-run.ts#withWorkItems`) while a decision is written, "no session changes", which the daemon keeps only while the panes run. It stands in `daemon-record-reads-pane.test.ts` now. |
| writes what was decided, its grounds and | after a split | daemon | `apps/desktop/src/daemon/daemon-record.ts#RecordSubject.decided` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| writes nothing and tells no client for | after a split | daemon | `apps/desktop/src/daemon/daemon-record.ts#RecordSubject.decided` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| reads the record as the store: a | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| sends a fence that opens like an | after a split | daemon | `apps/desktop/src/daemon/daemon-record.ts#RecordSubject.decided` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| sends a `route` block of the routing | after a split | daemon | `apps/desktop/src/daemon/daemon-record.ts#RecordSubject.decided` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| reverses a decision at a `reverseDecision`: the | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| sends each decision as its block stands: | after a split | daemon | `apps/desktop/src/daemon/daemon-record.ts#RecordSubject.decided` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| keeps each block's time as its own: | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| lists an archived work item under `archived` | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| leaves `record-times.json` at its start as it | running system | daemon | - | Its creation, which gives the id it asserts, is its fact, and named the kind `shell`; it now names none and opens no pane (H2), and passed under the guard of `daemon`. |
| stays up where a record cannot be | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| reads a record that is a link | after a split | daemon | `apps/desktop/src/daemon/daemon-word.ts#WordSubject.reverseDecision` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| sends a work item whose worktree holds | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| reads the records of a work item's | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| reads the issue from issue.md of a | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |

### `apps/desktop/test/daemon-repositories-records-place.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| answers planRecords with a recordsPlan that names | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| names a main checkout whose records stand | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| sets up at setUpRecords with the plan's | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| refuses a setup the person did not | after a split | daemon | `apps/desktop/src/daemon/daemon-repositories.ts#RepositoriesSubject.setUpRecords` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| reads what a repository holds of the | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| reads the records place of a repository | running system | daemon | - | Its creation named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| tells the window that a repository's check | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| names, in a plan that moves the check, each | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| names, in a plan that moves the check, a work item whose records | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| names, in a plan that moves the check, a work item whose worktree's | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| names, in a plan that moves the check, a work item with | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |

### `apps/desktop/test/daemon-repositories.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| carries in `ready` and in an `inbox` | running system | daemon | - | Its creation named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| lists an archived work item in `archived` | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| adds the repository a folder is inside, | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| keeps aside a `repositories.json` it cannot read, | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| adds a repository it keeps no second | running system | daemon | - | Its creation named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| answers an add in a folder outside | after a split | daemon | `apps/desktop/src/daemon/daemon-repositories.ts#RepositoriesSubject.addRepository` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| shows a hidden repository again when its | running system | daemon | - | Its creation is its fact, and named the kind `shell`; it now names none and opens no pane (H2), and passed under the guard of `daemon`. |
| starts from the work items a build | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| adds the repository a linked worktree belongs | running system | daemon | - | Its creation is its fact, and named the kind `shell`; it now names none and opens no pane (H2), and passed under the guard of `daemon`. |
| answers an add, a plan and a | after a split | daemon | `apps/desktop/src/daemon/daemon-repositories.ts#RepositoriesSubject.addRepository` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| removes a repository with no work item | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| gives a repository the name a person | running system | daemon | - | Its creation named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| starts a repository's new work items from | running system | daemon | - | Its creation is its fact, and named the kind `shell`; it now names none and opens no pane (H2), and passed under the guard of `daemon`. |
| stores an icon of one character, an | after a split | daemon | `apps/desktop/src/daemon/daemon-repositories.ts#RepositoriesSubject.addRepository` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| hides a repository and shows it again: | running system | daemon | - | Its creation named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| removes a repository whose work item has | running system | pty | - | It reads the removal refused and then let through by the running pane it names, and the pane's exit. It stands in `daemon-repositories-panes.test.ts` now. |
| ends a working headless session of a | running system | daemon | - | Its creation named the kind `shell` with a pane that exited at once, and the case waited for that exit so that the headless session alone ran; it now names no kind and waits for no exit, so it opens no pane (H2), and passed under the guard of `daemon`. |
| stops the run of a headless session | running system | daemon | - | Its creation named the kind `shell` with a pane that exited at once, and the case waited for that exit so that the headless session alone ran; it now names no kind and waits for no exit, so it opens no pane (H2), and passed under the guard of `daemon`. |
| removes a repository only after a creation | running system | daemon | - | Its creation is its fact, and named the kind `shell`; it now names none and opens no pane (H2), and passed under the guard of `daemon`. |
| refuses a removal where a pane's process | running system | pty | - | It reads a pane whose process outlives the removal's wait, by its output, and a pane started while the removal waits. It stands in `daemon-repositories-panes.test.ts` now. |
| removes a repository with its work items | running system | pty | - | It reads the pane of the work item that holds a file left running by the delete that stopped there. It stands in `daemon-repositories-panes.test.ts` now. |
| starts no pane in a work item | running system | pty | - | It reads a pane whose process outlives the removal's delete, by its output, and the pane a start opens after the refusal. It stands in `daemon-repositories-panes.test.ts` now. |

### `apps/desktop/test/daemon-resume.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| keeps the conversation a pane's own hook | running system | pty | - | It reads the conversation a pane's hook command names, kept past its daemon, and the pane the next daemon lists. |
| takes a pane's conversation from its own | running system | pty | - | It reads the conversation a pane's own events give it, and the resume. |
| offers a resume on a pane whose | running system | pty | - | It reads the resume offered on a pane whose process ended, and the pane resumed in place. |
| names a gone place and offers no | after a split | pty | `apps/desktop/src/daemon/daemon-resume.ts#ResumeSubject.resume` | It reads the gone places named on a pane whose resume is refused. |
| names in the pane, at the refusal | running system | pty | - | It reads the line printed in the pane at the refusal of its resume. |
| refuses a resume where a pane of | after a split | pty | `apps/desktop/src/daemon/daemon-resume.ts#ResumeSubject.resume` | It reads the refusal where a pane of the daemon started on the conversation. |
| refuses a resume whose account was removed | after a split | pty | `apps/desktop/src/daemon/daemon-resume.ts#ResumeSubject.resume` | It reads the resume refused and the pane started under no other account. |
| starts one process on a conversation: it | after a split | pty | `apps/desktop/src/daemon/daemon-resume.ts#ResumeSubject.resume` | It reads the refusals where a live pane runs the conversation, and the one process started. |
| refuses a resume, saying it cannot tell | after a split | pty | `apps/desktop/src/daemon/daemon-resume.ts#ResumeSubject.resume` | It reads the refusal of a pane's resume where the live listing fails. |
| refuses a resume of a pane the | after a split | pty | `apps/desktop/src/daemon/daemon-resume.ts#ResumeSubject.resume` | It reads the refusals of a resume of a pane the daemon does not list, a running one and a shell, and a shell pane's record. |
| takes a pane's record out at its | running system | pty | - | It reads a pane's record taken out at its close, a delete and a removal, and kept at an archive. |
| keeps a pane's record at an archive | running system | pty | - | It reads a pane's record kept at an archive that removes the folder, and the pane listed as archived. |
| takes out, as a creation gives a | running system | pty | - | It reads the records an earlier work item left under an id, taken out at a creation that opens a pane. |
| lists no pane from a record of | running system | pty | - | It reads that no pane is listed from a record of a kind that declares no resume. |
| refuses a change of a pane's account | after a split | pty | `apps/desktop/src/daemon/daemon-resume.ts#ResumeSubject.resume` | It reads the refusal of a change of a pane's account where its kind declares no resume. |

### `apps/desktop/test/daemon-role-sessions-end.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| stops every run still going when the | running system | daemon | - | Its work item's creation, `daemon-role-sessions-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| waits at its close until each run | running system | daemon | - | Its work item's creation, `daemon-role-sessions-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| stops a run whose adapter was asked | running system | daemon | - | Its work item's creation, `daemon-role-sessions-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| starts nothing more for a session whose | running system | daemon | - | Its work item's creation, `daemon-role-sessions-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| asks the adapter for no run where | running system | daemon | - | Its work item's creation, `daemon-role-sessions-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| carries what the agent's process printed on | running system | daemon | - | Its work item's creation, `daemon-role-sessions-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| writes into a session that ended the | running system | daemon | - | Its work item's creation, `daemon-role-sessions-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| stops a session still working at its | running system | daemon | - | Its work item's creation, `daemon-role-sessions-cases.ts#withWorkItem`, named the kind `shell`, and a pane that exited at once left the headless session alone; it now names no kind and waits for no exit, so it opens no pane (H2), and passed under the guard of `daemon`. |
| stops at its limit a session whose | running system | daemon | - | Its work item's creation, `daemon-role-sessions-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| stops a working session at a client's | running system | daemon | - | Its work item's creation, `daemon-role-sessions-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2), and its read of every message after the stop takes no pane's `output` out any more; it passed under the guard of `daemon`. |
| keeps the sessions that ended last, as | running system | daemon | - | Its work item's creation, `daemon-role-sessions-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| counts toward the bound no session that | running system | daemon | - | Its work item's creation, `daemon-role-sessions-cases.ts#withWorkItem`, named the kind `shell`, and a pane that exited at once left the headless session alone; it now names no kind and waits for no exit, so it opens no pane (H2), and passed under the guard of `daemon`. |
| changes nothing at an exit that arrives | running system | daemon | - | Its work item's creation, `daemon-role-sessions-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2), and its read of every message after the stop takes no pane's `output` out any more; it passed under the guard of `daemon`. |
| changes nothing at a start that fails | running system | daemon | - | Its work item's creation, `daemon-role-sessions-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |

### `apps/desktop/test/daemon-role-sessions-grants.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| answers a crafter's request at a build | function now | daemon | `apps/desktop/src/daemon/role-grants.ts#verdictOn` | The function this row names decides it, and `role-grants.test.ts` holds it by a call; the case keeps one arm end to end through the daemon's socket, and its work item's creation now names no kind (H2), so it starts no pane, and passed under the guard of `daemon`. |
| answers a framer session's writes by the | running system | daemon | - | Its work item's creation, `daemon-role-sessions-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| starts no framer where the worktree holds | after a split | daemon | `apps/desktop/src/daemon/daemon-role-sessions.ts#RoleSessionsSubject.startRoleSession` | The decision stands in the function this row names, and the case reads it through the daemon's socket; its work item's creation now names no kind (H2), so it starts no pane, and passed under the guard of `daemon`. |
| takes back nothing at a request its | running system | daemon | - | Its work item's creation, `daemon-role-sessions-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| starts a session only through an adapter | after a split | daemon | `apps/desktop/src/daemon/daemon-role-sessions.ts#RoleSessionsSubject.startRoleSession` | The decision stands in the function this row names, and the case reads it through the daemon's socket; its work item's creation now names no kind (H2), so it starts no pane, and passed under the guard of `daemon`. |

### `apps/desktop/test/daemon-role-sessions-ledger.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| keeps one entry for each session that | running system | daemon | - | Its work item's creation, `daemon-role-sessions-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| names in each entry the agent's definition | running system | daemon | - | Its work item's creation, `daemon-role-sessions-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| names no session in the entry of | running system | daemon | - | Its work item's creation, `daemon-role-sessions-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| outlives the daemon in a file of | running system | daemon | - | Its work item's creation, `daemon-role-sessions-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| enters a session its limit stopped with | running system | daemon | - | Its work item's creation, `daemon-role-sessions-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| enters a session a request stopped with | running system | daemon | - | Its work item's creation, `daemon-role-sessions-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| enters each session still working when the | running system | daemon | - | Its work item's creation, `daemon-role-sessions-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| keeps what a failed session reported: the | running system | daemon | - | Its work item's creation, `daemon-role-sessions-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| keeps a deleted work item's entries in | running system | daemon | - | Its work item's creation, `daemon-role-sessions-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2) and its delete names nothing running; it passed under the guard of `daemon`. |
| answers a read of an archived work | after a split | daemon | `apps/desktop/src/daemon/daemon-role-sessions.ts#RoleSessionsSubject.readLedger` | The decision stands in the function this row names, and the case reads it through the daemon's socket; its work item's creation now names no kind (H2) and its archive names nothing running, so it starts no pane, and passed under the guard of `daemon`. |

### `apps/desktop/test/daemon-role-sessions.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| starts no session at a message of | running system | daemon | - | Its work item's creation, `daemon-role-sessions-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| runs a session against the fake adapter: | running system | daemon | - | Its work item's creation, `daemon-role-sessions-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| launches a stage on the person's default | running system | daemon | - | Its work item's creation, `daemon-role-sessions-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| keeps a stage's range that `setStageModel` set | running system | daemon | - | Its work item's creation, `daemon-role-sessions-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| launches a stage on the nearest end | running system | daemon | - | Its work item's creation, `daemon-role-sessions-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| reads no workflow where it is given | running system | daemon | - | Its work item's creation, `daemon-role-sessions-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| launches a session from its stage in | running system | daemon | - | Its work item's creation, `daemon-role-sessions-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| starts the session in the work item's | running system | daemon | - | Its work item's creation, `daemon-role-sessions-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| gives each role's session the places its | running system | daemon | - | Its work item's creation, `daemon-role-sessions-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| ends the prompt a framer's, a proofer's, | running system | daemon | - | Its work item's creation, `daemon-role-sessions-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| removes a session's scratch folder once the | running system | daemon | - | Its work item's creation, `daemon-role-sessions-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| starts no role's session where git names | after a split | daemon | `apps/desktop/src/daemon/daemon-role-sessions.ts#RoleSessionsSubject.startRoleSession` | The decision stands in the function this row names, and the case reads it through the daemon's socket; its work item's creation now names no kind (H2), so it starts no pane, and passed under the guard of `daemon`. |
| launches a role: the session starts as | running system | daemon | - | Its work item's creation, `daemon-role-sessions-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| launches each pair the protocol lists | running system | daemon | - | Its work item's creation, `daemon-role-sessions-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| holds a role session to its limit | running system | daemon | - | Its work item's creation, `daemon-role-sessions-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| carries the usage the adapter reports, takes | running system | daemon | - | Its work item's creation, `daemon-role-sessions-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| keeps the id and the model a | running system | daemon | - | Its work item's creation, `daemon-role-sessions-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| says a session failed, with the adapter's | running system | daemon | - | Its work item's creation, `daemon-role-sessions-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| says a session failed, with the result's | running system | daemon | - | Its work item's creation, `daemon-role-sessions-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| says a session failed, with the exit | running system | daemon | - | Its work item's creation, `daemon-role-sessions-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| tells nobody of the exit that follows | running system | daemon | - | Its work item's creation, `daemon-role-sessions-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| lists a finished session, with its answer, | running system | daemon | - | Its work item's creation, `daemon-role-sessions-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| lists no headless session where none was | running system | pty | - | It reads that the headless sessions' ids count apart from the pane id the work item's shell pane holds; its creation passes `shell` to `daemon-role-sessions-cases.ts#withWorkItem`. It stands in `daemon-role-sessions-panes.test.ts` now. |
| carries only the fields the protocol names, | running system | daemon | - | Its work item's creation, `daemon-role-sessions-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| refuses a session it cannot start with | after a split | daemon | `apps/desktop/src/daemon/daemon-role-sessions.ts#RoleSessionsSubject.startRoleSession` | The decision stands in the function this row names, and the case reads it through the daemon's socket; its work item's creation now names no kind (H2), so it starts no pane, and passed under the guard of `daemon`. |

### `apps/desktop/test/daemon-route-commit.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| commits the change at the message where | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| declares the directory with the new route | after a split | daemon | `apps/desktop/src/daemon/daemon-route.ts#RouteSubject.changeRouteAtRequest` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| commits nothing while a pane's session of | after a split | pty | `apps/desktop/src/daemon/daemon-route.ts#RouteSubject.changeRouteAtRequest` | It reads the change held while a Claude Code pane's agent says it works, or while its stage stands, which the daemon keeps only while the pane runs. It stands in `daemon-route-commit-panes.test.ts` now. |
| commits nothing while a pane's stage stands | after a split | pty | `apps/desktop/src/daemon/daemon-route.ts#RouteSubject.changeRouteAtRequest` | It reads the change held while a Claude Code pane's agent says it works, or while its stage stands, which the daemon keeps only while the pane runs. It stands in `daemon-route-commit-panes.test.ts` now. |
| commits the change over a `routing.md` that | after a split | pty | `apps/desktop/src/daemon/daemon-route.ts#RouteSubject.changeRouteAtRequest` | It reads the change held while a Claude Code pane's agent says it works, or while its stage stands, which the daemon keeps only while the pane runs. It stands in `daemon-route-commit-panes.test.ts` now. |
| commits the change over the routing a | after a split | pty | `apps/desktop/src/daemon/daemon-route.ts#RouteSubject.changeRouteAtRequest` | It reads the change held while a Claude Code pane's agent says it works, or while its stage stands, which the daemon keeps only while the pane runs. It stands in `daemon-route-commit-panes.test.ts` now. |
| writes `routing.md` back as it stood where | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| writes nothing at the commit's turn where a person | after a split | pty | `apps/desktop/src/daemon/daemon-route.ts#RouteSubject.changeRouteAtRequest` | It reads the change held while a Claude Code pane's agent says it works, or while its stage stands, which the daemon keeps only while the pane runs. It stands in `daemon-route-commit-panes.test.ts` now. |
| writes nothing at the commit's turn where a second | after a split | pty | `apps/desktop/src/daemon/daemon-route.ts#RouteSubject.changeRouteAtRequest` | It reads the change held while a Claude Code pane's agent says it works, or while its stage stands, which the daemon keeps only while the pane runs. It stands in `daemon-route-commit-panes.test.ts` now. |
| writes the change over the routing a | after a split | pty | `apps/desktop/src/daemon/daemon-route.ts#RouteSubject.changeRouteAtRequest` | It reads the change held while a Claude Code pane's agent says it works, or while its stage stands, which the daemon keeps only while the pane runs. It stands in `daemon-route-commit-panes.test.ts` now. |
| commits the second of two changes alone | after a split | pty | `apps/desktop/src/daemon/daemon-route.ts#RouteSubject.changeRouteAtRequest` | It reads the change held while a Claude Code pane's agent says it works, or while its stage stands, which the daemon keeps only while the pane runs. It stands in `daemon-route-commit-panes.test.ts` now. |
| commits nothing for an archived work item, | after a split | pty | `apps/desktop/src/daemon/daemon-route.ts#RouteSubject.changeRouteAtRequest` | It reads the change held while a Claude Code pane's agent says it works, or while its stage stands, which the daemon keeps only while the pane runs. It stands in `daemon-route-commit-panes.test.ts` now. |
| takes back the routing and the directory | after a split | daemon | `apps/desktop/src/daemon/daemon-route.ts#RouteSubject.changeRouteAtRequest` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| says a change waits for nothing while | after a split | daemon | `apps/desktop/src/daemon/daemon-route.ts#RouteSubject.changeRouteAtRequest` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |

### `apps/desktop/test/daemon-route-work-item.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| stores the route a creation carries, sends | running system | pty | - | It reads the route and its day each pane of the work item is started with, the pane's start. It stands in `daemon-route-work-item-panes.test.ts` now. |
| keeps a pane's answer as the route | running system | pty | - | It reads the route a later pane is started with after a pane's answer, the pane's start. It stands in `daemon-route-work-item-panes.test.ts` now. |
| refuses to keep a pane's answer, with | after a split | daemon | `apps/desktop/src/daemon/daemon-route.ts#RouteSubject.routeKept` | The decision stands in the function this row names, and the case reads it through the daemon's socket; its creation named the kind `shell` only to have a work item and now names none (H2), so it starts no pane, and passed under the guard of `daemon`. |
| refuses a route that does not read, | after a split | daemon | `apps/desktop/src/daemon/daemon-creation.ts#CreationSubject.createWorkItem` | Its creations the daemon refuses open no pane, and the ones it makes now name no kind (H2); it passed under the guard of `daemon`. |
| refuses a merge where the work item | after a split | daemon | `apps/desktop/src/daemon/daemon-creation.ts#CreationSubject.createWorkItem` | Its creations the daemon refuses open no pane, and the ones it makes now name no kind (H2); it passed under the guard of `daemon`. |
| keeps the patterns of the branches the | after a split | daemon | `apps/desktop/src/daemon/daemon-repositories.ts#RepositoriesSubject.setRepository` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| refuses a setting whose patterns hold a | after a split | daemon | `apps/desktop/src/daemon/daemon-repositories.ts#RepositoriesSubject.setRepository` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| starts no chain for a work item | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-start.ts#ChainStartSubject` | The decision stands in the function this row names, and the case reads it through the daemon's socket; its creation now names no kind (H2), so it starts no pane, and passed under the guard of `daemon`. |
| refuses the person's change of the route | after a split | daemon | `apps/desktop/src/daemon/daemon-route.ts#RouteSubject.changeRouteAtRequest` | The decision stands in the function this row names, and the case reads it through the daemon's socket; its creations now name no kind and its archive names nothing running (H2), so it starts no pane, and passed under the guard of `daemon`. |
| writes the routing of a first chain start from the route the person chose | running system | daemon | - | Its creation is its fact, and named the kind `shell`; it now names none and opens no pane (H2), and passed under the guard of `daemon`. |
| writes the routing of a first chain start from the route the person answered | running system | daemon | - | Its creation named the kind `shell` only to have a work item for the pane's answer the case gives the daemon, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| sends the stored answer as the work | running system | pty | - | It reads the route sent while the commit waits for a Claude Code pane whose agent says it works, which the daemon keeps only while the pane runs. It stands in `daemon-route-work-item-panes.test.ts` now. |
| sends with each work item the answers | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| sends with each work item the name | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |

### `apps/desktop/test/daemon-shared-github.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| searches by the mark at a request | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| counts the copies of a GitHub source | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| reads the mark only where the repository | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| offers no mark and calls no gh | after a split | daemon | `apps/desktop/src/daemon/daemon-shared-github.ts#SharedGitHubSubject.readMark` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| says that no gh stands on the | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| ends a gh call under way at | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |

### `apps/desktop/test/daemon-word-questions.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| ends the park at an `answerQuestions`: each | running system | daemon | - | Its work items stand in the store before its daemon starts (`daemon-run.ts#withStoredWorkItems` or `chain-run.ts#standing`); it starts no pane, and passed under the guard of `daemon`. |
| refuses an `answerQuestions` that leaves an open | after a split | daemon | `apps/desktop/src/daemon/daemon-word.ts#WordSubject.answerQuestions` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| takes an answer for an archived work | running system | daemon | - | Its work items stand in the store before its daemon starts (`daemon-run.ts#withStoredWorkItems` or `chain-run.ts#standing`); it starts no pane, and passed under the guard of `daemon`. |
| writes the answers of every work item | running system | daemon | - | Its work items stand in the store before its daemon starts (`daemon-run.ts#withStoredWorkItems` or `chain-run.ts#standing`); it starts no pane, and passed under the guard of `daemon`. |
| refuses an `answerBatch` that leaves an open | after a split | daemon | `apps/desktop/src/daemon/daemon-word.ts#WordSubject.answerBatchAtRequest` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| leaves the routing of a judged direct | after a split | daemon | `apps/desktop/src/daemon/daemon-word.ts#WordSubject.answerBatchAtRequest` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| writes the `Models` row from the answers | after a split | daemon | `apps/desktop/src/daemon/daemon-word.ts#WordSubject.answerBatchAtRequest` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| compares the answer to a question of a | after a split | daemon | `apps/desktop/src/daemon/daemon-word.ts#WordSubject.answerBatchAtRequest` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| answers a question of a model for | after a split | daemon | `apps/desktop/src/daemon/daemon-word.ts#WordSubject.answerBatchAtRequest` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| compares the answer to a question of the | after a split | daemon | `apps/desktop/src/daemon/daemon-word.ts#WordSubject.answerBatchAtRequest` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| answers the question that parks a work | after a split | daemon | `apps/desktop/src/daemon/daemon-word.ts#WordSubject.answerQuestions` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |

### `apps/desktop/test/daemon-word.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| commits a reversal where no session of | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| commits a step the person marked taken | after a split | daemon | `apps/desktop/src/daemon/daemon-word.ts#WordSubject.markStepTaken` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| rewrites the `Branch` row of the work | after a split | daemon | `apps/desktop/src/daemon/daemon-work-items.ts#WorkItemsSubject.renameWorkItem` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| waits at its close for a rename | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| refuses a rename of the branch while | after a split | daemon | `apps/desktop/src/daemon/daemon-work-items.ts#WorkItemsSubject.renameWorkItem` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| (each) refuses a reversal and an answer where | function now | daemon | `apps/desktop/src/daemon/worktree-stands.ts#whyNoCommit` | The function this row names decides it, and `worktree-stands.test.ts` holds it by a call; the case keeps one arm end to end through the daemon's socket, starts no pane, and passed under the guard of `daemon`. |
| refuses a reversal and an answer for | after a split | daemon | `apps/desktop/src/daemon/daemon-word.ts#WordSubject.reverseDecision` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| commits nothing where the worktree leaves its | after a split | daemon | `apps/desktop/src/daemon/daemon-word.ts#WordSubject.reverseDecision` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| takes the words of one worktree in | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| waits at its close for a word | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| leaves the record written and not committed while a | after a split | pty | `apps/desktop/src/daemon/daemon-word.ts#WordSubject` | It reads the word held while a Claude Code pane's agent says it works, until its turn ends, its interruption or its process's exit, which the daemon keeps only while the pane runs. It stands in `daemon-word-panes.test.ts` now. |
| leaves the record written and not committed while the | after a split | daemon | `apps/desktop/src/daemon/daemon-word.ts#WordSubject` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| makes no commit of a word left | after a split | pty | `apps/desktop/src/daemon/daemon-word.ts#WordSubject` | It reads the word held while a Claude Code pane's agent says it works, until its turn ends, its interruption or its process's exit, which the daemon keeps only while the pane runs. It stands in `daemon-word-panes.test.ts` now. |
| names the commit of a reversal and | after a split | pty | `apps/desktop/src/daemon/daemon-word.ts#WordSubject.answerQuestions` | It reads the word held while a Claude Code pane's agent says it works, until its turn ends, its interruption or its process's exit, which the daemon keeps only while the pane runs. It stands in `daemon-word-panes.test.ts` now. |
| commits a word left while the work | running system | pty | - | It reads the word held while a Claude Code pane's agent says it works, until its turn ends, its interruption or its process's exit, which the daemon keeps only while the pane runs. It stands in `daemon-word-panes.test.ts` now. |
| makes the commits of one worktree one | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| says in the log why a record | after a split | daemon | `apps/desktop/src/daemon/daemon-word.ts#WordSubject.reverseDecision` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| answers `done` and keeps the record written | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| commits the routing a batch's answer rewrote | after a split | daemon | `apps/desktop/src/daemon/daemon-word.ts#WordSubject.answerBatchAtRequest` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| says a word waits for nothing while | after a split | daemon | `apps/desktop/src/daemon/daemon-word.ts#WordSubject` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| commits a word left for a working | running system | pty | - | It reads the word held while a Claude Code pane's agent says it works, until its turn ends, its interruption or its process's exit, which the daemon keeps only while the pane runs. It stands in `daemon-word-panes.test.ts` now. |
| ends a commit whose `pre-commit` hook never | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| ends at its close a commit under | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| commits at a daemon's start a word | running system | daemon | - | Its work items stand in the store before its daemon starts (`daemon-run.ts#withStoredWorkItems` or `chain-run.ts#standing`); it starts no pane, and passed under the guard of `daemon`. |
| commits nothing for the blocks a stage | running system | daemon | - | Its work items stand in the store before its daemon starts (`daemon-run.ts#withStoredWorkItems` or `chain-run.ts#standing`); it starts no pane, and passed under the guard of `daemon`. |

### `apps/desktop/test/daemon-work-items-archive.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| archives a work item whose pane runs | running system | pty | - | It reads the archive that ends the pane it names, the pane listed as exited, and its output replayed after the restore. It stands in `daemon-work-items-archive-panes.test.ts` now. |
| stops a working headless session of a | running system | daemon | - | Its work item's creation named the kind `shell` with a pane that exited at once, and the case waited for that exit so that only the headless session held the work item; it is now given `null` and waits for no exit, so it opens no pane (H2), and passed under the guard of `daemon`. |
| archives a work item with no running | running system | daemon | - | Its work item's creation named the kind `shell` with a pane that exited at once, and the case waited for that exit so that only the headless session held the work item; it is now given `null` and waits for no exit, so it opens no pane (H2), and passed under the guard of `daemon`. |
| waits at its close for the read | running system | daemon | - | Its work item's creation named the kind `shell` with a pane that exited at once, and the case waited for that exit so that only the headless session held the work item; it is now given `null` and waits for no exit, so it opens no pane (H2), and passed under the guard of `daemon`. |
| answers an archive and a restore that | after a split | daemon | `apps/desktop/src/daemon/daemon-archive.ts#ArchiveSubject.archiveWorkItem` | The decision stands in the function this row names, and the case reads it through the daemon's socket; its creation is now given `null` (H2), and the lists it reads after the refusals hold no pane where they held the creation's alive one, so it starts no pane, and passed under the guard of `daemon`. |
| reads git for no archived work item, | running system | daemon | - | Its work item's creation, `daemon-work-items-cases.ts#withWorkItem`, named the kind `shell`, and the archive or the delete named that pane among what runs; the creation is now given `null`, the request names nothing running, and no pane opens (H2). It passed under the guard of `daemon`. |
| archives a work item though a pane | running system | pty | - | It reads a pane whose process outlives the archive's wait, by its output, and its exit. It stands in `daemon-work-items-archive-panes.test.ts` now. |
| answers a `readLoss` with what a delete | running system | daemon | - | Its work item's creation, `daemon-work-items-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and is now given `null`, so it opens no pane (H2); it passed under the guard of `daemon`. |
| deletes a work item that would lose | running system | pty | - | It reads the delete that ends the pane it names and takes it off the lists. It stands in `daemon-work-items-archive-panes.test.ts` now. |
| deletes a work item with no branch | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| frees the block of a work item | running system | daemon | - | Its work item's creation, `daemon-work-items-cases.ts#withWorkItem`, named the kind `shell`, and the archive or the delete named that pane among what runs; the creation is now given `null`, the request names nothing running, and no pane opens (H2). It passed under the guard of `daemon`. |
| keeps the block of an archived work | running system | daemon | - | Its work item's creation, `daemon-work-items-cases.ts#withWorkItem`, named the kind `shell`, and the archive or the delete named that pane among what runs; the creation is now given `null`, the request names nothing running, and no pane opens (H2). It passed under the guard of `daemon`. |
| refuses a delete of a work item that | running system | pty | - | It reads the refused delete that leaves the pane running. It stands in `daemon-work-items-archive-panes.test.ts` now. |
| refuses a delete whose stamp is of | after a split | pty | `apps/desktop/src/daemon/daemon-work-items.ts#WorkItemsSubject.deleteWorkItem` | It reads a delete refused for not naming the running pane, and the pane left running. It stands in `daemon-work-items-archive-panes.test.ts` now. |
| reads the loss once more after the | running system | pty | - | It reads the file the pane's process writes as it ends, after the delete ended it. It stands in `daemon-work-items-archive-panes.test.ts` now. |
| reads the loss once more only after | running system | daemon | - | Its work item's creation named the kind `shell` with a pane that exited at once, and the case waited for that exit so that only the headless session held the work item; it is now given `null` and waits for no exit, so it opens no pane (H2), and passed under the guard of `daemon`. |
| goes on with a delete past a | running system | daemon | - | Its work item's creation named the kind `shell` with a pane that exited at once, and the case waited for that exit so that only the headless session held the work item; it is now given `null` and waits for no exit, so it opens no pane (H2), and passed under the guard of `daemon`. |
| refuses a delete where a pane's process | running system | pty | - | It reads a pane whose process outlives the delete's wait, by its output, and the pane a start opens after. It stands in `daemon-work-items-archive-panes.test.ts` now. |
| refuses a delete of a work item while | running system | pty | - | It reads a pane whose process outlives the archive's wait, by its output, while a delete is refused. It stands in `daemon-work-items-archive-panes.test.ts` now. |
| leaves the removal of a changed worktree | running system | daemon | - | Its work item's creation, `daemon-work-items-cases.ts#withWorkItem`, named the kind `shell`, and the archive or the delete named that pane among what runs; the creation is now given `null`, the request names nothing running, and no pane opens (H2). It passed under the guard of `daemon`. |
| deletes an archived work item, and takes | running system | daemon | - | Its work item's creation, `daemon-work-items-cases.ts#withWorkItem`, named the kind `shell`, and the archive or the delete named that pane among what runs; the creation is now given `null`, the request names nothing running, and no pane opens (H2). It passed under the guard of `daemon`. |
| runs a delete after a creation that | running system | daemon | - | Its work item's creation, `daemon-work-items-cases.ts#withWorkItem`, named the kind `shell`, and the archive or the delete named that pane among what runs; the creation is now given `null`, the request names nothing running, and no pane opens (H2). It passed under the guard of `daemon`. |

### `apps/desktop/test/daemon-work-items-pane-stage.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| holds the stage a live pane of | running system | pty | - | It reads the stage a live pane tells, which the daemon holds only while the pane runs. |
| holds no stage told with the id | running system | pty | - | It reads the stage refused for another work item's pane, an exited pane and no pane. |
| drops the stage a pane told before | running system | pty | - | It reads the stage dropped when the daemon ended the pane. |
| drops the stage at a `stage-ended` line, | running system | pty | - | It reads the stage dropped at a `stage-ended` line of a live pane. |
| drops the stage a pane told once | running system | pty | - | It reads the stage dropped once the pane is closed and once its process exits. |
| carries a broad gate that asks for | running system | pty | - | It reads the broad gate's ask as a stage beside a live pane's. |
| enters one entry in the ledger for | running system | pty | - | It reads the ledger's entry of a stage a live pane told ended. |
| enters the stage a line of another | running system | pty | - | It reads the entry of a stage a pane's next line ends. |
| enters no stage a pane did not | running system | pty | - | It reads that no stage is entered at a pane's end, an archive or a close. |
| enters a null model where the line | running system | pty | - | It reads the entry of a pane's stage with a null model. |
| enters the stage the chain command's `owed` | running system | pty | - | It reads the stage the chain command's `owed` handed a pane's session, and its entry. |

### `apps/desktop/test/daemon-work-items.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| pins and mutes a work item at | running system | daemon | - | Its work item's creation, `daemon-work-items-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and is now given `null`, so it opens no pane (H2); it passed under the guard of `daemon`. |
| answers a `setWorkItem` that changes nothing, and | running system | daemon | - | Its work item's creation, `daemon-work-items-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and is now given `null`, so it opens no pane (H2); it passed under the guard of `daemon`. |
| answers a `setWorkItem` that names no work | after a split | daemon | `apps/desktop/src/daemon/daemon-work-items.ts#WorkItemsSubject.setWorkItem` | The decision stands in the function this row names, and the case reads it through the daemon's socket; its creation is now given `null` (H2), so it starts no pane, and passed under the guard of `daemon`. |
| adds a group to a repository at | running system | daemon | - | Its work item's creation, `daemon-work-items-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and is now given `null`, so it opens no pane (H2); it passed under the guard of `daemon`. |
| answers an `addGroup` with an empty name, | after a split | daemon | `apps/desktop/src/daemon/daemon-repositories.ts#RepositoriesSubject.addGroup` | The decision stands in the function this row names, and the case reads it through the daemon's socket; its creation is now given `null` (H2), so it starts no pane, and passed under the guard of `daemon`. |
| moves a work item into a group | running system | daemon | - | Its work item's creation, `daemon-work-items-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and is now given `null`, so it opens no pane (H2); it passed under the guard of `daemon`. |
| answers a `setWorkItem` whose group is a | after a split | daemon | `apps/desktop/src/daemon/daemon-work-items.ts#WorkItemsSubject.setWorkItem` | The decision stands in the function this row names, and the case reads it through the daemon's socket; its creation is now given `null` (H2), so it starts no pane, and passed under the guard of `daemon`. |
| renames a work item without its branch: | running system | daemon | - | Its work item's creation, `daemon-work-items-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and is now given `null`, so it opens no pane (H2); it passed under the guard of `daemon`. |
| refuses an empty name, a name of | after a split | daemon | `apps/desktop/src/daemon/daemon-work-items.ts#WorkItemsSubject.renameWorkItem` | The decision stands in the function this row names, and the case reads it through the daemon's socket; its creation is now given `null` (H2), so it starts no pane, and passed under the guard of `daemon`. |
| renames the branch too where the rename | running system | daemon | - | Its work item's creation, `daemon-work-items-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and is now given `null`, so it opens no pane (H2); it passed under the guard of `daemon`. |
| answers a rename of the branch with | after a split | daemon | `apps/desktop/src/daemon/daemon-work-items.ts#WorkItemsSubject.renameWorkItem` | The decision stands in the function this row names, and the case reads it through the daemon's socket; its creation is now given `null` (H2), so it starts no pane, and passed under the guard of `daemon`. |
| answers a `planRename` with the branch a | running system | daemon | - | Its work item's creation, `daemon-work-items-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and is now given `null`, so it opens no pane (H2); it passed under the guard of `daemon`. |
| answers a `planRename` of a work item | running system | daemon | - | Its work items stand in the store before its daemon starts (`daemon-run.ts#withStoredWorkItems` or `chain-run.ts#standing`); it starts no pane, and passed under the guard of `daemon`. |
| gives a work item with no branch | running system | daemon | - | Its work items stand in the store before its daemon starts (`daemon-run.ts#withStoredWorkItems` or `chain-run.ts#standing`); it starts no pane, and passed under the guard of `daemon`. |
| makes no branch for a work item | running system | daemon | - | Its work items stand in the store before its daemon starts (`daemon-run.ts#withStoredWorkItems` or `chain-run.ts#standing`); the creation it waits behind now names no kind (H2), so it starts no pane, and passed under the guard of `daemon`. |
| answers a `planRename` and a rename of | after a split | daemon | `apps/desktop/src/daemon/daemon-work-items.ts#WorkItemsSubject.planRename` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| sends no list read from a branch's | running system | daemon | - | Its work item's creation, `daemon-work-items-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and is now given `null`, so it opens no pane (H2); it passed under the guard of `daemon`. |
| drops a read of a branch's old | running system | daemon | - | Its work item's creation, `daemon-work-items-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and is now given `null`, so it opens no pane (H2); it passed under the guard of `daemon`. |
| runs a rename of a branch after | running system | daemon | - | Its work item's creation, `daemon-work-items-cases.ts#withWorkItem`, named the kind `shell` only to have a work item, and is now given `null`, so it opens no pane (H2); it passed under the guard of `daemon`. |

**H4 (executed).** Each file ran alone, with `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`, at `deeaf61c` before the change and at `9e4670ca` after it. `daemon.test.ts` ran before at `deeaf61c` by the scratch-index form of contract rule 22, with `git status --porcelain` printing nothing before and after. The load is `sysctl -n vm.loadavg`'s 1-minute figure read just before each run, a figure only, and no run waited on it. A group is the files between which the phase moved cases, and its row sums its files' times. `daemon-open-pull-request.test.ts` ran again at `a4a26e34` in 16.6 s (above); the table gives the build's time, so its group's row compares the move alone.

| File | Load before | Before, s | Load after | After, s | Ratio |
|---|---|---|---|---|---|
| `daemon-new-inspection.test.ts` | 3.43 | 11.69 | 5.70 | 11.84 | 1.01 |
| `daemon-pull-request.test.ts` | 2.88 | 8.66 | 3.27 | 8.72 | 1.01 |
| `daemon-shared-github.test.ts` | 4.01 | 1.12 | 2.89 | 1.07 | 0.96 |
| `daemon-word-questions.test.ts` | 2.83 | 4.26 | 3.30 | 4.28 | 1.01 |
| `daemon-reads-record-file.test.ts` | 3.68 | 1.17 | 3.20 | 1.22 | 1.05 |
| `daemon-repositories-records-place.test.ts` | 2.57 | 2.53 | 2.75 | 2.66 | 1.05 |
| `daemon-role-sessions-end.test.ts` | 3.54 | 6.33 | 2.77 | 6.41 | 1.01 |
| `daemon-role-sessions-grants.test.ts` | 4.01 | 1.21 | 2.88 | 1.20 | 0.99 |
| `daemon-role-sessions-ledger.test.ts` | 3.78 | 2.06 | 2.88 | 2.06 | 1.00 |
| `daemon-work-items.test.ts` | 2.68 | 7.13 | 2.79 | 7.06 | 0.99 |
| `daemon-open-pull-request.test.ts` | 3.05 | 33.24 | 5.34 | 32.82 | - |
| `daemon-open-pull-request-pane.test.ts` (new) | - | - | 2.53 | 1.42 | - |
| Group: `daemon-open-pull-request.test.ts`, `daemon-open-pull-request-pane.test.ts` | - | 33.24 | - | 34.24 | 1.03 |
| `daemon-reads-records.test.ts` | 2.78 | 16.84 | 3.03 | 16.71 | - |
| `daemon-reads-records-pane.test.ts` (new) | - | - | 2.48 | 0.33 | - |
| Group: `daemon-reads-records.test.ts`, `daemon-reads-records-pane.test.ts` | - | 16.84 | - | 17.04 | 1.01 |
| `daemon-record-reads.test.ts` | 2.93 | 5.24 | 2.80 | 4.66 | - |
| `daemon-record-reads-pane.test.ts` (new) | - | - | 2.48 | 0.54 | - |
| Group: `daemon-record-reads.test.ts`, `daemon-record-reads-pane.test.ts` | - | 5.24 | - | 5.19 | 0.99 |
| `daemon-reads-branches.test.ts` | 2.87 | 4.56 | 3.22 | 4.25 | - |
| `daemon-reads-branches-pane.test.ts` (new) | - | - | 2.48 | 0.24 | - |
| Group: `daemon-reads-branches.test.ts`, `daemon-reads-branches-pane.test.ts` | - | 4.56 | - | 4.50 | 0.99 |
| `daemon-repositories.test.ts` | 3.72 | 7.70 | 2.75 | 4.24 | - |
| `daemon-repositories-panes.test.ts` (new) | - | - | 2.36 | 3.46 | - |
| Group: `daemon-repositories.test.ts`, `daemon-repositories-panes.test.ts` | - | 7.70 | - | 7.69 | 1.00 |
| `daemon-route-commit.test.ts` | 4.20 | 11.11 | 2.67 | 3.72 | - |
| `daemon-route-commit-panes.test.ts` (new) | - | - | 2.33 | 7.81 | - |
| Group: `daemon-route-commit.test.ts`, `daemon-route-commit-panes.test.ts` | - | 11.11 | - | 11.53 | 1.04 |
| `daemon-route-work-item.test.ts` | 3.26 | 4.55 | 2.53 | 3.44 | - |
| `daemon-route-work-item-panes.test.ts` (new) | - | - | 3.23 | 1.10 | - |
| Group: `daemon-route-work-item.test.ts`, `daemon-route-work-item-panes.test.ts` | - | 4.55 | - | 4.54 | 1.00 |
| `daemon-word.test.ts` | 3.63 | 17.45 | 3.12 | 12.36 | - |
| `daemon-word-panes.test.ts` (new) | - | - | 3.23 | 5.45 | - |
| Group: `daemon-word.test.ts`, `daemon-word-panes.test.ts` | - | 17.45 | - | 17.81 | 1.02 |
| `daemon-work-items-archive.test.ts` | 4.01 | 11.12 | 3.02 | 5.98 | - |
| `daemon-work-items-archive-panes.test.ts` (new) | - | - | 4.47 | 5.43 | - |
| Group: `daemon-work-items-archive.test.ts`, `daemon-work-items-archive-panes.test.ts` | - | 11.12 | - | 11.41 | 1.03 |
| `daemon-role-sessions.test.ts` | 3.68 | 5.64 | 2.73 | 5.34 | - |
| `daemon-role-sessions-panes.test.ts` (new) | - | - | 2.33 | 0.23 | - |
| Group: `daemon-role-sessions.test.ts`, `daemon-role-sessions-panes.test.ts` | - | 5.64 | - | 5.58 | 0.99 |
| `daemon-panes-setup.test.ts` | 2.52 | 3.79 | 3.47 | 3.52 | - |
| `daemon-panes-setup-no-pane.test.ts` (new) | - | - | 2.53 | 0.50 | - |
| Group: `daemon-panes-setup.test.ts`, `daemon-panes-setup-no-pane.test.ts` | - | 3.79 | - | 4.03 | 1.06 |
| `daemon-panes-agent-state.test.ts` | 2.83 | 10.02 | 3.80 | 9.98 | - |
| `daemon-panes-sessions.test.ts` | 3.12 | 2.53 | 3.47 | 2.64 | - |
| `daemon.test.ts` | 3.43 | 5.76 | 2.75 | 5.90 | - |
| Group: `daemon-panes-agent-state.test.ts`, `daemon-panes-sessions.test.ts`, `daemon.test.ts` | - | 18.31 | - | 18.52 | 1.01 |
| The changed files with a time before and their new parts | - | 185.69 | - | 188.60 | 1.02 |

No row stands above 1.06 times its time before: the group of `daemon-panes-setup.test.ts` rose 0.24 s, and the group of `daemon-open-pull-request.test.ts` 1.00 s, 1.03 times, each part paying one more start of a test file. The files and parts in sum took 1.02 times as long as before, under loads from 2.33 to 5.70. Phase 4 read one run of one tree standing up to about a third above another, and each row stands inside that spread (A11).

**Runs of the phase (executed).** Each ran in the launcher's turn, `node scripts/test-in-electron.mjs` in `apps/desktop`.
- `node apps/desktop/scripts/tests-reading.mjs` over the 39 paths the build changed names 42 test files: the 35 changed or added test files, `chain-workflow.test.ts`, `daemon-line-comments.test.ts`, `daemon-archive.test.ts`, `daemon-archive-panes.test.ts`, `role-grants.test.ts`, `citations.test.ts` and `file-sizes.test.ts`. The 42 ran together with `layers.test.ts` and `reach-guard.test.ts` on the tree `9e4670ca` committed, before the commit, under a load of 2.85: 44 files and 453 tests passed. Each `daemon` file of the phase ran under the guard of `daemon` there, which is A9's run for those files, by file.
- Each of the 35 changed or added test files alone, for H4 above: each passed at `9e4670ca`.
- The 31 files whose cases the phase moved or changed, the four whose first line alone changed left out, under `OWLERY_TEST_SLOW=1` together, under a load of 4.87: 31 files and 317 tests passed. `daemon-open-pull-request.test.ts` changed during that run, so it and its part ran slowed again at `a4a26e34`: 2 files and 14 tests passed.
- `pnpm run typecheck` in `apps/desktop` exited 0 at `9e4670ca`. `pnpm exec tsc --noEmit --noUnusedLocals` names six unused names in the files the phase changed, each of which stands at `deeaf61c` too: `runFolderWithWorkItem` of `daemon-reads-branches.test.ts`, `cleanups` of `daemon-role-sessions-grants.test.ts`, `Headless` of `daemon-role-sessions.test.ts`, `d` of `daemon-word-questions.test.ts` and `commitFile` and `stopping` of `daemon-word.test.ts`. The phase left them as they were.
- The broad gate was not run; it is the orchestrator's.
