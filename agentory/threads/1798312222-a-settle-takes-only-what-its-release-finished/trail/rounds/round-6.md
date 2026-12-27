# Review round 6: 1798312222-a-settle-takes-only-what-its-release-finished

```aicd
target: ae277f48c, fixes fcced29c9..ae277f48c
```

`<scratch>` below is the round's scratch directory. The range is one merge of `release/next` at `d09214f37` (#2106), with no commit of the branch's own beside it, so the round reads the merge's resolution and holds this work's diff against the merged tree.

## Findings

No finding is open.

## Confirmations

What matched: the resolution keeps both sides in each of the seven files. Of the documents and the role bundle's texts that either side changed, no sentence that one side added is missing from the merge, none that one side removed came back, and no sentence stands that neither side wrote. The imports of `daemon-chain-run.ts`, `settle.ts` and `chain-judgments.test.ts` are the union of the two sides', and the new case of #2106 in `settle.test.ts` stands whole beside this work's title.

What matched: the code #2106 added bounds itself to the part under review where it must, by the values it is handed. Each reader, by whether it needs a bound of its own:

| Code | Which round it reads | Needs a bound of its own |
|---|---|---|
| `chain/settlement.ts` | `settlementSplit`, `settlementOf`, `settlementGrounds` and `putOffSteps` take the round of the step owed, which is the newest of the record, and its open findings. `settlementWhy` and the prompt take the ceiling and `settledBefore`, and `daemon-chain-run.ts#runSettlement` hands them the part's (`part-bounds.ts`) | no |
| `chain/put-off-costs.ts` | `costsPrompt` and `costed` take the findings Owlery put off in that same round | no |
| `chain/costs-told.ts` | reads one `grounds:` line, and each cost stands under `round-<N>#<n>`. A later part goes on with the numbers, so no name of an earlier part is one of its own | no |
| `daemon-chain-stage.ts` | the `silent` stage reads how a session ended, and no round | no |
| `chain-command-stages.ts` | #2106 does not change it. It compares the round with the part's ceiling, and a pane is asked no cost | no |
| `judgment-left.ts` | `closingLeft` and `stepLeft` match the round's number and the blob of its record, or the step's findings by name, so an earlier part's judgment is not taken for this part's | no |
| `settle.ts#listMarkdown` | lists every decision of the work items the release lists, an earlier part's among them, each without the end that says a cost | no |

The probe shows it: after an earlier part of four rounds whose round 4 was settled, rounds 5 and 9 with an open `should` owe the weighing and not the settlement, round 10 owes the settlement as the ceiling, and round 11 as past it. The earlier part's settlement is found for round 4 and not for round 5 with the same finding numbers. A cost is asked for an earlier part's finding in one case alone, where that part's last round is still the newest of the record and holds the finding open, so that nobody has answered it. That is the round the order owes a weighing for without this work too.

What matched: this work's settle reads the steps #2106 leaves as `docs/architecture.md:470` says. A step that files an issue keeps the directory until it is marked taken, and a pull request's body gets its number alone. A step that keeps a finding in the list keeps no directory, and its own `how:` tells the person that a settle can remove the record. An open phase keeps the directory beside either of them, so what an earlier part put off stays with the work item until its last part merges. The release's list names no cost.

What matched: the sentences of both works in the rule on a review that does not converge, in both editions of `docs/architecture.md` (line 592), in the rule on the weighing (line 589), and in `apps/desktop/role-bundle/agents/orchestrator.md` *A round's open findings are settled from the code and the policy*, read against `chain/step.ts#gateBefore`, `runSettlement`, `runWeighing`, `runCosts` and `part-bounds.ts`. H5 and the rows S15 to S20 of `frame/design.md`, and the entry of `changelog.md` on a later part's rounds, hold at the merged tree.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints no line, and `node scripts/file-sizes.mjs` names no file.

One subject: `apps/desktop/src/daemon/chain-command-stages.ts` the chain command's calls for the stages of a work item.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` the loop over the steps a work item's records owe and the stages it runs.

One subject: `apps/desktop/test/build-stages.test.ts` the functions of `src/daemon/build-stages.ts` called with no daemon.

One subject: `apps/desktop/test/chain-judgments.test.ts` the daemon's chain where its rounds and fix passes are judged.

One subject: `apps/desktop/test/role-bundle-review.test.ts` what the role bundle tells the parties that review the work.

Cases that drive another program: none

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the suite passes at the merged tree | rows 1 to 6 of `gaps.md` | the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs` over `chain-judgments`, `settle`, `judgment-records`, `chain-settlement`, `merged-rounds`, `put-off-costs`, `judgment-left`, `chain-inspection`, `finding-step`, `role-bundle-findings`, `budget-hold` and `answer-steps` of `test/`, in a clone at the target | exit 0: 12 files and 197 cases pass |
| `node <scratch>/test_tmp_seams.cjs`, over the target's code bundled: `gateBefore`, `settlementWhy` and `closingLeft` for a later part after four rounds, and `readRemoval` and `listMarkdown` over six directories with each step left or taken and the plan open or done | the answers above. The removal takes the directory whose plan is done and whose one step keeps a finding, and the one whose filing step is taken. It keeps each with an open phase, and the one whose filing step is left |
