# Design: a pane says that it works, and how it ended

The tree as read at `d09214f37`.

Two words carry one meaning through the four files. A **helper** is an agent that a pane's session started itself, in its turn or in the background, as `PaneAgents` of `apps/desktop/src/daemon/pane-agents.ts` holds it on the branch of #2050. A pane is **at work** while its process runs and its session's own turn runs or a helper has not ended.

## Scope

In:

1. **The daemon tells its clients that a helper has not ended** (H1). The value is the one `PaneAgents` holds, and nothing else in the daemon or the window works it out again.
2. **One reading says whether a pane is at work**, in a new module, `apps/desktop/src/shared/pane-at-work.ts`. The line's state, the notices, the close dialog, the tab and the key that refreshes the Changes tab read it (S1, S3, S5, S9, S11), and so does the daemon's own `paneWorks`.
3. **A pane's state is its session's own.** A helper's event moves it in two cases alone, where the helper asks the person and where its start answers the session's own ask to start one (S6, S7, S8). The rule stands in a new module, `apps/desktop/src/daemon/pane-state.ts`, since `apps/desktop/src/daemon/daemon-panes.ts` is past the guide of `scripts/file-sizes.mjs`.
4. **Each press of the window that ends a pane's process says that a helper still works** (S9, S10).
5. **A pane at work carries a mark on its tab** (S5).
6. **A pane whose process ended beside a helper that still worked is offered as one whose work was cut** (S12).
7. **The line a pane ends with, and the sentence of a role session or a usage refresh that ended with no result, name the signal** (S13 to S17). The name and the words stand in a new module, `apps/desktop/src/daemon/process-ends.ts`, which the setup's sentence reads too.

Out:

- **Closing the window, and a plain Quit, ask nothing, since neither ends a helper.** The daemon and its sessions go on, and the window shows the pane at work again when it opens (S4).
- **An update of the app, and the removal of an account, need nothing.** The first replaces a daemon only where it runs nothing, and the second is refused while a pane runs under the account. Both read whether the process runs, and no state.
- **What the daemon holds back while a helper works**, such as the start of a chain, is #2050's.
- **The `exit` message of `apps/desktop/src/shared/protocol.ts` keeps its code alone.** The window draws nothing for it, and the line of item 7 is in the pane's output before it is sent.
- **The other places that read how a program ended** are listed in `frame/grounding.md` *Every place that reads how a program ended*. Each names the signal already, or shows nothing false.

### Cases left out

| The issue's words | Case left out | What the tree gives in it once the work is built | Why it is left out | What handling it would take | Decision |
|---|---|---|---|---|---|
| "A pane whose session's own agent has not ended reads as at work" | An agent of a `claude` session that a person typed into a pane of the kind terminal | The pane reads as every terminal pane does, with no state, and its close asks nothing | The daemon sees no session there: such a session runs under none of Owlery's hooks | A way for a session Owlery did not start to report to the daemon, which would change what Owlery adds to a person's shell | deferred 2026-12-27, #2006: the daemon sees no session there at all, the session's own turn among them, and the pane states nothing false |
| "A pane whose session's own agent has not ended reads as at work" | A command, a monitor or a cloud session the session left in the background | The pane reads finished, and its close asks nothing | The issue is about agents. The set of #2050 leaves commands out, since a development server left running would keep the pane at work for as long as it runs | A second set, with a rule for which commands count | deferred 2026-12-27, nothing owed: the issue asks this of agents, and a development server left running would keep the pane at work for as long as it runs |
| "A press that closes such a pane asks first" | The window of a build before this work beside this daemon | The line reads Working, since the daemon composes it. The tab carries no mark and the close asks nothing | That window's code is shipped | Nothing can be done in this release | deferred 2026-12-27, nothing owed: that window's code is shipped, and it goes with the next start of the app |
| "reads as at work, in the inbox" | A work item with two live panes that report a state, where the older one is at work and the newer one is not | The line gives the newer pane's state, as it does today for an older pane whose own turn runs. The older pane's tab carries the mark, and its close asks | The line reads one pane, the newest, for its state, its words and what a press opens. That choice is wider than a helper and stands for every state | A rule for which of several panes a line speaks for, with its words and its press, in the line, the preview and the notices | deferred 2026-12-27, #2108: the line reads one pane for every state, and which pane it speaks for is a rule of its own |
| "The exit line of a pane that a signal ended names the signal." | A shell pane whose foreground program a signal ended, after which the shell exits by itself | The line gives the shell's own exit code, such as 137 | The pane's process is the shell, and it ended by itself. A code of 128 or more can also be a program's own | A guess at what a code means, which would be false for a program that exits with that code | deferred 2026-12-27, nothing owed: the pane's process is the shell, which ended by itself with the code the line gives |

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 the line | Given a pane whose session ended its turn beside a helper, when the lists are sent, then the work item's line is Working and no longer Finished, in the inbox, in the sidebar and in every count made from the lines, unless a rule that comes before a pane at work gives another state | cases of `apps/desktop/test/line-state.test.ts`, and one of the daemon's lists that plays the events of `apps/desktop/test/fixtures/claude-background-agents.json` |
| S2 the end of the work | Given S1, when the helper ends by itself, is stopped, or the pane is closed, then the pane is no longer at work, at the latest once the session has finished a turn after the helper's end. A turn that the person interrupts or that an API error ends is no such turn, since it gives no list of what still runs | cases on the daemon's lists for each of the three ends. The set drops the helper by #2050's rules, `apps/desktop/src/daemon/pane-agents.ts#PaneAgents.told` |
| S3 the notification | Given S1, when the session's turn ends, then no notification says "Finished". It comes once, when the pane stops being at work. A helper that ends while no turn of the session runs counts until the session's next event, for 5 seconds at most, since the session's turn on its report can begin after that end | a case of `apps/desktop/test/view-notifications.test.ts` that compares the lists before, between and after |
| S4 the window closes | Given a helper at work, when the person closes the window or quits Owlery with the plain Quit, then nothing is asked, the helper goes on, and the window shows the pane at work when it opens again | at the base: `apps/desktop/src/daemon/daemon-clients.ts` keeps the daemon while a pane's process runs; the run on the real path |
| S5 the tab | Given a pane at work, then its tab carries the working mark, and its tooltip, its name to a screen reader and its item in "More tabs" say so. A pane that is not at work carries no mark | cases on the words, one case in the built app, and the screenshots |
| S6 a helper's tool call | Given a session that waits for the person or whose turn ended, when a helper calls a tool, then the session's state, its question and its time stay as they were. One start of a helper is excepted: where the session waits for leave to use `Agent`, `Task` or `Skill`, the start answers it, and the session works from then on. The same holds for each event that names an agent the session did not leave, whose end Claude Code can tell with no start before it: that end moves no state, puts nothing at work and ends no other agent's ask | cases of the new state module, one of them with the end of an agent that no event started, and one on the daemon's lists |
| S7 a helper asks the person | Given a helper that asks for a permission or asks a question, then the pane waits for the person with what the helper asks. When the helper goes on or ends, the pane takes back the state, the words and the time the session's own events gave it. A notification that follows the ask changes neither, and one that comes once the ask has ended makes the pane wait until the next event of the session or of a helper. While the ask stands the helper has not ended, so the pane stays at work: its tab keeps the mark, and each act #2050 holds back stays held, with the sentence it has, that a session or an agent it started "is working" | cases of the new state module, and one on the daemon's lists that reads the pane's state beside the held act's sentence |
| S8 the ask is cut | Given S7, when the person interrupts the turn or gives the session its next prompt, then the helper's ask no longer holds the pane. The event a prompt sends where another helper reported back ends no ask | cases of the new state module |
| S9 a press that closes panes | Given a pane at work, when the person closes it by any of the ways that close a pane, alone or with others, then the dialog opens first. For a pane whose session's own turn ended, it says that an agent the session started still works and that the close ends it. For one whose session works, it says what it says today. With no pane at work, it asks nothing, as today | cases of `apps/desktop/test/view-pane.test.ts`; at the base: "asks before a pane whose session is working closes" of `apps/desktop/test/terminal-basics.test.ts` |
| S10 the other presses that end a pane | Given a pane whose session's own turn ended beside a helper, when the dialog of an archive, of a delete, of a repository's removal, of "Restart Daemon…", of "Quit Owlery Completely…" or of an update's restart names the pane, then it says beside the name that an agent of it still works. The dialog that changes the pane's account says that such an agent is cut with the turn | cases of `apps/desktop/test/view-removal.test.ts` and `apps/desktop/test/view-accounts.test.ts` |
| S11 the Changes tab | Given the Changes tab is open, when the pane stops being at work, then the tab reads its source again | a case on `changesKey` |
| S12 the way back | Given a pane whose helper worked when its process ended, however it ended, when the person comes back to it, then the offer and the line a resume prints say that work under way was cut, in words that hold for a turn and for a helper | cases of `apps/desktop/test/daemon-resume.test.ts`, one with the process's end and one with the daemon's |
| S13 a signal | Given a pane whose process a signal ended, then its last line is `[process ended by <NAME>]`, `<NAME>` being the system's name such as `SIGKILL`, or `signal <number>` where the system names none | a case with a real terminal for `SIGHUP` and for `SIGKILL` |
| S14 its own end | Given a pane whose process ended by itself, then its last line is `[process exited with code <N>]`, as today | at the base: "ends a session's output with the exit line" of `apps/desktop/test/daemon-panes-sessions.test.ts` |
| S15 Owlery's end, answered with a code | Given a pane that Owlery ended and that stays listed, as an archived one does, whose program caught the hangup and exited with a code, then its last line is `[process exited with code <N> after Owlery ended it]` | a case with a real terminal and a program that catches the hangup and exits with 0 |
| S16 a role session | Given a role session whose process a signal ended before it gave a result, then its error is `the signal <NAME> ended the session before it gave a result`. One that exited with a code keeps its sentence | a case with a stand-in for the CLI that ends itself by a signal |
| S17 a usage refresh | Given the same of a refresh, then its failure is `The signal <NAME> ended the refresh's session before it gave a result.` | the same |
| S18 an earlier daemon | Given a daemon of a build before this work beside this window, then the window reads the pane by its state alone, as today | a case on the shared reading with the field absent |

## User flow

A person who works in a pane sees on the pane's tab and in the inbox that an agent the session left behind still works, and is asked before a press ends it. The work changes that flow and owes `user-flow.md`.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | `SessionInfo.agentWorks?: true` of `apps/desktop/src/shared/protocol-sessions.ts`, in each list of panes the daemon sends. It stands while the pane's process runs and `PaneAgents.works` is true of the pane, and is absent otherwise, from a kind that reports no state and from a daemon of an earlier build. A list is sent when the pane starts or stops being at work, and no list is owed for a helper that starts or ends while the session's own turn runs. The look the daemon keeps (`apps/desktop/src/daemon/last-look.ts`) holds it, and a kept look that lacks it is read as before | phases 3 and 4; the window; the daemon's notices |

## What the daemon could do beyond the issue

None of these is in the work.

- **Say what the agents are doing.** Claude Code's list of background work holds a description of each agent, so the tab, the line or the close dialog could name the work. It costs a list in place of H1's one value, a cut for the text, and a place in the window.
- **Say how long the agent has worked.** The line shows no age for a pane that is at work by its helper alone. It costs one time kept in the set and sent beside H1.
- **Say what a pane's close would leave uncommitted.** The daemon reads the worktree's changes, so the dialog could give their count. It costs a read at the press, or an older value shown.

## Rule changes

| Rule | Document |
|---|---|
| A pane is at work while its session's turn runs or an agent the session started has not ended, and every reader of the window and the daemon takes that from the one set the daemon keeps. | `docs/architecture.md` and `docs/architecture.ko.md`, *Overall layout*, *전체 구성*, in the rule #2050 adds, "An agent that a pane's session started counts as work until it ends", whose sentence on the state the pane shows no longer holds |
| A pane's state is judged from its session's own events, and an agent of the session moves it only while that agent asks the person, and where its start answers the session's own ask to start one. | The same documents and heading, as a rule beside "A session whose agent asks the person a question is shown as waiting" |
| A line is Working where its pane is at work, and finished where its pane finished its turn and no agent of it works. | `docs/product.md` and `docs/product.ko.md`, *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call*, *바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널*, in the rule "A work item's line takes one state by one rule" |
| A pane at work carries the working mark on its tab. | `docs/design.md` and `docs/design.ko.md`, *Components and their states*, *부분과 그 상태*, in the row "A pane's tab" |
| The close of a pane at work asks first and says whether the session or an agent it started works. | The same documents and heading, in the row "The close dialog of panes" |
| The offer of an ended pane says that work was cut where a turn or an agent was at work at its end. | The same documents and heading, in the row "What an ended pane offers"; and `docs/architecture.md` and `docs/architecture.ko.md`, *What a session survives*, *세션이 견디는 것*, in the rule "A conversation comes back by its session id" |
| A process that a signal ended is said to have been ended by that signal, and never to have exited with a code. | `docs/architecture.md` and `docs/architecture.ko.md`, *What a session survives*, *세션이 견디는 것*, as a rule of its own |

## Statements of a rewritten fact

The searches ran on `d09214f37`. #2050 adds statements to the same documents and code, so the build runs them again once it has taken that work. Those of its statements that this work makes false are R8's.

### R1 from whose events a pane's state is judged

*Scope* item 3 changes it.

```
git grep -n -E "agentStateAfter|judged from its last event|as its last event says|reads only the session's own|세션 자신의 것만" d09214f37 -- docs apps/desktop
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/agent-state.ts` "What a session's agent is doing, judged from its last event" | `rewritten` |
| `apps/desktop/src/shared/protocol-sessions.ts` "What a session's agent is doing, as its last event says" | `rewritten` |
| `apps/desktop/src/daemon/daemon-panes.ts`, its two calls of `agentStateAfter` | `rewritten` |
| `apps/desktop/test/agent-state.test.ts` "agentStateAfter" | `stands`, since what each event of the session's own leaves does not change |
| `docs/architecture.md` *Overall layout* "A turn that ends on an API error leaves its session waiting for the person" and `docs/architecture.ko.md` *전체 구성* | `stands`, since that error of a helper still leaves the session's state alone |

### R2 which panes make a line Working or Finished

*Scope* item 2 changes it.

```
git grep -n -E "pane works|pane finished its turn|칸이 일할|칸이 턴을 마" d09214f37 -- docs apps/desktop/src
git grep -n -E "(pane|session|info)\??\.state (!|=)== \"(working|finished)" d09214f37 -- apps/desktop/src/shared apps/desktop/src/renderer
```

| Statement | The build |
|---|---|
| `apps/desktop/src/shared/line-state.ts` "`working`, `pane`: that pane works", "`finished`, `pane`: that pane finished its turn", and the two reads of `pane?.state` that give them | `rewritten` |
| `apps/desktop/src/shared/notices.ts`, the read in `notificationFor` | `rewritten` |
| `apps/desktop/src/renderer/view/pane.ts`, the read in `closeAsks` | `rewritten` |
| `apps/desktop/src/renderer/view/facts.ts` and `apps/desktop/src/renderer/view/usage.ts` | `stands`, since they read a headless session's state |
| `docs/product.md` *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call* "A work item's line takes one state by one rule" and its Korean edition | `rewritten` |

### R3 when a close of panes asks, and what it says

*Scope* item 4 changes it.

```
git grep -n -E "closeAsks|is working\. Closing|session (among them )?is working, a dialog|session of any of them is working" d09214f37 -- docs apps/desktop
```

| Statement | The build |
|---|---|
| `apps/desktop/src/renderer/view/pane.ts` "Whether a pane's close asks the person first" and "What the dialog that asks before a close of panes says" | `rewritten` |
| `apps/desktop/src/renderer/tabs.ts` "Closes panes of one work item" | `rewritten` |
| `apps/desktop/src/renderer/view/stage.ts`, the descriptions of "Close Pane", "Close Other Panes" and "Close Panes to the Right" | `rewritten` |
| `docs/design.md` *Components and their states* "The close dialog of panes" and `docs/design.ko.md` *부분과 그 상태* "칸을 닫는 대화 상자" | `rewritten` |
| `apps/desktop/test/view-pane.test.ts`, `apps/desktop/test/pane-tabs.test.ts` and `apps/desktop/test/terminal-basics.test.ts`, on a session that works | `stands`, since that sentence does not change |

### R4 what is said of a process that ended

*Scope* item 7 changes it.

```
git grep -n -E "process exited with code|type: \"exit\"; id|exit line|session exited with code|exitCode: code|exits? code then reads 0" d09214f37 -- docs apps/desktop
git grep -n -E "type: \"exit\"; exitCode|ended by a signal has no code|signalEnded" d09214f37 -- apps/desktop/src
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/daemon-panes.ts` "process exited with code" | `rewritten` |
| `apps/desktop/src/daemon/daemon-panes.ts` "Ends the setup of a work item at the exit of its pane's process" | `stands`: the code the terminal gives for a signal is still 0, and the setup keeps the signal in `failure` |
| `apps/desktop/src/daemon/daemon-role-sessions.ts` "the session exited with code" and `apps/desktop/src/daemon/daemon-accounts.ts` "The refresh's session exited with code" | `rewritten` |
| `apps/desktop/src/daemon/adapters/adapter.ts`, the event `exit`, and `apps/desktop/src/daemon/adapters/claude.ts` "A process ended by a signal has no code" | `rewritten` |
| `apps/desktop/src/daemon/worktree-setup.ts` "The sentence of a setup whose command's process a signal ended" | `rewritten`: it takes the name from the new module, and its sentence stays |
| `apps/desktop/src/shared/protocol.ts`, the message `exit` | `stands`, and its comment says that the code of a signalled process says nothing |
| `apps/desktop/src/daemon/adapters/claude-accounts.ts` and `apps/desktop/src/daemon/gate.ts` | `stands`, since each hands a null code on and says no code for it |
| the cases that hold a code the process gave itself, under `apps/desktop/test` | `stands` |

### R5 when a pane's work counts as cut

*Scope* item 6 changes it.

```
git grep -n -E "agent was working|CUT_TURN_LINE|middle of a turn|turn under way is cut|cut turn|turn that was under way|에이전트가 일하던|끊긴 턴" d09214f37 -- docs apps/desktop
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/daemon-resume.ts` "The line a resumed pane prints first", the line itself, and "cut turn's line first where the agent was working" | `rewritten` |
| `apps/desktop/src/daemon/pane-records.ts` "whether its agent was working at its last event" and `apps/desktop/src/daemon/conversation-start.ts` "Whether the pane's record says its agent was working" | `rewritten` |
| `apps/desktop/src/renderer/view/pane.ts` "The pane's process ended in the middle of a turn" and its case in `apps/desktop/test/view-pane.test.ts` | `rewritten` |
| `apps/desktop/src/renderer/view/accounts.ts` "A turn under way is cut", `apps/desktop/src/renderer/tabs.ts` "Opens the dialog that changes a running pane's account", and the case in `apps/desktop/test/view-accounts.test.ts` | `rewritten` |
| `docs/design.md` *Components and their states* "What an ended pane offers" and its Korean row | `rewritten` |
| `docs/architecture.md` *What a session survives* "A conversation comes back by its session id" and its Korean edition | `rewritten` |
| `docs/architecture.md` *What a session survives* "An update of the app ends no session" and its Korean edition | `stands`, since it says why a daemon that runs something is kept |
| `docs/architecture.md` *Authentication of the Claude adapter* "A person changes the account of a Claude Code pane that runs", and its Korean edition | `stands`: a turn is still cut, and the window says the rest |
| `apps/desktop/src/shared/protocol.ts`, the comment of `changeAccount` | `stands`, for the same reason |
| `apps/desktop/test/daemon-resume.test.ts`, `apps/desktop/test/conversation-start.test.ts`, `apps/desktop/test/screenshots-app.ts`, `apps/desktop/test/screenshots.ts` and `apps/desktop/test/turn-bounds-path.test.ts` | `stands`, since a turn cut at the end stays one |

### R6 how a dialog names the panes it ends

*Scope* item 4 changes it.

```
git grep -n -E "runningIn|runningSessions|daemonEnding|first name the running sessions" d09214f37 -- docs apps/desktop
```

| Statement | The build |
|---|---|
| `apps/desktop/src/renderer/view/removal.ts` "The sessions of one work item that run or wait", and the lists made from it | `rewritten` |
| `apps/desktop/src/renderer/removal.ts`, `apps/desktop/src/renderer/update.ts` and `apps/desktop/src/renderer/view/update.ts` | `stands`, since they draw the names they are given |
| `docs/architecture.md` *Overall layout* "A person stops the daemon from the app's menu" | `stands`, since the dialogs still name the running sessions first |
| `apps/desktop/src/daemon/daemon-work-items.ts`, its own `runningIn` | `stands`, since it lists what the act ends and says nothing |
| the cases of `apps/desktop/test/view-removal.test.ts` and `apps/desktop/test/view-accounts.test.ts` | `stands`, since a pane with no helper keeps its name alone |

### R7 what a pane's tab shows and says

*Scope* item 5 changes it.

```
git grep -n -E "tabSays|A pane's tab \||터미널 칸의 탭 \|" d09214f37 -- docs apps/desktop
```

| Statement | The build |
|---|---|
| `apps/desktop/src/renderer/view/stage.ts` "What a pane's tab says to a pointer" and its callers in `apps/desktop/src/renderer/tabs.ts` and `apps/desktop/src/renderer/view/tab-strip.ts` | `rewritten` |
| `docs/design.md` *Components and their states* "A pane's tab" and `docs/design.ko.md` *부분과 그 상태* "터미널 칸의 탭" | `rewritten` |
| `apps/desktop/test/view-stage.test.ts` "tabSays", on a pane that is not at work | `stands` |

### R8 what a pane shows beside an agent its session left

*Scope* items 1 and 2 change it. #2050 adds these statements, so the searches ran on its branch, on 2026-12-27, and the build runs them in its own tree once that work is in it.

```
git grep -n -i -E "(reads?|shows?|shown|listed) (as )?finished|finished (meanwhile|before)|state the pane shows|change of the pane's state|끝난 것으로 보" -- docs apps/desktop/src apps/desktop/test
git grep -n -i -E "next tool call" -- docs apps/desktop/src apps/desktop/test
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/chain-start-refusal.ts` "Why no chain starts for a work item while an agent that a pane's session of it started has not ended" | `rewritten`: "the session's own turn can have ended meanwhile" stands in place of "the pane can read finished meanwhile" |
| `apps/desktop/src/daemon/pane-agents.ts` "The agents that a pane's session started itself" | `rewritten`: "the session's state is then finished" stands in place of "the pane then reads finished". Its words on an agent's next tool call stand, since they speak of the set |
| `docs/architecture.md` *Overall layout* "An agent that a pane's session started counts as work until it ends" and its Korean edition, in "The pane then reads finished until the agent's next tool call" and in "The state the pane shows does not change with this" | `rewritten` |
| `apps/desktop/test/daemon-pane-agents.test.ts` "is let go in the event of the agent's own end, where the pane read finished before it" | `rewritten`: the name of the case says it of the session's state |
| `apps/desktop/test/chain-handover-pane.test.ts` "with no change of the pane's state" and "The pane was finished before the agent's end and stays so" | `rewritten`, in the same way |
| `apps/desktop/test/pane-agents.test.ts` "counts an agent whose start was not told from its next tool call" | `stands`, since it speaks of the set |
| the other statements the first search prints, on a stage, a build, an inspection, a pull request or a line with no agent beside it | `stands`, since none speaks of an agent a session left |

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The sentence that a pane's shown state does not change with its agents, so a pane can read finished while its agent counts, which #2050 adds | `docs/architecture.md` *Overall layout* and `docs/architecture.ko.md` *전체 구성* | The first row of `## Rule changes`. The build finds it once #2050's work is in the branch |
| The words that a pane reads finished while an agent of its session works, in two comments that #2050 adds | `apps/desktop/src/daemon/chain-start-refusal.ts` and `apps/desktop/src/daemon/pane-agents.ts` | The words R8 gives for each |
| A code of 1 made up for a process that a signal ended | `apps/desktop/src/daemon/adapters/claude.ts`, where its event `exit` is told | The signal's name on the event (S16, S17) |

Framed 2026-12-27 by framer, before the build.
