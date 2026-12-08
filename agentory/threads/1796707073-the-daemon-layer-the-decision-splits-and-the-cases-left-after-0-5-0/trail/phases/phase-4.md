# Phase 4: 1796707073-the-daemon-layer-the-decision-splits-and-the-cases-left-after-0-5-0

## What this phase found

The phase started from `bf180a45`, which merged `origin/release/v0.6.0` at `fdd48cd3`, #1029's squash. Its build commit is `9de1212b`. A later commit, `cb4cdec7`, changed only the header comments of `daemon-machine.test.ts` and `daemon-machine-panes.test.ts` and a blank line of `daemon-merge-pull-request-pane.test.ts`; those three files and `citations.test.ts` ran again at it under a load of 11.20, and their 30 cases passed (executed). The phase is part built. Ten of the nineteen files of its class take the layer `daemon` whole or in part, and nine are left whole under `pty` for a later spawn (*The files left* below). No path under `apps/desktop/src` changed: `git diff --stat bf180a45 9de1212b -- apps/desktop/src` printed nothing.

**The frame holds (read).** `frame/design.md` H2 to H4 and *Scope* items 3, 4, 6 and 7 hold for the ten files built. The build met no case whose body H3's sorts do not cover.

**The base merge (executed).** `node apps/desktop/scripts/tests-reading.mjs $(git diff --name-only 3629a8da bf180a45)` names all 365 test files, because `apps/desktop/package.json` is among the merge's paths and every file reads it. Run whole, that list is the broad gate, which is not the crafter's to run. The phase ran a narrower set instead. Without `apps/desktop/package.json` the command names 120 files outside the layer `app`. The phase added the 9 files outside `app` that read `package.json` by name: `gate-course`, `gate-reruns`, `korean-receiver`, `launcher-words`, `package`, `layers`, `records-place-workflow`, `reach-guard` and `records-place-config`, each `.test.ts`. The 129 files ran together at `bf180a45` under a load of 17.52: 129 files and 1,744 cases passed in 212.9 s. No case #1029 brought failed under the guard, so nothing needed sorting.

**`chain-handover.test.ts` and #1029 (executed).** `gaps.md` had the orchestrator run `chain-handover.test.ts` under the guard once the base brought #1029, because #1029 was thought to add or change its cases. `git show --stat fdd48cd3` names no change to that file. The base-merge listing names it only through `apps/desktop/test/stages-before-build.ts`. It ran in the base-merge run under `daemon`, and its 19 cases passed. The phase removed that row of `gaps.md`.

**How the cases that start a pane were found (executed).** All nineteen files of the class were given `// layer: daemon` and ran together under the guard at `bf180a45`, with the JSON reporter, under a load of 7.24. In that run 14 files failed and 5 passed, with 134 of 263 cases failing. A case fails there where it waits for an answer the guard refused, or where the guard's end of a case finds a pane started. Each failing case of the ten files built was then read at its body, and each passing case was read at its body for what it reads (the H3 tables below).

**Which of the ten files take `daemon` whole, which in part (left to the build).**
- Whole, with no change but their first line: `daemon-adoptions.test.ts`, `daemon-diffs.test.ts`, `daemon-line-comments.test.ts` and `daemon-model-outcomes.test.ts`.
- `daemon-gate.test.ts` takes `daemon` whole once its two creations name no kind (H2). Its last case gives the daemon no run folder, so no stored world can hold its work item. Its creation now names no kind, and the delete names no pane running.
- `daemon.test.ts` keeps 14 cases under `daemon`. Two of them created a work item with the kind `shell` only to have one: "launches a session all the same while a notice stands", and "stays while a headless session is working". The second also waited for that pane's exit, so that only the headless session held the daemon. Both now create with no kind. The four cases that read a live pane or its exit moved to the new `daemon-panes-alive.test.ts` (`pty`).
- `daemon-machine.test.ts` keeps 11 cases. The two scrollback cases, which read a pane's replay, and the count of agents as a pane opens and exits moved to the new `daemon-machine-panes.test.ts`.
- `daemon-hand-git.test.ts` keeps 11 cases. The two refusals while a pane's agent works moved to the new `daemon-hand-git-pane.test.ts`. The daemon keeps that working state only while the pane runs, which H3 sorts as a read of the pane.
- `daemon-merge-pull-request.test.ts` keeps 13 cases. The refusal while a pane's stage stands moved to the new `daemon-merge-pull-request-pane.test.ts`, for the same reason.
- `daemon-creation-ports.test.ts` stays `pty` with the two cases that read the start each pane was made from, its input. Its two cases of the daemon's start moved to the new `daemon-start-ports.test.ts` (`daemon`). No `check:` line names either file, so the path stayed with the creation's cases, which the file's name describes.

**The names of the new files, and the helpers they share (left to the build).** Each part takes its source file's name with `-pane` or `-panes`, or names its subject where the part is the light one (`daemon-start-ports`). A shared file for every pane case of the phase, as phase 3's `chain-pane.test.ts`, would have mixed four subjects with four sets of helpers. The helpers the hand git acts' files share now stand once in `apps/desktop/test/hand-git-cases.ts`, and those of the press of Merge in `apps/desktop/test/merge-pull-request-cases.ts`. Each module owns its `afterEach`, as `daemon-run.ts` does. `node apps/desktop/scripts/tests-reading.mjs` names, for each module, the two files that import it with `citations.test.ts` and `file-sizes.test.ts`.

**Departures: a `check:` line's rule now stands on cases of two parts (*Scope* item 3, G11's method).** Each line was found with `git grep -n -E '^check:' -- docs` and read at its rule's sentences. The fold that adds each to `frame/design.md` `## Rule changes`, on the `.md` and the `.ko.md`, is the orchestrator's (`gaps.md`).
- `docs/architecture.md` line 86, and the same line of `docs/architecture.ko.md`, under *An update of the app ends no session*. The rule names a daemon that holds no live pane as one that runs nothing. The line names `daemon.test.ts`, and the cases of a live pane now stand in `daemon-panes-alive.test.ts`.
- `docs/architecture.md` line 616, and the same line of `docs/architecture.ko.md`, under *The daemon reads the machine at its start and proposes each cap with the numbers it used*. The rule says a cap a person sets is kept in the run folder and sent to every client. The line names `daemon-machine.test.ts`, and the scrollback case that sets the cap and reads it at the next daemon, "moves the limit of every live pane's buffer", now stands in `daemon-machine-panes.test.ts`.
- `docs/architecture.md` line 472, and the same line of `docs/architecture.ko.md`, under *A person's press of "Merge" in a work item's view merges its pull request outside the chain*. The rule refuses the press while a pane's stage stands. The line names `daemon-merge-pull-request.test.ts`, and that case now stands in `daemon-merge-pull-request-pane.test.ts`.
- `docs/product.md` line 143, and the same line of `docs/product.ko.md`, under *A person stages, commits and pushes a work item's change from its Changes tab*. The rule refuses staging and committing while a session of the work item works. The line names `daemon-hand-git.test.ts`, and the two cases of a working pane now stand in `daemon-hand-git-pane.test.ts`.
- No departure for the other lines that name the ten files. `docs/architecture.md` lines 501 and 654 stand on the agent's notice and the refresh, which stay in `daemon.test.ts`. Line 622 stands on the plan's disk warning, which stays in `daemon-machine.test.ts`. The count of agents as a pane opens stands under line 619's rule, which names `daemon-machine-queue.test.ts` and did not name `daemon-machine.test.ts` before the phase either. The scrollback's paragraph, line 607, carries no `check:` line. `docs/product.md` line 104 and `docs/iadd.md` line 233 name no refusal that a pane holds.

**#1008's clears in the files this phase rewrote (*Scope* item 6, read).** `daemon-gate.test.ts` line 85 empties `messages` after the first chain rested. The case then reads the chain with `c.chain(a.id, "rested")` and asserts all eight stages of both runs, so a list of the first run alone fails the assertion. It never reads the type of every message after the clear, which is the case #1008 names. So the clear is safe. No other file of the ten clears `messages`.

**`daemon-line-comments.test.ts` (*Scope* item 4, read).** Six of its cases take a second or more in the phase's run of the fifteen files together. Each waits on an answer of the daemon's, a list of another window, or a state of the chain or the inspection that the case asserts. The case "commits a send that waits in the worktree's turn" waits 500 ms and up to 1.5 s by its own timing, and its comments say that each measures time on purpose. None waits on the daemon's poll of commits (`daemon-reads.ts`, 3,000 ms by default) or another interval it does not assert. Its comment "Starting a `Daemon` needs this layer." stays true under `daemon`.

**A10 (read).** No case of the ten files moved to a function call and none was removed, so no unit adds behaviour and no `agentic mutate` run is owed. Each moved case holds its body unchanged except the two creations of `daemon.test.ts` and the two of `daemon-gate.test.ts` named above.

**H3 (read).** One table for each source file, headed by the path it had at `bf180a45`. A row of a case that moved names the file it stands in now. A sort of `after a split` or `function now` is the sort work item (3)'s `frame/design.md` G9 at `7f6069f2` gives the same body. The bodies are those of `4b14a150` except one line of `daemon-gate.test.ts`. "Passed under the guard of `daemon`" is the result at `9de1212b` (executed).

### `apps/desktop/test/daemon-adoptions.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| lists a source by its address at | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| notes on each entry of a listing | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| plans an adoption and writes nothing, then | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| reads the repository's own files under the | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| refuses the second of two plans made | after a split | daemon | `apps/desktop/src/daemon/daemon-adoptions.ts#AdoptionsSubject.adopt` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| writes, reads and changes the mode of | after a split | daemon | `apps/desktop/src/daemon/daemon-adoptions.ts#AdoptionsSubject.adopt` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| writes back and removes nothing through a | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| takes its paths out of the index, | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| ends the git of a source's read | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |

### `apps/desktop/test/daemon-creation-ports.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| gives each work item of a repositories.json | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. It stands in `daemon-start-ports.test.ts` now. |
| gives no work item a block at | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. It stands in `daemon-start-ports.test.ts` now. |
| gives a work item the pool's first | running system | pty | - | It reads the block each pane of the work item is started with, the pane's start. |
| makes a work item where every block | running system | pty | - | It reads that the panes of a work item with no block are started with none, the pane's start. |

### `apps/desktop/test/daemon-diffs.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| answers each source's files over the socket: | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| reads the view's list again where the | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| refuses in its own words a work | after a split | daemon | `apps/desktop/src/daemon/daemon-diffs.ts#DiffsSubject.readDiffFile` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| waits at its close for a read | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |

### `apps/desktop/test/daemon-gate.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| runs the command in the work item's | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| runs the command with the path the | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| starts no command in a daemon that | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| keeps nothing an earlier work item's gate | running system | daemon | - | Its creation is its fact, and named the kind `shell`; it now names no kind and opens no pane (H2), and passed under the guard of `daemon`. |
| keeps what the command printed in memory | running system | daemon | - | The daemon is given no run folder, so no stored world can hold its work item; the creation names no kind and opens no pane (H2), and the delete names no pane running. It passed under the guard of `daemon`. |

### `apps/desktop/test/daemon-hand-git.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| stages one hunk of two and answers | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| refuses a path the ignore rules name, | after a split | daemon | `apps/desktop/src/daemon/daemon-hand-git.ts#HandGitSubject` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| refuses staging while the work item's chain | after a split | daemon | `apps/desktop/src/daemon/daemon-hand-git.ts#HandGitSubject` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| refuses staging in a work item whose | after a split | daemon | `apps/desktop/src/daemon/daemon-hand-git.ts#HandGitSubject` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| runs two acts of one worktree one | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| commits the first of two hunks staged | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| pushes the branch to the clone's remote | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| refuses a commit of an index that | after a split | daemon | `apps/desktop/src/daemon/daemon-hand-git.ts#HandGitSubject` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| refuses a commit of an empty message | after a split | daemon | `apps/desktop/src/daemon/daemon-hand-git.ts#HandGitSubject` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| ends git where the daemon closes during | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| keeps a cleared work item cleared where | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| refuses staging and unstaging while a live | after a split | pty | `apps/desktop/src/daemon/daemon-hand-git.ts#HandGitSubject` | Its first arm reads the refusal while a pane's agent works, which the daemon keeps only while the pane runs. It stands in `daemon-hand-git-pane.test.ts` now. |
| refuses a commit while a pane of | after a split | pty | `apps/desktop/src/daemon/daemon-hand-git.ts#HandGitSubject` | It reads the refusal while a pane's agent works, which the daemon keeps only while the pane runs. It stands in `daemon-hand-git-pane.test.ts` now. |

### `apps/desktop/test/daemon-line-comments.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| adds a comment on a line and | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| keeps a removed line that starts or | function now | daemon | `apps/desktop/src/daemon/daemon-line-comments.ts#spanLines` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| tells every window that a work item's | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| sends three comments on two files as | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| commits the batch of a work item | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| refuses a send with the daemon's sentence | after a split | daemon | `apps/desktop/src/daemon/daemon-line-comments.ts#LineCommentsSubject.readLineComments` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| refuses a send while the work item's | after a split | daemon | `apps/desktop/src/daemon/daemon-line-comments.ts#LineCommentsSubject.sendLineComments` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| commits a send that waits in the | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| reads what runs again in the worktree's | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| refuses a send of a work item | after a split | daemon | `apps/desktop/src/daemon/daemon-line-comments.ts#LineCommentsSubject.sendLineComments` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| refuses a send where the work item's | after a split | daemon | `apps/desktop/src/daemon/daemon-line-comments.ts#LineCommentsSubject.sendLineComments` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| takes a send and an edit of | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| keeps an archived work item's comments through | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| takes each drawn line from the span's | function now | logic | `apps/desktop/src/daemon/daemon-line-comments.ts#spanLines` | It calls `spanLines` with no daemon and no process, and stands in `line-comment-spans.test.ts` now, moved by round 1's fix pass (`trail/rounds/round-1.md`, finding 2). |
| addresses a span on the new side, | function now | logic | `apps/desktop/src/daemon/daemon-line-comments.ts#spanAddress` | It calls `spanAddress` with no daemon and no process, and stands in `line-comment-spans.test.ts` now, moved by round 1's fix pass (`trail/rounds/round-1.md`, finding 2). |

### `apps/desktop/test/daemon-machine.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| sends in `ready` what it read of | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| takes a cap a person sets, tells | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| follows the proposal again where a person | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| refuses a cap on panes over 16, | function now | daemon | `apps/desktop/src/shared/machine.ts#capRefusal` | The refusal's sentence is the function's; the case keeps one refusal to read that the daemon changes, writes and tells nothing, and `machine.test.ts` holds each refusal at the function. It starts no pane, and passed under the guard of `daemon`. |
| answers `done`, and tells and writes nothing, | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| keeps a cap in memory and stays | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| counts a headless session while it works, | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| reads the machine again at a `readMachine`, | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| gives as many heavy commands a turn | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| answers a `readHeavyRuns` with one row for | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| sends no `machine` in `ready` nor a | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| keeps 256 characters of each pane's output | running system | pty | - | It reads the replay of what the pane printed, the pane's output. It stands in `daemon-machine-panes.test.ts` now. |
| moves the limit of every live pane's | running system | pty | - | It reads the replay of what the pane printed under each scrollback, the pane's output. It stands in `daemon-machine-panes.test.ts` now. |
| tells every client the count of the | running system | pty | - | It reads the count of agents as a pane opens and as its process ends, the pane's exit. It stands in `daemon-machine-panes.test.ts` now. |

### `apps/desktop/test/daemon-merge-pull-request.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| merges at a cleared head into the | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| merges on a hotfix branch whose head | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| stores the pull request merged where the | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| refuses with the lapse's sentence, and calls | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| refuses, and merges nothing, where the pull | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| refuses with what gh printed where GitHub | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| refuses a pull request GitHub reads as | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| refuses, with the daemon's sentence and no | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| refuses, with the daemon's sentence and no | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| refuses while the daemon's chain runs in | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| runs two presses of one work item | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| ends its calls of gh at the | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| stores nothing where the daemon closes after | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| refuses, with the daemon's sentence and no | running system | pty | - | It reads the refusal while a pane's stage stands, which the daemon keeps only while the pane runs. It stands in `daemon-merge-pull-request-pane.test.ts` now. |

### `apps/desktop/test/daemon-model-outcomes.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| appends one line, mode 0600, when the | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| writes no line for a work item | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |

### `apps/desktop/test/daemon.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| listens on the loopback address only | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| refuses a client whose first message has | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| refuses a client that sends anything before | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| refuses a client that never says hello | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| says in `ready` that it answers a | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| is read from the adapter at the | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| does not wait for the adapter: a | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| asks the adapter again at each hello | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| asks the adapter again at a `readLists` | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| keeps the answer of the adapter's last | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| launches a session all the same while | running system | daemon | - | Its creation named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| asks to exit once no session is | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| stays while a headless session is working, | running system | daemon | - | Its creation named the kind `shell` and waited for that pane's exit only so that the headless session alone held the daemon; it now names no kind and opens no pane (H2), and passed under the guard of `daemon`. |
| sends in `ready` lists that a load | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| stays while a session is alive, though | running system | pty | - | It reads that the daemon, which runs a live pane, never asks to exit, which the daemon holds only while the pane runs. It stands in `daemon-panes-alive.test.ts` now. |
| sends in `ready` lists that a load | running system | pty | - | It reads the lists of `ready` while a pane is alive, which the daemon lists only while the pane runs. It stands in `daemon-panes-alive.test.ts` now. |
| sends in `ready` lists that a load | running system | pty | - | It reads the work item's pane listed as not alive once its process exited, the pane's exit. It stands in `daemon-panes-alive.test.ts` now. |
| counts the panes that are alive, and | running system | pty | - | It reads the count of live panes and of a pane whose agent works, which the daemon keeps only while those panes run. It stands in `daemon-panes-alive.test.ts` now. |

**H4 (executed).** Each file ran alone at `bf180a45` before the change and at `9de1212b` after it, with `node scripts/test-in-electron.mjs <file>` in `apps/desktop`. The load is `sysctl -n vm.loadavg`'s one-minute figure read just before each run, a figure only, and no run waited on it. A group's row sums its parts after the change. The group of `daemon-hand-git.test.ts` ran 1.42 times as long, under a load of 19.20 and 16.78 against 12.72 before. Each part now builds its own world of the stored work item, so a part file pays that build once more. One run of each tree was taken, so the spread A11 measures against is not known (`gaps.md`).

| File | Load before | Before, s | Load after | After, s | Ratio |
|---|---|---|---|---|---|
| `daemon-adoptions.test.ts` | 24.24 | 8.10 | 13.54 | 8.41 | 1.04 |
| `daemon-diffs.test.ts` | 14.50 | 1.87 | 13.08 | 1.76 | 0.94 |
| `daemon-gate.test.ts` | 13.66 | 9.61 | 13.08 | 9.80 | 1.02 |
| `daemon-line-comments.test.ts` | 10.60 | 12.54 | 20.22 | 12.14 | 0.97 |
| `daemon-model-outcomes.test.ts` | 8.58 | 2.28 | 13.33 | 1.77 | 0.77 |
| `daemon.test.ts` | 8.37 | 10.07 | 14.94 | 5.87 | - |
| `daemon-panes-alive.test.ts` (new) | - | - | 12.50 | 4.15 | - |
| Group: `daemon.test.ts` with `daemon-panes-alive.test.ts` | - | 10.07 | - | 10.02 | 0.99 |
| `daemon-creation-ports.test.ts` | 16.49 | 1.07 | 13.70 | 0.46 | - |
| `daemon-start-ports.test.ts` (new) | - | - | 14.94 | 0.45 | - |
| Group: `daemon-creation-ports.test.ts` with `daemon-start-ports.test.ts` | - | 1.07 | - | 0.91 | 0.85 |
| `daemon-machine.test.ts` | 11.30 | 4.28 | 17.13 | 2.42 | - |
| `daemon-machine-panes.test.ts` (new) | - | - | 17.13 | 1.35 | - |
| Group: `daemon-machine.test.ts` with `daemon-machine-panes.test.ts` | - | 4.28 | - | 3.77 | 0.88 |
| `daemon-hand-git.test.ts` | 12.72 | 14.80 | 19.20 | 18.82 | - |
| `daemon-hand-git-pane.test.ts` (new) | - | - | 16.78 | 2.14 | - |
| Group: `daemon-hand-git.test.ts` with `daemon-hand-git-pane.test.ts` | - | 14.80 | - | 20.96 | 1.42 |
| `daemon-merge-pull-request.test.ts` | 10.19 | 16.72 | 16.00 | 12.91 | - |
| `daemon-merge-pull-request-pane.test.ts` (new) | - | - | 16.00 | 1.72 | - |
| Group: `daemon-merge-pull-request.test.ts` with `daemon-merge-pull-request-pane.test.ts` | - | 16.72 | - | 14.62 | 0.87 |
| The ten files and their five parts | - | 81.34 | - | 84.15 | 1.03 |

**The phase's runs at `9de1212b` (executed).** Each ran in the launcher's turn, `node scripts/test-in-electron.mjs` in `apps/desktop`.
- The fifteen files the phase changed or added, together, under a load of 9.21: 15 files and 98 cases passed in 30.1 s. The ten files held 98 cases before the phase too.
- The same fifteen under `OWLERY_TEST_SLOW=1`, under a load of 12.59: 15 files and 98 cases passed.
- `node apps/desktop/scripts/tests-reading.mjs $(git diff --name-only bf180a45 9de1212b)` names 17 files: the fifteen, `citations.test.ts` and `file-sizes.test.ts`. Those two ran with `layers.test.ts` and `reach-guard.test.ts`, under a load of 10.19: 4 files and 41 cases passed.
- `pnpm run typecheck` in `apps/desktop` exited 0. `pnpm exec tsc --noEmit --noUnusedLocals` named no unused name in the files the phase changed.

**The files left (executed for their guard run and times, read for the rest).** Nine files of the class stay whole under `pty` at `9de1212b`, as `bf180a45` holds them. A later spawn of phase 4 builds them. For each, the guard run at `bf180a45` gave the count of failing cases, and the run alone at `bf180a45` gave the time.

| File | Cases | Failing under the guard | Load before | Before, s |
|---|---|---|---|---|
| `daemon-accounts.test.ts` | 16 | 12 | 25.47 | 5.21 |
| `daemon-archive.test.ts` | 16 | 16 | 21.52 | 7.99 |
| `daemon-conversations.test.ts` | 7 | 7 | 18.98 | 2.60 |
| `daemon-creation-issues.test.ts` | 22 | 13 | 18.02 | 10.11 |
| `daemon-creation.test.ts` | 27 | 17 | 16.05 | 8.63 |
| `daemon-inbox.test.ts` | 25 | 15 | 11.81 | 10.89 |
| `daemon-machine-awake.test.ts` | 20 | 13 | 11.22 | 4.69 |
| `daemon-machine-queue.test.ts` | 18 | 14 | 10.64 | 7.41 |
| `daemon-made-accounts.test.ts` | 14 | 13 | 10.64 | 4.03 |

Most of their failures come from helpers that open a pane for every case that calls them. A later spawn should read these first:
- `apps/desktop/test/accounts-cases.ts#workItemIn` creates with the kind `shell`. `accounts.test.ts` and `claude-accounts.test.ts` call it too.
- `apps/desktop/test/daemon-work-items-cases.ts#withWorkItem` creates a shell pane. Phase 5's files call it too.
- `daemon-resume-cases.ts#claudePane` starts a pane in each case of `daemon-conversations.test.ts`.
- `daemon-made-accounts.test.ts` adds each account through a sign-in pane and reads its end.
- `daemon-creation.test.ts` and `daemon-creation-issues.test.ts` create with a kind in nearly every case, where the creation is most often the case's fact.

**The second part of the phase: the nine files left (a second crafter's spawn).** The part started from `e45c02e8`. Its build commit is `5614aefe`, and `git diff --stat e45c02e8 5614aefe -- apps/desktop/src` prints nothing. `git diff --stat bf180a45 e45c02e8` over the nine files and the helpers they import printed nothing, so the nine files ran at `e45c02e8` as they stood at `bf180a45`. With this part, every file of the phase's class is built.

**The frame holds (read).** `frame/design.md` H2 to H4 and *Scope* items 3, 4, 6 and 7 hold for the nine files. The build met no case whose body H3's sorts do not cover.

**The guard run (executed).** The nine files were given `// layer: daemon` and ran together at `e45c02e8` under the guard, with the JSON reporter, under a load of 3.13. 9 files failed, and 120 of 165 cases failed: 12, 16, 7, 17, 13, 15, 13, 14 and 13 in the order of *The files left* above. These are the counts the first part gave. Each failing case was read at its body, and each passing case was read for what it reads (H3 below). One failing case starts no pane: "waits at its close for the measure of a worktree under way" of `daemon-machine-queue.test.ts`. The guard's end of that case found the pane that the case before it had opened. That earlier case's creation named the kind `claude`. Once that creation named no kind, the case passed under the guard of `daemon` (executed, in the runs below).

**Which files take `daemon`, which part, and where the parts stand (left to the build).**
- `daemon-accounts.test.ts` keeps 12 cases under `daemon`. `accounts-cases.ts#workItemIn` now creates with no kind unless its new second argument names `shell`. Four cases moved to the new `daemon-accounts-panes.test.ts` (`pty`): the two launches of a pane under an account, the refresh of an account Owlery made through its sign-in pane, and the refresh refused while a pane runs.
- `daemon-made-accounts.test.ts` takes `// layer: pty` and keeps 12 cases, each of which reads a sign-in pane or a pane under the account. Its two cases of an account handed over by its folder, which no pane signs in, moved to `daemon-accounts.test.ts`. That file already holds the adding half of the same scenario.
- `daemon-archive.test.ts` keeps 11 cases under `daemon`. `daemon-work-items-cases.ts#withWorkItem` takes a third argument, `null`, that creates with no kind. Its default still opens the shell pane, so phase 5's `daemon-work-items.test.ts` and `daemon-work-items-archive.test.ts` keep their bodies. Those 11 cases create with `null`, and each archive that named the creation's pane among what runs now names `NONE_RUNNING`. Five cases moved to the new `daemon-archive-panes.test.ts` (`pty`): the restores whose setup pane runs, the refused archive that leaves the pane running, and the two cases of the block a restore's setup pane is started with.
- `daemon-conversations.test.ts` keeps `pty` with five cases. Its two cases that start no pane moved to the new `daemon-conversations-no-pane.test.ts` (`daemon`), where each work item is created with no kind in place of `daemon-resume-cases.ts#claudePane`.
- `daemon-creation.test.ts` keeps 21 cases under `daemon`, each creation whose creation is its fact named with no kind. The creations the daemon refuses keep their kind. Six cases moved to the new `daemon-creation-panes.test.ts` (`pty`), which also takes the one case of `daemon-creation-issues.test.ts` that reads the issue's record each pane is started with.
- `daemon-creation-issues.test.ts` keeps 21 cases under `daemon`. Its helper `create` now names no kind. Each of the two hand-over cases passes `kind: "shell"` itself, because it asserts that no pane of the creation's kind opened.
- `daemon-inbox.test.ts` takes `// layer: pty` and keeps 13 cases. Its 12 cases that start no pane moved to the new `daemon-inbox-reads.test.ts` (`daemon`): the counts read at a hello, the `readLists` cases, a client that left before its `ready`, and four cases of the look. Two of them create with no kind.
- `daemon-machine-awake.test.ts` keeps 8 rows under `daemon`, the headless session's two rows creating with no kind. Its 8 rows that read a pane's agent moved to the new `daemon-machine-awake-panes.test.ts` (`pty`). The `held` of the `daemon` part starts its daemon with `daemon-run.ts#daemon` and no stored work item, because none of its cases reads the work item `daemonWithWorkItem` gave it. The `held` of the `pty` part keeps `daemonWithWorkItem`.
- `daemon-machine-queue.test.ts` takes `// layer: pty` and keeps 12 cases, each of which reads a pane the daemon counts, its input or its exit. Its six pane-free cases joined `daemon-machine.test.ts`, whose header names the caps on the machine. They are the queue of headless sessions at an archive, the measure of a headless session's memory, the three measures of the worktrees and the plan's disk. The measure "at its start each standing worktree" now creates its new work item with no kind.

**The names and the shared helpers (left to the build).** Each part takes its source's name with `-panes` where it is the `pty` part, or `-no-pane` or the subject it holds where it is the `daemon` part, as the first part named them. Where the moved cases leave few or one, they joined a file of the same subject in place of a new file: `daemon-accounts.test.ts`, `daemon-creation-panes.test.ts` and `daemon-machine.test.ts`. The helpers two files share moved out of the test files into modules of their own: `creation-issues-cases.ts`, `daemon-archive-cases.ts`, `daemon-conversations-cases.ts` and `keep-awake-cases.ts`, which are new. `accounts-cases.ts` (`noted`, `accountsAfter`, `firstListing`), `daemon-inbox-cases.ts` (`looked`, `lookNow`) and `daemon-machine-cases.ts` (`noting`, `newest`, `MEASURED_KB`, `storedAt`, `storedIn`) took the helpers each pair shares. No helper changed what it does except `workItemIn` and `withWorkItem`, as above.

**A correction of *The files left*.** That list says that `accounts.test.ts` and `claude-accounts.test.ts` call `accounts-cases.ts#workItemIn` too. `git grep -n workItemIn -- apps/desktop/test` at `e45c02e8` names `daemon-accounts.test.ts` and `daemon-made-accounts.test.ts` alone. The two other files import other helpers of the module. Both ran at `5614aefe` and passed (below).

**Worlds that a split makes two files build.** The orchestrator asked for this list mid-spawn on 2026-12-08, after the owner's words "공용테스트는 모듈은 한번만실행시켜서하면되잖아". The same message dropped the spawn's request to prefer a cut that does not build a world twice: the cuts follow what each case needs. A later fold adds the unit that builds a shared world once per run, so this part shares no world itself.
- `daemon-run.ts#paneWorkWorld`, through `world(paneWorkWorld)`, is now built by `daemon-creation.test.ts` and by `daemon-creation-panes.test.ts`. The case "answers a start that asks a kind that does not continue" stays under `daemon` and takes a copy. The case "asks the command of a pane to continue nothing" moved and takes one too. Its time to build was not measured: the reporter prints no hook's time.
- No other world is built by two files because of this part. `daemon-machine-awake.test.ts` built `paneWorkWorld` before. Its `daemon` part now builds no world, because no case of the part reads the work item, so the world stands in `daemon-machine-awake-panes.test.ts` alone. `daemon-inbox-reads.test.ts` and `daemon-machine.test.ts` build no world. `daemon-inbox.test.ts` and `daemon-machine-queue.test.ts` keep theirs. The first part's `hand-git-cases.ts#stored` is the first part's, named in its H4 above.

**Departures: the `check:` lines whose rule now stands on cases of two files (*Scope* item 3, G11's method).** `git grep -n -E '^check:' -- docs`, kept to the lines that name one of the files a case left, listed lines of `docs/architecture.md`, `docs/product.md` and `docs/testing.md`. Each line's rule was read against each case that left. Each line below takes the named file, on the `.md` and on the same line of the `.ko.md`. The fold after phase 6 is the orchestrator's (`frame/plan.md` *Judgments of the run*, its last row; `gaps.md`).
- `docs/architecture.md` line 39, *The daemon keeps the Mac from idle sleep while an agent works*: names `daemon-machine-awake.test.ts`, and the holds of a working pane now stand in `daemon-machine-awake-panes.test.ts`.
- Line 66, *A work item's line state is one value the daemon composes and sends*: names `daemon-inbox.test.ts`. The case "handles what a client sends after its hello" asserts the look's work item with its line state, which the rule says the daemon keeps in the look, and it now stands in `daemon-inbox-reads.test.ts`.
- Line 102, the bring-in of a conversation: names `daemon-conversations.test.ts`. The listing of an adapter that lists none and the refused bring-in now stand in `daemon-conversations-no-pane.test.ts`.
- Line 143, the accounts a session is launched with: names `daemon-accounts.test.ts`. Its sentence that a Claude Code pane gets the account's folder in its command stands on the pane's half, now in `daemon-accounts-panes.test.ts`.
- Line 146, the links of an account's folder that Owlery made: the refresh that gives such a folder its missing names before it starts now stands in `daemon-accounts-panes.test.ts`.
- Line 180, the refresh of an account's usage: the refresh refused while a pane runs under the account, with no refresh at a timer, now stands in `daemon-accounts-panes.test.ts`.
- Line 205, the issue's record a pane is told of: names `daemon-creation-issues.test.ts`, and that case now stands in `daemon-creation-panes.test.ts`.
- Line 323, a work item's ports: names `daemon-archive.test.ts`. Its sentence on the block taken at a restore before any setup begins stands on the two cases now in `daemon-archive-panes.test.ts`.
- Line 326, the archive's store: names `daemon-archive.test.ts`. The restore with its setup, the refusals that leave the pane running and the two restores at once now stand in `daemon-archive-panes.test.ts`.
- Line 619, the queue over the cap on agents: names `daemon-machine-queue.test.ts`. The case of a queued session ended before a working one at an archive now stands in `daemon-machine.test.ts`.
- Line 654, the refresh button and `readLists`: names `daemon-inbox.test.ts`, and the `readLists` cases now stand in `daemon-inbox-reads.test.ts`.
- `docs/product.md` line 56, the summary after the last look: names `daemon-inbox.test.ts`. The case "handles what a client sends after its hello" asserts that the look holds the work item's head read with no inspection, which the rule reads as no change, and it now stands in `daemon-inbox-reads.test.ts`.
- `docs/product.md` line 59, a new work item's worktree: names `daemon-creation.test.ts`. The case "creates a work item and opens a pane", which asserts the worktree detached at the base and no branch, now stands in `daemon-creation-panes.test.ts`.
- `docs/product.md` line 209, the archive that loses nothing: names `daemon-archive.test.ts`. The restore that puts each file back and runs the setup again now stands in `daemon-archive-panes.test.ts`.
- `docs/testing.md` line 102, a case that holds what a timer of the daemon waits on: names `daemon-machine-queue.test.ts`. The measures that hold `sizeOf` until the case has read now stand in `daemon-machine.test.ts`.
- No departure for the other lines. Lines 311, 397, 436, 616 and 622, and `docs/product.md` lines 65 and 74, name a file that still holds every case of their rule, or one that the moved cases joined. Lines 616 and 622 name `daemon-machine.test.ts` already. No case that left stands under line 311's sentences on what the run folder stores, or under the judgment and batch of lines 397 and 436. The look's `ASLEEP` in the moved case is the state of an item with nothing in it, and line 74's rule stands on the line-state cases, which stay in `daemon-inbox.test.ts`.

**Bodies the part changed, past the line of the layer.** The creations named above lost their kind. The case of `daemon-creation.test.ts` "answers a start in a work item whose folder is gone" asserted that the lists held only the creation's pane after the refused start. It now asserts that they hold no pane. It was shown red with `agentic mutate` on `src/daemon/daemon-work-items.ts`, with the refusal of a gone folder replaced by `if (false)`: 1 failed, 20 skipped, the file restored. Its failure is the guard's sentence from `TerminalSession.spawn`, and not the changed line. In the layer `daemon`, the guard holds that fact before the assertion does. A comment of the case "reads no count while no client is connected" said the pane was still alive, and now says nothing of a pane. Each other case moved with its body unchanged.

**#1008's clears in the files this part rewrote (*Scope* item 6, read).**
- `daemon-archive-panes.test.ts` lines 40, 116 and 140 empty `messages` before a restore. Each case then reads the first inbox whose work item stands restored or whose setup ended, which only the restore sends. None reads the type of every message after the clear. Safe.
- `daemon-inbox-reads.test.ts` line 50 empties `messages` after the creation's and the rename's inboxes have arrived. The case then reads the type of every message that follows, to see that no inbox comes within the interval, which is the reading #1008 names. Its daemon gives the hello's read of git 5,000 ms (`readyWaitMs`) before `ready`, so that read has ended before the case creates anything, unless it outlasts 5 s. Safe on that ground, and the case's body and daemon options are as they stood in `daemon-inbox.test.ts`.
- `daemon-work-items-cases.ts#withWorkItem` empties `messages` after the rename's inbox. The cases of this part that call it read answers by `requestId` and lists by predicate. Safe for this part's cases. Phase 5 reads its own callers.

**`daemon-creation-issues.test.ts` and *Scope* item 4.** The file is not one of item 4's three files, and its kept cases' waits were not read again.

**A10 (read).** No case moved to a function call and none was removed, so no unit adds behaviour and no `agentic mutate` run is owed beyond the one above.

**H3 (read).** One table for each source file, headed by the path it had at `e45c02e8`. A row of a case that moved names the file it stands in now. A sort of `after a split` or `function now`, and each row's unit, are the sort work item (3)'s `frame/design.md` G9 at `7f6069f2` gives the same title. G9 has no row for the two `it.each` cases of `daemon-machine-awake.test.ts`, whose rows say `running system`. "Passed under the guard of `daemon`" is the result at `5614aefe` (executed).

### `apps/desktop/test/daemon-accounts.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| launches each work item's session with the folder | running system | daemon | - | Its creation named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| takes the session's own account, then the work | running system | daemon | - | Its creation named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| carries the accounts and the default in `ready`, | running system | daemon | - | Its creation named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| refuses with a sentence a folder that is | after a split | daemon | `apps/desktop/src/daemon/daemon-accounts.ts#AccountsSubject.addAccount` | The decision stands in the function this row names, and the case reads it through the daemon's socket; its creation now names no kind and opens no pane (H2), and it passed under the guard of `daemon`. |
| gives the folder only to an adapter that | running system | daemon | - | Its creation named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| sends with each account the real path of | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| sends the accounts again once the adapter's lookup | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| renames an account at a request, answers before | running system | daemon | - | Its creation named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| launches a pane under the session's own account, | running system | pty | - | It reads the account and the folder each pane is started with, the pane's start, the creation's pane among them; its creation keeps the kind `shell`. It stands in `daemon-accounts-panes.test.ts` now. |
| launches a pane of a kind that declares | running system | pty | - | It reads the folder each pane of a kind is started with, the pane's start. It stands in `daemon-accounts-panes.test.ts` now. |
| clears at its start a repository's and a | running system | daemon | - | Its creation named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| starts on the press one session under the | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| says where the CLI handed over no value, | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| gives a folder Owlery made its missing names | running system | pty | - | It adds the account through its sign-in pane and reads that pane's end before the refresh. It stands in `daemon-accounts-panes.test.ts` now. |
| refuses with its reason, and starts nothing, a | running system | pty | - | It reads the refresh refused while a Claude Code pane runs under the account, which the daemon keeps only while the pane runs. It stands in `daemon-accounts-panes.test.ts` now. |
| keeps the values every headless session of an | running system | daemon | - | Its creation named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |

### `apps/desktop/test/daemon-archive.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| archives over the daemon's WebSocket with the folder | running system | pty | - | It reads the restore's setup pane, its end and what its command wrote. It stands in `daemon-archive-panes.test.ts` now. |
| refuses an archive that removes the folder, with | after a split | pty | `apps/desktop/src/daemon/daemon-archive.ts#ArchiveSubject.archiveWorkItem` | It reads that the refused archive left the work item's pane running, which the daemon keeps only while the pane runs. It stands in `daemon-archive-panes.test.ts` now. |
| leaves a work item as it was, its | running system | daemon | - | Its creation named the kind `shell` only to have a work item, and its archive named that pane among what runs; the creation now names no kind, the archive names nothing running, and no pane opens (H2). It passed under the guard of `daemon`. |
| names a running chain in the plan, refuses | running system | daemon | - | Its creation named the kind `shell` only to have a work item, and the archive names the panes the lists hold, which are none now (H2); it passed under the guard of `daemon`. |
| never gives a new work item the path | running system | daemon | - | Its creation named the kind `shell` only to have a work item, and its archive named that pane among what runs; the creation now names no kind, the archive names nothing running, and no pane opens (H2). It passed under the guard of `daemon`. |
| restores once at two restores sent at once: | running system | pty | - | It reads the setup pane one of two restores starts, and its end. It stands in `daemon-archive-panes.test.ts` now. |
| names in a delete's loss each file and | running system | daemon | - | Its creation named the kind `shell` only to have a work item, and its archive named that pane among what runs; the creation now names no kind, the archive names nothing running, and no pane opens (H2). It passed under the guard of `daemon`. |
| leaves the store of a removed folder on | running system | daemon | - | Its creation named the kind `shell` only to have a work item, and its archive named that pane among what runs; the creation now names no kind, the archive names nothing running, and no pane opens (H2). It passed under the guard of `daemon`. |
| names in the loss of a work item | running system | daemon | - | Its creation named the kind `shell` only to have a work item, and its archive named that pane among what runs; the creation now names no kind, the archive names nothing running, and no pane opens (H2). It passed under the guard of `daemon`. |
| gives a store whose manifest names a listed | running system | daemon | - | Its creation named the kind `shell` only to have a work item, and its archive named that pane among what runs; the creation now names no kind, the archive names nothing running, and no pane opens (H2). It passed under the guard of `daemon`. |
| gives a store whose manifest names a listed | running system | daemon | - | Its creation named the kind `shell` only to have a work item, and its archive named that pane among what runs; the creation now names no kind, the archive names nothing running, and no pane opens (H2). It passed under the guard of `daemon`. |
| lists, after its start, a work item whose | running system | daemon | - | Its creation named the kind `shell` only to have a work item, and its archive named that pane among what runs; the creation now names no kind, the archive names nothing running, and no pane opens (H2). It passed under the guard of `daemon`. |
| listens before it ends a removal its predecessor's | running system | daemon | - | Its creation named the kind `shell` only to have a work item, and its archive named that pane among what runs; the creation now names no kind, the archive names nothing running, and no pane opens (H2). It passed under the guard of `daemon`. |
| frees the block of a work item whose | running system | pty | - | It reads what the restore's setup pane printed, the block its environment held. It stands in `daemon-archive-panes.test.ts` now. |
| gives no block at the daemon's start to | running system | daemon | - | Its creation named the kind `shell` only to have a work item, and the archive names the panes the lists hold, which are none now (H2); it passed under the guard of `daemon`. |
| restores a work item holding no block where | running system | pty | - | It reads that the restore starts the setup pane of a work item that holds no block, the pane's start. It stands in `daemon-archive-panes.test.ts` now. |

### `apps/desktop/test/daemon-conversations.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| lists each conversation a kept account's folder keeps | running system | pty | - | It reads the pane that runs a conversation, from its launch and its first hook event. |
| answers no conversation where the adapter lists none | running system | daemon | - | Its creation named the kind `shell` and it started a Claude Code pane only to have a work item of the repository; it now names no kind and starts no pane (H2), and passed under the guard of `daemon`. It stands in `daemon-conversations-no-pane.test.ts` now. |
| starts a new Claude Code pane of the | running system | pty | - | It reads the pane the bring-in starts, its launch and its record. |
| brings a conversation in under the first account | running system | pty | - | It reads the pane the bring-in starts and the account it is started under. |
| reads an adapter that cannot say whether a | running system | pty | - | It reads the pane brought in, its launch and its resume after its process ended. |
| refuses a bring-in whose account was removed while | after a split | daemon | `apps/desktop/src/daemon/daemon-conversations.ts#ConversationsSubject.bringIn` | The decision stands in the function this row names, and the case reads it through the daemon's socket; its creation now names no kind and it starts no pane (H2), and it passed under the guard of `daemon`. It stands in `daemon-conversations-no-pane.test.ts` now. |
| refuses, with a sentence and nothing started, a | after a split | pty | `apps/desktop/src/daemon/daemon-conversations.ts#ConversationsSubject.bringIn` | It reads the refusal of a conversation a live pane runs, which the daemon keeps only while the pane runs, and the panes the bring-ins started. |

### `apps/desktop/test/daemon-creation.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| creates a work item and opens a pane | running system | pty | - | It reads the pane its creation opens, its output in the worktree. It stands in `daemon-creation-panes.test.ts` now. |
| carries only the fields the protocol names, none | running system | pty | - | It reads the fields of the pane its creation opens, in the answer, the lists, the look and the replay. It stands in `daemon-creation-panes.test.ts` now. |
| gives a second work item of the same | running system | daemon | - | Its creation is its fact, and named the kind `shell`; it now names none and opens no pane (H2), and passed under the guard of `daemon`. |
| names a work item nobody named with one | running system | daemon | - | Its creation is its fact, and named the kind `shell`; it now names none and opens no pane (H2), and passed under the guard of `daemon`. |
| starts a work item at the base its | running system | daemon | - | Its creation is its fact, and named the kind `shell`; it now names none and opens no pane (H2), and passed under the guard of `daemon`. |
| answers a creation whose base is none of | after a split | daemon | `apps/desktop/src/daemon/daemon-creation.ts#CreationSubject.createWorkItem` | The decision stands in the function this row names, and the case reads it through the daemon's socket; the creations it refuses open no pane, and it passed under the guard of `daemon`. |
| checks out a local branch a creation names | running system | daemon | - | Its creation is its fact, and named the kind `shell`; it now names none and opens no pane (H2), and passed under the guard of `daemon`. |
| names in a plan each branch a worktree | after a split | daemon | `apps/desktop/src/daemon/daemon-creation.ts#CreationSubject.createWorkItem` | The decision stands in the function this row names, and the case reads it through the daemon's socket; its first creation now names no kind, and the ones it refuses open no pane (H2), and it passed under the guard of `daemon`. |
| answers a plan with the branch and the | running system | daemon | - | Its creation is its fact, and named the kind `shell`; it now names none and opens no pane (H2), and passed under the guard of `daemon`. |
| lists in a plan the local branches, the | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| answers a plan in a folder outside any | after a split | daemon | `apps/desktop/src/daemon/daemon-creation.ts#CreationSubject.planWorkItem` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| answers a plan while a creation is still | running system | daemon | - | Its creation is its fact, and named the kind `shell`; it now names none and opens no pane (H2), and passed under the guard of `daemon`. |
| answers a folder outside any git repository with | after a split | daemon | `apps/desktop/src/daemon/daemon-creation.ts#CreationSubject.createWorkItem` | The decision stands in the function this row names, and the case reads it through the daemon's socket; the creation it refuses opens no pane, which it asserts, and it passed under the guard of `daemon`. |
| answers a creation whose fields are not the | after a split | daemon | `apps/desktop/src/daemon/daemon-creation.ts#CreationSubject.createWorkItem` | The decision stands in the function this row names, and the case reads it through the daemon's socket; the creations it refuses open no pane, and its last creation now names no kind (H2), and it passed under the guard of `daemon`. |
| lists after a restart the work items made | running system | pty | - | It reads that the pane its creation opened is not listed after the restart, which the daemon keeps only while the pane runs. It stands in `daemon-creation-panes.test.ts` now. |
| starts a pane in the worktree of the | running system | pty | - | It reads the pane a start opens, its output in the worktree. It stands in `daemon-creation-panes.test.ts` now. |
| refuses a start that names no work item | after a split | daemon | `apps/desktop/src/daemon/daemon-creation.ts#CreationSubject` | The decision stands in the function this row names, and the case reads it through the daemon's socket; the starts it refuses open no pane, and it passed under the guard of `daemon`. |
| starts a pane on the latest conversation where | running system | pty | - | It reads the command the continuing pane is asked for, its output and its agent's state. It stands in `daemon-creation-panes.test.ts` now. |
| asks the command of a pane to continue | running system | pty | - | It reads the command a pane's start is asked for, the pane's start. It stands in `daemon-creation-panes.test.ts` now. |
| answers a start that asks a kind that | after a split | daemon | `apps/desktop/src/daemon/daemon-creation.ts#CreationSubject` | The decision stands in the function this row names, and the case reads it through the daemon's socket; the start it refuses opens no pane, and it passed under the guard of `daemon`. |
| answers a start that names a work item | after a split | daemon | `apps/desktop/src/daemon/daemon-creation.ts#CreationSubject` | The decision stands in the function this row names, and the case reads it through the daemon's socket; the start it refuses opens no pane, and it passed under the guard of `daemon`. |
| answers a start in a work item whose | after a split | daemon | `apps/desktop/src/daemon/daemon-creation.ts#CreationSubject.createWorkItem` | The decision stands in the function this row names, and the case reads it through the daemon's socket; its creation now names no kind (H2), so the lists it reads after the refused start hold no pane where they held the creation's, and it passed under the guard of `daemon`. |
| answers a fetch of a remote's branch with | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| cuts a creation soon after a fetch where | running system | daemon | - | Its creation is its fact, and named the kind `shell`; it now names none and opens no pane (H2), and passed under the guard of `daemon`. |
| has a creation join the fetch of its | running system | daemon | - | Its creation is its fact, and named the kind `shell`; it now names none and opens no pane (H2), and passed under the guard of `daemon`. |
| leaves no fetch under way once the daemon | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| asks no remote for a plan | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |

### `apps/desktop/test/daemon-creation-issues.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| lists the open issues and reads one, and | running system | daemon | - | Its creation from the issue named the kind `shell`; it now names none and opens no pane (H2), and passed under the guard of `daemon`. |
| ends at its close a creation's read of | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| searches the open issues for the words a | running system | daemon | - | Its creation from the issue named the kind `shell`; it now names none and opens no pane (H2), and passed under the guard of `daemon`. |
| starts each pane of a work item made | running system | pty | - | It reads the issue's record each pane is started with, the pane's start, the first pane of the creation among them; its creations name the kind `shell`. It stands in `daemon-creation-panes.test.ts` now. |
| judges, right after a creation from an issue | running system | daemon | - | Its creation from the issue named the kind `shell`; it now names none and opens no pane (H2), and passed under the guard of `daemon`. |
| writes the batch in the commit of the | running system | daemon | - | Its creation from the issue named the kind `shell`; it now names none and opens no pane (H2), and passed under the guard of `daemon`. Its creation with no issue names none either. |
| stops the judgment run after a creation from | after a split | daemon | `apps/desktop/src/daemon/daemon-creation.ts#CreationSubject.createWorkItem` | The decision stands in the function this row names, and the case reads it through the daemon's socket; its creation now names no kind (H2), and it passed under the guard of `daemon`. |
| judges the route alone after a creation from | running system | daemon | - | Its creation from the issue named the kind `shell`; it now names none and opens no pane (H2), and passed under the guard of `daemon`. |
| gives the judgment of the route, from a | running system | daemon | - | Its creation from the issue named the kind `shell`; it now names none and opens no pane (H2), and passed under the guard of `daemon`. |
| runs no stage after a creation from an | running system | daemon | - | Its creation from the issue named the kind `shell`; it now names none and opens no pane (H2), and passed under the guard of `daemon`. |
| commits, for a creation from an issue, the | running system | daemon | - | Its creation from the issue named the kind `shell`; it now names none and opens no pane (H2), and passed under the guard of `daemon`. |
| refuses an issue that is no whole number | after a split | daemon | `apps/desktop/src/daemon/daemon-creation.ts#CreationSubject.readIssue` | The decision stands in the function this row names, and the case reads it through the daemon's socket; the creations it refuses open no pane, and it passed under the guard of `daemon`. |
| says that no gh stands on the login | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| refuses a creation from an issue where the | after a split | daemon | `apps/desktop/src/daemon/daemon-creation.ts#CreationSubject.createWorkItem` | The decision stands in the function this row names, and the case reads it through the daemon's socket; the creation it refuses opens no pane, and it passed under the guard of `daemon`. |
| undoes a creation from an issue whose commit | running system | daemon | - | Its last creation named the kind `shell`; it now names none and opens no pane (H2), and passed under the guard of `daemon`. |
| undoes a creation from an issue whose branch's | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| hands over two issues in one creation: two | running system | daemon | - | A hand-over opens no pane whatever kind it names; its creation keeps the kind `shell`, of which it asserts no pane opened, and it passed under the guard of `daemon`. |
| hands over one issue where the creation says | running system | daemon | - | A hand-over opens no pane whatever kind it names; its creation keeps the kind `shell`, of which it asserts no pane opened, and it passed under the guard of `daemon`. |
| takes out, as a hand-over gives a work | running system | daemon | - | A hand-over opens no pane; it passed under the guard of `daemon`. |
| undoes a hand-over of two issues whose second | running system | daemon | - | A hand-over opens no pane; it passed under the guard of `daemon`. |
| writes issue.md and the record of its batch, | running system | daemon | - | Its creation from the issue named the kind `shell`; it now names none and opens no pane (H2), and passed under the guard of `daemon`. |
| writes no batch at the creation on a | running system | daemon | - | Its creation from the issue named the kind `shell`; it now names none and opens no pane (H2), and passed under the guard of `daemon`. |

### `apps/desktop/test/daemon-inbox.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| tells every client of a work item one | running system | pty | - | It reads a pane a client starts and its agent's state, as every client is told of them. |
| answers the client that asked before it sends | running system | pty | - | It reads the answer to a pane's start and the inbox that lists the pane. |
| lists a session that has exited as not | running system | pty | - | It reads the pane's state and its exit. |
| closes a pane: its process ends, and the | running system | pty | - | It reads the pane's output and its process's end at a close. |
| closes a pane whose process has already ended, | running system | pty | - | It reads the pane's exit and its close. |
| names and colours a pane's tab at `setPane`, | running system | pty | - | It reads the name and the colour the daemon keeps of a pane, through its process's end. |
| keeps a name at `setPane` without the white | running system | pty | - | It reads the name and the colour the daemon keeps of a live pane. |
| refuses at `setPane`, with its reason and setting | after a split | pty | `apps/desktop/src/daemon/daemon-panes.ts#PanesSubject.setPane` | It reads the refusals of a name and a colour of a live pane, which the daemon keeps only while the pane is listed. |
| reads no count while no client is connected, | running system | daemon | - | Its creation named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. It stands in `daemon-inbox-reads.test.ts` now. |
| reads the counts between two hellos at most | running system | daemon | - | Its creation named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. It stands in `daemon-inbox-reads.test.ts` now. |
| sends `ready` with the counts it holds where | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. It stands in `daemon-inbox-reads.test.ts` now. |
| answers a `readLists` with the four lists in | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. It stands in `daemon-inbox-reads.test.ts` now. |
| reads git again for a `readLists` once the | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. It stands in `daemon-inbox-reads.test.ts` now. |
| waits at its close for the read of | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. It stands in `daemon-inbox-reads.test.ts` now. |
| answers a `readLists` whose read throws with an | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. It stands in `daemon-inbox-reads.test.ts` now. |
| handles nothing of a client that left before | running system | daemon | - | It asserts that the pane a client asked for before it left is not started, and starts none; it passed under the guard of `daemon`. It stands in `daemon-inbox-reads.test.ts` now. |
| gives a client no look where no client | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. It stands in `daemon-inbox-reads.test.ts` now. |
| keeps the time and both lists of the | running system | pty | - | It reads a pane's agent state, which the look keeps. |
| replaces the look with the one of a | running system | pty | - | It reads the pane a start opens, which the look keeps. |
| tells a client of the look only in | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. It stands in `daemon-inbox-reads.test.ts` now. |
| handles what a client sends after its hello | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. It stands in `daemon-inbox-reads.test.ts` now. |
| gives after a restart the look taken before | running system | pty | - | It reads a pane's agent state, which the look keeps across the restart. |
| stays up and holds the look where its | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. It stands in `daemon-inbox-reads.test.ts` now. |
| sends every work item of `ready` and of | running system | pty | - | It reads the line state a pane's hook events give. |
| gives a work item whose chain runs a | running system | pty | - | It reads the line state a pane's wait and its work give beside a running stage. |

### `apps/desktop/test/daemon-machine-awake.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| says in `ready` that the choice is `working` | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. Its daemon now holds no stored work item, which no case of the part read. |
| holds once when a pane's agent begins to | running system | pty | - | It reads the hold a pane's agent that works takes, the pane's state. It stands in `daemon-machine-awake-panes.test.ts` now. |
| keeps the hold while one of two panes | running system | pty | - | Each of its four rows reads the hold kept while a pane works and released at the other pane's request, exit, close or interrupted turn. It stands in `daemon-machine-awake-panes.test.ts` now. |
| holds while a headless session works, with no | running system | daemon | - | Each of its two rows' creations named the kind `shell` only to have a work item, and now names none, so it opens no pane (H2); each row passed under the guard of `daemon`. |
| holds under `always` with no session, tells every | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. Its daemon now holds no stored work item, which no case of the part read. |
| releases the hold of a working pane when | running system | pty | - | It reads the hold of a working pane, the pane's state. It stands in `daemon-machine-awake-panes.test.ts` now. |
| tells every client of a choice that leaves | running system | pty | - | It reads the hold a working pane takes once the choice returns. It stands in `daemon-machine-awake-panes.test.ts` now. |
| holds from its start, and says so in | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. Its daemon now holds no stored work item, which no case of the part read. |
| tells no client and writes no file for | after a split | daemon | `apps/desktop/src/daemon/daemon-machine.ts#MachineSubject.takeKeepAwake` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. Its daemon now holds no stored work item, which no case of the part read. |
| tells every client when the hold ends by | running system | pty | - | It reads the hold a working pane takes again after a loss. It stands in `daemon-machine-awake-panes.test.ts` now. |
| holds nothing, and tells no client of a | running system | pty | - | It reads that a working pane asks for a hold the holder loses. It stands in `daemon-machine-awake-panes.test.ts` now. |
| takes no loss of a hold it released | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. Its daemon now holds no stored work item, which no case of the part read. |
| holds the display too and wakes it once | running system | pty | - | It reads the hold a working pane wants beside a heavy command's. It stands in `daemon-machine-awake-panes.test.ts` now. |
| holds nothing once it closed, though its choice | running system | pty | - | It reads that a pane's process ends after the close and nothing is held. It stands in `daemon-machine-awake-panes.test.ts` now. |
| sends no `keepAwake` in `ready`, and takes no | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. |
| stays up and keeps the choice where its | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. Its daemon now holds no stored work item, which no case of the part read. |

### `apps/desktop/test/daemon-machine-queue.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| lists a headless session started while the agents | running system | pty | - | It reads the queue behind a live Claude Code pane that holds the cap's one place, which the daemon counts only while the pane runs. |
| opens a pane a person asks for at | running system | pty | - | It reads the pane opened at the cap and counted. |
| starts a queued session when a place frees, | running system | pty | - | It reads the queued session's start once the pane's input ends its process. |
| starts a queued session where a person raises | running system | pty | - | It reads the queue behind a live pane that holds the cap's place. |
| ends a queued session at a stop and | running system | pty | - | It reads the queue behind a live pane, and the archive that names the pane. |
| starts a session while one place under the | running system | pty | - | It reads the count of a live pane that takes one place under the cap. |
| ends a work item's queued session before its | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. It stands in `daemon-machine.test.ts` now. |
| refuses to remove an account a queued session | running system | pty | - | It reads the queue behind a live pane that holds the cap's place. |
| reads the memory of a working headless session's | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. It stands in `daemon-machine.test.ts` now. |
| starts a queued session where a measure raises | running system | pty | - | It reads the queue behind a live pane, then the measure's raise. |
| queues nothing where it is given no reader | running system | pty | - | It reads the panes started with no reader of the machine, which the daemon counts only while they run. |
| reads once a minute the resident memory of | running system | pty | - | It reads the memory measured while a pane lives, and no read once its process ended. |
| tells the store at each reading which agents | running system | pty | - | It reads which agents live as a pane opens and exits. |
| measures a new work item's worktree with one | running system | pty | - | It reads the measure once the setup's pane exits. |
| measures at its start each standing worktree that | running system | daemon | - | Its creation named the kind `claude` only to have a work item to measure, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. It stands in `daemon-machine.test.ts` now. |
| waits at its close for the measure of | running system | daemon | - | It starts no pane, and passed under the guard of `daemon` once the case before it named no kind: in the guard run of the nine files, a pane that case's creation started reached this case's end. It stands in `daemon-machine.test.ts` now. |
| ends at its close the measure of a | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. It stands in `daemon-machine.test.ts` now. |
| answers a plan with the free disk it | running system | daemon | - | It reads the daemon's answers and what it writes, over its socket; it starts no pane, and passed under the guard of `daemon`. It stands in `daemon-machine.test.ts` now. |

### `apps/desktop/test/daemon-made-accounts.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| adds an account with no folder: the daemon | running system | pty | - | It adds each account through its sign-in pane and reads that pane's end. |
| signs an account in in a pane of | running system | pty | - | It reads the sign-in pane, the command it ran and its end. |
| removes an account Owlery made that settings name: | running system | pty | - | It adds each account through its sign-in pane and reads that pane's end; work item (3)'s sort gave `daemon` by title. |
| refuses a removal while a pane or a | after a split | pty | `apps/desktop/src/daemon/daemon-accounts.ts#AccountsSubject.removeAccount` | It reads the removal refused while a Claude Code pane runs under the account, which the daemon keeps only while the pane runs. |
| removes an account handed over by its folder | running system | daemon | - | It adds the account by its folder, which no pane signs in, and its creation now names no kind (H2); it passed under the guard of `daemon`. It stands in `daemon-accounts.test.ts` now. |
| adds an account at one press with no | running system | pty | - | It reads the sign-in pane the add answers with, and its end. |
| adds no account where the sign-in ends with | running system | pty | - | It reads the sign-in pane's end and what it printed. |
| keeps the folder as the account Account <id>, | running system | pty | - | It reads the sign-in pane's end. |
| keeps a second login to the same Claude | running system | pty | - | It reads each sign-in pane's end. |
| names an account handed over by the email | running system | daemon | - | It adds each account by its folder, which no pane signs in; it starts no pane, and passed under the guard of `daemon`. It stands in `daemon-accounts.test.ts` now. |
| keeps an account handed over, and its folder, | running system | pty | - | It reads each sign-in pane's end, cancelled or refused. |
| settles at its start each folder whose first | running system | pty | - | It reads the folders the daemon keeps under adding while their sign-in panes run, and the command each ran. |
| decides nothing of a folder the CLI is | running system | pty | - | It reads the folder kept under adding while its sign-in pane runs at the close. |
| refuses every request that names a folder whose | after a split | pty | `apps/desktop/src/daemon/daemon-accounts.ts#AccountsSubject` | It reads the refusals while the first sign-in's pane runs, which the daemon keeps only while it runs, and that pane's end. |
**H4 of the second part (executed).** Each file ran alone, with `node scripts/test-in-electron.mjs <file>` in `apps/desktop`, at `e45c02e8` before the change and at `5614aefe` after it. The load is `sysctl -n vm.loadavg`'s one-minute figure read just before each run, a figure only, and no run waited on it. `daemon-machine.test.ts` ran before at `e45c02e8` with `daemon-machine-cases.ts` already holding the helpers it gained, which added exports and changed no export it used. Each group's row sums its files' times. A group is the files between which the part moved cases.

| File | Load before | Before, s | Load after | After, s | Ratio |
|---|---|---|---|---|---|
| `daemon-accounts.test.ts` | 3.13 | 5.42 | 3.82 | 3.78 | - |
| `daemon-accounts-panes.test.ts` (new) | - | - | 3.59 | 2.05 | - |
| `daemon-made-accounts.test.ts` | 3.25 | 4.30 | 3.59 | 3.75 | - |
| Group: `daemon-accounts.test.ts`, `daemon-accounts-panes.test.ts` and `daemon-made-accounts.test.ts` | - | 9.72 | - | 9.58 | 0.99 |
| `daemon-archive.test.ts` | 2.96 | 6.51 | 3.47 | 4.45 | - |
| `daemon-archive-panes.test.ts` (new) | - | - | 3.19 | 2.02 | - |
| Group: `daemon-archive.test.ts` with `daemon-archive-panes.test.ts` | - | 6.51 | - | 6.47 | 0.99 |
| `daemon-conversations.test.ts` | 3.84 | 2.63 | 3.01 | 2.11 | - |
| `daemon-conversations-no-pane.test.ts` (new) | - | - | 3.01 | 0.34 | - |
| Group: `daemon-conversations.test.ts` with `daemon-conversations-no-pane.test.ts` | - | 2.63 | - | 2.45 | 0.93 |
| `daemon-creation.test.ts` | 3.69 | 7.83 | 3.01 | 6.87 | - |
| `daemon-creation-issues.test.ts` | 3.36 | 7.52 | 4.30 | 7.11 | - |
| `daemon-creation-panes.test.ts` (new) | - | - | 4.30 | 1.44 | - |
| Group: `daemon-creation.test.ts`, `daemon-creation-issues.test.ts` and `daemon-creation-panes.test.ts` | - | 15.35 | - | 15.42 | 1.00 |
| `daemon-inbox.test.ts` | 3.52 | 10.72 | 3.94 | 2.98 | - |
| `daemon-inbox-reads.test.ts` (new) | - | - | 3.86 | 7.86 | - |
| Group: `daemon-inbox.test.ts` with `daemon-inbox-reads.test.ts` | - | 10.72 | - | 10.84 | 1.01 |
| `daemon-machine-awake.test.ts` | 3.52 | 4.55 | 3.71 | 1.76 | - |
| `daemon-machine-awake-panes.test.ts` (new) | - | - | 3.50 | 2.73 | - |
| Group: `daemon-machine-awake.test.ts` with `daemon-machine-awake-panes.test.ts` | - | 4.55 | - | 4.49 | 0.99 |
| `daemon-machine-queue.test.ts` | 3.32 | 6.79 | 3.30 | 4.84 | - |
| `daemon-machine.test.ts` | 4.15 | 2.42 | 3.35 | 4.30 | - |
| Group: `daemon-machine-queue.test.ts` with `daemon-machine.test.ts` | - | 9.21 | - | 9.14 | 0.99 |
| The ten files and their six new parts | - | 58.69 | - | 58.39 | 0.99 |

No group's time rose by more than 0.12 s, and the parts in sum took 0.99 times as long as before. So no split of this part costs time that the frame's aim does not buy back, measured alone and under loads from 2.96 to 4.30. Each part's new file pays one more start of a test file, and the parts' sums show it inside the runs' spread. The spread of two runs of one tree was read for two files. `daemon-work-items.test.ts` ran in 7.56 s and 10.08 s at `5614aefe` under loads of 3.15 and 3.32, then in 7.06 s under 6.76. `daemon-work-items-archive.test.ts` ran in 11.26 s, 14.15 s and 11.48 s. With `daemon-work-items-cases.ts` put back to `e45c02e8` by the scratch-index form of contract rule 22, the two ran in 7.17 s and 11.39 s. So the change of `withWorkItem` costs those files nothing a run can tell, and one run of one tree can stand about a third above another. The first part's times before, at `bf180a45` under loads from 10.64 to 25.47, stood from 6 percent below to 34 percent above this part's at `e45c02e8`.

**The part's runs at `5614aefe` (executed).** Each ran in the launcher's turn, `node scripts/test-in-electron.mjs` in `apps/desktop`.
- The sixteen files the part changed or added, together, under a load of 7.83: 16 files and 176 cases passed. The nine files and `daemon-machine.test.ts` held 165 and 11 cases before. Each `daemon` file of them ran under the guard of `daemon`, which is A9's run for those files, by file. This run was on the tree that `5614aefe` committed, before the commit.
- Each of the sixteen alone, for H4 above: each passed.
- The same sixteen under `OWLERY_TEST_SLOW=1`, under a load of 4.30: 16 files and 176 cases passed.
- `node apps/desktop/scripts/tests-reading.mjs $(git diff --name-only e45c02e8 5614aefe)` names 26 files. Beside the sixteen, it names `daemon-work-items.test.ts` and `daemon-work-items-archive.test.ts`, which passed alone above, and `accounts.test.ts`, `citations.test.ts`, `claude-accounts.test.ts`, `daemon-machine-panes.test.ts`, `daemon-panes-agent-state.test.ts`, `daemon-reads-branches.test.ts`, `file-sizes.test.ts` and `turn-bounds-path.test.ts`. Those eight ran with `layers.test.ts` and `reach-guard.test.ts`, under a load of 3.96: 10 files and 126 cases passed.
- `pnpm run typecheck` in `apps/desktop` exited 0. `pnpm exec tsc --noEmit --noUnusedLocals` named no unused name in the files the part changed.
