# Phase 2: 1796737160-the-daemons-decisions-on-a-work-items-rename-delete-archive-and-adoption-are-tested-through-a-running-daemon

## What this phase found

The phase started from `e36fd71a`, whose `apps`, `docs` and `scripts` are those of phase 1's last code commit (`git diff --stat 757eab8a e36fd71a -- apps docs scripts` prints nothing). Its build commit is `54c03d76`. The closing read of the range found two comments to correct. The header of `daemon-work-items.ts` said the subject takes only a delete's decisions from `archive-delete.ts`, where it takes the told sessions' check too. The docstring of `ArchiveSubject.removing` broke a line short. `a47a9011` rewrites both comments, and changes no code.

**The frame holds, with one gap filled and one departure (read).** *Scope* item 2, items 4 to 6 for the phase's rows, A1 to A4 and A6 to A7, H1, H2 and H3 hold for what the phase built. Every `chosen` row of `frame/plan.md` *Alternatives considered* is built as stated, and each G5 sort of the phase's three rows holds against the bodies. *Scope* item 7 is the two operations of `frame/design.md` `## Rule changes` on *What we deliberately don't do*, which the settle writes, so the phase changes no document of the policy root. The gap is under *The split*. The departure is a claim of the frame about the cases that pin the archive's second read, under *Departures from the frame*.

### The split

**`apps/desktop/src/daemon/archive-delete.ts` holds the archive's, the restore's and the delete's refusals.** `WorkItemsSubject` and `ArchiveSubject` call them where they read before. The decisions are these:
- `deleteTaken`: the delete's fields.
- `lossChecked`: a loss checked against the stamp and the force, giving the refusal or whether the loss is unreachable.
- `untoldSays`: the session the request was not told of, which `WorkItemsSubject.runningTold` throws.
- `archiveTaken`: the archive's fields, or its turn. Its turn is a delete under way, an archive already made or under way (`{ done: true }`), or a running chain the person was not told of.
- `archivePlanChecked`: an archive plan checked against the stamp and the kept folders.
- `restoreTaken`: the restore's fields.
- `restorePlanChecked`: a restore plan checked against the stamp.
- `keptRestored`: what the store's answer gives the restore of a folder an archive kept.

`deleteOne`, `endSessions`, `runningTold`, `archivingSays`, `removing` and `restoreRemoved` keep their reads, writes, ends of sessions and messages, in their order. Each read is still called twice where it was called twice. The decision functions are only called at each read. `isIds`, `isRunning`, `archivingSays`, `runningTold`, `endSessions` and `deleteOne` keep their place, name and signature (*Scope* item 6).

**`keptRestored` fills a gap of the frame (a gap, for the framer to fold into *Scope* item 2).** *Scope* item 2 lists the restore's fields and its plan's check. It does not list the "no work item" refusal of a restore of a work item whose folder no archive removed. That refusal comes from the store's answer to `setWorkItem` in `ArchiveSubject.restoreWorkItem`. G5's `moved` row for "answers an archive and a restore that" says "each refusal is from the message and the store's answer", so the move needs a call for it. The phase took a function shaped as phase 1's `work-item-setting.ts#settingStored`. It gives the refusal through `work-item-setting.ts#noWorkItemSays`, so the sentence has one source. The orchestrator and the framer read this.

**`archive-delete.ts` imports `isRunning` from `daemon-work-items.ts`, and `daemon-work-items.ts` imports `archive-delete.ts` (a choice under the `left to the build` row on the functions' shape and how each subject hands them what it read).** The delete's and the archive's field checks are `archive-delete.ts`'s (*Scope* item 2). *Scope* item 6 keeps `isRunning` in `daemon-work-items.ts`. The `chosen` row on the names other modules read gives the reason: `daemon-repositories.ts` imports it there, and #1052 changes that file. So the two modules import each other. Each uses the other's names only inside function bodies, so the order in which they load changes nothing. The logic file loads `daemon-work-items.ts`'s imports and starts nothing: `archive-delete.test.ts` passed under the guard of `logic` (*Runs of the phase*). The other two choices were these. A copy of `isRunning`'s check would state one fact in two places. Handing the guard in as an argument would leave the field checks' arms to no logic case. The proofer reads this.

**Other choices of the same row.** `ARCHIVE_CHANGED`, `CHAIN_RUNS` and `RESTORE_CHANGED` moved from `daemon-archive.ts` to `archive-delete.ts`, with their names, together with the module function `isRemoval`, now beside its type `Removal`. `git grep` over `apps` and `docs` at `e36fd71a` names no reader of the three constants but `daemon-archive.ts`; the other `CHAIN_RUNS` it prints is `daemon-line-comments.ts`'s own constant of another sentence. The delete's sentences are now the constants `DELETE_FIELDS_SAYS`, `LOSS_CHANGED_SAYS`, `UNFORCED_SAYS` and `SESSION_STARTED_SAYS`, with each value unchanged. `ArchiveSubject.removing` keeps its refusal where it keeps no run folder (`store === null`). That refusal reads the daemon's own options, and it comes after the second check.

**`removing`'s docstring named its checks out of the code's order.** It said the stamp, then a folder that cannot be removed. The code checks the folder first, and `archivePlanChecked` keeps that order. The docstring now names the checks in that order.

**A cut case keeps a title that names only what stays (a choice under the `left to the build` row on titles).** Each new title is in the H1 tables below.

### H1: the sorting record of the phase's rows

#### `apps/desktop/test/daemon-work-items-archive-panes.test.ts`

| Case | Sort | Stands in | Function | Grounds |
|---|---|---|---|---|
| "refuses a delete whose stamp is of" | cut | `daemon-work-items-archive-panes.test.ts` (`pty`); `archive-delete.test.ts` (`logic`) | `apps/desktop/src/daemon/archive-delete.ts#lossChecked`, `#deleteTaken`, `#untoldSays` | The calls hold the stamp's check, which the force does not stand in for. They also hold a loss git blocks, refused with git's reason; the git reason of a locked worktree is `worktree-loss.ts#readLoss`'s (G4). They also hold the message's fields and a running session the request does not name. What stays is the refusal of an earlier loss's stamp with the force, with the pane still running and nothing on disk changed: the delete's refused arm end to end. The refusal of a delete that names no work item stays too, because `deleteOne` answers it from its own read of the store and no call holds it. Its title now reads "refuses a delete whose stamp is of an earlier loss though it is forced, and one that names no work item, and ends and removes nothing". |

#### `apps/desktop/test/daemon-work-items-archive.test.ts`

| Case | Sort | Stands in | Function | Grounds |
|---|---|---|---|---|
| "answers an archive and a restore that" | moved | `archive-delete.test.ts` (`logic`) | `apps/desktop/src/daemon/archive-delete.ts#archiveTaken`, `#keptRestored` | The archive of an id the store keeps no work item of, and each shape of running sessions that is no `Running`, are `archiveTaken`'s refusals, each before the archive takes the work item. The restore of an id of no work item is the store's answer to the restore of a kept folder, `keptRestored`'s. The archive's refused arm end to end stands in `daemon-archive.test.ts` "names a running chain in the plan, refuses". The restore's stands in the part that stays of the next table's row. |

#### `apps/desktop/test/daemon-archive-panes.test.ts`

| Case | Sort | Stands in | Function | Grounds |
|---|---|---|---|---|
| "refuses an archive that removes the folder, with" | cut | `daemon-archive-panes.test.ts` (`pty`); `archive-delete.test.ts` (`logic`) | `apps/desktop/src/daemon/archive-delete.ts#archivePlanChecked`, `#restorePlanChecked` | The calls hold these refusals: a plan whose stamp is not the archive's; a kept folder the plan does not leave out; a folder git cannot remove, with git's reason; a restore whose stamp is not the plan's; and a restore that names no stamp where the branch moved or is gone. The reason of a locked worktree and that of a folder standing where the worktree comes back are `worktree-archive.ts#readArchive`'s and `#planRestore`'s (G4). What stays has two parts. The first is the archive with a stamp that is not the plan's, refused with the pane still running, the folder on disk and nothing archived. The second is the restore refused where a folder stands at the worktree's path: the folder holds nothing after the refusal, as the case made it, and the work item is still archived with its folder removed. Its title now reads "refuses an archive that removes the folder whose stamp is not the plan's, with the pane running and nothing changed, and a restore whose plan is blocked, with the folder as it stood". |

The cases of *Scope* item 5 for the delete, the archive and the restore that no row names are unchanged. Each passed in its file's run at `e36fd71a` and at `54c03d76` (H2). Those runs are the four files `daemon-work-items-archive-panes.test.ts`, `daemon-work-items-archive.test.ts`, `daemon-archive.test.ts` and `daemon-archive-panes.test.ts`, and the phase changed no line of `daemon-archive.test.ts`.

### Departures from the frame

- **`frame/plan.md` *Alternatives considered*, the second `chosen` row, says that "the cases of *Scope* item 5 pin each moment", the archive plan's check "after each of its two reads" among them. `frame/design.md` G3 holds "the end snapshots written before the second read" in the archive's order, which *Scope* item 5's cases "pin".** Those cases do not pin the second read, at `54c03d76` or at the base. The phase took the second read out of `ArchiveSubject.removing`, keeping the read of the plan without its check. That mutant SURVIVED over `daemon-archive.test.ts`, `daemon-archive-panes.test.ts`, `daemon-work-items-archive.test.ts` and `daemon-work-items-archive-panes.test.ts` at `54c03d76`. The same mutant was written into `daemon-archive.ts` at `e36fd71a`, with those four files at `e36fd71a`, by contract rule 22's worktree way with a scratch index, and 38 tests passed. The first read is pinned: taking it out was red. The rest of the suite was not run with the mutant, so this is a sample and no claim of the whole suite. The delete's second read is pinned, by "reads the loss once more after the sessions ended" and its headless form (*Seen red and mutation*). The phase adds no daemon case for the archive's second read, since the frame moves the part's cases out of the daemon (`gaps.md` *Not done*).

G4's sentence that `losesWork` "has no case that calls it" states the tree at `cb37c8fd`. At `54c03d76` `archive-delete.test.ts` calls it through `lossChecked`. A dated statement, so no fold.

### Seen red and mutation

- **`archive-delete.test.ts` was seen red guard by guard through `agentic mutate`.** The module does not stand before `54c03d76`, so against the old code each case fails at the import and none on its guard. The guards were taken out instead, at `54c03d76`: `agentic mutate src/daemon/archive-delete.ts --cwd <apps/desktop> --tests "node scripts/test-in-electron.mjs test/archive-delete.test.ts --bail=1"` with 63 `--replace` pairs gave `63 mutants, 62 red, 1 SURVIVED`. The mutants took out these clauses:
  - `deleteTaken`: each clause of the fields' check, and the stamp it returns.
  - `lossChecked`: the stamp's check, and its order before the block; the block's check, its reason, and its order before the work; each clause of the unforced check; and the `unreachable` it gives.
  - `untoldSays`: each of its two clauses, and the inclusion it tests.
  - `isRemoval`: its null check, its stamp's type, its list's check, and the type of each kept path.
  - `archiveTaken`: the running check; each clause of the `chain` check and of the `removeFolder` check; the type check of the id and the id the refusal names; the delete under way; each clause of the archived and the archiving check; each clause of the chain's check; the removal it returns; and the running it returns.
  - `archivePlanChecked`: the removable check, the stamp's check, the kept folders' test, and which stray folder it names.
  - `restoreTaken`: each clause of its check and each `undefined` arm, and the rows it returns.
  - `restorePlanChecked`: the blocked check, and each arm of the stamp's check.
  - `keptRestored`: the id its refusal names, its `undefined` test, and the `changed` it gives.
  - Each sentence the module states: `DELETE_FIELDS_SAYS`, `LOSS_CHANGED_SAYS`, `UNFORCED_SAYS`, `SESSION_STARTED_SAYS`, `CHAIN_RUNS`, `ARCHIVE_CHANGED` and `RESTORE_CHANGED`; the archive's three field sentences; the delete under way; the stray folder; and the restore's field sentence.
- **The survivor was `typeof value !== "object" ||` of `isRemoval`, taken out to leave `value === null`.** No input tells the two apart. A value that is neither an object nor null gives an undefined `stamp` and `keep` when it is taken apart, so `isRemoval` answers false either way. It is an equivalent mutant, and no case can fail on it (read).
- **What no mutant took out of `archive-delete.ts`, read against the file at `54c03d76`:**
  - `archiveTaken` reads the id for the delete, the archiving and the chain from the work item it holds, and not from the message. Every case gives both the same id.
  - The `force` and `running` that `deleteTaken` returns, and the `held` that `archiveTaken` returns. Each case compares them whole with `toEqual` (read).
  Every `if`, every clause of each condition and each ternary arm was taken out by a mutant above, and each such mutant but the survivor failed a case of `archive-delete.test.ts`.
- **The subjects' wiring was taken out over the daemon and pane files, which the logic file does not reach.** Each run's `--tests` was `node scripts/test-in-electron.mjs test/daemon-archive.test.ts test/daemon-archive-panes.test.ts test/daemon-work-items-archive.test.ts test/daemon-work-items-archive-panes.test.ts --bail=1`, at `54c03d76`.
  - In `daemon-archive.ts`, these were red: the delete under way read as never; the chain read as never running; `archivePlanChecked` answered as refusing nothing; `restorePlanChecked` answered as refusing nothing; the `done` arm taken out; and the archive's first read taken out.
  - The `done` arm's first run timed out at 300 s. The launcher held it while other worktrees' runs held the machine's slots, so that run gave no verdict. It went red on a second run with `--timeout=900`.
  - In `daemon-archive.ts`, these SURVIVED: the archiving read as never under way; the restore's plan reduced to its `blocked` reason, without the stamp; `restoreTaken` bypassed; the `keptRestored` refusal not thrown; and the archive's second read taken out (*Departures from the frame*).
  - In `daemon-work-items.ts`, these were red: `lossChecked` handed the force as always true; its refusal not thrown; `untoldSays`'s refusal not thrown; the delete's first read taken out; and its second read taken out.
  - In `daemon-work-items.ts`, `deleteTaken` bypassed SURVIVED.
  - Three survivors are arms whose daemon cases this phase moved or cut to calls: the fields of a delete, the restore's stamp, and the kept restore's refusal. The logic cases pin each decision; the subject's handing of each to it is no longer pinned by those four files. The fields of a restore, which the same survivor bypasses, are of another kind: no case at the base sent a restore whose `stamp`, `cols` or `rows` is not the protocol's, so the subject's handing of them was unpinned at the base too (the inspection at `8cc455fb`: the base's four archive files, run over HEAD's source with `restoreTaken` bypassed, pass 38 of 38).
  - The archiving read was not run at the base, so whether a daemon case pinned it before the phase is not known.
- **The daemon's moved and cut cases are moves and cuts, and add no behaviour.** The parts that stay run with what they assert unchanged. They passed before at `e36fd71a` and after at `54c03d76` (H2 and *Runs of the phase*).

### H2: the time of each test file the phase changed (executed)

Each file ran alone with `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`, at `e36fd71a` before the change and at `54c03d76` after it. The time is the reporter's line for the file. The load is `sysctl -n vm.loadavg`'s 1-minute figure, read just before each run. It is a figure only, and no run waited on it. Other worktrees' suites ran on the machine during the runs after. `daemon-archive.test.ts` is unchanged, and ran for the cases of *Scope* item 5 it holds.

| File | Load before | Before, s | Load after | After, s | Ratio |
|---|---|---|---|---|---|
| `daemon-work-items-archive-panes.test.ts` | 2.38 | 5.34 (8 tests) | 15.66 | 6.96 (8 tests) | 1.30 |
| `daemon-work-items-archive.test.ts` | 2.40 | 6.00 (14 tests) | 17.24 | 8.59 (13 tests) | 1.43 |
| `daemon-archive-panes.test.ts` | 2.53 | 2.08 (5 tests) | 18.03 | 3.29 (5 tests) | 1.58 |
| `archive-delete.test.ts` (new) | - | - | 18.31 | 0.004 (20 tests) | - |
| The four files | - | 13.42 | - | 18.84 | 1.40 |
| `daemon-archive.test.ts` (unchanged) | 2.96 | 4.49 (11 tests) | 18.60 | 7.01 (11 tests) | 1.56 |

| Source file | Lines at `e36fd71a` | Lines at `54c03d76` |
|---|---|---|
| `apps/desktop/src/daemon/daemon-work-items.ts` | 655 | 657 |
| `apps/desktop/src/daemon/daemon-archive.ts` | 401 | 381 |
| `apps/desktop/src/daemon/archive-delete.ts` (new) | - | 160 |

The changed files took 1.40 times as long after as before. The unchanged `daemon-archive.test.ts` took 1.56 times as long, and every load after stood more than five times above every load before. The rise follows the load and not the change. These runs show no saving and no loss apart from that, and the phase claims neither. The cuts took calls out of cases that each still start a daemon, so the time of the files is held by the cases they keep.

### Runs of the phase (executed)

Each ran in the launcher's turn, in `apps/desktop`, at `54c03d76`.
- `node apps/desktop/scripts/tests-reading.mjs` over the seven paths `54c03d76` changes named 151 test files: 6 of `logic`, 9 of `process`, 60 of `daemon`, 32 of `pty` and 44 of `app`. The 107 files outside `app` ran together under loads of 14.42 before and 10.38 after: `node scripts/test-in-electron.mjs <107 files>` exited 0, with 107 files and 1,069 tests passed. `citations.test.ts`, `file-sizes.test.ts`, `archive-delete.test.ts`, `daemon-archive.test.ts`, `daemon-archive-panes.test.ts`, `daemon-work-items-archive.test.ts` and `daemon-work-items-archive-panes.test.ts` were among them. The 44 built-app files the listing names did not run (`gaps.md` *Not verified*).
- Each changed or added test file ran alone, before and after (H2), and each passed.
- The three changed `daemon` and `pty` files ran slowed, `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/<file>`. Each passed: `daemon-work-items-archive-panes.test.ts` 8 tests in 11.7 s, `daemon-work-items-archive.test.ts` 13 in 16.6 s, and `daemon-archive-panes.test.ts` 5 in 8.3 s.
- `pnpm run typecheck` exited 0.
- `node apps/desktop/scripts/citations.mjs`, run from the repository's top, exited 0: "Each citation of a unit names a file that declares it."
- At `a47a9011`, which changes two comments: `pnpm run typecheck` exited 0; `node scripts/test-in-electron.mjs test/archive-delete.test.ts test/daemon-work-items-archive.test.ts test/citations.test.ts test/file-sizes.test.ts` exited 0, with 4 files and 57 tests passed; and `node apps/desktop/scripts/citations.mjs` exited 0.
- The broad gate was not run; it is the orchestrator's.
