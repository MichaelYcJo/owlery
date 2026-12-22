# Review round 7: 1797934796-a-delegated-merge-waits-while-its-release-closes

```aicd
target: 54d907406, fixes b51850ad9..54d907406
```

## Findings

None.

## Confirmations

What matched: line 559 of both editions of `docs/architecture.md`, and line 9 of `changelog.md`, equal the text of b392155ad, which the third inspection names as the whole repair. The three files hold no other difference from that commit. Outside the work item's records only the two editions changed since bf4cb7720, so no code did.

What matched: the three places are true of the code.

- The two editions name each condition. The release reads `open`, since `release-hold.ts#liftsHold` keeps the hold of a `closing` one whose tip is settled. The settle's pull request for the tip is closed, and something is left for the settle that the close does not wait for, or `daemon-release-settle.ts#startSettle` returns before it reads that pull request, through `judgmentRead`. The delegated work item is not the release's, or `workMerged` ends the same read earlier. Its pull request is open, so the failed read puts it among those the close waits for, and the close is not owed.
- Both editions say the same.
- `changelog.md` says "can lift", which holds without the two conditions.

What matched: the new row of `frame/plan.md`. The plugin's `skills/code-review/orchestration.md`, in the paragraph opening **A `should` is deferred unless its fix is small**, says that a repair a withheld verdict asks for is no finding and takes no close. The stop of a chain closes a round's open findings and binds their fixes, so it does not reach this repair. The close of `round-5#1` stays `deferred #1837` as the history of that round, and #1837 keeps the code.

What matched: #1837's text names both conditions and no longer says that the documents lack them. Its *Done when* still takes the sentences out of both editions with the fix.

## Nits

| What differs | Location |
|---|---|
| The row says that the stop bounds what a fix pass takes from a round. The plugin's text also binds an edit the orchestrator makes outside a fix pass; what keeps the repair out of its reach is that it is no finding. The row's conclusion stands. | `agentory/threads/1797934796-a-delegated-merge-waits-while-its-release-closes/frame/plan.md`, the last row of *Judgments of the run* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the files of the layer `app` and the screenshot run, which this round did not run | `agentory/threads/1797934796-a-delegated-merge-waits-while-its-release-closes/gaps.md` | the broad run |

## Probes

None. The range changes no code.
