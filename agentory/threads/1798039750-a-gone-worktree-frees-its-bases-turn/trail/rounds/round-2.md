# Review round 2: 1798039750-a-gone-worktree-frees-its-bases-turn

```aicd
target: 5d2e9d951, fixes 1c68f5090..5d2e9d951
```

A verifying round. The range changes the comment of `turnFreed`, one sentence of each architecture document and the records. No code that runs and no test changed.

## Findings

None.

## Confirmations

```aicd
confirms: round-1#1
```
What holds: both documents now name the routing and the person's choice, and a work item that was deleted, among what ends the wait. Read again against `apps/desktop/src/daemon/base-bring-up.ts:122-128` and each report of `mergeRead` in `apps/desktop/src/daemon/daemon-pull-request.ts`, the two editions say the same and each event they list frees the turn. The comment of `turnFreed` keeps the turn at running checks only where the read could judge the merge and found the inspection cleared, as the code does. The `to:` lines of *Rule changes* in `frame/design.md` stand word for word in the documents.

```aicd
confirms: round-1#2
```
What holds: `trail/phases/phase-1.md` now says that the file is past its budget in a loaded whole run, by how much the cases lengthen it, what they check, and why no lighter layer shows it, as `docs/testing.md` *The budget* asks.

What matched: the diff touches no seam, so the round broke none.

The five nits of round 1 are corrected, but for the wording the first two rows below take up.

## Nits

| What differs | Location |
|---|---|
| "waits, as before, while its checks have not ended" is still too wide, and round 1 gave that wording. A read that can judge the merge frees the turn while the checks run where the inspection is not cleared, or where the routing or the person's choice no longer gives Owlery the merge. Wording that holds: "Where the merge of the one ahead is still Owlery's to make and its inspection is cleared, the next work item waits, as before, while the checks of the one ahead have not ended or GitHub lists none." | `agentory/threads/1798039750-a-gone-worktree-frees-its-bases-turn/changelog.md:8` |
| The list after "until" is not whole, and round 1 gave that wording too: taking the merge back from Owlery, or deleting the work item, also ended the wait. Wording that holds: "the next one went on waiting behind it, though Owlery could no longer merge the one ahead." | `agentory/threads/1798039750-a-gone-worktree-frees-its-bases-turn/changelog.md:3` |
| "is brought up to date at that same read" does not hold in every case. Each pull request is read at its own time, so where the next one is not due in that turn of the watch, it is brought up at its own next read. Wording that holds: "The next work item is brought up to date at that read or at its own next one, and the one passed over is still not merged." | `agentory/threads/1798039750-a-gone-worktree-frees-its-bases-turn/pr.md:3` |
| "or git fails while the merge is judged": the read also frees the turn at an error that is not git's, as where Owlery cannot tell which remote to use. Wording that holds: "or the read ends in an error while it judges the merge from the clone". | `agentory/threads/1798039750-a-gone-worktree-frees-its-bases-turn/pr.md:3` |
| "where Owlery can still judge its merge" is too wide, as in the first row. Wording that holds: "The next one goes on waiting while the checks of the one ahead run or GitHub lists none, where that merge is still Owlery's to make and its inspection is cleared, and while GitHub does not answer." | `agentory/threads/1798039750-a-gone-worktree-frees-its-bases-turn/pr.md:5` |
| "Each case breaks a return of its own" is round 1's wording and wrong: S2 and S3 meet one shared return, as the item above it says. Wording that holds: "Each case holds a condition of its own". | `agentory/threads/1798039750-a-gone-worktree-frees-its-bases-turn/trail/phases/phase-1.md:12` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite over the tree that merges, and the time of `daemon-bring-up.test.ts` in a whole run | `apps/desktop/test/daemon-bring-up.test.ts` | the orchestrator, by the broad run |
| How GitHub itself answers; `gh` was a stand-in in every run | `apps/desktop/test/bring-up-world.ts` | the orchestrator, at the first use on GitHub |

Round 1 left open why a work item brought up once ended on "No inspection is cleared at the pull request's head". The probes below answer it: the test world causes it, and not this change. The world commits the same change to both branches, with the same message, author and time, and the two commits came out as one commit both branches hold (`apps/desktop/test/chain-run.ts`, `commitAll(place.worktree, "feat: greet")`). Once one branch merged, that commit was in the base. `treesSince` in `apps/desktop/src/daemon/commit-reads.ts` then took it as the commit the cleared commit last shared with the base, and took the base's own newer commit, which does not hold it, as the one the head last shared with the base. The difference of the two names `feature.txt`, so `pathsSinceCleared` read that path as changed by the base (`:560`). With a commit of its own on each branch, a second merge of the base lapsed nothing and both work items merged.

## Probes

| Command | Result |
|---|---|
| `test_tmp_lapse.test.ts -t probe` in a clone at the target, run through `node scripts/test-in-electron.mjs`: round 1's two orders of events, with the inspection of each branch read after each turn | in both, the work item left behind read `lapsed`: "The base's `feature.txt` changed after the cleared commit ... forked from it, and the head does not hold the base's content there." It was cleared until the clone fetched the other's merge |
| the same with one line of the world changed, so each branch's commit carries its work item's title | in both, the inspection stayed cleared, the work item left behind was brought up a second time, and both pull requests merged |
| `python3 -B pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/next --root <root>` on the committed tree | it names this round, the gate and the inspection as still owed |
