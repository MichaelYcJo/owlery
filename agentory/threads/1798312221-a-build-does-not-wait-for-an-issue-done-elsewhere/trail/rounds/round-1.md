# Review round 1: 1798312221-a-build-does-not-wait-for-an-issue-done-elsewhere

```aicd
target: 9da51775d against origin/release/next
```

`clone` below is a clone of the target in the round's scratch directory, and each command ran in its `apps/desktop`.

## Findings

### 1. A build that waits for a work item here which only the person can move stands under "Working"

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/prerequisite-hold.ts:65`, `apps/desktop/src/daemon/prerequisite-hold.ts:219`, `apps/desktop/src/shared/protocol-chain.ts:79`, `apps/desktop/test/prerequisite-hold.test.ts:195`, `docs/product.md:79`, `docs/product.ko.md:79`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts`, its case "a prerequisite here that nothing on this machine moves"
```

Why it matters: the issue asks that "a wait that nothing on this machine will end is one that waits for the person". `standingOf` gives `waiting` to every work item that no earlier test catches, and `prerequisiteHold` reads `waiting` as "goes on". The probe gave a work item of #7 to `prerequisiteHold` and to `lineState`, and read both lines:

| The work item of #7 | Its own line | The line of the build that waits for it |
|---|---|---|
| Its inspection cleared, its pull request is open with passed checks, and the merge is the person's | Cleared | Working |
| It has no chain, no pane and no pull request | asleep | Working |
| It is framed, its routing names the person's own session as the builder, and no pane is open | asleep | Working |
| It has no chain, and its pull request is open with passed checks | Finished | Working |

The first row is the default route: `docs/aicd.md:78` gives `Merge` as `the person`. The first work item then ends with an open pull request, and Owlery never merges it. The build behind it reads "Working" until the person merges, no line of the two stands under "Needs you", and the bell counts neither. That is the harm the issue describes: a person who reads the inbox alone has no reason to act.

Claimed in `trail/phases/phase-2.md` *Limits of what was built*: such a work item "reads "Needs you" on its own line". The table shows four that do not. `docs/product.md:79` says "Working" is for "work that goes on here", and in these rows no work goes on. H1 and S13 of the frame call the standing `waiting` "goes on", so the build followed the frame. No ground of `skills/code-review/SKILL.md` *A case the frame leaves out is run, and the frame's word does not settle it* passes the case: the issue does not except it, and no answer of the owner's does.

The statements of the fact are a sample, found with `git grep -n "work item goes on\|work item here goes on\|goes on here"`: `prerequisite-hold.ts:188` and `:213`, `protocol-chain.ts:79`, `docs/product.md:79` with its Korean twin, the cases at `prerequisite-hold.test.ts:195`, `prerequisites-turn.test.ts:41` and `daemon-wait-word.test.ts:76`. The changelog's sentence on "Working" and the frame's H1 and S13 state it too.

```text
The mark `person` is decided by what still moves the work item of the issue, and no longer by `waiting` alone.
The hold needs one more fact of each `Prerequisite`, read where `daemon-prerequisites.ts#prerequisiteOf` reads the others.

It goes on, so no mark:
  - its chain runs
  - its chain rests with `waits` (`usage`, `request` or `prerequisites`), whose own hold starts it again or
    whose own line says what it waits for
  - its chain is `parked`, whose own line stands under "Needs you" by its question
  - its pull request is open and Owlery owes the merge (`pull-request-watch.ts#owesMerge`), whose own line
    says it where that merge is left to the person
  - a pane of it works (the hold holds no sessions today: `PrerequisitesUses` would take that read)
The person's, so `person: true`, where none of the above holds:
  - its pull request is open and the merge is the person's
  - its chain rests with neither `waits` nor `atEnd`, as after a frame whose builder is the person's session
  - it has no chain, and no pane of it works

What the replaced test handled and this keeps: a merged one the base holds, `unheld`, `archived`, `closed`,
`stopped`, `ended`, and an issue on a ring. The words of the clause can stay "has not merged into".
Cases: each row above in `prerequisite-hold.test.ts`, and in a daemon the first row, whose line stands under
"Needs you" with the merge the person's and under "Working" with `Merge` `Owlery`.
A change of these facts has to reach the list: `PrerequisitesSubject.readOf` holds the chain's state and the pull
request's state, and not the route or a pane, which the turn each 5 minutes then reads.
```

```aicd
verdict: fixed 7411e9ad9
answer: The mark is read from the rule that gives the other work item its own line, and no fact is added to `Prerequisite`, which is not the paste-ready fix. The hold stores the ids of an issue's work items whose standing is `waiting` in `WaitedIssue.workItems`, and `line-state.ts#withLineStates`, which every list a client is sent goes through, sets `person` where none of them goes on. One goes on where its line is `working` or `waiting`, where its chain has `waits`, or where its line is `cleared`, its pull request is open and the person gave Owlery the merge (`pull-request-watch.ts#mergeChosen`). `mergeChosen` stands in place of `owesMerge`, since Owlery makes no merge a routing alone gives it. So a pane or a merge that changes shows in the next list and waits for no turn of the hold. What the replaced test handled: `merged`, `unheld`, `archived`, `closed`, `stopped`, `ended`, no work item and a ring keep the mark by the hold, held by the two cases of `prerequisite-hold.test.ts` that open "marks an issue as the person's" and "marks each issue that stands on a ring"; `waiting` with no mark is dropped as the defect. The four rows of the table, and the lines `lapsed` and `finished`, are held by `line-state.test.ts` "has a build that waits for a work item here wait for the person"; each way of going on by "keeps such a build at work while that one goes on"; and the first row in a daemon, with the merge the person's and then Owlery's, by `daemon-wait-word.test.ts` "waits for the person where the work item the build waits for is cleared". Commit dff816999 then took out a condition of `withLineStates` that decided nothing. H1, S13 and S15 of the frame, `docs/product.md` with its Korean edition, the changelog and the comments say it so. `trail/phases/phase-2.md` *Limits of what was built* held a sentence false of its own commit, the one this finding quotes, and 37f218699 corrects it. Its sentence "The state of the line and its text come from `Chain.waitsFor`, as the daemon stored it" was true of its commit and stays: at HEAD `withLineStates` adds the mark to the stored list. The command of the evidence still prints the row of `frame/design.md` *Statements of a rewritten fact*, which names the fact and leaves its bounds to H1; the row of `frame/plan.md` *Alternatives considered*, which states the choice and no bound; this record; and a form of the role bundle that speaks of a pull request. No mutant of this fix survived; the type checker holds the name in `repositories.ts`. Cases that drive another program: `apps/desktop/test/daemon-wait-word.test.ts` "waits for the person where the work item the build waits for is cleared": the inspection's commit stands on the list of one issue, shown reached by the wait on `waitsFor`, the state read stands on the inspection read, shown reached by the wait on `cleared`, the edit of the store stands on the daemon closed, shown reached by `close`, and the last read stands on the next daemon's read of the branch, shown reached by the second wait on `cleared`; `apps/desktop/test/daemon-wait-word.test.ts` "starts the chain once where the work left in the block merges after the word": the state read stands on the list of one issue, shown reached by the wait on `waitsFor`; `apps/desktop/test/prerequisites-turn.test.ts` "is asked for once a run that read the hold has ended": the list read stands on the run's read ended, shown reached by its promise; none in `apps/desktop/test/line-state.test.ts`, `apps/desktop/test/prerequisite-hold.test.ts`, `apps/desktop/test/chain-store.test.ts`: functions over given values.
location: `apps/desktop/src/shared/line-state.ts`, `apps/desktop/src/daemon/daemon-clients.ts`, `apps/desktop/src/daemon/chain/store.ts`, `apps/desktop/src/daemon/repositories.ts`, `agentory/threads/1798312221-a-build-does-not-wait-for-an-issue-done-elsewhere/frame/design.md`
```

### 2. Each five minutes, a build that waits runs git once for every record folder of every archived work item

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-prerequisites.ts:406`, `apps/desktop/src/daemon/daemon-prerequisites.ts:455`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts`, its case "counts git at one turn"
```

Why it matters: the frame leaves the count to the build and has this round judge it. Claimed in `trail/phases/phase-1.md:14`: each archived work item costs 4 calls of git. That holds where a branch carries one record folder. `issueOf` runs one `git show` for the `routing.md` of every folder under `agentory/threads/` at the branch, so an archived work item costs its folders plus 3. Each chain at rest repeats all of it, one call after another:

| Archived work items | Record folders on each branch | Chains that wait | Calls of git in one turn |
|---|---|---|---|
| 10 | 1 | 1 | 45 |
| 10 | 10 | 1 | 135 |
| 10 | 30 | 1 | 335 |
| 10 | 10 | 4 | 552 |

By these figures, 50 archived work items on a branch line with 30 folders cost about 1,650 calls for each waiting build. At the base this read came only at a write or at a start. It now comes each 5 minutes for as long as the build waits and the daemon runs. The folders accumulate on a release's branch until its settle, so a repository in the middle of a release holds many. The turn also starts no chain until it has read them all.

The fix keeps the search's answer while the branch stands at the commit it was read at. The answer replaces no decision. It keeps what the search handles: a branch that is gone, a branch where no folder or two name it, and the lists' issue that differs from the branch's, which is compared again at every read.

```ts
// PrerequisitesSubject: the folder and the issue found for a work item whose folder is gone, by its id, with the
// commit of its branch they were read at, since the search asks git once for each record folder on the branch.
private readonly searched = new Map<number, { at: string; issue: WorkItemIssue | null; inside: string | null }>();

// issueOf, in `else if (branch !== null)`, in place of the search as it stands. `searchedAt` holds the present loop
// over `filesAt`, the choice of the one folder and the read of its `issue.md`.   // NAME NOT IN TREE: searchedAt
const at = await commitNamed(repository.folder, branch);
const kept = this.searched.get(item.id);
const found = at === null ? { issue: null, inside: null } : kept?.at === at ? kept : await this.searchedAt(repository.folder, at);
if (at === null) this.searched.delete(item.id);
else this.searched.set(item.id, { ...found, at });
({ issue, inside } = found);
// The comparison with the issue the lists carry stays below this, unchanged.
```

An entry of a deleted work item has to go too, for example at `changed`. A case counts the calls of a second turn with several record folders on an archived work item's branch.

```aicd
verdict: fixed aacfb7caf
answer: `issueOf` keeps what the search of a branch found, by the work item's id, while the branch stands at the commit it was read at, and compares it with the lists' issue at each read. The search stands in the body of `issueOf`, so no `searchedAt` was added. A deleted work item's entry goes at the next write of the store, and all of them once no chain rests on the hold. What the replaced lines handled, each kept: exactly one folder that names the branch, two that name it, which gives neither, a branch that is gone, a new commit on it, and a listing git fails in, held by `prerequisites-turn.test.ts` "asks git of the record folders on an archived work item's branch once"; a lists' issue that differs from the branch's, held by `daemon-prerequisites.test.ts` "takes an archived work item for the one of the issue its store names", red with the comparison taken out. One thing changed: a routing git fails to read now ends that search with nothing kept, where it was passed over before, so a failure is not kept as an answer. The same case counts no search in the second and third turn with several record folders on two archived work items' branches. Two mutants survived a first run, the branch that is gone and two folders that name one; f75f45390 and 12b1faa8f widen the case, and both are red. The mutants that keep an entry of a deleted work item or of a hold at rest were not run and change nothing but memory: no id is given twice, and an entry is read only at its own commit. `trail/phases/phase-1.md` now says that 4 calls hold for a branch with one record folder and that each further folder costs one more, which was true of its commit; at HEAD the search's part is paid once for each commit. The sentence of `trail/phases/phase-2.md` that opens "The hold reads the work items of issues the block does not name" gives those 4 calls at each read, and stays: at HEAD the search's calls among them come once for each commit of the branch. Cases that drive another program: `apps/desktop/test/prerequisites-turn.test.ts` "asks git of the record folders on an archived work item's branch once": each count and each sentence stands on the turn asked for having ended, shown reached by `settled`, inside `searches` or before the first read; `apps/desktop/test/daemon-prerequisites.test.ts` "builds the second once the first's pull request merged with a merge commit the base holds": the close and the creation stand on the listing held, which now names the branch's commit, each shown reached by the wait on `waiting` before it.
location: `apps/desktop/test/prerequisites-turn.test.ts`, `apps/desktop/test/daemon-prerequisites.test.ts`, `agentory/threads/1798312221-a-build-does-not-wait-for-an-issue-done-elsewhere/trail/phases/phase-1.md`
```

### 3. A pull request of another repository that closed the issue is named as one of this repository

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/issue-done.ts:19`, `apps/desktop/src/daemon/issue-done.ts:49`, `apps/desktop/src/daemon/prerequisite-hold.ts:90`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts`, its case "a closer of another repository"
```

Why it matters: GitHub closes an issue from a merged pull request of another repository whose description says `Closes owner/project#7`. The query asks the closer for its number and not for its repository, and `closerOf` cannot tell the two apart. The mentions are filtered by repository two functions further down. The probe gave a closer of `owner/other`, and the wait said "#7's pull request #12 merged as aaaaaaa, which `origin/main` does not hold yet." The person opens #12 of this repository, which is other work, and waits for a commit that never comes here. No build starts wrongly, since git is still asked for the commit, and the line stands under "Needs you".

```ts
// ISSUE_DONE_QUERY, the closer:
... on PullRequest { number merged mergeCommit { oid } repository { nameWithOwner } }

// `Closing` of a pull request says which repository it stands in where that is not the issue's:
export type Closing = { pullRequest: number; commit: string | null; of?: string } | { pullRequest: null; commit: string };

// closerOf(event, own), `own` being the issue's `nameWithOwner`, sets `of` where the closer's repository differs.

// prerequisite-hold.ts#elsewhereSays, before the clause of a pull request of this repository:
if (by.of !== undefined) return `${named} was closed on GitHub by the pull request ${by.of}#${String(by.pullRequest)} of another repository, whose merge \`${base.name}\` does not hold`;
```

The cases of `issue-done.test.ts` and `prerequisite-hold.test.ts` each take one such closer. A commit of another repository can be a closer in the same way, and its `Commit` has a `repository` to ask for too.

```aicd
verdict: fixed 81580d844
answer: The query asks the closer for its repository, a commit's as well as a pull request's, `Closing` carries it in `of` where it is not the issue's, and the wait says that the issue was closed on GitHub by the pull request or the commit of another repository, names that repository, and says that the base does not hold it. 0dc86f979 brought the last clause to the words of S5. The paste-ready fix gave `of` to a pull request alone. A base that does hold such a commit still ends the wait, since git is asked. The query was run once against GitHub on an open issue of this repository and gave no error; no answer that names a closer of another repository was read, which stays the row of *Not judged*. No mutant survived. Cases that drive another program: none in `apps/desktop/test/issue-done.test.ts`, `apps/desktop/test/prerequisite-hold.test.ts`: functions over given values.
```

### 4. No case holds that the wait names a failed fetch for a commit GitHub gave

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-prerequisites.ts:413`, `apps/desktop/test/daemon-issue-done.test.ts:106`
evidence: executed `agentic mutate src/daemon/daemon-prerequisites.ts` with the read of `fetchFailed` moved out of the loop, over `test/daemon-issue-done.test.ts`, `test/prerequisites-turn.test.ts` and `test/daemon-prerequisites.test.ts`: SURVIVED
```

Why it matters: the commit GitHub gives is often the first that makes the hold fetch a remote's base, so `holdOf` has to read the fetch's failure again after GitHub's answer. With that second read taken away, the build waits with "does not hold yet" and hides that the fetch fails at every turn, as with a remote the person can no longer reach. The pure case in `prerequisite-hold.test.ts` gives the failure by hand and does not hold the seam. The lines below passed in the clone against the target, and failed at the new wait against the break.

```ts
// daemon-issue-done.test.ts, the case "starts by itself, with no client connected": import `renameSync`, take
// `chain` from `waiting`, and add these before the push of the landing's head to `main`:
// While the remote is out of reach, the wait says why the fetch for that commit failed.
renameSync(remote, `${remote}-gone`);
await until(() => (chain()?.says.includes("which `origin/main` does not hold yet, since Owlery's fetch of it failed (") === true ? true : undefined), "the wait that says why the fetch failed");
renameSync(`${remote}-gone`, remote);
```

```aicd
verdict: fixed 0e51fd907
answer: The lines of the finding stand in the case, whose title names the failed fetch. With the read of `fetchFailed` moved out of the loop, the case fails at the new wait. Cases that drive another program: `apps/desktop/test/daemon-issue-done.test.ts` "starts by itself, with no client connected": the remote moved away stands on the commit judged not held, shown reached by `rests` before it; the remote brought back stands on a turn whose fetch failed, shown reached by the wait on the sentence; the push stands on the remote brought back, the case's own act; the reads of the branch stand on the build ended, shown reached by `built`.
```

### 5. The rule that lists what the daemon calls `gh` for leaves out the read each five minutes

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:544`, `docs/architecture.ko.md:544`
evidence: executed `git grep -n "read one where a person picks a work item's issue" -- docs`, which printed `docs/architecture.md:544`; read `docs/architecture.md:643`
```

Why it matters: the paragraph opens its list with "The daemon calls `gh` to" and names each purpose, those of the timers among them. It says that the daemon reads an issue "where a person picks a work item's issue". The daemon now also reads issues by itself while a build waits. A reader who asks what Owlery reads with their token, or an agent that adds a call, takes the list as whole. The header of `github.ts` got its line. The search is on the sentence's words and is a sample.

```text
docs/architecture.md, after "to list a repository's open issues and read one where a person picks a work item's issue,":
  to read whether an issue that a build waits for is done, while the build waits,

docs/architecture.ko.md, after "사람이 작업의 이슈를 고를 때 저장소의 열린 이슈를 찾고 이슈 하나를 읽는 데와,":
  구현이 어떤 이슈를 기다리는 동안 그 이슈가 끝났는지 읽는 데와,
```

```aicd
verdict: fixed 508a81662
answer: Both editions list the read of whether an issue a build waits for is done, while the build waits. The command of the evidence still prints `docs/architecture.md:544`, whose list now goes on with that read.
```

### 6. The changelog says that a build starts once the work is in its base, and a merge the base took back starts it too

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798312221-a-build-does-not-wait-for-an-issue-done-elsewhere/changelog.md:5`, `agentory/threads/1798312221-a-build-does-not-wait-for-an-issue-done-elsewhere/changelog.md:12`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts`, its case "a merge the base took back"
```

Why it matters: the probe merged a pull request that closes #7 into the base and reverted it there. The issue was never closed, as on every integration branch, so nobody can open it again. The build started, and the base did not hold the work. Git answers that the base holds the commit, which stays true after a revert. The hold treats the merge of the daemon's own work item the same way at the base, so the code gives no new rule here, and a revert is no mention of the issue that this read could see. The release note names the limit for a part of the work and an issue opened again, and not this one. The person who reverts a merge has to stop the builds that wait for it, and nothing tells them.

```text
**A merge that was taken back still ends the wait.** Owlery asks whether the base holds the commit, and a revert leaves that commit in place. Press "Stop" on a build that has to wait for the work to come back. Where GitHub had closed the issue, opening it again keeps the build waiting too.
```

If finding 1 is fixed, line 7 of the same file needs its sentence on "Working" to match.

```aicd
verdict: fixed 508a81662
answer: The changelog names the merge that was taken back, with "Stop" for a build that has to wait. The last sentence of the paste-ready fix is narrowed: opening the issue again keeps the build waiting only before the build starts and where a pull request made elsewhere closed it, since the merge of a work item here ends the wait whatever GitHub gives. The sentence on "Working" came with 7411e9ad9. The nit is answered in the same commit: *Operational impact* of `frame/plan.md` names the read at a window's connection and at a read of the lists.
```

## Confirmations

What matched: whether the change does what the issue asks. The first *Done when* item was answered for these cases, by reading `issue-done.ts`, `issue-done-reads.ts`, `take-base.ts` and `daemon-prerequisites.ts` and by the probes: an issue closed by a pull request or by a commit; one still open with a pull request merged into the base; a pull request from a fork, which GitHub lists in the issue's repository; one of another repository in the mentions, which is skipped; an issue opened again; a commit that is in the base under another hash, which holds the build and marks it the person's; an answer with an error, an unreadable page or a page given twice, which holds the build with why; an answer up to 5 minutes old; `gh` missing or signed out, which holds the build and says so; and no work item, or one that stopped, was archived or had its pull request closed. The second item holds in each of these and fails in the cases of finding 1.

What matched: whether what worked before still works. A write of the store, a new head, the end of a run, a person's word and the daemon's start still ask for a turn. A turn starts or writes a chain only where it still is the same stored chain, is not archived, runs nothing and stands in the store. So "Stop", an archive, a removal or a person's start during a read leaves nothing to start, and the timer beside them starts nothing twice. A timer that outlives its repository finds no chain at rest. The closed daemon ends the call and arms no timer.

What matched: whether the tests protect the change. The seams the build broke are the close, `look`, the read of the ring, the store's `person` and the two rows of the line. This round broke three more of `holdOf`. The base's answer given to the GitHub read is held, the failed fetch is finding 4, and the list of issues a turn asked of survived. That list only moves the next turn from the turn's end to the first answer's age, so no behaviour a person meets depends on it.

The two rows of *Cases left out* read `deferred`. For the daemon that has ended, the issue's body holds the exception, and `daemon-clients.ts#busy` counts no chain at rest on this hold, as the row says. For the keyword in an HTML comment the probe gave what the row says. Neither stands under a bar.

The builds of the `left to the build` rows were read in the phase records. The wording of the clauses holds but for finding 3, the timer with its `unref` and the answers kept in memory hold, and the count of git's calls is finding 2.

Both editions of `docs/architecture.md`, `docs/aicd.md`, `docs/product.md` and `docs/design.md` say one thing in the changed sentences, and the rows of `## Rule changes` stand in them as the frame gives them.

`apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed four lines. The case at `daemon-issue-done.test.ts:177` stands: it ends in `built`, which waits until the store holds a build that ended, and fails where none starts. `ISSUE_CALL` and `GhKind` of `chain-run.ts` stand: the stand-in keys its answers by the first, as by `COMMENTS_CALL`, and the second types what a case may answer. `isIssueRead` stands: `calls` and `issueReads` of the same file read through it.

Cases that drive another program:

- `apps/desktop/test/daemon-issue-done.test.ts` "starts by itself, with no client connected": the answer at line 105 stands on a hold read with the issue open, shown reached by `rests` at line 95; the push at line 108 stands on the commit judged not held, shown reached by `rests` at line 106; the reads at lines 110 and 111 stand on the build ended, shown reached by `built` at line 109; the count at line 114 stands on three rest waits passed, shown reached by the pause that measures time on purpose at line 113
- `apps/desktop/test/daemon-issue-done.test.ts` "says why GitHub did not read the issue and goes on waiting": the start at line 124 stands on the failure judged, shown reached by `rests` at line 121; the reads at line 126 stand on that run ended, shown reached by its promise at line 125; the count at line 129 and the acts at lines 130 and 131 stand on the connection's read judged, shown reached by `rests` at line 128; the count at line 133 stands on the build ended, shown reached by `built` at line 132
- `apps/desktop/test/daemon-issue-done.test.ts` "takes a person's word while a read of the issue lasts": the held answer at line 143 stands on the first turn's list stored, shown reached by `until` at line 142; the word at line 147 stands on a read under way, shown reached by `until` at line 145; the release at line 150 stands on the word answered, shown reached by its answer at line 148; the reads at line 153 stand on the turn ended, shown reached by its promise at line 152, and on the build ended where one starts, shown reached by `built` at line 151
- `apps/desktop/test/daemon-issue-done.test.ts` "reads the pages of an issue's mentions by their cursor": the pages at lines 170 and 171 stand on both issues judged not read, shown reached by `rests` at line 169; the read at line 174 stands on the build ended, shown reached by `built` at line 173
- `apps/desktop/test/daemon-issue-done.test.ts` "starts the build where the daemon holds a work item of the issue": the answer at line 188 stands on the closed pull request judged, shown reached by `rests` at line 187; the case ends on `built` at line 189
- `apps/desktop/test/daemon-issue-done.test.ts` "ends a read of the issue under way as the daemon closes": the read of the store at line 201 and the close at line 204 stand on the call under way, shown reached by `until` at line 200; the reads at lines 206 and 207 stand on the daemon closed, shown reached by its promise at line 204; the case ends on `rests` at line 211
- `apps/desktop/test/daemon-prerequisites.test.ts` "builds the second of two work items handed over from a remote's base": the start again at line 312 stands on the failed fetch judged, shown reached by `heldAgain` at line 311; the start at line 314 stands on no turn left, shown reached by `still` at line 312; the remote brought back stands on that run and its turn ended, shown reached by the waits at lines 318 and 319; the reads of the branch stand on the second build begun, shown reached by the wait on `builds`
- `apps/desktop/test/daemon-prerequisites.test.ts` "says that a local base does not hold a merge commit it has not been brought up to": the base brought up and the start at line 420 stand on no turn left, shown reached by `still` at line 417; the case ends on the build's stage, shown reached by the wait at line 421
- `apps/desktop/test/daemon-prerequisites.test.ts` "writes a person's word sent while the chain's merge of the base is under way": the start stands on no turn left, shown reached by `still` at line 434; the word stands on the merge held, shown reached by the wait on `held.waiting`; the release stands on the time a word would take, shown reached by the pause that measures time on purpose
- `apps/desktop/test/daemon-wait-cases.ts` `waiting`: each case's first act stands on the first turn's list, shown reached by the wait on `waitsFor`
- `apps/desktop/test/daemon-wait-word.test.ts` "starts the chain once where the work left in the block merges after the word": the state and the word stand on three issues listed, and the merged answer on one, each shown reached by the wait on `waitsFor` before it; the last read stands on the chain's end, shown reached by the wait on `atEnd`
- `apps/desktop/test/daemon-wait-stop.test.ts` "starts nothing where the work merges after the stop": each stop stands on the list, shown reached by the wait on `waitsFor` before it; the last read stands on the merge read and its turn ended, shown reached by the wait on the pull request's state and by `turned`
- `apps/desktop/test/prerequisites-turn.test.ts` "is asked for once a run that read the hold has ended": the archive stands on the run's read ended, shown reached by its promise; the marks stand on the turn those writes owed, shown reached by `settled`
- `apps/desktop/test/prerequisites-turn.test.ts` "marks the issue it waits for as the person's where that one stands on a ring": the list stands on the turn asked for after both commits, shown reached by `settled`
- `apps/desktop/test/issue-done-reads.test.ts` "asks GitHub once for two builds that read one issue at once": the read of the due time stands on the first call under way, shown reached by the wait on `asked`; the page written after it stands on that call ended, shown reached by both reads' promises
- `apps/desktop/test/screenshots-views.ts` `inbox`: the shot stands on the line's state and words drawn, shown reached by the `app.until` that names them
- none in `apps/desktop/test/chain-store.test.ts`, `apps/desktop/test/issue-done.test.ts`, `apps/desktop/test/line-state.test.ts`, `apps/desktop/test/prerequisite-hold.test.ts`, `apps/desktop/test/view-line-state.test.ts`, `apps/desktop/test/view-line.test.ts`: functions over given values, with no process; `apps/desktop/test/issue-done-cases.ts`: the text of an answer; `apps/desktop/test/chain-run.ts`, `apps/desktop/test/fixtures/sample-gh/gh`, `apps/desktop/test/gh-stand-in.test.ts`: the answer of a stand-in to one more read, whose end the case awaits; `apps/desktop/test/wait-app.test.ts`: a stand-in given to the app at its start, with no act changed; `apps/desktop/test/screenshots.test.ts`: the calls the stand-in noted, read after the last view

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` the two lines end the run of a chain whose daemon closed during its holds, which is that run's own loop.

One subject: `apps/desktop/src/daemon/github.ts` the two lines name one more caller in the header of the calls of `gh`.

One subject: `apps/desktop/test/view-line.test.ts` the line adds one row to the table of a work item's words on its way back.

## Nits

| What differs | Location |
|---|---|
| "each 5 minutes at most" leaves out that a window's connection and a read of the lists ask again at once, as S9 says | `agentory/threads/1798312221-a-build-does-not-wait-for-an-issue-done-elsewhere/frame/plan.md` *Operational impact* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The runs on the real path: a build named after #1248 starts, and one named after #2006 rests under "Needs you" | rows 1 and 4 of `gaps.md` | the orchestrator |
| What GitHub gives as the closer where the pull request stands in another repository: the probe used an answer written by hand | finding 3 | the orchestrator, by one read of such an issue |
| The whole suite and the repository-wide lint, which the memo labels as not run | row 3 of `gaps.md` | the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts`, "counts git at one turn": one repository, archived work items with the folder removed and the branch kept, a `git` that notes each call | 9 calls with 1 archived work item and 1 record folder; 45 with 10 and 1; 135 with 10 and 10; 335 with 10 and 30; 552 with 10 and 10 and four chains that wait |
| The same file, "a merge the base took back": the merge commit and its revert on `main`, the issue open, a merged pull request that closes it | the build was started, and `main` held no `work.txt` |
| The same file, "a closer of another repository" | "#7's pull request #12 merged as aaaaaaa, which `origin/main` does not hold yet." |
| The same file, "a prerequisite here that nothing on this machine moves" | the table of finding 1 |
| `node scripts/test-in-electron.mjs test/test_tmp_round1b.test.ts`: the turns of six rest waits of 5 s, with one build that waits and with four that wait for issues of their own | 7 turns and 7 calls of `gh` with one build; 7 turns and 28 calls with four, so issues read at different times add no turn |
| `node scripts/test-in-electron.mjs test/test_tmp_round1c.test.ts`: which descriptions close #7 | `<!-- Closes #7 -->`, an indented `Closes #7`, `> Closes #7` and "This does not close #7" do; `Fixes https://github.com/owner/project/issues/7` and `Closes #8, #7` do not |
| `agentic mutate src/daemon/daemon-prerequisites.ts --tests "node scripts/test-in-electron.mjs test/daemon-issue-done.test.ts test/prerequisites-turn.test.ts test/daemon-prerequisites.test.ts --bail 1"`, three breaks | the read of `fetchFailed` before the loop: SURVIVED, no case failed; `asked.push` taken out: SURVIVED, no case failed; the base's answer to the GitHub read always no: red, "starts by itself, with no client connected" of `daemon-issue-done.test.ts` |
| `agentic mutate src/daemon/daemon-prerequisites.ts --tests "node scripts/test-in-electron.mjs test/daemon-issue-done.test.ts --bail 1 -t S5"` with the lines of finding 4 in the case, and the first break again | the case passed against the target; red against the break, at the new wait |
