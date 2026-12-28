# Review round 6: 1798312221-a-build-does-not-wait-for-an-issue-done-elsewhere

```aicd
target: 1b9b1c880, fixes 204279050..1b9b1c880
```

The range changes two documents, one comment and the records, and no line of code. Every judgment below is by reading.

## Findings

None.

## Confirmations

```aicd
confirms: round-5#1
```
What holds: the rule on a build's wait in `docs/architecture.md` and its Korean edition now speaks of a local branch that lacks the merge commit or the repository's own closing commit, which is where `unheldSays` of `apps/desktop/src/daemon/prerequisite-hold.ts` names the branch to bring up. The two editions say the same. The comment of `mergeOwed` in `apps/desktop/src/daemon/chain/pull-request.ts` now leaves out the record the branch's head holds otherwise than the worktree shows, as `recordHoldOf` does. The class, each sentence the work wrote on who ends a wait, was listed and read in round 5, and the range adds no other such sentence.

What matched: the three nits of round 5. H1 of the frame says "nor a `personHold` alone", and the boxes `look` and `goes` of `user-flow.md` say what the hold's turn and the merge of the base do.

Cases that drive another program: none in the range, which changes no test file.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite and the repository-wide lint | row 3 of `gaps.md` | the broad run |

## Probes

| Command | Result |
|---|---|
| none: the range changes a comment, documents and records alone | |
