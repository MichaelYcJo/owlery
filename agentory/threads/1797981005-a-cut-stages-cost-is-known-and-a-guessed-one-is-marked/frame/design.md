# Design: a cut stage's cost is known, and a guessed one is marked

The tree as read at `4c779c3ec`.

## Scope

Issue #141 keeps two *Done when* items: a cut stage's cost is known, and a guessed cost is marked. `frame/grounding.md` *Facts* says what the tree already meets of each. A stopped stage's tokens already stand in its entry, and its dollars do not. A stage the daemon's crash cut has neither. Nothing reads whether the agent could price a cost.

In this design an *agent's own total* is the line `cost-state` that Claude Code writes at the end of its session log as its process ends. It holds what the whole conversation used by model, with the cost the CLI itself computed.

In:

1. **The mark of a guess, in the neutral usage and in the ledger** (H1, S1 to S3). The Claude adapter sets it from its `result` line, and `apps/desktop/src/daemon/ledger.ts` and `apps/desktop/src/daemon/usage-sums.ts` carry it. The type stands in `apps/desktop/src/shared/protocol-ledger.ts`.
2. **The words of a guess** (H2). How an amount and a sum say that they are a guess, or hold one, is a new subject, and it stands in a module of its own, `apps/desktop/src/shared/guessed-cost.ts`, which each surface of items 3 and 4 reads.
3. **The mark on the inspection sheet, in the pull request's body and in the ledger's export** (S4, S5). All three are composed by `apps/desktop/src/shared/inspection-sheet.ts`. `apps/desktop/src/renderer/sheet.ts` draws the window's cell, and `apps/desktop/src/daemon/github.ts` writes the body's and the export's. The sheet also gains the sentence on a stopped stage's cost (S9). The scene of the screenshot run holds one guess.
4. **The mark at every other surface that says a cost** (S6 to S8): an account's refresh in the window (`apps/desktop/src/renderer/view/usage.ts`), the lines of cost in the prompts of a route's judgment, a settlement and a release's proposal (`apps/desktop/src/daemon/chain/judgments.ts`), the record of the models the stages ran on (`apps/desktop/src/daemon/stage-models.ts`), which the chain command also prints in a pane, and the sentences of a dollar budget (`apps/desktop/src/daemon/budget-hold.ts`). The expected spend shows no guess, because it counts none (`apps/desktop/src/daemon/expected-spend.ts`).
5. **The read of what a session used from its log** (H3, S10 to S12). It is a new subject and stands in `apps/desktop/src/daemon/adapters/claude-logged-usage.ts`, reached through the adapter.
6. **The entry of a stage that ended with no result** (H4, S9 to S14). Which usage such an entry takes is a new judgment and stands in `apps/desktop/src/daemon/stopped-usage.ts`. `apps/desktop/src/daemon/daemon-role-sessions.ts` and the close in `apps/desktop/src/daemon/daemon.ts` write the entry once the session's process has ended.
7. **The entry of a stage the daemon's crash cut** (H5, H6, S15 to S17). The chain's stage keeps its session and its account while it works, in `apps/desktop/src/shared/protocol-chain.ts` and `apps/desktop/src/daemon/chain/store.ts`, and `apps/desktop/src/daemon/chain-restart.ts` and `apps/desktop/src/daemon/daemon-chain-start.ts` give the entry what they name.
8. **A run on the real path that costs nothing** (H7): the installed `claude` against the suite's stand-in model.
9. **The documents** of `## Rule changes`, both editions of each.

Out:

- **A budget per stage, and a stage's share of the usage window.** They moved to #1098 and #1101, and both are built.
- **A price table of Owlery's own.** No dollar is computed here. The CLI prices the calls, and Owlery copies its amount. Where the CLI was killed before it wrote its total, the entry holds tokens and no cost (`frame/plan.md` *Alternatives considered*).
- **The model call the stop cut.** The CLI drops it from its total at `SIGTERM`, though its input was sent. The sheet says so (S9). *What the daemon could do beyond the issue* item 1 holds the way to count it.
- **A pane's stages.** Owlery reads no cost of a pane. #743 and #1590 hold that.
- **A session of no chain that a crash cut**, such as the proposal of a release. It leaves no entry today, and no record names it. *What the daemon could do beyond the issue* item 2 holds it.
- **Whether a reported cost is what an account is billed.** #140 holds that, and the owner runs it.
- **Entries written before this work.** Nothing rewrites a line of the ledger, so they keep what they hold and carry no mark.

## What changes for each reader of an entry

| Reader | An entry with no usage, today and after | What changes |
|---|---|---|
| A work item's spend against its budget (`apps/desktop/src/daemon/budget-hold.ts`) | adds nothing | A stopped stage under a login billed for each token now adds its dollars, where it added nothing. A crash's stage now adds its tokens or its dollars. So a budget holds a later stage sooner. A guess counts in full, and the sentence says so. |
| The expected spend (`apps/desktop/src/daemon/expected-spend.ts`) | takes its whole work item out of the count | A work item with a stopped or a crashed stage now counts, in tokens and in dollars. One that holds a guess does not count in dollars. |
| A stage's share of the usage window, `windows` of the entry | is not read from `usage` | Nothing. A crash's stage still holds none, since no process read its stream. |
| The sums of the sheet, the body and the export | is counted under "reported no cost" | A stopped stage with a cost enters the sum. A stage whose CLI was killed still counts as one that reported no cost. |
| The lines of cost in the prompts | adds nothing to the sum, and a set of only such entries says "no cost reported" | The sum holds the stopped stages' costs. |
| The record of the models | is a run with no cost, outside the mean | A stopped run's cost enters the mean. The line already says how many runs failed or were stopped. |
| A conversation gone on with (`apps/desktop/src/daemon/session-resume.ts`) | adds nothing to what earlier starts used | A crash's entry names its session, so a later stage tells whether the crash cut the conversation it would go on with (S17). |
| The list of a repository's conversations (`apps/desktop/src/daemon/daemon-conversations.ts`) | is not read from `usage` | A crash's session is known as a role's by its entry. |

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1. The agent could not price a model | Given a `result` line whose `modelUsage` holds a model with `costBasis` `unknown`, when the adapter reads it, then the usage carries the mark of H1. Where every model names another basis, or none, as an older CLI writes it, it carries none. | a case over the stream's lines, with a line the installed CLI printed for a model it does not know |
| S2. The ledger keeps the mark | Given an entry with the mark, when it is written and read again, then it holds the mark. A line with no mark reads as before. A line whose mark is any value but true is a line not read. | a case over the ledger's file |
| S3. Several starts of one conversation | Given usages of which one is a guess, when they are added up, then the sum is a guess. When earlier starts are taken from a whole that is a guess, the part is a guess. | cases over the sums |
| S4. A guess on the sheet, in the body and in the export | Given a stage whose cost is a guess, then its cell, the sum it enters, the sum of the sessions outside the chain and the sum of a way back say so in the words of H2, and one sentence says what a guess is. Where no shown cost is a guess, no such word and no such sentence stands. The body and the export hold the same words as the window. | cases over the composed sheet, the window's page, the body and the export |
| S5. Both marks at once | Given a converted cost that is a guess and a charged one that is not, then each keeps its own word, the two are not added, and only the converted one says it is a guess. | a case over the composed sheet |
| S6. A refresh of an account's usage | Given a refresh whose cost is a guess, then the account's words say so. | a case over the window's words |
| S7. The prompts and the record of the models | Given earlier work items of which one holds a guess, then its line of cost in a prompt says how much of it is a guess, and the line of the record of the models says that a guess is counted in its mean. | cases over the lines |
| S8. A dollar budget reached with a guess | Given a work item whose spend holds a guess, when its budget refuses a launch or a session ends at its cap, then the sentence names the amount and says how much of it is a guess. A work item with a guess is left out of the expected spend in dollars and stays in it in tokens. | cases over the sentences and the expectation |
| S9. A stopped stage's cost | Given a session that a limit, a budget in tokens or a request stops after a model call ended, when its process has ended, then its entry holds what the agent's own total says, the cost among it, by H4. The sheet shows that cost on the stage's own line, beside "Stopped at its limit" or "Stopped", apart from the stage that replaced it, and one sentence says that the call the stop cut is not in it. | a case through the fake adapter for each stop, a case over the sheet, and the run of H7 |
| S10. The daemon closes | Given a session at work when the daemon closes, then the close waits for the session's process, and its entry holds the same, with `stopped` `daemon`. A session whose adapter is still starting is entered at once with no usage, and the close does not wait for it. | a case through the fake adapter, and the run of H7 |
| S11. The agent's total is not there | Given a session whose process was killed before it wrote its total, whose log cannot be found or read, or whose log holds a line in no form H3 knows, then the entry holds what the stream reported of the calls that ended, with no cost, and the sheet says "No cost reported". No error reaches the person, and nothing waits longer. | cases over the log's reader and the entry |
| S12. A stage that went on with a conversation is stopped | Given a stage that goes on with an earlier stage's conversation, when it is stopped, then its entry holds its own part alone. Where it was killed before it wrote a new total, the earlier start's total is not read as its own. | cases over logs with two totals, and with a total followed by calls |
| S13. A read during the stop | Given a session that is stopped and whose process has not ended, when a client reads the ledger of its work item, then the answer comes once the entry stands, at the latest 3 s after the stop (H4). The session's state and its error reach every client at once, as today. | a case with a run whose stop waits |
| S14. The end the session reports first | Given a session that is stopped and whose process reports its exit, or a result, before its entry is written, then the ledger holds one entry, with what stopped it and the time of the stop. | the case of the daemon's close with an exit that follows the stop, and one for a stop at a request |
| S15. The daemon crashed | Given a stage at work when the daemon ends with no close, when the next daemon starts, then it ends the stage's process where that still runs, reads its log, and writes one entry that names its session and its account and holds what H6 says. A CLI that went on alone and finished its turn after the crash is entered with all it used. | cases over the cut stage, and the run of H7 with a daemon killed by `SIGKILL` |
| S16. A stage an earlier build stored, or one that had not named its session | Given a stored stage with no session, then its entry holds no usage, no session and no account, as today. A stored session or account of another form is read as none. | cases over the store and the cut stage |
| S17. A conversation after a crash | Given a crash that cut a stage in a session of its own, then a later stage may still go on with the conversation that an earlier, finished stage left. Where the crash cut the stage in that same conversation, the later stage starts anew. | a case over the choice of the conversation |

## User flow

The work changes no flow a user follows: it adds words and amounts to texts that stand where they stood, and no press and no step.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | `Usage` of `apps/desktop/src/shared/protocol-ledger.ts` gains the optional field `guessed`, whose one value is `true`: the turn's cost is an amount the agent held no price for. It stands only beside a `costUsd` that is a number, and it is absent otherwise. In a line of `ledger.jsonl` it is `usage.guessed`. Absent reads as no guess, which is also what a line of an earlier build says. Any value but `true` makes the line one not read. An earlier build drops the field. | phases 2 to 4; the window; whoever reads the ledger's file |
| H2 | The words of a guess stand in brackets right after an amount and the word or words that say how it is billed. One amount that is a guess, and a sum of which every part is one, ends with `(a guess)`. A sum of which a part is one ends with `($0.30 of it a guess)`, the amount worded as the surface words its amounts, and an amount that would read `$0.00` worded `under $0.01` on every surface. A mean that counts one ends with `(a guess counted in it)`. So a cell reads `$0.04 converted (a guess)`, a sum `$4.10 converted ($0.30 of it a guess)`, and a line of a prompt `$4.10, converted at API prices ($0.30 of it a guess)`. The sheet's sentence is `A cost marked as a guess is one the agent had no price for, so the amount is what the agent assumed.` | phase 2; a person; the roles that read the prompts |
| H3 | `RoleAdapter` of `apps/desktop/src/daemon/adapters/adapter.ts` gains the optional `loggedUsage(folder, conversation, converted)`. `folder` is the config folder the session ran under, `conversation` its id, and `converted` what the usage is marked with, since a log does not name the login. It resolves to null or to `{ of, usage }`. `of` is `"conversation"` where the agent's own total stands after the last model call of the log: `usage` is then the whole conversation's, with its costs, and with H1 where the total says that it holds a model with no known price. `of` is `"calls"` where model calls follow the newest total, or no total stands: `usage` is then the sum of those calls by model, each call once, with no cost. It resolves to null for a log that is not found, cannot be read or holds neither. It opens the log for reading alone, keeps no text of it, and never rejects. An adapter without it gives nothing to read. The Claude adapter reads `cost-state` lines (`totalCostUSD`, `modelUsage`, `hasUnknownModelCost`) and the `usage` of `assistant` lines by their message's id, and counts no line of the CLI's own model `<synthetic>`. | phases 3 and 4 |
| H4 | The entry of a session that ran and ended with no result is written once its process has ended, or 3 s after the stop where it has not (`endWaitMs` of the daemon's options), and once at most. Written so, it takes what the stream reported. An entry of a chain's stage is written only where the ledger, read again right before the append, holds none of the same stage, start and session: a daemon that starts while the one before it still closes would else enter the stage a second time. `state`, `stopped` and `endedAt` say what they say today, and `endedAt` is the time of the stop and not of the read. `usage` is, in this order: the total of H3 less what the conversation's earlier starts used, where that leaves a model; else what the stream reported of the calls that ended, with no cost; else null. `HeadlessSession.ended` settles after the entry is written, so what waits for a session's end finds the entry; for a session the daemon's close enters it may settle before, and the close waits for the entry itself. A daemon that ends before the entry is written leaves the stage to H6. | phase 4; the chain's run; the readers of *What changes for each reader of an entry* |
| H5 | `ChainStage` of `apps/desktop/src/shared/protocol-chain.ts` gains the optional field `session`: `{ id, account }`, the session's own id, and `{ id, name }` of the account it was launched under, or null for a session launched under none. The daemon stores it once the session has named itself. It stands while the stage works and stays where the daemon ended before the stage did, as `pid` does, and it is absent at every other time and in a stage an earlier build stored. A value of another form is read as absent. | the daemon that starts after a crash; an earlier build, which drops it |
| H6 | The entry of a stage a crash cut keeps its present fields, and takes from H5 `session` and `account`. `resumed` is the session's id where an earlier entry of the work item names that session, and null otherwise. `usage` is H3's, read after the stage's process has ended: a whole conversation's less what the earlier entries of that session hold, or the calls' as they stand, so where an earlier stage of the session left no total in the log its calls are counted too. A person who went on with the stage's conversation between the crash and the next daemon's start has their calls counted with the stage's, since the log's total holds the whole conversation and names no speaker; the changelog says so. The process is ended only where `ps` names a start that is the stage's, as *What a session survives* says; one whose start cannot be read is left alone. It is marked as converted unless the account's latest turn was billed for each token. It is null where H5 names no session, the account or its folder is gone, H3 gives nothing, or H3 gives a whole conversation's total and the session's earlier entries hold no usage to take from it. | the readers of *What changes for each reader of an entry* |
| H7 | The script `role:stopped` of `apps/desktop/package.json` runs `apps/desktop/test/role-session-stopped.test.ts`, whose one guard is `OWLERY_ROLE_REFUSAL=stopped`. It starts the installed `claude` against the suite's stand-in model, so it needs no login and costs nothing. Phase 3 makes it, and phase 4 adds the crash to it. | phase 4; the orchestrator; a person |

## What the daemon could do beyond the issue

1. **Count the call a stop cuts.** The CLI takes an interrupt on its input, answers with a `result` within some milliseconds, and that result holds the cut call's input and an estimate of its output (`frame/grounding.md` *Facts*, F9). The daemon could ask for it before the signal. No open issue holds this.
2. **An entry for a session of no chain that a crash cut.** The daemon could keep the sessions it runs for a repository or for a person in its run folder, as it keeps a chain's stage, so that no spend is lost. No open issue holds this.
3. **What a pane's stage cost.** The reader of H3 works on a pane's log as well, once a stage's part of a conversation is told apart. #743 holds the read from the log, and #1590 the read from the status line.
4. **What each conversation cost**, in the list of conversations, by the same reader. #892 holds this.

## Rule changes

- change
  file: docs/architecture.md
  section: Agent adapters
  from: No cost crosses the protocol without the mark, and no field of Claude Code's does.
  to: No cost crosses the protocol without the mark, and no field of Claude Code's does. A cost the agent held no price for is marked as a guess as well, and every surface that says a cost, or a sum or a mean that counts it, says that it is one. The Claude adapter reads that from the price table the result names for each model, `costBasis`, whose value `unknown` says that Claude Code knew no price: for a model it did not know, Claude Code 2.1.356 still reported an amount, at rates that are not the model's (2026-12-23).
- change
  file: docs/architecture.ko.md
  section: 에이전트 어댑터
  from: 이 표시가 없는 비용은 프로토콜을 지나지 않고, Claude Code의 필드도 지나지 않습니다.
  to: 이 표시가 없는 비용은 프로토콜을 지나지 않고, Claude Code의 필드도 지나지 않습니다. 에이전트가 가격을 모르는 모델의 비용은 추정값이라고도 표시하고, 비용을 말하는 모든 자리는 그 값과 그 값이 든 합계와 평균이 추정이라고 말합니다. Claude 어댑터는 이것을 결과가 모델마다 적는 가격표의 이름 `costBasis`에서 읽습니다. 그 값 `unknown`은 Claude Code가 가격을 몰랐다는 뜻입니다. Claude Code 2.1.356은 모르는 모델에도 그 모델의 요율이 아닌 요율로 금액을 알렸습니다(2026-12-23).
- change
  file: docs/architecture.md
  section: Agent adapters
  from: A work item's spend is the cost of its ledger entries billed for each token, in dollars, and the four token counts of its other entries, in tokens.
  to: A work item's spend is the cost of its ledger entries billed for each token, in dollars, and the four token counts of its other entries, in tokens. A cost that is a guess counts in full, since the agent holds its own dollar cap by the same amount, and the sentence of a budget that was reached says how much of the spend is a guess.
- change
  file: docs/architecture.ko.md
  section: 에이전트 어댑터
  from: 작업이 쓴 것은, 토큰마다 청구된 장부 항목의 비용을 달러로 더한 것과, 그 밖의 항목의 토큰 네 가지 수를 토큰으로 더한 것입니다.
  to: 작업이 쓴 것은, 토큰마다 청구된 장부 항목의 비용을 달러로 더한 것과, 그 밖의 항목의 토큰 네 가지 수를 토큰으로 더한 것입니다. 추정값인 비용도 모두 셉니다. 에이전트가 자기 달러 상한을 같은 금액으로 지키기 때문입니다. 예산에 이르렀다는 문장은 쓴 것 가운데 얼마가 추정인지 말합니다.
- change
  file: docs/architecture.md
  section: State lives in three places
  from: A stage the daemon stopped, at its limit, at its budget, at a request or at the daemon's own stop, has an entry whose usage is what the adapter reported of each model call that ended before the stop, with no cost, and no usage where it reported none.
  to: A stage that ended with no result, as one the daemon stopped at its limit, at its budget in tokens, at a request or at the daemon's own stop, has its entry written once its process has ended, with what the agent's own session log says it used. As its process ends, Claude Code writes there what the whole conversation used by model and what that cost at its own prices, and the daemon takes away what the conversation's earlier starts used. That total holds each model call that ended before the stop. It does not hold the call the stop cut, and the inspection sheet says so. Where the log holds no such total, as after a CLI that was killed, the usage is what the adapter reported of each model call that ended, with no cost, and there is none where it reported none. Where the process has not ended 3 seconds after the stop, the entry is written then, in the same way, so nothing waits for it without a bound. Owlery computes no price. The log's format is not public, so a log the daemon cannot read leaves the entry without a cost and refuses nothing.
- change
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  from: 데몬이 멈춘 단계는, 멈추기 전에 끝난 모델 호출마다 어댑터가 알린 수를 사용량으로, 비용 없이 적고, 알린 것이 없으면 사용량 없이 적습니다.
  to: 결과 없이 끝난 단계, 곧 데몬이 한도나 토큰 예산이나 요청이나 데몬 자신의 멈춤으로 멈춘 단계의 항목은 그 프로세스가 끝난 뒤에 적고, 에이전트의 세션 로그가 말하는 사용량을 담습니다. Claude Code는 프로세스가 끝날 때 대화 전체가 모델마다 쓴 양과 자기 가격으로 매긴 비용을 그 로그에 적고, 데몬은 거기서 그 대화를 먼저 돈 단계들이 쓴 것을 뺍니다. 그 합계에는 멈추기 전에 끝난 모델 호출이 모두 들어갑니다. 멈춤이 끊은 호출은 들어가지 않고, 검수 시트가 그렇다고 말합니다. CLI가 강제로 죽은 때처럼 로그에 그 합계가 없으면, 끝난 모델 호출마다 어댑터가 알린 수를 사용량으로, 비용 없이 적고, 알린 것이 없으면 사용량 없이 적습니다. 멈춘 뒤 3초 안에 프로세스가 끝나지 않으면 그때 같은 방법으로 항목을 적으므로, 어떤 것도 끝없이 기다리지 않습니다. Owlery는 가격을 계산하지 않습니다. 로그의 형식은 공개된 것이 아니므로, 데몬이 읽지 못하는 로그는 항목에 비용이 없게 할 뿐 아무것도 거절하지 않습니다.
- change
  file: docs/architecture.md
  section: State lives in three places
  from: A daemon that crashes writes no entry for the stage it cut, and the daemon that starts after it writes that stage's entry, as stopped with the daemon and with no usage.
  to: A daemon that crashes writes no entry for the stage it cut. The chain's stage keeps its session's id and its account while it works, so the daemon that starts after the crash ends the stage's process where it still runs, reads its log in the same way and writes its entry, as stopped with the daemon. Such an entry has no usage where the session had not named itself, or where its log cannot be read.
- change
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  from: 데몬이 죽으면서 끊긴 단계는 그 데몬이 항목을 적지 못하고, 그 뒤에 시작한 데몬이 그 단계의 항목을 데몬과 함께 멈춘 것으로, 사용량 없이 적습니다.
  to: 데몬이 죽으면서 끊긴 단계는 그 데몬이 항목을 적지 못합니다. 체인의 단계는 도는 동안 세션의 id와 계정을 지니므로, 그 뒤에 시작한 데몬이 그 단계의 프로세스가 아직 돌면 끝내고, 같은 방법으로 로그를 읽어 데몬과 함께 멈춘 것으로 항목을 적습니다. 세션이 자기 이름을 알리기 전이었거나 로그를 읽을 수 없으면 그 항목에는 사용량이 없습니다.
- change
  file: docs/architecture.md
  section: State lives in three places
  from: The daemon holds no entry in memory between two reads, except an entry whose append failed, which it holds until an append writes it.
  to: The daemon holds no entry in memory between two reads, except an entry whose append failed, which it holds until an append writes it, and the entry of a stage that ended with no result, which it holds until it writes it as said above. A read that must hold such an entry waits for it.
- change
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  from: 다만 덧붙이기에 실패한 항목은 그 항목을 적는 덧붙이기가 성공할 때까지 메모리에 남습니다.
  to: 다만 덧붙이기에 실패한 항목은 그 항목을 적는 덧붙이기가 성공할 때까지, 결과 없이 끝난 단계의 항목은 앞에서 말한 때에 적을 때까지 메모리에 남습니다. 그 항목까지 담아야 하는 읽기는 그 항목을 기다립니다.
- change
  file: docs/architecture.md
  section: State lives in three places
  from: check: apps/desktop/test/ledger.test.ts apps/desktop/test/daemon-role-sessions-ledger.test.ts apps/desktop/test/pane-stage-entries.test.ts apps/desktop/test/daemon-work-items-pane-stage.test.ts
  to: check: apps/desktop/test/ledger.test.ts apps/desktop/test/daemon-role-sessions-ledger.test.ts apps/desktop/test/pane-stage-entries.test.ts apps/desktop/test/daemon-work-items-pane-stage.test.ts apps/desktop/test/claude-logged-usage.test.ts apps/desktop/test/stopped-usage.test.ts apps/desktop/test/chain-restart.test.ts
- change
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  from: check: apps/desktop/test/ledger.test.ts apps/desktop/test/daemon-role-sessions-ledger.test.ts apps/desktop/test/pane-stage-entries.test.ts apps/desktop/test/daemon-work-items-pane-stage.test.ts
  to: check: apps/desktop/test/ledger.test.ts apps/desktop/test/daemon-role-sessions-ledger.test.ts apps/desktop/test/pane-stage-entries.test.ts apps/desktop/test/daemon-work-items-pane-stage.test.ts apps/desktop/test/claude-logged-usage.test.ts apps/desktop/test/stopped-usage.test.ts apps/desktop/test/chain-restart.test.ts
- change
  file: docs/architecture.md
  section: State lives in three places
  from: and a converted cost carries the word `converted` with the sentence that says it is no charge.
  to: and a converted cost carries the word `converted` with the sentence that says it is no charge, and a cost that is a guess carries the words `a guess` with the sentence that says what a guess is.
- change
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  from: 환산한 비용에는 `converted`라는 말과 그 값이 청구액이 아니라고 말하는 문장이 함께 놓입니다.
  to: 환산한 비용에는 `converted`라는 말과 그 값이 청구액이 아니라고 말하는 문장이 함께 놓이고, 추정값인 비용에는 `a guess`라는 말과 추정이 무엇인지 말하는 문장이 함께 놓입니다.
- change
  file: docs/architecture.md
  section: State lives in three places
  from: since an entry with no usage, as a pane's stage has, would make its sum too low,
  to: since an entry with no usage, as a pane's stage has, would make its sum too low, and in dollars only where no such entry's cost is a guess,
- change
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  from: 칸의 단계처럼 사용량이 없는 항목은 그 작업의 합을 너무 작게 만들기 때문입니다.
  to: 칸의 단계처럼 사용량이 없는 항목은 그 작업의 합을 너무 작게 만들기 때문입니다. 달러로는 그 항목들의 비용 가운데 추정값이 하나도 없는 작업만 셉니다.
- change
  file: docs/architecture.md
  section: Measure before building
  from: Until the comparison is run, the ledger marks every cost as converted unless the session's login names an API key ([Agent adapters](#agent-adapters)).
  to: Until the comparison is run, the ledger marks every cost as converted unless the session's login names an API key ([Agent adapters](#agent-adapters)). A cost for which Claude Code names the price table `unknown` is marked as a guess beside that.
- change
  file: docs/architecture.ko.md
  section: 만들기 전에 잴 것
  from: 견줘 보기 전까지 장부는 세션의 로그인이 API 키를 가리키지 않으면 모든 비용을 환산한 값으로 표시합니다([에이전트 어댑터](#에이전트-어댑터)).
  to: 견줘 보기 전까지 장부는 세션의 로그인이 API 키를 가리키지 않으면 모든 비용을 환산한 값으로 표시합니다([에이전트 어댑터](#에이전트-어댑터)). Claude Code가 가격표를 `unknown`으로 적은 비용은 그와 함께 추정값으로도 표시합니다.
- change
  file: docs/product.md
  section: The inspection
  from: A cost under a subscription login carries the word "converted", and a converted cost is never added to a charged one.
  to: A cost under a subscription login carries the word "converted", and a converted cost is never added to a charged one. A cost the agent had no price for carries the words "a guess", and a sum says how much of it is a guess. A stopped stage shows what it cost up to the stop, apart from the stage that replaced it.
- change
  file: docs/product.ko.md
  section: 검수
  from: 구독 로그인에서 나온 비용에는 "converted"라는 말이 붙고, 환산한 비용과 청구되는 비용은 서로 더하지 않습니다.
  to: 구독 로그인에서 나온 비용에는 "converted"라는 말이 붙고, 환산한 비용과 청구되는 비용은 서로 더하지 않습니다. 에이전트가 가격을 모르는 비용에는 "a guess"라는 말이 붙고, 합계는 그 가운데 얼마가 추정인지 말합니다. 멈춘 단계는 멈출 때까지 든 비용을, 그 자리를 이은 단계와 따로 보여 줍니다.
- change
  file: docs/design.md
  section: Components and their states
  from: the sentence on a converted cost, the sentence on the limit used and the refused calls.
  to: the sentence on a converted cost, the sentence on a cost that is a guess, the sentence on a stopped stage's cost, the sentence on the limit used and the refused calls.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 환산 비용에 대한 문장, 쓴 한도에 대한 문장, 거절된 호출입니다.
  to: 환산 비용에 대한 문장, 추정값인 비용에 대한 문장, 멈춘 단계의 비용에 대한 문장, 쓴 한도에 대한 문장, 거절된 호출입니다.
- change
  file: docs/design.md
  section: Components and their states
  from: and its word "converted" in `--ink-muted`.
  to: and its word "converted" and its words "(a guess)" in `--ink-muted`.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 그 낱말 "converted"는 `--ink-muted`입니다.
  to: 그 낱말 "converted"와 "(a guess)"는 `--ink-muted`입니다.
- change
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  from: so the ledger holds a converted cost for each stage but the fix pass's.
  to: so the ledger holds a converted cost for each stage but the fix pass's, and the second round's is a guess, so its line and the sum say so.
- change
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  from: 장부에는 수정 회차를 뺀 단계마다 환산한 비용이 있습니다.
  to: 장부에는 수정 회차를 뺀 단계마다 환산한 비용이 있습니다. 둘째 회차의 비용은 추정값이라서, 그 줄과 합계가 그렇다고 말합니다.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The words that a crash's entry holds no usage, in the case's title and its expected entry | `apps/desktop/test/chain-restart.test.ts`, the case whose title opens "writes a failed entry stopped by the daemon with no usage" | The case of S16 keeps it for a stage with no session, and the case of S15 holds the entry with one. |
| The rule that a stopped stage's entry has no cost, and that a crash's has no usage | `docs/architecture.md` *State lives in three places* | `## Rule changes` replaces both sentences. |
| The entry the close writes before a session's run is stopped | `apps/desktop/src/daemon/daemon.ts#close` | H4: the entry is written after the stop. S10 and S14 hold that it is still one entry with the same words. |

Framed 2026-12-23 by framer, before the build.
