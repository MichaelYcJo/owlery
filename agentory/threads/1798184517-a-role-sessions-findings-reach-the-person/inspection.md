# Inspection: 1798184517-a-role-sessions-findings-reach-the-person

The tables are those of the second part, phases 5 and 6. The run at `29d3aebe3` audited it as a first run does, since HEAD does not descend from the commits the first part's two blocks name. The run at `83a80852c` re-ran the rows that name it and read the change against the issue whole: no source or test file of the work changed between the two. `<clone>` is this inspection's own clone at the run's commit, and `<scratch>` its scratch directory. Each `agentic mutate` ran in `<clone>` with `--cwd apps/desktop` and `node scripts/test-in-electron.mjs --bail 1 <file>`.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| An orchestrator of the built bundle says `loses` of the finding that loses work, and the daemon's reader sorts by it (S20) | `gaps.md` row 3; `trail/phases/phase-6.md` *The run on the real path (S20)* | its commands, over the bundle built in a second clone at the audited commit, one real session on the model opus | holds: `follow-up` for both, `loses` on finding 1 and `convenience` on finding 2, one step that files and one that keeps, and `git status` prints nothing |
| A finding whose cost nobody said or could tell goes to the step that files | `trail/phases/phase-5.md`, the breaks of `settlement.ts` | `agentic mutate` on `chain/settlement.ts`, 3 breaks: an unsaid cost has no step, `unsettled` is kept, a put-off finding's cost block refuses the settlement; under `test/chain-settlement.test.ts` and `test/judgment-records.test.ts` | holds: 3 red |
| A step the record holds from an earlier run is found and not written again | `trail/phases/phase-5.md`, the breaks of `judgment-records.ts` | `agentic mutate` on `judgment-records.ts`, `found` taken out, under `test/judgment-records.test.ts` | holds: red |
| A `grounds:` line whose end is not whole gives no cost | `trail/phases/phase-5.md`, the breaks of `settlement.ts` | `agentic mutate` on `chain/costs-told.ts`, 2 breaks, under `test/chain-settlement.test.ts` | holds: 2 red |
| Neither a pull request's body nor a release's list says what a finding put off costs, under a heavy decision too | `changelog.md`, the paragraph on a public repository; `trail/phases/phase-5.md`, the breaks of `github.ts` | `node <scratch>/test_tmp_body.cjs`, `bodyRecords` over a repository git made whose one decision defers a finding and puts off two, one that `exposes`; `node <clone>/apps/desktop/scripts/settle.mjs --list` there | holds: the grounds stand without that end in both, and neither step is handed to the body. The break of `github.ts` gave no verdict: its cases waited 900 s for the machine |
| The orchestrator's text names only words the reader takes, and says `unsettled` for a doubt | `trail/phases/phase-6.md` *The cases shown able to fail* | `agentic mutate` on `role-bundle/agents/orchestrator.md`, 2 breaks, under `test/role-bundle-findings.test.ts` and `test/role-bundle-texts.test.ts` | holds: 2 red |
| One step files each finding sent to a `follow-up` but those the orchestrator said cost a `convenience`, and one keeps those: the first reason of the block at `29d3aebe3`, and `round-8#1` | `docs/aicd.md:135`, `docs/architecture.md:589` and their Korean editions | at `83a80852c`, `node <scratch>/test_tmp_texts.cjs`: `putOffSteps` over a finding each of `loses`, `convenience`, no word and `unsettled` | holds: the step that keeps names the `convenience` alone |
| After the merge the work item's line shows the step that files, and the view lists the one that keeps: the second reason | `docs/architecture.md:592` and its Korean edition | at `83a80852c`, the same run: `decisionMark` over a merged work item with each step | holds: "1 step for you" for the step that files, and nothing for the one that keeps |
| "Continue chain", or "New inspection" where that stands in its place, asks the question again: the third reason | `changelog.md`, the paragraph on the budget | at `83a80852c`, the same run: `inspectionOffer` over a stopped chain with no inspection, a `withheld` verdict and a lapsed inspection | holds: `chain`, `new` and `new` |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| A role hands a defect over in a form that says its cost, its place and whether it was run or read | the first part, merged as #2068; `chain/put-off-costs.ts#costsPrompt` and `daemon-chain-run.ts#runCosts` for the one new session | holds: the session asked for the costs alone may hold a `met:` block, and its step is recorded |
| A put-off finding of a round is sorted by what it costs a person, and one whose consequence nobody could settle goes to the issue | `chain/settlement.ts#putOffSteps`; `node <scratch>/test_tmp_texts.cjs`, one finding each of `loses`, `convenience`, no word and `unsettled` | holds in the code: the step that keeps names the `convenience` alone, and the documents and the role bundle say so |
| The person sees both in the window, and nothing is filed without them | the same run: `renderer/view/decisions.ts#decisionMark`, `renderer/view/kept-findings.ts#keptLines` | holds: the line counts the step that files, before the merge and after it, and never the one that keeps, which the view lists |
| What the sorting said, and by whom, stands in the record, and the person can turn it over | `chain/settlement.ts#costsTold` and the `grounds:` of both steps | holds: the decision's grounds hold each word said, each step names the orchestrator's word, and a kept row says that an issue may be filed for any of its findings |

## Notes

No note.

```aicd
target: 06f6d0cb54e41522434944e181274faed6e58680 against eb023a217bcb214bc32f43d4578b915791eb0464
Verdict: withheld reason: (1) `changelog.md` says "The body of a new pull request lists nothing a role met outside its work", and the body of the settle's pull request, which Owlery opens for a release, lists each finding nobody filed in the role's own words with its paths: `apps/desktop/src/daemon/settle.ts:194` writes the step's `does:` into the row, and `apps/desktop/src/daemon/release-settle.ts:104-113` writes the row into the body, so a finding that costs `exposes` is posted by Owlery; (2) `docs/product.ko.md:58` now gives "a delegated merge does not wait for that step" as why a kept finding is on no line, since the added sentence stands between the filing step and its reason, where the English edition and `apps/desktop/src/renderer/view/decisions.ts#decisionMark` give it as why the filing step stays on the line
```

```aicd
target: 8ea93cf54a7dd9a52652597a3927bc1e8d1a7f24 against eb023a217bcb214bc32f43d4578b915791eb0464
confirms: round-3#1
confirms: round-3#2
Verdict: cleared
```

```aicd
target: 29d3aebe3af2ad5387234d043cb0a9f91e079e5d against afc6901ca97b424bd8bc26fa0ff4b9d5bcb0baa8
Verdict: withheld reason: (1) `docs/aicd.md:135` says that of the findings a judgment sends to a `follow-up` "one step files an issue for each such finding that costs a person more than a convenience, and one keeps the others in the work item's list", and `docs/aicd.ko.md:135` says the same, so a finding whose cost nobody said or could tell reads as kept in the list, where `apps/desktop/src/daemon/chain/settlement.ts#putOffSteps` files each finding but a `convenience`, as the issue decides; (2) `docs/architecture.md:589` and `docs/architecture.ko.md:589` now give such findings two steps and still say "the work item's line shows this one after the merge until the person marks it taken", where `apps/desktop/src/renderer/view/decisions.ts#decisionMark` counts the step that files alone and shows the step that keeps on no line; (3) `changelog.md` says of the work item whose budget is spent "then press "Continue chain" in the work item's view", where `apps/desktop/src/shared/new-inspection.ts#inspectionOffer` offers "New inspection" and no "Continue chain" once the work item's inspection lapsed or its newest verdict is `withheld` or `undecided`, which a later round after a settlement can meet
```

```aicd
target: 83a80852c32c6cd78da0895b735a25d358f493d0 against d642704981f874f86134c2efac3c9561833373e9
Verdict: cleared
```
