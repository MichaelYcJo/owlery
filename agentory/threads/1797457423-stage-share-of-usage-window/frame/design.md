# Design: a stage's cost says what share of the account's usage window it spent (#1101)

## Grounding

The tree as read at `65f461e14`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Reading usage limits* | Role sessions hand over an account's limit values in the stream's `rate_limit_event`, a value is as of the call that gave it, a value whose reset time has passed is read as none, and no number shows under an API key or under an adapter that does not declare `limits`. So the share is read from the `limit` events the stage's own session hands over, and no share shows where those rules leave no value (S6, S7). The rule of the share is added to this section, and the section's sentences on what has not been read from a real run change with G4 (`## Rule changes`). |
| `docs/architecture.md` *State lives in three places* | The ledger keeps one entry for each stage that ended, appended once as one line when the stage ends, and nothing rewrites a line. So the share is judged when the stage ends, from values that arrived while it ran, and written in the stage's own entry (H1); no later value is added to a written line (`plan.md` *Alternatives considered* row 2). The sentence that lists what an entry holds changes (`## Rule changes`). |
| `docs/architecture.md` *State lives in three places*, its paragraph on the inspection sheet | One function composes the sheet for the window and for the pull request's body, so the share shows in both through that function (H2, *Scope* item 4). |
| `docs/architecture.md` *Overall layout* | A new subject stands in a module of its own (*Scope* item 2), and a file under `apps/desktop/src` and `apps/desktop/test` passes 1,000 lines only where `scripts/file-sizes.mjs` lists it (G9). |
| `docs/architecture.md` *Measure before building* | Its item "Usage limit values" lists the range of the used share and the unit of the reset time as still to be read from real values. G4 read both, so the item changes (`## Rule changes`). |
| `docs/design.md` *Components and their states* | The row of the inspection sheet states each part of a stage's line and the sentences under the sums. The column of H2 and its sentence are stated there, in both editions (`## Rule changes`). |
| `docs/design.md` *A pull request that changes the window carries its screenshots* | The views `finished` and `picked` show the finished work item's sheet, drawn from ledger entries the run appends. Those entries carry H1, and the paragraph says what the sheet then shows, in both editions (phase 3). |
| `docs/testing.md` *The runs of a work item* | A phase runs the test files that `node apps/desktop/scripts/tests-reading.mjs <paths>` names for its paths, through `apps/desktop/scripts/test-in-electron.mjs`, runs a file of the layers `process`, `daemon`, `pty` and `app` it adds a case to once slowed, and runs `pnpm run typecheck` once before it hands back (`plan.md` *Phases*, *Verified by*). |

**G1. What produces the symptom** (read). A ledger entry holds no limit value: `apps/desktop/src/shared/protocol-ledger.ts` gives `LedgerEntry` the stage, its times, how it ended, its usage, account, model, head, session and what it was given, and nothing of the account's usage windows. A headless session's `limit` events go to the account store alone: the event handler of `apps/desktop/src/daemon/daemon-role-sessions.ts` hands each one to `apps/desktop/src/daemon/accounts.ts`, which keeps the last value of each window of the account and nothing of the session or the stage. The sheet's columns end at "Cost" (`apps/desktop/src/shared/inspection-sheet.ts`). The producer stands in the repository and is what the issue asks to change, so the frame frames that change.

**G2. How a session hands its values over** (executed). A probe ran Claude Code 2.1.348 (`claude --version`) in print mode with `--output-format stream-json --verbose --no-session-persistence --model haiku` under the machine's subscription login, as `<probe>/test_tmp_limits.sh`, `<probe>` being the framer's scratch folder of this work item. A turn of four model calls, three of them tool calls, printed one `rate_limit_event`, after the first `assistant` line. A turn of one call printed one, after its `assistant` line. Both listed the window `seven_day` alone in `unifiedWindows`, with `utilization` 0.5 and `resetsAt` 1797775200. The recorded stream `apps/desktop/test/fixtures/claude-role-stream.jsonl` holds one such line in a turn of two calls (read).

**G3. When the CLI hands a value over again** (read). The published types of Claude Code's agent SDK, `sdk.d.ts` of `@anthropic-ai/claude-agent-sdk` 0.3.350, fetched with `npm pack` on 2026-12-17, describe `SDKRateLimitEvent` as "Rate limit event emitted when rate limit info changes." So a session hands over a value after its first model call and a new one each time the values move, and a session whose values never moved hands over one (G2). No run moved a window during a session, because that spends at least one step of the account's window: `frame/questions.md` Q2.

**G4. The scale of the used share, and the unit of the reset time** (executed). A second probe, `<probe>/test_tmp_usage_scale.sh`, sent Claude Code's `get_usage` control request on stdin and no prompt, and read the CLI's own reading of the same account: `seven_day` with `utilization` 50 and `utilization_precise` 50, which the published types call a percentage from 0 to 100, and `resets_at` 2026-12-20T13:59:59.843Z. The stream of G2 gave 0.5 and 1797775200, which is 2026-12-20T14:00:00Z in seconds. So the stream's used share is a fraction of 1 and its reset time is in seconds since the epoch, as `apps/desktop/src/daemon/adapters/claude.ts` reads them. Both readings stood on a whole percent, so the step in which the stream gives the share is not shown: Q2.

**G5. Which entries can carry a session's values** (read). A headless session's entry is written in `apps/desktop/src/daemon/daemon-role-sessions.ts` when the session ends, finished, failed or stopped, with the account it ran under. The broad gate's entry (`apps/desktop/src/daemon/daemon-gate.ts`), a pane's stage's entry (`apps/desktop/src/daemon/pane-stage-entries.ts`) and the entry the next daemon writes for a stage a crash cut (`apps/desktop/src/daemon/chain-restart.ts`) hold no usage and no session, since the daemon reads no stream of them. The fake adapter reports `limit` events during a turn and at its end where its options say so (`apps/desktop/src/daemon/adapters/fake.ts`, its options `limits` and `limitEnd`).

**G6. Who else spends an account's window while a stage runs** (read). `docs/architecture.md` *Reading usage limits* states that the usage panel counts the live panes and the headless sessions under each account, so the daemon runs several sessions under one account at once. A person's own terminal sessions under the same login spend the same window and reach the daemon not at all, until #1096. So a window's rise while a stage runs counts every session under the account in that time.

**G7. Where the sheet's columns are read** (read). `STAGE_COLUMNS` of `apps/desktop/src/shared/inspection-sheet.ts` heads the stage lines in the window (`apps/desktop/src/renderer/sheet.ts`) and the table of the pull request's body (`apps/desktop/src/daemon/github.ts`). The window lays the cells out in the grid `#back .back-chain` of `apps/desktop/src/renderer/index.html`, one flexible column for the name and six columns sized to their content. A session outside the chain enters the sheet as a count in one sentence, with no line of its own. `windowWords` and `shareWords` of `apps/desktop/src/shared/protocol-accounts.ts` give a window's name and a share as the usage panel and the hold on a chain word them.

**G8. A line of another build** (read). `apps/desktop/src/daemon/ledger.ts` builds an entry from the protocol's fields alone, so a field it does not know is dropped, and a line whose known field does not read is counted among the lines not read. An optional field that a line does not hold is read as null.

**G9. File sizes against `scripts/file-sizes.mjs`** (executed, `wc -l` at `65f461e14`). The guide is 800 lines and the limit 1,000. `apps/desktop/src/daemon/github.ts` 785, `apps/desktop/test/screenshots-app.ts` 694, `apps/desktop/src/daemon/daemon-role-sessions.ts` 678, `apps/desktop/test/screenshots-scene.ts` 554, `apps/desktop/src/shared/inspection-sheet.ts` 467, `apps/desktop/test/inspection-sheet.test.ts` 448, `apps/desktop/src/renderer/sheet.ts` 379, `apps/desktop/test/ledger.test.ts` 342, `apps/desktop/test/daemon-role-sessions-ledger.test.ts` 279, `apps/desktop/src/daemon/ledger.ts` 197, `apps/desktop/src/shared/protocol-ledger.ts` 59. `apps/desktop/src/renderer/index.html` stands at 1,968 and is listed in `EXCEPTIONS`. Each file this work grows stands more than 200 lines under the limit, and the work adds to each a cell, a field or a few cases.

**G10. What starts the screenshot run** (read). `Check inputs` `screenshots` of `agentory/config.json` selects `apps/desktop/src/renderer/` and `apps/desktop/src/shared/`, so the work owes the run. The run appends the finished work item's entries to the daemon's ledger in `apps/desktop/test/screenshots-app.ts`, built by `chainEntry` of `apps/desktop/test/chain-roles.ts`.

No number in this frame is set from runs, so no limit outside the repository bounds one.

## Scope

In:

1. **A headless session keeps the limit values it hands over, and its ledger entry carries the stage's windows.** The session keeps each `limit` event it reports, beside handing it to the account store as before, in `apps/desktop/src/daemon/daemon-role-sessions.ts`, and the entry that file writes when the session ends carries H1. A chain's stage and a role session a person starts outside the chain are both such sessions (S1, S9).
2. **What a stage's windows are, judged from the values its session handed over,** is a new subject in `apps/desktop/src/daemon/stage-windows.ts`, with its cases in `apps/desktop/test/stage-windows.test.ts`: the first and last value of each window, and which windows the entry leaves out (H1; S2, S4, S5, S7).
3. **The ledger's entry gains the field, and the ledger reads it.** `LedgerEntry` of `apps/desktop/src/shared/protocol-ledger.ts` gains H1's field, and `apps/desktop/src/daemon/ledger.ts` reads it from a line (S11).
4. **The inspection sheet shows the limit used beside the cost, in the window and in the pull request's body.** `apps/desktop/src/shared/inspection-sheet.ts` gives each stage line its cell and the sentence under the sums (H2). `apps/desktop/src/renderer/sheet.ts` draws the cell, `apps/desktop/src/renderer/index.html` lays the line out with one column more, and `apps/desktop/src/daemon/github.ts` writes the cell into the body's table (S1, S3, S6, S10).
5. **The screenshot scene's entries carry windows,** in `apps/desktop/test/screenshots-scene.ts` and `apps/desktop/test/screenshots-app.ts`, so the shots of the finished work item's sheet show the column (S12).
6. **The rules** of `## Rule changes`, each written into the policy root by the phase that `plan.md` *Phases* names.

Out, with why:

- A pane's stage: no limit value of a pane's session reaches the daemon until #1096 brings the status line's, and its entry holds no session (G5).
- A stage a crash cut: its session's values were in the crashed daemon's memory, and the next daemon's entry for it holds no usage either (G5, #141).
- A sum of the limit used for a round or a chain: stages of several work items run beside each other under one account, so a sum counts a rise once for each stage that saw it (*What the daemon could do beyond the issue*).
- A share apportioned among the sessions that shared the account: `frame/questions.md` Q1.
- A finer share read through the CLI's `get_usage` control request: `plan.md` *Alternatives considered* row 1e.
- The usage panel, a window's forecast and the hold's threshold: #73, #1257 and #74.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 A stage whose window rose | Given a headless stage whose session handed over values of the seven-day window at 0.50 and then 0.52, with one reset time. When the stage ends, its entry carries that window with `from` 0.5 and `to` 0.52 (H1). The sheet's line shows "Weekly limit 2%" under "Limit used" (H2), in the window and in the body's table, and the sentence under the sums says what the limit used is. | `apps/desktop/test/stage-windows.test.ts`; `apps/desktop/test/daemon-role-sessions-ledger.test.ts` through the fake adapter; `apps/desktop/test/inspection-sheet.test.ts`; phase 2's app-layer case; the orchestrator's run of phase 1 for the real CLI |
| S2 A window whose value never moved | Given a session that handed over one value of a window, or several with one share. Then the entry carries the window with `from` equal to `to`, and the cell reads "Weekly limit under 1%", as it does for any rise that rounds to 0%. | `stage-windows.test.ts`, `inspection-sheet.test.ts`; Q2 |
| S3 Several windows | Given values of two windows. Then the entry carries both in the order each first arrived, and the cell names both, apart by a comma, in that order. | `stage-windows.test.ts`, `inspection-sheet.test.ts` |
| S4 A window that reset during the stage | Given a window whose first and last values name different reset times. Then the entry leaves that window out, and the cell shows nothing of it. | `stage-windows.test.ts` |
| S5 A share that fell | Given a window whose last share is below its first, with one reset time. Then the entry leaves that window out. | `stage-windows.test.ts` |
| S6 No value | Given a stage whose session handed over no value with a used share and a reset time, as under an API key, under an adapter that hands over no limit values, or in a stage that ended before its first model call. Then the entry's `windows` is null and the cell is empty. The broad gate's line, a pane's stage's line, a cut stage's line and a line the records alone name have empty cells, and the sheet holds no sentence on the limit used where no line shows one. | `stage-windows.test.ts`, `daemon-role-sessions-ledger.test.ts`, `inspection-sheet.test.ts`; phase 2's app-layer case |
| S7 A value with a missing part | A value whose used share or reset time is null is not used. A window whose values all miss one is left out. | `stage-windows.test.ts` |
| S8 A stage stopped or failed | A session stopped at its time limit, its budget, a request or the daemon's own stop, or one that failed, enters the windows of the values that arrived before it ended. | `daemon-role-sessions-ledger.test.ts` |
| S9 A session outside the chain | A role session a person started outside the chain enters its windows as any headless session does. The sheet counts such sessions in one sentence and shows no limit used for them. | `daemon-role-sessions-ledger.test.ts`, `inspection-sheet.test.ts` |
| S10 Other sessions under the account | Given a second session under the same account that runs while the stage runs. Then the stage's windows count what both spent, and the sheet's sentence says that every session under the account in that time adds to the limit used. | `inspection-sheet.test.ts` for the sentence; Q1 |
| S11 Lines and builds of another time | A ledger line without `windows` reads as before, with no limit used. A line whose `windows` does not read as H1 gives it is counted among the lines not read, as any field that does not read. A daemon of an earlier build reads a line with `windows` by dropping the field. A window of an earlier build draws the sheet without the column. | `apps/desktop/test/ledger.test.ts`; G8 |
| S12 Screenshots | The finished work item's sheet, in the views `finished` and `picked`, holds "Limit used" after "Cost", one headless stage at a whole percent or more, another at "under 1%", and the fix pass's and the gate's cells empty, in each theme and appearance; the shots show the column, round 1's whole percent and the fix pass's empty cell, and the screenshot run's wait in the view `finished` holds the rest, which stand below the fold. | phase 3's screenshot run |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | `LedgerEntry` in `apps/desktop/src/shared/protocol-ledger.ts` gains `windows?: { window: string \| null; from: number; to: number; resetsAt: number }[] \| null`. It holds one item for each usage window of the stage's account that the stage's session handed over a value of whose used share and reset time are not null, in the order each window's first such value arrived. `window` is the window's name as the adapter's `limit` event gave it, null where it gave none. `from` is the used share, a fraction from 0 to 1, of the window's first such value, and `to` that of its last. `resetsAt` is the reset time, on the daemon's clock in milliseconds, that both of those values give. A window whose first and last such values give different reset times, or whose `to` is below its `from`, has no item. The value is null where no window has an item, so a list is never empty, and an entry that names no `windows`, such as the gate's, a pane's stage's, a cut stage's or a line of an earlier build, is read as null. A line whose `windows` is present and is not null or a list in this form is a line not read. | phase 2's sheet; the daemon of this build and of later ones; #1100 where it reads a stage's rise |
| H2 | `STAGE_COLUMNS` of `apps/desktop/src/shared/inspection-sheet.ts` gains "Limit used" after "Cost". A stage line's cell under it names, for each item of its entry's `windows` in their order, `windowWords(window)`, one space, and the rise `shareWords(to - from)`, or the words `under 1%` where that gives `0%`; the items stand apart by a comma and one space, as `Weekly limit 2%, 5-hour limit under 1%`. The cell is empty where `windows` is null, on a line of a stage that is no agent's turn, and on a line the records alone name. Where any stage line of the sheet shows a limit used, one sentence under the sums says that the limit used is how far the account's usage window rose while the stage ran, and that every session under the account in that time adds to it. | the person, in the window and in the pull request's body; phase 3's shots |

## What the daemon could do beyond the issue

- **Set the hold's threshold from what stages took.** `docs/architecture.md` *Reading usage limits* sets #74's threshold at 90% because no run has measured what share one stage takes. The ledger now keeps that measure for every headless stage (H1), so the daemon could offer, in the Machine dialog, a threshold that leaves room for the largest rise a stage of that kind and model took on that account. It needs a rule for which stages count, so it is a follow-up issue.
- **Read the windows finely and without a model call.** The CLI's `get_usage` control request gave the account's windows with a reading to a tenth of a percent and made no model call (G4). The daemon could ask it at a stage's start and end for a finer share, and a refresh of usage could ask it in place of the short session that spends a little of the account's limit. It touches the rule that Owlery calls no usage endpoint, and the published types call the request experimental, so it is a follow-up issue with a rule change first.
- **Say a work item's expected rise before it starts.** #1100 warns where a work item's expected spend passes a limit. The rises of past stages of the same kinds and models on an account give an expected rise of the account's windows, so #1100 can read H1 for that, inside its own scope.
- **A pane's stages.** Once #1096 brings a pane's status line values to the daemon, a pane's stage can take its windows from the values its session handed over in the same way. That belongs to #1096's scope.

## Rule changes

- add
  file: docs/architecture.md
  section: Reading usage limits
  to: **A stage's ledger entry keeps how far each usage window of its account rose while the stage ran, read from the limit values the stage's own session handed over, and the inspection sheet shows that rise beside the stage's cost.** For each window the entry keeps the used share of the first value the session handed over and of its last, with the reset time both give. Claude Code hands a value over after a session's first model call and again whenever its rate limit values change, as the published types of its stream say (agent SDK 0.3.350, read 2026-12-17), and a turn of four model calls whose values did not move handed over one value (Claude Code 2.1.348, 2026-12-17). So a window whose value never moved during the stage rose by less than the step in which the CLI gives the share, and the sheet says "under 1%" for any rise that rounds to 0%. A window whose two values name different reset times reset during the stage, and a window whose share fell did not fill as a window does, so neither shows a share. The rise is the account's and not the session's: every session under the account adds to it while the stage runs, other stages of the daemon and the person's own sessions among them, and the sheet says so. No share shows where the session handed over no value with a used share and a reset time: under an API key, under an adapter that hands over no limit values, for a stage a pane's session ran, for the broad gate, and for a stage cut by a daemon that crashed.
    check: apps/desktop/test/stage-windows.test.ts apps/desktop/test/daemon-role-sessions-ledger.test.ts apps/desktop/test/ledger.test.ts apps/desktop/test/inspection-sheet.test.ts apps/desktop/test/inspection-sheet-view.test.ts
- add
  file: docs/architecture.ko.md
  section: 사용량 읽기
  to: **단계의 장부 항목은 단계가 도는 동안 계정의 사용 창마다 얼마나 올랐는지를 그 단계 자신의 세션이 넘겨준 한도 값에서 읽어 간직하고, 검수 시트는 그 오름을 단계의 비용 옆에 보입니다.** 항목은 창마다 세션이 넘겨준 첫 값과 마지막 값의 쓴 비율을, 두 값이 함께 가리키는 다시 채워지는 시각과 함께 간직합니다. Claude Code는 세션의 첫 모델 호출 뒤에 값을 넘겨주고, 그 뒤로는 한도 값이 바뀔 때마다 다시 넘겨줍니다. 스트림의 공개된 타입이 그렇게 말하고(agent SDK 0.3.350, 2026-12-17에 읽음), 값이 움직이지 않은 모델 호출 네 번의 턴은 값을 하나 넘겨주었습니다(Claude Code 2.1.348, 2026-12-17). 그래서 단계 동안 값이 한 번도 움직이지 않은 창은 CLI가 비율을 주는 단위보다 덜 올랐고, 시트는 반올림해 0%가 되는 오름을 "under 1%"로 적습니다. 두 값이 가리키는 다시 채워지는 시각이 다른 창은 단계 동안 다시 채워진 것이고, 비율이 내려간 창은 창이 채워지듯 채워지지 않은 것이므로, 어느 쪽도 비율을 보이지 않습니다. 이 오름은 세션의 것이 아니라 계정의 것입니다. 단계가 도는 동안 그 계정으로 도는 세션은 데몬의 다른 단계든 사람 자신의 세션이든 모두 거기에 더하고, 시트는 그렇게 말합니다. 세션이 쓴 비율과 다시 채워지는 시각을 가진 값을 하나도 넘겨주지 않았으면 비율은 보이지 않습니다. API 키로 돌 때, 한도 값을 넘겨주지 않는 어댑터일 때, 칸의 세션이 돈 단계, 전체 검사, 그리고 데몬이 죽으면서 끊긴 단계가 그렇습니다.
    check: apps/desktop/test/stage-windows.test.ts apps/desktop/test/daemon-role-sessions-ledger.test.ts apps/desktop/test/ledger.test.ts apps/desktop/test/inspection-sheet.test.ts apps/desktop/test/inspection-sheet-view.test.ts
- change
  file: docs/architecture.md
  section: Reading usage limits
  from: Read from two recorded runs whose values were replaced, so the range of the used share and the unit of the reset time have not been checked |
  to: Read from two recorded runs whose values were replaced, and from a run of 2026-12-17 that showed the used share as a fraction of 1 and the reset time in seconds (below) |
- change
  file: docs/architecture.ko.md
  section: 사용량 읽기
  from: 값을 바꿔 보관한 실행 기록 둘에서 읽었으므로, 쓴 비율의 범위와 초기화 시각의 단위는 확인하지 않았습니다 |
  to: 값을 바꿔 보관한 실행 기록 둘과, 쓴 비율이 1을 기준으로 한 값이고 초기화 시각이 초 단위임을 보인 2026-12-17의 실행 하나에서 읽었습니다(아래) |
- change
  file: docs/architecture.md
  section: Reading usage limits
  from: So which windows a turn lists, whether the used share is a fraction of 1, the unit of the reset time and what a refresh costs have not been read from a real run, and Owlery shows a value only where it reads as the published type gives it.
  to: A run of Claude Code 2.1.348 on 2026-12-17 handed over a used share of 0.5 and a reset time of 1797775200, where the CLI's own reading of the same account through its `get_usage` control request gave 50 percent and the same moment. So the used share is a fraction of 1, and the reset time is in seconds since the epoch. That run listed the seven-day window alone. Which windows a turn lists under other plans, the step in which the used share comes and what a refresh costs have not been read from a real run, and Owlery shows a value only where it reads as the published type gives it.
- change
  file: docs/architecture.ko.md
  section: 사용량 읽기
  from: 그래서 한 턴이 어느 구간을 나열하는지, 쓴 비율이 1을 기준으로 한 값인지, 초기화 시각의 단위가 무엇인지, 새로 받기에 얼마가 드는지는 실제 실행에서 읽지 않았고, Owlery는 공개된 타입대로 읽히는 값만 보여 줍니다.
  to: 2026-12-17의 Claude Code 2.1.348 실행은 쓴 비율 0.5와 초기화 시각 1797775200을 넘겨주었고, 같은 계정의 사용량을 CLI 자신이 `get_usage` 제어 요청으로 읽은 값은 50퍼센트와 같은 시각이었습니다. 그래서 쓴 비율은 1을 기준으로 한 값이고, 초기화 시각은 epoch부터 센 초입니다. 그 실행은 7일 구간만 나열했습니다. 다른 요금제에서 한 턴이 어느 구간을 나열하는지, 쓴 비율이 어떤 단위로 오는지, 새로 받기에 얼마가 드는지는 실제 실행에서 읽지 않았고, Owlery는 공개된 타입대로 읽히는 값만 보여 줍니다.
- change
  file: docs/architecture.md
  section: State lives in three places
  from: the session's own id as its agent named it, and the agent's definition and the documents the workflow gave the stage, after the two every role carries.
  to: the session's own id as its agent named it, the agent's definition and the documents the workflow gave the stage, after the two every role carries, and how far each usage window of its account rose while the stage ran ([Reading usage limits](#reading-usage-limits)).
- change
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  from: 에이전트가 알린 세션 자신의 id, 그리고 에이전트 정의와, 모든 역할이 싣는 두 문서 다음에 워크플로가 그 단계에 준 문서가 담깁니다.
  to: 에이전트가 알린 세션 자신의 id, 에이전트 정의와 모든 역할이 싣는 두 문서 다음에 워크플로가 그 단계에 준 문서, 그리고 단계가 도는 동안 계정의 사용 창마다 오른 만큼([사용량 읽기](#사용량-읽기))이 담깁니다.
- change
  file: docs/architecture.md
  section: Measure before building
  from: so what is left of it is the range of the used share, the unit of the reset time, the windows a turn lists and what a refresh costs, read from real values.
  to: and a run of 2026-12-17 read the used share as a fraction of 1 and the reset time in seconds ([Reading usage limits](#reading-usage-limits)), so what is left of it is the windows a turn lists under other plans, the step in which the used share comes and what a refresh costs, read from real values.
- change
  file: docs/architecture.ko.md
  section: 만들기 전에 잴 것
  from: 남은 것은 실제 값으로 읽는 쓴 비율의 범위, 초기화 시각의 단위, 한 턴이 나열하는 구간, 새로 받기에 드는 비용입니다.
  to: 2026-12-17의 실행이 쓴 비율은 1을 기준으로 한 값이고 초기화 시각은 초 단위임을 읽었으므로([사용량 읽기](#사용량-읽기)), 남은 것은 실제 값으로 읽는 다른 요금제에서 한 턴이 나열하는 구간, 쓴 비율이 오는 단위, 새로 받기에 드는 비용입니다.
- change
  file: docs/design.md
  section: Components and their states
  from: the sums, the line of the sessions outside the chain, the sentence on a converted cost and the refused calls.
  to: the sums, the line of the sessions outside the chain, the sentence on a converted cost, the sentence on the limit used and the refused calls.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 그리고 합계, 체인 밖 세션의 줄, 환산 비용에 대한 문장, 거절된 호출입니다.
  to: 그리고 합계, 체인 밖 세션의 줄, 환산 비용에 대한 문장, 쓴 한도에 대한 문장, 거절된 호출입니다.
- change
  file: docs/design.md
  section: Components and their states
  from: A cost is in `--ink` and `--font-fact`, and its word "converted" in `--ink-muted`.
  to: A cost is in `--ink` and `--font-fact`, and its word "converted" in `--ink-muted`. A stage's line holds a column "Limit used" after its cost, in `--ink` and `--font-fact`: for each usage window its entry keeps, the window's name as the usage panel words it and how far the window rose while the stage ran, as "Weekly limit 2%", with "under 1%" for a rise that rounds to 0%, the windows apart by a comma, and no words where the entry keeps none. Where a line shows a limit used, the sentence on the limit used says that it is how far the account's window rose while the stage ran, and that every session under the account in that time adds to it.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 비용은 `--ink`와 `--font-fact`이고, 그 낱말 "converted"는 `--ink-muted`입니다.
  to: 비용은 `--ink`와 `--font-fact`이고, 그 낱말 "converted"는 `--ink-muted`입니다. 단계의 줄에는 비용 뒤에 "Limit used" 열이 `--ink`와 `--font-fact`로 섭니다. 항목이 간직한 사용 창마다 사용량 패널이 부르는 창의 이름과 단계가 도는 동안 그 창이 오른 만큼을 "Weekly limit 2%"처럼 적고, 반올림해 0%가 되는 오름은 "under 1%"로 적으며, 창 사이는 쉼표로 가르고, 항목이 간직한 창이 없으면 비워 둡니다. 쓴 한도를 보이는 줄이 있으면, 쓴 한도에 대한 문장이 그것은 단계가 도는 동안 계정의 창이 오른 만큼이고 그동안 그 계정으로 돈 모든 세션이 거기에 더한다고 말합니다.
- change
  file: docs/design.md
  section: Components and their states
  from: A stage stands as its name, its model, how it ended, its time, its tokens in and out, its cache read and written and its cost, each in a column that stands at one place down the whole sheet, under the columns' words in the caption's ink.
  to: A stage stands as its name, its model, how it ended, its time, its tokens in and out, its cache read and written, its cost and the limit it used, each in a column that stands at one place down the whole sheet, under the columns' words in the caption's ink. Where the sheet is too narrow for every cell on one line, a column's words, the cost's word "converted", the limit used and the stage's name wrap at their spaces, and a model, a time and a count never wrap.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 단계는 이름, 모델, 어떻게 끝났는지, 걸린 시간, 들어가고 나온 토큰, 캐시에서 읽고 쓴 토큰, 비용으로 서고, 각 칸은 시트 전체에서 한 자리에 서는 열에 놓이며, 열의 이름은 캡션의 잉크로 그 위에 옵니다.
  to: 단계는 이름, 모델, 어떻게 끝났는지, 걸린 시간, 들어가고 나온 토큰, 캐시에서 읽고 쓴 토큰, 비용, 쓴 한도로 서고, 각 칸은 시트 전체에서 한 자리에 서는 열에 놓이며, 열의 이름은 캡션의 잉크로 그 위에 옵니다. 시트가 모든 칸을 한 줄에 두기에 좁으면 열의 이름, 비용의 낱말 "converted", 쓴 한도, 단계의 이름이 띄어쓰기에서 줄을 바꾸고, 모델, 시간, 수는 줄을 바꾸지 않습니다.
- change
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  from: Each agent's entry but the fix pass's also names the session it ran in, the account the scene keeps beside System default, the model its stage in the bundle's workflow gives and the agent's definition and documents that workflow gave the stage, as a headless session's entry names them.
  to: Each agent's entry but the fix pass's also names the session it ran in, the account the scene keeps beside System default, the model its stage in the bundle's workflow gives, the agent's definition and documents that workflow gave the stage, and how far that account's weekly window rose while the stage ran, as a headless session's entry names them. One stage's window rose by a whole percent or more, and another's by less than one.
- change
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  from: 수정 회차를 뺀 에이전트가 돈 단계의 항목은 헤드리스 세션의 항목처럼, 그 단계가 돈 세션, 장면이 System default 곁에 두는 계정, 묶음의 워크플로가 그 단계에 주는 모델, 그 워크플로가 그 단계에 준 에이전트의 정의와 문서도 적습니다.
  to: 수정 회차를 뺀 에이전트가 돈 단계의 항목은 헤드리스 세션의 항목처럼, 그 단계가 돈 세션, 장면이 System default 곁에 두는 계정, 묶음의 워크플로가 그 단계에 주는 모델, 그 워크플로가 그 단계에 준 에이전트의 정의와 문서, 그리고 단계가 도는 동안 그 계정의 주간 창이 오른 만큼도 적습니다. 한 단계의 창은 1퍼센트 이상 오르고, 다른 한 단계의 창은 1퍼센트보다 덜 오릅니다.
- change
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  from: the model of each agent's stage in the column after its name with the gate's cell empty,
  to: the model of each agent's stage in the column after its name with the gate's cell empty, the limit used of each headless stage in the column after its cost with "under 1%" on one line and the fix pass's and the gate's cells empty,
- change
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  from: 단계 이름 뒤 열에 에이전트가 돈 단계마다의 모델(전체 검사의 칸은 빈 채로)을 보이고,
  to: 단계 이름 뒤 열에 에이전트가 돈 단계마다의 모델(전체 검사의 칸은 빈 채로)을, 비용 뒤 열에 헤드리스 단계마다의 쓴 한도(한 줄은 "under 1%", 수정 회차와 전체 검사의 칸은 빈 채로)를 보이고,

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The statements that the range of the used share and the unit of the reset time have not been read from a real run | `docs/architecture.md` *Reading usage limits*, its table and its paragraph on a refresh; `docs/architecture.md` *Measure before building*, its item "Usage limit values"; the same places of `docs/architecture.ko.md` | G4 read both, so the `change` operations of `## Rule changes` rewrite each place in place. Nothing else of the tree goes. |

Framed 2026-12-17 by framer, before the build.
