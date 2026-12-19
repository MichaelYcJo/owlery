# Implementation Plan: a terminal session's status line limits never reach the daemon (#1096)

## Technical context

The tree as read at `c328d484f`.

- `apps/desktop/src/daemon/hooks.ts` and `apps/desktop/src/daemon/main.ts`: the settings a Claude Code pane takes, the pane's command and environment, and the socket the hooks send to (`frame/design.md` G5, G13).
- `apps/desktop/src/daemon/daemon-accounts.ts`: the folders a pane's command is given, its account's and the config folder its agent reads (G5).
- `apps/desktop/src/daemon/accounts.ts`, `apps/desktop/src/shared/protocol-accounts.ts` and `apps/desktop/src/daemon/daemon-usage-hold.ts`: where an account's values are kept and who reads them (G6).
- `apps/desktop/src/daemon/daemon-panes.ts`: the panes the daemon lists and the account each runs under (G7, G11).
- `apps/desktop/src/daemon/pane-stage-entries.ts`, `apps/desktop/src/daemon/stage-windows.ts` and `apps/desktop/src/daemon/daemon-work-items.ts`: a pane's stage and its entry (G8).
- `apps/desktop/test/pane-first-start.test.ts`, `apps/desktop/test/pane-memory.test.ts` and `apps/desktop/test/model-stand-in.ts`: the form of a run of the real CLI with no login (`frame/design.md` *Scope* item 5).
- `docs/architecture.md` *Reading usage limits*, *Options for launching Claude Code* and *Measure before building*, and their Korean editions (`frame/design.md` `## Rule changes`).

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| A second shared settings file holding the hooks and Owlery's status line command (H1), with the person's command read at the pane's launch and carried in the pane's environment | An edit of the person's status line command after the pane started reaches the pane only at its next start (row S6). A settings file Claude Code reads that the daemon does not read would make the pane run another command than without Owlery; row S6 and the stand-in case hold the files the frame names. | chosen: Claude Code keeps the person's other fields of `statusLine` beside the command `--settings` gives (G3), so the command is the only part that differs from pane to pane, and the pane's environment already carries what differs from pane to pane (G5). |
| A settings file of each pane's own, copying the person's whole `statusLine` with Owlery's command in place of theirs | The copy fixes the person's `padding` and `refreshInterval` at the launch, so an edit of them no longer reaches a running pane as it does without Owlery; the run folder gains a file for each pane to write and to remove at the pane's end. | rejected: G3 shows the copy is not needed. |
| Replace the one shared `claude-hooks.json` by settings given inline on each pane's command line | The person's command stands in each pane's command line and in the machine's list of processes, and every case that reads a pane's command (G13) changes for every pane, the panes that take no status line among them. | rejected: the premise that keeps the shared file is G3, checked by the run of `test_tmp_statusline_merge.py`. |
| Owlery's command reads the person's settings at each run | `/bin/sh`, which runs the command (G3), holds no reader of JSON. A Node started at each run costs a process start after each assistant message (G2). An answer from the daemon over the socket makes the line wait on the daemon, against row S4. | rejected: the launch is the one point that reads the files once. |
| Read the person's login token and call the usage endpoint | Against `docs/architecture.md` *Reading usage limits*, which refuses it for any account. | rejected: the policy refuses it. |
| Keep a window's value where it differs from the last value the same pane handed over (row S7) | Two panes under one account that hand over the same values each write once. | chosen: the stream hands a value only when it changes (`docs/architecture.md` *Reading usage limits*), and the comparison is the cheapest that keeps the account's values as fresh as their sources. |
| Keep every value each run hands over | `accounts.json` is written and the accounts are sent to every client at each run, which Claude Code makes after each assistant message (G2), and the window's history fills with repeats. | rejected: the writes carry no new value. |
| Compare with the value the account keeps for the window | A pane whose status line runs again on its older value, at a change of its permission mode or at its `refreshInterval`, replaces a newer value a role session handed over meanwhile. | rejected: the comparison must be with the pane's own last value. |
| Keep `five_hour` and `seven_day` alone (row S8) | A window the status line adds later is not kept until the work that reads it. | chosen: the issue names the two, and they are the windows the stream names and the usage panel and the hold read (G6). |
| Keep every key of `rate_limits`, as the stream reads each window it lists | A gateway's `spend_limit`, whose share passes 100 and which is a spend (G2), is kept as a usage window, named in the usage panel and read by the hold on a chain. | rejected: the spend limit is no usage window (*What the daemon could do beyond the issue*). |
| Give a pane's stage its windows in this work (row S10) | The work grows by the stage's part. | chosen: the issue's comment of 2026-12-16 from #1101's frame places it in this issue, and the judgment of a stage's windows already stands as a function of its own (G8). |
| Leave a pane's stage's windows to a later issue | The ledger's entry of a pane's stage keeps saying "no share" while the values it needs reach the daemon. | rejected: the comment says no separate issue is needed. |
| Put Owlery's command in every Claude Code pane whose person's command the daemon read, a pane whose person keeps none among them (row S3) | Claude Code counts a status line as configured and stops showing some footer hints, such as `? for shortcuts`, in such a pane (G2). | chosen: the issue's second *Done when* item names every session Owlery launches in a terminal; `frame/questions.md` Q1 offers the person the narrowing, with this as its default. |
| Place the new subjects in `hooks.ts` and `daemon-panes.ts` | `hooks.ts` states that it reads no settings of the person's (G5), and `daemon-panes.ts` stands past the guide (G11), so either grows by a subject it does not answer for. | rejected: `frame/design.md` *Scope* items 1 to 3 place each subject in a module of its own. |
| The wire between Owlery's command and the daemon: which socket it sends to, how its line tells a status line's JSON from a hook's event, and how the command sends without waiting | | left to the build: no other person, program or later phase reads the wire, since a pane runs the command its own daemon wrote (G10) and the one phase builds both ends. H1 states what Claude Code reads of the command. |
| The name of the pane's variable that carries the person's command, and whether it stands among the variables a daemon started in a pane does not hand on | | left to the build: only Owlery's command, written by the same build, reads it (G10). |
| Where Claude Code reads the shared project and project local settings for a pane opened in a worktree, when that folder is not the one the pane opens in | | left to the build: the proofer and the inspector stand on the folders the build reads, and read them, with the run that showed them, in `trail/phases/phase-1.md` under `## What this phase found`. Row S6 states the result a person sees. |
| How the held stage keeps its pane's values: each value, or the first and the last of each window | | left to the build: no other person, program or later phase breaks on either way, since `stage-windows.ts` judges the same windows from both (G8). |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A Claude Code pane now hands the daemon the usage limit values its status line receives, so a person's own sessions add to their account's usage panel, forecast and hold, while the pane still draws the person's own status line; a pane's stage also gets its usage windows in the ledger. `frame/design.md` *Scope* items 1 to 7; H1. | In `apps/desktop`: `pnpm run typecheck`; the test files `node apps/desktop/scripts/tests-reading.mjs <changed paths>` prints, run as `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <files>`, the new `test/claude-status-line.test.ts`, `test/claude-status-limits.test.ts` and `test/daemon-status-lines.test.ts` among them; each file of the layers `process`, `daemon` and `pty` the phase adds or changes run once under `OWLERY_TEST_SLOW=1`. The issue's first *Done when* item: from the repository's top, `git grep -n -e "status line's has not been run" -e "상태 줄의 값은 아직 실제로 돌려 보지 않았습니다" -- . ':!agentory/threads/1797643241-a-terminal-sessions-status-line-limits-never-reach-the-daemon'` prints nothing, where it printed the two lines of G12 at `c328d484f` (run the same day in this form), and `docs/architecture.md` in the tree holds the `to` of each operation of `## Rule changes`; the run it records is G1. The issue's second *Done when* item: the run on the real path with no login is `pnpm run pane:status-line` in `apps/desktop`, whose stand-in case starts the CLI on the build's machine with the daemon's own pane command (*Scope* item 5), and the build takes it. Its one part a run with no login cannot reach, a session under a subscription login (row S15), needs a person's login, which no party of the run uses; the builder writes it as a row of `gaps.md` *Not verified* that a person answers, naming `OWLERY_PANE_ACCOUNT=<a signed-in account folder> pnpm run pane:status-line`, as `frame/questions.md` Q2 holds it. No run of this phase goes to the orchestrator, so the cell sets no bound. | e51fe6f61 |

## Overlap with the release

Read on 2026-12-19 from each item's issue, its branch with `git log origin/release/v0.11.0..origin/<branch>`, and its frame on that branch where one stands, with `gh pr list --state all`, which listed no pull request of the release's items.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1566 | `apps/desktop/package.json`: its branch moves the version there, and this work adds the script `pane:status-line` (*Scope* item 5). | #1566 | The routing orders this work after #1566, which carries the release's version move; the two lines stand apart in the file, so the later merge meets at most a neighbouring change. |
| #1140 | Its broad gate's line names each test file a run skipped whole with the scripts of `apps/desktop/package.json` that run it, and this work adds such a file and its script (*Scope* item 5). | #1140 | The script takes the form of the existing `pane:*` scripts, the form #1140's frame reads, so where this work merges second its own broad gate shows the line naming the new file, inside rounds this work spends anyway; #1140 is the smaller change. |

#1574, #1445, #1436, #1477 and #139 meet this work in no file and no check their frames or issues name: #1574 changes the files its stand-ins write, and its frame names `apps/desktop/test/daemon-files-app.test.ts` and `apps/desktop/test/role-bundle-app.test.ts`, which this work's build may change (G13), as files it read and does not change; #1436 changes `docs/architecture.md` in *Code runs the order, the orchestrator judges*, a section this work does not change; #1445 changes the suite's start of the built app; #1477 the stand-ins of `gh`; and #139 the settle.

## Operational impact

- The daemon writes a second file into its run folder at its start, `claude-hooks-status-line.json` (H1), and a Claude Code pane's environment gains a variable that carries the person's status line command. Nothing is migrated: `accounts.json` keeps its form, and a pane's value takes a form it already holds (`frame/design.md` row S14).
- A daemon of an earlier build that an update keeps running starts its panes with no status line command of Owlery's until it is replaced, as `docs/architecture.md` *What a session survives* gives.
- No dependency is added. The release's version move is #1566's.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
