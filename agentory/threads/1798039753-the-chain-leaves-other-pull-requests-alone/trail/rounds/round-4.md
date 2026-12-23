# Review round 4: 1798039753-the-chain-leaves-other-pull-requests-alone

```aicd
target: 9a14535fc, fixes 45d2c8baa..9a14535fc
```

The round reads the one test file the range changes, `apps/desktop/test/shot-links-stage.test.ts`, against the frame. Round 3 opened no finding, so no close is owed an answer. The round opens none.

## Findings

None.

## Confirmations

What matched: both counts are what `frame/design.md` promises. *Scope* item 1 gives each turn of the chain one read of the stored pull request, which serves the turn's first stage, and a second read in a turn only for a stage that starts later in it.

- The chain started after the new commit owes the round, the gate, the inspection and the pull request stage. Each opens a turn, and the proofer's answer asks no question, so no stage starts later in one. That is four reads. The stage then lists, and its count of the links refuses the body before any `gh pr edit`.
- The chain started after that failure owes the pull request stage alone, since the head is cleared. That is one read, then the list, the edit and the stage's own read of what it sent. The read before a create (*Scope* item 2) is owed at neither start, because the list holds an open pull request.

What matched: the first expectation of the case still reads `["pr list"]`, which is right. The work item stores no pull request at that start, and S5 promises no added call there.

What matched: the case holds what it held. The refusal at the open pull request is still shown by the list with no `gh pr edit` after it. `edited` is still the body of the `pr edit` call, which moved from the second to the third place of that start's calls, so the index moved with it. The assertions on the section, on the person's line and on the unlinked files are unchanged.

What matched: both comments are true. The first names the four turns in the order the chain runs them. The second says that the stage alone is left and that one read comes before it.

`trail/gate.md` holds the two runs at f4e97a301 that failed in this file alone, as the target's commit answers.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the changed file passes at the target, with the other files that the gate's next run owes | `apps/desktop/test/shot-links-stage.test.ts` | the broad run |

## Probes

| Command | Result |
|---|---|
