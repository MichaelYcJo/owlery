# Review round 4: 1797979322-a-connected-repositorys-records-are-settled-by-owlery

```aicd
target: e427e1279, fixes bfaef017c..e427e1279
```

## Findings

### 1. Two comments still say that `mayStand` is set wherever GitHub holds the issue of the carry before

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/shared/protocol-carry.ts:42`, `apps/desktop/src/daemon/daemon-carry.ts:103`
evidence: read `apps/desktop/src/daemon/daemon-carry.ts:130`; executed in `round-3.md` *Probes*, the first row
regression: round-2#2
recurs: round-1#2
```

Why it matters: the units are the comment of `CarryDecision` and that of `CarrySubject.carryDecision`, which `66cfa183f` rewrote. H3 of the frame sets the mark where the refusal's sentence says that GitHub holds an issue, or may. The fix wrote it down as set where GitHub holds one. Where the checkout can take no carry by then, GitHub holds the first carry's issue and the refusal has no mark (#1859). The head of `daemon-carry.ts` names that exception since `e427e1279`, so the file now says both. A reader who builds a client by the protocol's comment takes a refusal with no mark as a sign that no issue stands.

The unit shared with round 1's second finding is `carryDecision`. The chain is `round-1#2` and this finding, so it holds two. The stop of round 3 holds for every `should` from then on, so its home is #1859, whose code makes both comments true for a carry that opens an issue. Where the words are corrected before that, these hold at the target and after #1859:

```ts
// protocol-carry.ts, the end of the comment of `CarryDecision`:
whose `mayStand` is set where its sentence says that GitHub may hold the issue all the same, or holds the one of another carry of the decision that this one waited behind. */
// daemon-carry.ts, the end of the comment of `carryDecision`:
and with an `error` otherwise, which carries `mayStand` where its sentence says that GitHub holds an issue of the decision, or may. */
```

```aicd
verdict: deferred #1859
answer: the stop of round 3 holds for this chain too, and the code of the issue makes both comments true
```

## Confirmations

Both findings of round 3 stand deferred to #1859, which is open and holds the order of the two reads, the two cases of the first finding and the case of the second. The code of this range is unchanged, so they are not written again.

What matched: the head of `daemon-carry.ts`, A9 and the node `other` of `user-flow.md` each state the exception as `CarrySubject.carry` has it. The head of `github.ts` names the call of `goesTo`, with its two moments and its file. The changelog's sentence on where a carry's end is said agrees with `apps/desktop/src/renderer/settle.ts#tellCarry`.

What matched: A7, H3, the comment of `error` in `apps/desktop/src/shared/protocol.ts` and those of the window's `carry.ts` speak of a refusal whose sentence names the issue, so the exception leaves them true. The rule of `docs/architecture.md` that opens "A person carries a reversed decision" ends one sentence with "none is opened twice". That is the rule the code owes and #1859 brings it to, so it stands.

## Nits

| What differs | Location |
|---|---|
| The second case not covered names only a checkout that moved. A second window is told of the checkout alone in every state of A5, such as a change of the record not committed. "and the checkout moves or changes so that the first one's issue is opened and not written, the second window says only what is wrong with the checkout" covers them | `agentory/threads/1797979322-a-connected-repositorys-records-are-settled-by-owlery/changelog.md:19` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate at the target, whose last run is at 19729eb0e | `trail/gate.md` | the orchestrator; two source files changed since, in comments alone |

## Probes

| Command | Result |
|---|---|
