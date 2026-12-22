# Review round 6: 1797934796-a-delegated-merge-waits-while-its-release-closes

```aicd
target: bf4cb7720, fixes b9cc9c80c..da2c1bf36
```

## Findings

None. `round-5#1` stands deferred to #1837 and is not raised again.

## Confirmations

What matched: outside the work item's records nothing differs from 4bad62e9e, round 5's target, and inside them only `trail/rounds/round-5.md` does. da2c1bf36 takes back b392155ad whole, in both editions of `docs/architecture.md` and in `changelog.md`. So what round 5 found to hold there still stands, and so does its finding.

What matched: the close of `round-5#1` says what happened. The wording was committed at b392155ad and taken back by the commit after it.

What matched: #1837 is open and names both conditions the sentence leaves out: something left for the settle that the close does not wait for, and a delegated work item that is not the release's and whose pull request is open. It says that `docs/architecture.md` and the changelog lack them, and its *Done when* takes the sentences out of both editions with the fix.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the files of the layer `app` and the screenshot run, which this round did not run | `agentory/threads/1797934796-a-delegated-merge-waits-while-its-release-closes/gaps.md` | the broad run |

## Probes

None. The range changes no code, and leaves no document changed.
