# Design: a terminal session's status line limits never reach the daemon (#1096)

## Grounding

The tree as read at `c328d484f`. `<scratch>` below is the framer's scratch directory for this work item, outside the repository, and `<claude>` is the installed Claude Code executable of version 2.1.341.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Reading usage limits* | The table's row and the bullet that open the section say what the status line hands over and that the daemon puts in a status line command of its own; the paragraphs under them say how the usage panel, the forecast and the hold on a chain read the values an account keeps, so a value a pane hands over reaches all three through the account's values (*Scope* item 3). The section's sentence that the status line's source has not been run is the issue's first *Done when* item (`## Rule changes`). The paragraph on a stage's ledger entry says no share shows for a stage a pane's session ran (*Scope* item 4). |
| `docs/architecture.md` *Authentication of the Claude adapter* | A Claude Code pane runs under the config folder of its account, and the account's `settings.json` is a link to the person's own in a folder Owlery made, so the person's user settings are those of the pane's config folder (*Scope* item 1). |
| `docs/architecture.md` *Options for launching Claude Code*, the row `--settings <file>`, for a pane | Every Claude Code pane takes `claude-hooks.json` of the run folder today; the work gives a pane a second file (H1, `## Rule changes`). |
| `docs/architecture.md` *What a session survives* | A pane's process lives as long as the daemon that started it, so the command a pane's status line runs and the daemon that reads what it sends are of one build (G10). |
| `docs/architecture.md` *Overall layout*, with `scripts/file-sizes.mjs` | Each new subject stands in a module of its own (*Scope* items 1 to 3). A file under `apps/desktop/src` stands around 800 lines and passes 1000 only where the list of exceptions names it (G11). |
| `docs/architecture.md` *Measure before building*, the bullet *Usage limit values* | The run under a subscription login stays a person's (`## Rule changes`, `frame/questions.md` Q2). |
| `docs/testing.md` *The layers* and *The runs of a work item* | The phase's runs: the typecheck, the test files the listing prints, and each file of the layers `process`, `daemon` and `pty` the phase adds or changes run slowed once (`frame/plan.md` *Phases*). |

**G1. What the status line hands over, run against a stand-in for the model's API with no login** (`executed`, 2026-12-19: `python3 -I <scratch>/probe/test_tmp_statusline_oauth.py <scratch>/probe override-oauth <claude>` and `python3 -I <scratch>/probe/test_tmp_statusline_bare.py <scratch>/probe/bare-2 empty <claude>`). Each probe started the interactive CLI in a pseudo-terminal, in a project folder and a config folder of its own whose `.claude.json` marked the first-start screens done and the folder trusted, with `ANTHROPIC_BASE_URL` naming a server of the probe on the loopback address and `CLAUDE_CODE_OAUTH_TOKEN` set to a token that is no token. The server answered each streamed messages request with one line of text and the headers `anthropic-ratelimit-unified-5h-utilization`, `anthropic-ratelimit-unified-5h-reset`, `anthropic-ratelimit-unified-7d-utilization` and `anthropic-ratelimit-unified-7d-reset` among others. The status line command written by the probe saved each JSON it received. The probe typed one prompt.
- The JSON of the status line's first run, before any response, held no `rate_limits`.
- After the response it held `"rate_limits": {"five_hour": {"used_percentage": 23, "resets_at": 1797647101}, "seven_day": {"used_percentage": 41, "resets_at": 1798075501}}` where the headers gave utilizations `0.23` and `0.41`.
- A second run whose header gave `0.237` and named no seven-day window gave `{"five_hour": {"used_percentage": 23.7, "resets_at": 1797647235}}`, and `1797647235` was the reset the probe had put in the header. So the share is the header's fraction of 1 times 100 with its decimals kept, the reset time is the header's seconds unchanged, and a window the response does not name is absent.
- The same run with `ANTHROPIC_API_KEY` in place of the token (`test_tmp_statusline.py`) received the same headers and handed over no `rate_limits`.
What a real login's responses carry, and which windows a real plan lists, was not run (`frame/questions.md` Q2).

**G2. Claude Code's own account of the field** (`read`: Claude Code's status line page, `https://code.claude.com/docs/en/statusline.md`, read 2026-12-19). `rate_limits.five_hour` and `rate_limits.seven_day` each hold `used_percentage`, from 0 to 100, and `resets_at`, Unix epoch seconds. `rate_limits` appears only for claude.ai Pro, Max and Ultra subscribers or behind a gateway that sets a spend limit, only after the session's first API response, each window may be absent, and Claude Code drops a window once its `resets_at` passes. Behind a gateway the object holds `spend_limit`, whose `used_percentage` passes 100 once the limit is exceeded. The command runs once at a session's start and again after each new assistant message and other triggers, debounced at 300 ms; a new trigger cancels a run still under way; the line shows only what a command that exits 0 prints; the command's environment holds the terminal's width in `COLUMNS` and its height in `LINES`; with a status line configured, Claude Code stops showing some footer hints such as `? for shortcuts`. Under a folder not yet trusted no status line command runs. Where `disableAllHooks` is true outside managed settings, or managed settings set `allowManagedHooksOnly`, only a managed `statusLine` runs.

**G3. A `statusLine` given with `--settings` replaces the person's command and keeps the person's other fields** (`executed`, 2026-12-19). In `test_tmp_statusline.py` and `test_tmp_statusline_oauth.py` the config folder's `settings.json` named the person's command and the `--settings` file named the probe's: the probe's ran at every trigger, the person's never ran, and the line drew the probe's output. In `python3 -I <scratch>/probe/test_tmp_statusline_merge.py <scratch>/probe/merge override <claude>` the person's `statusLine` held `refreshInterval: 1` and the `--settings` one held no interval: the `--settings` command ran once a second through 26 seconds, an idle stretch among them, so Claude Code keeps the person's other fields of `statusLine` beside the command `--settings` gives. The command ran under `/bin/sh` (`$0`), with `COLUMNS` set and with a variable of the CLI's own environment carried into it.

**G4. The settings levels** (`read`: Claude Code's settings page, `https://code.claude.com/docs/en/settings.md`, *Settings precedence*, read 2026-12-19). Highest first: managed settings, the command line's `--settings`, project local settings (`.claude/settings.local.json`), shared project settings (`.claude/settings.json`), user settings. `--settings` takes a file or inline JSON.

**G5. How a pane's Claude Code takes Owlery's settings today** (`read`: `apps/desktop/src/daemon/hooks.ts`, `apps/desktop/src/daemon/main.ts`). The daemon writes `claude-hooks.json` into its run folder at its start, and every Claude Code pane's command names that one file after `--settings`. Of two `--settings` options Claude Code reads the last alone (`docs/architecture.md` *Authentication of the Claude adapter*, probed 2026-12-02), so the hook settings and a status line stand in one value. The hook's command sends the pane's id and the event's JSON to the daemon's socket with `nc`, from the variables `OWLERY_PANE_ID` and `OWLERY_HOOK_SOCKET` of the pane's environment, and always exits 0. The pane's command is built in `hooks.ts`, whose comment says that module reads no settings of the person's; the folders a pane's command is given, its account's and the config folder its agent reads where that folder is known, come from `apps/desktop/src/daemon/daemon-accounts.ts`.

**G6. Where an account's values are kept, and who reads them** (`read`: `apps/desktop/src/daemon/accounts.ts`, `apps/desktop/src/daemon/daemon-role-sessions.ts`, `apps/desktop/src/daemon/daemon-usage-hold.ts`, `apps/desktop/src/shared/protocol-accounts.ts`). The account store keeps one last value for each window of an account, System default among them, and its history; a new value replaces the last of its window and tells each listener of the store's writes, and the hold on a chain is such a listener. A role session's value is kept and then sent to every client as the accounts. A value holds a status, a used share as a fraction of 1, a reset time in milliseconds and a window's name, and a status of null is a form the store already keeps. The stream names its windows `five_hour` and `seven_day` (`apps/desktop/test/fixtures/claude-stream.jsonl`, `apps/desktop/src/daemon/adapters/claude.ts`), the names the status line uses (G1), so a pane's value of a window replaces a role session's value of the same window.

**G7. A pane's account** (`read`: `apps/desktop/src/daemon/daemon-panes.ts`, `apps/desktop/src/shared/protocol-sessions.ts`). Each pane the daemon lists names the account it runs under, System default's id among them, and a pane of a kind that takes no account names none. A change of a running pane's account ends its process and starts it again under the new account.

**G8. A pane's stage in the ledger** (`read`: `apps/desktop/src/daemon/pane-stage-entries.ts`, `apps/desktop/src/daemon/stage-windows.ts`, `apps/desktop/src/daemon/daemon-work-items.ts`). The daemon holds one stage for each work item whose pane's chain told it the stage, with the pane that told it, and writes the stage's entry when it ends. The entry holds no usage and no windows. The judgment of a stage's windows from the values a session handed over is a pure function of its own.

**G9. What produces the issue's symptom.** A person's own terminal session adds nothing to its account's values because no setting Owlery gives a pane names a status line command (G5) and nothing in `apps/desktop/src` reads a status line's JSON (`executed`: `git grep -n -i "rate_limits\|statusline\|status_line" -- apps/desktop/src` printed only the packaging script's reading of the app's own status line in `apps/desktop/src/package/package.ts`, which is no reader of Claude Code's). That is what the issue asks to change, so the frame frames that change.

**G10. The command a pane's status line runs and the daemon that reads it are of one build** (`read`: `docs/architecture.md` *What a session survives*). A pane's process ends with the daemon that started it, and the daemon writes its run folder's settings at its start, so no pane runs a command another build's daemon reads.

**G11. The sizes of the files the work grows** (`executed`: `wc -l` at `c328d484f`). `apps/desktop/src/daemon/daemon-panes.ts` 824 lines, past the guide of 800 and under the limit of 1000 (`scripts/file-sizes.mjs`); `apps/desktop/src/daemon/daemon-work-items.ts` 694; `apps/desktop/src/daemon/hooks.ts` 378; `apps/desktop/src/daemon/pane-stage-entries.ts` 56; `apps/desktop/src/daemon/main.ts` 135.

**G12. The sentence the issue asks to see gone** (`executed` at `c328d484f`: `git grep -n -P "status line's has not been run|상태 줄의 값은 아직 실제로 돌려 보지 않았습니다" -- . ':!agentory/threads/1797643241-a-terminal-sessions-status-line-limits-never-reach-the-daemon'`). It printed `docs/architecture.md:167` and `docs/architecture.ko.md:167`, each changed by the first two operations of `## Rule changes`.

**G13. Other places that state what the work changes** (`executed`: `git grep -n -i` for `claude-hooks.json`, `writeHookSettings`, `hookSettings()`, `rate_limits` and "change none" over the tree outside `agentory/threads/`). `docs/architecture.md` *Options for launching Claude Code* and its Korean edition name `claude-hooks.json` as every pane's settings (`## Rule changes`). The comment of `hookSettings` in `hooks.ts` says the settings add to the user's own and change none, which *Scope* item 1 rewrites. `apps/desktop/test/hooks-commands.test.ts` reads that the daemon's settings folder holds `claude-hooks.json` alone. `apps/desktop/test/daemon-files-app.test.ts` and `apps/desktop/test/role-bundle-app.test.ts` read a pane's command naming `claude-hooks.json`. The other lines name the module's functions in cases that read the hooks themselves and hold as they stand.

## Scope

1. **A Claude Code pane's status line runs Owlery's command, which runs the person's own.** As the daemon launches a Claude Code pane, it reads the person's own status line command from the user settings of the pane's config folder and from the shared project and project local settings Claude Code reads for the folder the pane opens in, in Claude Code's order (G4). The pane then takes H1, and its environment carries the person's command as the pane's other variables are carried, none where the person keeps no status line. Where the daemon cannot read the command, the pane takes `claude-hooks.json` alone, as today. The reading of the person's command and the command H1 names stand in `apps/desktop/src/daemon/adapters/claude-status-line.ts`, a module of their own, and `hooks.ts` and `main.ts` take the wiring; the comment of `hookSettings` in `hooks.ts` says what the settings now replace. Rows S1 to S6 and S11 of *User scenarios & acceptance* state the results.
2. **The limit values a status line's JSON carries are read in `apps/desktop/src/daemon/adapters/claude-status-limits.ts`**, a module of its own: `five_hour` and `seven_day` alone, each value with a share from 0 to 100 and a positive reset time, as a value of the account store (G6) with the share as a fraction of 1, the reset time in milliseconds and no status. Rows S1 and S8.
3. **The daemon keeps each value a pane's status line hands over under the account the pane runs under**, in `apps/desktop/src/daemon/daemon-status-lines.ts`, a module of its own. It keeps a window's value only where it differs, in share or in reset time, from the last value the same pane handed over for that window, and sends the accounts to every client where it kept one. `daemon-panes.ts`, past the guide (G11), takes no more than the wiring. Rows S1, S7, S8, S9 and S12.
4. **A pane's stage takes its windows from its pane's status line.** The entry of a stage the daemon held for a pane holds the windows `stage-windows.ts` judges from every value that pane's status line handed over while the stage was held, the repeats *Scope* item 3 does not keep among them, and none where it handed over none. Row S10. The issue's comment of 2026-12-16 from #1101's frame puts this in the issue's scope.
5. **A run of the real CLI with no login stands in `apps/desktop/test/pane-status-line.test.ts`**, of the layer `pty`, which runs nothing unless `OWLERY_PANE_STATUS_LINE` is set, as the files of `pane:memory` and `pane:first-start` do. `apps/desktop/package.json` gains the script `pane:status-line`, `OWLERY_PANE_STATUS_LINE=1 node scripts/test-in-electron.mjs test/pane-status-line.test.ts --reporter=default`, in the form of those scripts. Its stand-in case starts the CLI on `PATH` with the command the daemon's builder gives a pane, against a stand-in for the model's API that answers with the headers of G1 and a token that is no token, and passes where the daemon keeps the values of G1 under the pane's account and the line draws what the person's command prints. Its real case runs only where `OWLERY_PANE_ACCOUNT` names a signed-in account folder, as `pane-first-start.test.ts`'s does, and is the person's run of Q2.
6. **`docs/architecture.md` and its Korean edition state the status line's values and the pane's command** (`## Rule changes`).
7. **The module tests.** The cases of *Scope* items 1, 2 and 3 stand in `apps/desktop/test/claude-status-line.test.ts`, `apps/desktop/test/claude-status-limits.test.ts` and `apps/desktop/test/daemon-status-lines.test.ts`, which the check lines of `## Rule changes` name; the case of row S10 stands in `daemon-status-lines.test.ts` too.
8. **Out of scope.** A hold of a pane's own chain at the usage limit: `docs/architecture.md` *Reading usage limits* says a pane's chain is not held, and a change of that is the owner's (*What the daemon could do beyond the issue*). A gateway's `spend_limit`, a spend and not a usage window (`frame/plan.md` *Alternatives considered*). A pane's cost read from the status line. A Codex pane, which takes no status line of Claude Code's. An edit of the person's status line command while the pane runs, which reaches the pane at its next start (row S6).

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 A pane's values reach its account | Given a Claude Code pane under account A, when its status line receives `rate_limits` with `five_hour` at `used_percentage` 23.7 and `resets_at` R and `seven_day` at 41 and R7, then account A keeps `five_hour` at a share of 0.237 and a reset of R times 1000, and `seven_day` at 0.41 and R7 times 1000, each with no status and the daemon's clock as its time, adds each to its window's history, and every client receives the accounts. The usage panel, the forecast and the hold on a chain read them as any session's values. | `daemon-status-lines.test.ts` and `claude-status-limits.test.ts`; the stand-in case of `pane-status-line.test.ts` on the real CLI |
| S2 The person's line is drawn as without Owlery | Given the person's status line command prints a text and exits with a status, when the status line runs, then Owlery's command prints the same bytes and exits with the same status, the person's command having received the same JSON on its standard input, in `/bin/sh`, in the same folder and environment, `COLUMNS` and `LINES` among it. The person's other fields of `statusLine`, such as `padding` and `refreshInterval`, act as without Owlery (G3). | `claude-status-line.test.ts`; the stand-in case of `pane-status-line.test.ts` |
| S3 A person who keeps no status line | Given no settings file names a status line command, when the status line runs, then Owlery's command prints nothing and exits 0, and the values still reach the account. Claude Code then counts a status line as configured and stops showing some footer hints (G2; `frame/questions.md` Q1). | `claude-status-line.test.ts` |
| S4 The daemon is absent or slow | Given the daemon's socket is gone, or takes the JSON and never closes the connection, when the status line runs, then the line is the person's as in S2, and Owlery's command ends when the person's command ends. A run Claude Code cancels, or a JSON cut short, keeps nothing. | `claude-status-line.test.ts` |
| S5 The person's command cannot be read | Given the pane's config folder is not known yet, or a settings file that could name the command stands and cannot be read or parsed, when the pane starts, then it takes `claude-hooks.json` alone, Claude Code draws what it draws without Owlery, and nothing reaches the daemon from its status line. | `claude-status-line.test.ts` |
| S6 The level that names the command | Given the person's command stands in more than one of the user, project and local settings, then the pane runs the one Claude Code would run without Owlery (G4). An edit of a settings file after the pane started reaches the pane at its next start, a change of its account among such starts. | `claude-status-line.test.ts`; the stand-in case of `pane-status-line.test.ts` for the user settings and the project settings |
| S7 Repeats and two panes | Given a pane handed over a window's value, when its status line hands over the same share and reset time again, then nothing is written and nothing is sent; a value that differs in either is kept. Two panes under one account each compare with their own last value, so one pane's repeat of an older value does not replace a newer value another session handed over. | `daemon-status-lines.test.ts` |
| S8 What is not read | A JSON with no `rate_limits`, a window absent, a `used_percentage` that is no number from 0 to 100, a `resets_at` that is no positive number, `spend_limit` or any other window, and a text that is no JSON object each keep nothing for what they lack, and the other window of the same JSON is kept. | `claude-status-limits.test.ts` |
| S9 A pane the daemon does not list | Given a status line's JSON whose pane the daemon lists no more, or whose pane runs under no account, then nothing is kept. | `daemon-status-lines.test.ts` |
| S10 A pane's stage | Given the daemon holds a stage of work item W told by pane P, when P's status line hands over `five_hour` at 10 and then at 13 with one reset time, then the stage's entry holds the window from 0.10 to 0.13 with that reset time. A stage whose pane handed over no value with a share and a reset time holds no windows, and the inspection sheet shows no share for it, as before. | `daemon-status-lines.test.ts` |
| S11 The person's files | Given any pane start and any run of its status line, then the person's settings files hold the bytes they held. | `claude-status-line.test.ts`; the stand-in case of `pane-status-line.test.ts` |
| S12 Settings that run no command of Owlery's | Given settings that set `disableAllHooks`, or managed settings that set `statusLine` or `allowManagedHooksOnly`, then Claude Code runs no status line command of Owlery's, and the pane hands nothing over. | Claude Code's status line page (G2); the behaviour is Claude Code's, and no case holds it |
| S13 Under an API key and before the first response | Given a pane under an API key, or a session before its first response, then the JSON holds no `rate_limits` (G1) and nothing is kept. | `claude-status-limits.test.ts` for the absent field |
| S14 An earlier build | Given `accounts.json` written by an earlier build, then it reads as before, since a pane's value takes the form the store keeps (G6). A pane a daemon of the earlier build started runs no status line command of Owlery's until that daemon is replaced (G10). | The existing cases of `apps/desktop/test/accounts.test.ts` |
| S15 A real login | Given a pane under a subscription login, then its status line hands over the values as G1 read them and the account keeps them. | The real case of `pane-status-line.test.ts`, a person's run (`frame/questions.md` Q2) |

## User flow

The work changes no flow a user follows: a pane draws the same status line, and the usage panel shows the values of the person's own sessions where it showed only those of the daemon's.

## What the daemon could do beyond the issue

- **Hold a pane's own chain at the usage limit.** Once a pane's values reach the daemon, the chain command could ask the daemon for the hold before each stage it hands a pane's session, as #74's frame proposed in a comment on this issue. `docs/architecture.md` *Reading usage limits* says a pane's chain is not held, so the change needs the owner's word, and the comment's idea leaves with this issue when it closes.
- **A pane's stage's cost.** The status line hands over the session's `cost.total_cost_usd` and its token counts at each run (G2), and a pane's stage's ledger entry holds no usage today (G8). The daemon could keep the rise of a pane's cost over a stage as it keeps the rise of its windows.
- **A gateway's spend limit.** Behind a gateway the status line hands over `spend_limit` with a share, a reset and dollars (G2). The daemon could read it beside the budgets a person sets.
- **Whether an account runs under an API key.** A pane whose status line carries no `rate_limits` after a response runs under an API key or a provider other than claude.ai (G1, G2). Today only a role session's turn tells the daemon so, and the usage panel could learn it from panes too.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The pane's settings with Owlery's status line command.** The daemon writes `claude-hooks-status-line.json` into its run folder at its start, beside `claude-hooks.json`. It holds every key of `claude-hooks.json` and the key `statusLine` with exactly two fields, `"type": "command"` and `"command": <Owlery's status line command>`, so the person's other fields of `statusLine` stay theirs (G3). A Claude Code pane whose person's command the daemon read, as a command or as none, takes this file as its one `--settings` value; every other Claude Code pane takes `claude-hooks.json`. Owlery's command reads the JSON on its standard input, sends it with the pane's id to the daemon's socket, runs the person's command from the pane's environment under `/bin/sh` with the same JSON, prints what that command prints and exits with its status, or prints nothing and exits 0 where the pane's environment names no command; it does not wait for the daemon's answer. | Claude Code, the program that runs the command |

## Rule changes

- change
  file: docs/architecture.md
  section: Reading usage limits
  from: The status line's has not been run yet.
  to: The status line's was run on Claude Code 2.1.341 against a stand-in for the model's API on 2026-12-19, and has not been run under a real login.
- change
  file: docs/architecture.ko.md
  section: 사용량 읽기
  from: 상태 줄의 값은 아직 실제로 돌려 보지 않았습니다.
  to: 상태 줄의 값은 2026-12-19에 Claude Code 2.1.341을 모델 API의 대역에 붙여 돌려 보았고, 실제 로그인으로는 아직 돌려 보지 않았습니다.
- change
  file: docs/architecture.md
  section: Reading usage limits
  from: `five_hour` and `seven_day`, each with `used_percentage`. Present only for subscribers, and only after the first API response |
  to: `five_hour` and `seven_day`, each with `used_percentage`, the used share from 0 to 100, and `resets_at`, the reset time in seconds since the epoch. Present only under a claude.ai login and only after the first API response, and a window only where the response named it. The stand-in run read both from the response's headers: the share as the header's fraction of 1 times 100 with its decimals kept, and the reset time as the header gave it (below) |
- change
  file: docs/architecture.ko.md
  section: 사용량 읽기
  from: `five_hour`, `seven_day` 각각의 `used_percentage`. 구독자에게만, 첫 API 응답 뒤에 들어옵니다 |
  to: `five_hour`, `seven_day` 각각의 `used_percentage`(0부터 100까지의 쓴 비율)와 `resets_at`(초 단위의 다시 채워지는 시각). claude.ai 로그인에서만, 첫 API 응답 뒤에 들어오고, 구간은 응답이 그 구간을 가리킬 때만 들어옵니다. 대역에 붙여 돌린 실행은 둘 다 응답의 헤더에서 읽었습니다. 비율은 헤더의 1 기준 값에 100을 곱하고 소수를 그대로 두었고, 시각은 헤더가 준 그대로였습니다(아래) |
- change
  file: docs/architecture.md
  section: Reading usage limits
  from: **The user's status line stays as it is.** The daemon puts in a small status line command. It passes the JSON to the daemon, then runs the user's own status line command and prints its output unchanged.
  to: **The user's status line stays as it is.** A Claude Code pane draws the status line the person's settings give, and Owlery's command beneath it hands the JSON to the daemon (below).
- change
  file: docs/architecture.ko.md
  section: 사용량 읽기
  from: **사용자의 상태줄은 그대로 둡니다.** 데몬은 작은 상태줄 명령을 끼워 넣습니다. 그 명령은 받은 JSON을 데몬에 넘기고, 사용자가 원래 쓰던 상태줄 명령을 불러 그 출력을 그대로 보여 줍니다.
  to: **사용자의 상태줄은 그대로 둡니다.** Claude Code 칸은 사람의 설정이 주는 상태줄을 그리고, 그 밑에서 Owlery의 명령이 JSON을 데몬에 넘깁니다(아래).
- change
  file: docs/architecture.md
  section: Reading usage limits
  from: No share shows where the session handed over no value with a used share and a reset time: under an API key, under an adapter that hands over no limit values, for a stage a pane's session ran, for the broad gate, and for a stage cut by a daemon that crashed.
  to: A stage a pane's session ran takes the values that pane's status line handed over while the daemon held the stage (below). No share shows where the session handed over no value with a used share and a reset time: under an API key, under an adapter that hands over no limit values, for a pane's stage whose status line handed over none, for the broad gate, and for a stage cut by a daemon that crashed.
- change
  file: docs/architecture.ko.md
  section: 사용량 읽기
  from: 세션이 쓴 비율과 다시 채워지는 시각을 가진 값을 하나도 넘겨주지 않았으면 비율은 보이지 않습니다. API 키로 돌 때, 한도 값을 넘겨주지 않는 어댑터일 때, 칸의 세션이 돈 단계, 전체 검사, 그리고 데몬이 죽으면서 끊긴 단계가 그렇습니다.
  to: 칸의 세션이 돈 단계는 데몬이 그 단계를 잡고 있는 동안 그 칸의 상태줄이 넘긴 값을 씁니다(아래). 세션이 쓴 비율과 다시 채워지는 시각을 가진 값을 하나도 넘겨주지 않았으면 비율은 보이지 않습니다. API 키로 돌 때, 한도 값을 넘겨주지 않는 어댑터일 때, 상태줄이 값을 넘기지 않은 칸의 단계, 전체 검사, 그리고 데몬이 죽으면서 끊긴 단계가 그렇습니다.
- change
  file: docs/architecture.md
  section: Reading usage limits
  from: check: apps/desktop/test/stage-windows.test.ts apps/desktop/test/daemon-role-sessions-ledger.test.ts apps/desktop/test/ledger.test.ts apps/desktop/test/inspection-sheet.test.ts apps/desktop/test/inspection-sheet-view.test.ts
  to: check: apps/desktop/test/stage-windows.test.ts apps/desktop/test/daemon-role-sessions-ledger.test.ts apps/desktop/test/ledger.test.ts apps/desktop/test/inspection-sheet.test.ts apps/desktop/test/inspection-sheet-view.test.ts apps/desktop/test/daemon-status-lines.test.ts
- change
  file: docs/architecture.ko.md
  section: 사용량 읽기
  from: check: apps/desktop/test/stage-windows.test.ts apps/desktop/test/daemon-role-sessions-ledger.test.ts apps/desktop/test/ledger.test.ts apps/desktop/test/inspection-sheet.test.ts apps/desktop/test/inspection-sheet-view.test.ts
  to: check: apps/desktop/test/stage-windows.test.ts apps/desktop/test/daemon-role-sessions-ledger.test.ts apps/desktop/test/ledger.test.ts apps/desktop/test/inspection-sheet.test.ts apps/desktop/test/inspection-sheet-view.test.ts apps/desktop/test/daemon-status-lines.test.ts
- add
  file: docs/architecture.md
  section: Reading usage limits
  to: **A Claude Code pane hands the daemon the limit values its status line receives, and draws the person's own status line as it would without Owlery.** Claude Code passes a status line command a JSON whose `rate_limits` holds, under a claude.ai login and after the session's first API response, the windows `five_hour` and `seven_day`, each with a used share from 0 to 100 and a reset time in seconds since the epoch (Claude Code's status line page, read 2026-12-19). A run of Claude Code 2.1.341 against a stand-in for the model's API, under a token that is no token, read both from the response's headers: a share of 0.237 there came as 23.7, the reset time came as the header gave it, a window the headers did not name was absent, and the field was absent before the first response and under an API key (2026-12-19). Claude Code takes a `statusLine` given with `--settings` over the person's user, project and local settings, keeps the person's other fields of it, such as `refreshInterval`, and runs the command in `/bin/sh` (probed the same day). So as the daemon launches a pane, it reads the person's own command from those three files in Claude Code's order, and the pane's settings name Owlery's command. That command hands the JSON to the daemon, then runs the person's command with the same JSON, prints what it prints and ends as it ends, and does not wait for the daemon. Where the person keeps no status line, it prints nothing. Where the daemon cannot read the person's command, because the pane's config folder is not known yet or a file that could name the command cannot be read, the pane takes the hook settings alone. Nothing is written into the person's settings files. A value reaches the account the pane runs under as any session's does, for the usage panel, the forecast and the hold on a chain: its share as a fraction of 1 and its reset time in milliseconds, with no status. Each send names the account the pane's process was launched under, and the daemon keeps nothing from a send whose account is no longer the pane's, as the last send of a process that a change of the pane's account ended can arrive after the change. The daemon keeps a window's value only where it differs from the last value the same pane handed over for that window, as the stream hands a value only when it changes, so a status line run again on the same values writes nothing. A window other than `five_hour` and `seven_day`, a gateway's `spend_limit` among them, is not kept. Where settings set `disableAllHooks`, or managed settings set `statusLine` or `allowManagedHooksOnly`, Claude Code runs no status line command of Owlery's, and the pane hands nothing over. An edit of the person's status line command reaches a pane at its next start. That a real login hands over what the stand-in run read has not been run, and `pnpm run pane:status-line` in `apps/desktop` shows the rest against a stand-in model with no login.
    check: apps/desktop/test/claude-status-line.test.ts apps/desktop/test/claude-status-limits.test.ts apps/desktop/test/daemon-status-lines.test.ts
- add
  file: docs/architecture.ko.md
  section: 사용량 읽기
  to: **Claude Code 칸은 상태줄이 받는 한도 값을 데몬에 넘기고, 사람 자신의 상태줄은 Owlery가 없을 때처럼 그립니다.** Claude Code는 상태줄 명령에 JSON을 넘기고, 그 `rate_limits`에는 claude.ai 로그인에서 세션의 첫 API 응답 뒤에 `five_hour`와 `seven_day` 구간이 들어옵니다. 구간마다 0부터 100까지의 쓴 비율과 초 단위의 다시 채워지는 시각이 있습니다(Claude Code의 상태줄 문서, 2026-12-19에 읽음). Claude Code 2.1.341을 모델 API의 대역에 붙이고 토큰이 아닌 토큰으로 돌린 실행은 둘 다 응답의 헤더에서 읽었습니다. 헤더의 비율 0.237은 23.7로 들어왔고, 다시 채워지는 시각은 헤더가 준 그대로 들어왔고, 헤더가 가리키지 않은 구간은 없었고, 첫 응답 전과 API 키에서는 필드가 없었습니다(2026-12-19). Claude Code는 `--settings`로 받은 `statusLine`을 사람의 사용자, 프로젝트, 로컬 설정의 것보다 앞세우되 `refreshInterval` 같은 나머지 필드는 사람의 것을 그대로 두고, 명령은 `/bin/sh`로 돌립니다(같은 날 실험). 그래서 데몬은 칸을 띄울 때 사람 자신의 명령을 그 세 파일에서 Claude Code의 순서대로 읽고, 칸의 설정은 Owlery의 명령을 가리킵니다. 그 명령은 JSON을 데몬에 넘긴 뒤 같은 JSON으로 사람의 명령을 돌려, 그 명령이 찍은 것을 찍고 그 명령이 끝난 대로 끝나며, 데몬을 기다리지 않습니다. 사람이 상태줄을 두지 않았으면 아무것도 찍지 않습니다. 칸의 설정 폴더를 아직 모르거나 명령을 가리킬 수 있는 파일을 읽을 수 없어 데몬이 사람의 명령을 읽지 못하면, 칸은 훅 설정만 받습니다. 사람의 설정 파일에는 아무것도 쓰지 않습니다. 값은 다른 세션의 값처럼 칸이 도는 계정에 들어가고, 사용량 패널, 예측, 체인의 보류가 그것을 읽습니다. 비율은 1 기준 값으로, 다시 채워지는 시각은 밀리초로 들어가고, 상태는 없습니다. 보낼 때마다 칸의 프로세스가 어느 계정으로 떴는지를 함께 보내고, 데몬은 그 계정이 이제 칸의 계정이 아닌 값은 간직하지 않습니다. 칸의 계정을 바꾸면 옛 프로세스가 끝나는데, 그 프로세스가 마지막으로 보낸 값은 바뀐 뒤에 도착할 수 있기 때문입니다. 데몬은 구간의 값이 같은 칸이 그 구간에 마지막으로 넘긴 값과 다를 때만 간직합니다. 스트림도 값이 바뀔 때만 넘기므로, 같은 값으로 다시 돈 상태줄은 아무것도 쓰지 않습니다. `five_hour`와 `seven_day` 밖의 구간은 게이트웨이의 `spend_limit`까지 간직하지 않습니다. 설정이 `disableAllHooks`를 켜거나 관리 설정이 `statusLine`이나 `allowManagedHooksOnly`를 두면 Claude Code는 Owlery의 상태줄 명령을 돌리지 않고, 그 칸은 아무것도 넘기지 않습니다. 사람이 상태줄 명령을 고치면 칸이 다음에 뜰 때 반영됩니다. 실제 로그인이 대역 실행이 읽은 대로 값을 넘기는지는 아직 돌려 보지 않았고, 나머지는 `apps/desktop`에서 `pnpm run pane:status-line`이 로그인 없이 대역 모델로 보입니다.
    check: apps/desktop/test/claude-status-line.test.ts apps/desktop/test/claude-status-limits.test.ts apps/desktop/test/daemon-status-lines.test.ts
- change
  file: docs/architecture.md
  section: Options for launching Claude Code
  from: Every Claude Code pane takes Owlery's hook settings, `claude-hooks.json` of the run folder.
  to: Every Claude Code pane takes Owlery's hook settings: `claude-hooks-status-line.json` of the run folder, which adds Owlery's status line command, where the daemon read the person's own status line, and `claude-hooks.json` where it could not ([Reading usage limits](#reading-usage-limits)).
- change
  file: docs/architecture.ko.md
  section: Claude Code를 띄우는 옵션
  from: Claude Code 칸은 모두 Owlery의 훅 설정인 실행 폴더의 `claude-hooks.json`으로 뜹니다.
  to: Claude Code 칸은 모두 Owlery의 훅 설정으로 뜹니다. 데몬이 사람 자신의 상태줄을 읽은 칸은 Owlery의 상태줄 명령을 더한 실행 폴더의 `claude-hooks-status-line.json`으로, 읽지 못한 칸은 `claude-hooks.json`으로 뜹니다([사용량 읽기](#사용량-읽기)).
- change
  file: docs/architecture.md
  section: Measure before building
  from: Run a session under a subscription login and confirm the `rate_limits` field in the status line JSON.
  to: Run a Claude Code pane under a subscription login and confirm that the `rate_limits` field of its status line JSON holds what the stand-in run of 2026-12-19 read, and that the daemon keeps it ([Reading usage limits](#reading-usage-limits)).
- change
  file: docs/architecture.ko.md
  section: 만들기 전에 잴 것
  from: 구독 로그인으로 세션을 돌려 상태줄 JSON의 `rate_limits`를 확인합니다.
  to: 구독 로그인으로 Claude Code 칸을 돌려, 그 상태줄 JSON의 `rate_limits`가 2026-12-19에 대역으로 돌린 실행이 읽은 대로 들어오는지와 데몬이 그 값을 간직하는지 확인합니다([사용량 읽기](#사용량-읽기)).

## Removes

- nothing
  why: the work adds a status line command, its readers and a settings file, and changes the sentences and the cases that name the settings a pane takes; it takes no code, case or rule out of the tree.

Framed 2026-12-19 by framer, before the build.
