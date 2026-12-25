# Design: a chain its request refused starts after the answers (#1987)

The tree as read at `4a369364f2e7513a3476e58190aec08801206fec`.

Words used below. A chain is **started again** where Owlery starts it by itself after a rest or after the daemon's end. A **wait** is one of two refusals of a start: the work item's request still holds it, because another work item of the request has an open question of the batch or no batch yet; or the work item's own questions stand open. The **request's turn** is the daemon's act that starts the chains a request held, once nothing of the request holds them.

## Scope

1. **A chain that is started again and is refused by a wait keeps that wait, and is not stored `stopped`** (S1 to S5). `apps/desktop/src/daemon/chain-restart.ts` decides it for each way a chain is started again: after the answers of a parked chain, after the daemon's end, after a change of the route or a step the person took at the end of the route, after the usage limit, after the work the build is built after merged, and at the request's turn. The last two decide for themselves today, in `apps/desktop/src/daemon/daemon-prerequisites.ts` and `apps/desktop/src/daemon/request-hold.ts`.
2. **A refusal of a start says which wait it is, where the refusal is decided**, in `apps/desktop/src/daemon/chain-start-refusal.ts`, and no reader tells a wait by the refusal's words.
3. **The comments that state the old outcome are rewritten in place** (R1).

Out, with why:

- **A chain an earlier build stored `stopped` by this fault.** It stays as it is (S8). Which stopped chains offer a way on is #927's.
- **A start a person presses for.** Its refusal is the answer to the press, and the chain stays as it stood (S7).
- **The first start after a creation.** A handed-over work item has a new branch and no batch, so its request cannot refuse it. The run on a picked branch judges the route alone, and a wait kept there would later start the whole route under the person's pane.
- **The start that takes the base into a cleared branch.** A refusal there leaves the chain as it rests, and a later read of the watch tries again.
- **What a start checks, and in which order.** A start another reason refuses is refused by it as today.

## User scenarios & acceptance *(mandatory)*

In S1 to S5 a request holds two work items, and the first holds its batch with nothing of it open.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 a parked chain | Given the first is parked by a question outside the batch and the second has an open question of the batch, when the person answers the first's question, then the first's chain rests on the request with the hold's sentence. When the person then answers the second's question, the first's chain starts with no press | a daemon case with two work items, shown red at the commit above |
| S2 a chain the daemon's end cut | Given the first's chain was cut after its batch was written, and the second is still being framed or has an open question of the batch, when the next daemon starts, then the first's chain rests on the request. It starts with no press once the second is framed and nothing of the batch is open | a daemon case with two work items, shown red at the commit above |
| S3 the other ways a chain is started again | Given the request holds the first again, as after the second was restored from an archive before it was framed, when Owlery starts the first's chain again after a change of its route, after the usage limit or after the work it is built after merged, then the chain rests on the request as in S1 | a case of `apps/desktop/test/chain-restart.test.ts` for each way, and a case that fails where a subject does not ask that decision |
| S4 its own questions | Given a chain that is started again in any of these ways, the request's turn among them, when the work item's own open questions refuse the start, then the chain is `parked` with today's sentence of a parked chain, and the answers start it | cases of `apps/desktop/test/chain-restart.test.ts`, and a daemon case for the request's turn: a chain that rests on the request while a question outside the batch stands open |
| S5 what the rest says | Given S1 to S3, then the chain rests as one that its run rested on the request: it holds that wait alone, and no mark that it rests at the end of its route or on the usage limit. While the request holds it, its sentence follows who is still waited for | cases of `apps/desktop/test/chain-restart.test.ts` |
| S6 another refusal | Given a start that something other than a wait refuses, then the chain is `stopped` with the sentence it gets today for that way | the cases that hold it today |
| S7 a press | Given a person's press that a wait refuses, then the press is answered with the refusal's sentence, and the chain stays as it stood | the cases that hold it today |
| S8 across daemons and builds | Given a chain that rests so, when the daemon ends and starts, then the chain still rests and starts once nothing holds it. A daemon of an earlier build reads the stored chain as one its own run rested. A chain stored `stopped` by an earlier build stays `stopped` | the store's cases that hold the rest today; no form of the store changes |

## User flow

The work changes no flow a user follows. After the answers a chain goes on where it stood still before.

## Data & interfaces

The work has no handover: no field of the protocol or of the store is added, and it is one phase.

## Rule changes

- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 그래서 아직 프레임을 짜는 작업의 판단과 프레임은 그동안에도 돌고, 사람의 메시지 하나가 요청 전체에 답합니다.
  to: 그래서 아직 프레임을 짜는 작업의 판단과 프레임은 그동안에도 돌고, 사람의 메시지 하나가 요청 전체에 답합니다. Owlery가 스스로 다시 시작하려던 체인이 이 기다림 때문에 시작하지 못하면, 체인은 멈추지 않고 계속 기다리며, 기다림이 끝나면 Owlery가 다시 시작합니다.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: check: apps/desktop/test/decision-record-text.test.ts apps/desktop/test/routing-declaration.test.ts apps/desktop/test/daemon-creation-issues.test.ts apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/daemon-word.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-start-stopped.test.ts apps/desktop/test/chain-frame.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-judgments-route.test.ts apps/desktop/test/view-questions.test.ts apps/desktop/test/request-hold.test.ts apps/desktop/test/word-taken.test.ts
  to: check: apps/desktop/test/decision-record-text.test.ts apps/desktop/test/routing-declaration.test.ts apps/desktop/test/daemon-creation-issues.test.ts apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/daemon-word.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-start-stopped.test.ts apps/desktop/test/chain-frame.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-judgments-route.test.ts apps/desktop/test/view-questions.test.ts apps/desktop/test/request-hold.test.ts apps/desktop/test/chain-restart.test.ts apps/desktop/test/chain-handover-cut.test.ts apps/desktop/test/word-taken.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: The daemon starts no stage of a work item that holds its batch while its request holds an open question of the batch or a work item that holds none yet, so the judgment and the frame of the work items still framing run meanwhile, and one message of the person's answers the whole request.
  to: The daemon starts no stage of a work item that holds its batch while its request holds an open question of the batch or a work item that holds none yet, so the judgment and the frame of the work items still framing run meanwhile, and one message of the person's answers the whole request. Where this wait is what refuses a chain that Owlery starts again by itself, the chain goes on waiting, and Owlery starts it again once the wait ends.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: check: apps/desktop/test/decision-record-text.test.ts apps/desktop/test/routing-declaration.test.ts apps/desktop/test/daemon-creation-issues.test.ts apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/daemon-word.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-start-stopped.test.ts apps/desktop/test/chain-frame.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-judgments-route.test.ts apps/desktop/test/view-questions.test.ts apps/desktop/test/request-hold.test.ts apps/desktop/test/word-taken.test.ts
  to: check: apps/desktop/test/decision-record-text.test.ts apps/desktop/test/routing-declaration.test.ts apps/desktop/test/daemon-creation-issues.test.ts apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/daemon-word.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-start-stopped.test.ts apps/desktop/test/chain-frame.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-judgments-route.test.ts apps/desktop/test/view-questions.test.ts apps/desktop/test/request-hold.test.ts apps/desktop/test/chain-restart.test.ts apps/desktop/test/chain-handover-cut.test.ts apps/desktop/test/word-taken.test.ts

## Statements of a rewritten fact

### R1 What a chain becomes where a start Owlery makes again is refused

*Scope* item 1 changes it.

```
git grep -nE "restartStopped|turnStopped|notStartedSays|where a parked chain|refused stops the chain|is refused leaves the request" -- apps docs
git grep -nE "own open questions|open questions refuse" -- apps docs
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/chain-restart.ts`, "decided from what the chain's start" | rewritten |
| `apps/desktop/src/daemon/chain-restart.ts`, "The chain stored where its start again is refused" | rewritten |
| `apps/desktop/src/daemon/daemon-chain-start.ts`, "that start is refused leaves the request through" | rewritten |
| `apps/desktop/src/daemon/daemon-chain-start.ts`, "is stored as `chain-restart.ts#restartStopped` gives it: a parked one" | rewritten |
| `apps/desktop/src/daemon/daemon-chain-start.ts`, "A start refused otherwise (`whyNoChain`) leaves that chain" | rewritten |
| `apps/desktop/src/daemon/daemon-chain-start.ts`, "`chain-restart.ts#restartStopped` gives it: `parked` where the work" | rewritten |
| `apps/desktop/src/daemon/daemon-usage-hold.ts`, "refused stops the chain, and a press refused is answered with why" | rewritten |
| `apps/desktop/src/daemon/daemon-usage-hold.ts`, "start refused leaves the chain `stopped` as" | rewritten |
| `apps/desktop/src/daemon/daemon-prerequisites.ts`, "leaves the chain `stopped` with `prerequisite-hold.ts#notStartedSays`" | rewritten |
| `apps/desktop/src/daemon/request-hold.ts`, "The chain a request's turn stores where the start it made is refused" | removed: `apps/desktop/src/daemon/request-hold.ts#turnStopped` |
| `apps/desktop/src/daemon/request-hold.ts`, "start again leaves the request where it is refused and the chain is stored `stopped`" | stands: a chain that keeps its wait is not stored `stopped` |
| `apps/desktop/src/shared/protocol-chain.ts`, "`stopped` where a stage failed" and, of `waits`, "`request`: before a build" | rewritten |
| `apps/desktop/src/daemon/prerequisite-hold.ts`, "The sentence of a chain that rested on the hold and did not start" | stands: it is the sentence of a stop, S6 |
| `apps/desktop/test/chain-restart.test.ts`, "rests a chain the daemon's end cut, or one that was parked" | rewritten |
| `apps/desktop/test/request-hold.test.ts`, "stores a chain whose start the turn made is refused as stopped" | removed: its row of `## Removes` |

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| the request's turn's own decision of what a refused chain becomes | `apps/desktop/src/daemon/request-hold.ts#turnStopped` | the one decision of `apps/desktop/src/daemon/chain-restart.ts`, which gives the same sentence for a stop |
| the case of that decision | `apps/desktop/test/request-hold.test.ts`, "stores a chain whose start the turn made is refused as stopped with the sentence after the answers, its stages and the daemon's time, and stores none where the work item holds no chain" | `apps/desktop/test/chain-restart.test.ts`, whose cases hold the sentence, the stages, the time and no chain for the same way |
| the expectation that a wait of the work item's own questions stops a chain that rested | `apps/desktop/test/chain-restart.test.ts`, in "rests a chain the daemon's end cut, or one that was parked, `parked` where its own open questions refuse the start" | S4 in its place |

## What the daemon could do beyond the issue

- **Start the chains an earlier build stopped by this fault**, once at the daemon's start. A stopped chain stores no reason but its sentence, so the daemon would have to read words, which *Scope* item 2 ends. Not taken.
- **Let a step that builds nothing, such as a ruling on a stage's question, run while the request waits.** A running chain takes such a step, and a chain started again waits with it, since a start reads the request before it reads the step. It costs a second reading of the step at each start and saves waiting time alone. Not taken.

Framed 2026-12-25 by framer, before the build.
