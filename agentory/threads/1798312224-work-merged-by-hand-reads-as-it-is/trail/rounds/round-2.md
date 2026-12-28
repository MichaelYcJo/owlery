# Review round 2: 1798312224-work-merged-by-hand-reads-as-it-is

```aicd
target: b06a5c8c9cd862e6e68edcb31fbd8b7899693ea9, fixes aac0fbff1..9e1414ef5
```

That range also holds the merge of the base `fdf1b2859`, whose resolution was read. `<scratch>` is this round's scratch folder, and each command ran in `apps/desktop` of a clone there at the target.

## Findings

### 1. In a repository with no records root, a commit of code under `agentory/threads/` is not counted, and the line says "Merged"

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/since-merge.ts:78`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_probe.test.ts`
regression: round-1#1
```

Why it matters: the unit is `since-merge.ts#sinceMerge`. The frame's row says that where the head tells no directory "the records are those of every work item". The fix leaves out all that stands under `agentory/threads/`, whether or not the repository keeps records there, so the defect came with the fix and not with the frame. Before the fix a work item with no directory had each commit counted.

A repository whose `agentory/` is its own holds no `README.md` that opens with a records root's marker, and Owlery reads no records there (`records-place.ts#rootOf`). A merged work item whose branch then gains a commit of code in that folder alone reads "Merged", with nothing that says the branch goes on. Few repositories can be in this state, since the folder has to bear Owlery's name and hold code two levels down, and no commit is lost. A deferral is reasonable.

The mend was run in the clone: the state then counts 1, and every other history of the probe reads as it did. It costs one process of git more, and only where the head tells no directory. Three cases then fail, since their worlds commit records with no `agentory/README.md`: S10 in each of the two test files, which have to commit that file, and "are read once the store holds the merge", whose list of commands gains the one read.

```ts
import { rootlessAt } from "./records-place";

  // With no directory, the records are those of every work item, where the head holds a records root at all.
  const records = directory ?? ((await rootlessAt(repo, head)) ? null : THREADS);
  const { length } = await commitsOutside(repo, baseCommit, head, outside, records);
```

```aicd
verdict: deferred #2006
answer: it takes a repository that keeps no records of Owlery and whose own code stands two levels below a folder named `agentory/threads/`, and a commit of that code alone. The line then says "Merged" without the number, and no commit is lost. The mend costs one more process of git in that state. #2006 holds its line, with the round's record as where the fix was tried
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: a daemon that starts gives the count the one before it gave. The probe ran a merge commit and a squash, each with a reversal, a settle and the base taken in, a routing that names an earlier name of the branch, and a clone that lacks the merged head. In each, no commit of the records alone counted, before and after a restart. A commit that changes code and records counted, and records that stand in the git folder changed nothing. The answer's list was read against the diff: the replaced lines' handling of a known directory is kept, and the two states it drops are named there and in `frame/plan.md:14`. The new finding is a state neither names.

```aicd
confirms: round-1#2
```
What holds: `daemon-since-merge.test.ts` passed with the look's first git 1,500 ms late. The case waits for the look's last git and then for one whole pass.

```aicd
confirms: round-1#3
```
What holds: `frame/plan.md` *Operational impact* gives the commit in a worktree to phase 3 and says that phases 1 and 2 write nothing there.

```aicd
confirms: round-1#4
```
What holds: `frame/plan.md:14` says that what a push past the merged head sent counts where the clone holds that head, as `since-merge.ts:76` does.

What matched: the merge's resolution keeps both sides. `daemon-parts.ts` holds the count beside the base's new words of the carry, the scene's comment and both editions of `docs/design.md` say the step's words and the count, and the two editions say one thing. Nothing the base brought contradicts a unit or a record of this work.

What matched: the two shots of the view `merged` show the step with "no settle reads a mark made here" and the sentence "It does not hold 1 commit of the branch, which a new work item takes on." beside "Archive".

What matched: the seams of the fix diff are the directory `daemon-reads.ts` hands on and the folder `sinceMerge` leaves out, and a claim of the close holds a break of each.

What matched: `changelog.md` names #2145 and #2148 and the restart in the row on a local base, each as the tree does.

The file-size command names the four files round 1 judged, each of one subject still, and `case-candidates.mjs` printed no case.

Cases that drive another program:

- `apps/desktop/test/daemon-since-merge.test.ts` "leave out the commits of the records alone": each read of a list stands on the pass that read the branch, shown reached by the answer `done` of `listsRead`; the last read stands on the first daemon's end and the second's start, shown reached by the awaited close (line 85) and by `started`
- `apps/desktop/test/daemon-since-merge.test.ts` "are read once the store holds the merge": the first list of git commands stands on the look having ended, shown reached by the wait at line 99, and on no pass under way, shown reached by the pass at line 100; each later list stands on its own pass, shown reached by its `done`
- none in `apps/desktop/test/since-merge.test.ts`: git, run to its end; `apps/desktop/test/screenshots-app.ts`, `apps/desktop/test/screenshots-scene.ts`: the merge's resolution alone, a commit made before the app starts and a comment

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the suite passes on the merged tree, which `gaps.md` labels as not run | `agentory/threads/1798312224-work-merged-by-hand-reads-as-it-is/gaps.md` | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_probe.test.ts`, the count in the lists of a daemon, after an act in it, and in one started again, `none` being no field | A merge commit, a reversal, then the settle and the base taken in: `none` throughout. Then a commit of code, one of another work item's records and one of code with records: 2, and 2 after a restart. A squash with the base taken in before and after the settle: `none` throughout. A routing that names an earlier name: `none`, `none`. The merged head not in the clone: `none` with records alone, unknown after a commit of code. Records in the git folder: 1 after a commit of code. Code under `agentory/threads/` with no records root: `none` after that commit |
| The same with the mend of finding 1 | The last state gives 1, and each other as before |
| `node scripts/test-in-electron.mjs test/since-merge.test.ts test/daemon-since-merge.test.ts` with that mend | 3 failed, the three cases the finding names |
| `PROBE_DELAY=1500 node scripts/test-in-electron.mjs test/daemon-since-merge.test.ts`, that wait put before the first git of `pull-request-find.ts#branchRefs` | Passed |
