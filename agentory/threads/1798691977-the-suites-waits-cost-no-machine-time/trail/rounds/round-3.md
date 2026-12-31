# Review round 3: 1798691977-the-suites-waits-cost-no-machine-time

```aicd
target: 82f786a0e, fixes f48578d90..82f786a0e
```

The five cases that `9364addb3` and `f7d537f07` split or shorten, and the records of the range. The rest of the branch stands on rounds 1 and 2 and was not read again. The round leaves no finding open.

## Findings

None.

## Confirmations

What matched: whether each fact the old cases held is held by a case.

- `chain-stage-cut.test.ts`, S1 and S11: the old case went from a second closed daemon on to another branch and the commit. The first new case holds that what is kept after the second daemon equals what was kept after the first, and that the branch has no commit. The second new case goes on from that same kept state to the other branch and the one commit.
- `chain-stage-cut.test.ts`, S4 and S13, and Q13: the parts shared no state in the old cases, and each keeps its reads.
- The question left out of the finished commit: a break that takes it out turns the case of S4 and the first row of Q13 red, since the next chain then starts with no ruling.
- `daemon-release-hold.test.ts`, A6b: with the hold no longer begun at the release's own pull request, the case fails at its read of `holdsSince`. It now ends as the held work item's chain begins. The bring-up and the merge after the tag stand in the case of A2 and A4, and a merge with no tag that ends no hold in the first case.
- `daemon-release-hold.test.ts`, A6d: the first new case holds the lift, the late work's merge and no stop for the person until then, which the old case did not separate. The second holds S12 with the same reads as before.

What matched: whether a new case stands on a state no real chain gives. `closedInCommit` runs the real chain, as the old case did. `lateMerged` writes what the old case reached by the daemon: the first work item archived, the second's branch with the base merged into it and pushed to the release's branch as the stand-in's `pr merge` pushes it, its pull request stored as merged, and a close that stores `holdsSince: null` with nothing that lifted it, as `apps/desktop/src/daemon/daemon-release-close.ts:607` stores it. The one difference is that the settle's branch of the earlier tip is not on the remote. A settle's branch is named by its tip, so the new one meets nothing there, and `apps/desktop/test/daemon-release-settle.test.ts:552` starts a settle after the one of an earlier tip closed.

What matched: whether a new read can come too early. The release reads `closed` and tagged in one write (`apps/desktop/src/daemon/daemon-release-close.ts:694`), which ends the hold, so the lists that show the second's chain show the release closed.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints no line for these two files. Its two lines are the ones round 2 judged.

Cases that drive another program:

- `apps/desktop/test/chain-stage-cut.test.ts`, the six cases of the range: each daemon is closed once two processes hold the commit, shown by the hold; the release of the hold and the change of branch come after git ended; each last read stands on the chain ended, shown reached by `ended`
- `apps/desktop/test/daemon-release-hold.test.ts`, the three cases of the range: the check that runs is taken away once the second's pull request shows the hold and the close names that check; the last reads stand on the second's chain begun, on its pull request merged, and on the release closed, each awaited; `lateMerged` writes before the daemon starts

The nits of round 2 are mended. The answer of Q2, row 2 of `gaps.md` with its closure, and `changelog.md` agree with the cases as they stand.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the suite passes over the whole change | `gaps.md`, row 1 | the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs --reporter=verbose test/chain-stage-cut.test.ts test/daemon-release-hold.test.ts -t "holds from the release's own pull request\|gets one ruling"`, in a clone whose `cut-commit.ts` takes each question out of the record it finishes and whose `openClose` no longer calls `this.hold` where the close is owed | `Tests  3 failed \| 1 passed`: S4 and the first row of Q13 on the ruling that did not start, A6b on the release's close. The row of Q13 whose commit stood does not reach the break |
