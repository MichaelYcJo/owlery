# Inspection: 1798075780-a-removed-folder-leaves-a-work-item-misread

`<run>` is `node scripts/test-in-electron.mjs` in `apps/desktop` of a clone at the audited commit.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The new cases fail against the sources before the change | `trail/phases/phase-1.md` and `trail/phases/phase-2.md`, the `agentic red` lines | `<run>` of `daemon-branch-facts`, `daemon-request-without-folder`, `daemon-branch-record` and `daemon-route-commit`, with `apps/desktop/src/daemon` as `52b3ac93b` holds it | holds: 26 of 47 cases failed, those of R1 to R3, R5, R6, R8, Q1 to Q5, C1 and C2 among them. The same files passed at the audited commit |
| With no place given to the late reversals, the case of R4 fails | `trail/phases/phase-1.md`, *The breaks* | `<run> test/daemon-late-reversals.test.ts`, `placeOf` in `daemon-wiring-work-items.ts` made to answer null | holds: 12 cases failed, that of R4 among them |
| With the held record not read, the hold's cases fail | `trail/phases/phase-2.md`, *The breaks* | `<run> test/daemon-request-without-folder.test.ts`, `batchItemOf` made to read the worktree alone | holds: 7 cases failed |
| With the batch refused whatever the record holds, the case of Q3 fails | the same table | `<run> test/daemon-branch-record.test.ts`, `needsWord` taken out of `answerBatch` | holds: that case failed alone |
| With no refusal for the folder, C1 fails, and with the folder not asked for after git's answer, C2 fails | the same table | `<run>` of `route-change` and `daemon-route-commit`, each break by itself | holds: C1 failed in both files under the first break, and one case of C2 alone under the second |
| Round 3's case passes on the code and fails under each of its two breaks, and no case that stands notices either | `trail/rounds/round-3.md` finding 1, deferred to #1074 | `<run>` of that case beside `daemon-request-without-folder`, at the audited commit, with the entry of `turnsQueued` taken out at the turn's end, and with one waiting turn for all requests | holds: it passed, then failed alone under each. The code has both properties, #1074 holds the case ready to paste, and `CLAUDE.md` *Review* defers an open `should` from round 3 on, so the deferral stands |
| The mended merge `f62f963ce` keeps both sides, and no conflict marker is left | `trail/rounds/round-2.md`, *Confirmations* | `git merge-tree --write-tree 51dd57f6e a24fc3d27` compared with `29b4a199f`; `git grep -nE '<<<<<<<\|>>>>>>>'` | holds: they differ in the conflicted places and in the cases that take the new parameter, each with the directory of this work and the two names of #1954. The markers the search finds are text that two test files assert. The other merges of the base equal git's own result |
| Nothing of `## Removes` stands | `frame/design.md` *Removes* | `git grep -n 'withoutDirectory\|are named by neither request' -- apps docs` | holds: no line |
| A chain whose work item's folder is gone rests after the batch's answers, and is not stopped | `apps/desktop/src/daemon/daemon-chain-start.ts`, the comment of `startRequest` | a probe: two work items of a request, the first with an open question of the batch, the second with no folder, its batch asking nothing and its chain resting; then `answerBatch` | holds for the code: `done`, and the second rests with "The work item waits: the folder of work item 2 is gone: …". `apps/desktop/src/shared/protocol.ts:153` says otherwise, reason 1 |
| The work item's own chain "goes on waiting and says which folder is missing" | `changelog.md`, "Nothing starts in the folder that is gone" | a probe: the second work item has no folder and its chain rests, and the first holds no batch yet | does not hold: the chain says "The work item waits for its request's other work items to be framed: Goes on." and names no folder, reason 2 |
| "It starts by itself once the folder is back" | the same item of `changelog.md` | a probe: the folder comes back at its path with one file no commit holds | does not hold: the chain is `stopped` with "The worktree holds a change no commit holds, at loose.txt.", stays so once the file is gone, and the window offers no inspection to start it, reason 3 |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| A request goes on where the branch of a member without a folder holds its answered questions, and a case holds it | `daemon-chain-start.ts#ChainStartSubject.batchItemOf`, `#startRequest`, `#branchesReadAtStart`; the cases of Q1 to Q5 | holds |
| A reversal made after the merge is still named without a folder after a restart, and a case holds it | `late-reversals.ts#LateReversalsSubject.read`; the case of R4 | holds |
| The facts of the branch's head and the sheet of its records are shown without a folder after a restart, and a case holds it | `record-source.ts#recordPlace`, `daemon-record.ts#RecordSubject.placeOf`, `daemon-reads.ts#ReadsSubject.readBranch`, `#readBackRecords`, `#readRecordFile`; the cases of R1 to R3 | holds |
| A change of the route of such a work item says that the folder is gone, and writes nothing | `route-change.ts#changeTaken`, `daemon-route.ts#RouteSubject.routeCommitted`; the cases of C1 and C2 | holds |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `pr.md:7`, the paragraph that opens "No chain starts in the folder that is gone" | It holds the two sentences of `changelog.md` that reasons 2 and 3 name, and they fail the same way |

```aicd
target: 147a85ecb against 52b3ac93b
Verdict: withheld reason: three sentences do not hold at HEAD, and the code does. (1) `apps/desktop/src/shared/protocol.ts:153`, the comment of `answerBatch`, which the change rewrote, says a refused start leaves the chain `stopped`, and that the answers are refused for any work item of the request as `answerQuestions` refuses its worktree, a folder that is gone among the causes; `daemon-chain-start.ts#ChainStartSubject.startRequest` leaves a chain whose folder is gone resting, and `daemon-word.ts#WordSubject.answerBatch` takes the answers where that work item needs none. (2) `changelog.md`, "Nothing starts in the folder that is gone", says the work item's own waiting chain says which folder is missing; while another work item still holds the request, it names that one and no folder. (3) The same item says the chain starts by itself once the folder is back; where the folder comes back with a change no commit holds, the chain is stopped and does not start.
```
