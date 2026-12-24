# Inspection: 1798136113-a-work-item-merged-in-parts-keeps-its-rounds

`<case> <words>` stands for `node scripts/test-in-electron.mjs test/<case> -t "<words>"` in `apps/desktop` of a clone at the audited commit, with the break the row names made there first and restored after. `<check>` stands for `python3 <checkout>/pr-check/skills/code-review/scripts/chain_check.py`.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| Round 1's finding 1: the inspection's prompt keeps its sentence on an earlier part, held by a case | `agentory/threads/1798136113-a-work-item-merged-in-parts-keeps-its-rounds/trail/rounds/round-1.md` finding 1 | `merged-rounds.test.ts "small by count"`, whole and with `...earlierPartLine(given.rounds, given.part),` taken out of `inspectionPrompt` | holds: passes whole, and fails on the added assertion at line 122 with the line taken out |
| A small change, first judged clause: a case fails with the change taken back | commit `f82f9656a` | the run above | holds: the change is the assertion itself, and it alone catches the break |
| A small change, second judged clause: no format another program reads changes | commit `f82f9656a` | `git show f82f9656a` | holds: one line of one test file |
| The new cases are red against the check before the change | `trail/phases/phase-1.md` | `pr-check-merged-parts.test.ts "S1, S2, S3"` with `chain_check.py` of the base | holds: fails at line 64 |
| Mutant: a record at which the shared commits conflict is taken | `trail/phases/phase-1.md` | `pr-check-merged-parts.test.ts "at which the two commits"` with `or path in shared.conflicts` taken out of `merged_rounds.py` | holds: fails at line 253 |
| Mutant: the base's record is asked where the head holds the commit | `trail/phases/phase-1.md` | `pr-check-merged-parts.test.ts "as one branch"` with the `is_ancestor` line taken out of `closed_on_base` | holds: fails at line 121 |
| Mutant: the close's places are not compared in the daemon's reader | `trail/phases/phase-2.md` | `pr-check-merged-parts.test.ts "S5"` with `same(held.close.located, ...)` taken out of `merged-rounds.ts` | holds: fails at line 146 |
| Mutant: a run of another check counts where the repository alone holds its commit | `trail/phases/phase-2.md` | `merged-rounds.test.ts "owes each check"` with `commitNamed` in place of `heldCommit` for `run.commit` in `standing.ts` | holds: fails at line 149 |
| Mutant: the base's other work is not left out of a round's diff after a merge commit | `trail/phases/phase-2.md` | `merged-rounds.test.ts "after a rebase"` with `false` in place of the call to `brought` in `build-stages.ts` | holds: fails at line 167 |
| The run on #1794's second part, before its session joined the commits | `trail/phases/phase-1.md` | `<check> --root <clone> --baseline 9ba280f65` at `ade081461`, with the base's check and with this one, and with this one in a clone of that branch alone | holds: the base's check refuses the eight closes of rounds 1 and 2, and this one refuses none in either clone, leaving round 3's open finding, the gate and the inspection. The record names the commit wrongly, as *Notes* has it |

Histories of this audit's own, each built from `apps/desktop/test/merged-parts.ts` and put to the check, to the daemon's reader and to the daemon's step:

| History after a squash of the earlier part | The check | The daemon's step |
|---|---|---|
| The later part has no gate run and no inspection of its own | refuses both | gate |
| A merge of the base whose resolution takes the earlier fix back | a verifying round is owed | round |
| A round of the later part's own, whose commits a rebase left off the branch | refuses its close and its target | round |
| A finding added to the held last record and closed `rejected` | a verifying round is owed | round |
| A finding of the records whose close names code | the inspector's confirmation is owed | round, since the history's verdict left it unconfirmed |
| An earlier branch that was never merged, whose record names a commit that does not exist | refuses the close | inspection: it refuses no such close, before this work either, as `trail/phases/phase-2.md` says |
| The held last record deleted by a small later part, its earlier round confirmed | refuses nothing, as on one branch | cleared |
| A close by a commit that does not exist, which reached the base past a refusal | refuses nothing | cleared |
| The join of the earlier commits, then a small change | a verifying round is owed, since the earlier part's last fix counts too | round |
| Round 1's record names the base as a commit, then a small change | refuses nothing | round where the repository holds the earlier commits, and a stop on the last round's target where it does not |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| The check reads a `fixed` commit as standing where the base holds the work item's record of that round | `pr-check/lib/merged_rounds.py`, `chain_check.py#records` | holds: the same finding of the same record has to be closed by the same commit at the same places in the state the branch last shared with the base, and every other `fixed` commit off the branch is refused |
| `docs/` says how a work item merged in parts keeps its earlier rounds' closes | `docs/aicd.md` *The inspection and its check*, `docs/roadmap.md` *Releases and the tracker*, and their Korean twins | holds |
| The release note | `changelog.md` | holds: each sentence is what the check and the chain do at the audited commit |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `trail/phases/phase-1.md`, "At `ade081469`, the first parent of the merge that joined them" | no commit has that id: the first parent of `69744d44`, the merge that joined them, is `ade081461`. The text in its place: "At `ade081461`, the first parent of the merge that joined them" |

```aicd
target: 4a458485895bf20a1e50da35a7fc5b17080fd2cb against origin/release/next
confirms: round-1#1
Verdict: cleared
```
