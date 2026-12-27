# Review round 3: 1798364829-a-chain-that-stopped-reads-as-it-is

```aicd
target: f503ff7db09583469945b42c40f20251eb3b5203, fixes 57ef7d8466410760f095837f0d3f44cee67a40e3..f503ff7db09583469945b42c40f20251eb3b5203
```

The range changes sentences alone: `changelog.md`, two files of the frame, `docs/product.md` and `docs/design.md` in both editions. No code and no case moved.

## Findings

### 1. `docs/architecture.md` still says, in four places, that the line gives the reason of a stopped chain, which merged work's line no longer does

```aicd
severity: must
kind: unforeseen defect
location: `docs/architecture.md:170`, `docs/architecture.md:519`, `docs/architecture.md:549`, `docs/architecture.md:555`, `docs/architecture.ko.md:170`, `docs/architecture.ko.md:519`, `docs/architecture.ko.md:549`, `docs/architecture.ko.md:555`
evidence: executed `git grep -nE "the work item's line says why\.|with the reason on the work item's line|what was spent, which the work item's line shows\." -- docs/architecture.md`; executed `node scripts/test-in-electron.mjs test/test_tmp_merged.test.ts`; read `docs/product.md:79`, `apps/desktop/src/shared/line-state.ts:165`
```

Why it matters: `docs/product.md:79`, which this work wrote, says that once the pull request merged "a stop of the chain no longer holds" the line. The probe reads the line of such work as "Merged", and only the view says why the chain stopped. Before this work the line gave the reason on merged work too, so this change made the four sentences false, for as long as the work stays merged. `docs/architecture.md:519` stands in the paragraph that itself says what a chain does whose work merges while it runs.

Round 1 found this document behind on the waits, and the fix pass searched it for the waits. No search had read it for the stop. The four were found by reading each sentence of the document that says what a work item's line says or shows. That is a sample of the statements, since one can name the line in other words.

```md
docs/architecture.md, the end of each sentence
:170  and the chain stops with a sentence that names the budget and what was spent, which the work item's line shows until its pull request merges.
:519  A stage that fails or is stopped stops its one chain, and the work item's line says why until its pull request merges.
:549  A `withheld` verdict stops it, with the reason on the work item's line until its pull request merges.
:555  A stage that fails stops its one chain with the reason on the work item's line until its pull request merges, and the inspection stands.

docs/architecture.ko.md
:170  체인은 예산과 쓴 것을 적은 문장과 함께 멈추고, PR이 머지되기 전에는 작업의 줄이 그 문장을 보입니다.
:519  실패했거나 멈춘 단계는 그 작업의 체인 하나만 멈추고, PR이 머지되기 전에는 작업의 줄이 이유를 말합니다.
:549  `withheld` 판정이면 체인이 멈추고, PR이 머지되기 전에는 그 까닭이 작업의 줄에 나옵니다.
:555  실패한 단계는 그 작업의 체인 하나만 멈추고 PR이 머지되기 전에는 작업의 줄이 이유를 말하며, 검수는 그대로 섭니다.
```

```aicd
verdict: fixed 40267a1f7
answer: The four sentences hold the text proposed, in both editions.
```

## Confirmations

What matched: whether each new sentence is true beside the states around it.

- `changelog.md`, "once the merge is read and the chain no longer runs": holds for a chain that ran, stopped or rested as the merge was read, with a pane and with a question over the line. No "Finished" follows for the merge in any of them. Where the pane ends while the chain still runs, the one "Finished" comes at the chain's end, as the sentence leaves open.
- `changelog.md`, "Owlery refuses any of the three that still reaches it after it has read the merge, and changes nothing": holds, by the refusals round 2 ran in the built app.
- `docs/design.md:485` and `docs/design.ko.md:485`: `apps/desktop/src/renderer/view/facts.ts#chainSays` gives nothing where the pull request merged and the chain rests on a hold, and both places are gone then. A chain that stopped, and one at the end of its route, keep their sentence there, and neither edition says otherwise.
- `docs/product.md:79` and `docs/product.ko.md:79`: the decisions leave the line at the merge, as line 58 of each says, and a step left stays. "질문은" no longer says that a question alone holds the line, which a pane can hold too.
- `frame/design.md`, the row of the inspection's place, and `frame/plan.md`, the row on the prefix: both say what the documents and the base hold.

What matched: whether the two editions say one thing. They do in each sentence of the range.

What matched: whether another sentence of `docs/product.md` or `docs/design.md` states the old fact. None was found. `docs/design.md:464` lists what a line's text can be, and gives no state in which it is a stopped chain's sentence.

Cases that drive another program: none

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite as a whole at the head that merges. The row in the closing memo is open and says so. | `agentory/threads/1798364829-a-chain-that-stopped-reads-as-it-is/gaps.md` | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_merged.test.ts`, the probe of round 1 with work whose chain stopped or rested before the merge while a pane or a question held the line, and with a pane that ends before the chain does | exit 0. Stopped or rested on the usage limit, a pane working at the merge that then finishes: `finished/merged`, nothing told for the merge. The same with a question, then its answer: nothing told. A chain that ran on after the pane ended, then stopped: one "Finished". Stopped and merged: the line reads "Merged" and not the chain's sentence |
