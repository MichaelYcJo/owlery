# Phase 2: 1796642116-the-daemon-pty-cases-move-to-the-lightest-layer-that-shows-them

## What this phase found

The phase built Scope items 4, 5, 9 and 10 over six of the files of G7 and the helper `apps/desktop/test/daemon-run.ts`. Its code commit is `fba033d4`, on the base `cde19194`. No path under `apps/desktop/src` changed: `git diff --stat cde19194...HEAD -- apps/desktop/src` printed nothing (R9). No case was added, removed or moved, and no assertion of a case changed. Each change is a wait or a setup.

### What the slow kept cases waited on (Scope item 4)

The phase read what the seconds wait on in two ways, judged against `frame/design.md` *Scope* item 4.

- **By a run with the daemon's intervals cut.** A clone of `cde19194` in the scratch folder gave every daemon of `daemon-run.ts#daemon` a `commitPollMs` of 30 ms, and in a second run a `commitCloseWaitMs` of 200 ms, an `endWaitMs` of 300 ms and a `listsWaitMs` of 300 ms. 27 files of G7 that held a case of 1 s or more in their run before ran alone under each: every such file but the seven named `pr-check` below, whose daemons, where they start one, are `chain-run.ts#standing`'s and not `daemon-run.ts#daemon`'s. The 30 ms read of the branches shortened cases in four files alone: `daemon-record-reads.test.ts`, `daemon-route-commit.test.ts`, `daemon-word-questions.test.ts` and `daemon-word.test.ts`. The short close, end and lists waits shortened one case: the held hook of `daemon-hand-git.test.ts`, from 4.21 s to 1.58 s. Three cases failed under a 30 ms read given to every daemon, so the read's interval is set by the case and not by the helper.
- **By the body of each case of 1 s or more.** Each was read for what it waits on. Those that the runs above did not shorten wait on what the case asserts, or on work that stands in for a real one:
  - a stage of a chain run to rest (`daemon-new-inspection.test.ts`, `daemon-work-items-pane-stage.test.ts`, `daemon.test.ts`'s two cases of a load that a chain or a headless session runs, and the chains `pr-check.test.ts` and `pr-check-body.test.ts` run through `chain-run.ts#standing`);
  - a stand-in's own duration, which is the case's subject: `daemon-gate.test.ts`'s login shell that sleeps 1 s, `daemon.test.ts`'s `gate: "sleep 2"` and `delayMs: 1500`, `daemon-work-items-pane-stage.test.ts`'s `sleep 3`, `daemon-word.test.ts`'s pane of `sleep 1.5`;
  - a read slowed on purpose: `daemon-reads-records.test.ts`'s case of 9.99 s gives every git call `watchedGit(base, 0.2)`, and `daemon-inbox.test.ts`'s case of 2.74 s makes its read slower than the wait it asserts;
  - a wait the case asserts: `daemon-word.test.ts`'s commit ended at the daemon's limit, `daemon-panes-claude.test.ts`'s and `daemon-repositories.test.ts`'s process that outlives the wait, `daemon-work-items-archive.test.ts`'s pane that outlives the wait for its end;
  - a process the case holds: `heavy-run.test.ts`'s 64 MiB hold;
  - git and the check's own processes run end to end, in `pr-check-gate.test.ts`, `pr-check-records.test.ts`, `pr-check-post.test.ts`, `pr-check-body-section.test.ts` and `pr-check-small-change.test.ts`, which start no daemon and so wait on no interval of one.

The cases that waited on an interval of the daemon's that they do not assert, and what each takes now:

- **Every case that calls `parkedByHand`** waited up to 3 s for the daemon's read of the records, `commitPollMs` apart. The helper now sends a `readLists`, waits for its `done` and then for the inbox that lists the questions. That inbox comes at the read the request asked for. The calls stand in `daemon-creation.test.ts`, `daemon-record-reads.test.ts`, `daemon-word-questions.test.ts` and `daemon-word.test.ts` (G14).
- **`daemon-word-questions.test.ts`, the case that refuses an `answerQuestions` that leaves an open question out**, waited up to 3 s for the read of the branches to carry the answer's commit. It starts its daemon with `commitPollMs: 30`.
- **`daemon-word.test.ts`, the case of the words left while a headless session or a pane works (`Worked in`, `Quiet`)**, waited for the read of the branches after each commit. It starts its daemon with `commitPollMs: 30`.
- **`daemon-route-commit.test.ts`, the case that commits nothing for an archived work item (`Shelved`, `Deleted`)**, waited for the read of the branches after its archive, restore and commit. It starts its daemon with `{ ...QUICK, commitPollMs: 30 }`.
- **`daemon-hand-git.test.ts`, the case that ends git where the daemon closes during a held hook**, waited for the close's wait of 3 s (`COMMIT_CLOSE_WAIT_MS`) before the close ended the commit. It asserts that the commit is ended, and not the length of the wait, so it starts its daemon with `commitCloseWaitMs: 200`.

### A `readLists` does not move the next read of the interval

`daemon-reads.ts#ReadsSubject.readCommitsNow` calls `scheduleCommitRead` when its read ends, and `scheduleCommitRead` returns at once where a timer already stands (`daemon-reads.ts:179-189`). So the read that `parkedByHand` asks for leaves the timer of the interval where it stood, and that read can come at any step after the helper. Before this phase, the helper returned just after a read of the interval, and the next one stood about 3 s off. Three cases count the lists or the messages after a commit of the daemon's, and a read of the interval in that window would send lists they do not expect: `daemon-word.test.ts`'s case that refuses a word where the worktree is on a detached HEAD, `daemon-word-questions.test.ts`'s case that ends the park at an `answerQuestions`, and `daemon-record-reads.test.ts`'s case that reverses a decision at a `reverseDecision`. Each starts its daemon with `commitPollMs: 60_000`, so the read runs at the hello and at a `readLists` alone. The helper's docstring states the same for a later case.

### The `withWorkItems` cases of six files start no pane they do not read (Scope item 5)

`daemon-run.ts` adds `withStoredWorkItems`, with `storedWorkItemsWorld` and `storedWorlds`. A file names its lists of titles once, at its top. `storedWorlds` builds one world for each list in the file's `beforeAll`, through `worlds.ts#world`: a repository, and a worktree and a branch for each work item, written into the store with no pane. Each case takes a copy of its world. `withStoredWorkItems` starts the daemon with `commandFor: silent`, waits for `ready` and then for the `done` of a `readLists`, and returns the work items of the last inbox in the shape `withWorkItems` returns. A case that reads a pane starts one itself, as `daemon-word.test.ts`'s `workingPane` does. The phase replaced the calls of `withWorkItems` in these files. It did not read each case of them for a creation of its own through `createWorkItem`, and some cases still hold one, as the departures say.

A probe in the scratch folder measured the two at a load of 15.7. `withWorkItems` of two titles took 205 ms to 254 ms. A copy of a stored world, the daemon's start and its `ready` took 50 ms to 52 ms.

The six files that took the stored worlds, with their calls:

- `daemon-word-questions.test.ts`: 9 calls.
- `daemon-record-reads.test.ts`: 14 calls.
- `daemon-word.test.ts`: 24 calls.
- `daemon-route-commit.test.ts`: 14 calls.
- `daemon-route-work-item.test.ts`: 3 calls.
- `daemon-hand-git.test.ts`: 2 calls, through its `withTwoHunks` and `standing`.

### Departures from the frame, each with its grounds

- **One case of `daemon-record-reads.test.ts` keeps `withWorkItems`.** The case that writes a decision into the record of one work item and tells every client asserts `inbox.sessions` against the panes `withWorkItems` opened. Its fact includes that the decision leaves the sessions as they stood, so it keeps panes. It is the helper's one caller now.
- **The archive and delete requests of four cases name fewer panes.** An archive or a delete names the panes the person saw running (`running.panes`). The panes `withWorkItems` opened are gone, so the requests name the panes the case itself started, or none. These stand in `daemon-word-questions.test.ts`'s archived case, `daemon-record-reads.test.ts`'s case of `Archived`, `Deleted` and `Removed`, `daemon-route-commit.test.ts`'s `Shelved` case and two requests of `daemon-hand-git.test.ts`. Each case's assertions stand as they were.
- **Cases of G7's files still create work items through `createWorkItem` with a pane they do not read, in files this phase did not change and in the six it rewrote.** Scope item 5 reaches them. This phase did not change them. Their cases build the repository in a shape of their own before each creation (a remote, a base branch removed, a hotfix prefix), or the creation itself is the fact, so a world a file builds once does not hold them as the six files' worlds do. Of the six files, `daemon-route-work-item.test.ts` holds such cases at `fba033d4`, among them its case that refuses to keep a pane's answer (creations at `:98`, `:223` and `:353`), and `daemon-record-reads.test.ts` holds the `record-times` case. The class is not counted here, and `frame/design.md` *Scope*, Out gives it to #1020. The members this phase found stand in `daemon-reads-branches.test.ts`, `daemon-inbox.test.ts`, `daemon.test.ts`, `daemon-role-sessions-end.test.ts` and `daemon-creation-ports.test.ts`, among those whose G9 rows read `daemon`. The measured cost is about 0.2 s for each such creation. `gaps.md` `## Not done` names it.

### The choices `frame/plan.md` *Alternatives considered* left to the build

- **Whether a kept case asks the read or starts with a short interval.** Taken: `parkedByHand` asks the read, so every caller gains it, and a case whose fact comes at a read after a commit of the daemon's starts with `commitPollMs: 30`. A read asked once does not reach a commit the daemon makes later, which those three cases wait for.
- **How a work item with no pane reaches its daemon.** Taken: it stands in the store before the daemon starts (`withStoredWorkItems`). A creation with no pane would still go through the daemon's creation in each case, and the world builds each list's worktrees once, before the file's first case. Most lists serve one case in these files, so the build is not shared between cases (H2).

### `parkedByHand` still returns only after the inbox that lists its record (R10)

A branch cut before this work calls `parkedByHand(c, id, directory, asking)`, and the signature is the same. The helper still returns only after an inbox that lists the last question open. Each file that calls it ran alone after the change and passed: `daemon-creation.test.ts`, `daemon-record-reads.test.ts`, `daemon-word-questions.test.ts` and `daemon-word.test.ts` (H2). Its `readLists` takes the `requestId` 700 and up, above the ids `withWorkItems` sends and below `HANDED_READ` and the ids of `settled`, so it answers no other request's wait.

### #1008's clears in the files this phase rewrote (Scope item 9)

- `daemon-run.ts`, the clear in `withStoredWorkItems`: safe. It follows the `done` of the helper's own `readLists`, so every message of the hello and of that read has come. A later read sends only where something changed.
- `daemon-run.ts`, the clears in `withWorkItems` and `handedOver`: unchanged by this phase, and safe as phase 1 and #1008 left them.
- `daemon-record-reads.test.ts:36` and `:37`: safe. The case awaited the headless session's message on `c` and `ready` on `other` before the clear, and filters the headless messages from the list it counts.
- `daemon-record-reads.test.ts:131` and `:423`: safe. Each follows `settled`, and the case's subject is that a pass which reads the record as it read it last sends nothing.
- `daemon-record-reads.test.ts:174` (`:177` after the comment this phase added) and `:186`: fixed. Each follows `parkedByHand`, whose read now leaves the interval's timer where it stood. The case starts its daemon with `commitPollMs: 60_000`, so no read of the interval sends lists among the messages it counts.
- `daemon-word-questions.test.ts:45`: fixed in the same way, with `commitPollMs: 60_000`.
- `daemon-word-questions.test.ts:81`: safe. It follows the wait for the inbox that carries the answer's commit, as #627 placed it. The case's 30 ms read brings that inbox at once.
- `daemon-word-questions.test.ts:131`: safe. The first inbox after the clear is the restore's, and a read of the interval reads no archived work item (`daemon-reads.ts:217`) and sends nothing for the open ones, which did not change.

### The sorting record (H1)

Phase 2 read the body of each case of 1 s or more in the run before (the list above), and of every case of the six files it rewrote. No body overturned a row of G9's `Sort`. One kind of row now holds where it did not:

- **The rows of the six files whose `Stands in` reads `daemon`.** H1 defines `daemon` as a case that starts a `Daemon` and no pane. At `cde19194` those cases started a pane each through `withWorkItems`, and read none. They start none now, so the value names what the body does, but in `daemon-record-reads.test.ts`'s case that leaves `record-times.json` as it stood, whose creation starts a pane and whose row the block below amends to `pty`. The one exception of the calls is `daemon-record-reads.test.ts`'s case that writes a decision into the record of one work item, whose row reads `running system`, `daemon`: it opens panes and reads their sessions, so its `Stands in` reads `pty` by H1's definition.
- **The rows of other files whose `Stands in` reads `daemon` and whose case creates a work item with a pane**, as the departure above names them, still start a pane they do not read. Their value names the layer the case needs, and the body has not reached it.
- **Rows amended over G9 and phase 1, by H1's definition.** Each case below starts a pane, so its `Stands in` reads `pty`, and #1020 does not move it to the layer of `daemon`:

| Case | Sort | Stands in | Unit | Grounds |
|---|---|---|---|---|
| keeps 2000 characters of a question's text, of | after a split | pty | `apps/desktop/src/daemon/daemon-panes.ts#PanesSubject` | Amended over phase 1: it starts a `claude` pane and reads its session's state. |
| leaves `record-times.json` at its start as it stood, | running system | pty | - | Amended over G9: the creation it asserts opens a shell pane, which `createWorkItem` cannot leave out. |
| starts a session while one place under the | running system | pty | - | Amended over G9: it starts a `claude` pane and reads the agent count the pane adds. |
| refuses, with a sentence and nothing started, a | after a split | pty | `apps/desktop/src/daemon/daemon-conversations.ts#ConversationsSubject.bringIn` | Amended over G9: it starts a `claude` pane to show that a conversation a live pane runs is refused. |

The cases of the other files of G7 under 1 s were not read by their body in this phase, and their rows stand as G9 gives them.

### Mutation

No unit under `apps/desktop/src` changed, so no unit gained behaviour that a mutant could test. The phase changes the helpers of the suite and the waits of cases. `agentic mutate` was not run. R8's table is the check of this phase: each case that the change reaches ran, and passed, in its file's run alone.

### The checks the phase ran

- `pnpm run typecheck` in `apps/desktop`: exit 0, at the tree `fba033d4` commits.
- `node scripts/file-sizes.mjs` at the top: exit 0.
- `node apps/desktop/scripts/tests-reading.mjs` over the seven changed paths named 48 test files. Each ran alone through the launcher at `fba033d4`, with the result below.

Each of the 48 files passed, exit 0, at loads from 4.2 to 61.3: `chain-workflow.test.ts`, `citations.test.ts`, `daemon-adoptions.test.ts`, `daemon-archive.test.ts`, `daemon-conversations.test.ts`, `daemon-creation-issues.test.ts`, `daemon-creation-ports.test.ts`, `daemon-creation.test.ts`, `daemon-diffs.test.ts`, `daemon-hand-git.test.ts`, `daemon-inbox.test.ts`, `daemon-line-comments.test.ts`, `daemon-machine-awake.test.ts`, `daemon-machine-queue.test.ts`, `daemon-machine.test.ts`, `daemon-model-outcomes.test.ts`, `daemon-panes-agent-state.test.ts`, `daemon-panes-claude.test.ts`, `daemon-panes-sessions.test.ts`, `daemon-panes-setup.test.ts`, `daemon-pull-request.test.ts`, `daemon-reads-branches.test.ts`, `daemon-reads-build-commits.test.ts`, `daemon-reads-record-file.test.ts`, `daemon-reads-records.test.ts`, `daemon-record-reads.test.ts`, `daemon-repositories-records-place.test.ts`, `daemon-repositories.test.ts`, `daemon-resume.test.ts`, `daemon-role-sessions-end.test.ts`, `daemon-role-sessions-grants.test.ts`, `daemon-role-sessions-ledger.test.ts`, `daemon-role-sessions.test.ts`, `daemon-route-commit.test.ts`, `daemon-route-work-item.test.ts`, `daemon-shared-github.test.ts`, `daemon-word-questions.test.ts`, `daemon-word.test.ts`, `daemon-work-items-archive.test.ts`, `daemon-work-items-pane-stage.test.ts`, `daemon-work-items.test.ts`, `daemon.test.ts`, `file-sizes.test.ts`, `role-grants.test.ts`, `turn-bounds-path.test.ts`, `waits.test.ts`, `worktree-archive.test.ts` and `worktree-snapshot.test.ts`.

### The time table (H2)

Before: each file ran alone at `cde19194`, in a `git clone --no-local` of this branch under the scratch folder. After: each file ran alone in this worktree, at `fba033d4`. The two runs of a file ran back to back, Before first, so each pair stood at a matching load. Each run was `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`, one at a time, and its time is the reporter's line `1 file, X s in all`. `daemon-creation.test.ts` did not change; it is here because it calls `parkedByHand` (G14).

The 1-minute load of `sysctl -n vm.loadavg` before each run, Before then After: `daemon-word-questions.test.ts` 4.22, 3.28; `daemon-record-reads.test.ts` 3.24, 3.02; `daemon-word.test.ts` 2.86, 4.76; `daemon-route-commit.test.ts` 5.32, 4.67; `daemon-route-work-item.test.ts` 6.41, 7.11; `daemon-hand-git.test.ts` 6.78, 6.23; `daemon-creation.test.ts` 5.36, 4.77.

| File | Before, s | After, s | Ratio | Expected ratio |
|---|---|---|---|---|
| `daemon-word-questions.test.ts` | 24.1 | 5.6 | 0.23 | 0.36 |
| `daemon-record-reads.test.ts` | 15.2 | 6.3 | 0.41 | 0.29 |
| `daemon-word.test.ts` | 31.3 | 19.4 | 0.62 | 0.37 |
| `daemon-route-commit.test.ts` | 15.1 | 14.2 | 0.94 | 0.70 |
| `daemon-route-work-item.test.ts` | 10.4 | 5.5 | 0.53 | 1.00 |
| `daemon-hand-git.test.ts` | 18.2 | 13.9 | 0.76 | 1.00 |
| `daemon-creation.test.ts` | 8.7 | 8.7 | 1.00 | 0.71 |
| Sum | 123.0 | 73.6 | 0.60 | - |

No file's After is above its Before (R8). Four files read above G7's ratio, and these kept them there:

- **`daemon-word.test.ts` and `daemon-route-commit.test.ts`.** G7's ratio is the whole work item's, from its time before phase 1. Phase 1 took cases out of both, and its record gives their Before at `795601f9` as 59.2 s and 31.9 s. Over both phases they read 19.4 / 59.2 = 0.33 and 14.2 / 31.9 = 0.45, each under G7's 0.37 and 0.70. The two pairs of runs stood at different loads, so these two ratios are read across runs and not back to back.
- **`daemon-creation.test.ts`.** G7 counted 3.0 s for its one call of `parkedByHand`, an estimate it marks as not measured. The case starts its daemon with `commitPollMs: 20` (`daemon-creation.test.ts:61`), so it never waited out the 3 s read, and the helper's change saves it nothing.
- **`daemon-record-reads.test.ts`.** Its 14 worlds are built in the file's `beforeAll`, and the run's `tests` time exceeds the sum of its cases by 1.7 s in the 48-file run, against none before. In these files most lists of titles serve one case, so a world's build is not shared between cases. The saving per case is the creation's pane and the daemon's creation of the work item, and the world's build is paid once for each list. The same gap reads 0.7 s in `daemon-word-questions.test.ts`, 1.8 s in `daemon-word.test.ts`, 1.3 s in `daemon-route-commit.test.ts`, 0.55 s in `daemon-route-work-item.test.ts`, and 2.1 s in `daemon-hand-git.test.ts` against 1.4 s before.

`frame/questions.md` Q2 asked the time of each file after phase 2 for the files G7 gives no figure under *Out by a wait*. The table answers it for `daemon-route-commit.test.ts`, `daemon-route-work-item.test.ts` and `daemon-hand-git.test.ts`. The other files of G7 did not change in this phase, so their time after it is their time before, and the 48-file run above gives each at `fba033d4`.

The question `gaps.md` left from phase 1, whether `gate.test.ts`, `accounts.test.ts` and `claude-accounts.test.ts` are as fast as before at a matching load, was run back to back. Before ran at `795601f9` in the scratch clone, After in this worktree at `fba033d4`, where phase 2 changed none of them. `gate.test.ts` took 12.3 s at load 4.26, against 3.4 s at 3.97, 0.1 s for `gate-environment.test.ts` at 4.45 and 9.0 s for `daemon-gate.test.ts` at 4.45, 12.5 s in all. `accounts.test.ts` took 0.6 s at 10.32 and 0.6 s at 10.32. `claude-accounts.test.ts` took 0.6 s at 10.32 and 0.7 s at 9.74.
