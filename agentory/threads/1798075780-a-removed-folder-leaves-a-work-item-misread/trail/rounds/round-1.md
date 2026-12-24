# Review round 1: 1798075780-a-removed-folder-leaves-a-work-item-misread

```aicd
target: cd9c6c4bb against origin/release/next
```

## Findings

### 1. A chain that rests on its request's hold waits for good once the member without a folder is archived, is deleted or gets its folder back

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/daemon-archive.ts:290`, `apps/desktop/src/daemon/daemon-work-items.ts:491`, `apps/desktop/src/daemon/daemon-reads.ts:223`, `apps/desktop/src/daemon/daemon-chain-start.ts:183`, `apps/desktop/test/daemon-request-without-folder.test.ts:87`
evidence: executed the probes P1, P2 and P3 of `## Probes`; executed `git grep -n -F 'startRequest(' -- apps/desktop/src/daemon`
```

Why it matters: Q4 of `frame/design.md` promises that the request "waits until the folder is back or that work item is archived or deleted". In a probe, none of the three acts started the other member's chain.

- The setting was a request of two work items. The first one's chain rested on the hold, and the second had no folder and no batch on its branch.
- After the second was archived, and in another run after it was deleted, the first still read "The work item waits for its request's other work items to be framed: Gone." 8 seconds later.
- It read the same 10 seconds after the second's folder came back at its path with a batch that no commit held. The lists already carried that batch.
- In each case the daemon's own `startChain` was then taken, so nothing held the chain any more. The window offers no press for it: `inspectionOffer` refused with "Owlery offers no inspection: the chain of a pane's session gives one." This is the symptom of part 1 of #1922, "nothing ends that", met on the ways out that the frame names.

The search printed the callers of `startRequest`: the answers of the batch, the two places of a chain's run, the pass where it read a branch, and the daemon's start for members that have no folder then. An archive, a delete and a folder that returns are not among them. A restart does not help either after the archive, because `branchesReadAtStart` leaves archived members out and so never takes that request's turn. The missing turn at an archive and at a delete is older than this change and also concerns members whose folder stands. The promise is new. No case holds any of the three ways out.

The fix takes the request's turn at each act that can end the hold. `startRequest` starts nothing while the batch still holds, and starts no chain twice, so an extra call is safe.

```ts
// daemon-archive.ts, archiveWorkItem, after the record was read at the archive
// (and in `removing`'s catch, where the work item is stored archived too):
if (held.item.request !== null) this.startRequest(held.item.request); // NAME NOT IN TREE: a new member of ArchiveUses, wired as in ReadsUses

// daemon-work-items.ts, the delete, after the store let the work item go:
this.store.removeWorkItem(id);
if (held.item.request !== null) this.startRequest(held.item.request); // NAME NOT IN TREE: a new member of the subject's uses

// daemon-reads.ts, readCommits, after `recorded`:
// `without` is a new Set<number> of the subject: the members a pass found gone by hand.
for (const held of open) {
  if (this.record.goneByHand(held)) this.without.add(held.item.id);
  else if (this.without.delete(held.item.id) && held.item.request !== null) this.startRequest(held.item.request);
}
```

The set has to hold the ids of `ChainStartSubject.withoutFolder` from the start, for a folder that comes back before the first pass. The cases belong in `daemon-request-without-folder.test.ts`: one for each of the three acts, each waiting for the start with no press. At the daemon's start, taking the turn of every request that has a chain resting on the hold, and not only of requests with a member that has no folder, also covers a daemon that ended between the act and the turn (probe P5, and the first row of `## Not judged`).

```aicd
verdict: fixed 62d672e6c
answer: an archive and a delete take the request's turn, and each pass and the daemon's start take the turn of every request that still has a chain resting on the hold.
```

### 2. A chain that waited for its request is stopped for good where its folder is away at that moment, and the window offers no press to start it again

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-chain-start.ts:562`, `apps/desktop/test/daemon-request-without-folder.test.ts:77`, `agentory/threads/1798075780-a-removed-folder-leaves-a-work-item-misread/pr.md:7`, `agentory/threads/1798075780-a-removed-folder-leaves-a-work-item-misread/changelog.md:10`
evidence: executed the probes P4 and P6 of `## Probes`; read `apps/desktop/src/shared/new-inspection.ts:16`, `docs/architecture.md:484`
```

Why it matters: `pr.md` says "The person starts it once the folder is back", and `changelog.md` says "Start it again once the folder is back." In a probe, the folder came back at its path and the chain stayed `stopped` with "The folder of work item 2 is gone". The window's offer was refused with "The branch holds no lapsed inspection, no verdict that withholds or stays undecided, and no open pull request". `docs/architecture.md` names the same presses and no other, so before the first inspection the person's only way is a chain run in a pane's session. Neither text says so.

The stop is new with this change. Before it, a request with such a member never passed its hold, so the member's own chain kept resting. The loss is largest where the folder is away for a moment. In probe P4 both members' folders were away as the daemon started, as with a volume that is not mounted yet. Both chains were stored `stopped`, and a folder that comes back starts neither.

`trail/phases/phase-2.md` gives the rule for a refused start as the ground. That rule fits a refusal the person has to resolve. A folder that is away is a wait, as C2 treats it for a change of the route. The fix leaves such a chain resting on the hold, so the turn at the folder's return (finding 1) starts it. It depends on that turn: without it the chain would rest for good.

```ts
// daemon-chain-start.ts, startRequest, in place of the throw on `whyNoRun`:
const gone = this.workItems.whyNoRun(id);
// A folder that is away is a wait: the chain keeps its rest on the hold, and the request's turn at the folder's return starts it.
if (gone !== null && this.heldWithoutFolder(held) !== undefined) { // `held` is the store's work item, read before this line
  const chain = resting(id);
  if (chain !== undefined) {
    if (chain.says !== gone) this.chainSet(id, { ...chain, says: gone });
    continue;
  }
}
if (gone !== null) throw new Error(gone);
```

The case at `daemon-request-without-folder.test.ts:77`, the comment on `startRequest`, and the sentences of `pr.md` and `changelog.md` then say that the chain waits and goes on once the folder is back. Where the stop is kept instead, both texts have to name the way that works: "Run the chain from a pane of the work item once the folder is back."

```aicd
verdict: fixed 62d672e6c
answer: a chain whose folder is away keeps resting and names the folder, and the first turn after the folder is back starts it. `trail/phases/phase-2.md` calls such a chain stored as stopped, which was true of its commit alone.
```

### 3. The pull request's body and the changelog say things of the window that do not hold

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798075780-a-removed-folder-leaves-a-work-item-misread/pr.md:3`, `agentory/threads/1798075780-a-removed-folder-leaves-a-work-item-misread/pr.md:11`, `agentory/threads/1798075780-a-removed-folder-leaves-a-work-item-misread/changelog.md:12`
evidence: executed `git grep -n -F 'reads from commits' -- agentory/threads/1798075780-a-removed-folder-leaves-a-work-item-misread`; read `apps/desktop/test/daemon-branch-facts.test.ts:94`, `apps/desktop/src/daemon/daemon-reads.ts:326`, `apps/desktop/src/daemon/daemon-record.ts:83`
```

Why it matters: both texts reach a person, in the pull request and in the release note.

- **`pr.md:3`**: "Where a pull request merged without a decision a person had reversed, the window says so." The merged commit holds the decision. What it lacks is the reversal. `changelog.md` words it right.
- **`pr.md:11` and `changelog.md:12`**: where the branch does not show which records are the work item's, the window shows "none of the facts it reads from commits". The commits, their count and the changed files are read from commits too and are still shown: the case of R6 holds `newCommits: 6` there. Missing are only the facts read from the records at the branch's head. Where the head did not move, as where another work item takes the branch name while the daemon runs, the facts read before stay as well.
- **The same sentence**: "what it last knew of the decisions" is kept in memory alone, so it holds only until the daemon starts again.

The search printed the two places of the second sentence. It is a sample, since the fact can stand in other words.

```text
pr.md:3        Where a pull request merged without a reversal a person had made, the window says so without the folder.
pr.md:11       Where the branch is gone too, or does not show which records are the work item's, the window keeps the decisions it last read until Owlery starts again. It cannot read the route, the roles or the inspection of a new commit there. The branch's commits and changed files are shown as long as the branch stands.
changelog:12   (the same three sentences, after "with what you have not committed.")
```

```aicd
verdict: fixed 63656c88e
answer: the changelog and `pr.md` hold the round's sentences.
```

## Confirmations

What matched: the change does what the issue asks in its four *Done when* items. A request goes on where the branch of the member without a folder holds its answered batch, the late reversal is named after a restart, the facts of the head and the sheet are shown after a restart, and a change of the route is refused with nothing written; read at `apps/desktop/src/daemon/record-source.ts:56`, `daemon-chain-start.ts:719` and `route-change.ts:121`, with the cases that hold them. Finding 1 is about how the hold ends otherwise.

What matched: what worked before still works for a folder that stands. The worktree is asked first at every read (`record-source.ts:57`), a folder that is back takes the place from the branch at the next pass, and a reading made by another directory is read again at the same head (`daemon-reads.ts:328`).

What matched: a fact is not taken from another work item. A branch name that another work item of the repository holds gives no place (`daemon-record.ts:143`), two directories that name the branch give none, a moved or rewound branch is read at the commit the pass found, and a branch checked out elsewhere is read as a commit.

What matched: no chain started while a question stood open, in a folder that is gone, or twice. A member with an open question held the other (P4), two members without folders started nothing and made no folder (P4), and each start of a request goes through one queue that reads the chain's state first (`daemon-chain-start.ts:541`).

What matched: the refusal of a change of the route and that of a batch name the folder and a way that works. The cases of C1 and Q4 put the worktree back and send the same message again.

What matched: a pass at rest starts one `for-each-ref` for the repository and no process for a work item without a folder, as the case of R8 counts. A new head costs 3 processes more than with a folder, once.

What matched: the tests protect the seams. The build's breaks cover the wiring it added, and the two seams no break of the build named, the directory given to `branchRefs` by the push and by the rewrite of a body, each turned a case red (`## Probes`).

What matched: the first pair of `case-candidates.mjs`, `daemon-branch-record.test.ts:252` and `:331`, stands. One holds a single word's write and the other the batch's, which are two paths of `daemon-word.ts`.

What matched: the second pair, `daemon-archived-record.test.ts:275` and `daemon-branch-record.test.ts:331`, stands. One folder is removed by an archive and the other by hand, and each gets another refusal.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` still holds the watch of a work item's pull request, and the change adds the wiring of the look's place alone. At 992 lines it is 8 under the limit of 1000.

One subject: `apps/desktop/test/daemon-pull-request.test.ts` still holds that watch run through a daemon, and the change adds one case of the look. At 991 lines it is 9 under the limit.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether this work also takes the crafter's surviving mutant. Today's behaviour is not right: with all folders standing and the batch answered, a chain that rests on the hold as the daemon starts waits for good, with no press offered (P5). It arises where a daemon ends between the last answer and the turn. The behaviour is older than this change and outside the issue's words, so it is no finding here. The last sentence of finding 1's fix covers it, and otherwise it needs an issue | `apps/desktop/src/daemon/daemon-chain-start.ts:183` | the orchestrator |
| An archived work item whose kept folder is removed by hand while the daemon runs, and whose branch no pass read before: by reading, its sheet says that the worktree is gone until the next start, since a pass reads no archived work item. Not run | `apps/desktop/src/daemon/daemon-record.ts:170` | the orchestrator |
| The screenshot run | `gaps.md` *Not verified* | the orchestrator |
| The suite, the lint and the typecheck at the target | `gaps.md` *Not verified* | the broad run |

## Probes

| Command | Result |
|---|---|
| P1, `node scripts/test-in-electron.mjs test/test_tmp_1922.test.ts`: the harness of `daemon-request-without-folder.test.ts`, the first chain resting, the second's folder moved away with an uncommitted batch, a daemon started, the folder moved back | 10 s later the lists carried the second's batch and the first chain still rested with "to be framed: Gone."; `startChain` then answered `done` |
| P2, the same file: the second has no folder and no batch, then `archiveWorkItem` | `done`; 8 s later the first chain still rested with the same sentence; `startChain` then answered `done` |
| P3, the same file: the same with `deleteWorkItem` | `done`; the same rest; `startChain` then answered `done` |
| P4, the same file: the second's branch holds an open question; and both folders gone with both batches held and both chains resting | the first rested with "waits for its request's answers: Gone."; with both gone, both chains were `stopped`, no stage ran and no folder was made |
| P5, the same file: both folders stand, both batches held, the first chain resting at the start | 8 s later it still rested with "to be framed: Gone.", and no press was offered |
| P6, a second run of a file of that name: the second's chain stopped for its folder, then the folder moved back | 8 s later the chain was still `stopped`, and no press was offered |
| `agentic mutate apps/desktop/src/daemon/push-name.ts`, the directory given to `branchRefs` replaced by `null`, with `test/pull-request-send-head.test.ts` | red: "pushes the head to the branch the remote holds the work item's branch under and ties the pull request listed there" |
| `agentic mutate apps/desktop/src/daemon/daemon-pull-request.ts`, the directory given to `branchRefs` in `followHead` replaced by `null`, with `test/daemon-pull-request.test.ts` | red: "lists the branch's open pull requests under the name the remote holds the branch under" |
