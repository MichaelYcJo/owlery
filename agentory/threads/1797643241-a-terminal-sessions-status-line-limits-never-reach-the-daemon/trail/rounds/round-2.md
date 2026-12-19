# Review round 2: 1797643241-a-terminal-sessions-status-line-limits-never-reach-the-daemon

```aicd
target: 260536419, fixes d3b47272e..260536419
```

This is a verifying round. Its range holds the merge `7006ad65a` of `origin/release/v0.11.0` at `581a65dd1`. So the round reviewed the branch's own commits of the range, `285a3bc97`, `c54a5f8df` and `260536419`, and the merge's resolution. `git show --cc 7006ad65a` prints no hunk, so the merge resolved nothing by hand. Of the files this work item's diff changes, the merge brought in other work only in `docs/aicd.md` and `docs/aicd.ko.md`, in paragraphs this work does not touch. The base has not moved since the merge: `origin/release/v0.11.0` and the merge base are both `581a65dd1`.

Facts carried rather than re-established: the window of round 1's finding 1, which its probe `test_tmp_nc_end.mjs` timed, was not timed again. The fix pass's account of the breaks it ran, each red, is read as a claim, and the round ran one break of its own where no claim reached the seam (`## Probes`). Round 1's rows of `## Not judged` are carried as coordinates and stand below. `<scratch>` below is this round's scratch directory, outside the repository.

## Findings

### 1. The frame's two `add` operations of `## Rule changes` no longer state the paragraph the docs hold, so the settle would write the old paragraph again

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1797643241-a-terminal-sessions-status-line-limits-never-reach-the-daemon/frame/design.md:151`, `agentory/threads/1797643241-a-terminal-sessions-status-line-limits-never-reach-the-daemon/frame/design.md:156`
evidence: executed `git grep -n -F "with no status. The daemon keeps a window's value only where" -- .` and `git grep -n -F "상태는 없습니다. 데몬은 구간의 값이" -- .` at the target; read `docs/architecture.md:200`, `docs/architecture.ko.md:200`, the plugin's `skills/settle/scripts/settle.py` help of `--draft`, the plugin's `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*
```

Why it matters: the fix of round 1's finding 1 put one new sentence into the middle of the paragraph that `docs/architecture.md` *Reading usage limits* adds. It did the same in the Korean edition. The sentence is "Each send names the account the pane's process was launched under, and the daemon keeps nothing from a send whose account is no longer the pane's, as the last send of a process that a change of the pane's account ended can arrive after the change." The Korean one is "보낼 때마다 칸의 프로세스가 어느 계정으로 떴는지를 함께 보내고, 데몬은 그 계정이 이제 칸의 계정이 아닌 값은 간직하지 않습니다. 칸의 계정을 바꾸면 옛 프로세스가 끝나는데, 그 프로세스가 마지막으로 보낸 값은 바뀐 뒤에 도착할 수 있기 때문입니다." The frame's `add` operations at `frame/design.md:151` and `:156` still state the paragraph without it.

The settle reads `## Rule changes` and no correction row (`skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*). Its `--draft` writes "every operation of the released designs that the policy root does not hold". The policy root no longer holds either `to` as written. Each search above printed only the frame's own line: `frame/design.md:151` for the English edition and `frame/design.md:156` for the Korean one. So a settle of the release would add the frame's paragraph again at the end of each section. The section would then hold the paragraph twice, and one copy would lack the account rule. The same cell of `frame/plan.md` *Phases* tells the inspector to read that `docs/architecture.md` "holds the `to` of each operation of `## Rule changes`". At the target it does not. The searches are on the fact's words, so they are a sample. They found no other statement of the paragraph outside `docs/` and the frame.

The fix rewrites both `to` values in place, and the orchestrator adds a correction row for the decision, as `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives both. In each `to`, the sentence goes between the sentence that ends "with no status." (Korean: "상태는 없습니다.") and the sentence that opens "The daemon keeps a window's value only where" (Korean: "데몬은 구간의 값이").

```text
frame/design.md:151, inside the `to` of the `add` on docs/architecture.md, after "...and its reset time in milliseconds, with no status.":
Each send names the account the pane's process was launched under, and the daemon keeps nothing from a send whose account is no longer the pane's, as the last send of a process that a change of the pane's account ended can arrive after the change.

frame/design.md:156, inside the `to` of the `add` on docs/architecture.ko.md, after "...다시 채워지는 시각은 밀리초로 들어가고, 상태는 없습니다.":
보낼 때마다 칸의 프로세스가 어느 계정으로 떴는지를 함께 보내고, 데몬은 그 계정이 이제 칸의 계정이 아닌 값은 간직하지 않습니다. 칸의 계정을 바꾸면 옛 프로세스가 끝나는데, 그 프로세스가 마지막으로 보낸 값은 바뀐 뒤에 도착할 수 있기 때문입니다.

frame/plan.md *Judgments of the run*, a row whose Judgment cell opens:
Which frame statement this corrects: `frame/design.md` *Rule changes*, the `add` operations on `docs/architecture.md` and `docs/architecture.ko.md` section *Reading usage limits* / *사용량 읽기*. Each `to` holds, after the sentence on the value's form, the sentence that each send names the account the pane's process was launched under and the daemon keeps nothing from a send whose account is no longer the pane's (round 1 finding 1, fixed 285a3bc97).
```

```aicd
verdict: fixed e03912452
location: `agentory/threads/1797643241-a-terminal-sessions-status-line-limits-never-reach-the-daemon/frame/design.md`, `agentory/threads/1797643241-a-terminal-sessions-status-line-limits-never-reach-the-daemon/frame/plan.md`
answer: The finding holds. Both `to` lines are rewritten in place to the paragraph `docs/architecture.md:200` and `docs/architecture.ko.md:200` hold, the round's sentence inserted where it said and nothing else changed (`git diff --word-diff`), and each `to` is found in its document whole (`grep -c -F`: 1 each). `frame/plan.md` *Judgments of the run* carries the correction row. The change is to the work item's records alone.
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: a status line send now names the account its pane's process was launched under, and `StatusLinesSubject.take` keeps nothing where the pane's account now differs from it (`apps/desktop/src/daemon/daemon-status-lines.ts:51`). The round read the account along the whole wire. `PanesSubject.paneStart` takes the account and derives the folders from that same account (`apps/desktop/src/daemon/daemon-panes.ts:584-586`). Both callers give it: the start gives `accountId` (`:610`), and `relaunch` gives `to` (`:475`) after it sets `info.accountId` to `to` (`:467`). The resume of a pane also starts through `relaunch` (`daemon-resume.ts:238`). `paneCommands` puts the account in `OWLERY_STATUS_LINE_ACCOUNT` only for a pane whose person's command the daemon read (`hooks.ts:259`). `withoutPaneVariables` drops it (`hooks.ts:191`). The command sends it on the first line (`claude-status-line.ts:46`). `statusLineOf` reads it, and an empty field reads as null (`claude-status-line.ts:101-112`). The listener (`hooks.ts:398`), `main.ts:121`, `Daemon.statusLine` and `take` carry it. The old process's send that lands after `relaunch` names the old account, so it is dropped. That holds the stages too, since the drop comes before `paneLimit`. The close's list of what the replaced reading of the first line handled holds: the form without the account is refused, and each other input is held by the case of `statusLineOf` (`apps/desktop/test/claude-status-line.test.ts:167-171`). The case of the race, `daemon-status-lines.test.ts:96`, puts the subject in the state `relaunch` leaves and hands it the old process's send, so it opens the window at the unit that holds the guard. The fix pass names no break of the account `relaunch` gives, and the round broke it. With `to` written as `null`, the account-change case of `daemon-panes-claude.test.ts` failed, since the folders now come from the same argument (`## Probes`). The case for a pane that runs under no account now calls `take` with null for a pane listed under null (`daemon-status-lines.test.ts:110`), so that case still holds the guard `accountId === null`.

```aicd
confirms: round-1#2
```
What holds: the case of `apps/desktop/test/role-bundle-app.test.ts:212` now gives the built daemon user settings that name `printf person`. It waits until the accounts name System default's conversations (`:245`). `conversationsOf` is non-null only once `foldersOf` knows the config folder (`apps/desktop/src/daemon/daemon-accounts.ts:181-188`), so the pane launches after the lookup has answered. It then expects `claude-hooks-status-line.json`, the person's command and System default's account in the pane's environment. The round ran round 1's break of `main.ts` again (`## Probes`).

What matched: whether the change still does what the issue asks. The fix keeps both *Done when* items. The send still runs in the background, and the person's command still runs after it with the same JSON (`apps/desktop/src/daemon/adapters/claude-status-line.ts:46-47`). The change of the first line touches nothing the person sees. `docs/architecture.md:200` and `docs/architecture.ko.md:200` state the account rule (read).

What matched: whether what worked before still works. A hook event is still read first. Only text that is no hook event goes to `statusLineOf` (`hooks.ts:397`). A shell pane gets no `OWLERY_STATUS_LINE_ACCOUNT`, and neither does a Claude Code pane that takes `claude-hooks.json` (`hooks.ts:259`, held by `claude-status-line.test.ts:153-160`). The account change still launches under the new account's folders, which the round's break of `relaunch` showed: the case reads them (read and executed).

What matched: whether the tests protect the fix. The seams the fix diff touches are these, listed from the diff. `paneCommands` and the command meet at the variable. The command and `statusLineOf` meet at the first line. The hook server, `main.ts`, `Daemon.statusLine` and `take` meet along the listener. `paneStart` meets the launch at the start and at `relaunch`. `PANE_VARIABLES` and `withoutPaneVariables` meet at the key. The fix pass's close claims each break red but the one at `relaunch`, and the round's break there was red (`## Probes`).

One subject: `apps/desktop/src/daemon/daemon-panes.ts` grew from 831 to 834 lines in the fix range, by `paneStart` taking the pane's account and reading the folders from it, so the file still holds the panes' launch and lifetime alone (executed: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.11.0`, which named this file alone, 834 lines against 824 at the merge base).

The case candidates, from `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.11.0` run from the repository's top (executed). It printed the two lines round 1 judged, and the fix range changed only the start each case builds:

- `gated apps/desktop/test/pane-status-line.test.ts:104`, the group held by `describe.skipIf(!RUN)`: it stands. The script `pane:status-line` of `apps/desktop/package.json` sets `OWLERY_PANE_STATUS_LINE`, and *Scope* item 5 places the group there. The fix gave its start the account of the handed folder (`:149`), the account the case's subject lists for pane 1 (`:97`).
- `gated apps/desktop/test/pane-status-line.test.ts:185`, the real login case held by `it.skipIf(ACCOUNT === "")`: it stands. It is the person's run of row S15 and `frame/questions.md` Q2, which `gaps.md` *Not verified* names with its command. The fix gave its start the same account (`:196`).

## Nits

| What differs | Location |
|---|---|
| The wire's bullet still states the first line as `status-line <pane id>`. The section also still names, as a limit the build left, the race that `285a3bc97` closed. The orchestrator corrects both. | `agentory/threads/1797643241-a-terminal-sessions-status-line-limits-never-reach-the-daemon/trail/phases/phase-1.md` *What this phase found* |
| It says a Claude Code pane's environment gains "a variable that carries the person's status line command". Since `285a3bc97` the pane also gains `OWLERY_STATUS_LINE_ACCOUNT`, which a daemon started in the pane does not hand on. `agentic pr-body` copies this section into the body. | `agentory/threads/1797643241-a-terminal-sessions-status-line-limits-never-reach-the-daemon/frame/plan.md` *Operational impact* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Carried from round 1: where Claude Code reads the shared project and project local settings of a pane opened in a git worktree. The fix range does not touch `personsStatusLine`. | `apps/desktop/src/daemon/adapters/claude-status-line.ts:90-97` | the orchestrator, by a run of `pnpm run pane:status-line` with the pane opened in a worktree, or by adding the worktree to the person's run of Q2 |
| Carried from round 1: whether the process the case *the built app's notice of an old CLI* found left after the app stopped comes from this change. | `apps/desktop/test/role-bundle-app.test.ts`, the case *the built app's notice of an old CLI* | the orchestrator, by the broad run, which names the file where it fails again |
| The suite, the lint and the typecheck over the tree. They are the broad run's, so this round ran none of them. The fix pass labels the suite `unverified`, and that label is honest. | the tree at `260536419` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `agentic mutate apps/desktop/src/daemon/daemon-panes.ts --replace "this.paneStart(info.workItemId, session.cwd, false, to)" "this.paneStart(info.workItemId, session.cwd, false, null)" --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-panes-claude.test.ts -t 'changes a running Claude Code pane'" --cwd apps/desktop --timeout 1500 --out <scratch>/break-relaunch` | `red`, exit 1 from the cases, in 190.1 s. The case *changes a running Claude Code pane's account* failed at `daemon-panes-claude.test.ts:328`: the new process launched with no `CLAUDE_CONFIG_DIR`, where the case expects the new account's folder. The worktree's `git status --porcelain` printed nothing afterwards. |
| Round 1's finding 2 line, run again: `agentic mutate apps/desktop/src/daemon/main.ts --replace "carriedIn(carried), runner, statusLineFile)" "carriedIn(carried), runner)" --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/role-bundle-app.test.ts test/daemon-files-app.test.ts -t 'Claude Code pane on the Owl Chain\|opens a pane through the copy'" --cwd apps/desktop --timeout 1500 --out <scratch>/break-main-2` | `red`, exit 1 from the cases, in 74.6 s, where round 1 printed `SURVIVED`. The case of `role-bundle-app.test.ts` failed at `:252`: the pane took `claude-hooks.json`, and its environment held `status=unset account=unset`. The case of `daemon-files-app.test.ts` passed, as the close says it keeps its settings that hold no JSON. The suite's global setup had built `apps/desktop/dist/` from the mutant, so the round rebuilt it from the tree with `node build.mjs dist` in `apps/desktop`, exit 0, and read that `dist/daemon.js` hands `paneCommands` the `statusLineFile` again. |
