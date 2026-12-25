# Inspection: 1798136115-no-merge-while-the-chain-runs-again

## Claims re-run

Each case ran from `apps/desktop` of a clone at the audited commit, with the break the row names. "The six files" are `daemon.ts`, `daemon-word.ts`, `daemon-pull-request.ts`, `daemon-merge-pull-request.ts` and `daemon-wiring-pull-request.ts` of `apps/desktop/src/daemon`, with `merge-ask.ts` there taken out.

| Claim | Source | Command | Result |
|---|---|---|---|
| The six cases on M1 to M6 and the moved head are red against the code before the change | `trail/phases/phase-1.md`, *Runs* | `node scripts/test-in-electron.mjs test/merge-ask.test.ts`, with the six files and `src/shared/protocol.ts` as the merge base `fefd26a74` holds them | holds: exit 1, those six cases failed, each on a merge that was asked or on `pullRequestMerged` where the refusal is expected; the archive's case and the running chain's case passed, as the record says of cases red under a mutant alone. With no break, 9 of 9 passed |
| The read of the running chain in the watch is held by its case | `trail/phases/phase-1.md`, the last mutant | the same file, with `this.chains.has(item.id)` in the watch's `inTheWay` replaced by `false` | holds: exit 1, that case alone failed |
| The read of the head in the last look is held by its case | `trail/phases/phase-1.md`, the mutants of `merge-ask.ts` | the same file, with `now !== head` replaced by `false` | holds: exit 1, the case of the press over a moved head alone failed |
| The hook of the case of #393 scenario 32 is what keeps the first change from its commit | `trail/phases/phase-2.md`, *Seen red* | `node scripts/test-in-electron.mjs test/chain-pull-request.test.ts -t 'scenario 32'`, with the hook's `exit 1` replaced by `exit 0` | holds: exit 1, the case failed since the head moved |
| Close of `round-1#1`: a press queued behind another is judged by the route from the moment it came, and the case holds it | `trail/rounds/round-1.md`, finding 1 | `node scripts/test-in-electron.mjs test/merge-ask.test.ts`, with the read of the stored route moved into the queued act | holds: exit 1, the case of M3 and M6 alone failed, on request 4, answered `pullRequestMerged` |
| Close of `round-1#1`, first judged clause: a test holds the changed behaviour | `trail/rounds/round-1.md`, finding 1 | the row above | holds. The second press goes out on the same socket before the change, and each wait of the case stands on a state the daemon reached |
| Close of `round-1#1`, second judged clause: no format another program reads is altered | `d306377cd` | `git show --stat d306377cd` | holds: two test files, no source |
| T4, which `d306377cd` also holds and no round read: the case passes where the line came before the wait, and the old assertion failed there | `frame/design.md` T4 | `node scripts/test-in-electron.mjs test/screenshots-folder.test.ts -t 'own thread is blocked'`, with a busy pause of 5 s before `Atomics.wait`, once with the old assertion and once as it stands | holds: with the old one exit 1, `not-equal` in place of `ok`; as it stands exit 0. The wait still fails where the bound passes with no line, since that gives `timed-out` |
| Ten hosted jobs ran the shard and passed the file, and ten starts got no runner | `gaps.md`, row 2 | `gh api` on the jobs of the five attempts of run 51673395098, the logs of the ten jobs that ran, and the probe commit | holds: the probe commit's one parent is `e167b8e49` and it adds one workflow file; each of the ten logs reads `test/chain-pull-request.test.ts (31 tests)` passed; ten job starts ended `cancelled` with no runner name; no job that got a runner failed; the last ended within the third bound; the probe branch is gone |
| Each row of `## Removes` is gone | `frame/design.md` *Removes* | `git grep -n 'mergeWaits\|last read of GitHub' -- apps docs CLAUDE.md`, and a reading of both callers | holds: `mergeWaits` stands nowhere, and neither caller reads the base again or calls `gh pr merge` itself |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| The cause is named with a run: which head the merge named, and the state of the chain and the watch | `trail/phases/phase-8.md` of `1796557628-the-daemon-pty-and-process-cases-wait-on-time` in `4d092f203`, an ancestor of HEAD, and the first item of *Out* in `frame/design.md` | holds: the merge named the head the inspection had cleared, while the change of the route was stored and its commit owed, with the chain at rest. This work names and closes the span left after that |
| Where the daemon can merge while a chain runs, it refuses, and a case holds it without a timed wait | `apps/desktop/src/daemon/merge-ask.ts#askMerge`, its two callers, and `apps/desktop/test/merge-ask.test.ts`, "asks no merge where the work item's chain was started while GitHub answered the merge's reads" | holds: the look and the merge are one act of the worktree's turn, which a chain's start takes too, and the case waits on states alone. The one timed wait of the file, in the case of M1, stands beside the change's commit and not the running chain |
| Where the case is at fault, it waits for what it reads | `apps/desktop/test/chain-pull-request.test.ts`, the case of #393 scenario 32; `apps/desktop/test/screenshots-folder.test.ts` | holds |
| Ten hosted `unit` jobs in a row pass the file | run 51673395098, at `e167b8e49`, against `git diff e167b8e49..HEAD` | holds: a start that got no runner ran no test, so it neither counts nor breaks the row. The merge of the base since changes none of what `frame/plan.md` names as asking for the run again: not the file, not `merge-ask.ts`, not a caller of it. It changes `chain-run.ts`, which the file imports, by an option the file does not give, and daemon code the file runs over; the broad run passed at HEAD with it |
| The merge of the base `1b9ce0130`, which no round read | `git diff e167b8e49..HEAD -- apps/desktop/src/daemon`, for #1989 to #1992 | holds: it adds no taker of a worktree's turn or of a base's, so the list in `daemon.ts` and the order of the two turns stand. A parked chain that stays parked still starts through `daemon-chain-start.ts#beginChain`, in the worktree's turn. The request a record's read gives moves no head and no route. The option on submodules is given to no `rev-parse`, so the last look's git is unchanged |
| The release note | `changelog.md`, each sentence | holds |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `frame/design.md` *User flow*, "A press of "Merge" gains two reasons to be refused" | `daemon-merge-pull-request.ts#press` gains three: something under way in the worktree, a change of the route after the press, and a branch whose head moved or is gone. Text in its place: "A press of "Merge" gains further reasons to be refused: something under way in the worktree, a change of the route after the press, and a branch whose head moved or is gone. Each is said where its other refusals are said, so it owes no drawing." |
| `frame/plan.md` *Overlap with the release*, "#1977, #1971, #1204 with #783 and #1824 meet no file and no rule of this work", and the row of #1978, "At most `apps/desktop/src/daemon/daemon-chain-start.ts`" | #1977 is not in this branch and was not read. As merged, #1971 (`fefd26a74`) changed both editions of `docs/architecture.md`, in another section. #1978 (`159326287`) changed those, `daemon-word.ts` and `protocol.ts`, in other lines. #1204 (`e1b33204b`) and #1824 (`e0167137c`) changed both editions of `docs/aicd.md`, in other rules. Text in place of the sentence: "#1971 meets `docs/architecture.md`, and #1204 with #783 and #1824 meet `docs/aicd.md`, each with its Korean edition and in other sections or rules, and none meets a rule of this work.", with a sentence on #1977 from its own diff. Text in place of the cell: "`docs/architecture.md` and its Korean edition, `apps/desktop/src/daemon/daemon-word.ts` and `apps/desktop/src/shared/protocol.ts`, each in other lines than this work's" |

```aicd
target: bb7fa2256 against origin/release/next
confirms: round-1#1
Verdict: cleared
```
