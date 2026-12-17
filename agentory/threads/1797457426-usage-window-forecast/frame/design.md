# Design: the usage panel says when an account's window would reach its limit (#1257)

## Grounding

The tree as read at `77ade5581`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Reading usage limits* | The values are as of the last call, and only a person's press starts a refresh. So the forecast reads only the values sessions and refreshes already hand over, and nothing starts a session to get a newer one (*Scope*, out). The rule of the forecast stands in this section (`## Rule changes`), which the issue's third *Done when* item asks for. |
| `docs/architecture.md` *State lives in three places* | `accounts.json` in the daemon's run folder is the daemon's own state and holds each account's last limit values. The values of a window since its reset are kept in the same file (H1), and the section's sentence on the file changes in both editions (`## Rule changes`). |
| `docs/architecture.md` *Overall layout* | A new subject stands in a module of its own (*Scope* items 1 and 2), and a file under `apps/desktop/src` or `apps/desktop/test` stays under the limit of `scripts/file-sizes.mjs` (G9). |
| `docs/design.md` *Components and their states*, the row "The usage panel" | The row states what a window's row of the panel holds. The forecast is a part of that row, so the row changes in both editions (`## Rule changes`). |
| `docs/design.md` *A pull request that changes the window carries its screenshots* | The panel's shot is in the run's list, and its paragraph on the scene's account says what that account holds. The scene gains the values the forecast reads, so the paragraph changes in both editions (*Scope* item 6). |
| `docs/testing.md` *The runs of a work item* | A phase runs the files `node apps/desktop/scripts/tests-reading.mjs <paths>` lists for its paths through `node scripts/test-in-electron.mjs`, the built-app files in one batch where it changed what the built app is built from, a changed case of the layers `process`, `daemon`, `pty` and `app` once slowed, and `pnpm run typecheck` once (`plan.md` *Phases*). |

**G1. What produces the symptom** (read, `apps/desktop/src/daemon/accounts.ts`). The account store keeps, for each account and for System default, one value for each window, and a value that arrives replaces the last one of its window. No other place of the daemon keeps a value. So nothing the daemon holds says how fast a share rose. The issue asks to change exactly that, so the frame changes the store as the issue asks.

**G2. Every value reaches the store through one call** (executed: `git grep -n "\.setLimit(" -- apps/desktop/src/daemon` at `77ade5581`). It lists two callers of the account store's keeping of a value: a headless session's `limit` event in `apps/desktop/src/daemon/daemon-role-sessions.ts`, and a refresh's `limit` event in `apps/desktop/src/daemon/daemon-accounts.ts`. The other lines it prints are the output buffer's and the heavy commands' own limits, which are not usage values. A pane hands over no value: the status line's field is #1096's.

**G3. How `accounts.json` meets a build of another time** (read, `apps/desktop/src/daemon/accounts.ts`). The store's guard of an entry checks only the fields it needs, so a field it does not know does not refuse the file. The store maps each entry to the fields it knows and writes the file whole at each change. So a build before this work reads a file this work wrote, and drops `history` and `systemHistory` at its next write. This build reads a file of an earlier build as one with no history.

**G4. The form of a value** (read, `apps/desktop/src/shared/protocol-accounts.ts` and `apps/desktop/src/daemon/adapters/claude.ts`). A value holds a status, a share from 0 to 1 or null, a reset time on the daemon's clock or null, the window's name or null, and its arrival on the daemon's clock. The Claude adapter gives a share only where the agent's number lies between 0 and 1, and reads a reset time below 1e11 as seconds.

**G5. What no run has read** (unverified; `docs/architecture.md` *Reading usage limits* states that the recordings' values were replaced). How finely the agent gives the share, how often a session hands a value over, and whether one window's reset time stays the same from value to value within a period are set by Claude Code and Anthropic's service, outside the repository. The forecast's rule is written so that it holds whatever they are (`plan.md` *Alternatives considered* rows 5 and 9). How finely the share comes decides whether two values close in time give a forecast worth showing, which `frame/questions.md` Q1 holds. Phase 1's run on the real path answers it.

**G6. The values on this machine** (executed). The probe `<scratch>/test_tmp_values.mjs`, `<scratch>` being the framer's scratch folder of this work item, read the Owlery app's `accounts.json` on the machine the frame was drawn on and printed `accounts 1 values 0`. No value has been kept there, so no number of this frame is set from runs.

**G7. The hold reads values that hold no share** (read, `apps/desktop/src/daemon/usage-hold.ts`). A value holds a chain where its status is `reached` even with no share, and a stage's end at the limit is read from a value whose status is `reached`, whatever its share. So each account's `limits` stays the last value of each window, as it stands (`plan.md` *Alternatives considered* row 11), and the history sits beside it.

**G8. What a window's row says now** (read, `apps/desktop/src/renderer/view/usage.ts` and `apps/desktop/src/renderer/usage.ts`). Each window's row has a name, a share and a status for its track, and one line of words: the time until it resets or that it has reset, its status where it holds no share, and its own age where its value is older than the account's newest. The page draws that line as it is given. The renderer imports no module of `apps/desktop/src/daemon/`. The daemon's form of a clock time, `at 14:30` or `at 14:30 on 2026-12-18`, stands in `apps/desktop/src/daemon/usage-hold.ts`, and the renderer's form of an age stands in `apps/desktop/src/renderer/view/words.ts`.

**G9. File sizes against `scripts/file-sizes.mjs`** (executed, `wc -l` at `77ade5581`). The guide is 800 lines and the limit 1,000. `apps/desktop/src/daemon/accounts.ts` 428, `apps/desktop/src/daemon/daemon-accounts.ts` 479, `apps/desktop/src/shared/protocol-accounts.ts` 99, `apps/desktop/src/renderer/view/usage.ts` 210, `apps/desktop/src/renderer/usage.ts` 251, `apps/desktop/test/accounts.test.ts` 392, `apps/desktop/test/daemon-accounts.test.ts` 354, `apps/desktop/test/view-usage.test.ts` 140, `apps/desktop/test/usage-panel.test.ts` 329, `apps/desktop/test/screenshots-app.ts` 694, `apps/desktop/test/screenshots-usage.ts` 34. No file this work grows stands near the limit.

**G10. What starts the screenshot run, and what the scene holds** (read). `agentory/config.json` `Check inputs` `screenshots` selects `apps/desktop/src/shared/` and `apps/desktop/src/renderer/`, so phases 1 and 2 touch its input, and phase 3 takes the run. `apps/desktop/test/screenshots-app.ts` writes `accounts.json` with the handed account's two values, its 5-hour window at 42% and its weekly window at 18%, and a held chain whose sentence is made from the 5-hour value. `apps/desktop/test/screenshots-usage.ts` opens the panel with the parked work item's view in front and waits for that account's block with its two windows.

**G11. Places that state what the store keeps** (executed: `git grep -n -i "last limit value\|last value of each\|keeps only the last\|last usage-limit values\|last values it keeps\|the last value" -- docs apps/desktop/src ':!*.ko.md'` at `77ade5581`). It prints the comments on `limits` in `apps/desktop/src/daemon/accounts.ts` and `apps/desktop/src/shared/protocol-accounts.ts`, and the comment on the hold's account in `apps/desktop/src/daemon/usage-hold.ts`, which hold as they stand, since `limits` keeps its meaning. It prints `docs/architecture.md` *Reading usage limits*' bullet "The values are as of the last call" and the hold's rule, which hold as they stand, and *State lives in three places*, which `## Rule changes` changes. Its lines of `docs/testing.md` speak of the suite's waits and not of usage. The comment over the store's file form in `apps/desktop/src/daemon/accounts.ts`, which the search does not match, says what `accounts.json` holds, and phase 1 changes it with the form (*Scope* item 1).

**G12. What #1100's earlier frame said of a usage limit** (read on 2026-12-17 from `agentory/threads/1797364916-expected-spend-past-a-limit/frame/design.md` on the branch `origin/feat/1100-expected-spend-past-a-limit`). Its G5 left an account's usage limit out of the limits a spend can pass, because the ledger holds no share of a window and no run measured what share a stage takes. Its *What the daemon could do beyond the issue* named expecting a share of the usage limit as a later work item's. The milestone's description, read the same day, orders #1100 to be framed again after this frame is committed, since a limit it reads may be a window's forecast.

**G13. The test that holds `accounts.json`'s whole form** (read, `apps/desktop/test/accounts.test.ts`). A case compares the file a store wrote with an exact object that holds no `history` and no `systemHistory`. Phase 1 adds the two fields to that object. The case keeps what it holds, the file's whole form, so it is no removal.

## Scope

In:

1. **The values of a window since its reset are kept**, in a module of its own, `apps/desktop/src/daemon/usage-history.ts`, with its cases in `apps/desktop/test/usage-history.test.ts`. The account store, `apps/desktop/src/daemon/accounts.ts`, keeps each value it keeps today, passes it to that module, and writes what the module keeps into `accounts.json` as H1 states (S1 to S5, S9, S10). The comment over the store's file form says what the file now holds (G11).
2. **The forecast of a window is read from those values**, in a module of its own, `apps/desktop/src/daemon/usage-forecast.ts`, with its cases in `apps/desktop/test/usage-forecast.test.ts` (S6, S7).
3. **The daemon sends each account's forecasts**, in `apps/desktop/src/shared/protocol-accounts.ts`, as H2 states. The forecasts are read where the store lists the accounts for a client, so each `accounts` message carries them (S8).
4. **The usage panel says the forecast** in a window's row, in `apps/desktop/src/renderer/view/usage.ts`, drawn by `apps/desktop/src/renderer/usage.ts` (S11 to S14).
5. **The documents state the forecast and what the store keeps**: the operations of `## Rule changes` on `docs/architecture.md` and on `docs/design.md`'s row "The usage panel", each in both editions.
6. **The screenshot run's scene holds a forecast.** `apps/desktop/test/screenshots-app.ts` writes, for the handed account's 5-hour window, values since its reset whose forecast falls before its reset, and the view of `apps/desktop/test/screenshots-usage.ts` waits for the forecast's words in that window's row. The work item's `screenshots/` holds the panel's shots. The scene's paragraph of `docs/design.md` *A pull request that changes the window carries its screenshots* changes in both editions (S15).

Out:

- **The hold on a chain** (#74) reads the share now and not the forecast. A hold that read the forecast would change when a chain starts and rests, which is a decision of its own, and #74's rule in `docs/architecture.md` *Reading usage limits* stays as it stands. *What the daemon could do beyond the issue* names it.
- **The usage meter** keeps its share and its tooltip. The issue asks for the panel, and the meter's one line of words names the account, the window and the age. *What the daemon could do beyond the issue* names a forecast in its tooltip.
- **A refresh to get a newer value**: only a person's press starts one (`docs/architecture.md` *Reading usage limits*).
- **A pane's values**: a pane hands over none until #1096 (G2).
- **A stage's share of a window** is #1101's, and **a work item's expected spend** is #1100's. H2 is what #1100 can read (*Data & interfaces*).

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 A value joins its window's history | Given an account, System default among them, when a session or a refresh hands over a value that holds a share and a reset time, then the store keeps it as the last value of its window, as it does now, and adds it at the end of that window's history. | `usage-history.test.ts`; `accounts.test.ts` |
| S2 A value of a new period | Given a window's history, when a value arrives at or after the reset time of the newest value kept of that window, then the history of that window holds that value alone. A value whose share is lower than the newest kept, and that arrives before that reset time, joins the history as S1 says and begins nothing. | `usage-history.test.ts` |
| S3 A value the history leaves out | A value with no share or with no reset time is kept as the last value of its window, as now, and leaves that window's history as it stands. | `usage-history.test.ts` |
| S4 The bound | A window's history holds at most a fixed count of values. Past it, the oldest value after the period's first goes, so the first and the newest stay. The windows are those the agent names. So the file stays bounded for each account however long the daemon runs. | `usage-history.test.ts` |
| S5 Kept across a restart, and with its account | A daemon that starts reads each history from `accounts.json` (H1). A removed account's history goes with its entry. An entry of a history that is no value of G4's form, or that holds no share or no reset time, is read as absent. | `accounts.test.ts` |
| S6 The forecast | A window has a forecast where its history holds two values or more and the newest arrived later than the first. The rate is the newest share less the first share, over the hours between their arrivals. The time it reaches its limit is the newest value's arrival plus the hours that the rest of the share, 1 less the newest share, takes at that rate. There is no such time where the rate is 0 or below. | `usage-forecast.test.ts` |
| S7 No forecast | A window whose history holds one value or none, or whose newest value arrived at or before the first, as after a change of the machine's clock, has no forecast. | `usage-forecast.test.ts` |
| S8 The daemon sends the forecasts | Each `accounts` message carries, for each account, a forecast for each window that has one (H2). Values from two sessions of one account, or from a session and a refresh, join one history in the order they arrived. | `daemon-accounts.test.ts`, through the fake adapter |
| S9 Values from an older build | A daemon of this build that reads an `accounts.json` an earlier build wrote reads each history as empty, and sends no forecast until two values of a window have arrived. | `accounts.test.ts` |
| S10 A file read by an older build | A daemon of an earlier build reads an `accounts.json` this build wrote, keeps its accounts and values, and drops the histories at its next write (G3). | read: G3 |
| S11 The panel says the forecast | Given an account's block with windows, when a window's forecast has a time it reaches its limit, that time is before the window's reset time, the window has not reset by the window's clock, its newest share is below 1 and its status is not `reached`, then the window's row says the time at which the window would reach its limit, in the form the hold's sentence writes a clock time, and the time from which the rate was read, the first value's arrival. Where that time has passed by the window's clock, the row says the window would have reached its limit then. | `view-usage.test.ts`; an `app`-layer case on the built app |
| S12 The panel says nothing of a forecast | A window with no forecast, a forecast with no time, a forecast whose time is at or after the reset, a window that has reset, and a window at its limit say what they say now and nothing of a forecast. A block that shows no windows, as for an account under an API key or an agent that hands over no value, says nothing of one either. | `view-usage.test.ts`; the same `app`-layer case |
| S13 The forecast is as old as its values | The forecast changes only when a value of its window arrives. The rate the row names reads from the first value's arrival to the newest value's, so a run started after the newest value, or a window idle since it, is not in it. The row's own age, as of its value, stands as now. | `view-usage.test.ts` |
| S14 Builds of another time on either side | A window of this build that reads an `accounts` message of an earlier daemon, which carries no `forecasts`, draws no forecast. A window of an earlier build ignores the field. | `view-usage.test.ts` |
| S15 The screenshots | The panel's shot shows the handed account's 5-hour window with its forecast in each theme and appearance the run takes. | `pnpm run screenshots`; the files under the work item's `screenshots/` |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | `accounts.json` in the daemon's run folder: each entry of `accounts` gains `history`, and the file gains `systemHistory` beside `systemLimits`, for System default. Each is an array of values in the form of `AccountLimit` (`status`, `used`, `resetsAt`, `window`, `at`), each with a number in `used` and in `resetsAt`. For each window, it holds the values of the window's current period in the order they arrived, the first of the period first, as S1 to S4 state. Values of several windows stand in one array, each naming its window. An absent field, or a field that is no array, reads as an empty history. | the daemon of this build and of later builds; a daemon of an earlier build, which drops both fields (S10); the screenshot scene and each case that writes `accounts.json` before a start; #1101, where it reads a window's share at a past time |
| H2 | In `apps/desktop/src/shared/protocol-accounts.ts`, `Account` gains `forecasts?: WindowForecast[]`, with `interface WindowForecast { window: string \| null; from: number; at: number; used: number; perHour: number; reachesAt: number \| null; resetsAt: number }`. It holds one item for each window that has a forecast (S6), in the order the account's `limits` lists the windows. `window` is the window's name as a value names it. `from` is the first value's arrival and `at` the newest value's, on the daemon's clock in milliseconds. `used` is the newest value's share, from 0 to 1. `perHour` is the rate of S6, a share of 1 for each hour, which may be 0 or below. `reachesAt` is S6's time on the daemon's clock, and null where `perHour` is 0 or below; it is at or before `at` where `used` is 1. `resetsAt` is the newest value's reset time. An item stands whatever `reachesAt` is, so a reader can tell a window that would not reach its limit before its reset from a window with too few values to say. A daemon of an earlier build sends no such field, and a client reads its absence as an empty list. | phase 2's window; a window of another build (S14); #1100, and any later subject of the daemon, through the accounts the daemon's store lists |

**What #1100 can read.** H2 gives, for each account and window, the rate at which its share rose, the time it would reach its limit at that rate, and the reset that bounds it. A subject of the daemon that knows the account a work item's next stage runs under can read from H2 whether that window would reach its limit before its reset at the rate so far, and how long is left until `reachesAt`. With a share a stage takes, which #1101 is to state, it could say where a work item's expected stages pass the room left before the reset. H2 says nothing of a work item's own spend: the rate reads every session under the account together. A reader takes an item only while its `resetsAt` is later than its clock, since a window that has reset begins a new period at its next value.

## What the daemon could do beyond the issue

- **Name the forecast in the meter's tooltip.** The meter's tooltip names the fullest window's share and age, and could add that window's forecast in the panel's words. It reads H2 and changes one sentence of `apps/desktop/src/renderer/view/usage.ts`, so it is cheap and inside the issue's scope, for the orchestrator to weigh.
- **Hold a run on the forecast.** The hold of #74 reads the share now. Before a stage, the daemon could also hold where the stage's account would reach its limit, at its rate, before the stage would end. That needs how long a stage of each kind runs, which the ledger holds, and it changes when chains start. A follow-up issue.
- **Name the account with the most time left in the hold's dialog.** #1356 asks the dialog to name accounts with room. H2 lets room mean the time until the forecast as well as the share now, which tells a fast-filling account at 40% from an idle one at 60%. A comment on #1356.
- **Order held runs at a reset by the forecast.** #1357 orders the chains that start together at a reset. The forecast says how long the room lasts after the reset at the account's usual rate. A comment on #1357.
- **Tell what each work item added to the rate.** The daemon knows which sessions ran under an account between two values. Kept with the history, that gives each work item's part of a window's rise, which #1101 and #1256 each read part of. A comment on #1256.

## Rule changes

- add
  file: docs/architecture.md
  section: Reading usage limits
  to: **The usage panel says when a window of an account would reach its limit, at the rate its share rose between the first value of the window's period and the newest, and says nothing where that time falls at or after the window's reset.** A person who starts a long run on an account at 60% reads from it whether the run would stop halfway. The daemon keeps in `accounts.json`, for each account and window, the values that arrived since the window's last reset and hold a share and a reset time, up to a fixed count, the first of the period always among them. A value that arrives at or after the reset time of the newest value kept of its window begins the period again. A share that falls within a period begins nothing, since only the reset time says that the window reset. The rate is the rise of the share between the first value and the newest, over the time between their arrivals. The time the window would reach its limit is the newest value's arrival plus the time the rest of the share takes at that rate. There is none where the two arrived at one time or the share did not rise. The forecast is as old as the newest value. Nothing between that value's arrival and now is read, so a run started since then is not in the rate, and a window idle since then reaches its limit later than the forecast says. So the panel names, beside the time, the time from which the rate was read. The forecast reads only the values that sessions and refreshes hand over, and starts no refresh, by the rule below. The daemon sends each account's forecasts with its values, and the hold on a chain does not read them.
    check: apps/desktop/test/usage-history.test.ts apps/desktop/test/usage-forecast.test.ts apps/desktop/test/daemon-accounts.test.ts apps/desktop/test/view-usage.test.ts
- add
  file: docs/architecture.ko.md
  section: 사용량 읽기
  to: **사용량 패널은 계정의 창이 언제 한도에 닿을지를, 그 창의 이번 주기 첫 값과 가장 새 값 사이에 몫이 오른 속도로 적고, 그 시각이 창이 다시 차는 시각과 같거나 그 뒤면 아무것도 적지 않습니다.** 60%인 계정으로 긴 실행을 시작하는 사람은 이것을 보고 실행이 중간에 멈출지 압니다. 데몬은 `accounts.json`에 계정과 창마다, 창이 마지막으로 다시 찬 뒤로 받은 값 가운데 몫과 다시 차는 시각을 가진 값을 정해진 개수까지 간직하고, 주기의 첫 값은 늘 그 안에 둡니다. 그 창에서 간직한 가장 새 값의 다시 차는 시각과 같거나 그 뒤에 받은 값은 주기를 새로 엽니다. 주기 안에서 몫이 내려가도 아무것도 새로 열지 않습니다. 창이 다시 찼다고 말하는 것은 다시 차는 시각뿐이기 때문입니다. 속도는 첫 값과 가장 새 값 사이에 오른 몫을 두 값을 받은 시각의 차로 나눈 것입니다. 창이 한도에 닿을 시각은 가장 새 값을 받은 시각에, 남은 몫이 그 속도로 차는 데 걸리는 시간을 더한 것입니다. 두 값을 같은 시각에 받았거나 몫이 오르지 않았으면 그 시각은 없습니다. 예측은 가장 새 값만큼 오래되었습니다. 그 값을 받은 뒤로 지금까지는 아무것도 읽지 않으므로, 그 뒤에 시작한 실행은 속도에 들지 않고, 그 뒤로 쉬고 있는 창은 예측보다 늦게 한도에 닿습니다. 그래서 패널은 그 시각 옆에 속도를 어느 시각부터 읽었는지도 적습니다. 예측은 세션과 새로 받기가 넘겨준 값만 읽고, 아래 규칙대로 새로 받기를 시작하지 않습니다. 데몬은 계정마다 예측을 값과 함께 보내고, 체인의 보류는 예측을 읽지 않습니다.
    check: apps/desktop/test/usage-history.test.ts apps/desktop/test/usage-forecast.test.ts apps/desktop/test/daemon-accounts.test.ts apps/desktop/test/view-usage.test.ts
- change
  file: docs/architecture.md
  section: State lives in three places
  from: and the last usage-limit values each account's sessions handed over, System default's among them.
  to: the last usage-limit values each account's sessions handed over, and for each window the values that arrived since its last reset, System default's among them.
- change
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  from: 그리고 System default를 포함해 계정마다 그 세션이 마지막으로 넘겨준 사용 한도 값을 갖습니다.
  to: 그리고 System default를 포함해 계정마다 그 세션이 마지막으로 넘겨준 사용 한도 값과, 창마다 마지막으로 다시 찬 뒤로 받은 값들을 갖습니다.
- change
  file: docs/design.md
  section: Components and their states
  from: Under the name stands a row for each window: its name, the time until it resets, a track drawn as the meter draws it, and the share.
  to: Under the name stands a row for each window: its name, which stays whole at its own width while the words beside it wrap, the time until it resets, the time at which it would reach its limit at the rate of its values with the time that rate was read from, where the first falls before the reset, a track drawn as the meter draws it, and the share.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 이름 아래에는 창마다 한 줄이 있습니다. 창의 이름, 다시 차기까지 남은 시간, 계기가 그리듯 그린 막대, 몫입니다.
  to: 이름 아래에는 창마다 한 줄이 있습니다. 창의 이름(옆의 말이 줄을 바꿀 뿐 이름은 제 너비로 온전히 섭니다), 다시 차기까지 남은 시간, 다시 차기 전이라면 그 값들의 속도로 한도에 닿을 시각과 그 속도를 읽기 시작한 시각, 계기가 그리듯 그린 막대, 몫입니다.
- change
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  from: The account is handed over by an empty folder of the run's own, is stored as signed in, and holds two limit values.
  to: The account is handed over by an empty folder of the run's own, is stored as signed in, and holds two limit values, with the values its 5-hour window kept since its reset, so that window's row in the usage panel says when it would reach its limit.
- change
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  from: 그 계정은 실행이 만든 빈 폴더로 넘긴 것이고, 로그인되어 있다고 적혀 있으며, 사용 한도 값 둘을 갖습니다.
  to: 그 계정은 실행이 만든 빈 폴더로 넘긴 것이고, 로그인되어 있다고 적혀 있으며, 사용 한도 값 둘과 5시간 창이 다시 찬 뒤로 받아 둔 값들을 갖습니다. 그래서 사용량 패널의 그 창 줄은 창이 언제 한도에 닿을지 적습니다.

## Removes

- nothing
  why: The work adds a history beside each window's last value and a forecast beside the shares, and takes out no unit, copy, rule sentence or test. The last value of each window stays, since the hold reads it (G7).

Framed 2026-12-17 by framer, before the build.
