# Closing memo: 1796129240-the-check-refuses-the-kind-and-recurs-lines

## Not verified

| Item | Who must answer |
|---|---|
| Phase 1's run of the check over this work item's own round records: `python3 pr-check/skills/code-review/scripts/chain_check.py --baseline origin/<the release branch>` at the branch's head after round 1, without `--post`, as `frame/plan.md` *Phases* row 1 *Verified by* gives it. It needs round records a proofer writes, and the crafter's build comes before any. | the orchestrator, after round 1, as `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* has it take the run and close this row |
| Phase 2's second *Done when* item on the real path: the `inspection` check of the first pull request into the release branch that runs after this work merges, whose round records hold a `kind:` line, clones the release branch and names no `kind:` or `recurs:` line, read with `gh pr checks`, as `frame/plan.md` *Phases* row 2 *Verified by* gives it. It needs GitHub's runner, which the build's machine lacks. | the orchestrator, as `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* has it take the run and close this row |

## Not done

nothing
