# Closing memo: 1796129240-the-check-refuses-the-kind-and-recurs-lines

## Not verified

| Item | Who must answer |
|---|---|
| closed Phase 1's run of the check over this work item's own round records: `python3 pr-check/skills/code-review/scripts/chain_check.py --baseline origin/<the release branch>` at the branch's head after round 1, without `--post`, as `frame/plan.md` *Phases* row 1 *Verified by* gives it. It needs round records a proofer writes, and the crafter's build comes before any. | the orchestrator's run of `python3 -I pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.2` at `3ec6936a`, which exited 0 and refused no round's `kind:` or `recurs:` line (`frame/plan.md` *Judgments of the run*, the row of the fold after round 2) |
| closed Phase 2's second *Done when* item on the real path: the `inspection` check of the first pull request into the release branch that runs after this work merges, whose round records hold a `kind:` line, clones the release branch and names no `kind:` or `recurs:` line, read with `gh pr checks`, as `frame/plan.md` *Phases* row 2 *Verified by* gave it before the fold of `885a9121`. | no run this work item owes since the fold of `885a9121`: the item's run on the real path is `apps/desktop/test/records-place-workflow.test.ts`, which reads `.github/workflows/owlery-inspection.yml` in the tree and which phase 2 ran at `75fa2e3d`, exit 0 (`frame/plan.md` *Phases* row 2) |

## Not done

nothing
