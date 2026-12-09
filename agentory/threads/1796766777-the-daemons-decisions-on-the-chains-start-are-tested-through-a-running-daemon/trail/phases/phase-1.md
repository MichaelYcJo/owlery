# Phase 1: 1796766777-the-daemons-decisions-on-the-chains-start-are-tested-through-a-running-daemon

## What this phase found

The phase started from `17940a09`, which merged the release branch at `3b132ab8` into the work item's branch. `3b132ab8` is #1052's squash merge (`gh pr view 1075` printed `MERGED` at `3b132ab8`), so the two test files #1052 shares with this part were read and changed as #1052 left them. The build commit is `f28c6a8d`. #1052's merge leaves one sentence of the frame stale: `frame/plan.md` *Overlap with the release*, #1052's row, says #1052 "is cleared and waits only for its merge". The phase writes no frame line and names it for the orchestrator to fold. #1052 changed neither `daemon-chain-start.ts` nor the case of `daemon-route-work-item.test.ts` or the row of `daemon-creation-issues.test.ts` this phase sorts.

**The frame holds for phase 1 (read).** *Scope* items 1, 4, 5 and 6 hold for the phase's rows, A2, A3 and A4 hold for the refusal, and H1, H2, H3 and H4 are written below. Item 7 is the design's `## Rule changes`, which the settle applies (`gaps.md` *Not verified*). Each `chosen` row of `frame/plan.md` *Alternatives considered* that phase 1 meets is built as stated: the refusal stands in a module of its own, each read past the first check is a function the refusal calls at the point and in the order `whyNoChain` read it, and the three sentences moved with it. No departure from G5's sort was needed: each wiring mutant that a cut could have let through is red at the commit (H3 below).

### The split

**`apps/desktop/src/daemon/chain-start-refusal.ts` holds the refusal order of the chain's start and the press's refusal.** It exports `whyNoStart`, `pressOffered`, the interfaces `StartReads`, `PressReads`, `RefusedItem` and `RefusedHeld`, and the sentences `DIRECT_NO_CHAIN`, `DIRECT_NO_INSPECTION` and `BATCH_WAITS`. The names and the shapes are a choice under the `left to the build` row on names and values: this phase's subject and test file are their only readers.

- `whyNoStart(workItemId, reads)` gives the first reason that holds, in `whyNoChain`'s order at `17940a09`, or null. Each read is a member of `StartReads`, called where `whyNoChain` called the function it stands for. The record's read and its parse are one member, `record`, since `whyNoChain` parsed the text right after it read it and nothing stood between.
- `pressOffered(held, reads)` gives the offer or the press's refusal: the offer's own sentence, then `DIRECT_NO_INSPECTION`. The directories are read only on the direct route after an offer, as `startInspection` read them.
- The adapter is handed as a value, `StartReads.adapter`, and not as a function: `whyNoChain` read `this.options.roleAdapter` as a value, which starts no process and reads no file.

**`ChainStartSubject` keeps every read, wait, write and start, and hands the reads.** `whyNoChain` keeps its name, its place and its signature, and its body is one call of `whyNoStart` with the subject's reads: the store, `chains`, `WorkItemsSubject.works`, `workItemDirectories`, `standsAt`, `whyNoCommitFrom`, `earlierRecordsSays`, `rootOf`, `readRecordsPlace`, `uncommittedPaths`, `worktreeHead`, `baseReads`, `recordedBase`, `ChainStartUses.chainBase`, `whyNoBase`, `whyTookUnmerged`, `newCommits`, the record and `batchHeld`. `startInspection` keeps the queue, `whyNoRun`'s read, the store's read and the start, and calls `pressOffered` where it checked the offer and the direct route. Each name of H4 keeps its place, name and signature, and `daemon.ts` changes by no line (`git diff --stat 17940a09 f28c6a8d -- apps/desktop/src/daemon/daemon.ts` prints nothing).

**The cut cases took titles that name only the part that stays.** This is a choice under the `left to the build` row on titles. Each keeps its opening words, so H1 and G5 name it the same way.

**No citation names a moved unit at its old place.** `node apps/desktop/scripts/citations.mjs` printed "Each citation of a unit names a file that declares it." at `f28c6a8d` (executed). The citations of `daemon-chain-start.ts#ChainStartSubject.whyNoChain` in `daemon.ts`, `daemon-chain-run.ts`, `route-change.ts`, `shared/protocol.ts`, `daemon-creation-issues.test.ts`, `role-session-cases.ts` and `role-session.test.ts` still name a method that stands and still gives the reason, so they stay, a choice under the `left to the build` row on further places. The header comments of `chain-start-stopped.test.ts` and `daemon-route-work-item.test.ts` now name `chain-start-refusal.ts` and its test file.

### H1: the sorting record of the phase

#### `apps/desktop/test/chain-gate.test.ts`

| Case | Sort | Stands in | Function | Wiring | Grounds |
|---|---|---|---|---|---|
| "refuses a start where the worktree's" | cut | `chain-gate.test.ts` (`daemon`); `chain-start-refusal.test.ts` (`logic`) | `apps/desktop/src/daemon/chain-start-refusal.ts#whyNoStart` | The `Broad gate` key read from the worktree's `config.json` and handed in (`StartReads.broadGate`), and the refusal answered with no session started and nothing written. Read by the part that stays. | The calls hold a key that is absent, null, empty or white space alone, the root's name in the sentence, and a command with blank space round it, which passes. What stays is the absent key end to end: the key read from the file, the answer, no session, no chain stored and no commit. |

#### `apps/desktop/test/chain-start-stopped.test.ts`

| Case | Sort | Stands in | Function | Wiring | Grounds |
|---|---|---|---|---|---|
| "refuses a work item it does" | kept | `chain-start-stopped.test.ts` (`daemon`) | - | `WorkItemsSubject.whyNoRun`'s read in `startChain`, and the store's answer for an id it does not hold. Read by this case. | Two of its three refusals are `whyNoRun`'s, read from the file system, which this part does not move, and the third is the store's. |
| "refuses a work item with no branch" | moved | `chain-start-refusal.test.ts` (`logic`) | `apps/desktop/src/daemon/chain-start-refusal.ts#whyNoStart` | The stored work item, handed whole to every check (`StartReads.workItem`). Read by every refusal and every start this file keeps. | The call "refuses a work item with no branch yet before it reads git" holds the sentence and that no read follows it. |
| "refuses a worktree that is not" | cut | `chain-start-stopped.test.ts` (`daemon`); `chain-start-refusal.test.ts` (`logic`) | `apps/desktop/src/daemon/chain-start-refusal.ts#whyNoStart` | `standsAt`'s read handed to `whyNoCommitFrom`, and its reason wrapped (`StartReads.stands`, `StartReads.whyNoCommit`). Read by the part that stays. | The calls hold each reason wrapped in the sentence, and what each read is handed. What stays is the detached worktree end to end. The merge under way is `standsAt`'s `under` and `whyNoCommitFrom`'s reason, which `worktree-stands.test.ts` (`process`) reads for `MERGE_HEAD` (G4). |
| "refuses a worktree that holds a" | cut | `chain-start-stopped.test.ts` (`daemon`); `chain-start-refusal.test.ts` (`logic`) | `apps/desktop/src/daemon/chain-start-refusal.ts#whyNoStart` | Git's status handed in (`StartReads.uncommitted`), and the directory found handed in as what is inside (`StartReads.directories`). Read by the two parts that stay. | The calls hold a path outside the directory, one inside, a folder whose name only begins with the directory's, the count of the others, and a path under the records root with no directory yet. What stays is a tracked change refused end to end, and the start taken with an untracked file inside the directory. That git's status names an untracked file is `commit-reads.ts#uncommittedPaths`'s, which `commit-reads.test.ts` (`process`) reads (G4). |
| "refuses a work item with no base" | kept | `chain-start-stopped.test.ts` (`daemon`) | - | The stored base, through `ChainStartUses.chainBase`, from a store an older build wrote; and git's count, through `newCommits`. Read by this case alone. | Each arm reads a wiring of its own. The sentences, and a count git could not give, gained their calls in `chain-start-refusal.test.ts`. |
| "refuses a worktree with no records" | cut | `chain-start-stopped.test.ts` (`daemon`); `chain-start-refusal.test.ts` (`logic`) | `apps/desktop/src/daemon/chain-start-refusal.ts#whyNoStart` | `rootOf`'s read (`StartReads.root`), read by the part that stays; and the directories' read (`StartReads.directories`), read by the take of "refuses a worktree that holds a" and by "starts no chain for a work item". | The calls hold no records root before the key is read, and two directories named from the worktree's top before git's status is read. What stays is the worktree with no records root end to end. |
| "refuses a worktree whose records stand" | cut | `chain-start-stopped.test.ts` (`daemon`); `chain-start-refusal.test.ts` (`logic`) | `apps/desktop/src/daemon/chain-start-refusal.ts#whyNoStart` | `earlierRecordsSays` handed in (`StartReads.earlierRecords`). Read by the arm that stays. | The call holds that the earlier form refuses before the records root is read. The arm of the work item's own directory under the earlier root is `records-migration.ts#earlierRecordsSays`'s sentence, which `records-migration.test.ts` (`process`) reads (G4). What stays is a root of the earlier form end to end. |
| "refuses where the adapter does not" | cut | `chain-start-stopped.test.ts` (`daemon`); `chain-start-refusal.test.ts` (`logic`) | `apps/desktop/src/daemon/chain-start-refusal.ts#whyNoStart` | The features of the daemon's own adapter (`StartReads.adapter`), and the record read through its reader, which throws its own words for a link (`StartReads.record`). Read by the two arms that stay. | The calls hold an adapter that lacks one feature and one that lacks both, an open question that parks the work item, and a record's error thrown. What stays is the adapter's arm and the unreadable record's arm end to end, with no session and no chain. |

#### `apps/desktop/test/daemon-route-work-item.test.ts`

| Case | Sort | Stands in | Function | Wiring | Grounds |
|---|---|---|---|---|---|
| "starts no chain for a work item" | cut | `daemon-route-work-item.test.ts` (`daemon`); `chain-start-refusal.test.ts` (`logic`) | `apps/desktop/src/daemon/chain-start-refusal.ts#whyNoStart` | The stored route and the directories handed in, and the refusal thrown from `Daemon#startChain`. Read by the part that stays. | The calls hold the direct route refused where no directory names the branch, with no branch too, and passed over where one does, the directories read only on that route. What stays is the refused start end to end from a work item the form created. |

#### `apps/desktop/test/daemon-new-inspection.test.ts`

| Case | Sort | Stands in | Function | Wiring | Grounds |
|---|---|---|---|---|---|
| "refuses a first inspection on the direct" | kept | `daemon-new-inspection.test.ts` (`daemon`) | `apps/desktop/src/daemon/chain-start-refusal.ts#pressOffered` | The press's `error` to the pressing socket with nothing started, the offer read again after a change of route, and the start. Read by this case alone. | Its refusal gained its call. Its second arm reads the offer and the start after a commit of the route, which only a running daemon shows. |
| "refuses a press on a lapsed inspection" | kept | `daemon-new-inspection.test.ts` (`daemon`) | - | `whyNoRun`'s read in `startInspection`. Read by this case alone. | Its sentence is `daemon-work-items.ts#WorkItemsSubject.whyNoRun`'s, read from the file system, which this part does not move (*Scope*, Out). |

#### `apps/desktop/test/chain-handover-cut.test.ts`

| Case | Sort | Stands in | Function | Wiring | Grounds |
|---|---|---|---|---|---|
| "starts a chain cut during a" | kept | `chain-handover-cut.test.ts` (`daemon`) | - | The newest stored stage handed to the refusal (`StartReads.workItem`), and the draft given to the next fix pass. Read by this case alone. | The exception for a fix pass the daemon's end cut gained its call in `chain-start-refusal.test.ts`. The case reads a second daemon's start of a chain the first one's end cut. |

#### `apps/desktop/test/daemon-creation-issues.test.ts`

| Case | Sort | Stands in | Function | Wiring | Grounds |
|---|---|---|---|---|---|
| "stops the judgment run after a creation from" | kept | `daemon-creation-issues.test.ts` (`daemon`) | - | The stop written after the creation (`startAfterCreation`'s `chainSet`), with nothing else of the work item stopped. Read by this case alone. | Its refusal is the call of `chain-gate.test.ts`'s row. Its fact is the stop the creation's start writes. |

### H3: the mutation account

**The decisions.** Each guard of `whyNoStart` and `pressOffered` was taken out once (executed):

```
agentic mutate <apps/desktop>/src/daemon/chain-start-refusal.ts --cwd <apps/desktop> --tests "node scripts/test-in-electron.mjs test/chain-start-refusal.test.ts --bail=1" (42 --replace pairs)
agentic mutate: 42 mutants, 42 red, 0 SURVIVED, 0 with no verdict (90.1s)
```

The mutants took out, in `whyNoStart`: the guard of a work item the store does not keep; a running chain; a working session; the direct route's test of the route, and its test of the directories; the branch's guard; the stored base branch handed to `stands`; the reason of `whyNoCommit`; the earlier form; the records root; the trim of the key, and an absent key read as a command; the bound of two directories, and their names from the worktree's top; the directory found as what is inside, and `inFolder`'s test; each of the three drafts, and the draft's exception as a whole; the count of the others; the head taken from where the worktree stands; the record of round 1 read where a directory stands, and the `how` it gives; the directory handed to `chainBase`; `whyNoBase`'s reason; the directory's name handed to `whyTookUnmerged`, and its reason; no base commit; a count git could not give; no commit after the base; the adapter's features, and the join of what it lacks; the record read only where a directory stands; each half of the test that a record holds its batch; the batch's open question against any open question; the request's hold; and the open question that parks it. In `pressOffered`: the offer's refusal, the direct route's test of the route, and its test of the directories. This statement covers `chain-start-refusal.test.ts` alone, the one file the mutants ran.

**The orders of G3 whose method the phase changed (executed).** `whyNoChain`'s reads are now taken in `whyNoStart`, so G3's mutants of O3 and O4 were written into the reads `whyNoChain` hands, and O1 into `beginChain` and O9 into the constructor, as G3 wrote them. One call ran the four over `chain-start.test.ts` and `chain-start-stopped.test.ts`, with `--bail=1`, at `f28c6a8d`, and printed `agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (433.8s)`. The command prints no case name, so this record says each of O1, O3, O4 and O9 is red over those two files together, and not which case failed. G3's mutants of O5, O6 and O7 were written into `whyNoStart`, O6 and O7 with the count of reads unchanged, and one call ran them over `chain-start-refusal.test.ts`, which printed `3 mutants, 3 red`. So O5, O6 and O7, which G3 found unpinned at the base, are pinned in `logic` at `f28c6a8d`. No daemon case pins them. O2, O8 and O11 stand in methods the phase did not change and were not run again. The lines for #1074 are in the crafter's scratch folder.

**The wiring (executed).** For each wiring the phase's rows name, one mutant handed the decision a wrong read, or dropped what the subject does with its result. The same 19 ran at the base and at the commit, each written in the form that code holds, over the six daemon files of the phase's rows: `chain-gate.test.ts`, `chain-start-stopped.test.ts`, `daemon-route-work-item.test.ts`, `daemon-new-inspection.test.ts`, `chain-handover-cut.test.ts` and `daemon-creation-issues.test.ts`, with `--bail=1`. The base run was in a `git clone --no-local` of `17940a09` under the crafter's scratch folder, with the worktree's two `node_modules` folders linked in, and `git status` of the clone named only those two links after it. The commit run was in the worktree at `f28c6a8d`.

| # | Wiring, and the row that names it | At `17940a09` | At `f28c6a8d` |
|---|---|---|---|
| 1 | The refusal thrown from `beginChain`, so the client is answered with nothing started (every refusal) | red | red |
| 2 | The `Broad gate` key read from `config.json` ("refuses a start where the worktree's") | red | red |
| 3 | `whyNoCommitFrom`'s reason over `standsAt`'s read ("refuses a worktree that is not") | red | red |
| 4 | Git's status ("refuses a worktree that holds a") | red | red |
| 5 | The directories read, as what is inside and as the two directories' count ("refuses a worktree that holds a", "refuses a worktree with no records") | red | red |
| 6 | The stored base, through `chainBase` ("refuses a work item with no base") | red | red |
| 7 | Git's count, through `newCommits` ("refuses a work item with no base") | red | red |
| 8 | The stored work item's branch ("refuses a work item with no branch") | red | red |
| 9 | `rootOf`'s read ("refuses a worktree with no records") | red | red |
| 10 | `earlierRecordsSays` ("refuses a worktree whose records stand") | red | red |
| 11 | The adapter's features ("refuses where the adapter does not") | red | red |
| 12 | The record read through its reader ("refuses where the adapter does not") | red | red |
| 13 | The stored route ("starts no chain for a work item") | red | red |
| 14 | The directories the press reads on the direct route ("refuses a first inspection on the direct") | red | red |
| 15 | The offer the lists carry ("refuses a first inspection on the direct", and the refusals of the first case of `daemon-new-inspection.test.ts`) | red | red |
| 16 | The newest stored stage ("starts a chain cut during a") | red | red |
| 17 | The stop written after a creation's refused start ("stops the judgment run after a creation from") | red | red |
| 18 | `whyNoRun`'s reason in `startInspection` ("refuses a press on a lapsed inspection") | red | red |
| 19 | `whyNoRun`'s reason in `startChain` ("refuses a work item it does") | red | red |

Both calls printed `agentic mutate: 19 mutants, 19 red, 0 SURVIVED, 0 with no verdict`, in 391.2 s at the base and 1,399.5 s at the commit. Two 1-minute loads read during the commit run were 22.47 and 52.44. So no wiring was red at the base and surviving at the commit, and no case needed to come back. No wiring survived at both either, so the phase adds no place to #1074 from these. The command prints no case name, so this record does not say which case of the six files failed for each mutant. Mutant 5 differs between the two forms: at the base it emptied the directories of the records' checks alone, and at the commit it empties the one read both the direct route's check and the records' checks call. Mutants 8, 13 and 16 hand the refusal a stored work item with its branch, its route or its chain taken out, since at the commit each is a member of the one item `StartReads.workItem` hands.

**The guards no mutant took out.** These are the text of each sentence, the three exported sentences among them, and the value `pressOffered` returns where it takes the press. Each case compares them with `toEqual` or `toBe` against the whole value, and no mutant ran against them, so this record claims nothing about them beyond those comparisons (read).

### H2: the time of each test file the phase changed or reads (executed)

Each file ran alone, with `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`. The time is the launcher's report line for the file's layer. The load is the 1-minute figure of `sysctl -n vm.loadavg`, read just before each run, and the wait is the seconds the launcher printed that the run waited for the machine's slots, a dash where it printed none. The before runs were at `17940a09` before any edit. The after runs were at `f28c6a8d`, after the mutation runs, while other worktrees' suites loaded the machine to about twice the before loads and more. The last three files and `chain-start.test.ts` were not changed: they hold the cases G3 and G5 name as kept, and ran as the before and after of those cases.

| File | Load before | Wait | Before, s | Load after | Wait | After, s |
|---|---|---|---|---|---|---|
| `chain-gate.test.ts` | 11.81 | - | 84.3 | 43.19 | 20 | 97.2 |
| `chain-start-stopped.test.ts` | 24.79 | - | 58.3 | 52.68 | 34 | 94.9 |
| `daemon-route-work-item.test.ts` | 33.51 | 26 | 3.8 | 66.51 | 6 | 10.3 |
| `daemon-new-inspection.test.ts` | 26.48 | - | 14.5 | 56.19 | 5 | 19.3 |
| `chain-start-refusal.test.ts` (new) | - | - | - | 39.26 | - | 0.4 |
| `chain-start.test.ts` | 21.96 | - | 41.2 | 39.26 | - | 53.0 |
| `chain-handover-cut.test.ts` | 14.38 | - | 18.9 | 26.24 | - | 20.5 |
| `daemon-creation-issues.test.ts` | 13.21 | - | 9.3 | 20.01 | - | 9.2 |

| Source file | Lines at `17940a09` | Lines at `f28c6a8d` |
|---|---|---|
| `apps/desktop/src/daemon/daemon-chain-start.ts` | 658 | 593 |
| `apps/desktop/src/daemon/chain-start-refusal.ts` (new) | - | 212 |

`chain-start-stopped.test.ts` went from 19 cases to 18, and the other changed files kept their counts. Each changed file's after run took longer than its before run, at two to four times the load, and of the unchanged files `chain-start.test.ts` grew by 29 % the same way. So the phase shows no saving apart from the spread between runs, and claims none. The cuts take refused starts out of bodies, and each refused start is one message and its answer, so a saving under a calm machine would be small.

### Runs of the phase (executed)

Each ran in the launcher's turn, in `apps/desktop`, at `f28c6a8d` unless the line says otherwise.

- Each test file the phase changed ran alone before, at `17940a09`, and after, at `f28c6a8d` (H2). Each passed. So did `chain-start.test.ts`, `chain-handover-cut.test.ts` and `daemon-creation-issues.test.ts`, which hold the cases G3 names as pinning and the rows G5 sorts `kept`, with what they assert unchanged: the phase changed no line of them.
- `node apps/desktop/scripts/tests-reading.mjs` over the seven paths the phase changed listed 151 test files: 6 of `logic`, 9 of `process`, 60 of `daemon`, 32 of `pty` and 44 of `app`. The run took the 107 files outside `app`, with `layers.test.ts` and `reach-guard.test.ts` added, since both read every file of `apps/desktop/test/`, where the phase added one. The command was `node scripts/test-in-electron.mjs <109 files>`, and it exited 0 with 109 files and 1,082 tests passed, at a load of 16.88 before and 75.68 after. `chain-start-refusal.test.ts`, every file of the phase's rows, `chain-start.test.ts`, `citations.test.ts` and `file-sizes.test.ts` are among them. The 44 built-app files did not run (`gaps.md` *Not verified*).
- `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/<file>` passed for each changed `daemon` file: `chain-gate.test.ts` ran 19 tests in 141.4 s, `chain-start-stopped.test.ts` 18 in 120.1 s, `daemon-route-work-item.test.ts` 11 in 11.6 s and `daemon-new-inspection.test.ts` 6 in 78.8 s. The phase changed no `pty` file. `chain-start-refusal.test.ts` is of `logic`, which the slowed run does not slow.
- `pnpm run typecheck` in `apps/desktop` exited 0 at `f28c6a8d`'s tree. No lint or format command is configured.
- `node apps/desktop/scripts/citations.mjs`, from the repository's top, exited 0 at `f28c6a8d`.
- The broad gate was not run. It is the orchestrator's.
