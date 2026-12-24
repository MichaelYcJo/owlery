# Review round 2: 1798075780-a-removed-folder-leaves-a-work-item-misread

```aicd
target: 29b4a199f, fixes cd9c6c4bb..29b4a199f
```

## Findings

### 1. While a request waits for a person's answer, every pass reads its records again once for each pair of its work items, and holds the daemon's one thread meanwhile

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-reads.ts:250`, `apps/desktop/src/daemon/daemon-chain-start.ts:562`
evidence: executed the probe C1 of `## Probes`; executed the probe C2 of `## Probes`
regression: round-1#1
recurs: round-1#1
```

Why it matters: the unit is the turn `readCommits` takes since `62d672e6c`. The frame's Q4 asks that a request goes on when the folder is back. The fix takes the turn of each request with a resting chain at every pass, every 3 seconds while a window is connected, and that repetition makes an old cost of `startRequest` matter.

A turn whose batch still holds has already read every member's record, in `batch`. For each resting chain it then calls `batchHeld`, which reads the records of all the other members from disk again (`othersOfRequest`). Each such read opens the `routing.md` of every directory under the worktree's `threads/` to find the one that names the branch. With `n` members, `r` of them resting, that is `n + r × (n − 1)` searches, all synchronous.

This is the ordinary state of a request with an open question, and it lasts until the person answers. In the probe, a request of 8 work items had 7 chains resting:

| Directories under each worktree's `threads/` | One turn | Reading all 8 records once |
|---|---|---|
| 6 more | 17 to 20 ms | 3 to 4 ms |
| 300 more | 583 to 625 ms | 81 to 116 ms |

In a repository that keeps its records, the daemon so stands still for about 0.6 seconds in every 3. What a person types into a pane is written on that thread, so it waits too. A small request, or a repository that settles its records at each release, does not notice it.

The two units shared with round 1's finding are `readCommits` and, for its finding 2, `startRequest`. The fix takes the sentence from the batch the turn holds, so a turn reads each record once. `requestBatch` and `holdSays` are imported there already. With it, the same probe gave 80 to 97 ms with 300 directories and 2 to 4 ms with 6, and the 14 cases of `daemon-request-without-folder.test.ts` passed.

```ts
// daemon-chain-start.ts, startRequest, in the branch of `turnHolds`:
for (const { id } of batch.workItems) {
  // The others are those of the batch this turn read, so a turn reads each record once however many chains rest.
  const again = heldAgain(resting(id), () => holdSays(requestBatch(batch.workItems.filter((other) => other.id !== id), request), (other) => this.store.workItem(other)?.item.title ?? String(other)));
  if (again !== null) this.chainSet(id, again);
}
```

The doc comment of `startRequest` says "with the sentence `batchHeld` now gives it"; with the fix it reads "with the hold's sentence as the batch this turn read gives it".

```aicd
verdict: fixed 25a395530
answer: the hold's sentence comes from the batch the turn already read, and a request with a turn waiting in the queue gets no second one.
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: a chain that rests on the hold starts with no press once the member without a folder is archived (`apps/desktop/src/daemon/daemon-archive.ts`, `archiveWorkItem` and the catch of `removing`), deleted (`daemon-work-items.ts`, `deleteOne`) or has its folder back (`daemon-reads.ts:250`), and at the daemon's start. The new cases hold each way with no pass to help the first two, and each way's turn is a broken case when taken out: the pass's and the start's in this round (`## Probes`). The turn that is late to a start starts nothing twice, since the turns run one after another and each reads the chain's state first; a case counts one round after passes 50 ms apart.

```aicd
confirms: round-1#2
```
What holds: a chain whose folder is away rests with "The work item waits: the folder of work item … is gone: …" and starts at the first turn after the folder is back (`daemon-chain-start.ts:573`). A folder that is back without its `.git` keeps it resting. The cases cover a chain that rested, one that was parked, and the folder without `.git`.

```aicd
confirms: round-1#3
```
What holds: `pr.md` and `changelog.md` hold the round's sentences, and each other sentence of the two that changed since is held by a case or by the code named below.

What matched: no chain starts that a person stopped. `request-hold.ts#startsAtTurn` takes a `parked` chain only where its record holds no open question, and otherwise one that rests on the hold. A `stopped` chain and one that rests at the end of its route, on the usage limit or on the work it is built after are left. The daemon has no way to park a chain on purpose: `parked` means open questions, by `protocol-chain.ts`.

What matched: no chain starts too early. The turn starts nothing while a member is framing or a question of the batch is open, and an open question of a parked chain's own record keeps it parked. A work item under archive or being deleted waits, and the case of the archive under way holds it.

What matched: a parked or resting chain that cannot start at the daemon's start is `stopped` with the reason, as after an answer: a file no commit holds, and a pull request that merged (`## Probes`, S1 and S2). This is the rule every refused turn followed before. Before the fix such a chain stayed as it was and said nothing of the reason.

What matched: the resolution of the merge keeps both works' promises. `followHead` gives `branchRefs` the directory `rewriteOf` found and asks with every name `pushedAs` gives, so the second name of #1954 is asked for a branch pushed under two. `branchRefs` reads the upstream's name and the own name by the directory it is given (`apps/desktop/src/daemon/pull-request-find.ts:176`), so a work item whose folder is gone gets both by its place in the branch. The comments there say so, no conflict marker is left in the tree, and each of the two seams turned a case red when broken.

What matched: no reader of #1954 looks for the records of a work item whose folder is gone. `merged-of-branch.ts#ownMerged` runs git in the worktree and `push-name.ts` reads the directory there, but both run only inside a sending. The two callers of the sending push from that worktree, and the chain and the press are refused before it where the folder is gone. `merged-meanwhile.ts` reads the stored pull request and asks GitHub, and no file.

What matched: `pr.md`, sentence by sentence. The ways out of the wait, the archive or the delete of a member whose folder stands, the next start, the wait of the member's own chain and its start once the folder is back, looked for while a window is connected and at the start, are each held by a case of `daemon-request-without-folder.test.ts` or by the code: `daemon-reads.ts:250`, whose pass runs only with a client, and the delete of `daemon-work-items.ts`, which asks nothing of the folder before the turn. The sentences on the route's change and on a branch that is gone read as round 1 left them.

What matched: `gaps.md`, sentence by sentence. The row of the screenshot run holds: the work's own change since `cd9c6c4bb` under the paths `screenshots` selects is two comments of `protocol-chain.ts`. The merge brought changes of the release dialog under those paths, and the work item commits no shot, so by `CLAUDE.md` *Work items across sessions and machines* no run is owed for them. The first row of *Not done* is round 1's row. The second agrees with the refusal of a file no commit holds (S1).

What matched: the six items of `## Rule changes` in `frame/design.md`. Each `from` stands once in the merged base's document and each `to` once in this tree's.

What matched: the first pair of `case-candidates.mjs`, `daemon-branch-record.test.ts:252` and `:331`, stands. One holds the write of a single word and the other the write of a request's batch, which are two paths of `daemon-word.ts`.

What matched: the second pair, `daemon-archived-record.test.ts:275` and `daemon-branch-record.test.ts:331`, stands. An archive removes the one folder and a hand the other, and each gets another refusal.

One subject: `apps/desktop/src/daemon/daemon-chain-start.ts` still holds one subject, which chain of a work item starts, when, and what holds it back; the 62 lines the change adds are the request's turn and the leave judged after the start's reads.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` still holds the watch of a work item's pull request, and the change adds the wiring of the look's place alone. At 994 lines it is 6 under the limit of 1000, so the next work that grows it has to cut it first.

One subject: `apps/desktop/test/daemon-pull-request.test.ts` still holds the cases of that watch, and the change adds the case of a pull request the look finds for a work item whose folder is gone. At 991 lines it is 9 under the limit.

## Nits

| What differs | Location |
|---|---|
| The chosen row says that a read of a branch that changes what is held of a record turns the request's chains. Since `62d672e6c` each pass turns every request with a resting chain, changed or not | `agentory/threads/1798075780-a-removed-folder-leaves-a-work-item-misread/frame/plan.md:13` |
| *Operational impact* names the start of a request that waited for a member without a folder alone. A chain that is parked with no open question, or rests on the hold, with every folder standing starts at the daemon's start too, as `pr.md` says | `agentory/threads/1798075780-a-removed-folder-leaves-a-work-item-misread/frame/plan.md:50` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the lint and the typecheck at the target, the merge's among them | `gaps.md` *Not verified* | the broad run |
| A chain whose turn comes while a session of a pane works in its work item: by reading, the start is refused and the chain is stored `stopped`, as at any refused turn before this work. Not run | `apps/desktop/src/daemon/daemon-chain-start.ts:581` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| C1, `node scripts/test-in-electron.mjs test/test_tmp_1922.test.ts` in a clone at the target: 8 work items of one request, the first with no batch, the other 7 resting on the hold, each worktree with 6 and then 300 more directories of records; `startRequest` taken 6 times and timed to the end of its queue, beside one `readRecord` of each | with 6: 16.9 to 19.8 ms a turn, 2.8 to 3.8 ms for the records; with 300: 582.5 to 624.6 ms a turn, 81.3 to 115.4 ms for the records |
| C2, C1 again with finding 1's fix applied in the clone | with 6: 2.5 to 3.9 ms a turn; with 300: 80.2 to 97 ms a turn |
| S1, the same file: a parked chain with no open question whose worktree holds a file no commit holds, and a resting one whose folder is away, at the daemon's start; then the folder moved back | the first `stopped` with "The worktree holds a change no commit holds, at loose.txt."; the second rested with the folder's name, and ran its round once the folder was back |
| S2, the same file: a parked and a resting chain whose stored pull request merged, at the daemon's start | both `stopped` with "The work item's pull request #5 merged, so no step of its route is left to run." |
| `node scripts/test-in-electron.mjs test/daemon-request-without-folder.test.ts` in the clone with finding 1's fix applied | 14 passed, the cases of round 1's P1, P2, P3, P5 and P6 among them |
| `agentic mutate apps/desktop/src/daemon/daemon-pull-request.ts`, the directory `followHead` gives `branchRefs` replaced by `null`, with `daemon-pull-request`, `chain-pull-request`, `chain-merged-by-hand` and `pull-request-watch` | red: "lists the branch's open pull requests under the name the remote holds the branch under" |
| `agentic mutate apps/desktop/src/daemon/pull-request-find.ts`, the read of the records on the own name's branch taken out, with `pull-request-send-head` and `pull-request-find` | red: "reads the branch under the upstream's name alone where another person's branch of the local name stands on the remote" |
| `agentic mutate apps/desktop/src/daemon/daemon-reads.ts`, the pass's turn taken out, with `daemon-request-without-folder` | red: 5 cases, those of a batch the branch gives, of a folder that is back and of a folder without `.git` |
| `agentic mutate apps/desktop/src/daemon/daemon-chain-start.ts`, the requests of parked and resting chains taken out of the daemon's start, with `daemon-request-without-folder` | red: both rows of "starts at the daemon's start the chain that" |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | the three files of the `One subject:` lines |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | the two `paired` lines judged above |
