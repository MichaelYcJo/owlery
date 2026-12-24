# Inspection: 1798075780-a-removed-folder-leaves-a-work-item-misread

`<run>` is `node scripts/test-in-electron.mjs` in `apps/desktop` of a clone. The runs were made at `dbaa7169e`, whose sources are those of the audited commit, and the rows on the mended case at the audited commit itself.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| Reason 1 of the withheld verdict is answered: the comment of `answerBatch` says what the code does | `apps/desktop/src/shared/protocol.ts:153` | a probe: a request whose second work item has no folder, asks nothing and has a resting chain; then `answerBatch` for the first | holds: `done`, and the second rests with the sentence that names its folder. `daemon-word.ts#WordSubject.answerBatch` asks the worktree only of a work item that takes an answer |
| Reasons 2 and 3 are answered: the chain names the folder once no other work item holds the request, and starts once the folder is back, or stops and says why | `changelog.md`, "Nothing starts in the folder that is gone" | two probes: the first work item not framed yet; the folder back with one file no commit holds; and the cases of Q4 | holds: the first says "… to be framed: Goes on.", the second stops with "The worktree holds a change no commit holds, at loose.txt.", and the cases start the chain at the folder's return |
| A change of the route made just before the folder went is committed once the worktree is back | `changelog.md`, "A change of its route is refused at once" | a probe: the folder goes under the try, the daemon ends, the next one starts without the folder, and the worktree is put back | holds: the store kept the change, and the next daemon committed it |
| The mended case of R5 expects the one read that is needed, and the read is not repeated | `f96c48726`; `apps/desktop/src/daemon/daemon-word.ts#WordSubject.readOwed` | `<run> test/daemon-branch-facts.test.ts`, and a copy of the case that notes git over three more passes | holds: `show HEAD:…/routing.md` stands once and each later pass runs its one `for-each-ref`. The read tells whether a renamed branch's name is owed a commit, and it is kept by the routing's text and the head. The facts cost no read, so R5 holds, and R8 speaks of a folder that is gone, where nothing is asked. No sentence of `changelog.md`, `pr.md` or the changed documents counts this read |
| `f96c48726`, which no round read: a case holds the behaviour | its diff | the case as it stood before the commit, and the mended case with the facts read again at each pass (`daemon-reads.ts#ReadsSubject.readBranch`) | holds: the earlier case failed on that one call, and the mended case and that of R8 failed under the break |
| `f96c48726`: it alters no format another program reads | its diff | `git show f96c48726` | holds: outside the records it changes one test file |
| The new cases fail against the sources before the change | `trail/phases/phase-1.md` and `trail/phases/phase-2.md`, the `agentic red` lines | `<run>` of `daemon-branch-facts`, `daemon-request-without-folder`, `daemon-branch-record` and `daemon-route-commit`, with `apps/desktop/src/daemon` as `2d7ea0a8f` holds it | holds: 26 of 47 cases failed |
| Each break below fails the cases that name it | `trail/phases/phase-1.md` and `trail/phases/phase-2.md`, *The breaks* | `<run>` with, one at a time: no place given to the late reversals; the held record not read; the batch refused whatever the record holds; no refusal of a change of the route; the folder not asked for after git's answer | holds: each was red, in R4, Q1, Q2, Q4 and Q5, Q3, C1 and C2 |
| The merge `0413c8c27` keeps both sides at the end of `deleteOne` | `trail/rounds/round-4.md`, *Confirmations* | `git merge-tree --write-tree` of its two parents compared with it; `<run> test/daemon-request-without-folder.test.ts` with the request's turn taken out there; `<run> test/daemon-branch-rename.test.ts` | holds: it differs from git's result in the two conflicted places alone, each with both sides; the case of the delete failed alone; the rename's cases passed. No conflict marker is left in the tree |
| Round 3's case passes on the code and fails under each of its two breaks | `trail/rounds/round-3.md` finding 1, deferred to #1074 | `<run>` of that case beside `daemon-request-without-folder`, whole and under each break | holds: it passed, then failed alone under each, so the code has both properties. `CLAUDE.md` *Review* defers an open `should` from round 3 on |
| Nothing of `## Removes` stands | `frame/design.md` *Removes* | `git grep -n 'withoutDirectory\|are named by neither request' -- apps docs` | holds: no line |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| A request goes on where the branch of a member without a folder holds its answered questions, and a case holds it | `daemon-chain-start.ts#ChainStartSubject.batchItemOf`, `#startRequest`, `#branchesReadAtStart`; the cases of Q1 to Q5 | holds |
| A reversal made after the merge is still named without a folder after a restart, and a case holds it | `late-reversals.ts#LateReversalsSubject.read`; the case of R4 | holds |
| The facts of the branch's head and the sheet of its records are shown without a folder after a restart, and a case holds it | `record-source.ts#recordPlace`, `daemon-record.ts#RecordSubject.placeOf`, `daemon-reads.ts#ReadsSubject.readBranch`, `#readBackRecords`, `#readRecordFile`; the cases of R1 to R3 | holds |
| A change of the route of such a work item says that the folder is gone, and writes nothing | `route-change.ts#changeTaken`, `daemon-route.ts#RouteSubject.routeCommitted`; the cases of C1 and C2 | holds |

## Notes

No note.

```aicd
target: 147a85ecb against 52b3ac93b
Verdict: withheld reason: three sentences do not hold at HEAD, and the code does. (1) `apps/desktop/src/shared/protocol.ts:153`, the comment of `answerBatch`, which the change rewrote, says a refused start leaves the chain `stopped`, and that the answers are refused for any work item of the request as `answerQuestions` refuses its worktree, a folder that is gone among the causes; `daemon-chain-start.ts#ChainStartSubject.startRequest` leaves a chain whose folder is gone resting, and `daemon-word.ts#WordSubject.answerBatch` takes the answers where that work item needs none. (2) `changelog.md`, "Nothing starts in the folder that is gone", says the work item's own waiting chain says which folder is missing; while another work item still holds the request, it names that one and no folder. (3) The same item says the chain starts by itself once the folder is back; where the folder comes back with a change no commit holds, the chain is stopped and does not start.
```

```aicd
target: f96c48726 against 2d7ea0a8f
Verdict: cleared
```
