# Review round 28: 1798715304-what-owlery-reads-is-read-as-it-is-written

```aicd
target: 3dac77c1a, fixes 51e3fd432..3dac77c1a
```

This round answers the one finding of round 27, issue #2080. It opens none.

## Findings

## Confirmations

```aicd
confirms: round-27#1
```
What holds: line 624 of `docs/design.md` and of `docs/design.ko.md` names the view `settings-merges`, once in each. Both sentences were read in their place. The view stands after the settings with the person's own setup and before the Accounts dialog, which is its place in the list of `apps/desktop/test/screenshots.ts`. The two editions say the same, and what they say is what the shot shows: the settings at their top, with the pattern named under the field. The sentence around the insertion still reads whole. Outside the records, the range changes these two lines alone.

What matched: whether the change does what the issue asks, whether what worked before still works, and whether the tests protect the change. Round 27 answered the three at 51e3fd432, and the range changes no code and no test since. It touches no seam, so it owes no break.

Cases that drive another program: none

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the repository's checks over the merged tree | `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/gaps.md` | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `git diff --word-diff=porcelain 51e3fd432 3dac77c1a -- docs` | one insertion in each edition, in the words of round 27's fix |
