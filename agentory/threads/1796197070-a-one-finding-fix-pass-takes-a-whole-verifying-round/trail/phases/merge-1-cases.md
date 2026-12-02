# Merge 1 cases: 1796197070-a-one-finding-fix-pass-takes-a-whole-verifying-round

The cases the fold `fda19181` owed S17 and S18, written at `90adcfd9`. No source file changed: the code held each case on its first run.

## The cases

- `apps/desktop/test/chain.test.ts`, describe "a fix pass after a settlement (#538, with S17)":
  - a settled round whose finding 1 is `deferred decision 4` and whose finding 2 the pass closed `fixed`, with a count small by `Small change`, owes the gate, then the inspection naming `round-1#2` alone, then `cleared` on a verdict that confirms it, and no round;
  - the same pass over the bound, or with no count, owes round 2; a settlement that closed a finding `rejected` owes round 2 whatever the count;
  - the settlement's own commit, changing `decisions.md` and the round's record in the work item's directory alone, with every finding deferred, owes the gate and then the inspection with no finding owed a confirmation.
- `apps/desktop/test/chain.test.ts`, in "what a chain does at the step `inspection`": an `undecided` verdict past the ceiling, on a small pass, keeps the step `inspection` with `round-1#1` owed; the ruling comes first where it is unruled, with `defer` offered; once ruled, the inspector is offered the carried question.
- `apps/desktop/test/chain-prompts.test.ts`: one inspection prompt given an owed finding and a carried question names the owed finding and the `confirms:` instruction, then the two verdicts and the question, then the paths.

## Seen red

Each run is `OWLERY_BACKGROUND=1 agentic mutate <file> --replace ... --tests "node scripts/test-in-electron.mjs <file>"` in `apps/desktop`, on the committed tree, which `agentic mutate` restored each time. Each mutant failed the new case named, and the file's tree stayed clean.

| Guard (`step.ts` unless named) | Mutant | New case that failed |
|---|---|---|
| the count lifts the round for a small pass | `((fixed \|\| outside) && !small)` to `(... && true)` | the small pass, at its first `gate` expectation |
| the count is read | `inspects && standing.count?.small === true` to `inspects` | the small pass, at the over-bound expectation |
| a `rejected` close owes the round | `rejected \|\| resolved \|\|` to `resolved \|\|` | the small pass, at the settlement's `reject` expectation |
| a deferred close owes no confirmation | `=== "fixed"` to `!== "rejected"` in `confirmationsOwed` | both settlement cases |
| the ruling comes first (`inspectionBefore`) | the ruling's condition made false | the S18 case of the inspection step |
| the prompt carries the questions beside an owed finding (`prompts.ts`) | `carriedShown` read only where none is owed | the S18 prompt case |
| the prompt names the owed finding beside a carried question | the owed line dropped where `carried` is given | the S18 prompt case |

## Checks

- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/chain.test.ts test/chain-prompts.test.ts`: 2 files, 73 cases passed (executed).
- `pnpm run typecheck` in `apps/desktop`: exit 0 (executed).
- The broad gate is not run here and stays the orchestrator's (`unverified`). No real `claude` started, nothing pushed.
