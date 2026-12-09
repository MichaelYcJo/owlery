# Phase 2: 1796766768-the-daemons-decisions-on-the-persons-git-and-line-comments-are-tested-through-a-running-daemon

## What this phase found

The phase started from `3d156f9f`, phase 1's last commit. Its build commits are `7beffa4f` and `0f55004a`. The closing read of the range found the docstring of `sendLineComments` wrapped past the line width, and `4cb72746` rewraps it and changes no other line. `pnpm run typecheck` and `node apps/desktop/scripts/citations.mjs` exited 0 at `4cb72746`, and no test file ran there; every run below names its own commit.

**The frame holds, with the departures below (read).** *Scope* items 2 to 5 hold for what the phase built, and so do A2 to A9, H1, H2 and H3. Every `chosen` row of `frame/plan.md` *Alternatives considered* is built as stated. G5's four sorts hold at the bodies: no body overturned a sort. One sentence of G5's grounds is contradicted by a run. That sentence and the other departures are in *Departures from the frame* below.

### The split

**`apps/desktop/src/daemon/comment-send.ts` holds the send's decisions, and `LineCommentsSubject` calls them where it read before.** `sendRefused` decides why a send is refused before the worktree's turn. `runsSays` decides what runs, and the subject calls it again inside the turn. `nextBatch` gives the next batch's number from the paths the head's comments folder holds. The nine sentences moved there unchanged, as *Scope* item 2 names them: `NOTHING_PENDING`, `CHAIN_RUNS`, `SESSION_WORKS`, `NO_RECORDS`, `DIRECT_ROUTE`, `paneStageSays`, `looseSays`, `noFixPassSays` and `batchOpenSays`. `daemon-line-comments.test.ts` and `line-comments-view.test.ts` import them from the new module.

**`sendRefused` is one async decision that takes each read as a function, and calls the reads in the order the subject read them (a choice under the `left to the build` row on the functions' shape).** The reads are what runs, the directory, `whyNoCommit`, the paths no commit holds, the head, the workflow at the head and the batches the head holds open. Before the split each read ran only after the checks before it passed: git was read only after what runs passed, the paths only after `whyNoCommit` passed, and the batches only after the workflow's check. The reads as functions keep that. The logic cases note each read and its arguments, and assert where each refusal stops reading. The catch of `WorkflowRefusal` and `ChainStop` moved with the checks it answers. The pending check moved in as the first refusal, read as a count, and it reads nothing, as it read nothing before.

**`whyNoSend` is gone, and `whyRunsNow` became `runsReads`.** `whyNoSend`'s checks are `sendRefused`'s. `whyRunsNow` returned a sentence, and it now returns the four reads of what runs as functions, which `runsSays` reads both before the turn, through `sendReads`, and in the turn. The new name says what the method returns. `sendReads` is a new private method that hands `sendRefused` the subject's reads. No other module reads either method (they are private).

**The subject still reads the directory a second time after `sendRefused`, and refuses with `NO_RECORDS` where it is gone.** That check stood in `sendLineComments` before the split, after `whyNoSend`, and the phase kept it in place.

**Two cut cases kept their titles, and one changed (a choice under the `left to the build` row on titles).** "refuses a send with the daemon's sentence and keeps the comments pending, for each cause the work item's state gives: no comment, no records, a change or an untracked file outside the directory, a worktree off its branch or in a merge, ..." now reads "..., for each read the daemon hands the send's decision: no comment, no records, an untracked file outside the directory, a worktree off its branch, a broad gate that waits for its turn, and an open batch". "refuses a send while the work item's chain runs and while a session of it works" now reads "refuses a send while a session of the work item works". "refuses a send of a work item on the direct route, which keeps no records, with the route's own sentence" keeps its title, which names only what stays.

### H1: the sorting record of the part

#### `apps/desktop/test/daemon-line-comments.test.ts`

| Case | Sort | Stands in | Function | Grounds |
|---|---|---|---|---|
| "refuses a send with the daemon's sentence" | cut | `daemon-line-comments.test.ts` (`daemon`); `comment-send.test.ts` (`logic`) | `apps/desktop/src/daemon/comment-send.ts#sendRefused`, `#nextBatch` | The calls hold each value of each read: the changed file beside a file of the directory's own, which only the decision's filter of the directory tells apart; a merge under way, another answer of `whyNoCommit`; and the batch's number from the record names a head holds. What stays reads each read once, end to end: none pending (the store's comments), no records (the directory), the stray file outside the directory (the paths no commit holds), the worktree off its branch (`whyNoCommit`), the broad gate's turn (`paneStageOf`) and the open batch (`batchesOwed`). The take back after the hook's refusal (O5), the comments kept (O6), and the commit of batch 2 with its subject and path stay as they stood. |
| "refuses a send while the work item's chain" | cut | `daemon-line-comments.test.ts` (`daemon`); `comment-send.test.ts` (`logic`) | `apps/desktop/src/daemon/comment-send.ts#runsSays` | The call holds the chain's refusal and its order among what runs. What stays is the session's hold, read from a headless session the daemon started. The chain's member of what runs is read inside the turn by "reads what runs again in the worktree's turn" (O1), and that case went red at `0f55004a` where the chain's read was handed as a constant (H3). |
| "refuses a send of a work item on the direct" | cut | `daemon-line-comments.test.ts` (`daemon`); `comment-send.test.ts` (`logic`) | `apps/desktop/src/daemon/comment-send.ts#sendRefused` | The call holds the route's sentence against the sentence of no records, for no directory and for no branch. What stays is the second daemon's refusal with the route's sentence, which reads the stored route the first daemon wrote. Its first refusal, with no records, is held by the part that stays of "refuses a send with the daemon's sentence". |
| "refuses a send where the work item's workflow" | kept | `daemon-line-comments.test.ts` (`daemon`) | - | The arm end to end in which the workflow read at the head through `workflowOf` refuses the send. Its sentence is also a call. |

### Departures from the frame

- **`frame/design.md` G5's grounds for "refuses a send while the work item's chain" say that the read of what runs before the turn "keeps no case of its own".** For the chain's member alone, that holds: the read in the turn gives the same sentence. For the read before the turn as a whole, a run says otherwise. Two runs replaced the whole read before the turn and left the read in the turn: at `3d156f9f`, the check taken out, and at `0f55004a`, the four reads handed as constants. In each run, "keeps an archived work item's comments through its restore" failed, and no other case did. Each run was one `agentic mutate` with every case run. That case is no row of this class, and it pins the order: an archived work item is refused with the work items' sentence before the send reads its records, and without the read before the turn it is refused for having no records. The phase kept that case unchanged.
- **`frame/design.md` *Removes* names `LineCommentsSubject.whyNoSend`, `#LineCommentsSubject.whyRunsNow` and `#LineCommentsSubject.sendLineComments`.** `whyNoSend` is gone. `whyRunsNow` stands renamed to `runsReads`, and returns reads where it returned a sentence. `sendLineComments` stands, and its batch's number is `nextBatch`'s. The row's second sentence, "The subject keeps each read, the turn and their place", holds. As in phase 1, the coordinate column names the methods where the checks stood, and not methods that are gone.
- **`frame/plan.md` phase 2's *Verified by* cell names `comment-batch.test.ts` among the files to run.** `node apps/desktop/scripts/tests-reading.mjs` over the phase's five paths did not name it, since nothing it imports changed. The phase ran it beside the listed files, since the cell names it.
- **`frame/design.md` G3's row O7 says one run does not show that its case fails each time.** This phase's three runs of the O7 mutant at `0f55004a`, each with every case run, each failed "takes a send and an edit of one work item from two windows" and no other case (H3). Three runs show red three times out of three, at loads above 37, and no more.

### Seen red and mutation (H3)

- **`comment-send.test.ts` was seen red case by case through `agentic mutate`.** The module does not exist before `7beffa4f`, so against the old code every case fails at the import. Each guard was taken out once instead: `agentic mutate src/daemon/comment-send.ts --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/comment-send.test.ts --bail=1"` with 31 `--replace` pairs at `7beffa4f`: `31 mutants, 31 red, 0 SURVIVED, 0 with no verdict`. `0f55004a` changed no line of `comment-send.ts` or its test file.
  - In `runsSays`, the mutants take out the archive's refusal, the chain's, the session's and the stage's, and swap the gate's sentence for the round's.
  - In `sendRefused`, they take out the pending check, the refusal for what runs, each half of the check of the directory and the branch, the direct route's sentence, `whyNoCommit`'s refusal and its period, the filter of the directory's own paths, and the path of the directory made relative. They also take out the loose refusal, the workflow's check, the open batch's refusal, and each class the catch answers. They rethrow nothing, hand the workflow no read, and hand `batchesOwed` the absolute directory and `whyNoCommit` another branch. Three move a read out of its order: the directory before what runs, the paths before `whyNoCommit`, and the head after the batches.
  - In `looseSays`, the count's threshold and its number.
  - In `nextBatch`, the floor, the step, and the name read without `basename`.
- **No guard of the decisions survived.** `kind === "fix-pass"` swapped for `kind === "round"` was not run. No skeleton of `protocol-skeletons.ts#SKELETONS` holds one of the two stages without the other (read), so that mutant could not fail a case.
- **The wiring mutants of the subject ran at the phase's base and at its commit, over `daemon-line-comments.test.ts`** (A9). Each run was `agentic mutate src/daemon/daemon-line-comments.ts --cwd apps/desktop --timeout 400 --tests "node scripts/test-in-electron.mjs test/daemon-line-comments.test.ts --bail=1"`.
  - At `3d156f9f`, on the code and the cases before the split, there were 18 mutants: `18 red, 0 SURVIVED`.
  - At `0f55004a` there were 21, each the same read or effect at its new place, with three more: the count of pending comments handed to `sendRefused`, the throw of its refusal, and O6. The result was `20 red, 0 SURVIVED, 1 with no verdict`. The mutant with no verdict handed the read of what runs before the turn as constants, and it timed out at 400 s with the machine's 1-minute load near 60. It ran again alone with every case run and a bound of 900 s, under a 1-minute load of 59.11: red in 40.2 s, on "keeps an archived work item's comments through its restore", as at the base.
  - No mutant survived at either commit, so no case came back and nothing goes to #1074. No file of survivors was written.
  - The mutants: the comments read handed as none; the directory handed as a constant; `whyNoCommit`, the paths no commit holds, the pane's stage, the batches open, the workflow, the chain's member and the session's member each handed as their idle value; `whyNoRun` handed as null; the stored route handed as none; the read of what runs before the turn handed as constants, and at the base taken out; the record's write, the take back of the record (O5), and the comments let go, each taken out; the batch's number from no paths; the commit's subject of batch 1; and the read of what runs inside the turn taken out (O1).
- **The orders G3 names, at `0f55004a`:**
  - O1 (the read of what runs inside the turn taken out), O5 (the take back taken out) and O6 (the comments let go before the turn) were each red in the batch above.
  - O4 (the git acts' turn run at once) was red over `daemon-hand-git.test.ts` and `daemon-hand-git-pane.test.ts`: `agentic mutate src/daemon/daemon-hand-git.ts ... --bail=1`, `red`. This phase changed neither file.
  - O7 (each message of a work item's comments run at once) was red in three runs of three, as above.
  - The batch records each mutant's verdict and not the case that failed it, so this record ties O1, O5 and O6 to no case of their own beyond G3's.
- **The daemon's cut cases add no behaviour.** The parts that stay run with what they assert unchanged. They passed before at `3d156f9f` and after at `0f55004a` (H2). The whole file also passed at `7beffa4f`, over the new source and before any case was cut: `node scripts/test-in-electron.mjs test/comment-send.test.ts test/daemon-line-comments.test.ts test/line-comment-spans.test.ts`, 27 tests passed.

### H2: the time of each test file the phase changed (executed)

Each file ran alone, with `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`, at `3d156f9f` before the change and at `0f55004a` after it. The time is the reporter's line for the file. The load is `sysctl -n vm.loadavg`'s 1-minute figure, read just before each run, a figure only. Other worktrees' runs held the machine near a load of 40 to 60 through the runs after.

| File | Load before | Before, s | Load after | After, s | Ratio |
|---|---|---|---|---|---|
| `daemon-line-comments.test.ts` | 12.57 | 11.9 | 44.76 | 14.3 | 1.20 |
| `comment-send.test.ts` (new) | - | - | 38.68 | 1.2 | - |
| `line-comments-view.test.ts` | - | - | - | - | - |

`line-comments-view.test.ts` changed its import alone. It is a built-app file, the broad gate's, and the phase ran it at neither commit.

| Source file | Lines at `3d156f9f` | Lines at `0f55004a` |
|---|---|---|
| `apps/desktop/src/daemon/daemon-line-comments.ts` | 392 | 334 |
| `apps/desktop/src/daemon/comment-send.ts` (new) | - | 141 |

The daemon file took 2.4 s longer after than before, under a load more than three times as high. That stands inside what the loads can explain and says nothing of a saving, so the phase claims none. What the cut takes out of the daemon file is the chain's world, daemon and chain of "refuses a send while the work item's chain", and four sends: the changed file beside the directory's own, the merge, and the first refusal of the direct route's case.

### Runs of the phase (executed)

Each ran in the launcher's turn, in `apps/desktop`, at `0f55004a` unless it says otherwise.
- `node apps/desktop/scripts/tests-reading.mjs` over the five paths the phase changed names 152 test files: 7 of `logic`, 9 of `process`, 60 of `daemon`, 32 of `pty` and 44 of `app`. The 108 files outside `app`, with `comment-batch.test.ts`, ran together: `node scripts/test-in-electron.mjs <109 files>`, exit 0, 109 files and 1,072 tests passed, under loads of 43.19 before and 51.19 after. `comment-send.test.ts`, `daemon-line-comments.test.ts`, `citations.test.ts` and `file-sizes.test.ts` are among them. The 44 built-app files did not run, `line-comments-view.test.ts` among them (`gaps.md` *Not verified*).
- Each changed or added test file alone, before and after (H2): each passed.
- `daemon-line-comments.test.ts` slowed, `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-line-comments.test.ts`: 13 tests in 34.9 s, passed.
- `pnpm run typecheck` in `apps/desktop` exited 0 on the tree `0f55004a` committed.
- `node apps/desktop/scripts/citations.mjs`, run from the repository's top, exited 0: "Each citation of a unit names a file that declares it." No run showed it red against a citation of a unit the phase moved.
- The broad gate was not run; it is the orchestrator's.

### `## Rule changes`

The phase changed no line of the policy documents. `frame/design.md` `## Rule changes` holds the two operations that add `apps/desktop/test/comment-send.test.ts` to the `check:` line of the rule opening **Line comments wait as pending until the person sends them**, for the settle.
