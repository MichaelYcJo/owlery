# Review round 8: 1798184517-a-role-sessions-findings-reach-the-person

```aicd
target: e0dd0b32c, fixes 486608a25..e0dd0b32c
```

The verifying round over `0a941c6df`, which mends the three sentences the inspection withheld on, over the two commits that mend the nits of round 7, and over the merge `e0dd0b32c`, which took pull request #2102 in with no conflict. The work item's own commits change text alone. Round 7 closed no finding, so none is answered here. The three sentences now hold. The search for the same facts in other words found one more sentence of the first kind.

## Findings

### 1. The rule on putting a `should` off says that a finding whose cost the orchestrator could not tell is kept in the list, and Owlery files it

```aicd
severity: must
kind: unforeseen defect
location: `docs/architecture.md:589`, `docs/architecture.ko.md:589`, `agentory/threads/1798184517-a-role-sessions-findings-reach-the-person/frame/design.md:239`, `agentory/threads/1798184517-a-role-sessions-findings-reach-the-person/frame/design.md:244`
evidence: read `apps/desktop/src/daemon/chain/settlement.ts:421-422`, `docs/aicd.md:135`, `docs/architecture.md:532`, `apps/desktop/role-bundle/agents/orchestrator.md:508-524`
```

The sentence says that the daemon leaves "one step that files an issue for each that costs more than a convenience or whose cost nobody said, and one step that keeps the others in the work item's list". The words it names include `unsettled`, which the orchestrator says where it cannot tell. Such a finding has a word, and the word is no cost above a convenience, so the sentence puts it among "the others". `putOffSteps` files each finding but a `convenience`.

It is a `must` because the sentence says otherwise than `docs/aicd.md:135`, which this pass mended for the same reason, and which links to this section. It costs a person nothing while the app runs. A person or an agent who reads the rule expects an unsettled finding in "Kept findings", or changes the code to put it there, where no line of the inbox counts it. One comes to it by reading the rule. The fix is one sentence in each edition, in the words `docs/aicd.md` has now, and the same text in the two `to:` lines of the frame.

In `docs/architecture.md` and `frame/design.md:239`, in place of the clause from "the daemon leaves the person one step" to the end of the sentence:

```md
the daemon leaves the person one step that files an issue for each but those the orchestrator said cost a `convenience`, and one step that keeps those in the work item's list.
```

In `docs/architecture.ko.md` and `frame/design.md:244`, in place of the sentence that opens "데몬은 손해가 불편보다 크거나":

```md
데몬은 orchestrator가 손해를 `convenience`라고 말한 것을 뺀 지적마다 이슈를 올리는 단계 하나를 사람에게 남기고, 뺀 것들을 작업의 목록에 두는 단계 하나를 남깁니다.
```

```aicd
verdict: fixed 713437a10
answer: The round's two sentences stand in both editions and in the frame's two `to:` lines. The nits in *Scope* item 7, S15, R3's opening and the plan's row 5 say the same now. A search for the old words over `docs`, `apps` and the work item leaves the user flow's question, which files an unsettled one, and one proposal of the frame that sorts nothing.
```

## Confirmations

What matched: `docs/aicd.md:135` and `docs/aicd.ko.md:135` against `settlement.ts#putOffSteps`. Each finding sent to a `follow-up` is filed but those whose word is `convenience`, so one with no word, another word or `unsettled` is filed, and the two editions say one thing.

What matched: `docs/architecture.md:592` and `docs/architecture.ko.md:592`, the paragraph on a review that does not converge, against `apps/desktop/src/renderer/view/decisions.ts#decisionMark` and `apps/desktop/src/renderer/view/kept-findings.ts#keptLines`. After the merge the line counts the steps that file and stand `left`, a kept finding is in no count before the merge or after it, and the view lists it.

What matched: the budget paragraph of `changelog.md`, and the same words of `user-flow.md`, against `apps/desktop/src/shared/new-inspection.ts#inspectionOffer`. A stopped chain offers "Continue chain", or "New inspection" where the inspection lapsed or the newest verdict is `withheld` or `undecided`. `apps/desktop/src/daemon/daemon-chain-start.ts#startInspection` runs the step the records owe whichever was pressed, so either button asks the question again.

What matched: the same three facts in the other texts that state them. They hold in `docs/architecture.md:514`, `:532` and `:595`, `docs/aicd.md:287`, `docs/product.md:58` and `:120`, `docs/design.md:464`, `:485` and `:498`, and the Korean edition of each, in `apps/desktop/role-bundle/agents/orchestrator.md` and `apps/desktop/role-bundle/agents/inspector.md`, and in the rest of `changelog.md` and `user-flow.md`. This was a search on the words of each fact and a read of each sentence it gave, so it is a sample and not a proof that no other sentence exists.

What matched: the sentences that mend round 7's nits, in `gaps.md` and `frame/design.md`. The lines the merge brought into the documents state none of the three facts.

Cases that drive another program: none

## Nits

| What differs | Location |
|---|---|
| Item 7 says that the step files "those that cost more than a convenience" and that the other step "keeps the others", where the code files each but a `convenience`. S17 gives the rest, so no reader builds wrongly by it. S15 says that no filing step is written "Where no finding sent on costs more than a convenience", and one whose cost nobody said or could tell is filed: read "Where each finding sent on costs a `convenience`". The opening of R3 says the same as item 7 | `agentory/threads/1798184517-a-role-sessions-findings-reach-the-person/frame/design.md` *Scope* |
| The row of phase 5 says the same as *Scope* item 7 | `agentory/threads/1798184517-a-role-sessions-findings-reach-the-person/frame/plan.md` *Phases* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite whole and the lint at the merged tree, since this round ran no case | `gaps.md` row 1 | the broad run |

## Probes

| Command | Result |
|---|---|
