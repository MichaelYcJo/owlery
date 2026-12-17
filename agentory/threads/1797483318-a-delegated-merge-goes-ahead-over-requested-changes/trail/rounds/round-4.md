# Review round 4: 1797483318-a-delegated-merge-goes-ahead-over-requested-changes

```iadd
target: 1901bbb22, fixes 5caaa8346..1901bbb22
```

This is a verifying round. It read round 3's record first, then issue #1359 through `gh issue view` and `routing.md`, then the inspection withheld at `ccc11a69a` (`inspection.md`), since the orchestrator spawned this round to read the mends of its two reasons. The range holds no merge of the base: `origin/release/v0.10.1` still stands at `dbb2d7616`. The round read every commit of the range:
- `ee70239a1` and `c89a57989`: round 3's fix and the docstring of its stand-in flag.
- `d7ec7b30e`: the mend of the inspection's second reason.
- `1901bbb22`: `user-flow.md`, the mend of the first reason.
- The orchestrator's records `08931c5a3`, `c85f2dc77`, `ceda5aa15`, `0d798c537`, `ccc11a69a` and `9225095e9`.

The case the fix adds drives a daemon that answers in its own time, so the round read it as `skills/code-review/when-a-case-acts.md` states. The round reached its answers to stage 1 before it opened the frame, `gaps.md`, `changelog.md` and the phase records at the target. The branch's worktree is written `<root>` below, and this round's scratch directory `<round-4>`.

Carried from earlier rounds and not established again:
- Where the press, the watch's read and the line's rule live.
- Round 3's reading of the resolution `cbdc28197`, which the range does not touch.
- The inspector's runs at `ccc11a69a` of the phases' mutation claims.

Every verdict below is this round's own.

## Findings

None.

## Confirmations

```iadd
confirms: round-3#1
```
What holds, executed and read. Round 3's close names `ee70239a1`. The case it added stands in `apps/desktop/test/watch-merge.test.ts:263-291`, beside the press case of Scope item 3, because only that file's world delegates its merge at a cleared head. It is not beside "S4 of #1342" as round 3's fix proposed; the close says why, and the reason holds (`watch-merge.test.ts#delegatedCleared`).

The inspector found that the case at `ee70239a1` acted before its state. The stand-in noted a `pr view` before it read its flags, so the case could set `view-held-1` and `view-fails-1` before the watch's own `pr view` had read them. `d7ec7b30e` mends that in two places:
- The stand-in now reads both flags into `h` and `f` before it notes the call (`watch-merge.test.ts:131-132`).
- The case now waits until the watch's `repo view` is noted after its `pr view` (`:279`).

The daemon calls `repo view` only once the `pr view` before it has answered. In the watch's read, `mergeRead` calls `repositoryFacts` on the pull request that `viewPullRequest` gave (`apps/desktop/src/daemon/daemon-pull-request.ts:557`). So the state the case waits on stands only after the watch's `pr view` process has read its flags and ended. Both counts are taken in the first work item's worktree alone (`callsIn(w.first)`). The press's own `repo view` (`daemon-merge-pull-request.ts:177`) came before the count was taken, since the press is already held at `gh pr merge`.

The case's later steps stand on states too:
- The press's read after the merge starts only after `merge-released`, which the case sets after both flags.
- The wait for `changesHold` ["dana"] can be met only by a new store of the watch, since the case has just asserted that the press's first write dropped it.
- The final read waits for the answer and for the state `merged`.

The round slowed the stand-in at five points, one run each, and the case passed every time (*Probes*):
- the inspector's point, 0.1 s after `n=${3##*/}` in the `pr view` arm;
- 0.1 s between the read of the flags and the note, on every call;
- 0.3 s at the start of every call, with the comments read slowed 0.5 s more;
- the `repo view` arm slowed 0.3 s after its note;
- the reviews read slowed 1 s.

With `changesHold: _changes, ` taken out of `withoutHeld` (`apps/desktop/src/daemon/daemon-merge-pull-request.ts:267`), the case fails at `watch-merge.test.ts:290`. The failure is the `toEqual` of the stored pull request, whose extra field is `"changesHold": [`. That re-runs the evidence of round 3's finding, and the case now holds the arm the finding named.

What matched: `user-flow.md` holds the flow `frame/design.md` `## User flow` names, read against the code. It shows:
- The line's wait in the words of `apps/desktop/src/renderer/view/line.ts#changesSays`.
- The section's hold in the words of `apps/desktop/src/daemon/merge-reviews.ts#changesHeldSays`.
- The button's sentence of `apps/desktop/src/renderer/view/merge-pull-request.ts`.
- The person's two ways out: the colleague approves or the request is dismissed, so the watch's next read finds no request; or the person presses "Merge".
- A failed reviews read: it holds the merge with the sentence "Owlery could not read the reviews of the pull request" and stores no request (`merge-reviews.ts:79` gives `changes: []`, and `apps/desktop/src/daemon/chain/pull-request.ts:151` carries no `changes` for it), so the line draws no row of a request.
- The press: it merges without reading a review and drops the hold (`afterRead`).

What matched: whether the fixes do what round 3 and the inspection asked, read. The range changes no code under `apps/desktop/src`. Its one change to `apps/desktop` is `watch-merge.test.ts`: the case, the stand-in's flags `view-held-<number>` and `view-fails-<number>`, and the stand-in's docstring (`:106`), which says what each flag does.

What matched: whether what worked before still works, executed. Every case of `watch-merge.test.ts` has its `pr view` go through the new flag line. That line reads only files a case sets, and only for `pr view`. Only the new case sets `view-fails-<number>`, and `view-held-<number>` keeps its hold as before. The rest of the file ran under no break this round, which leaves them to the broad run.

What matched: the seams the fix range touches, from its diff. It touches no seam under `apps/desktop/src`; the stand-in and the case are test scaffolding. The round re-ran round 3's break of `withoutHeld` against the new case, as above.

What matched: the crafter's and the orchestrator's labels are honest, read.
- The close of round 3 and the commit of `d7ec7b30e` label the crafter's runs as executed.
- The gate record names `ccc11a69a`, a commit before `d7ec7b30e`. The broad run after this round therefore owes `watch-merge.test.ts` again, as its listing of the files that read the change gives it.
- No record calls the suite passed at the target.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` The range does not change it, and the file still holds the pull request subject alone: the stage, the watch and the delegated merge, as its header states (809 lines, 806 at the merge base).

One subject: `apps/desktop/test/chain-pull-request.test.ts` The range does not change it, and it still holds the cases of the pull request stage of a work item's chain alone (838 lines, 836 at the merge base).

The case candidate `unreached export apps/desktop/test/chain-run.ts:147 GH_CALLS` stands, as rounds 2 and 3 found. No file imports this `GH_CALLS`. `chain-run.ts` reads it for `GhKind` and `callKind`, and its `export` stood at the merge base. The range does not change it.

The case candidate `unreached export apps/desktop/test/screenshots.ts:12 VIEWS` stands, as round 3 found. Only its own file reads it, and its `export` stood at the merge base. The range does not change it.

## Nits

| What differs | Location |
|---|---|
| The node of a failed reviews read, "The merge is held; the work item's pull request section says Owlery could not read the reviews …", has no edge out. In the code, the watch's next read reads the reviews again (S8), and the person may press "Merge" there as anywhere. A reader of the chart sees that hold as a dead end. | `agentory/threads/1797483318-a-delegated-merge-goes-ahead-over-requested-changes/user-flow.md` |
| The chart draws the button's sentence as following from the line's hold (`line --> button`). The button names the requests that the stored review events give, which the comments read stores. It does not read the hold, as *Scope* item 6 and its *Out* row on a fresh read at the press state, so the two can differ for a request newer than the last comments read. | `agentory/threads/1797483318-a-delegated-merge-goes-ahead-over-requested-changes/user-flow.md` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate at the target, the suite labelled `unverified`. The gate record names `ccc11a69a`, and `d7ec7b30e` changes `apps/desktop/test/watch-merge.test.ts` after it. | `agentory/config.json` `Broad gate` | the orchestrator |

## Probes

Each edit below was made through the `Edit` tool and restored after its run, and `git -C <root> status --porcelain` printed nothing after the last restore. Each run is `node scripts/test-in-electron.mjs test/watch-merge.test.ts -t "where the press's read after the merge fails"` in `<root>/apps/desktop`.

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.1`, in `<root>` | exit 0; named `apps/desktop/src/daemon/daemon-pull-request.ts` (809 lines, 806 at the merge base) and `apps/desktop/test/chain-pull-request.test.ts` (838, 836) |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.1`, in `<root>` | exit 0; two lines, `unreached export apps/desktop/test/chain-run.ts:147 GH_CALLS` and `unreached export apps/desktop/test/screenshots.ts:12 VIEWS` |
| The run, with `; sleep 0.1` after `n=${3##*/}` in the stand-in's `pr view` arm (the inspector's point) | exit 0; 1 passed, 11 skipped |
| The run, with a line `sleep 0.1` between the stand-in's read of the flags and its note of the call | exit 0; 1 passed, 11 skipped |
| The run, with a line `sleep 0.3` at the start of the stand-in and `sleep 0.5;` before its answer to the comments read | exit 0; 1 passed, 11 skipped |
| The run, with `sleep 0.3;` in the stand-in's `repo view` arm and `sleep 1;` in its arm of the reviews read | exit 0; 1 passed, 11 skipped |
| The run, with `changesHold: _changes, ` taken out of `withoutHeld` at `apps/desktop/src/daemon/daemon-merge-pull-request.ts:267` | exit 1; the case fails at `test/watch-merge.test.ts:290`, `AssertionError: expected { number: 1, …(12) } to deeply equal { number: 1, …(11) }`, the extra field `"changesHold": [` |
