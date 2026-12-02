# Merge 1, cases: 1796195987-a-review-that-does-not-converge-stops-the-work-item

The cases `frame/design.md` rows 19 and 20 mark "owed by the build", written against the code at `bb8358d8`. Every case passed on the first run against the code as it stands, so no source line changed and none is owed one.

## What was added

| Row | File | Case | What it holds |
|---|---|---|---|
| 19 | `apps/desktop/test/chain.test.ts` | `a hand resolution after a settlement`, first case | A last round whose findings a settlement all deferred owes the broad gate where the merge's resolution changed nothing a party wrote, and a verifying round, numbered one past it, where `Standing.resolved` holds a changed path or an unreadable merge. Held at the ceiling's round and past it. |
| 19 | `apps/desktop/test/chain.test.ts` | same describe, second case | The round the resolution owes leaves a finding open and is settled (`gateBefore` returns `settlement`), at the ceiling and past it, and asks nothing more once its settlement stands. |
| 19 | `apps/desktop/test/chain-settlement.test.ts` | `the settlement of a round a hand resolution owes` | The round `stepOwed` numbers after the settlement of round 5 is the ceiling's and is offered every value, the one after the settlement of round 6 is past it and is offered `defer` alone, its prompt says so, and `settlementOf` refuses `fix` and `reject` there. |
| 20 | `apps/desktop/test/chain-inspection.test.ts` | first of two, a daemon case | A chain cut between an `undecided` verdict and the ruling on it, then a merge of the base that git made, runs the gate (the merge brought a path of the gate's input), then the ruling, then the inspector, as run 2. |
| 20 | `apps/desktop/test/chain-inspection.test.ts` | second, a daemon case | The same cut, then a merge whose resolution adds a file neither parent holds, runs the round, the gate, the ruling and the inspector, in that order. |

The daemon cases start no real `claude`: the roles are the test's stand-ins (`roles`, `noted`). The hand resolution is `git merge --no-commit` followed by a file added before the commit.

## What each was shown against

Each mutant was run with `agentic mutate`, after the cases were committed. Each was `red`, and the failing line was read for the guard it names.

| Guard removed | Where | Failing lines |
|---|---|---|
| `\|\| standing.resolved.length > 0` in `stepOwed` | `src/daemon/chain/step.ts` | `chain.test.ts:548` and `:558` (the new cases), `chain.test.ts:93` (the existing case), `chain-settlement.test.ts:236`; and in the daemon, `chain-inspection.test.ts:410`: the stages after the cut read gate, ruling, inspection and no round |
| `const settled = frame?.settlements.some(...)` made false in `gateBefore` | `src/daemon/chain/step.ts` | `chain.test.ts:563` (the new case's `none` after the round's own settlement), beside the cases of scenarios 1 to 9 |
| `round > ceiling` read as `round > ceiling + 1` in `settlementWhy` | `src/daemon/chain/settlement.ts` | `chain-settlement.test.ts:240`: `expected 'settled' to be 'past'` |
| the line read of `lineSubjects` cut to its newest commit (`.slice(0, 1)`) in the reading of `unruled` | `src/daemon/chain/standing.ts` | `chain-inspection.test.ts:393` (git-made merge: the stages after the cut lack the ruling) and `:410` (hand resolution) |

Two guards hold row 19's ceiling reading: `round >= ceiling` and the settlement that stands after an earlier round in `gateBefore`. A mutant of one of them alone stays green because the other holds, so no case pins either alone. The cases pin the result, a settlement owed and then `past`, as `frame/design.md` row 19 states it.

## What was run

- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/chain.test.ts test/chain-settlement.test.ts test/chain-inspection.test.ts` in `apps/desktop` exited 0: 3 files, 81 cases, none failed or skipped. `executed`.
- `pnpm run typecheck` in `apps/desktop` exited 0. `executed`.
- The broad gate is not run here and the work item's gate record is older than these commits: it is owed by the orchestrator. `unverified`.

## Not shown

Row 20's second clause, that the round and the gate come first, is shown by the second daemon case with the round and the gate stages in their order. The ruling's own commit subject is read as `INSPECTION_RULING_SUBJECT` and was not mutated: the cases pass through the verdict's subject alone, since the ruling in both cases stands after the merge.
