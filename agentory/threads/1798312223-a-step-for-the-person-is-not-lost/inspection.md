# Inspection: 1798312223-a-step-for-the-person-is-not-lost

## Claims re-run

`<scratch>` is the inspector's own scratch folder, which holds two clones of the audited commit. `<suite>` is `node scripts/test-in-electron.mjs`, run in `apps/desktop` of a clone. `<daemon>` is `apps/desktop/src/daemon`.

| Claim | Source | Command | Result |
|---|---|---|---|
| The cases of #2021 and #2022 are red against the code before the change | `trail/phases/phase-1.md`, `trail/phases/phase-2.md` | `agentic red --from ca4edf28f --tests "<suite> test/chain-failed-steps.test.ts test/cut-commit.test.ts test/chain-merge-cut.test.ts test/chain-command-left.test.ts" <daemon>` | Red at the base and green at the audited commit: 44 of 74 cases fail with the base's code. The failures of `chain-failed-steps.test.ts` and `chain-command-left.test.ts` are at the steps they assert, such as an empty list where a step is due, and none is a failed import |
| `round-2#1`: the case it asks for is red against the code before the fix | `trail/rounds/round-2.md`, commit `a86cc3c89` | `agentic red --from 9872a0e62 --tests "<suite> test/chain-command-left.test.ts" <daemon>/chain-command-left.ts` | Red: one of 13 cases fails, "stay in the worktree's record after a refused call where the head, or the record it holds, cannot be read, and are named (S14)", since `decisions.md` is gone. Green at the audited commit, so the close holds |
| `round-2#1`, first judged clause of a small change: a case holds each behaviour the fix changed | `a86cc3c89` | `agentic mutate <daemon>/chain-command-left.ts`, with the failed read of the head's record taken as an empty record | Red, by the same case |
| `round-2#1`, second judged clause: the fix changes no format and nothing another part reads | `a86cc3c89` | `git show a86cc3c89` | Holds. The fix changes which reader of the head's record one function calls, that function's docstring, one case and `gaps.md` |
| The cases of the pane's steps hold `recordingSteps` | `trail/phases/phase-2.md`, `trail/rounds/round-2.md` | the same call, with six more breaks of the unit | 7 breaks, 7 red |
| Each stage command of a pane hands its steps to its record | `trail/phases/phase-2.md` | `agentic mutate` on `<daemon>/chain-command-stages.ts` (route, round, fix pass, inspection) and on `<daemon>/chain-command-comments.ts`, with `test/chain-command-left.test.ts` | 5 breaks, 5 red |
| The words of a failed stage's commit, and the sign its steps bear | `trail/phases/phase-1.md` | `agentic mutate` on `<daemon>/stage-outcome.ts` with `test/stage-outcome.test.ts`, and on `<daemon>/chain/answer-steps.ts` with `test/answer-steps.test.ts` | 8 breaks, 8 red |
| A failed stage keeps its steps beside a block Owlery refuses, and says where they are lost | `trail/phases/phase-1.md` | `agentic mutate` on `<daemon>/daemon-chain-stage.ts` with `test/chain-failed-steps.test.ts` | 3 breaks, 3 red |
| A build that asked, and a fix pass that left a finding open, sign their steps | `trail/phases/phase-1.md` | `agentic mutate` on `<daemon>/build-stages.ts` with `test/chain-failed-steps.test.ts` | 2 breaks, 2 red |
| A commit Owlery takes back leaves its steps, signed | `trail/phases/phase-1.md` | `agentic mutate` on `<daemon>/cut-commit.ts` with `test/cut-commit.test.ts` | 2 breaks, 2 red |
| The crafter's and the inspector's texts hold their new sentences | `trail/phases/phase-1.md`, `trail/phases/phase-2.md` | `agentic mutate` on the role bundle's texts, with the case files that read them | 4 breaks, 4 red |
| After a failed inspection that left a step, the gate's run stands and the next inspection runs without it, and the gate runs again only where `Check inputs` names the work records | `frame/design.md` row S18, as `7f5189179` wrote it. The paragraph of `changelog.md` that said otherwise is gone, and the file names no gate | a probe on `<daemon>/chain/standing.ts` and `<daemon>/chain/step.ts` at `2e0e10807`: a branch at a passed gate, then the commit of an inspector's step, under three values of `Check inputs` | As the row says. The step owed after the commit is the inspection with no `Check inputs` and with this repository's entry, and the gate where the entry names the whole tree |
| The run on the real path: one step, with its sign, after a fix pass that failed over a loose file | `gaps.md` row 1 | read of what the run wrote | As the row says: one commit of the record, and one step after the second pass |
| The removals of `frame/design.md` `## Removes` | `frame/design.md` | `git grep` for the words of each row | No removed unit, case or sentence was found standing |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #2021: what a failed stage left stands in the work item's records, or is said to be lost where the person reads why the stage failed | `<daemon>/daemon-chain-stage.ts`, `<daemon>/stage-outcome.ts`, `<daemon>/chain/answer-steps.ts`, `test/chain-failed-steps.test.ts` | Delivered |
| #2021: the same step left twice in other words does not stand twice with no sign, with the exceptions the item states | `<daemon>/chain/answer-steps.ts`, `<daemon>/stage-outcome.ts`, `<daemon>/cut-commit.ts` | Delivered. The exceptions were written before the branch's first commit outside `agentory/`, so they are part of the item |
| #2022: a `leaves:` block handed to the chain command stands in the records as from the daemon's chain, with a case for each stage that may leave one | `<daemon>/chain-command-left.ts`, `<daemon>/chain-command-stages.ts`, `<daemon>/chain-command-comments.ts`, `test/chain-command-left.test.ts` | Delivered. Cases stand for the judgment of the route, the round, the fix pass, the pass over line comments and the inspection |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `gaps.md` *Not done*, its last paragraph | It says the steps are lost where the daemon ends before their commit. They are lost only where it ends before it has kept that commit in the run folder. From then on the next daemon makes the commit, as `test/chain-failed-steps.test.ts` holds (S4) |

```aicd
target: 55399023a1fbd0e7adc5533400b87158cfa58382 against origin/release/next
confirms: round-2#1
Verdict: withheld reason: `changelog.md`, the paragraph "A failed inspection that left a step runs the broad gate again", is contradicted by HEAD: `apps/desktop/src/daemon/records-place.ts#defaultGateInput` leaves the work item's directory out of the gate's input, so the commit of a step leaves the gate's run standing (`chain/step.ts#gateHolds`) and the next inspection runs with no gate, by default and under this repository's `Check inputs`; the gate runs again only where `Check inputs` names the work records
```

```aicd
target: 2e0e10807fa38ed22e3c43476e7f569ab500e82b against origin/release/next
confirms: round-2#1
Verdict: cleared
```
