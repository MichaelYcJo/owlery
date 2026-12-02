# Merge 1 cases: 1796197070-a-one-finding-fix-pass-takes-a-whole-verifying-round

The cases the fold `fda19181` owed S17 and S18, written at `90adcfd9`. No source file changed: the code held each case on its first run.

## The cases that stand

- `apps/desktop/test/chain.test.ts`, "owes the gate and the inspection, naming the finding left to fix alone and not the one deferred, and no round, where the pass is small by count; and the round where the pass is over the bound or the settlement rejected a finding, whatever the count (S17)": a settled round whose finding 1 is `deferred decision 4` and whose finding 2 the pass closed `fixed`, with a count small by `Small change`, owes the gate, then the inspection naming `round-1#2` alone, then `cleared` on a verdict that confirms it, and no round; the same pass over the bound, or with no count, owes round 2; a settlement that closed a finding `rejected` owes round 2 whatever the count.
- `apps/desktop/test/chain-prompts.test.ts`, "names the findings owed a confirmation and offers `cleared` and `withheld` alone with each carried question, in one prompt (S18)": one inspection prompt given an owed finding and a carried question names the owed finding and the `confirms:` instruction, then the two verdicts and the question, then the paths.

## The cases that went, and why

Round 3 found two of the cases of `90adcfd9` hold only what their group already holds, and a fix pass removed them.

- The S18 step case in "what a chain does at the step `inspection`" asserted the step `inspection` with `owed` beside an `undecided` verdict, and two calls of `inspectionBefore`. The S4 case of "the step a chain owes" holds the step at an `undecided` newest verdict, and #538's scenario 13 and 14 cases hold the ruling and the offer of two verdicts with a carried question, on the same inputs. The ruling's order stands in those cases, and the prompt case above holds the one fact S18 added.
- The second S17 case asserted that a settlement's commit in the work item's directory, with every finding deferred, owes the gate and then an inspection with nothing owed. #538's case "owes a verifying round after the last round's settlement" holds the gate after that commit, and the first S17 case holds that a deferred finding is owed no confirmation.

The red runs below of the guards those two cases named also fail the cases that stand or #538's, as round 3's probes show; the rows for the ruling's condition and for the deferral name the case that holds each now.

## Seen red

Each run is `OWLERY_BACKGROUND=1 agentic mutate <file> --replace ... --tests "node scripts/test-in-electron.mjs <file>"` in `apps/desktop`, on the committed tree, which `agentic mutate` restored each time. Each mutant failed the case named, and the file's tree stayed clean.

| Guard (`step.ts` unless named) | Mutant | New case that failed |
|---|---|---|
| the count lifts the round for a small pass | `((fixed \|\| outside) && !small)` to `(... && true)` | the small pass, at its first `gate` expectation |
| the count is read | `inspects && standing.count?.small === true` to `inspects` | the small pass, at the over-bound expectation |
| a `rejected` close owes the round | `rejected \|\| resolved \|\|` to `resolved \|\|` | the small pass, at the settlement's `reject` expectation |
| a deferred close owes no confirmation | `=== "fixed"` to `!== "rejected"` in `confirmationsOwed` | the first S17 case, and #538's settlement case (the second S17 case that failed is removed) |
| the ruling comes first (`inspectionBefore`) | the ruling's condition made false | #538's scenario 13 case (the S18 step case that failed is removed) |
| the prompt carries the questions beside an owed finding (`prompts.ts`) | `carriedShown` read only where none is owed | the S18 prompt case |
| the prompt names the owed finding beside a carried question | the owed line dropped where `carried` is given | the S18 prompt case |

## Checks

- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/chain.test.ts test/chain-prompts.test.ts`: 2 files, 73 cases passed at `90adcfd9`; after round 3's removal `test/chain.test.ts` alone passes, 47 cases (executed).
- `pnpm run typecheck` in `apps/desktop`: exit 0 (executed).
- The broad gate is not run here and stays the orchestrator's (`unverified`). No real `claude` started, nothing pushed.
