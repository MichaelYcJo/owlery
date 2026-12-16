# Design: a stage and a work item held to a budget (#1098)

## Grounding

The tree as read at `7cac6e98b`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Agent adapters* | The daemon reaches a role session through the adapter alone, and the adapter reports neutral events that name no vendor. A cost always carries whether it was converted at API prices. So the dollar cap, the end of a turn at that cap and each model call's counts cross the adapter as neutral fields (H1, H2, H3), and the budget's rule is added to this section (`## Rule changes`). |
| `docs/architecture.md` *Options for launching Claude Code* | The table already lists `--max-budget-usd` as the cap of a stage. A launch option the role sessions add is a row of the table (`## Rule changes`). |
| `docs/architecture.md` *What changes because Owlery is not a plugin* | Its row "Measuring cost" says that the daemon can set a budget cap and that the stages a pane's session runs are not measured, since no hook carries a cost. So no budget holds a pane's stage (*Scope*, out). |
| `docs/architecture.md` *State lives in three places* | The ledger keeps one entry for each stage that ended, and a stage the daemon stopped has an entry with no usage. That sentence changes with H7 (`## Rule changes`). What a person sets is the daemon's state and is written nowhere in the person's repository, so the budgets stand in the daemon's run folder (H4). |
| `docs/architecture.md` *Reading usage limits* | The usage limit of an account, and holding a run near it, are #74's. A budget is a limit the person sets on the spend itself, so this work adds no rule to that section. |
| `docs/architecture.md` *Overall layout* | Each new subject stands in a module of its own (*Scope* items 2 to 6), and a file under `apps/desktop/src` and `apps/desktop/test` passes 1,000 lines only where `scripts/file-sizes.mjs` lists it (G9). |
| `docs/design.md` *Components and their states* | The Settings dialog's row holds the stages' rows and the sentence of what "Save" sends. The budgets take a row of their own, and the row of the dialog names them where "Save" sends them, in both editions (`## Rule changes`). |
| `docs/design.md` *A pull request that changes the window carries its screenshots* | The Settings dialog is one of the run's views, and the section states what the scene writes into the daemon's run folder for that view. The scene's budgets are stated there in both editions (phase 5). |
| `docs/testing.md` *The runs of a work item* | A phase runs the test files that `node apps/desktop/scripts/tests-reading.mjs <paths>` names for its paths, through `apps/desktop/scripts/test-in-electron.mjs`, and runs `pnpm run typecheck` once before it hands back (`plan.md` *Phases*, *Verified by*). |

**G1. What produces the symptom** (read, and `executed` for the search). Nothing in the tree caps what a stage or a work item spends. `git grep -n -i budget -- apps/desktop/src`, run at `7cac6e98b`, prints no line. `apps/desktop/src/daemon/adapters/adapter.ts` gives `RoleStart` no cap, and `apps/desktop/src/daemon/adapters/claude.ts` passes no `--max-budget-usd`. A headless session ends only at its time limit of 60 minutes, at a request, or at the daemon's own stop (`apps/desktop/src/daemon/daemon-role-sessions.ts`). The producer stands in the repository and is what the issue asks to change, so the frame frames that change.

**G2. How a stage stopped at a limit shows today** (read). `apps/desktop/src/shared/protocol-ledger.ts` gives a ledger entry `stopped: "limit" | "request" | "daemon" | null`, and `apps/desktop/src/shared/protocol-sessions.ts` gives a headless session `stopped: "limit" | "request" | null`. The session's time limit sets `limit` today. `apps/desktop/src/shared/inspection-sheet.ts` words an entry stopped at `limit` as "Stopped at its limit", apart from "Failed". A stage the daemon stops gets an entry with `usage: null`, which `apps/desktop/test/daemon-role-sessions-ledger.test.ts` holds for a fake adapter that reported nothing.

**G3. How a stopped stage reaches the inbox** (read). A session that ends other than `finished` fails its stage, and the chain's stage throws a `StageStopped` with the sentence that names the stage and why (`apps/desktop/src/daemon/daemon-chain-stage.ts`, `apps/desktop/src/daemon/chain/says.ts`). The chain then stands `stopped`. A work item whose chain stopped is `waiting`, `stopped` (`apps/desktop/src/shared/line-state.ts`), and its line's second row is the chain's sentence (`apps/desktop/src/renderer/view/line.ts`). A refusal before the session starts, such as a `Models` row that does not read, throws the same way with no stage listed.

**G4. What Claude Code does at `--max-budget-usd`** (executed). A probe ran Claude Code 2.1.347 (`claude --version`) in print mode with `--output-format stream-json --verbose --no-session-persistence --max-budget-usd 0.01`, under a dummy API key, with `ANTHROPIC_BASE_URL` pointing at a stand-in API on the loopback that answered each call with 200,000 input tokens and a tool call. The probe is `<scratch>/test_tmp_budget.mjs`, `<scratch>` being the framer's scratch folder of this work item. The CLI made one call, priced it at $0.60075, ran no tool, and printed one `result` line with `"subtype":"error_max_budget_usd"`, `"is_error":true`, `"terminal_reason":"budget_exhausted"`, `"errors":["Reached maximum budget ($0.01)"]`, no `result` text, and the turn's `total_cost_usd` and `modelUsage`. It exited with code 1. So the CLI checks the cap after a call ends, and a stage passes its cap by what its last call cost. `claude --help` of 2.1.347 lists `--max-budget-usd <amount>`, "only works with --print". Whether a version between 2.1.329, the oldest the daemon runs, and 2.1.347 prints the same subtype was not run.

**G5. Where a call's tokens stand in the stream** (executed). A second probe, `<scratch>/test_tmp_usage.mjs`, ran the same CLI against a stand-in whose first call opened with `output_tokens: 1` and closed with `output_tokens: 777`, and whose second call closed with 5. Each `assistant` line carried the call's counts as the call opened: `output_tokens` 1 for both. The `result` line's `modelUsage` carried 782 output tokens. Run again with `--include-partial-messages`, the stream also carried `stream_event` lines: `message_start` with the call's model, input and cache counts, and `message_delta` with the call's final `output_tokens` (777, then 5), each line naming the call by `api_message_id`. The `assistant` lines and the `result` line stood as before. The recorded run `apps/desktop/test/fixtures/claude-stream.jsonl` (read) shows the same `usage` on its `assistant` line with `stop_reason` null.

**G6. How the daemon knows an account's billing** (read). `apps/desktop/src/daemon/accounts.ts` keeps `keyed` for each account and `systemKeyed` for System default: true where the latest turn under it reported a cost not converted at API prices, false where it reported a converted one, and null until a turn reported a usage. #73 added it in pull request #1320, which merged into `release/v0.8.0` (read with `gh pr view 1320` on 2026-12-16). A session launched under no account runs under System default's login (`apps/desktop/src/daemon/daemon-role-sessions.ts`).

**G7. Where the person's settings of a stage stand** (read). The default model and the range of each stage are the daemon's state, in `stage-models.json` and `stage-ranges.json` of its run folder (`apps/desktop/src/daemon/stage-models.ts`, `apps/desktop/src/daemon/stage-ranges.ts`), sent to every client, and set by the client message `setStageModel`, which the daemon answers with `done` or with `error` and the refusal's sentence (`apps/desktop/src/daemon/daemon-route.ts`, `apps/desktop/src/shared/protocol.ts`). The stages are the six of `ROLE_STAGES` (`apps/desktop/src/shared/protocol-roles.ts`), named in the window by `STAGE_WORDS` (`apps/desktop/src/shared/stage-models.ts`). The Settings dialog is drawn by `apps/desktop/src/renderer/app-settings.ts`, with its words in `apps/desktop/src/renderer/view/settings.ts`.

**G8. Which sessions spend in a work item** (read). A chain runs one stage at a time. A person can also start a role session outside the chain (`daemon-role-sessions.ts`, `startRoleSession`), which can run beside a stage. The broad gate and the pull request stage run no agent. A refresh of usage runs in no work item. A pane's stage enters the ledger with no usage (`docs/architecture.md` *State lives in three places*). Work item ids are a count that the store never gives twice (`apps/desktop/src/daemon/repositories.ts`, `nextWorkItemId`), so a work item's entries in the ledger are its own.

**G9. File sizes against `scripts/file-sizes.mjs`** (executed, `wc -l` at `7cac6e98b`). The guide is 800 lines and the limit 1,000. `apps/desktop/src/daemon/daemon.ts` 994, `apps/desktop/src/renderer/renderer.ts` 876, `apps/desktop/src/renderer/shared.ts` 819, `apps/desktop/src/daemon/adapters/claude.ts` 720, `apps/desktop/test/screenshots-app.ts` 661, `apps/desktop/src/daemon/daemon-role-sessions.ts` 626, `apps/desktop/test/claude-adapter.test.ts` 522, `apps/desktop/test/daemon-role-sessions.test.ts` 502, `apps/desktop/src/daemon/daemon-route.ts` 498, `apps/desktop/test/claude-streams.test.ts` 385, `apps/desktop/test/fake-adapter.test.ts` 361, `apps/desktop/src/daemon/daemon-chain-stage.ts` 360, `apps/desktop/src/shared/protocol.ts` 352, `apps/desktop/src/renderer/app-settings.ts` 281, `apps/desktop/src/daemon/adapters/adapter.ts` 205, `apps/desktop/src/daemon/daemon-handlers.ts` 199, `apps/desktop/src/daemon/adapters/fake.ts` 187. `daemon.ts` stands 6 lines under the limit, so the wiring of a new store there can pass it (`plan.md` *Alternatives considered* row 12).

**G10. What starts the screenshot run** (read). `agentory/config.json` `Check inputs` `screenshots` selects `apps/desktop/src/renderer/` and `apps/desktop/src/shared/`, so phase 4 owes the run, and phase 5 takes it once the scene's budgets stand. The scene writes the daemon's run folder before the app starts (`apps/desktop/test/screenshots-app.ts`), as `docs/design.md` *A pull request that changes the window carries its screenshots* states for `stage-models.json`.

No number in this frame is set from runs, so no limit outside the repository bounds one.

## Scope

In:

1. **The adapter carries the cap and each call's counts.** `RoleStart` takes a dollar cap (H1), the `result` event says that the turn ended at it (H2), and a new event reports each model call's counts as the call ends (H3), in `apps/desktop/src/daemon/adapters/adapter.ts`. The Claude adapter launches a role with `--max-budget-usd` where given a cap and with `--include-partial-messages` always, and reads both from the stream (G4, G5) in `apps/desktop/src/daemon/adapters/claude.ts`. A refresh of usage takes neither. The fake adapter `apps/desktop/src/daemon/adapters/fake.ts` reports `used` events and ends a turn at its cap where its options say so, for the daemon's cases.
2. **What a budget is** is a new subject in `apps/desktop/src/shared/budgets.ts`, with its cases in `apps/desktop/test/budgets.test.ts`: the type (H5), and the reading of a value a client sends or the file holds.
3. **The budgets the daemon keeps** are a new store in `apps/desktop/src/daemon/budgets.ts`, with its cases in `apps/desktop/test/budgets-store.test.ts`, which reads and writes `budgets.json` (H4). The client's `setBudgets` is answered, and every client is sent the budgets, by a new subject `apps/desktop/src/daemon/daemon-budgets.ts`, which the load builder `apps/desktop/src/daemon/daemon-wiring-load.ts` builds after the stages' ranges and the record `daemon-parts.ts#DaemonParts` holds under `budgets`; the handler table of `apps/desktop/src/daemon/daemon-handlers.ts` reaches it (H5)..
4. **What a budget holds a launch to** is a new subject in `apps/desktop/src/daemon/budget-hold.ts`, with its cases in `apps/desktop/test/budget-hold.test.ts`: a work item's spend and a launch's cap (H6), whether the count of a running session reached its cap, and the clause that says which budget stopped what.
5. **The daemon holds each headless role session of a work item to its budgets.** Before a chain's stage begins, and before a person's role session begins, the daemon reads H6. Where the work item stands at its budget, no session begins (S7). Otherwise a session under a login known as billed for each token is launched with the cap as H1, and any other session is counted by its `used` events and stopped when the count reaches the cap (S5). A session that ends at its cap ends `failed` with `stopped: "limit"` (S4, S5, S6). A session that ends with no `result` enters the ledger with its `used` events summed (H7). The stop and the count stand in `apps/desktop/src/daemon/daemon-role-sessions.ts` beside the time limit (`plan.md` *Alternatives considered* row 10). The check before a chain's stage stands in `beginHeadless` of `apps/desktop/src/daemon/daemon-role-sessions.ts`, the one place that reads the account a session runs under, and `runStage` in `apps/desktop/src/daemon/daemon-chain-stage.ts` turns its refusal into the chain's stop. Where what a work item has left is under one cent, it is spent, and a dollar cap goes to the CLI written in fixed decimals, never in exponent form. The daemon's cases through the fake adapter stand in `apps/desktop/test/daemon-budgets.test.ts`.
6. **The Settings dialog holds the budgets.** Their words, and the reading of what a person types, are a new subject in `apps/desktop/src/renderer/view/budgets.ts`, with its cases in `apps/desktop/test/view-budgets.test.ts`. The dialog draws them in `apps/desktop/src/renderer/app-settings.ts`, which already draws the stages' rows, and the window keeps the `budgets` message beside the stages' models. The form is the row `## Rule changes` adds to `docs/design.md` *Components and their states*.
7. **The screenshot scene sets budgets**, so the Settings dialog's shot shows them: `apps/desktop/test/screenshots-app.ts` writes `budgets.json` (H4) as it writes `stage-models.json`, with the review rounds at 400,000 tokens and each work item at $20.00.
8. **The rules** of `## Rule changes`, each written into the policy root by the phase that `plan.md` *Phases* names.

Out, with why:

- The ceiling of review rounds and of fix passes in Settings: #812.
- A warning before a work item starts that its expected spend passes a limit: #1100, which reads this work's budgets (`plan.md` *Overlap with the release*).
- Holding a run near an account's usage limit, its threshold and its restart after the reset: #74.
- The cost of a stage the daemon cut or stopped, and the mark on a guessed cost: #141. H7 keeps a stopped stage's tokens, and its cost stays unknown.
- A workflow's or a repository's stricter limits: #1099.
- A pane's stages: no hook carries a pane's cost (`docs/architecture.md` *What changes because Owlery is not a plugin*), so no count could hold one.
- A word before a budget is reached, and a stage's spend shown live: *What the daemon could do beyond the issue*.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 Setting the budgets | Given the Settings dialog against a daemon that keeps budgets. When the person types a token budget and a dollar budget on a stage's row, and on the row "Each work item", and presses "Save". Then the daemon keeps them in `budgets.json`, every client receives the `budgets` message, the dialog closes, and the dialog opened again shows them. A daemon started again on the same run folder sends them in `ready`. A field emptied takes its budget away. | `apps/desktop/test/view-budgets.test.ts`, `apps/desktop/test/budgets-store.test.ts`; phase 4's app-layer case |
| S2 A value that does not read | A token budget that is no whole number from 1, or a dollar budget that is no number above 0 with at most two decimals, is refused in the dialog before anything is kept or sent, with a sentence that names its row and its field, and the dialog stays open. The daemon refuses the same value in a `setBudgets` with `error`, and keeps nothing of that request. A token field takes a value typed with or without a comma at each thousand, and shows its value with them. | `view-budgets.test.ts`, `apps/desktop/test/budgets.test.ts`, a daemon-layer case of `setBudgets` |
| S3 No budget set | Given no budget set, as on every run folder before this build. Then no launch carries `--max-budget-usd`, no session is stopped by a count, and every stage runs as before. | `apps/desktop/test/daemon-budgets.test.ts`; `apps/desktop/test/claude-launch.test.ts` |
| S4 A stage reaches its dollar budget | Given a stage's dollar budget, and a stage launched under an account whose `keyed` is true (G6). Then the launch carries the cap (H1). When the agent ends its turn at the cap (H2), the session ends `failed` with `stopped: "limit"`, its error names the stage's budget and what the turn cost, its ledger entry holds `stopped: "limit"` and the turn's usage, the inspection sheet says "Stopped at its limit", and the chain stops with a sentence that names the stage and the budget, which the work item's line in the inbox shows. | `daemon-budgets.test.ts` through the fake adapter; `apps/desktop/test/claude-launch.test.ts`, `apps/desktop/test/claude-role-launch.test.ts` and `apps/desktop/test/claude-streams.test.ts` for H1 and H2; Q3 for the real path |
| S5 A stage reaches its token budget | Given a stage's token budget, and a stage launched under an account whose `keyed` is false or null. When the sum of the four counts of its `used` events reaches the cap, the daemon stops the session as it stops one at its time limit, and the session, its entry, the sheet, the chain and the inbox end as in S4, naming tokens. The entry's usage is the sum of the `used` events by model (H7). | `daemon-budgets.test.ts`; the orchestrator's run of phase 3 for the real path |
| S6 A work item reaches its budget during a stage | Given a work item's budget and earlier entries of the work item in the ledger. Then the stage's cap is the smaller of the stage's budget and what the work item has left (H6), and where the work item's part is the smaller, the stop names the work item's budget and what the work item spent. | `apps/desktop/test/budget-hold.test.ts`, `daemon-budgets.test.ts` |
| S7 A work item already at its budget | Given a work item whose spend in the launch's unit has reached its budget, a dollar budget counting as reached where under one cent of it is left. When the chain comes to a stage, no session begins, nothing enters the ledger, and the chain stops with a sentence that names the work item's budget and its spend. A person's role session in that work item is refused with the same clause. | `daemon-budgets.test.ts` |
| S8 Going on after a stop | When the person raises or removes the budget in Settings and starts the chain again, the chain goes on from its records as after any stopped stage. A stage stopped at its own budget and started again unchanged runs with its whole budget again. | `daemon-budgets.test.ts` |
| S9 A budget in the other unit | Given only a dollar budget, a stage under an account whose `keyed` is not true is held by no budget. Given only a token budget, a stage under an account whose `keyed` is true is held by none. | `budget-hold.test.ts` |
| S10 How far a stage passes its budget | A stage passes its budget by what the calls that ended before the stop used: the agent checks the dollar cap after each call (G4), and the daemon reads a count only as a call ends. A call that the agent's stream does not report counts only in the `result` it reaches. | `budget-hold.test.ts`, `daemon-budgets.test.ts`; G4 |
| S11 Two sessions of one work item at once | A chain's stage and a person's role session that run at once are each capped by what the work item had left at their own launch, so together they can pass the work item's budget by what the other spent. | `budget-hold.test.ts` |
| S12 What no budget holds | A pane's stage, the broad gate, the pull request stage and a refresh of usage are held by no budget, and an entry with no usage adds nothing to a work item's spend. | `daemon-budgets.test.ts` for the gate; the row of the dialog in `## Rule changes` for panes |
| S13 Files and builds of another time | A `budgets.json` that is absent holds no budget. One that does not read is named in the daemon's log and holds none, and a value in it that does not read holds no budget for its place. A daemon of an earlier build reads no `budgets.json`. A client reads a `ready` with no `budgets` as a daemon that keeps none, and draws no budget field. A ledger line written by an earlier build reads as before. | `budgets-store.test.ts`, `view-budgets.test.ts`, `apps/desktop/test/ledger.test.ts` |
| S14 An agent that ends its turn otherwise | A `result` line whose subtype the adapter does not read as the cap's, as from a CLI older than the one G4 ran, fails the stage as an error does today, with no `stopped`. An adapter that reports no `used` event holds a token budget only at a launch. | `claude-streams.test.ts`, `daemon-budgets.test.ts` |
| S15 The time limit and a request | A session stopped at its time limit or at a request ends as before, and its entry carries the `used` events summed where any arrived (H7), and no usage where none did. | `apps/desktop/test/daemon-role-sessions-ledger.test.ts` |
| S16 Screenshots | The Settings dialog's shot shows the review rounds at 400,000 tokens and each work item at $20.00, in each theme and appearance. | phase 5's screenshot run |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | `RoleStart` in `apps/desktop/src/daemon/adapters/adapter.ts` gains `budgetUsd?: number`, a dollar amount above 0: the most the session's turn may spend. The daemon gives it only to a role's session. An adapter that cannot hold it starts the session without it. The Claude adapter passes it as `--max-budget-usd <budgetUsd>`. | phase 3's daemon; each later adapter |
| H2 | The `result` event of `RoleEvent` gains `budget?: true`, set where the turn ended because the cap H1 gave was reached, and absent at every other end. The Claude adapter sets it where the `result` line's `subtype` is `error_max_budget_usd` (G4). Such a result has `isError` true. | phase 3's daemon |
| H3 | `RoleEvent` gains `{ type: "used"; usage: Usage }`, reported once for each model call of the session as the call ends, before the turn's `result`: one model in `models`, with its four counts as they stood at the call's end, `costUsd` null on the turn and on the model, and `converted` as the adapter reads the session's login. The Claude adapter launches each role with `--include-partial-messages` and reads a call's model, input and cache counts from its `message_start` stream event and its final output count from its `message_delta`, paired by `api_message_id` (G5). | phase 3's daemon |
| H4 | `budgets.json` in the daemon's run folder, readable by the person alone: `{ "stages": { "<stage>": { "tokens": <n or null>, "usd": <n or null> } }, "workItem": { "tokens": <n or null>, "usd": <n or null> } }`, where `<stage>` is a stage name of `ROLE_STAGES` (G7). `tokens` is a whole number from 1, `usd` a number above 0 with at most two decimals, and null or absent is no budget. A stage the file does not name has no budget. | the daemon of this build and of later ones; phase 5's scene; #1100 |
| H5 | `apps/desktop/src/shared/budgets.ts` gives `Budget = { tokens: number \| null; usd: number \| null }` and `Budgets = { stages: Record<StageName, Budget>; workItem: Budget }`. `ready` in `apps/desktop/src/shared/protocol.ts` gains `budgets?: Budgets`. The server message `{ type: "budgets"; budgets: Budgets }` goes to every client at each change. The client message `{ type: "setBudgets"; requestId: number; budgets: Budgets }` replaces every budget at once, and the daemon answers it with `done`, or with `error` and the refusal's sentence, as it answers `setStageModel` (G7). | phase 4's window; phase 3's daemon; #1100; a client of another build |
| H6 | A work item's spend, and a launch's cap. The spend in dollars is the sum of the turn's `costUsd` over the work item's ledger entries whose usage is not `converted`. The spend in tokens is the sum of the four counts of every model over its entries whose usage is `converted`. An entry with no usage, and a count or a cost that is null, adds nothing. A launch's unit is dollars where the account the session runs under, System default's where it runs under none, has `keyed` true at the launch, and tokens otherwise. Its cap is the smaller of the stage's budget and the work item's budget less its spend, each in that unit, and there is none where neither is set. A cap at 0 or under, or a dollar cap under one cent, begins no session. | phase 3's daemon; #1100 |
| H7 | The ledger entry of a session that ended with no `result` holds as its usage the session's `used` events summed by model, with `costUsd` null on the turn and on each model and `converted` as the events gave it, and null where no event arrived. An entry of a session that reached its `result` holds the result's usage, as before. | the inspection sheet; H6; #141 |

## What the daemon could do beyond the issue

- **Show a running stage's spend against its budget.** The daemon now counts each call of a session as it ends (H3), so a stage's line could show its count and its cap while it runs, and the inbox could say a stage is near its budget before it stops. That needs a field on the session that the window reads and a rule for when to say "near", so it is a follow-up issue.
- **Offer a budget from what the stages spent.** The ledger holds every stage's spend by kind, model and work item, and `model-outcomes.jsonl` holds the work items that cleared. The daemon could offer, beside each field of the dialog, what that stage spent in the cleared work items of the last weeks. #1100 reads the same history for a work item's expected spend, so the offer belongs with it or after it.
- **Hold a pane's stages to the budgets.** Claude Code writes each call's usage into its session log, which the daemon already reads while a pane works, for an interrupted turn (`docs/architecture.md` *Overall layout*). Counting a pane's stage from it would hold panes too. The log's format is not public, so it is a follow-up issue with a measurement first.
- **Each account's spend over the day.** Each entry names its account (G6), so the daemon could sum an account's spend beside its usage values in #73's panel. #1101 and #1257 extend that panel.

## Rule changes

- add
  file: docs/architecture.md
  section: Agent adapters
  to: **A headless role session of a work item is held to the budget the person set for its stage and for each work item, in dollars under a login billed for each token and in tokens under any other, and a session that reaches its budget ends as stopped at its limit.** The person sets the budgets in the Settings dialog, and the daemon keeps them in `budgets.json` of its run folder; none is set until the person sets one. A work item's spend is the cost of its ledger entries billed for each token, in dollars, and the four token counts of its other entries, in tokens. Before a stage of a chain, or a role session a person starts, begins, the daemon reads the account it runs under: where its latest turn reported a cost billed for each token, the dollar budgets hold it, and otherwise the token budgets do. The session's cap is the smaller of its stage's budget and what its work item has left, and where the work item has nothing left, no session begins and the chain stops with a sentence that names the work item's budget. A dollar cap reaches the agent as its own limit, which Claude Code takes as `--max-budget-usd` and checks after each call, and which it reports as a result of the subtype `error_max_budget_usd` (Claude Code 2.1.347, probed on 2026-12-16 against a stand-in API). A token cap is the daemon's: the adapter reports each model call's counts as the call ends, and the daemon stops the session when their sum reaches the cap, as it stops one at its time limit. So a stage passes its budget by what its last calls used. A session that reaches its cap is `failed`, its session and its ledger entry say it stopped at its limit, and the chain stops with a sentence that names the budget and what was spent, which the work item's line shows. A pane's stage, the broad gate, the pull request stage and a refresh of usage are held by no budget, since the daemon reads no cost of a pane and the others run no agent.
    check: apps/desktop/test/budget-hold.test.ts apps/desktop/test/budgets-store.test.ts apps/desktop/test/daemon-budgets.test.ts apps/desktop/test/claude-launch.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/claude-streams.test.ts apps/desktop/test/fake-adapter.test.ts apps/desktop/test/settings-budgets.test.ts
- add
  file: docs/architecture.ko.md
  section: 에이전트 어댑터
  to: **작업의 headless 역할 세션은 사람이 그 단계와 작업마다 정한 예산에 묶입니다. 토큰마다 청구되는 로그인에서는 달러로, 그 밖의 로그인에서는 토큰으로 묶이고, 예산에 이른 세션은 한도에서 멈춘 것으로 끝납니다.** 사람은 Settings 대화 상자에서 예산을 정하고, 데몬은 그것을 실행 폴더의 `budgets.json`에 간직합니다. 사람이 정하기 전에는 어떤 예산도 없습니다. 작업이 쓴 것은, 토큰마다 청구된 장부 항목의 비용을 달러로 더한 것과, 그 밖의 항목의 토큰 네 가지 수를 토큰으로 더한 것입니다. 체인의 단계나 사람이 시작한 역할 세션이 시작되기 전에, 데몬은 그 세션이 돌 계정을 읽습니다. 그 계정의 마지막 턴이 토큰마다 청구되는 비용을 알렸으면 달러 예산이, 아니면 토큰 예산이 그 세션을 묶습니다. 세션의 상한은 그 단계의 예산과 그 작업에 남은 예산 가운데 작은 쪽입니다. 작업에 남은 것이 없으면 세션은 시작되지 않고, 체인은 작업의 예산을 적은 문장과 함께 멈춥니다. 달러 상한은 에이전트에 그 자신의 한도로 건네집니다. Claude Code는 그것을 `--max-budget-usd`로 받아 호출이 하나 끝날 때마다 확인하고, `error_max_budget_usd` 갈래의 결과로 알립니다(Claude Code 2.1.347, 2026-12-16에 대역 API를 두고 실험). 토큰 상한은 데몬의 것입니다. 어댑터가 모델 호출이 끝날 때마다 그 호출의 수를 알리고, 데몬은 그 합이 상한에 이르면, 시간 한도에 이른 세션을 멈추듯 세션을 멈춥니다. 그래서 단계는 마지막 호출들이 쓴 만큼 예산을 넘을 수 있습니다. 상한에 이른 세션은 `failed`이고, 세션과 장부 항목은 한도에서 멈췄다고 적으며, 체인은 예산과 쓴 것을 적은 문장과 함께 멈추고, 작업의 줄이 그 문장을 보입니다. 칸의 단계, 넓은 게이트, PR 단계, 사용량 새로 받기는 어떤 예산에도 묶이지 않습니다. 데몬은 칸의 비용을 읽지 않고, 나머지는 에이전트를 돌리지 않기 때문입니다.
    check: apps/desktop/test/budget-hold.test.ts apps/desktop/test/budgets-store.test.ts apps/desktop/test/daemon-budgets.test.ts apps/desktop/test/claude-launch.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/claude-streams.test.ts apps/desktop/test/fake-adapter.test.ts apps/desktop/test/settings-budgets.test.ts
- change
  file: docs/architecture.md
  section: Agent adapters
  from: **A headless run ends at its limit of 60 minutes or when a client stops it, and a CLI that does not exit at the signal is killed 2 seconds later.** Nothing else ends a CLI that never prints its result, and role sessions run while the person is away.
  to: **A headless run ends at its limit of 60 minutes, at its budget, or when a client stops it, and a CLI that does not exit at the signal is killed 2 seconds later.** Apart from a budget, which a CLI that prints nothing never reaches, nothing else ends a CLI that never prints its result, and role sessions run while the person is away.
- change
  file: docs/architecture.ko.md
  section: 에이전트 어댑터
  from: **headless 실행은 60분 한도에 이르거나 클라이언트가 멈추면 끝나고, 신호를 받고도 끝나지 않는 CLI는 2초 뒤에 강제로 끝냅니다.** 결과를 끝내 내지 않는 CLI를 끝낼 것은 이것 말고 없고, 역할 세션은 사람이 자리를 비운 사이에 돕니다.
  to: **headless 실행은 60분 한도나 예산에 이르거나 클라이언트가 멈추면 끝나고, 신호를 받고도 끝나지 않는 CLI는 2초 뒤에 강제로 끝냅니다.** 아무것도 찍지 않는 CLI는 예산에 이르지 않으므로, 결과를 끝내 내지 않는 CLI를 끝낼 것은 이것 말고 없고, 역할 세션은 사람이 자리를 비운 사이에 돕니다.
- change
  file: docs/architecture.md
  section: State lives in three places
  from: A stage the daemon stopped, at its limit, at a request or at the daemon's own stop, has an entry with no usage, because its agent reported none before it ended.
  to: A stage the daemon stopped, at its limit, at its budget, at a request or at the daemon's own stop, has an entry whose usage is what the adapter reported of each model call that ended before the stop, with no cost, and no usage where it reported none.
- change
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  from: 데몬이 멈춘 단계는 사용량이 없는 항목으로 적습니다.
  to: 데몬이 멈춘 단계는, 멈추기 전에 끝난 모델 호출마다 어댑터가 알린 수를 사용량으로, 비용 없이 적고, 알린 것이 없으면 사용량 없이 적습니다.
- change
  file: docs/architecture.md
  section: Options for launching Claude Code
  from: | `--max-budget-usd` | Sets a budget cap per stage |
  to: | `--max-budget-usd` | Sets a role session's dollar cap, under a login billed for each token: the smaller of its stage's budget and what its work item has left. Claude Code checks it after each call and ends the turn with a result of the subtype `error_max_budget_usd` (2.1.347, probed 2026-12-16) |
- change
  file: docs/architecture.ko.md
  section: Claude Code를 띄우는 옵션
  from: | `--max-budget-usd` | 단계마다 예산 상한을 겁니다 |
  to: | `--max-budget-usd` | 토큰마다 청구되는 로그인에서 역할 세션의 달러 상한을 겁니다. 그 단계의 예산과 그 작업에 남은 예산 가운데 작은 쪽입니다. Claude Code는 호출이 하나 끝날 때마다 그것을 확인하고, `error_max_budget_usd` 갈래의 결과로 턴을 끝냅니다(2.1.347, 2026-12-16 실험) |
- add
  file: docs/architecture.md
  section: Options for launching Claude Code
  to: | `--include-partial-messages` | Role sessions. The stream then carries each model call's `message_start`, with its model and its input and cache counts, and its `message_delta`, with its final output count, which a token budget counts as each call ends. An `assistant` line carries the output count as the call opened (2.1.347, probed 2026-12-16) |
- add
  file: docs/architecture.ko.md
  section: Claude Code를 띄우는 옵션
  to: | `--include-partial-messages` | 역할 세션. 스트림이 모델 호출마다 모델과 입력 수, 캐시 수를 담은 `message_start`와 최종 출력 수를 담은 `message_delta`를 싣고, 토큰 예산은 호출이 끝날 때마다 그것을 셉니다. `assistant` 줄은 호출이 열릴 때의 출력 수를 싣습니다(2.1.347, 2026-12-16 실험) |
- add
  file: docs/design.md
  section: Components and their states
  to: | The budgets of the Settings dialog | In the Settings dialog, under the sentence under the stages' rows, a part headed "Budgets" in the form of a dialog's group. It holds a row for each stage, in the order and by the words of the stages' rows, and a last row "Each work item". A row is its name, then a field "Tokens" for the budget that holds the stage under a subscription, then a field "Dollars", with "$" before it, for the budget that holds it under an API key, each in the form of a field, in `--font-fact`, empty with the placeholder "No budget" where none is set. A token budget shows a comma at each thousand. Under the rows, one sentence in `--ink-muted` at `--size-caption` says that the budget in force follows how the account a stage runs under is billed, that a stage that reaches its budget, or the budget left to its work item, stops and the work item's line says so, and that a pane's stages are held by no budget. "Save" sends every budget in one request where a field was changed. A value that is no whole number of tokens from 1, or no amount of dollars above 0 with at most two decimals, is refused before anything is kept or sent, in the daemon's words above the buttons, naming its row and its field. A daemon that sends no budgets draws no part. | — | — | — | Each field takes the ring. | — |
- add
  file: docs/design.ko.md
  section: 부분과 그 상태
  to: | Settings 대화 상자의 예산 | Settings 대화 상자에서 단계의 행들 아래 문장의 밑에, "Budgets"라는 머리를 가진, 대화 상자의 무리 형태로 된 부분입니다. 단계마다 단계의 행들과 같은 순서와 같은 말로 한 행이 있고, 마지막 행은 "Each work item"입니다. 행은 이름, 구독에서 그 단계를 묶는 예산의 칸 "Tokens", API 키에서 묶는 예산의 칸 "Dollars"(앞에 "$")로 되어 있고, 각 칸은 칸의 형태로 `--font-fact`를 쓰며, 예산이 없으면 "No budget"이라는 자리 표시를 둔 채 비어 있습니다. 토큰 예산은 천 단위마다 쉼표를 찍어 보입니다. 행들 아래에는 `--size-caption` 크기의 `--ink-muted`로 된 한 문장이, 어느 예산이 묶는지는 단계가 도는 계정이 어떻게 청구되는지를 따른다는 것, 제 예산이나 작업에 남은 예산에 이른 단계는 멈추고 작업의 줄이 그렇게 말한다는 것, 칸의 단계는 어떤 예산에도 묶이지 않는다는 것을 말합니다. "Save"는 바뀐 칸이 있으면 모든 예산을 한 요청에 담아 보냅니다. 1 이상의 정수가 아닌 토큰 수와, 0보다 크고 소수 둘째 자리까지인 금액이 아닌 달러는 무엇을 간직하거나 보내기 전에 거절하고, 그 행과 칸을 적은 데몬의 말이 단추 위에 놓입니다. 예산을 보내지 않는 데몬 앞에서는 이 부분을 그리지 않습니다. | — | — | — | 칸마다 고리. | — |
- change
  file: docs/design.md
  section: Components and their states
  from: and sends the daemon each stage whose menus were changed or whose "Use the default" was pressed, with its default and its range in one request, and closes the dialog once the daemon has taken each.
  to: sends the daemon each stage whose menus were changed or whose "Use the default" was pressed, with its default and its range in one request, sends the budgets where a field of *The budgets of the Settings dialog* was changed, and closes the dialog once the daemon has taken each request.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 메뉴를 바꾸었거나 "Use the default"를 누른 단계마다 기본 모델과 범위를 한 요청에 담아 데몬에 보내며, 데몬이 하나하나 받아들이면 대화 상자를 닫습니다.
  to: 메뉴를 바꾸었거나 "Use the default"를 누른 단계마다 기본 모델과 범위를 한 요청에 담아 데몬에 보내고, *Settings 대화 상자의 예산*의 칸이 바뀌었으면 예산을 보내며, 데몬이 요청을 하나하나 받아들이면 대화 상자를 닫습니다.
- change
  file: docs/design.md
  section: Components and their states
  from: A Save that names an editor, after a click on a file opened the dialog, opens that file.
  to: A Save that names an editor, after a click on a file opened the dialog, opens that file. Where the dialog is taller than the window, it scrolls, and its buttons stay at the window's foot on the dialog's ground, so "Save" and "Cancel" are in reach at any scroll.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 파일을 클릭해 대화 상자가 열렸을 때 편집기를 골라 저장하면 그 파일이 열립니다.
  to: 파일을 클릭해 대화 상자가 열렸을 때 편집기를 골라 저장하면 그 파일이 열립니다. 대화 상자가 창보다 크면 대화 상자가 스크롤되고, 단추들은 대화 상자의 바탕 위에서 창의 아래쪽에 머물러 어느 위치로 스크롤해도 "Save"와 "Cancel"에 손이 닿습니다.
- add
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  to: **The screenshot run's scene sets two budgets.** The run writes `budgets.json` into the daemon's run folder before the app starts, beside `stage-models.json`, with the review rounds' token budget at 400,000 and each work item's dollar budget at $20.00. So the Settings dialog's shot shows "Review rounds" with "400,000" in "Tokens", "Each work item" with "20.00" in "Dollars", and every other field empty with "No budget".
    check: apps/desktop/test/screenshots.test.ts
- add
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  to: **스크린샷 실행의 장면은 예산 둘을 정해 둡니다.** 실행은 앱을 띄우기 전에 데몬의 실행 폴더에 `stage-models.json` 옆으로 `budgets.json`을 써서, 리뷰 회차의 토큰 예산을 400,000으로, 작업마다의 달러 예산을 $20.00으로 정해 둡니다. 그래서 Settings 대화 상자의 스크린샷에서 "Review rounds"의 "Tokens"에는 "400,000"이, "Each work item"의 "Dollars"에는 "20.00"이 있고, 나머지 칸은 "No budget"을 둔 채 비어 있습니다.
    check: apps/desktop/test/screenshots.test.ts

## Removes

- nothing
  why: The work adds budgets and their stop, and takes nothing out of the tree. The cases that hold a stopped stage's entry with no usage (G2) still hold, since the fake adapter there reports no `used` event (H7).

Framed 2026-12-16 by framer, before the build.
