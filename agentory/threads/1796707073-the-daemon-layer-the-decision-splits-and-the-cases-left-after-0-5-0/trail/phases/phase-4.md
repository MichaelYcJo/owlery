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
| takes each drawn line from the span's | function now | daemon | `apps/desktop/src/daemon/daemon-line-comments.ts#spanLines` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |
| addresses a span on the new side, | function now | daemon | `apps/desktop/src/daemon/daemon-line-comments.ts#spanLines` | The decision stands in the function this row names, and the case reads it through the daemon's socket; it starts no pane, and passed under the guard of `daemon`. |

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
