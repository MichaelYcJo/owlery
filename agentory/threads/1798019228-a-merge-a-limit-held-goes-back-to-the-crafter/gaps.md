# Closing memo: 1798019228-a-merge-a-limit-held-goes-back-to-the-crafter

## Not verified

| Item | Who must answer |
|---|---|
| closed The desktop suite, the repository-wide lint and the typecheck at the work item's last commit | recorded in `trail/gate.md`: the work item's gate passed at `a2e528225`, and at `25c1c7d86` against 0c25fe594 with the typecheck and 423 test files for the change since |
| closed A1 to A3 on the real path: the chain rests on a value of the limit, a raised share lets it go on, a real crafter makes the merge and a real proofer reads it | ran `pnpm --filter @owlery/desktop run role:run:merge` at `3d2af56d5`: 1 passed, in 53 seconds. The chain rested with nothing merged, went on after the share was raised, a crafter's session concluded the merge with both parents right, Owlery committed the merge record, and a proofer's session read it in round 2 with no finding. The case holds no path left uncommitted, so a second run, on a copy of the case that was not kept, wrote a person's note into the worktree as the session began and gave the prompt H3's paragraph with its path: the crafter made the merge, left the note as it stood, and the chain stopped with a sentence that names it |

## Not done

The comment on `startPastHold` in `apps/desktop/src/shared/protocol.ts` does not name the next run that "Start now" can last. What it says is still true, and an edit of that file would owe a screenshot run of a window this work does not change.
