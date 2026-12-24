# Review round 1: 1798136105-a-chain-asks-where-a-person-can-answer

```aicd
target: 1c16bb38f against origin/release/next
```

## Findings

### 1. A person who answers both kinds of question a record holds can be left with a stopped chain that still asks for the answers they gave

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/chain-restart.ts:61`, `apps/desktop/test/chain-restart.test.ts:73`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_both.test.ts`, the probe of `## Probes`
```

Why it matters: an earlier build wrote questions that park a work item, and a picked branch or a stored work item can hold one beside an open question of the batch. The work item's view takes the first kind and the question screen the second.

The probe stood such a work item in no request, with its chain stored `parked`. The daemon gave it a request, as the change promises. The person answered the question that parks first. `daemon-chain-start.ts#resumeChain` then tried a start, `BATCH_WAITS` refused it, and `restartStopped` stored the chain `stopped` with "The chain did not go on after the answers. The work item waits for the answers of its batch, on the question screen." The person then answered the batch, and the daemon said `done`. `request-hold.ts#startsAtTurn` starts a chain that is `parked` or rests on the hold, so nothing started. The view kept the sentence that asks for answers that had been given, and `inspectionOffer` offered no start. In the other order the chain stayed `parked` and started after the second answer.

The line stood before this work, and a work item in a request meets it too. This work is what lets a work item in no request answer its batch, and `docs/architecture.md:565` now says that the answer starts a chain that rests on the question. The state needs a question of an earlier build, since no stage of this build writes one that parks (`decision-record-text.ts#withQuestion`). That is why this is a `should`.

With the condition below, the probe's chain stayed `parked` after the first answer and started after the second. One existing case then fails, `test/chain-restart.test.ts:73`, which expects `stopped` for a start from `parked`. The fix pass owes that case's change, the sentence on the cut chain in the comments of `restartStopped`, of `resumeChain` and at the head of `chain-restart.ts`, and a case that answers the two kinds in this order.

```ts
  // Its own open questions refuse the start, so it rests parked and their answers start it, whether the daemon's end cut it or the answers of its other questions tried the start.
  if ((from === "cut" || from === "parked") && (why === BATCH_WAITS || why === QUESTIONS_WAIT)) return { ...chain, state: "parked", says: PARKED_SAYS, since: now() };
```

```aicd
verdict: fixed 5911347ea
answer: a start from `parked` that the work item's own open questions refuse leaves the chain `parked`, so the answers start it in either order. `test/chain-no-request.test.ts` answers the two kinds in the failing order, and `test/chain-restart.test.ts` holds the value; both are red with the condition taken back to `cut` alone. 14503337f corrects two more comments that said the answers leave no open question at all. A sibling was reproduced and not taken: a work item parked outside its batch, whose request holds another that still waits, is stored `stopped`. That refusal is worded with the other work items' titles, so the condition does not reach it, and a request the daemon gives holds one work item, so this work does not lead there.
location: `apps/desktop/test/chain-no-request.test.ts`, `apps/desktop/src/daemon/daemon-chain-start.ts`, `apps/desktop/src/daemon/daemon-word.ts`, `agentory/threads/1798136105-a-chain-asks-where-a-person-can-answer/changelog.md`
```

### 2. Three comments still give the old reading of who is asked, beside comments of this change that give the new one

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/chain-command-stages.ts:422`, `apps/desktop/src/daemon/chain/judgments.ts:202`, `apps/desktop/src/daemon/daemon-chain-start.ts:800`
evidence: executed `git grep -n -i -E "was handed( over|$)|over from an issue" -- apps/desktop/src/daemon`, read `apps/desktop/src/daemon/stages-before-build.ts:285`, `apps/desktop/src/daemon/request-hold.ts:136`
```

Why it matters: the change defines "handed over from an issue" as an `issue.md` at the head and a request (`stages-before-build.ts#handedOver`), and says that a pane's judgment writes the batch whether or not the work item stands in a request (`#recordRouteJudgment`). Two comments now say otherwise. The comment of the chain command's `route` says that it writes the question where the work item was handed over from an issue, as the daemon's chain does. For a picked branch the command writes it and the daemon's chain does not. The comment of `routePrompt` gives the same condition for the models, which the command's `owed` also lists for such a work item.

The third is `batchOwedBeforeBuild`, which says `request-hold.ts#batchOwed` asks whether the work item "was handed over in a request". The change rewrote that unit's comment to "stands in a request", since the daemon can now give the request. The severity follows the review rule for two sentences of the tree that disagree, and no behaviour depends on them.

The search on these words is a sample. What else it printed is true or is the changed text.

```text
apps/desktop/src/daemon/chain-command-stages.ts, the comment of `route`, in place of
"with the route question of the batch in the same commit where the work item was
handed over from an issue, as the daemon's chain writes them
(`stages-before-build.ts#recordRouteJudgment`)":

  with the route question of the batch in the same commit where the head holds
  the directory's `issue.md`, the routing names no framer and the record holds
  no batch (`stages-before-build.ts#recordRouteJudgment`). The daemon's chain
  writes that question only for a work item that stands in a request, and the
  command, which does not hold the request, writes it either way

apps/desktop/src/daemon/chain/judgments.ts, the comment of `routePrompt`, in place of
"which its caller gives where the work item was handed over from an issue and its
record holds no batch yet (`stages-before-build.ts#modelsAsked`)":

  which its caller gives where `stages-before-build.ts#modelsAsked` says the
  judgment's choices are still to be applied or asked

apps/desktop/src/daemon/daemon-chain-start.ts, the comment of `batchOwedBeforeBuild`,
in place of "the work item was handed over in a request":

  the work item stands in a request
```

```aicd
verdict: fixed 5911347ea
answer: the three comments hold the record's text, with one condition added in the comment of `route`: that this is the route's first judgment, since a later one asks nothing. 5cec486ba corrects the row of R2 that marked that comment `stands`, and 5911347ea the row the nit names.
location: `agentory/threads/1798136105-a-chain-asks-where-a-person-can-answer/frame/design.md`
```

## Confirmations

What matched: the change does what the two issues ask. For #1978, each writer of a question of the batch in the daemon's chain reads the request (`apps/desktop/src/daemon/stages-before-build.ts:296`, `:751`), and `apps/desktop/src/daemon/daemon-record.ts:333` gives a request where a record already holds an open question. The view's "Answer the questions" and the question screen read that request through `apps/desktop/src/shared/batch.ts:54`, and a work item alone in its request is ready. For #1982, `apps/desktop/src/daemon/cut-commit.ts:490` says to commit the mended record where the head was read, and keeps the sentence for the worktree's text, which the next start commits or passes over.

What matched: what worked before still works. A work item in a request takes the same path in each writer, the chain command passes no request and writes as before, a creation from an issue stores its request before its record is first read, and the times and the order of the question screen are unchanged under the new head. An answer that finds the folder gone, a merge under way or another branch checked out is refused with a sentence that says why.

What matched: the tests protect the seams the diff touches. The build's claims break the calls of `daemon-chain-run.ts`, the call in `keep` and the decision of `takesRequest`. This round broke the five places inside `stages-before-build.ts` that hand `requested` on, and a case failed for each.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` holds the loop of a chain's run and the stages it runs, and its two added lines hand the work item's request to stages it already ran.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line, so no case is left to judge from it.

The choices of the `left to the build` rows hold. `requested` is a value handed in with a default that is true, and the one caller that leaves it out is the chain command, which cannot read the store. The request is given in `RecordSubject.keep`, which every read of a record passes, so the question and the request reach a list together.

## Nits

| What differs | Location |
|---|---|
| R2 marks the comment "or null where it was handed over in no request" as `stands`, and the build rewrote it to "stands in no request", as the phase record says. | `agentory/threads/1798136105-a-chain-asks-where-a-person-can-answer/frame/design.md` *R2 What the daemon's chain reads as a work item handed over from an issue* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite and the typecheck over the whole work item, `unverified` | `agentory/threads/1798136105-a-chain-asks-where-a-person-can-answer/gaps.md` | the orchestrator's broad run |

## Probes

`<clone>` is the round's clone of the branch at the target, and the commands of the launcher ran in its `apps/desktop`.

| Command | Result |
|---|---|
| `agentic mutate` on `apps/desktop/src/daemon/stages-before-build.ts` with `true`, or no value, in place of `requested` in `commitRouteOwes`, `routeStage`, `recordRouteJudgment` (`modelsAsked`, then `routeAsks`) and `commitLeftRoute`, over `test/chain-no-request.test.ts` and `test/chain-branch-name.test.ts` with `--bail=1` | 5 mutants, 5 red. N1's case failed on the first four and N2's on the fifth, each on the parked state, the prompt's models or the `recommends:` line. |
| `node scripts/test-in-electron.mjs test/test_tmp_both.test.ts`, a daemon over a stored work item in no request, its chain `parked`, its record holding an open question of the batch and an open one that parks, answered in both orders with four seconds after each answer | The question that parks first: `stopped` after both answers, with the sentence that the batch waits, and nothing started. The batch first: `parked` after the first answer, and the chain started after the second. The started chain then failed on the stand-in orchestrator's answer, which is the probe's own. |
| `agentic mutate` on `apps/desktop/src/daemon/chain-restart.ts` with the condition of finding 1, over the probe, `test/chain-restart.test.ts` and `test/daemon-word-questions.test.ts` | The probe's chain started in both orders. One case failed, `test/chain-restart.test.ts:73`, which expects `stopped` for a start from `parked`. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | One file, `apps/desktop/src/daemon/daemon-chain-run.ts`, 989 lines, and 987 at the merge base. |
