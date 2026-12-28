# Review round 1: 1798312224-work-merged-by-hand-reads-as-it-is

```aicd
target: aac0fbff11dc37bd911e505404359d9d6f0b19ef against origin/release/next
```

The diff holds phases 1 and 2 of the frame. Phase 3 is another pull request (`frame/plan.md` *Judgments of the run*), so *Scope* items 5 and 6, S17 to S26, S29 and H2 were not held against this target. `<scratch>` below is this round's scratch folder, and each command ran in `apps/desktop` of a clone there at the target.

## Findings

### 1. After a restart, the line of merged work counts a commit of the records alone, where the branch holds the records' directory no more

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/since-merge.ts:94`, `apps/desktop/test/daemon-since-merge.test.ts:65`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_probe.test.ts -t "P1"`; read `docs/product.md:133`
```

Why it matters: the same branch reads "Merged" in one run of the daemon and "Merged, 1 commit since" in the next, and nothing beside the number says that it is wrong. S10 of `frame/design.md` promises that commits of the records alone are not counted, `docs/product.md:133` and its Korean edition say so, and so does `changelog.md`.

The count leaves the records out by their directory. Once the worktree holds no `routing.md` that names the branch, `at.directory` is null, and the subject then takes the directory of its own last reading. A daemon that starts has no last reading, so it counts with no directory and takes the records' commits for code. The phase record gives "the directory last read by" as the answer to this state, and it answers it only until the daemon ends. No record names the limit.

How a person comes to it, as the probe ran it: the pull request merges by a merge commit, the person reverses a decision after it, which commits `decisions.md` alone, the release's settle takes the directory off the base, the branch merges the base, and the daemon starts again, as at an update of the app. A squash keeps the directory through the first merge of a base that was settled already, so there it should take a branch that merged the base once before the settle and once after, which was not run. The probe with a squash settled before the first merge gave "Merged".

The mend below asks the merged head for the directory once, where the daemon has no earlier reading. It was run in the clone: the probe then gave no count after the restart, and the cases of `since-merge.test.ts` and `daemon-since-merge.test.ts` passed but one. That one, "are read once the store holds the merge", lists the git commands of the first reading in a world with no records, so its list at line 105 gains the read of the merged head. The case at line 65 is where a restart belongs: close the daemon after the settle and read again.

```ts
import { branchRecord } from "./branch-record";

/** How long the read of the records' directory at the merged head waits for git, in milliseconds. */
const DIRECTORY_READ_MS = 30_000;

/** The directory of the work item's records as the merged head holds it, by the `routing.md` there that names the branch, or null where the clone does not hold that head, and where none or more than one does. */
async function directoryMerged(repo: string, branch: string | null, merged: string): Promise<string | null> {
  if (branch === null || (await commitsNamed(repo, [merged])).get(merged) == null) return null;
  return (await branchRecord({ repo, branch }, [], AbortSignal.timeout(DIRECTORY_READ_MS), merged))?.directory ?? null;
}

// In SinceMergeSubject.read, from `const directory` on, inside the `try`, so a git that fails keeps `kept`:
      // A directory that is found no more, as once a settle took it off the base and the branch took the base in, leaves the commits it held what they were. A daemon that starts then has no earlier reading, and asks the merged head.
      const directory = at.directory ?? (kept === null ? await directoryMerged(repository.folder, item.branch, head) : kept.directory);
      const by = JSON.stringify([at.head, at.base, directory, head, pushed, mergeCommit, base]);
      const now = this.now();
      if (kept?.by === by && (kept.commits !== null || now - kept.at < UNKNOWN_REST_MS)) return kept;
```

```aicd
verdict: fixed 5d914047f
answer: Not by the record's mend. That mend asks the merged head for the directory, and still counts the records' commits after a restart where the merged head holds no directory, where its routing names an earlier name of the branch, and where the clone lacks that head as the daemon starts. The count now keeps no directory from an earlier read: where the head tells none, it leaves out each commit that changes nothing outside `agentory/threads/`, so a daemon that starts answers as the one before it did, with no further process of git. What the replaced lines handled: the directory the head tells (kept: the first half of "leave out the commits of the records alone" in `apps/desktop/test/daemon-since-merge.test.ts`); a directory known earlier in that daemon and found no more (kept: the same case, after the settle); that state's count of a commit of another work item's records alone (dropped, since a daemon that starts cannot tell whose they were, and such a commit holds no code; "leaves out a commit of the records alone" in `apps/desktop/test/since-merge.test.ts`); no directory ever known, where each commit of records counted (dropped, for the same reason, the same case). The class, read from what `sinceMerge` is handed and what `SinceMergeReading` holds: the stored pull request and the commit the work item starts from stand in the store; the head and the stored base are read at each pass; an unknown count and one kept over a failed git are read again; an archived work item is not read, and a restored one is read as at a start. One input still gives another number after a restart, the remote's branch of the base where the stored base is a local one that stayed. Both numbers are true of the pull request the view names, `changelog.md` names the state and now the restart too, and ending it would cost three processes a minute for each such work item, so it stays. Red: the restart's line against the code before the fix by `agentic red --from fdf1b2859`, and the breaks of `directory ?? THREADS`, of the directory in what the count is read by, and of the directory `daemon-reads.ts` hands on by `agentic mutate`; the last one survived until `8050926b8` added the commit of another work item's records to the daemon's case. Two sentences of `trail/phases/phase-2.md` are of their own commit and no more of HEAD: that the count keeps the directory it was last read by, and the break of `at.directory ?? kept?.directory ?? null`. Cases that drive another program: none in `apps/desktop/test/since-merge.test.ts`: git, run to its end; `apps/desktop/test/daemon-since-merge.test.ts`: in the changed case of the records, the daemon in the case's own process, each read awaited to its `done` and the close awaited before the next start
location: `apps/desktop/src/daemon/since-merge.ts`, `apps/desktop/src/daemon/daemon-reads.ts`, `apps/desktop/test/since-merge.test.ts`, `apps/desktop/test/daemon-since-merge.test.ts`
```

### 2. The case that counts the git of a pass fails where the daemon's look for a pull request is late

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/daemon-since-merge.test.ts:89`, `apps/desktop/test/daemon-since-merge.test.ts:97`
evidence: executed `PROBE_DELAY=600 node scripts/test-in-electron.mjs test/daemon-since-merge.test.ts`
```

Why it matters: the case "are read once the store holds the merge" stores the pull request as closed, and a work item with a closed one is looked for (`pull-request-find.ts#lookedFor`). So the daemon runs `git remote` and one `git for-each-ref` for that look as it starts, in its own time. The case then reads the commands of its first pass and expects `for-each-ref` alone. It holds only while the look has ended by then. With the look's first git 600 ms late, the first `passed()` gave three commands and the case failed at line 97. The suite's own load can do the same on a runner.

The mend waits for the look's last git before the first pass. It passed in the clone with no delay and with one of 1,000 ms.

```ts
import { until } from "./waits";

    const watched = watchedGit(copy.base);
    const { d, c } = await started(copy);
    // The daemon looks for the pull request of a work item that stores a closed one as it starts, and this is the last git of that look.
    await until(() => watched.noted().some((line) => line.includes("%(upstream:remoteref)")) || undefined, "the last git of the look for a pull request");
```

```aicd
verdict: fixed 5d914047f
answer: The case waits for the look's last git, and then for one whole pass, so neither the look nor what is left of the first pass falls into a count. It passed with the look's first git 1,500 ms late, by a wait put before `git remote` in `pull-request-find.ts#branchRefs`, and with `OWLERY_TEST_SLOW=1`. The other cases this work adds, listed by a search of its test diff for `watchedGit(`, `traced(`, `noted()` and `calls()`: `since-merge.test.ts` counts the git of functions the case calls itself, with no daemon beside them, and `merged-of-branch.test.ts` the calls of `gh` of one function; no other case it adds counts a program's calls. Cases that drive another program: `apps/desktop/test/daemon-since-merge.test.ts` "are read once the store holds the merge": the first counted pass stands on the look for a pull request having ended and on no pass under way, shown reached by the wait for the look's last git and by the `done` of the pass after it; each later count stands on its own pass, shown reached by that pass's `done`
```

### 3. The pull request's body will say that this build commits in the worktree of merged work, which it does not

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798312224-work-merged-by-hand-reads-as-it-is/frame/plan.md:51`
evidence: executed `git grep -n -F "question with no ruling" aac0fbff1 -- agentory/threads/1798312224-work-merged-by-hand-reads-as-it-is/frame/plan.md`; read `agentory/threads/1798312224-work-merged-by-hand-reads-as-it-is/changelog.md:39`
```

Why it matters: *Operational impact* is copied into the body, and its second bullet says "At the first start of this build a merged work item that is not archived gets a commit in its worktree where its record holds a question with no ruling." That is phase 3. The run cut the work into two pull requests after phase 2, and this one writes no commit. Who merges it reads of an effect it does not have, beside a changelog that says a question "is not yet kept for you as a step". The search also prints line 17, a `chosen` row of phase 3, which stands.

```markdown
- Phase 3, which merges in a pull request of its own, has a merged work item that is not archived get a commit in its worktree at the first start of that build, where its record holds a question with no ruling. Phases 1 and 2 write nothing in a worktree.
```

```aicd
verdict: fixed b4b25c8d7
answer: The bullet says that phase 3 writes the commit, in a pull request of its own, and that phases 1 and 2 write nothing in such a worktree. The search prints that bullet and line 17, the `chosen` row of phase 3, which stands.
```

### 4. The frame's rule of what counts still leaves out a push made after the merge, which the build counts

```aicd
severity: should
kind: decision changed
location: `agentory/threads/1798312224-work-merged-by-hand-reads-as-it-is/frame/plan.md:14`, `apps/desktop/src/daemon/since-merge.ts:68`
evidence: executed `git grep -n -F "Owlery last pushed" aac0fbff1 -- agentory/threads/1798312224-work-merged-by-hand-reads-as-it-is/frame docs apps/desktop/src`; executed `agentic mutate src/daemon/since-merge.ts --replace 'late ? null : pushed' 'pushed' --tests "node scripts/test-in-electron.mjs test/since-merge.test.ts --bail 1" --out <scratch>/mut1`
```

Why it matters: the `chosen` row says that a commit counts where the commit Owlery last pushed does not hold it. The build passes over that push where it goes past the merged head. The two give different lines for the same branch: "Merged" by the row, "Merged, 1 commit since" by the build. The build is right by the issue, since a push after the merge is not in the pull request and the row would hide it. So the row is what changes, and a later party that holds the code to it would take the mend out. The other lines the search prints, S12 and S13 of `frame/design.md`, are of a clone that lacks the merged head, where the build does as they say, and they stand.

```markdown
| A commit counts where neither the pull request's head, the commit Owlery last pushed, the merge commit nor the base holds it, and where it changes more than the records, as `WorkItem.buildCommits` reads it. A last push that goes past the merged head reached GitHub after the merge, so what it holds past that head counts | The commits of a second part that squash merged go on counting | chosen: the sentence claims only what git shows, that pull request #N does not hold them |
```

```aicd
verdict: fixed b4b25c8d7
answer: The row says that what a push past the merged head sent counts, and that this holds where the clone holds the merged head, which the proposed text left out. It also says what finding 1's fix changed: whose records are left out where the head tells no directory. The search still prints S12 and S13 of `frame/design.md`, of a clone that lacks the merged head, which the build does; the row itself; and the comment of `since-merge.ts#sinceMerge`, whose next sentence gives the exception.
```

## Confirmations

What matched: the change does what the issue asks of its first two states, in each case read or run. The archived work item whose merge the clone can tell is found, by a squash, a merge commit and a rebase, with the local branch standing and with neither branch left; where it cannot be told, the wait says that Owlery knows of none (`merged-of-branch.ts#leftRecords`, `prerequisite-hold.ts#heldSays`; the cases of `merged-of-branch.test.ts` and `daemon-prerequisites.test.ts`, and probe P4). The branch that goes on after a squash, a merge commit or a rebase says how many commits since, or that Owlery cannot tell (`since-merge.ts#sinceMerge`, probe P2), but for finding 1. The issue's third item, the question of a stage, is phase 3's.

What matched: no wrong pull request was taken in the cases asked for. A later branch of the same name, a fork's branch, a merge into another base, one merged before the work item was made and one that was closed gave none, with the local branch standing and with it gone (probe P4; `gh pr list --state merged` lists no closed one). Of two work items on one name, an archived one is not looked for (`pull-request-find.ts#archivedLookedFor`), and one that is not archived counts only by its own records where no push shows. A renamed branch is asked for by its new name alone and is then not found, which the wait says. A person's `log.follow`, `log.diffMerges` and `log.showSignature` changed no answer.

What matched: what worked before still works. A work item nothing waits for costs no call of `gh`, "Archive" stands as before, and a build or a close goes on by the same stored pull request that the look stores.

What matched: what a pass costs. At rest one `for-each-ref` for a repository of ten merged work items. A start took 143 processes of git for these ten, 30 of them for the count, and a base that moved by one commit took 101, 30 of them for the count. `gh` is asked for two lists of a repository in 5 minutes, however many work items are waited for, and once more for each merged pull request that bears a waited name.

What matched: the tests protect the change. Each seam the diff touches is broken by a claim of the phase records, and two of these breaks, run again here, turned red on the cases that name them. The one call no claim breaks is `sinceMerge.drop` in `daemon-work-items.ts`, which lets go of a remembered log line and changes nothing a person or a program gets.

What matched: the build's other two departures hold as code. The base read from each remote gives none for a base that was taken in while the stored local one stayed behind, and the directory last read by holds within one daemon (finding 1 is where it does not).

What matched: `changelog.md`, its title included, and both editions of `docs/product.md`, `docs/design.md` and `docs/architecture.md` say what the tree does and say one thing, but for the records' commits of finding 1. Its list of what is not found and its limits of the count are true: probes P2 and P3 gave the amended commit, the second squash and the stored local base as it says.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` named four files, judged below. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no case.

One subject: `apps/desktop/test/daemon-prerequisites.test.ts` holds the daemon's wait of a build for the work it is built after, and the new case is one more way that wait ends.

One subject: `apps/desktop/test/daemon-release-close.test.ts` holds the daemon's close of a release, and the new cases are which work items it waits for.

One subject: `apps/desktop/test/screenshots-app.ts` holds the scene the screenshot run draws, and gained one commit of it.

One subject: `apps/desktop/test/view-line.test.ts` holds the words and the state of a work item's line, and the new case is one of these words.

Cases that drive another program:

- `apps/desktop/test/daemon-prerequisites.test.ts` "starts the build that waits for an archived work item and for one that is not archived": the person's merges and clean-up (line 769) stand on both chains at the end of their route, shown reached by `ended` (line 758); the second's start (line 773) stands on the archive and the deleted branch, each awaited or run to its end (lines 771 and 772); the stand-in's first merged list (line 778) stands on the wait's sentence, shown reached by `restsOn` (line 775); the read of the third's stored merge (line 780) stands on the shorter sentence, shown reached by `restsOn` (line 779); the read of the first's stored merge (line 784) stands on the build's stage, shown reached by the wait at line 783
- `apps/desktop/test/daemon-prerequisites.test.ts` "finds the open pull request of an archived work item that stores a closed one": the closed answer (line 698) stands on the open one stored, shown reached by the wait at line 695; the archive (line 705) stands on the hold's read held, shown reached by the wait at line 703; the listed open one (line 711) stands on the changed sentence, shown reached by `restsOn` (line 707); the hanging answer (line 714) stands on the sentence that names #2, shown reached by `restsOn` (line 712); the close (line 720) stands on a read under way, shown reached by the wait at line 716 with the pause at line 718, which the diff did not add; the calls read (line 726) stand on the build's stage, shown reached by the wait at line 725
- `apps/desktop/test/daemon-prerequisites.test.ts` "starts the build that waits for an archived work item once the look finds": the closed answer (line 738) stands on the open one stored, shown reached by the wait at line 734; the archive (line 740) stands on the closed one stored, shown reached by the wait at line 739; the merged list (line 747) stands on the changed sentence, shown reached by `restsOn` (line 741); the read of the stored merge (line 749) stands on the build's stage, shown reached by the wait at line 748
- `apps/desktop/test/daemon-release-close.test.ts` "waits no more for a work item whose pull request": the merged list (line 485) stands on the close's sentence, shown reached by `release` (line 483); the read of the stored merge (line 489) stands on the sentence of the settle, shown reached by `release` (line 487)
- `apps/desktop/test/daemon-since-merge.test.ts` "are read once the store holds the merge": the reads of the lists stand on the pass, shown reached by the answer `done` of `listsRead`; the list of git commands (line 97) stands on the look for a pull request having ended, shown reached by nothing: finding 2
- `apps/desktop/test/daemon-since-merge.test.ts`, its other three cases: each read of a list stands on the pass that read the branch, shown reached by the answer `done` of `listsRead`, and the archive on its own answer
- `apps/desktop/test/merged-work-app.test.ts` "says on the line and in the view how many commits": the commits (line 144) stand on both lines drawn as "Merged", shown reached by the wait at line 143; the view's sentences stand on the daemon's pass and on the view in front, shown reached by the waits at lines 145, 147 and 149; the last reads (lines 152 and 153) stand on the inbox in front, shown reached by the wait at line 151
- `apps/desktop/test/screenshots-app.ts`: the commit of code (line 368) stands on the scene made before the app starts; `apps/desktop/test/screenshots-views.ts`: the shot stands on the section's whole sentence, shown reached by the wait of that view
- none in `apps/desktop/test/merged-of-branch.test.ts`, `apps/desktop/test/since-merge.test.ts`: git and a stand-in for `gh`, each run to its end; `apps/desktop/test/pull-request-find.test.ts`, `apps/desktop/test/prerequisite-hold.test.ts`, `apps/desktop/test/view-line.test.ts`, `apps/desktop/test/view-merge-pull-request.test.ts`, `apps/desktop/test/daemon-reads-order.test.ts`: functions called with values and stand-ins; `apps/desktop/test/screenshots-scene.ts`: comments alone

## Nits

| What differs | Location |
|---|---|
| The second row says "nothing owed" of a second pull request of the branch, since #1893 declined it, and the phase record names #2145, an open issue that takes it on | `agentory/threads/1798312224-work-merged-by-hand-reads-as-it-is/frame/design.md` *Cases left out* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the daemon and pty files that read a changed path and that no phase ran pass, which `gaps.md` labels as not run | `agentory/threads/1798312224-work-merged-by-hand-reads-as-it-is/gaps.md` | the orchestrator's broad run |
| The run on the real path of phase 1 was read in its log and not taken again: the log holds the merge of #2135 stored five minutes after the start, and the wait ended | `agentory/threads/1798312224-work-merged-by-hand-reads-as-it-is/gaps.md` | the orchestrator, who took it |

## Probes

| Command | Result |
|---|---|
| P1: `node scripts/test-in-electron.mjs test/test_tmp_probe.test.ts -t "P1"`, a merged work item with one commit of the records after a merge commit, a settle on the base, the base taken in, and the daemon closed and started again | No count before the restart, `{"commits":1}` after it. With the mend of finding 1, none after it. The same after a squash that was settled before the first merge of the base: none, since the branch keeps the directory |
| P2: the count over a real git, base `origin/main` | At the merged head 0; reverted on the base 0, and 0 with the revert taken in; amended after the merge 1; one commit more 1; after a second squash of that commit 1; another branch of two commits taken in 3; the same 3 with `log.follow`, `log.diffMerges` off and `log.showSignature` set |
| P3: a stored local base that stays while a fetch brings a second merge by a merge commit | The kept reading stays 1, and a daemon that starts reads 0. `changelog.md` names this limit |
| P4: `mergedInRepository` for a waited work item with no sign of a push, over a real git and a stand-in for `gh` | Another's merge of the name, a fork's, one into another base and one from before the work item gave none, and the own one its address, with the local branch and without it, and the same with each of three settings of `log` in the person's configuration |
| P5: the git commands of a daemon with ten merged work items, each one commit past the merge | 143 at the start, 30 of them for the count; one `for-each-ref` at rest; 101 where the base moved by one commit, 30 of them for the count |
| The case left out, a second pull request of the branch that squash merges, in P2 | The count stays 1, true of the pull request the view names; it takes no line above |
| `PROBE_DELAY=<ms> node scripts/test-in-electron.mjs test/daemon-since-merge.test.ts`, a wait of that length put before the first git of `pull-request-find.ts#branchRefs` in the clone | 0 ms: passed. 600 and 1,000 ms: failed at line 97, with `remote` and a second `for-each-ref`. With the mend of finding 2: passed at 0 and 1,000 ms |
| `agentic mutate src/daemon/since-merge.ts --replace 'late ? null : pushed' 'pushed' --replace 'baseCommit, head, outside, directory' 'baseCommit, head, outside.slice(0, 1), directory' --tests "node scripts/test-in-electron.mjs test/since-merge.test.ts --bail 1" --out <scratch>/mut1` | 2 red: "counts none of what Owlery pushed where GitHub rewrote the branch before the merge" and "leaves out the merge that took the base and the squash back" |
