# Phase 1: 1796642116-the-daemon-pty-cases-move-to-the-lightest-layer-that-shows-them

## What this phase found

The phase built Scope items 1, 2, 3, 7, 9 and 10 over the files of G7, less the three files Scope's *Out* gives to #1020. Its commit is `7b237d2b`, on the base `795601f9`. No path under `apps/desktop/src` changed: `git diff --stat 795601f9...HEAD -- apps/desktop/src` printed nothing (R9).

### How the cases were sorted

The rows below are G9's, judged against `frame/design.md` *Scope* item 1 and H1. The phase read by its body each case it moved, removed, cut to one row, or kept against G9's sort. Each other row stands as G9 gave it, and this phase did not read that case's body again. Phase 2 reads the body of each kept case for its waits (Scope item 4), and its record stands over these rows where the two differ. A row the phase amended over G9 says `Amended over G9` in its `Grounds`. A row whose case now stands in another file names that file in its `Grounds`.

The 35 files of G7 that this phase did not change have no row G9 sorts `function now`. Their sort is G9's, unchanged, at `frame/design.md` G9. Each of their cases starts a `Daemon`, so each of those files keeps `// layer: pty` (Scope item 7).

### Departures from the frame, each with its grounds

- **Two light files keep the old names, and the cases that start a daemon took the new ones.** G9 named `gate.test.ts` and `turn-bounds.test.ts` as the files the light cases leave. In the build, the light cases stayed in those two files under `// layer: process` and `// layer: logic`. The cases that start a daemon or a pane moved to `daemon-gate.test.ts` and `turn-bounds-path.test.ts`. `frame/plan.md` *Alternatives considered* leaves the names to the build.
- **`pr-check.test.ts`, `pr-check-body.test.ts` and `heavy-run.test.ts` keep their names for the cases that start a daemon.** The `process` cases moved to `pr-check-records.test.ts`, `pr-check-body-section.test.ts` and `heavy-run-command.test.ts`. `heavy-run.test.ts` keeps its name because `tests-reading.test.ts` names it as a reader of `heavy-runs.ts`. `scripts/suite-reads.mjs` now names `pr-check-records.test.ts` as the reader of `the-rule-changes.md`. Its `pr-check` list gained the two new `pr-check` files.
- **The question's cut in `daemon-panes-agent-state.test.ts` stays (amended over G9).** G9 sorted both 2000-character cases `function now`. The state text's case moved into `daemon-text.test.ts` as calls of `cutText`. The question's case stays, sorted `after a split` with `daemon-panes.ts#PanesSubject`. The subject maps the cut over the question's fields itself at `daemon-panes.ts:381`, so no call of `cutText` shows that the subject cuts them. The kept case also asserts the state text at 2000 characters, so it still holds line 379's `cutText(said.text)`. The mutation run below shows both lines red.
- **The build-stage case of `daemon-role-sessions-grants.test.ts` stays (amended over G9).** Scope item 3 keeps one arm end to end. Without that case, no kept case shows a session's request answered by its grant and the answer read back (`daemon-role-sessions.ts:404-409`). The eight other rows G9 sorted `function now` stand in `role-grants.test.ts` as calls of `verdictOn`. The file keeps three more cases: the framer it does not start, a withdrawn request, and an adapter's features.
- **The two `took` cases of `daemon-reads-records.test.ts` stay (amended over G9).** G9 gave them to `chain/standing.ts#whyTookUnmerged` as process calls. The daemon's read does not call that function. It calls `commit-reads.ts#takenWork` through `daemon-reads.ts#ReadsSubject.tookOf`, so a call of `whyTookUnmerged` would test another unit. `commit-reads.test.ts` already holds `takenWork`'s values for a merge that took a commit and a merge of the base alone. The first case is the arm end to end of `took` in the lists. The second case's decision, which leaves out a base branch that names no commit, stands in the private method `tookOf`, so it is `after a split`.
- **A removal took a case added first (Scope item 2).** `inspection-state.test.ts` held the head given as reviewed. It did not hold that a commit after the round owes another round, which leaves `reviewed` null and keeps the route. The phase added that case as calls of `routeAt`, then removed `daemon-reads-records.test.ts`'s case.
- **The 20 newest commits moved as calls.** `branch-since-base.test.ts` held no case of the bound of 20, so `daemon-reads-branches.test.ts`'s case moved there as calls of `newCommits` and `branchCommits`.
- **The keep-awake file case moved into a new `keep-awake-store.test.ts`, not into `keep-awake.test.ts`.** `keep-awake.test.ts` is `// layer: app`. Work item (5)'s plan adds `keep-awake-wants.test.ts` and `keep-awake-hold.test.ts` beside it, so a new name avoids both.

### Removals, each with the case that holds its fact (R7)

- The three try cases of `daemon-route-commit.test.ts` and the four of `daemon-word.test.ts` that `## Removes` names. `word-tries.test.ts` holds when a failed try is due: held while a session works, due once the turn before found it held, due where the file's text or the branch's head changed, and the wait doubled. Its cases stand from line 19 to line 111. The failed arm end to end stays in `daemon-word.test.ts`'s case that answers `done` where the commit fails. That case also holds that the log says the failure once (its `said` has length 1). This is the one assertion of the removed doubling case that `word-tries.test.ts` does not hold.
- The table rows but one of `daemon-word.test.ts`'s case that refuses a word in a worktree that takes no commit. `worktree-stands.test.ts` holds each of the seven states with its reason, through `whyNoCommit` and `standsAt`. The row that stays is the detached HEAD.
- The table rows but one of `daemon-machine.test.ts`'s case that refuses a cap. `machine.test.ts` holds each refusal's sentence through `shared/machine.ts#capRefusal`. The row that stays is a cap on panes over 16 beside a value it would take.
- `daemon-reads-records.test.ts`'s case that sends the head as reviewed, as the departure above states.

### The census of the moved cases

Each moved case is the same text at its new path, or a call of the unit the daemon form reached. Counts are from each file's run alone, before at `795601f9` and after at `7b237d2b`:

- `daemon.test.ts` 54 = 18 + `stop-record.test.ts` 5 + `buffer.test.ts` 26 + `discovery.test.ts` 5.
- `pty.test.ts` 15 = 8 + `terminal-env.test.ts` 7.
- `turn-bounds.test.ts` 18 = 9 + `turn-bounds-path.test.ts` 9.
- `gate.test.ts` 21 = 12 + `gate-environment.test.ts` 4 + `daemon-gate.test.ts` 5.
- `pr-check.test.ts` 33 = 2 + `pr-check-records.test.ts` 31.
- `pr-check-body.test.ts` 5 = 1 + `pr-check-body-section.test.ts` 4.
- `heavy-run.test.ts` 11 = 5 + `heavy-run-command.test.ts` 6.
- `daemon-panes-agent-state.test.ts` 29 = 28 + `daemon-text.test.ts` 1.
- `daemon-panes-sessions.test.ts` 13 = 12. `agent-events.test.ts` went from 12 to 13.
- `daemon-role-sessions-grants.test.ts` 12 = 4 + `role-grants.test.ts` 8.
- `daemon-machine-awake.test.ts` 23 = 20 + `keep-awake-store.test.ts` 3.
- `daemon-reads-branches.test.ts` 20 = 19. `branch-since-base.test.ts` went from 24 to 25.
- `pull-request-send.test.ts` 2 = 1 + `hotfix-body.test.ts` 1.
- `daemon-reads-records.test.ts` went from 14 to 13 by the removal. `inspection-state.test.ts` went from 23 to 24 by the added case.
- `daemon-route-commit.test.ts` went from 17 to 14 by the three removals.
- `daemon-word.test.ts` went from 35 to 25: four removals, and six rows cut from the table.
- `daemon-machine.test.ts` went from 19 to 14: five rows cut from the table.

The layer line alone changed in `accounts.test.ts` (`logic`), and in `claude-accounts.test.ts`, `pr-check-gate.test.ts`, `pr-check-post.test.ts` and `pr-check-small-change.test.ts` (`process`). Each passed under that layer in its run alone (R1).

### The mutation runs of the units the moved cases call (R7)

Each run was made after the commit, with `agentic mutate` from `apps/desktop`. Each `--tests` was `node scripts/test-in-electron.mjs test/<file>`, with `-t` naming the case where the file holds others. After each run, `git status --short` printed nothing.

- `src/daemon/role-grants.ts`, with `test/role-grants.test.ts`: 4 mutants, 3 red, 1 survived. The red ones flip a command's answer, drop `.gitattributes` from the refused names, and drop the refusal of a path that opens with `~`. The survivor drops `if (path.includes("\0")) return false;`. A path with a null character still reads as outside, because the system's own read refuses it and `realLocation` answers null for any error but `ENOENT`. The daemon form of the case asserted the same answer through the same function, so the move lost nothing. The line is a guard that another line duplicates.
- `src/daemon/daemon-text.ts`, with `test/daemon-text.test.ts`: 3 mutants, 2 red, 1 survived. The red ones drop the surrogate rule and move the bound to 2001. The survivor drops the early return for a text of 2000 characters or fewer. `slice` returns such a text whole, so the mutant changes nothing a caller sees.
- `src/daemon/daemon-panes.ts`, with the question's case of `test/daemon-panes-agent-state.test.ts`: 2 mutants, both red. They drop the cut at line 379 (the state text) and at line 381 (a question's text).
- `src/daemon/keep-awake.ts`, with `test/keep-awake-store.test.ts`: the mutant takes any `choice` without `isKeepAwakeChoice`. It was red, failing two of three rows. The row of text that is no JSON stays green under it, since `JSON.parse` throws before the line.
- `src/daemon/branch-since-base.ts`, with the 20-newest case of `test/branch-since-base.test.ts`: `COMMITS_LISTED` set to 25 was red.
- `src/daemon/inspection-state.ts`, with the added case of `test/inspection-state.test.ts`: `reviewed: head` in place of the step's reading was red.

The other moved cases are moves of the same text to a new path. They owe the census above and no mutation run (`skills/verify/SKILL.md` *The narrow command still has to be able to fail*).

### #1008's clears in the files this phase rewrote (Scope item 9)

- `daemon-gate.test.ts:85`, which stood in `gate.test.ts` before: safe. After the clear, the case waits for the `done` of its own `startChain` and for a chain message that a predicate selects. It reads the type of no message. Its client's hello and its first chain's rest were both awaited before the clear.
- `daemon-reads-branches.test.ts:328`: safe. The case reads every `inbox` after the clear and expects one, which is its subject: no inbox while the counts stay as they were. The hello's read began while the daemon held no work item and no repository, so it reads no count and has nothing to change. A read that changes nothing sends nothing, as the case's own claim holds for each read of the 20 ms interval.

No other clear of G10 stands in a file this phase rewrote.

### The checks the phase ran

- Each file the phase changed or added, 40 files, ran alone through the launcher. All 40 exited 0 (H2).
- `pnpm run typecheck` in `apps/desktop` exited 0 at `7b237d2b`.
- `node apps/desktop/scripts/tests-reading.mjs` over the changed paths lists 346 files, because `scripts/suite-reads.mjs` reaches every test file through `own-repository.ts`. Over the changed test files alone, it lists the 40 files and `citations.test.ts` and `file-sizes.test.ts`. The files that read the maps of `scripts/suite-reads.mjs` ran alone, each exit 0: `tests-reading.test.ts`, `reach-guard.test.ts`, `repository-gate.test.ts`, `gate-course.test.ts`, `records-place-config.test.ts`, `citations.test.ts` and `file-sizes.test.ts`. The rest of the 346 is the broad gate's, and the orchestrator's.
- `node scripts/file-sizes.mjs` exited 0. `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` named no file past its guide.

### The sorting record (H1)

`apps/desktop/test/accounts.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| takes the session's own first, then its work | function now | logic | `apps/desktop/src/shared/protocol-accounts.ts#accountFor` | A call already; it stands in `apps/desktop/test/accounts.test.ts`, whose layer becomes `logic`. |
| takes System default where it is set nearer, | function now | logic | `apps/desktop/src/shared/protocol-accounts.ts#accountFor` | A call already; it stands in `apps/desktop/test/accounts.test.ts`, whose layer becomes `logic`. |
| reads a work item and a repository of | function now | logic | `apps/desktop/src/shared/protocol-accounts.ts#accountFor` | A call already; it stands in `apps/desktop/test/accounts.test.ts`, whose layer becomes `logic`. |
| adds an account the person hands over by | function now | logic | `apps/desktop/src/daemon/accounts.ts#AccountStore` | A call already; it stands in `apps/desktop/test/accounts.test.ts`, whose layer becomes `logic`. |
| makes nothing in a folder handed over and | function now | logic | `apps/desktop/src/daemon/accounts.ts#AccountStore` | A call already; it stands in `apps/desktop/test/accounts.test.ts`, whose layer becomes `logic`. |
| refuses with a sentence a path that is | function now | logic | `apps/desktop/src/daemon/accounts.ts#AccountStore` | A call already; it stands in `apps/desktop/test/accounts.test.ts`, whose layer becomes `logic`. |
| names System default the default until another is | function now | logic | `apps/desktop/src/daemon/accounts.ts#AccountStore` | A call already; it stands in `apps/desktop/test/accounts.test.ts`, whose layer becomes `logic`. |
| renames an account, keeps the name without the | function now | logic | `apps/desktop/src/daemon/accounts.ts#AccountStore` | A call already; it stands in `apps/desktop/test/accounts.test.ts`, whose layer becomes `logic`. |
| keeps the accounts and the default in accounts.json | function now | logic | `apps/desktop/src/daemon/accounts.ts#AccountStore` | A call already; it stands in `apps/desktop/test/accounts.test.ts`, whose layer becomes `logic`. |
| gives no id twice, and reads a file | function now | logic | `apps/desktop/src/daemon/accounts.ts#AccountStore` | A call already; it stands in `apps/desktop/test/accounts.test.ts`, whose layer becomes `logic`. |
| reads a default that names no account it | function now | logic | `apps/desktop/src/daemon/accounts.ts#AccountStore` | A call already; it stands in `apps/desktop/test/accounts.test.ts`, whose layer becomes `logic`. |
| reads an account as made only where its | function now | logic | `apps/desktop/src/daemon/accounts.ts#AccountStore` | A call already; it stands in `apps/desktop/test/accounts.test.ts`, whose layer becomes `logic`. |
| keeps the accounts in memory alone where it | function now | logic | `apps/desktop/src/daemon/accounts.ts#AccountStore` | A call already; it stands in `apps/desktop/test/accounts.test.ts`, whose layer becomes `logic`. |
| makes the folder of an account whose first | function now | logic | `apps/desktop/src/daemon/accounts.ts#AccountStore` | A call already; it stands in `apps/desktop/test/accounts.test.ts`, whose layer becomes `logic`. |
| turns a folder whose first sign-in has not | function now | logic | `apps/desktop/src/daemon/accounts.ts#AccountStore` | A call already; it stands in `apps/desktop/test/accounts.test.ts`, whose layer becomes `logic`. |
| reads under adding only an id that is | function now | logic | `apps/desktop/src/daemon/accounts.ts#AccountStore` | A call already; it stands in `apps/desktop/test/accounts.test.ts`, whose layer becomes `logic`. |
| gives an added account whose name another account | function now | logic | `apps/desktop/src/daemon/accounts.ts#AccountStore` | A call already; it stands in `apps/desktop/test/accounts.test.ts`, whose layer becomes `logic`. |
| keeps the agent's last word on an account's | function now | logic | `apps/desktop/src/daemon/accounts.ts#AccountStore` | A call already; it stands in `apps/desktop/test/accounts.test.ts`, whose layer becomes `logic`. |
| keeps the last limit value of each window | function now | logic | `apps/desktop/src/daemon/accounts.ts#AccountStore` | A call already; it stands in `apps/desktop/test/accounts.test.ts`, whose layer becomes `logic`. |
| gives a refresh the folder accounts/refresh of the | function now | logic | `apps/desktop/src/daemon/accounts.ts#AccountStore` | A call already; it stands in `apps/desktop/test/accounts.test.ts`, whose layer becomes `logic`. |
| removes an account with the folder it made, | function now | logic | `apps/desktop/src/daemon/accounts.ts#AccountStore` | A call already; it stands in `apps/desktop/test/accounts.test.ts`, whose layer becomes `logic`. |

`apps/desktop/test/claude-accounts.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| links into an account's folder each listed name | function now | process | `apps/desktop/src/daemon/adapters/claude-accounts.ts#claudeLogins` | A call already; it stands in `apps/desktop/test/claude-accounts.test.ts`, whose layer becomes `process`. |
| carries the person's first-start mark into an account's | function now | process | `apps/desktop/src/daemon/adapters/claude-accounts.ts#claudeLogins` | A call already; it stands in `apps/desktop/test/claude-accounts.test.ts`, whose layer becomes `process`. |
| answers where a config folder keeps its conversations | function now | process | `apps/desktop/src/daemon/adapters/claude-accounts.ts#claudeLogins` | A call already; it stands in `apps/desktop/test/claude-accounts.test.ts`, whose layer becomes `process`. |
| reads the CLI's word on a login from | function now | process | `apps/desktop/src/daemon/adapters/claude-accounts.ts#claudeLogins` | A call already; it stands in `apps/desktop/test/claude-accounts.test.ts`, whose layer becomes `process`. |
| signs a folder in by a pane's command, | function now | process | `apps/desktop/src/daemon/adapters/claude-accounts.ts#claudeLogins` | A call already; it stands in `apps/desktop/test/claude-accounts.test.ts`, whose layer becomes `process`. |

`apps/desktop/test/daemon-machine-awake.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| says in `ready` that the choice is `working` | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| holds once when a pane's agent begins to | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| (each) keeps the hold while one of two panes | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| (each) holds while a headless session works, with no | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| holds under `always` with no session, tells every | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| releases the hold of a working pane when | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| tells every client of a choice that leaves | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| holds from its start, and says so in | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| (each) reads a file that holds %s as the | function now | logic | `apps/desktop/src/daemon/keep-awake.ts#KeepAwakeStore` | A call holds it; it moves to a file of `logic` along the unit's module. Stands in `keep-awake-store.test.ts`, `machine.test.ts`. |
| tells no client and writes no file for | after a split | daemon | `apps/desktop/src/daemon/daemon-machine.ts#MachineSubject.takeKeepAwake` | The decision stands in the subject between its reads and its effects. |
| tells every client when the hold ends by | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| holds nothing, and tells no client of a | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| takes no loss of a hold it released | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| holds the display too and wakes it once | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| holds nothing once it closed, though its choice | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| sends no `keepAwake` in `ready`, and takes no | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| stays up and keeps the choice where its | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |

`apps/desktop/test/daemon-machine.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| sends in `ready` what it read of the | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| takes a cap a person sets, tells every | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| follows the proposal again where a person sets | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| (each) refuses %s with a sentence, and changes, writes | function now | daemon | `apps/desktop/src/shared/machine.ts#capRefusal` | `apps/desktop/test/machine.test.ts` holds each refusal's sentence; one row stays as the refused arm end to end. |
| answers `done`, and tells and writes nothing, where | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| keeps a cap in memory and stays up | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| counts a headless session while it works, and | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| reads the machine again at a `readMachine`, and | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| gives as many heavy commands a turn at | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| keeps 256 characters of each pane's output for | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| moves the limit of every live pane's buffer | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| answers a `readHeavyRuns` with one row for each | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| tells every client the count of the agents | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| sends no `machine` in `ready` nor a disk | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |

`apps/desktop/test/daemon-panes-agent-state.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| offers in `ready` the kinds of pane it | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| tells a session's state as its agent's events | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| sends an inbox when the state changes, and | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| keeps a pane of a kind that reports | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| lists a session that waits as waiting to | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| carries with a session's state the time it | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| lists a Claude Code session whose turn ended | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| leaves a working Claude Code session working at | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| reads no session log of a pane whose | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| keeps 2000 characters of a state's text, and | function now | logic | `apps/desktop/src/daemon/daemon-text.ts#cutText` | A call holds it; it moves to a file of `logic` along the unit's module. Stands in `daemon-text.test.ts`. |
| keeps what the event that began a state | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| lists a session whose agent asks a question | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| keeps 2000 characters of a question's text, of | after a split | daemon | `apps/desktop/src/daemon/daemon-panes.ts#PanesSubject` | Amended over G9: the cut of a question's fields is mapped inside the subject (`daemon-panes.ts:381`), so no call of `cutText` holds that the subject cuts them; the case also holds the state text's cut at line 379. It stays in `daemon-panes-agent-state.test.ts`. |
| lists a pane that sent no event in | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| (each) never calls a pane waiting by silence once | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| takes the waiting of a silent pane away | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| keeps the time of the silence, and neither | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| keeps a silent pane of a kind that | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| never calls a pane waiting whose process exited | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| sends nothing for the silence of a pane | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| calls no pane waiting after the daemon closed, | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| lists a Claude Code session whose tool call | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| lists a Claude Code session whose reply the | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| keeps an interrupted session waiting, from the interruption's | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| leaves a session working where its session log | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| watches a session log again at the next | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| reads no session log of a pane that | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| reads no session log after the daemon closed, | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |

`apps/desktop/test/daemon-reads-branches.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| shows a commit made in a work item's | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| asks git for a branch's log and diff | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| reads the branches of a repository's two work | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| tells every client how far a work item's branch is ahead of its | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| tells every client how far a work item's branch is ahead of a | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| gives a work item cut from no branch, | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| lists the 20 newest of a work item's | function now | process | `apps/desktop/src/daemon/branch-since-base.ts#branchCommits` | Stands in `branch-since-base.test.ts` as calls of `newCommits` and `branchCommits`, since no case there held the bound of 20. The daemon's passing of the list stays held by the file's other cases. |
| gives a work item whose branch is gone | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| tells every client of a branch that is | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| reads a work item with no branch yet | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| makes the branch owlery/<slug of the title> at | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| names the branch it makes after the worktree's | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| numbers the branch it makes -2 where a | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| takes up the branch its worktree's HEAD names, | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| takes up the branch its worktree's HEAD names at | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| reads the base's hotfix prefix at the creation | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| makes no branch at the base commit of | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| makes no branch while a rebase is under | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| sends no inbox while the counts stay as | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| gives a work item from before the base | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |

`apps/desktop/test/daemon-panes-sessions.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| starts a session and streams its output | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| keeps a session alive when its client leaves, | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| sends a reconnecting client each line once: what | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| sends a session's output only to the clients | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| sends a client that detached no further output | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| forgets a session's kept output at a forget, | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| keeps the modes a session's program set at | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| ends a session's output with the exit line, | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| takes a size sent for a session whose | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| tells every client when a session ends, and | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| gives each session's process the pane's id and | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| carries a hook as a neutral event, with | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| maps each Claude Code hook Owlery listens to, | function now | logic | `apps/desktop/src/daemon/agent-events.ts#agentEventFor` | A call holds it; it moves to `apps/desktop/test/agent-events.test.ts`, or goes where that file holds each value it asserts. Stands in `agent-events.test.ts`. |

`apps/desktop/test/daemon-reads-records.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| sends the head as reviewed, with the route | function now | removed | `apps/desktop/src/daemon/inspection-state.ts#routeAt` | `inspection-state.test.ts` held the head given as reviewed, and not that a commit after the round owes another and leaves `reviewed` null with the route kept; the phase added that case there first (Scope item 2). |
| sends the route left to the orchestrator with | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| lapses a cleared work item within the read | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| lapses a cleared work item when the branch | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| sends the commits the records at the head | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| sends a lapsed inspection's sentence cut at 2000 | after a split | daemon | `apps/desktop/src/daemon/daemon-reads.ts#ReadsSubject` | The decision stands in the subject between its reads and its effects. |
| sends a work item with no `inspection` until | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| sends no inspection for a work item whose | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| sends `took` at the head that merged another | running system | daemon | - | Amended over G9: the daemon's read calls `commit-reads.ts#takenWork` through `daemon-reads.ts#ReadsSubject.tookOf`, not `chain/standing.ts#whyTookUnmerged`, so a call of the latter would test another unit. `commit-reads.test.ts` holds `takenWork`'s values (scenarios 1 and 2); the case is the arm end to end of `took` in the lists, and stays. |
| still names the merge where the stored base | after a split | daemon | `apps/desktop/src/daemon/daemon-reads.ts#ReadsSubject.tookOf` | Amended over G9: the decision that leaves out a base branch that names no commit stands in `tookOf`, a private method of the subject, so no call reaches it. It stays. |
| answers a `readBackRecords` with what the records of | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| answers a `readBackRecords` of a work item with | after a split | daemon | `apps/desktop/src/daemon/daemon-reads.ts#ReadsSubject.readBackRecords` | The decision stands in the subject between its reads and its effects. |
| names the commit that lapsed an inspection, read | after a split | daemon | `apps/desktop/src/daemon/daemon-reads.ts#ReadsSubject.readBackRecords` | The decision stands in the subject between its reads and its effects. |
| sends each earlier inspection the head's records hold, | after a split | daemon | `apps/desktop/src/daemon/daemon-reads.ts#ReadsSubject.readBackRecords` | The decision stands in the subject between its reads and its effects. |

`apps/desktop/test/daemon-role-sessions-grants.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| answers a crafter's request by its grant: a | function now | logic | `apps/desktop/src/daemon/role-grants.ts#verdictOn` | A call holds it; it moves to a file of `logic` along the unit's module. Stands in `role-grants.test.ts`. |
| refuses a crafter's write inside the worktree whose | function now | logic | `apps/desktop/src/daemon/role-grants.ts#verdictOn` | A call holds it; it moves to a file of `logic` along the unit's module. Stands in `role-grants.test.ts`. |
| answers a crafter's request at a build by | running system | daemon | `apps/desktop/src/daemon/daemon-role-sessions.ts#RoleSessionsSubject` | Amended over G9: the one arm end to end of Scope item 3, the only kept case in which a session's request is answered by the grant and the answer read back, which is the wiring at `daemon-role-sessions.ts:404-409`. The other rows' values stand in `role-grants.test.ts`. |
| (each) allows a %s's command, which the sandbox bounds | function now | logic | `apps/desktop/src/daemon/role-grants.ts#verdictOn` | A call holds it; it moves to a file of `logic` along the unit's module. Stands in `role-grants.test.ts`. |
| allows a write inside the folder, which need | function now | logic | `apps/desktop/src/daemon/role-grants.ts#verdictOn` | A call holds it; it moves to a file of `logic` along the unit's module. Stands in `role-grants.test.ts`. |
| refuses a write inside the folder whose path | function now | logic | `apps/desktop/src/daemon/role-grants.ts#verdictOn` | A call holds it; it moves to a file of `logic` along the unit's module. Stands in `role-grants.test.ts`. |
| refuses every write where the folder is a | function now | logic | `apps/desktop/src/daemon/role-grants.ts#verdictOn` | A call holds it; it moves to a file of `logic` along the unit's module. Stands in `role-grants.test.ts`. |
| starts no framer where the worktree holds no | after a split | daemon | `apps/desktop/src/daemon/daemon-role-sessions.ts#RoleSessionsSubject.startRoleSession` | The decision stands in the subject between its reads and its effects. |
| refuses every request of the orchestrator, a write | function now | logic | `apps/desktop/src/daemon/role-grants.ts#verdictOn` | A call holds it; it moves to a file of `logic` along the unit's module. Stands in `role-grants.test.ts`. |
| takes back nothing at a request its session | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| starts a session only through an adapter that | after a split | daemon | `apps/desktop/src/daemon/daemon-role-sessions.ts#RoleSessionsSubject.startRoleSession` | The decision stands in the subject between its reads and its effects. |

`apps/desktop/test/daemon-route-commit.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| commits the change at the message where nothing | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| declares the directory with the new route where | after a split | daemon | `apps/desktop/src/daemon/daemon-route.ts#RouteSubject.changeRouteAtRequest` | The decision stands in the subject between its reads and its effects. |
| commits nothing while a pane's session of the | after a split | pty | `apps/desktop/src/daemon/daemon-route.ts#RouteSubject.changeRouteAtRequest` | The decision stands in the subject between its reads and its effects; the case reads a pane. |
| commits nothing while a pane's stage stands though | after a split | pty | `apps/desktop/src/daemon/daemon-route.ts#RouteSubject.changeRouteAtRequest` | The decision stands in the subject between its reads and its effects; the case reads a pane. |
| commits the change over a `routing.md` that a | after a split | pty | `apps/desktop/src/daemon/daemon-route.ts#RouteSubject.changeRouteAtRequest` | The decision stands in the subject between its reads and its effects; the case reads a pane. |
| commits the change over the routing a batch's | after a split | pty | `apps/desktop/src/daemon/daemon-route.ts#RouteSubject.changeRouteAtRequest` | The decision stands in the subject between its reads and its effects; the case reads a pane. |
| writes `routing.md` back as it stood where the | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| writes nothing at the commit's turn where a person | after a split | pty | `apps/desktop/src/daemon/daemon-route.ts#RouteSubject.changeRouteAtRequest` | The decision stands in the subject between its reads and its effects; the case reads a pane. |
| writes nothing at the commit's turn where a second | after a split | pty | `apps/desktop/src/daemon/daemon-route.ts#RouteSubject.changeRouteAtRequest` | The decision stands in the subject between its reads and its effects; the case reads a pane. |
| writes the change over the routing a pane | after a split | pty | `apps/desktop/src/daemon/daemon-route.ts#RouteSubject.changeRouteAtRequest` | The decision stands in the subject between its reads and its effects; the case reads a pane. |
| commits the second of two changes alone where | after a split | pty | `apps/desktop/src/daemon/daemon-route.ts#RouteSubject.changeRouteAtRequest` | The decision stands in the subject between its reads and its effects; the case reads a pane. |
| commits nothing for an archived work item, whose | after a split | pty | `apps/desktop/src/daemon/daemon-route.ts#RouteSubject.changeRouteAtRequest` | The decision stands in the subject between its reads and its effects; the case reads a pane. |
| takes back the routing and the directory a | after a split | daemon | `apps/desktop/src/daemon/daemon-route.ts#RouteSubject.changeRouteAtRequest` | The decision stands in the subject between its reads and its effects. |
| tries a change whose commit keeps failing again | function now | removed | `apps/desktop/src/daemon/word-tries.ts#tryDue` | `apps/desktop/test/word-tries.test.ts` holds when a failed try is due again, held and doubled, for both kinds; the failed arm end to end stays in the file's case of a commit that fails and is tried again. |
| tries a change whose commit failed again at the first | function now | removed | `apps/desktop/src/daemon/word-tries.ts#tryDue` | `apps/desktop/test/word-tries.test.ts` holds when a failed try is due again, held and doubled, for both kinds; the failed arm end to end stays in the file's case of a commit that fails and is tried again. |
| tries a change whose commit failed again at the next | function now | removed | `apps/desktop/src/daemon/word-tries.ts#tryDue` | `apps/desktop/test/word-tries.test.ts` holds when a failed try is due again, held and doubled, for both kinds; the failed arm end to end stays in the file's case of a commit that fails and is tried again. |
| says a change waits for nothing while its | after a split | daemon | `apps/desktop/src/daemon/daemon-route.ts#RouteSubject.changeRouteAtRequest` | The decision stands in the subject between its reads and its effects. |

`apps/desktop/test/daemon-word.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| commits a reversal where no session of the | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| commits a step the person marked taken as | after a split | daemon | `apps/desktop/src/daemon/daemon-word.ts#WordSubject.markStepTaken` | The decision stands in the subject between its reads and its effects. |
| rewrites the `Branch` row of the work item's | after a split | daemon | `apps/desktop/src/daemon/daemon-work-items.ts#WorkItemsSubject.renameWorkItem` | The decision stands in the subject between its reads and its effects. |
| waits at its close for a rename of | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| refuses a rename of the branch while the | after a split | daemon | `apps/desktop/src/daemon/daemon-work-items.ts#WorkItemsSubject.renameWorkItem` | The decision stands in the subject between its reads and its effects. |
| (each) refuses a reversal and an answer where the | function now | daemon | `apps/desktop/src/daemon/worktree-stands.ts#whyNoCommit` | `apps/desktop/test/worktree-stands.test.ts` holds each state of a worktree that takes no commit, with its reason; one row stays as the refused arm end to end. |
| refuses a reversal and an answer for a | after a split | daemon | `apps/desktop/src/daemon/daemon-word.ts#WordSubject.reverseDecision` | The decision stands in the subject between its reads and its effects. |
| commits nothing where the worktree leaves its branch | after a split | daemon | `apps/desktop/src/daemon/daemon-word.ts#WordSubject.reverseDecision` | The decision stands in the subject between its reads and its effects. |
| takes the words of one worktree in the | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| waits at its close for a word whose | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| leaves the record written and not committed while a | after a split | pty | `apps/desktop/src/daemon/daemon-word.ts#WordSubject` | The decision stands in the subject between its reads and its effects; the case reads a pane. |
| leaves the record written and not committed while the | after a split | daemon | `apps/desktop/src/daemon/daemon-word.ts#WordSubject` | The decision stands in the subject between its reads and its effects. |
| makes no commit of a word left for | after a split | pty | `apps/desktop/src/daemon/daemon-word.ts#WordSubject` | The decision stands in the subject between its reads and its effects; the case reads a pane. |
| names the commit of a reversal and an | after a split | pty | `apps/desktop/src/daemon/daemon-word.ts#WordSubject.answerQuestions` | The decision stands in the subject between its reads and its effects; the case reads a pane. |
| commits a word left while the work item's | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| makes the commits of one worktree one after | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| says in the log why a record that | after a split | daemon | `apps/desktop/src/daemon/daemon-word.ts#WordSubject.reverseDecision` | The decision stands in the subject between its reads and its effects. |
| answers `done` and keeps the record written where | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| commits the routing a batch's answer rewrote with | after a split | daemon | `apps/desktop/src/daemon/daemon-word.ts#WordSubject.answerBatchAtRequest` | The decision stands in the subject between its reads and its effects. |
| tries a failed word again at the next turn of the pass once the record's | function now | removed | `apps/desktop/src/daemon/word-tries.ts#tryDue` | `apps/desktop/test/word-tries.test.ts` holds when a failed try is due again, held and doubled, for both kinds; the failed arm end to end stays in the file's case of a commit that fails and is tried again. |
| tries a failed word again at the next turn of the pass once the branch's | function now | removed | `apps/desktop/src/daemon/word-tries.ts#tryDue` | `apps/desktop/test/word-tries.test.ts` holds when a failed try is due again, held and doubled, for both kinds; the failed arm end to end stays in the file's case of a commit that fails and is tried again. |
| holds a failed word while a pane of | function now | removed | `apps/desktop/src/daemon/word-tries.ts#tryDue` | `apps/desktop/test/word-tries.test.ts` holds when a failed try is due again, held and doubled, for both kinds; the failed arm end to end stays in the file's case of a commit that fails and is tried again. |
| says a word waits for nothing while its | after a split | daemon | `apps/desktop/src/daemon/daemon-word.ts#WordSubject` | The decision stands in the subject between its reads and its effects. |
| commits a word left for a working pane | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| tries a commit that keeps failing again at | function now | removed | `apps/desktop/src/daemon/word-tries.ts#tryDue` | `apps/desktop/test/word-tries.test.ts` holds when a failed try is due again, held and doubled, for both kinds; the failed arm end to end stays in the file's case of a commit that fails and is tried again. |
| ends a commit whose `pre-commit` hook never ends | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. Stands in `daemon-word.test.ts`, `worktree-stands.test.ts`. |
| ends at its close a commit under way | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| commits at a daemon's start a word whose | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| commits nothing for the blocks a stage wrote: | after a split | daemon | `apps/desktop/src/daemon/daemon-word.ts#WordSubject` | The decision stands in the subject between its reads and its effects. |

`apps/desktop/test/daemon.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| listens on the loopback address only | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| refuses a client whose first message has the | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| refuses a client that sends anything before the | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| refuses a client that never says hello | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| says in `ready` that it answers a request | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| is read from the adapter at the daemon's | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| does not wait for the adapter: a client | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| asks the adapter again at each hello while | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| asks the adapter again at a `readLists` while | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| keeps the answer of the adapter's last read | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| launches a session all the same while a | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| asks to exit once no session is alive | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| stays while a session is alive, though no | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| stays while a headless session is working, though | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| sends in `ready` lists that a load reads as a daemon that runs something while a pane | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| sends in `ready` lists that a load reads as a daemon that runs something while a headless | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| sends in `ready` lists that a load reads as a daemon that runs something while a chain | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| gives the line of a stop with the | function now | logic | `apps/desktop/src/daemon/stop-record.ts#stopRecord` | A call holds it; it moves to a file of `logic` along the unit's module. Stands in `stop-record.test.ts`. |
| gives the line of a start on the | function now | logic | `apps/desktop/src/daemon/stop-record.ts#stopRecord` | A call holds it; it moves to a file of `logic` along the unit's module. Stands in `stop-record.test.ts`. |
| writes the stop's line once, with the counts | function now | logic | `apps/desktop/src/daemon/stop-record.ts#stopRecord` | A call holds it; it moves to a file of `logic` along the unit's module. Stands in `stop-record.test.ts`. |
| writes the stop's line with `error` where the | function now | logic | `apps/desktop/src/daemon/stop-record.ts#stopRecord` | A call holds it; it moves to a file of `logic` along the unit's module. Stands in `stop-record.test.ts`. |
| writes nothing, and throws nothing, where the counts | function now | logic | `apps/desktop/src/daemon/stop-record.ts#stopRecord` | A call holds it; it moves to a file of `logic` along the unit's module. Stands in `stop-record.test.ts`. |
| counts the panes that are alive, and the | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| keeps all of the output while it is | function now | logic | `apps/desktop/src/daemon/buffer.ts#OutputBuffer` | A call holds it; it moves to a file of `logic` along the unit's module. Stands in `buffer.test.ts`. |
| opens at the first character after a line | function now | logic | `apps/desktop/src/daemon/buffer.ts#OutputBuffer` | A call holds it; it moves to a file of `logic` along the unit's module. Stands in `buffer.test.ts`. |
| keeps a line whole where the cut falls | function now | logic | `apps/desktop/src/daemon/buffer.ts#OutputBuffer` | A call holds it; it moves to a file of `logic` along the unit's module. Stands in `buffer.test.ts`. |
| counts what it keeps after it dropped a | function now | logic | `apps/desktop/src/daemon/buffer.ts#OutputBuffer` | A call holds it; it moves to a file of `logic` along the unit's module. Stands in `buffer.test.ts`. |
| cuts at the count of characters where what | function now | logic | `apps/desktop/src/daemon/buffer.ts#OutputBuffer` | A call holds it; it moves to a file of `logic` along the unit's module. Stands in `buffer.test.ts`. |
| drops the rest of a line that had | function now | logic | `apps/desktop/src/daemon/buffer.ts#OutputBuffer` | A call holds it; it moves to a file of `logic` along the unit's module. Stands in `buffer.test.ts`. |
| keeps what the count of characters left where | function now | logic | `apps/desktop/src/daemon/buffer.ts#OutputBuffer` | A call holds it; it moves to a file of `logic` along the unit's module. Stands in `buffer.test.ts`. |
| drops through a line break that is the | function now | logic | `apps/desktop/src/daemon/buffer.ts#OutputBuffer` | A call holds it; it moves to a file of `logic` along the unit's module. Stands in `buffer.test.ts`. |
| holds nothing once it was emptied, and keeps | function now | logic | `apps/desktop/src/daemon/buffer.ts#OutputBuffer` | A call holds it; it moves to a file of `logic` along the unit's module. Stands in `buffer.test.ts`. |
| drops its older output at once, from a | function now | logic | `apps/desktop/src/daemon/buffer.ts#OutputBuffer` | A call holds it; it moves to a file of `logic` along the unit's module. Stands in `buffer.test.ts`. |
| keeps a private mode that was set, first | function now | logic | `apps/desktop/src/daemon/buffer.ts#OutputBuffer` | A call holds it; it moves to a file of `logic` along the unit's module. Stands in `buffer.test.ts`. |
| keeps none of the modes where it is | function now | logic | `apps/desktop/src/daemon/buffer.ts#OutputBuffer` | A call holds it; it moves to a file of `logic` along the unit's module. Stands in `buffer.test.ts`. |
| keeps a mode that was set and later | function now | logic | `apps/desktop/src/daemon/buffer.ts#OutputBuffer` | A call holds it; it moves to a file of `logic` along the unit's module. Stands in `buffer.test.ts`. |
| reads a mode's number as a number, so | function now | logic | `apps/desktop/src/daemon/buffer.ts#OutputBuffer` | A call holds it; it moves to a file of `logic` along the unit's module. Stands in `buffer.test.ts`. |
| keeps the sequence its output stopped inside after | function now | logic | `apps/desktop/src/daemon/buffer.ts#OutputBuffer` | A call holds it; it moves to a file of `logic` along the unit's module. Stands in `buffer.test.ts`. |
| (each) keeps %s where its output stopped there | function now | logic | `apps/desktop/src/daemon/buffer.ts#OutputBuffer` | A call holds it; it moves to a file of `logic` along the unit's module. Stands in `buffer.test.ts`. |
| keeps no sequence that ended before its output | function now | logic | `apps/desktop/src/daemon/buffer.ts#OutputBuffer` | A call holds it; it moves to a file of `logic` along the unit's module. Stands in `buffer.test.ts`. |
| keeps a mode that was only reset | function now | logic | `apps/desktop/src/daemon/buffer.ts#OutputBuffer` | A call holds it; it moves to a file of `logic` along the unit's module. Stands in `buffer.test.ts`. |
| keeps one sequence for each number of a | function now | logic | `apps/desktop/src/daemon/buffer.ts#OutputBuffer` | A call holds it; it moves to a file of `logic` along the unit's module. Stands in `buffer.test.ts`. |
| keeps the modes in the order of the | function now | logic | `apps/desktop/src/daemon/buffer.ts#OutputBuffer` | A call holds it; it moves to a file of `logic` along the unit's module. Stands in `buffer.test.ts`. |
| keeps no mode set before the last full | function now | logic | `apps/desktop/src/daemon/buffer.ts#OutputBuffer` | A call holds it; it moves to a file of `logic` along the unit's module. Stands in `buffer.test.ts`. |
| keeps no sequence that is no private mode | function now | logic | `apps/desktop/src/daemon/buffer.ts#OutputBuffer` | A call holds it; it moves to a file of `logic` along the unit's module. Stands in `buffer.test.ts`. |
| holds nothing once it was emptied with its | function now | logic | `apps/desktop/src/daemon/buffer.ts#OutputBuffer` | A call holds it; it moves to a file of `logic` along the unit's module. Stands in `buffer.test.ts`. |
| writes the port and token to a file | function now | logic | `apps/desktop/src/daemon/discovery.ts#writeDiscovery` | A call holds it; it moves to a file of `logic` along the unit's module. Stands in `discovery.test.ts`. |
| throws where the rename fails, and removes the | function now | logic | `apps/desktop/src/daemon/discovery.ts#writeDiscovery` | A call holds it; it moves to a file of `logic` along the unit's module. Stands in `appearance.test.ts`, `discovery.test.ts`, `repositories-file.test.ts`. |
| reads nothing where no daemon has written | function now | logic | `apps/desktop/src/daemon/discovery.ts#writeDiscovery` | A call holds it; it moves to a file of `logic` along the unit's module. Stands in `discovery.test.ts`. |
| reads back the build a daemon wrote, and | function now | logic | `apps/desktop/src/daemon/discovery.ts#writeDiscovery` | A call holds it; it moves to a file of `logic` along the unit's module. Stands in `discovery.test.ts`. |
| names a build by the SHA-256 of the | function now | logic | `apps/desktop/src/daemon/discovery.ts#writeDiscovery` | A call holds it; it moves to a file of `logic` along the unit's module. Stands in `discovery.test.ts`. |

`apps/desktop/test/gate.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| runs through /bin/sh in the folder given, with | function now | process | `apps/desktop/src/daemon/gate.ts#startGate` | A call already; it stands in `apps/desktop/test/gate.test.ts`, whose layer becomes `process`. |
| hands the whole line to the shell, gives | function now | process | `apps/desktop/src/daemon/gate.ts#startGate` | A call already; it stands in `apps/desktop/test/gate.test.ts`, whose layer becomes `process`. |
| leads a process group of its own, which | function now | process | `apps/desktop/src/daemon/gate.ts#startGate` | A call already; it stands in `apps/desktop/test/gate.test.ts`, whose layer becomes `process`. |
| keeps the last characters of a longer output, | function now | process | `apps/desktop/src/daemon/gate.ts#startGate` | A call already; it stands in `apps/desktop/test/gate.test.ts`, whose layer becomes `process`. Stands in `chain-gate.test.ts`, `gate.test.ts`. |
| ends the command's process group at a stop: | function now | process | `apps/desktop/src/daemon/gate.ts#startGate` | A call already; it stands in `apps/desktop/test/gate.test.ts`, whose layer becomes `process`. |
| kills the group where the command has not | function now | process | `apps/desktop/src/daemon/gate.ts#startGate` | A call already; it stands in `apps/desktop/test/gate.test.ts`, whose layer becomes `process`. |
| ends once the shell has exited, whatever a | function now | process | `apps/desktop/src/daemon/gate.ts#startGate` | A call already; it stands in `apps/desktop/test/gate.test.ts`, whose layer becomes `process`. |
| ends with why no process started where the | function now | process | `apps/desktop/src/daemon/gate.ts#startGate` | A call already; it stands in `apps/desktop/test/gate.test.ts`, whose layer becomes `process`. |
| runs the command once in the folder given | function now | process | `apps/desktop/src/daemon/gate.ts#startGate` | A call already; it stands in `apps/desktop/test/gate.test.ts`, whose layer becomes `process`. |
| ends the command once its limit has passed, | function now | process | `apps/desktop/src/daemon/gate.ts#startGate` | A call already; it stands in `apps/desktop/test/gate.test.ts`, whose layer becomes `process`. |
| is a pane's without the two variables that | function now | logic | `apps/desktop/src/daemon/gate.ts#gateEnvironment` | A call holds it; it moves to a file of `logic` along the unit's module. Stands in `gate-environment.test.ts`. |
| holds none of the chain's variables of the | function now | logic | `apps/desktop/src/daemon/gate.ts#gateEnvironment` | A call holds it; it moves to a file of `logic` along the unit's module. Stands in `gate-environment.test.ts`. |
| holds none of the ports of the work | function now | logic | `apps/desktop/src/daemon/gate.ts#gateEnvironment` | A call holds it; it moves to a file of `logic` along the unit's module. Stands in `gate-environment.test.ts`. |
| holds none of the pane variables that the | function now | logic | `apps/desktop/src/daemon/gate.ts#gateEnvironment` | A call holds it; it moves to a file of `logic` along the unit's module. Stands in `gate-environment.test.ts`. |
| asks the login shell for its path as | function now | process | `apps/desktop/src/daemon/gate.ts#startGate` | A call already; it stands in `apps/desktop/test/gate.test.ts`, whose layer becomes `process`. |
| gives no path where the shell prints no | function now | process | `apps/desktop/src/daemon/gate.ts#startGate` | A call already; it stands in `apps/desktop/test/gate.test.ts`, whose layer becomes `process`. |
| runs the command in the work item's worktree, | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. Stands in `daemon-gate.test.ts`. |
| runs the command with the path the person's | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. Stands in `daemon-gate.test.ts`. |
| starts no command in a daemon that closed, | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. Stands in `daemon-gate.test.ts`. |
| keeps nothing an earlier work item's gate printed | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. Stands in `daemon-gate.test.ts`. |
| keeps what the command printed in memory where | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. Stands in `daemon-gate.test.ts`. |

`apps/desktop/test/heavy-run.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| runs a named command in its turn: it | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| asks in the place the committed records give: | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| keeps one line for the run in the | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| reads the load the daemon is given only | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| runs a named command at once where no | running system | process | - | A process run over a repository, end to end; it starts no daemon. Stands in `heavy-run-command.test.ts`. |
| runs the command without the variable its launcher | running system | process | - | A process run over a repository, end to end; it starts no daemon. Stands in `heavy-run-command.test.ts`. |
| runs the command at once where the daemon | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| refuses with exit code 64 and runs nothing: | running system | process | - | A process run over a repository, end to end; it starts no daemon. Stands in `heavy-run-command.test.ts`. |
| runs a command a root in the earlier | running system | process | - | A process run over a repository, end to end; it starts no daemon. Stands in `heavy-run-command.test.ts`. |
| hands the handler a `stage` and a `stage-ended` | running system | process | - | A process run over a repository, end to end; it starts no daemon. Stands in `heavy-run-command.test.ts`. |
| settles a stage line's tell at its wait | running system | process | - | A process run over a repository, end to end; it starts no daemon. Stands in `heavy-run-command.test.ts`. |

`apps/desktop/test/pr-check-body.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| passes a ready pull request whose body holds | running system | process | - | A process run over a repository, end to end; it starts no daemon. Stands in `pr-check-body-section.test.ts`. |
| passes a ready pull request whose body is | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| refuses an inspection section that is not the | running system | process | - | A process run over a repository, end to end; it starts no daemon. Stands in `pr-check-body-section.test.ts`. |
| passes a body whose inspection section holds the | running system | process | - | A process run over a repository, end to end; it starts no daemon. Stands in `pr-check-body-section.test.ts`. |
| names the body's inspection section as not read | running system | process | - | A process run over a repository, end to end; it starts no daemon. Stands in `pr-check-body-section.test.ts`. |

`apps/desktop/test/pr-check-gate.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| gives one answer, in the check and in | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| owes no round, in the check's rounds arm | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| reads the broad gate's newest run as the | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| lapses the inspection, in the check and in | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| lapses the inspection and owes a round, in | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| keeps the inspection and owes no round at | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| gives one answer, in the check's gate arm | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| reads the change with no pathspec and leaves | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| names as the commit the inspection is owed | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| passes its gate arm and its inspection arm | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| compares the trees of the cleared commit and | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| gives the daemon's answer for each history of | running system | process | - | A process run over a repository, end to end; it starts no daemon. |

`apps/desktop/test/pr-check-small-change.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| counts each commit after the record by the | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| leaves out the work item's records, the paths | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| owes the verifying round, and no confirmation of | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| reads a `Small change` key of its own: | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| names a member of the key its grammar | running system | process | - | A process run over a repository, end to end; it starts no daemon. |

`apps/desktop/test/pr-check.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| reads the routing trailer of the pull request's | running system | process | - | A process run over a repository, end to end; it starts no daemon. Stands in `pr-check-records.test.ts`. |
| passes a ready pull request that declares no | running system | process | - | A process run over a repository, end to end; it starts no daemon. Stands in `pr-check-records.test.ts`. |
| fails a ready pull request whose branch declares | running system | process | - | A process run over a repository, end to end; it starts no daemon. Stands in `pr-check-records.test.ts`. |
| reads the root a setup of the records | running system | process | - | A process run over a repository, end to end; it starts no daemon. Stands in `pr-check-records.test.ts`. |
| reads the root the move from the earlier | running system | process | - | A process run over a repository, end to end; it starts no daemon. Stands in `pr-check-records.test.ts`. |
| passes the records a cleared chain of one | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| passes the records a cleared chain left after | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| reads a frame Owlery's frame stage committed as | running system | process | - | A process run over a repository, end to end; it starts no daemon. Stands in `pr-check-records.test.ts`. |
| reads a reframe Owlery committed after round 1 | running system | process | - | A process run over a repository, end to end; it starts no daemon. Stands in `pr-check-records.test.ts`. |
| starts no git command twice in one run, | running system | process | - | A process run over a repository, end to end; it starts no daemon. Stands in `pr-check-records.test.ts`. |
| passes, as a ready pull request, the records of a | running system | process | - | A process run over a repository, end to end; it starts no daemon. Stands in `pr-check-records.test.ts`. |
| passes, as a ready pull request, the records of the | running system | process | - | A process run over a repository, end to end; it starts no daemon. Stands in `pr-check-records.test.ts`. |
| passes a ready pull request whose last fix | running system | process | - | A process run over a repository, end to end; it starts no daemon. Stands in `pr-check-records.test.ts`. |
| owes the confirmation, at the finding's line, where | running system | process | - | A process run over a repository, end to end; it starts no daemon. Stands in `pr-check-records.test.ts`. |
| refuses at its line a `confirms:` line that | running system | process | - | A process run over a repository, end to end; it starts no daemon. Stands in `pr-check-records.test.ts`. |
| owes only the code fix a `confirms:` line | running system | process | - | A process run over a repository, end to end; it starts no daemon. Stands in `pr-check-records.test.ts`. |
| passes a small commit after a record none | running system | process | - | A process run over a repository, end to end; it starts no daemon. Stands in `pr-check-records.test.ts`. |
| passes the gate's record and the inspection as | running system | process | - | A process run over a repository, end to end; it starts no daemon. Stands in `pr-check-records.test.ts`. |
| refuses a verdict block whose judge is one | running system | process | - | A process run over a repository, end to end; it starts no daemon. Stands in `pr-check-records.test.ts`. |
| passes, as a ready pull request, a branch a pane's session cleared through the chain command, | running system | process | - | A process run over a repository, end to end; it starts no daemon. Stands in `pr-check-records.test.ts`. |
| passes, as a ready pull request, a branch a pane's session cleared through the chain command under a workflow of | running system | process | - | A process run over a repository, end to end; it starts no daemon. Stands in `pr-check-records.test.ts`. |
| passes, as a ready pull request, a branch a pane's session cleared through the chain command under a workflow that | running system | process | - | A process run over a repository, end to end; it starts no daemon. Stands in `pr-check-records.test.ts`. |
| reads each input of the list as the | running system | process | - | A process run over a repository, end to end; it starts no daemon. Stands in `pr-check-records.test.ts`. |
| passes a cleared block whose module the base's | running system | process | - | A process run over a repository, end to end; it starts no daemon. Stands in `pr-check-records.test.ts`. |
| leaves out, where a list stands, a newest | running system | process | - | A process run over a repository, end to end; it starts no daemon. Stands in `pr-check-records.test.ts`. |
| refuses a base's list that does not read, | running system | process | - | A process run over a repository, end to end; it starts no daemon. Stands in `pr-check-records.test.ts`. |
| reads the list as the base holds it, | running system | process | - | A process run over a repository, end to end; it starts no daemon. Stands in `pr-check-records.test.ts`. |
| says of a verdict that is not cleared | running system | process | - | A process run over a repository, end to end; it starts no daemon. Stands in `pr-check-records.test.ts`. |
| says of a missing gate record, of one | running system | process | - | A process run over a repository, end to end; it starts no daemon. Stands in `pr-check-records.test.ts`. |
| does not read decisions.md: a reversed decision and | running system | process | - | A process run over a repository, end to end; it starts no daemon. Stands in `pr-check-records.test.ts`. |
| holds every script chain_check.py loads, each at the | running system | process | - | A process run over a repository, end to end; it starts no daemon. Stands in `pr-check-records.test.ts`. |
| keeps AgenticSeal's licence text beside the scripts, and | running system | process | - | A process run over a repository, end to end; it starts no daemon. Stands in `pr-check-records.test.ts`. |
| reads each example block of the role bundle's | running system | process | - | A process run over a repository, end to end; it starts no daemon. Stands in `pr-check-records.test.ts`. |

`apps/desktop/test/pty.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| shows a command's UTF-8 output, Korean included | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| delivers what the person types to the process | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| gives the process the size of the pane | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| reports the exit code when the process ends | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| reports the signal that ended the process, beside | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| leaves no pseudo-terminal open in this process once | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| leaves no pseudo-terminal open in this process after | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| sets a UTF-8 locale when the app was | function now | logic | `apps/desktop/src/daemon/pty.ts#terminalEnv` | A call holds it; it moves to a file of `logic` along the unit's module. Stands in `terminal-env.test.ts`. |
| keeps the locale the user already has | function now | logic | `apps/desktop/src/daemon/pty.ts#terminalEnv` | A call holds it; it moves to a file of `logic` along the unit's module. Stands in `terminal-env.test.ts`. |
| drops the markers of a Claude Code session | function now | logic | `apps/desktop/src/daemon/pty.ts#terminalEnv` | A call holds it; it moves to a file of `logic` along the unit's module. Stands in `terminal-env.test.ts`. |
| drops the variables a package script gives the | function now | logic | `apps/desktop/src/daemon/pty.ts#terminalEnv` | A call holds it; it moves to a file of `logic` along the unit's module. Stands in `terminal-env.test.ts`. |
| drops the folders inside a node_modules folder from | function now | logic | `apps/desktop/src/daemon/pty.ts#terminalEnv` | A call holds it; it moves to a file of `logic` along the unit's module. Stands in `terminal-env.test.ts`. |
| starts a pane's process without a package script's | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| keeps the user's own Claude Code and Anthropic | function now | logic | `apps/desktop/src/daemon/pty.ts#terminalEnv` | A call holds it; it moves to a file of `logic` along the unit's module. Stands in `terminal-env.test.ts`. |
| drops variables that would make a child CLI | function now | logic | `apps/desktop/src/daemon/pty.ts#terminalEnv` | A call holds it; it moves to a file of `logic` along the unit's module. Stands in `terminal-env.test.ts`. |

`apps/desktop/test/pr-check-post.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| posts its verdict with --post as the check | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| keeps its exit code where GitHub refuses the | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| posts as a success titled with no workflow | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| posts a ready pull request whose inspection a | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| posts a ready pull request whose judged block | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| names in its title each left-out module once, | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| titles the list's refusal before a lapsed inspection, | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| posts a branch a pane's session cleared through | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| gives each of its titles a row of | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| posts a ready pull request whose one work | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| keeps the title of no inspection for the | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| keeps the title of no inspection where one | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| passes the records the AgenticSeal plugin's process leaves, | running system | process | - | A process run over a repository, end to end; it starts no daemon. |

`apps/desktop/test/pull-request-send.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| sends one cleared head with the same body, | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| writes a hotfix body that says the pull | function now | logic | `apps/desktop/src/daemon/pull-request-send.ts#hotfixBody` | A call holds it; it moves to a file of `logic` along the unit's module. Stands in `hotfix-body.test.ts`. |

`apps/desktop/test/turn-bounds.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| writes the snapshots of one worktree one at | function now | logic | `apps/desktop/src/daemon/turn-bounds.ts#TurnBounds` | A call already; it stands in `apps/desktop/test/turn-bounds.test.ts`, whose layer becomes `logic`. |
| gives the prompt's wait its end once the | function now | logic | `apps/desktop/src/daemon/turn-bounds.ts#TurnBounds` | A call already; it stands in `apps/desktop/test/turn-bounds.test.ts`, whose layer becomes `logic`. |
| shows the running turn that started last before | function now | logic | `apps/desktop/src/daemon/turn-bounds.ts#TurnBounds` | A call already; it stands in `apps/desktop/test/turn-bounds.test.ts`, whose layer becomes `logic`. |
| marks the turns of two panes of a | function now | logic | `apps/desktop/src/daemon/turn-bounds.ts#TurnBounds` | A call already; it stands in `apps/desktop/test/turn-bounds.test.ts`, whose layer becomes `logic`. |
| fails a snapshot past its bound, 30 s | function now | logic | `apps/desktop/src/daemon/turn-bounds.ts#TurnBounds` | A call already; it stands in `apps/desktop/test/turn-bounds.test.ts`, whose layer becomes `logic`. |
| counts each snapshot's bound from when it was | function now | logic | `apps/desktop/src/daemon/turn-bounds.ts#TurnBounds` | A call already; it stands in `apps/desktop/test/turn-bounds.test.ts`, whose layer becomes `logic`. |
| starts the git of a snapshot waiting in | function now | logic | `apps/desktop/src/daemon/turn-bounds.ts#TurnBounds` | A call already; it stands in `apps/desktop/test/turn-bounds.test.ts`, whose layer becomes `logic`. |
| starts no second turn for a prompt while | function now | logic | `apps/desktop/src/daemon/turn-bounds.ts#TurnBounds` | A call already; it stands in `apps/desktop/test/turn-bounds.test.ts`, whose layer becomes `logic`. |
| refuses a turn whose start or end snapshot | function now | logic | `apps/desktop/src/daemon/turn-bounds.ts#TurnBounds` | A call already; it stands in `apps/desktop/test/turn-bounds.test.ts`, whose layer becomes `logic`. |
| bounds a Claude Code pane's turn by the | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. Stands in `turn-bounds-path.test.ts`. |
| holds the prompt's relay until the start snapshot | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. Stands in `turn-bounds-path.test.ts`. |
| closes the daemon only once the snapshot under | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. Stands in `turn-bounds-path.test.ts`. |
| writes the end snapshot of the turn an | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. Stands in `turn-bounds-path.test.ts`. |
| fails the end snapshot of the turn an | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. Stands in `turn-bounds-path.test.ts`. |
| lets the prompt's relay go at the snapshot's | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. Stands in `turn-bounds-path.test.ts`. |
| ends a turn at the session's own StopFailure, | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. Stands in `turn-bounds-path.test.ts`. |
| gives as the last turn of two panes | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. Stands in `turn-bounds-path.test.ts`. |
| says no turn was seen where a pane | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. Stands in `turn-bounds-path.test.ts`. |

### The time table (H2)

Before: each file ran alone at `795601f9`, in a `git clone --no-local` of this branch under the scratch folder. After: each file ran alone in this worktree, on the tree `7b237d2b` commits. Each run was `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`, one at a time. The times are each run's reporter line `1 file, X s in all`. The 1-minute load of `sysctl -n vm.loadavg` before each run stands under the table. Other agents' runs shared the machine, and the load before a run ranged from 3.4 to 18.8.

| File | Before, s | After, s | Ratio | Expected ratio |
|---|---|---|---|---|
| `daemon.test.ts` (After: `daemon.test.ts` 10.2 + `stop-record.test.ts` 0.0 + `buffer.test.ts` 0.0 + `discovery.test.ts` 0.0) | 10.2 | 10.2 | 1.00 | 1.00 |
| `pty.test.ts` (After: `pty.test.ts` 0.3 + `terminal-env.test.ts` 0.0) | 0.3 | 0.3 | 1.00 | 1.00 |
| `turn-bounds.test.ts` (After: `turn-bounds.test.ts` 0.1 + `turn-bounds-path.test.ts` 8.2) | 8.5 | 8.3 | 0.98 | 1.00 |
| `gate.test.ts` (After: `gate.test.ts` 3.3 + `gate-environment.test.ts` 0.1 + `daemon-gate.test.ts` 10.4) | 12.1 | 13.8 | 1.14 | 0.87 |
| `accounts.test.ts` | 0.6 | 0.8 | 1.33 | 1.00 |
| `claude-accounts.test.ts` | 0.6 | 0.7 | 1.17 | 1.00 |
| `pr-check-gate.test.ts` | 44.5 | 45.7 | 1.03 | 1.00 |
| `pr-check-post.test.ts` | 16.5 | 15.8 | 0.96 | 1.00 |
| `pr-check-small-change.test.ts` | 7.7 | 7.8 | 1.01 | 1.00 |
| `pr-check.test.ts` (After: `pr-check.test.ts` 6.6 + `pr-check-records.test.ts` 22.1) | 28.7 | 28.7 | 1.00 | 1.00 |
| `pr-check-body.test.ts` (After: `pr-check-body.test.ts` 2.7 + `pr-check-body-section.test.ts` 8.3) | 11.7 | 11.0 | 0.94 | 1.00 |
| `heavy-run.test.ts` (After: `heavy-run.test.ts` 7.6 + `heavy-run-command.test.ts` 1.3) | 8.6 | 8.9 | 1.03 | 1.00 |
| `daemon-panes-agent-state.test.ts` (After: `daemon-panes-agent-state.test.ts` 10.2 + `daemon-text.test.ts` 0.0) | 10.8 | 10.2 | 0.94 | 1.00 |
| `daemon-panes-sessions.test.ts` | 3.4 | 3.2 | 0.94 | 1.00 |
| `daemon-role-sessions-grants.test.ts` (After: `daemon-role-sessions-grants.test.ts` 1.6 + `role-grants.test.ts` 0.6) | 3.4 | 2.2 | 0.65 | 0.64 |
| `daemon-machine-awake.test.ts` (After: `daemon-machine-awake.test.ts` 5.0 + `keep-awake-store.test.ts` 0.0) | 5.8 | 5.0 | 0.86 | 1.00 |
| `daemon-reads-branches.test.ts` | 6.5 | 6.0 | 0.92 | 0.93 |
| `daemon-reads-records.test.ts` | 21.6 | 20.0 | 0.93 | 0.90 |
| `daemon-route-commit.test.ts` | 31.9 | 14.8 | 0.46 | 0.70 |
| `daemon-word.test.ts` | 59.2 | 29.6 | 0.50 | 0.37 |
| `daemon-machine.test.ts` | 5.7 | 4.3 | 0.75 | 1.00 |
| `pull-request-send.test.ts` (After: `pull-request-send.test.ts` 3.3 + `hotfix-body.test.ts` 0.2) | 4.1 | 3.5 | 0.85 | 1.00 |
| `agent-events.test.ts` | 0.0 | 0.0 | - | - |
| `branch-since-base.test.ts` | 5.0 | 5.1 | 1.02 | - |
| `inspection-state.test.ts` | 17.3 | 13.9 | 0.80 | - |
| `chain-command-own-ends.test.ts` | 1.1 | 1.2 | 1.09 | - |
| Sum | 325.8 | 271.0 | 0.83 | - |

Before loads: `daemon.test.ts` 4.36; `pty.test.ts` 4.07; `turn-bounds.test.ts` 4.07; `gate.test.ts` 3.74; `accounts.test.ts` 3.54; `claude-accounts.test.ts` 3.41; `pr-check-gate.test.ts` 3.41; `pr-check-post.test.ts` 3.52; `pr-check-small-change.test.ts` 3.41; `pr-check.test.ts` 3.64; `pr-check-body.test.ts` 4.86; `heavy-run.test.ts` 5.78; `daemon-panes-agent-state.test.ts` 5.55; `daemon-panes-sessions.test.ts` 5.58; `agent-events.test.ts` 5.54; `daemon-role-sessions-grants.test.ts` 5.54; `daemon-machine-awake.test.ts` 5.73; `daemon-reads-branches.test.ts` 5.76; `branch-since-base.test.ts` 5.77; `daemon-reads-records.test.ts` 6.03; `daemon-route-commit.test.ts` 8.67; `daemon-word.test.ts` 18.79; `daemon-machine.test.ts` 18.51; `pull-request-send.test.ts` 16.45; `inspection-state.test.ts` 13.78; `chain-command-own-ends.test.ts` 4.81

After loads: `accounts.test.ts` 13.04; `agent-events.test.ts` 12.56; `branch-since-base.test.ts` 12.56; `buffer.test.ts` 11.95; `chain-command-own-ends.test.ts` 11.95; `claude-accounts.test.ts` 11.56; `daemon-gate.test.ts` 11.56; `daemon-machine-awake.test.ts` 11.24; `daemon-machine.test.ts` 10.66; `daemon-panes-agent-state.test.ts` 9.96; `daemon-panes-sessions.test.ts` 9.31; `daemon-reads-branches.test.ts` 9.31; `daemon-reads-records.test.ts` 9.67; `daemon-role-sessions-grants.test.ts` 12.80; `daemon-route-commit.test.ts` 12.49; `daemon-text.test.ts` 11.09; `daemon-word.test.ts` 11.09; `daemon.test.ts` 7.82; `discovery.test.ts` 7.00; `gate-environment.test.ts` 7.00; `gate.test.ts` 7.00; `heavy-run-command.test.ts` 6.68; `heavy-run.test.ts` 6.46; `hotfix-body.test.ts` 6.35; `inspection-state.test.ts` 6.35; `keep-awake-store.test.ts` 5.68; `pr-check-body-section.test.ts` 5.68; `pr-check-body.test.ts` 5.50; `pr-check-gate.test.ts` 5.38; `pr-check-post.test.ts` 5.04; `pr-check-records.test.ts` 5.01; `pr-check-small-change.test.ts` 5.61; `pr-check.test.ts` 5.59; `pty.test.ts` 5.30; `pull-request-send.test.ts` 5.30; `role-grants.test.ts` 5.20; `stop-record.test.ts` 5.20; `terminal-env.test.ts` 5.20; `turn-bounds-path.test.ts` 5.10; `turn-bounds.test.ts` 4.94

Expected ratios are G7's. Where the two differ, the grounds are as follows:

- `gate.test.ts` (1.14 against 0.87): G7 counted its 16 light cases as time that leaves the file. Those cases were already calls in a `pty` file. Moving them changes the project they run in, not their seconds. The cases that start a daemon took 10.4 s in `daemon-gate.test.ts` at a load of 11.56, against the whole file's 12.1 s at 3.74. No second run at a matching load was taken.
- `accounts.test.ts` and `claude-accounts.test.ts` (1.33 and 1.17): the difference is 0.1 to 0.2 s, on runs under a second, at loads of 13.04 and 11.56 against 3.54 and 3.41. Only the layer line changed in each.
- `daemon-word.test.ts` (0.50 against 0.37) and `daemon-route-commit.test.ts` (0.46 against 0.70): G7's 0.37 counts phase 2's waits, 21.1 s of its 62.2 s, as well as this phase's calls. This phase's calls alone give (62.2 - 18.2) / 62.2 = 0.71 by G7's own figures. The two files ran at a load of 11 to 12 after, against 18.79 and 8.67 before, so the two ratios are not this phase's alone either.
- `daemon-machine.test.ts` (0.75 against 1.00): G7 counted no time out for a table cut to one row, and the file is 1.4 s shorter with five rows cut, at loads of 10.66 after against 18.51 before.

R8 is phase 2's scenario. This table is H2 for phase 1, and it gives the same commits' runs to phase 2's Before.
