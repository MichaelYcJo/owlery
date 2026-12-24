# Review round 2: 1798136105-a-chain-asks-where-a-person-can-answer

```aicd
target: af78b1923, fixes 1c16bb38f..af78b1923
```

## Findings

### 1. Three comments still say that the answers to the questions that park end the park, or that a start refused after them stops the chain

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/shared/protocol-chain.ts:84`, `apps/desktop/src/shared/protocol.ts:151`, `apps/desktop/src/renderer/column.ts:278`
evidence: executed `git grep -n -E "ends the park|could not start again after its answers" -- apps docs`, and the probe of `## Probes`
regression: round-1#1
```

Why it matters: fix pass 1 changed `chain-restart.ts#restartStopped`, so a parked chain whose start its own open questions refuse stays `parked`. The comment of `Chain.state`, which says when a chain is in each state, still gives `stopped` for a parked chain that could not start again after its answers "for a reason other than that nothing runs in its work item for now". The batch that still waits is such a reason, and the chain is not `stopped` there. The comments of `answerQuestions` and of `sendAnswers` say that the answers end the park. In the probe the chain stood `parked` after them.

The frame says nothing of a start from `parked` that is refused. The fix added the behaviour, rightly, and corrected the statements of `chain-restart.ts`, `daemon-chain-start.ts` and `daemon-word.ts`. It missed these three, which stand in the protocol both sides read and in the window. The severity follows the review rule for two sentences of the tree that disagree. No behaviour depends on them.

The search is a sample. The other line it printed is the name of a case in `apps/desktop/test/daemon-word-questions.test.ts`, whose record holds no question of the batch, so it holds.

```text
apps/desktop/src/shared/protocol-chain.ts, the comment of `state`, in place of
"could not start again after its answers for a reason other than that nothing runs
in its work item for now":

  could not start again after its answers for a reason other than that nothing runs
  in its work item for now, or, for a parked chain, that a question of its own
  record still stands open, which leaves it `parked`

apps/desktop/src/shared/protocol.ts, the comment of `answerQuestions`, in place of
"which ends the park:":

  which ends the park where no question of its batch stands open:

apps/desktop/src/renderer/column.ts, the comment of `sendAnswers`, in place of
"which ends the park, and":

  which ends the park where no question of its batch stands open, and
```

```aicd
verdict: fixed a3c304fae
answer: the comments of `answerQuestions` and `sendAnswers` hold the record's text. The comment of `Chain.state` is in other words, since the record's text kept a statement `resumeChain` contradicts: a parked chain in whose work item nothing runs is `stopped` after the answers to the questions that park, and rests on the hold only at its request's turn. Every line of `apps` and `docs` that holds `park`, every `"parked"` and `"stopped"` literal of `apps/desktop/src` and each mention of the units that store or word a refused start were listed and read, the tests as a sample. No other sentence read contradicts the code.
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: a chain that the condition of `apps/desktop/src/daemon/chain-restart.ts:65` leaves `parked` always has an answer the person can still give, and that answer starts it. The two refusals it reads are the ones `apps/desktop/src/daemon/chain-start-refusal.ts:192` and `:196` give for an open question of the work item's own record.

- For a question of the batch, the read that follows the first answer has given the work item its request (`daemon-record.ts#givesRequest`). In the probe the view's section offered that request and the question screen listed it. The answer queues the request's turn, which starts a `parked` chain whose record holds no open question.
- For a question that parks, `work-item-reads.ts#parkedWith` offers it in the view while it stands open, and its answer calls `resumeChain` for a chain that reads `parked`.

A second answer that comes while the first one's start is being refused is not lost, since both starts wait in one queue. A daemon that ends between the answers leaves the chain `parked`, and the later answer starts it.

The case of the close runs the failing order, and this round's three breaks each failed. The sibling the close names was reproduced: a work item parked outside a batch that held no question, in a request whose other work item still waits, is stored `stopped` and does not start with the other's answers. It holds one kind of question, its refusal is the request's hold, and the work did not add it, so it does not reopen the finding.

```aicd
confirms: round-1#2
```
What holds: the comment of `route` in `apps/desktop/src/daemon/chain-command-stages.ts:417` gives the conditions that `stages-before-build.ts#routeAsks` and `#routeBatch` read, the first judgment among them, and says where the daemon's chain differs. The comments of `routePrompt` and `batchOwedBeforeBuild` agree with `modelsAsked` and with `request-hold.ts#batchOwed`.

What matched: the fix does what #1978 asks for the state it changes. The work item is not left on a question that no screen shows, and a work item in a request is asked as before. #1982's sentences are not in the range.

What matched: what worked before still works. A start from `rested` or `usage`, and a refusal for any other reason, stores `stopped` as before. A cut chain takes the same value as before.

What matched: the tests protect the seams the fix touches, the condition and the state `resumeChain` hands to it.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` holds the loop of a chain's run and the stages it runs, and the work's added lines hand the work item's request to those stages.

One subject: `apps/desktop/src/daemon/daemon-chain-start.ts` holds how a chain starts, starts again and is refused, and the lines the work adds are of the comment on that refusal.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line, so no case is left to judge from it.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite and the typecheck over the whole work item, `unverified` | `agentory/threads/1798136105-a-chain-asks-where-a-person-can-answer/gaps.md` | the orchestrator's broad run |

## Probes

The probe and the breaks ran in the round's clone of the branch at the target, the launcher in its `apps/desktop`.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_round2.test.ts`, a daemon over stored work items whose chains read `parked`, with the full stages on the fake adapter | Both kinds of question answered with no wait between the two messages: the chain started and rested at its pull request. The question that parks answered first, then the daemon ended and started again: `parked` before and after, the view's section offered the request, the screen listed it, and the batch's answer started the chain. A request of two work items, one with both kinds: `parked` after the first answer, and both chains started after the batch's. A request of two, one with `batch: none` and a question that parks, the other's batch open: `stopped` with "The work item waits for its request's answers: Other work.", still so after the other's answer, and a start sent by hand was accepted. |
| `agentic mutate` on `apps/desktop/src/daemon/chain-restart.ts` with the condition taken back to `cut` alone, and with `parked` held for `BATCH_WAITS` alone, over `test/chain-restart.test.ts` and `test/chain-no-request.test.ts` with `--bail=1` | 2 mutants, 2 red. |
| `agentic mutate` on `apps/desktop/src/daemon/daemon-chain-start.ts` with `"rested"` in place of the `from` that `resumeChain` hands to `restartStopped`, over `test/chain-no-request.test.ts` with `--bail=1` | Red: the case that answers both kinds of question read `stopped` in place of `parked`. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | `apps/desktop/src/daemon/daemon-chain-run.ts`, 989 lines, and 987 at the merge base; `apps/desktop/src/daemon/daemon-chain-start.ts`, 832 lines, and 830 at the merge base. |
