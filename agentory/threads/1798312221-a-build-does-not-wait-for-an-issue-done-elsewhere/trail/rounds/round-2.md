# Review round 2: 1798312221-a-build-does-not-wait-for-an-issue-done-elsewhere

```aicd
target: af8505587, fixes 38d2e71f5..af8505587
```

`clone` below is a clone of the target in the round's scratch directory, and each command ran in its `apps/desktop`.

## Findings

### 1. A build stands under "Working" while the merge it waits for was given to Owlery and only the person can let it go

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-clients.ts:399`, `apps/desktop/src/shared/line-state.ts:224`, `apps/desktop/src/daemon/chain/pull-request.ts:149`, `docs/product.md:79`, `docs/product.ko.md:79`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round2.test.ts`, its case "a merge given to Owlery that is held"
reopens: round-1#1
```

Why it matters: the four rows of round 1's table now wait for the person, and one part of the class is left. `goesOn` counts a cleared work item as going on where the person chose the merge in Owlery's window. `mergeOwed` then judges whether Owlery makes that merge, and several of its holds end only by a person's act and set neither `personHold` nor `changesHold`. The probe gave `mergeOwed` each hold, put its answer on the pull request as the watch and the lists do, and read both lines:

| What holds the merge | The other work item's own line | The build's line |
|---|---|---|
| A step of its record is left for the person | Cleared | Working |
| Its `routing.md` now gives `Merge` as `the person` | Cleared | Working |
| The base became one of "Branches you merge" | Cleared | Working |
| The pull request is a draft | Cleared | Working |
| The pull request's base was edited on GitHub | Cleared | Working |
| GitHub lists no check `inspection` at the head | Cleared | Working |
| The base's rules allow no merge method | Cleared | Working |
| A heavy decision is unread | Needs you | Working |

The first row is the common one: a step that leaves the machine is the person's by the method, and the merge waits for it. The line of the other work item stays "Cleared" there by the rule of `docs/product.md:79`, which says that a step left for the person changes no state. So neither line stands under "Needs you", the bell counts neither, and the build waits until the person happens to open one of them. The issue asks that a wait nothing on this machine ends is one that waits for the person. The last row is right, since that line says it. Round 1's own fix text shared the error: it said that such a line tells the person where the merge is left to them.

The statements of the fact, a sample found with `git grep -n "gave Owlery the merge\|merge the person's\|Owlery merges"` over the source, `docs/product.md` and the work item's records: the comment of `withLineStates`, `docs/product.md:79` ("whose cleared pull request Owlery merges") with its Korean twin, H1 of `frame/design.md` and the changelog's sentence on "Working".

```text
A cleared work item goes on by its merge only where Owlery can still make that merge.

1. `linedWorkItems` puts an id in `merges` only where the person chose the merge (`mergeChosen`) and the last read
   of the branch found a routing whose `Merge` row answers `Owlery`, the second half of `owesMerge`. Where the
   routing delegates none, `mergeOwed` answers `why: null`, and Owlery makes no merge.
2. `mergeOwed` marks, beside `why`, each hold that only a person's act ends, and the watch stores the mark with
   `held` and drops it wherever it drops `held`.   // NAME NOT IN TREE: the field, for example `heldForPerson`
   Marked: no stored base, another base than the chosen one, a base Owlery never merges into, a draft, a check
   `inspection` that judged nothing, no merge method the rules allow, and a step left (`recordHoldOf`).
   Not marked, since Owlery or GitHub ends it: `gh` gave no facts, the head is not the branch's yet, the body is not
   written yet, a check runs, the base's tip, a run that has not ended, a read that failed, a release that closes,
   a reversal Owlery commits itself, and a merge GitHub took. `personHold` and `changesHold` need no mark, since
   the line itself then waits for the person.
   A check GitHub does not list is not told from one it lists a moment after a push. Say in the code which side it
   is put on, and name the other as a limit.
3. `holdShown` says a hold on the record anew for each list, so it gives the mark anew too: a step the person took
   takes it away in the next list.
4. `goesOn` reads the mark for the cleared line alone. No row of `lineState` reads it, so the other work item's own
   line stays as it is.

Cases: the rows above in `line-state.test.ts` by the mark, each mark in `pull-request-owed.test.ts`, and one daemon
case where a step is left and then taken. `docs/product.md` and its Korean edition, the comment, H1 and the changelog
say "whose merge Owlery makes, with nothing of the person's holding it".
```

### 2. At each merge of the work item a build waits for, the build's line goes under "Needs you" until the hold's next turn starts it

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/shared/line-state.ts:224`, `docs/product.md:79`, `docs/product.ko.md:79`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round2d.test.ts`, its case "the lists around a merge Owlery was given"
regression: round-1#1
```

Why it matters: `withLineStates`, which the fix of round 1's finding 1 changed, counts a work item whose line is `finished` as one that moves only by the person. A merged pull request gives `finished` too, and it is what the build was waiting for. H1 of the frame says that a `finished` line leaves the build to the person, and the fix followed it. The frame takes no account of the time between the read of the merge and the hold's turn, and before the fix the line read "Working" in it.

The probe read every list a client got around a merge that Owlery was given:

| After the answer | The first work item | The build |
|---|---|---|
| 222 ms | Cleared | Working |
| 334 ms | Finished, merged | Needs you, "Build waits for #9" |
| 619 ms | Finished, merged | Working, its chain runs |

The time here is that of a local base and two work items. The turn fetches a remote's base, asks git about every archived work item, and reads GitHub again where its answer is older than 5 minutes, so on a real repository it lasts seconds and longer. In that time the line says that the person is needed, and the bell counts it, at the moment when nothing is. No notification is sent.

A merged pull request needs no mark from the line. Its state is part of `readOf`, so the store's write asks for a turn, and that turn starts the build or marks the issue itself, as one whose merge commit the base does not hold.

```ts
// line-state.ts#withLineStates, goesOn: one whose pull request merged is the hold's to judge, whose next turn starts the build or marks the issue.
return is === "working" || is === "waiting" || chainOf(workItem)?.waits !== undefined || pullRequestOf(workItem)?.state === "merged" || (is === "cleared" && merges.has(id) && pullRequestOf(workItem)?.state === "open");
```

The case "keeps such a build at work while that one goes on" of `line-state.test.ts` takes a row with a merged pull request. The comment above the function, `docs/product.md:79` with its Korean twin and H1 name `finished` as the person's, so each excepts the merged one.

### 3. The first search of an archived work item's branch asks git twice for each record folder, where it asked once

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-prerequisites.ts:469`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round2e.test.ts`, the case "counts git at one turn" of round 1 at this target
regression: round-1#2
recurs: round-1#2
```

Why it matters: the finding shares `issueOf` with round 1's finding 2. The frame leaves the count of git's calls to the build and says no more. The fix keeps a search's answer, and to tell a failed read from a missing file it reads each `routing.md` through `fileReadAt`, which runs `git ls-tree` and then `git show`. So a search that finds nothing kept costs about twice what it did:

| Archived work items | Record folders on each branch | Calls of git at round 1's target | Calls of git in the first turn now |
|---|---|---|---|
| 10 | 1 | 45 | 75 |
| 10 | 10 | 135 | 255 |
| 10 | 30 | 335 | 655 |

The first search is not once in a daemon's life. `changed` lets go of every answer when no chain rests on the hold. A build that starts is such a write, so where one build waits, the turn that starts it finds the kept answers, and the run it starts searches every branch again. The person waits for that read at the start of the build, and at the start of each further phase, since `builtAfter` is asked at each build step.

The close's `answer:` names the 4 calls of `phase-1.md` and that the search is paid once for each commit, and not that the search itself grew.

```ts
// commit-reads.ts: every file a commit holds below a folder, by its path from the worktree's top. It throws git's words where git cannot read the commit.
// NAME NOT IN TREE: filesBelow
export async function filesBelow(worktree: string, commit: string, folder: string): Promise<string[]> {
  return nulPaths(await git(worktree, ["ls-tree", "-r", "-z", "--name-only", commit, "--", `${folder}/`], BRANCH_OUTPUT_BYTES));
}

// issueOf, in the search: one listing tells a missing file from a failed read, so each folder costs one `git show`.
const below = new Set(await filesBelow(repository.folder, at, `${ROOT}/threads`));
for (const path of await filesAt(repository.folder, at, `${ROOT}/threads`)) {
  if (!below.has(`${path}/${ROUTING_FILE}`)) continue;
  const routing = await fileShown(repository.folder, at, `${path}/${ROUTING_FILE}`);   // NAME NOT IN TREE: fileShown, the `git show` of `fileReadAt` alone, which throws where it fails
  if (declaredBranch(routing) === branch) naming.push(path);
}
```

What the replaced lines handle stays: a folder with no `routing.md`, a listing git fails in, and a routing git fails to read, each as now. Two cases of `daemon-prerequisites.test.ts` hold the listing by its exact arguments, which stay those of `filesAt`. The case "asks git of the record folders on an archived work item's branch once" takes one more line, the count of the first search.

## Confirmations

```aicd
confirms: round-1#2
```
What holds: each later turn no longer pays for the record folders. With 10 archived work items it asks git 25 times for one build that waits, with 1, 10 and 30 folders on each branch alike, where round 1 counted 45, 135 and 335. A new commit, a branch that is gone, a branch two folders name, a failed listing and a branch given to other work are each read in the case of `prerequisites-turn.test.ts` that counts the searches, which is red where the answer is not kept. The cost of the first search is finding 3.

```aicd
confirms: round-1#3
```
What holds: the probe of round 1, run again, now reads "#7 was closed on GitHub by the pull request #12 of another repository, `owner/other`, and `origin/main` does not hold it." The query of this target, run once against GitHub on a closed issue of this repository, gave the closer with its repository and no error.

```aicd
confirms: round-1#4
```
What holds: the case "starts by itself, with no client connected" waits at `daemon-issue-done.test.ts:109` for the sentence of the failed fetch. With the read of `fetchFailed` moved out of the loop again, it is red at that wait.

```aicd
confirms: round-1#5
```
What holds: both editions of `docs/architecture.md:544` name the read of whether an issue a build waits for is done.

```aicd
confirms: round-1#6
```
What holds: the changelog names the merge that was taken back and what the person does about it. Its narrowed last sentence is right: `issuePageOf` passes over a merge from before the issue was opened again, and the merge of a work item here ends the wait whatever GitHub gives. The probe of the revert gives what it says.

What matched: whether the change does what the issue asks. The build's start is unchanged by the fixes but for the search, which finds the same issues. The four rows of round 1's table give "Needs you", in the probe of round 1 run again through `withLineStates`. What the second *Done when* item still lacks is finding 1.

What matched: whether what worked before still works. A wait on a work item that itself waits ends and takes no order: `withLineStates` reads each line once from the stored lists, and then marks the builds from those lines alone. The probe gave three work items in each of their six orders and got one answer: the first "Working", the second "Needs you", the third cleared with the merge the person's. The person finds the wait on the second line. A ring stands under "Needs you" by the hold, which marks it from the plans before any line is read, and one the hold did not mark ends too, as "Working".

What matched: the other builds and the machine with no window. A daemon of an earlier build drops both fields at its load, and its list gives a line at work until its first turn. A window of an earlier build groups by the state the daemon sent. A list with neither field gives "Working", as S15 says. The bell counts lines by the state in the lists. `notices.ts#KINDS`, which is what a machine with no window is told by, holds no entry for a build that waits, so neither state raises a notification there, as `trail/phases/phase-2.md` names among its limits.

What matched: whether the tests protect the change. The seam the fixes added between the daemon and the rule of the line is the set of merges `linedWorkItems` hands over. With it left out, "waits for the person where the work item the build waits for is cleared" is red at its last read.

`apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line for a case or a helper of the fix pass. Its lines are those round 1 judged, and they stand.

Cases that drive another program:

- `apps/desktop/test/daemon-issue-done.test.ts` "starts by itself, with no client connected": the answer at line 105 stands on a hold read with the issue open, shown reached by `rests` at line 95; the remote moved away at line 108 stands on the commit judged not held, shown reached by `rests` at line 106; the remote brought back at line 110 stands on a turn whose fetch failed, shown reached by `until` at line 109; the push at line 112 stands on the remote brought back, the case's own act; the reads at lines 114 and 115 stand on the build ended, shown reached by `built` at line 113; the count at line 118 stands on three rest waits passed, shown reached by the pause that measures time on purpose at line 117
- `apps/desktop/test/daemon-wait-word.test.ts` "starts the chain once where the work left in the block merges after the word": the word stands on three issues listed, shown reached by the wait on `waitsFor`; the states and the list read after the word, and the merged answer, stand on one issue left, shown reached by the wait on that list; the last read stands on the chain's end, shown reached by the wait on `atEnd`
- `apps/desktop/test/daemon-wait-word.test.ts` "waits for the person where the work item the build waits for is cleared": the inspection's commit stands on one issue left, shown reached by the wait on `waitsFor`; the build's line stands on the inspection read, shown reached by the wait on `cleared`, which the same list gives; the edit of the store stands on the daemon ended, shown reached by `close`; the last read stands on the next daemon's read of the branch, shown reached by the second wait on `cleared`
- `apps/desktop/test/daemon-prerequisites.test.ts` "builds the second once the first's pull request merged with a merge commit the base holds": the close and the creation stand on the listing held, which names the branch's commit, each shown reached by the wait on `waiting` before it
- `apps/desktop/test/prerequisites-turn.test.ts` "is asked for once a run that read the hold has ended": the list stands on the run's read ended, shown reached by its promise; the archive follows it
- `apps/desktop/test/prerequisites-turn.test.ts` "asks git of the record folders on an archived work item's branch once": each count and each sentence stands on the turn asked for having ended, shown reached by `settled`, before the first read and inside `searches`
- none in `apps/desktop/test/chain-store.test.ts`, `apps/desktop/test/issue-done.test.ts`, `apps/desktop/test/line-state.test.ts`, `apps/desktop/test/prerequisite-hold.test.ts`: functions over given values, with no process

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` unchanged since round 1, whose two lines end the run of a chain whose daemon closed during its holds, which is that run's own loop.

One subject: `apps/desktop/src/daemon/github.ts` unchanged since round 1, whose two lines name one more caller in the header of the calls of `gh`.

One subject: `apps/desktop/test/view-line.test.ts` unchanged since round 1, whose line adds one row to the table of a work item's words on its way back.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The runs on the real path: a build named after #1248 starts, and one named after #2006 rests under "Needs you" | rows 1 and 4 of `gaps.md` | the orchestrator |
| What GitHub gives as the closer where the pull request stands in another repository: no such issue was read | `apps/desktop/src/daemon/issue-done.ts:19` | the orchestrator, by one read of such an issue |
| The whole suite and the repository-wide lint | row 3 of `gaps.md` | the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_round2.test.ts`, "a merge given to Owlery that is held": `mergeOwed`, `mergeTurn`, `holdShown` and `withLineStates` over given values, the merge chosen | the table of finding 1; with nothing holding the merge the build reads "Working" |
| The same file, "waits that lead to waits, in each order" | three work items in six orders: one answer, "Working", "Needs you" and cleared; a ring the hold did not mark and a build that waits for itself: "Working", and the read ends; a merged pull request before the hold's turn: "Needs you"; a list with neither field: "Working" |
| `node scripts/test-in-electron.mjs test/test_tmp_round2d.test.ts`: a daemon, the merge chosen, the stand-in for `gh` answering the merge | the table of finding 2 |
| `node scripts/test-in-electron.mjs test/test_tmp_round2e.test.ts`: the four probes of round 1 at this target | the calls of git of the first turn, 12 with 1 archived work item and 1 record folder, 75 with 10 and 1, 255 with 10 and 10, 655 with 10 and 30, 342 with 10 and 10 and four chains that wait; the revert starts the build; the closer names its repository; the four rows of round 1's finding 1 give "Needs you" |
| The same file again, "counts git at one turn" with a second turn asked for by `readAgain` | the second turn: 7 calls with 1 and 1; 25 with 10 and 1, 10 and 10, and 10 and 30; 112 with 10 and 10 and four chains |
| `agentic mutate src/daemon/daemon-prerequisites.ts --tests "node scripts/test-in-electron.mjs test/daemon-issue-done.test.ts --bail 1 -t S5"`, the read of `fetchFailed` before the loop | red, at the wait for the failed fetch of `daemon-issue-done.test.ts` "starts by itself, with no client connected" |
| `agentic mutate src/daemon/daemon-prerequisites.ts --tests "node scripts/test-in-electron.mjs test/prerequisites-turn.test.ts --bail 1"`, the search's answer not kept | red, "asks git of the record folders on an archived work item's branch once" counts 25 where it expects 0 |
| `agentic mutate src/daemon/daemon-clients.ts --tests "node scripts/test-in-electron.mjs test/daemon-wait-word.test.ts --bail 1 -t H1"`, `merges` not handed to `withLineStates` | red, "waits for the person where the work item the build waits for is cleared" reads "waiting" where it expects "working" |
| `gh api graphql` with `ISSUE_DONE_QUERY` and 5 mentions a page, on issue 1965 of this repository | closed, by the merged pull request 1968 with its commit and `repository`, exit 0 |
