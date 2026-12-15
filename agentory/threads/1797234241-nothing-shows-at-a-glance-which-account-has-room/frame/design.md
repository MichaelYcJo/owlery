# Design: an account's room shown at a glance (#73)

## Grounding

The tree as read at `cafde90f`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Reading usage limits* | The values are as of the last session or refresh, so each account says how old its values are (S7). Nothing starts a refresh by itself, so the panel offers "Refresh usage" only on a press (S8). Owlery reads no token and calls no usage address, so an account that has run no session shows no number (S4). |
| `docs/architecture.md` *Authentication of the Claude adapter* | A session takes its own account first, then its work item's, then its repository's, then the default. *Scope* item 5 orders the account in front the same way. The daemon never chooses an account, so a press in the panel sets nothing by itself (*Scope* item 6). A pane whose account changes resumes under the new one, and a role session's stage ends under the account it began with (G6). |
| `docs/architecture.md` *Agent adapters* | Whether an agent hands over a value is a feature its adapter declares, which H1 adds. A cost carries whether it was converted at API prices, which H2 reads. |
| `docs/architecture.md` *Overall layout* | Each new subject stands in a module of its own (*Scope* items 3 and 4), and a file under `apps/desktop/src` and `apps/desktop/test` stays under 1,000 lines (G9). |
| `docs/design.md` *A pull request that changes the window carries its screenshots* | The pull request carries the meter and the panel in each theme and appearance, and the view it adds joins that section's list of views in both editions (phase 4, `## Rule changes`). |
| `docs/design.md` *The patterns of the nearest products* | The row of a desktop app that runs agents side by side lists "the bar of meters" among what Owlery does not take. The issue says the same section already takes it. Q2 of `frame/questions.md` holds the difference, and `## Rule changes` rewrites the row to the frame's default. |
| `docs/design.md` *Components and their states* | The meter and the panel each take a row, in both editions (`## Rule changes`). The panel takes the form of a menu. |

**G1. What produces the symptom** (read). The limit values stand only in the Accounts dialog, as one sentence per window under each account's row: `apps/desktop/src/renderer/view/accounts.ts` words them, and `apps/desktop/src/renderer/accounts.ts` draws them inside the modal dialog. Nothing else in `apps/desktop/src/renderer` reads `Account.limits` (`git grep -n limits apps/desktop/src/renderer`, executed at `cafde90f`). The producer stands in the repository and is what the issue asks to change.

**G2. What a limit value holds** (read). `apps/desktop/src/shared/protocol-accounts.ts` gives each account a list of values, one for each window, each with a status (`ok`, `near`, `reached` or null), a used share from 0 to 1 or null, a reset time or null, a window name or null, and the time it arrived. The daemon keeps them in `accounts.json` of its run folder (`apps/desktop/src/daemon/accounts.ts`).

**G3. Where values come from** (read). A headless role session's `limit` events and a refresh's are kept under the session's account, System default's where it ran under none (`apps/desktop/src/daemon/daemon-role-sessions.ts`, `apps/desktop/src/daemon/daemon-accounts.ts`). A pane hands over none until #1096 lands.

**G4. What the window holds** (read). `apps/desktop/src/renderer/shared.ts` holds the accounts with the default and `refreshesUsage`, the panes with the account each was launched under, the headless sessions with theirs, and the work item whose view is on screen (`viewing`). `apps/desktop/src/renderer/screens.ts` holds the pane in front. `apps/desktop/src/renderer/view/accounts.ts` already resolves a work item's account by `accountFor`.

**G5. How a login under an API key shows** (read). The `result` event's usage carries `converted`, which the Claude adapter sets false only where the stream's `init` line names a key (`apps/desktop/src/daemon/adapters/claude.ts`, `apps/desktop/src/daemon/adapters/adapter.ts`). No field of `Account` says how its login is billed. Whether Claude Code hands over a `rate_limit_event` under a key was not run, and nothing in the frame turns on it: H2 hides the numbers either way.

**G6. What setting a work item's account does to its running sessions** (read). `apps/desktop/src/daemon/work-item-setting.ts` stores the setting and touches no pane and no headless session. A pane keeps the account it was launched under until a person changes the pane's own account from its tab (`apps/desktop/src/renderer/view/accounts.ts`, `paneAccountChange`).

**G7. The adapter's features** (read). `apps/desktop/src/daemon/adapters/adapter.ts` declares `role-tools`, `permission-requests`, `accounts` and `limit-refresh`. The Claude adapter and the fake adapter declare all four. No feature says that an adapter's sessions hand over limit values.

**G8. Where the controls of the window stand** (read). `apps/desktop/src/renderer/index.html` *sidebar-foot* holds the status line, the Accounts entry, the Machine entry, keep-awake, the theme and the appearance. The work item's account dialog stands in `apps/desktop/src/renderer/work-item-dialogs.ts`.

**G9. File sizes against the bound of `scripts/file-sizes.mjs`** (executed, `wc -l` at `cafde90f`). `apps/desktop/test/screenshots-views.ts` 978, `apps/desktop/src/renderer/renderer.ts` 840, `apps/desktop/src/renderer/shared.ts` 812, `apps/desktop/src/renderer/themes.css` 749, `apps/desktop/src/daemon/daemon-role-sessions.ts` 624, `apps/desktop/src/daemon/daemon-accounts.ts` 475, `apps/desktop/src/daemon/accounts.ts` 391, `apps/desktop/src/renderer/view/accounts.ts` 246, `apps/desktop/src/renderer/accounts.ts` 238. `apps/desktop/test/screenshots-edit.ts` holds two views apart from `screenshots-views.ts` for the same reason.

**G10. What starts the screenshot run** (read). `agentory/config.json` `Check inputs` `screenshots` names the renderer, the shared folder and each screenshot file of `apps/desktop/test` by its path. A new file of views is not selected until the entry names it.

**G11. The screenshot scene** (read). `apps/desktop/test/screenshots-app.ts` writes one account beside System default with two limit values, and sets the parked work item and its shell pane to it.

No number in this frame is set from runs, so no limit outside the repository bounds one.

## Scope

In:

1. **The adapter says whether it hands over values.** H1 adds the feature, and the daemon sends it to the window as H4.
2. **The daemon keeps how each account's login is billed.** At each `result` event that carries a usage, of a headless role session or of a refresh, the account store `apps/desktop/src/daemon/accounts.ts` keeps H2 under the session's account, System default's for a session under none, as G3 keeps values. It stores the word as H3.
3. **What the meter and the panel say** is a new subject in `apps/desktop/src/renderer/view/usage.ts`, with its cases in `apps/desktop/test/view-usage.test.ts`. It holds the account in front, the fullest window, each account's block and window rows, the ages, the sessions under each account and whether "Refresh usage" stands. The words of a window's name, of a value and of a refresh move here from `apps/desktop/src/renderer/view/accounts.ts` (`## Removes`).
4. **The meter and the panel in the page** are a new subject in `apps/desktop/src/renderer/usage.ts`: it draws them, opens and closes the panel, sends a refresh and says its refusal in the panel, and acts on a press. The meter stands in the sidebar's foot, before the Accounts entry (H5).
5. **The account in front** is, in this order: the account the pane in front names, where a work item's view is on screen and that pane names one; else that work item's account as `accountFor` gives it; else the default. The summary, the inbox, the question screen, the history and the archived screen take the default.
6. **A press on an account's block sets nothing.** Where a work item's view is on screen, it opens that work item's account dialog with the pressed account chosen, and the person saves or cancels there. The dialog gains one sentence: the work item's running panes keep their account, its running stage ends under the account it began with, and the next stage and each new pane take the account chosen (G6). Where no work item's view is on screen, the press opens the Accounts dialog.
7. **The Accounts dialog keeps the logins alone.** The usage lines, the last refresh, the sentence on what a refresh spends and "Refresh usage" leave its rows for the panel (`## Removes`).
8. **The screenshot view `usage`**: the panel open over the meter, with the parked work item's view in front. Its steps stand in a new file `apps/desktop/test/screenshots-usage.ts`, joined to the run's list `VIEWS` in `apps/desktop/test/screenshots.ts`, and `agentory/config.json` `Check inputs` `screenshots` names the new file (G10). The comments of `apps/desktop/test/screenshots-app.ts` and `apps/desktop/test/screenshots.test.ts` that say the account's row in the Accounts dialog offers no refresh are re-pointed to the panel. The screenshots stand under the work item's `screenshots/`.

Out, with why:

- A pane's values from the status line: #1096.
- Holding a run back near the limit, and the threshold: #74, which stands on this work.
- Budgets of a stage and of a work item: #1098 and #1100.
- A refresh at a timer or at the panel's opening: `docs/architecture.md` *Reading usage limits* forbids it.
- Changing a running pane's account from the panel: the pane's tab already offers it, and a change cuts a turn under way, which a glance should not do.
- An account's spend from the ledger, and a forecast of when a window fills: *What the daemon could do beyond the issue*.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 The meter | Given an account in front with values. Then the meter shows the fullest window: the value with the largest share among those whose reset time has not passed, the first in the account's order where two are equal. It draws the share as a filled track and as a figure such as `57%`. Its tooltip names the account, the window and how old the value is. | `apps/desktop/test/view-usage.test.ts`; the app-layer case of phase 2 |
| S2 The account in front | When a pane that names another account is brought to the front of a work item's view, the meter shows that account. When a place that is no pane is in front, or the pane names none, the meter shows the work item's account. On every screen with no work item's view, it shows the default. The panel marks the account in front "In front" and lists it first. | `view-usage.test.ts`; the app-layer case |
| S3 A reset has passed | Given a value whose reset time has passed. Then its row says the window has reset, and draws no track and no share, and the meter does not choose it. | `view-usage.test.ts` |
| S4 No value | Given an account with no value, or with values that hold no share. Then the meter draws an empty track and no figure, and the panel says the account has handed over no usage value. A value with a status and no share says the status in words. | `view-usage.test.ts` |
| S5 An API key | Given an account whose last turn reported a cost billed to it (H2 true). Then the meter and the panel show no number for it, and the panel says it runs under an API key, which has no usage limit to show. Its values stay kept, and show again once a later turn reports a converted cost. | `view-usage.test.ts`; `apps/desktop/test/accounts.test.ts` and `apps/desktop/test/daemon-accounts.test.ts` for H2 and H3; Q4 for the real path |
| S6 An adapter that hands over no value | Given a daemon whose role adapter does not declare `limits`. Then the meter and the panel show no number for any account, and the panel says the agent hands over no usage value. | `view-usage.test.ts`; a daemon case through the fake adapter declaring no `limits` |
| S7 Ages | Each account's block says how old its newest value is. A window row whose value arrived before the account's newest says its own age. | `view-usage.test.ts` |
| S8 Refresh in the panel | "Refresh usage" stands in an account's block where the daemon refreshes usage, no refresh of it runs and no live pane, working headless session or headless session waiting for the machine runs under it, with the sentence on what a refresh spends. A running refresh and how the last one ended are said in the block. A refused refresh is said in the panel, which stays open. | `view-usage.test.ts`; the app-layer case |
| S9 What runs under each account | Each block counts the live panes and the headless sessions that work or wait for the machine under the account, and names each of their work items as a button that opens the work item's view. A pane launched under no account counts under none. | `view-usage.test.ts`; the app-layer case |
| S10 A press on an account | With a work item's view on screen, a press on another account's block opens the work item's account dialog with that account chosen and the sentence of *Scope* item 6, and nothing is set until the person saves. Saved, the running panes keep their account and their tabs name it. With no work item's view on screen, the press opens the Accounts dialog. | the app-layer case |
| S11 The way to the dialog | The panel's last item, "Accounts…", opens the Accounts dialog. | the app-layer case |
| S12 An earlier build | A daemon that sends no accounts gets no meter. A daemon that sends no `handsLimits` is read by its `refreshesUsage`. An account with no `keyed` reads as null. | `view-usage.test.ts`; `apps/desktop/test/view-accounts.test.ts` |
| S13 The Accounts dialog | Its rows show no usage line, no last refresh and no "Refresh usage". | `apps/desktop/test/theme-controls.test.ts` |
| S14 Values change while the panel is open | An `accounts` message, from a session, a refresh or another client, draws the meter and the open panel again, and an account removed meanwhile leaves the panel. | the app-layer case |
| S15 The run folder of another build | An `accounts.json` with no `keyed` and no `systemKeyed` reads each as null. A daemon of an earlier build that writes the file drops both. | `accounts.test.ts` |
| S16 Screenshots | The view `usage` is captured in each theme and appearance, and the meter shows in every view's sidebar. | phase 4's screenshot run |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | `RoleFeature` in `apps/desktop/src/daemon/adapters/adapter.ts` gains `"limits"`: the adapter's sessions hand over `limit` events of the account they run under. The Claude adapter declares it, and the fake adapter declares it by default. | phase 1's daemon (H4); each later adapter |
| H2 | `Account` in `apps/desktop/src/shared/protocol-accounts.ts` gains `keyed?: boolean \| null`: true where the latest turn under the account reported a cost not converted at API prices (`Usage.converted` false), false where it reported a converted one, and null where no turn under the account reported a usage since the daemon first kept the account. A turn whose usage is null changes nothing. A client reads an absent field as null. | phase 2's window; a client of another build |
| H3 | `accounts.json` of the daemon's run folder: each stored account gains `keyed`, and the file gains `systemKeyed` for System default, each a boolean or null. A value that is no boolean reads as null. | the daemon of this build and of later ones |
| H4 | The `ready` and `accounts` messages of `apps/desktop/src/shared/protocol.ts` gain `handsLimits?: boolean`: whether the role adapter declares `limits`. A client reads its absence as the value of `refreshesUsage`, since a daemon of an earlier build had only the Claude adapter, which declared both. | phase 2's window; a client of another build |
| H5 | The page's spellings: the meter is the button `#usage-meter` in `#sidebar-foot`, the panel is `#usage-panel`, each account's block carries `data-account="<id>"`, and the panel's last item is `#usage-accounts`. | phase 4's screenshot views; the app-layer cases of phases 2 and 3 |

## What the daemon could do beyond the issue

- **What runs under each account** (taken, *Scope* S9). The window already holds each pane's and each headless session's account, so the panel counts them and leads to their work items at no daemon cost. This answers the owner's question of 2026-12-14 on which account each session runs under.
- **What each account spent.** Each entry of the cost ledger names the account its stage ran under, so the daemon could sum an account's spend over the day and the week, beside its limit values. That needs a request to the daemon and a sum over the ledger, so it is a follow-up issue.
- **When a window fills.** The daemon keeps each value with its arrival time. Keeping the earlier values would give the rate at which a window's share grows, and with it the time it would reach the limit before its reset. That needs a history the store does not keep, so it is a follow-up issue.
- **Holding a run back, and telling the person at a reset.** The daemon sees a `reached` status and the reset time; #74 holds a run back and starts it after the reset, and stands on this work.

## Rule changes

- add
  file: docs/architecture.md
  section: Reading usage limits
  to: **A meter that stays in the window's sidebar shows the fullest window of the account in front, and its panel lists every account with its windows, the time until each resets and how old its values are.** The account in front is the account the pane in front names, where a work item's view is on screen and that pane names one, else that work item's account, else the default, so the mark follows the order in which a session's account is chosen. The fullest window is the value with the largest share among those whose reset time has not passed. A value whose reset time has passed shows no share, because the window has reset since it arrived. Each account says how old its newest value is, and a window whose value is older says its own age. The daemon keeps, for each account, whether the latest turn under it reported a cost billed to it, read from the turn's `converted` mark, and for such an account, which runs under an API key, the meter and the panel show no number. Where the role adapter does not declare `limits`, they show no number for any account. The panel counts the live panes and the headless sessions that work or wait for the machine under each account, and leads to each of their work items. A press on an account sets nothing: with a work item's view on screen it opens that work item's account dialog with the account chosen, which says that the running panes keep their account and the running stage ends under the account it began with, and elsewhere it opens the Accounts dialog. The panel offers "Refresh usage" where the Accounts dialog offered it, and the dialog keeps the logins alone.
    check: apps/desktop/test/view-usage.test.ts apps/desktop/test/accounts.test.ts apps/desktop/test/daemon-accounts.test.ts
- add
  file: docs/architecture.ko.md
  section: 사용량 읽기
  to: **창의 사이드바에 늘 있는 계기는 앞에 있는 계정의 가장 찬 창을 보이고, 그 패널은 모든 계정을 저마다의 창, 각 창이 다시 차기까지 남은 시간, 값이 얼마나 오래되었는지와 함께 나열합니다.** 앞에 있는 계정은, 작업 화면이 떠 있고 그 앞의 칸이 계정을 적고 있으면 그 칸의 계정이고, 아니면 그 작업의 계정이고, 아니면 기본 계정입니다. 그래서 표시는 세션의 계정을 고르는 순서를 그대로 따릅니다. 가장 찬 창은 다시 찰 시각이 지나지 않은 값 가운데 쓴 몫이 가장 큰 값입니다. 다시 찰 시각이 지난 값은 몫을 보이지 않습니다. 그 값이 온 뒤로 창이 이미 다시 찼기 때문입니다. 각 계정은 가장 새 값이 얼마나 오래되었는지 적고, 그보다 오래된 값의 창은 제 나이를 따로 적습니다. 데몬은 계정마다, 그 계정으로 돈 마지막 턴이 계정에 청구되는 비용을 알렸는지를 그 턴의 `converted` 표시로 읽어 간직합니다. 그런 계정은 API 키로 도는 것이므로, 계기와 패널은 그 계정에 숫자를 보이지 않습니다. 역할 어댑터가 `limits`를 선언하지 않으면 어느 계정에도 숫자를 보이지 않습니다. 패널은 계정마다 그 계정으로 도는 살아 있는 칸과, 일하거나 기계를 기다리는 headless 세션을 세고, 그 작업 하나하나로 이어 줍니다. 계정을 눌러도 아무것도 정해지지 않습니다. 작업 화면이 떠 있으면 그 작업의 계정 대화 상자를 그 계정을 고른 채로 열고, 그 대화 상자는 도는 칸이 제 계정을 지키고 도는 단계가 시작한 계정으로 끝난다고 말합니다. 그 밖의 화면에서는 Accounts 대화 상자를 엽니다. 패널은 Accounts 대화 상자가 "Refresh usage"를 내놓던 자리에서 그것을 내놓고, 대화 상자는 로그인만 다룹니다.
    check: apps/desktop/test/view-usage.test.ts apps/desktop/test/accounts.test.ts apps/desktop/test/daemon-accounts.test.ts
- add
  file: docs/design.md
  section: Components and their states
  to: | The usage meter | In the sidebar's foot, before the Accounts entry, an icon's button that holds a short track on `--ground-sunken` with `--radius-chip`, filled from its left by the share of the fullest window of the account in front, in `--ink-muted`, in `--state-waiting` where that value's status is near and in `--state-failed` where it is reached, and the share after it as `57%` in `--font-fact` and `--ink-muted`. Where it has no share to show, the track stands empty and no figure follows. Its tooltip and its name to a screen reader name the account, the window and how old the value is, or say why no number stands. It is hidden against a daemon that keeps no accounts. | As an icon's button. | As an icon's button. | As an icon's button that is on, while the panel is open. | The ring. | — |
- add
  file: docs/design.md
  section: Components and their states
  to: | The usage panel | The form of a menu, opened above the usage meter by its press and closed by Escape, by a press outside it and by a second press of the meter. The account in front stands first, then each other account in the daemon's order, each a block: its name in `--ink`, "In front" in `--font-fact` and `--ink-faint` on the account in front, how old its values are, and what runs under it, each work item a button that opens its view. Under the name stands a row for each window: its name, the time until it resets, a track drawn as the meter draws it, and the share. A window whose reset time has passed says it has reset and draws no track. An account with no value, an account under an API key and an agent that hands over no value each say so in one sentence in `--ink-muted` at `--size-caption`, with no number. "Refresh usage", a button and not the main button, stands in the block of an account where a refresh can start, with the sentence on what a refresh spends; a refused refresh is said in the panel. A press on a block opens the account dialog of the work item whose view is on screen, with that account chosen, or the Accounts dialog where no work item's view is. The last item, after a rule, is "Accounts…", which opens the Accounts dialog. | `--hover` on a block and an item. | `--pressed` on a block and an item. | — | The ring. | — |
- add
  file: docs/design.ko.md
  section: 부분과 그 상태
  to: | 사용량 계기 | 사이드바 아래, Accounts 입구 앞에 있는 아이콘 단추입니다. 그 안에 `--ground-sunken`에 `--radius-chip`을 쓴 짧은 막대가 있고, 앞에 있는 계정의 가장 찬 창이 쓴 몫만큼 왼쪽부터 `--ink-muted`로 차며, 그 값의 상태가 가까움이면 `--state-waiting`으로, 다다름이면 `--state-failed`로 찹니다. 그 뒤에 몫을 `57%`처럼 `--font-fact`와 `--ink-muted`로 적습니다. 보일 몫이 없으면 막대는 빈 채로 서고 뒤에 숫자를 적지 않습니다. 툴팁과 화면 낭독기에 주는 이름은 계정, 창, 값이 얼마나 오래되었는지를 적거나, 숫자가 없는 까닭을 말합니다. 계정을 간직하지 않는 데몬 앞에서는 숨습니다. | 아이콘 단추와 같습니다. | 아이콘 단추와 같습니다. | 패널이 열려 있는 동안 켜진 아이콘 단추와 같습니다. | 고리. | — |
- add
  file: docs/design.ko.md
  section: 부분과 그 상태
  to: | 사용량 패널 | 메뉴의 모양으로, 사용량 계기를 누르면 그 위에 열리고, Escape, 바깥 누르기, 계기를 다시 누르기로 닫힙니다. 앞에 있는 계정이 맨 먼저 서고, 이어서 다른 계정이 데몬의 순서대로 섭니다. 계정마다 한 덩어리입니다. 이름은 `--ink`로, 앞에 있는 계정에는 "In front"를 `--font-fact`와 `--ink-faint`로, 값이 얼마나 오래되었는지, 그 계정으로 도는 것을 적고, 작업 하나하나는 그 작업 화면을 여는 단추입니다. 이름 아래에는 창마다 한 줄이 있습니다. 창의 이름, 다시 차기까지 남은 시간, 계기가 그리듯 그린 막대, 몫입니다. 다시 찰 시각이 지난 창은 다시 찼다고 적고 막대를 그리지 않습니다. 값이 없는 계정, API 키로 도는 계정, 값을 넘기지 않는 에이전트는 저마다 `--size-caption` 크기의 `--ink-muted`로 한 문장을 적고 숫자를 적지 않습니다. 새로 받기를 시작할 수 있는 계정의 덩어리에는 주 단추가 아닌 단추 "Refresh usage"가 새로 받기가 무엇을 쓰는지 알리는 문장과 함께 섭니다. 거절된 새로 받기는 패널 안에서 말합니다. 덩어리를 누르면 화면에 떠 있는 작업의 계정 대화 상자를 그 계정을 고른 채로 열고, 작업 화면이 없으면 Accounts 대화 상자를 엽니다. 구분선 뒤의 마지막 항목은 Accounts 대화 상자를 여는 "Accounts…"입니다. | 덩어리와 항목에 `--hover`. | 덩어리와 항목에 `--pressed`. | — | 고리. | — |
- change
  file: docs/design.md
  section: The patterns of the nearest products
  from: The agents' brand logos as a row's icon, the prompt box, the bar of meters, the claim of speed.
  to: The agents' brand logos as a row's icon, the prompt box, a status bar of a meter for every window, the claim of speed. Its meter of the fullest window of the account in front is taken, as one control of the sidebar's foot.
- change
  file: docs/design.ko.md
  section: 가장 가까운 제품들의 방식
  from: 줄의 아이콘으로 쓰는 에이전트의 상표 로고, 프롬프트 입력 상자, 계기의 막대, 속도를 내세우는 말입니다.
  to: 줄의 아이콘으로 쓰는 에이전트의 상표 로고, 프롬프트 입력 상자, 창마다 계기를 늘어세운 상태 막대, 속도를 내세우는 말입니다. 앞에 있는 계정의 가장 찬 창을 보이는 계기 하나는 사이드바 아래의 조작 하나로 가져옵니다.
- change
  file: docs/design.md
  section: Components and their states
  from: then the state of its sign-in, its usage with the time it arrived, its last refresh and the sentence on what a refresh spends, each in `--ink-muted` at `--size-caption` and wrapped.
  to: then the state of its sign-in, in `--ink-muted` at `--size-caption` and wrapped. Its usage stands in the usage panel.
- remove
  file: docs/design.md
  section: Components and their states
  from: "Refresh usage" is a button of that row and not the main button.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 그 아래에 로그인의 상태, 받은 시각과 함께 적은 사용량, 마지막 새로 받기, 새로 받기가 무엇을 쓰는지 알리는 문장이 각각 `--size-caption` 크기의 `--ink-muted`로 줄을 바꿔 가며 있습니다.
  to: 그 아래에 로그인의 상태가 `--size-caption` 크기의 `--ink-muted`로 줄을 바꿔 가며 있습니다. 사용량은 사용량 패널에 있습니다.
- remove
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: "Refresh usage"는 그 줄의 단추이고 주 단추가 아닙니다.
- change
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  from: the Accounts dialog with the row that login named,
  to: the Accounts dialog with the row that login named, the usage panel open over the usage meter, with the parked work item's view in front,
- change
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  from: 그 로그인이 이름을 정한 줄이 있는 Accounts 대화 상자,
  to: 그 로그인이 이름을 정한 줄이 있는 Accounts 대화 상자, 멈춰 둔 작업의 화면을 앞에 두고 사용량 계기 위에 연 사용량 패널,
- change
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  from: The parked work item's shell pane runs under the account, so its row offers no refresh.
  to: The parked work item's shell pane runs under the account, so the account's block in the usage panel offers no refresh and counts that pane.
- change
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  from: 멈춰 둔 작업의 셸 칸이 이 계정으로 돌므로, 그 줄은 새로 받기를 내놓지 않습니다.
  to: 멈춰 둔 작업의 셸 칸이 이 계정으로 돌므로, 사용량 패널의 그 계정 덩어리는 새로 받기를 내놓지 않고 그 칸을 셉니다.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The usage lines, the last refresh and whether "Refresh usage" stands, of a row of the Accounts dialog | `apps/desktop/src/renderer/view/accounts.ts#AccountRow` (its `usage`, `refreshed` and `offersRefresh`) | `apps/desktop/src/renderer/view/usage.ts`, *Scope* item 3 |
| The words of a window's name, of a value and of a refresh, and the sentence on what a refresh spends | `apps/desktop/src/renderer/view/accounts.ts#windowWords`, `#limitWords`, `#refreshWords`, `#REFRESH_SAYS` | `apps/desktop/src/renderer/view/usage.ts` |
| The drawing of the usage lines and of "Refresh usage" in the dialog, and their style | `apps/desktop/src/renderer/accounts.ts#showAccounts`, `apps/desktop/src/renderer/index.html` *#accounts-list li .account-usage* | `apps/desktop/src/renderer/usage.ts`, *Scope* items 4 and 7 |
| The cases that hold the dialog's usage lines and its offer of a refresh | `apps/desktop/test/view-accounts.test.ts` (the cases that open "offers \"Refresh usage\" on a row" and "says each limit value the CLI handed over") | The same behaviour, worded for the panel, is held by `apps/desktop/test/view-usage.test.ts` (S3, S4, S8); the cases move there and are not dropped. |
| The dialog's sixth button in the case of a row's layout | `apps/desktop/test/theme-controls.test.ts` (the case that opens "gives the record of an account's row the row's whole width") | The case keeps the row's layout with five buttons; the panel's app-layer case of phase 2 holds "Refresh usage" (S8). |

Framed 2026-12-14 by framer, before the build.
