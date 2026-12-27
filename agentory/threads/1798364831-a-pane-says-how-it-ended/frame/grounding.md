# Grounding: a pane says that it works, and how it ended

Unless a row names another tree, a fact was read at the commit `frame/design.md` names. "The branch of #2050" is that work's branch as it stood on 2026-12-27, before its merge.

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/product.md` *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call*, "A work item's line takes one state by one rule, and the daemon sends it": a wait for the person first, then work from any source, then what the branch gives, then a pane that finished | A pane at work by its helper stands with work, after a wait for the person. The daemon composes the state, so the inbox, the sidebar and the counts follow with no rule of their own |
| `docs/architecture.md` *Overall layout*, "A session whose agent asks the person a question is shown as waiting" | A helper's ask still shows the pane as waiting |
| `docs/architecture.md` *Overall layout*, "A person stops the daemon from the app's menu": a plain Quit leaves the daemon and its sessions running | Closing the window and a plain Quit end no helper and ask nothing |
| `docs/architecture.md` *What a session survives*, "An update of the app ends no session": the window reads a field the daemon does not send as a feature that is off | H1 is optional, and its absence reads as no helper |
| `docs/architecture.md` *Rules that keep it portable* | The window reads H1 and never a kind of pane or a hook |
| `docs/architecture.md` *Overall layout*, on files' sizes, with the numbers in `scripts/file-sizes.mjs` | The state's rule and the words of a process's end each take a module of their own |
| `docs/design.md` *A pull request that changes the window carries its screenshots* | The tab's mark owes shots |

## Facts

What produces the symptom of #2076:

- **A pane's state is one value, judged from the last event of anyone in the pane.** `apps/desktop/src/daemon/daemon-panes.ts` hands every event to `apps/desktop/src/daemon/agent-state.ts`, a helper's among them. So the session's `Stop` gives finished while a helper works, the helper's next tool call gives working again, and nothing the daemon sends says that a helper stands.
- **The same rule hides a wait.** A helper's tool call after the session asked the person moves the pane from waiting to working and drops the question from the lists. This was read in the code and not run.
- **#2050 gives the daemon the missing fact.** On its branch, `apps/desktop/src/daemon/pane-agents.ts` holds the helpers of each pane that have not ended, and `works` answers for one pane. The start of a chain, the keep-awake hold and the count at the daemon's stop read it. The lists carry none of it, and its frame hands the window's side to #2076.
- **#2050's daemon sends the lists again where a pane's work changes and its state does not**, which is what H1 needs.
- **An end of a helper is followed by an event or a turn of the session.** #2050's `frame/questions.md`, Q1, holds the run that showed it, with Claude Code 2.1.341. Printed in order, the recorded events of that run show, for a helper that ends by itself, the session's prompt, the helper's `SubagentStop` and the session's `Stop` with an empty list.
- **A line reads the newest live pane that reports a state, and no other** (`lineSession` of `apps/desktop/src/shared/line-state.ts`).
- **Claude Code can tell the end of an agent the session did not leave.** The orchestrator's run of #2050 in the built app met a `SubagentStop` for such an agent, and that work's `frame/plan.md`, *Judgments of the run*, records one with an empty `agent_type` that no event started. In #2050's code such an end changes nothing: the hook gives no state, and the set drops an id it does not hold (`apps/desktop/src/daemon/agent-events.ts`, `apps/desktop/src/daemon/pane-agents.ts`). So the rule of the state reads whether an event names an agent, and never whether the set holds it, and an ask ends at an event of the agent that asked.
- **The acts #2050 holds back read the set and no state**, so an agent that asks the person holds them too. A session that itself waits for the person holds none of them.
- **The tab shows no state at all**: `apps/desktop/src/renderer/tabs.ts` draws a label, an account, a colour and a close mark. The issue's "finished" on the tab is the absence of anything else.
- **Every way that closes panes goes through `closePanes`** of `apps/desktop/src/renderer/tabs.ts`, which asks where `closeAsks` of `apps/desktop/src/renderer/view/pane.ts` holds: the "×", ⌘W, the pane's menu and the tab's menu.
- **The dialogs of an archive, a delete, a repository's removal, the daemon's restart, the complete quit and an update's restart name each running pane whatever its state**, through one function of `apps/desktop/src/renderer/view/removal.ts`. None says that the pane works.
- **On macOS the window's close hides it** (`apps/desktop/src/main/main.ts`), and the daemon stays while a pane's process runs (`apps/desktop/src/daemon/daemon-clients.ts`).
- **A notification says "Finished" when a session's state becomes finished** (`apps/desktop/src/shared/notices.ts`), so it is told at the `Stop` that leaves a helper at work, and again after the helper's next tool call and the next `Stop`.
- **The record a resume reads says the agent worked only where the state is working** (`apps/desktop/src/daemon/daemon-resume.ts`), and the exit writes it after #2050's set has dropped the pane.
- **The look keeps the fields of a pane that it names** (`apps/desktop/src/daemon/last-look.ts`), so H1 has to be named there. `apps/desktop/src/renderer/view/diff.ts` refreshes the Changes tab by each pane's state and its time alone.

What produces the symptom of #1843:

- **The exit handler of `apps/desktop/src/daemon/daemon-panes.ts` is given the code and the signal, and prints the code alone.**
- **The terminal library gives code 0 beside a signal, and a program that catches the hangup gives its own code and no signal.** Executed 2026-12-27 on macOS as `node test_tmp_exit.cjs <node-pty of the app>`, a script in the framer's scratch directory that started each program in a terminal and ended it:

| Program and how it ended | Code | Signal |
|---|---|---|
| `/bin/sh -c "sleep 30"`, `bash -l`, a plain `node`: ended as Owlery ends a pane | 0 | 1, `SIGHUP` |
| `zsh -l` with nothing running: ended as Owlery ends a pane | 1 | 0 |
| a `node` that catches the hangup and exits with 0: ended as Owlery ends a pane | 0 | 0 |
| a program ended by `SIGKILL`, and one by `SIGTERM` | 0 | 9, and 15 |
| `/bin/sh` whose child was ended by `SIGKILL` | 137 | 0 |
| a program that exits with 0, and one with 3 | 0, and 3 | 0 |

- **So the signal alone does not hold the issue's first case.** A pane an archive ended whose program catches the hangup would still read "exited with code 0". `session.ended` of `apps/desktop/src/daemon/daemon-panes.ts` says that Owlery ended the pane. Whether Claude Code itself catches the hangup was not run; both answers are held by S13 and S15.
- **A change of a pane's account prints no exit line**: the handler returns before it.
- **The CLI's adapter gives code 1 for a process with no code** (`apps/desktop/src/daemon/adapters/claude.ts`), so a role session or a refresh that a signal ended is said to have "exited with code 1".

### Every place that reads how a program ended

The list was made from each listener the daemon, the app's main process and the terminal put on a process's end, with each sentence that says a code:

```
git grep -n -w "onExit" d09214f37 -- apps/desktop/src
git grep -n -E "\.(on|once)\(\"(exit|close)\"" d09214f37 -- apps/desktop/src
git grep -n -E "exited with (code )?\$\{|ended with \$\{" d09214f37 -- apps/desktop/src
```

A program run through `execFile` hands its end to a callback, and the third search finds it only where a sentence says its code.

| Who reads it | Is the signal lost? |
|---|---|
| A pane's exit line, `apps/desktop/src/daemon/daemon-panes.ts` | Yes, and what it says is false. *Scope* item 7 |
| The message `exit` of `apps/desktop/src/shared/protocol.ts` | Yes, and nobody reads the code. Out by *Scope* |
| A role session, which is a stage of the chain or a judgment, `apps/desktop/src/daemon/daemon-role-sessions.ts` | Yes, and what it says is false. *Scope* item 7 |
| A refresh of usage, `apps/desktop/src/daemon/daemon-accounts.ts` | Yes, and what it says is false. *Scope* item 7 |
| The setup command in its pane, `apps/desktop/src/daemon/worktree-setup.ts`, and in a ready worktree, `apps/desktop/src/daemon/ready-setup-run.ts` | No: "The setup command was ended by SIGTERM." |
| The broad gate and each other check, `apps/desktop/src/daemon/gate.ts` and `apps/desktop/src/daemon/gate-outcome.ts` | No |
| The sentence about an earlier run of the gate, `apps/desktop/src/daemon/chain/says.ts` | No |
| A heavy command of a pane, `apps/desktop/src/daemon/chain-command-own-ends.ts` | No: it hands on 128 and the signal's number, as a shell does |
| `gh`, `apps/desktop/src/daemon/github.ts`; a push by hand, `apps/desktop/src/daemon/hand-push.ts`; the person's program for notices, `apps/desktop/src/daemon/notifier.ts`; the daemon at its start, `apps/desktop/src/main/daemon-client.ts`; a snapshot's git, `apps/desktop/src/daemon/worktree-snapshot.ts` | No |
| The run that lists tests, `apps/desktop/src/daemon/build-stages.ts`, and the CLI's account commands, `apps/desktop/src/daemon/adapters/claude-accounts.ts` | The name is lost, and nothing false is said: "it was ended before it exited", "did not finish" |
| The daemon's other runs of git: `apps/desktop/src/daemon/hand-commit.ts`, `apps/desktop/src/daemon/hand-save.ts`, `apps/desktop/src/daemon/take-base.ts`, `apps/desktop/src/daemon/merge-tree.ts`, `apps/desktop/src/daemon/worktree-bases.ts`, `apps/desktop/src/daemon/included-paths.ts`, `apps/desktop/src/daemon/worktree-archive.ts` | The name is lost where another program ended git by a signal and git printed nothing: "exited with code null". It is no false code, and an end that Owlery made at a limit says so. Handed back, and not taken |
| `caffeinate`, `apps/desktop/src/daemon/keep-awake.ts`, and the copy of a path, `apps/desktop/src/daemon/worktree-setup.ts` | Nothing is said of the end |

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| A fourth state of a pane, such as `background` | A window of an earlier build knows three states and draws the pane wrongly, and every reader of a state needs an answer for the fourth | A field beside the state leaves the three as they are |
| The daemon sends `working` as the pane's state while a helper works | The person can no longer be told that the session's own turn ended, the words of that turn's end are lost, and the interruption's watch follows a session that is at rest | The state stays the session's own |
| The window works out a helper from the hook events it is sent | It would be a second reading beside `PaneAgents`, and a window opened after the helper began would not know of it | The daemon holds the fact and outlives the window |
| Leave the state's rule alone, and set H1 beside it | A helper's tool call still hides the session's open question, and a pane reads working after an interruption because of a helper's call | It is the fix of the symptom alone: the state's rule is what produces both |
| Drop a helper's events altogether | A helper that asks for a permission waits, and nobody is told | The ask is the one event of a helper that the person has to see |
| A mark only on a tab whose session's turn ended beside a helper | A tab with no mark would then mean either at rest or in its own turn | The mark says "at work", whoever works |
| Words in the tab's tooltip alone | The person sees nothing until the pointer rests on the tab | "On the tab" is read at a glance |
| Give the exit line the signal and nothing for Owlery's own end | An archived pane whose program caught the hangup still reads "exited with code 0", which is the issue's first case | S15 |
| The line says "ended by Owlery" in place of the signal where Owlery ended the pane | The issue asks for the signal's name | S13 holds for every signal |
| Add the signal to the message `exit` | A field that nobody reads | The line is what a person reads |
| A module for no part, with the state's rule and the end's words inside `apps/desktop/src/daemon/daemon-panes.ts` | The file is past the guide of 800 lines today and near its limit once #2050 merges | A module for each |
