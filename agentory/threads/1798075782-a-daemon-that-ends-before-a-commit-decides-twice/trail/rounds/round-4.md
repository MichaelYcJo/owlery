# Review round 4: 1798075782-a-daemon-that-ends-before-a-commit-decides-twice

```aicd
target: 52fa95042, fixes 27ac47bc8..52fa95042
```

`<cut-run>` below is `node scripts/test-in-electron.mjs test/chain-judgment-cut.test.ts -t PROBE` in `apps/desktop` of a clone at the target. `## Probes` describes its cases.

## Findings

None.

## Confirmations

```aicd
confirms: round-3#1
```
What holds: a decision without a step no longer takes a later judgment's. Round 3's probe, run again, gains the step with the finding's own heading, and the new case fails once the search no longer ends at the next decision.

What matched: whether the new sentences on a rewrite by hand hold in every case. A settlement at the ceiling and a weighing, each rewritten to `fix` alone, start no orchestrator session and go on to the fix pass, with the `heavy:` line left and with it taken out. The chain reads such a decision by its sentence and does not read its `by:`, grounds or `heavy:` lines there (`apps/desktop/src/daemon/chain/settlement.ts` `settlementStands`). A sentence that leaves any finding to another value needs a close at the head, so the search and its refusal still apply to it. Both editions of `docs/architecture.md`, both `to:` texts and `changelog.md` say this.

What matched: whether the docstring of `stepLeft` now says what the function does. With two decisions that have no step and a step written late for the first, the function gives that step for the second too, as the sentence says. Where the headings and the branch are the same, both lines match and the step asks for the same issue.

What matched: whether the merge of the base contradicts this work. Git resolved both merges of the range with no change by hand. #1954 changes how a branch's merged pull request is found right before one is opened. Its code reads and writes no `decisions.md`, no round record and no `inspection.md`, and its two sentences in `docs/architecture.md` speak of the pull request alone. The search for a judgment ends before the chain reaches that step.

The opening comment of `apps/desktop/test/chain-judgment-cut.test.ts:1-9` says that nothing is asked again unless one of two things holds. The file's own cases hold a third: a judgment whose round or verdict a person took off the branch is asked again.

One subject: `apps/desktop/test/chain-judgments.test.ts` is the one file `node scripts/file-sizes-notice.mjs --grew origin/release/next` named, with the lines rounds 2 and 3 judged. It holds a chain whose rounds and fix passes are judged.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line.

## Nits

| What differs | Location |
|---|---|
| "so take out a `heavy:` line that still names a finding as open" leaves out the filing step. Where the rewrite takes a finding from `follow-up` to `fix`, the step stays `left` and still asks for an issue on the finding the fix pass fixed. Wording that holds: "so take out a `heavy:` line that still names a finding as open, and a step that still asks you to file an issue for one". | `agentory/threads/1798075782-a-daemon-that-ends-before-a-commit-decides-twice/changelog.md:15` |
| The failure scenario of the row on the filing step does not name the limit the docstring of `stepLeft` now states: where two decisions stood without a step, a step written late for the first is taken for the second. | `agentory/threads/1798075782-a-daemon-that-ends-before-a-commit-decides-twice/frame/plan.md:9` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The desktop suite whole, with the lint and the typecheck, on the merged tree | `gaps.md` `## Not verified` | the broad run: the orchestrator, once the rounds end |

## Probes

The probes are cases added to `chain-judgment-cut.test.ts` and `judgment-left.test.ts` in the clone. They stay in the round's scratch directory, and the clone is gone.

| Command | Result |
|---|---|
| `<cut-run>`: round 3's case, a later judgment's step below a decision with none | steps 3 and 4, the second with the finding's own heading |
| `<cut-run>`: a settlement at the ceiling rewritten to `fix` alone, with the `heavy:` line left and with it taken out | no orchestrator session in either; decision 1 alone; the fix pass closed each finding `fixed`; the `heavy:` line stands where it was left; step 2 stays `left` |
| `<cut-run>`: a weighing rewritten to `fix` alone | the same, with no `heavy:` line |
| `node scripts/test-in-electron.mjs test/judgment-left.test.ts`, with a case of two decisions without a step and one step written late for the first | the step is given for both |
| break: the bound at the next decision taken out of `stepLeft`, with the same command | red: the case of round 3's finding 1 |
