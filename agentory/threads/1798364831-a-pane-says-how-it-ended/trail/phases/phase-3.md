# Phase 3: 1798364831-a-pane-says-how-it-ended

## What this phase found

**What a later phase stands on.** `apps/desktop/src/daemon/pane-state.ts#PaneState` holds what one process of a pane left of its state, and `apps/desktop/src/daemon/daemon-panes.ts#PanesSubject.show` writes what it shows into the pane's `SessionInfo`. `PaneState.turnRuns` says that the session's own turn runs, which `SessionInfo.state` does not say while an agent of it asks. An agent's calls no longer give `working`, so `apps/desktop/src/renderer/view/pane.ts#closeAsks` asks nothing beside such an agent until phase 4 reads `paneAtWork` there.

**Departure from S8, read by the proofer: a prompt the session gives itself ends no agent's ask.** S8 has the ask hold the pane no more once "the session's next prompt comes". Claude Code also sends `UserPromptSubmit` where one background agent hands back its report or is stopped, and the session then starts a turn by itself (`apps/desktop/test/fixtures/claude-background-agents.json`). Where another agent asks at that moment, S8 as written would have the pane read at work while that agent waits for the person, for as long as nobody looks. So the ask ends at a prompt the person gives, and a prompt that opens with `<agent-message` or `<task-notification` leaves it (`apps/desktop/src/daemon/agent-events.ts#promptsItself`). Judged against S7, by which the pane waits while the ask stands. The orchestrator folds S8's words.

**Gap filled, read by the proofer: the notification of an ask beside a pane that waits already.** An agent's calls used to turn an interrupted pane back to `working`, so its later ask was told as a new wait. They no longer do, and `apps/desktop/src/shared/notices.ts#notificationFor` told nothing between two lists that both wait. It now tells a wait whose time is later than the one shown before, and nothing where the earlier wait shows again. Judged against S7: the pane waits with what the agent asks, and a person away from the window learns of it by the notification alone.

**Gap filled, read by the proofer: an agent that asks counts as at work, whatever was told of it before.** S7 has the pane stay at work while the ask stands, and #2050's set kept out an agent whose end was told. `AgentsTold` has the value `asks` for a permission request and for a call of the question tool, and the set takes the agent back on it.

**Taken from the row `left to the build`: how the module learns that an agent which asked has ended with no event of its own.** The list at the end of the session's turn tells it, by the rule the set reads: an agent the list does not name asks no more. So does the start of another session in the pane.

**Where several ask at once,** the pane shows the agent that asked first, and an agent's ask before the session's own. The session's own events are kept meanwhile and show once no agent asks.

**The session log is followed while the session's own turn runs,** also where the pane waits for an agent's ask, since an interruption then ends that ask and no hook tells it (S8). `docs/architecture.md` said that the daemon watches it while the pane is working, and both editions are rewritten.

**An event that names no agent, as an earlier Claude Code sends an agent's, is read as the session's own.** The state then follows the last event of anyone, as before this phase: an agent's call turns a finished pane to `working` until the session's next turn ends, and its permission request makes it wait until the next event of anyone. An `agent_id` that is empty or no text is read the same way.

**An older defect mended: the word that a turn was cut stays on a pane whose resume could not start.** `PanesSubject.relaunch` empties the pane's state, and now keeps in `Session.cutBeside` that a turn ran. The row of `gaps.md` *Not done* is out.

**No recording holds an agent that asks.** The cases write the event in the form of Claude Code's hooks reference, and `gaps.md` row 2 names the run that answers it.

**The runs.** `<launcher>` is `node scripts/test-in-electron.mjs`, run in `apps/desktop`, and `<out>` a folder of the phase's scratch directory. They passed over the files of the layers `logic`, `process`, `daemon` and `pty` that name a unit, a field or an event this phase changed or that tell a pane an event, with every file of the panes' own, of the turns' bounds, the session log, the notices and the Mac's sleep, and the tree-wide files such as `test/citations.test.ts` and `test/file-sizes.test.ts`: `<launcher> $(cat <list>)`, 88 files passed and 3 skipped, 1343 cases passed. `<list>` was made by `git grep -lE` for those names over `apps/desktop/test/*.test.ts`. The three skipped are `test/pane-first-start.test.ts`, `test/pane-memory.test.ts` and `test/pane-status-line.test.ts`, which skip themselves in a plain run. After it one comment of `apps/desktop/src/daemon/daemon-panes.ts` changed. `pnpm run typecheck` and `node scripts/documents-check.mjs` passed too. No built-app file ran in this phase. Eleven of them read a changed unit or a pane's events, and phase 4 or the broad gate runs them.

**A departure from the *Verified by* cell,** as in phases 1 and 2: `node apps/desktop/scripts/tests-reading.mjs` prints most of the suite for the changed paths, and the rest of it is left to the broad gate.

**The new cases of a real program passed with that program slowed by 2 seconds,** the stand-in shell of `apps/desktop/test/daemon-resume-cases.ts` and the pane's command in `apps/desktop/test/daemon-pane-agents.test.ts` sleeping 2 s first. The change was taken out again.

**Each new case was seen red by a break of what it holds.** The first call breaks each branch of `apps/desktop/src/daemon/pane-state.ts#PaneState`, the second `apps/desktop/src/daemon/agent-events.ts#agentOf`, `#agentsTold` and `#promptsItself`, the third the ask in `apps/desktop/src/daemon/pane-agents.ts#PaneAgents.told`, and the fourth `apps/desktop/src/shared/notices.ts#notificationFor`:

```
agentic mutate src/daemon/pane-state.ts --timeout 1500 --replace 'if (!this.asks.has(agent)) this.asks.set' 'this.asks.set' --replace 'if (!this.asks.has(agent)) this.asks.set(agent, {' 'if (false) this.asks.set(agent, {' --replace 'else if (hookName !== "Notification") this.asks.delete(agent);' 'else this.asks.delete(agent);' --replace 'else if (hookName !== "Notification") this.asks.delete(agent);' '' --replace 'if (agent === null) this.ownEvent' 'if (agent === null || told?.is !== "asks") this.ownEvent' --replace 'return this.shown !== before;' 'return true;' --replace 'if (told?.is === "turn-ended") for' 'if (false) for' --replace '&& !told.idle.includes(agent)' '' --replace '!told.running.includes(agent) && ' '' --replace 'told?.is === "anew" ||' '' --replace '|| (event === "prompt" && !promptsItself(payload))' '' --replace ' && !promptsItself(payload)' '' --replace 'if (event === "notification" && this.asks.size > 0) return;' '' --replace '    this.asks.clear();<line break>    this.cut = true;' '    this.cut = true;' --replace 'this.cut = true;' '' --replace 'return this.own.state === "working";' 'return this.shown.state === "working";' --tests "<launcher> test/pane-state.test.ts --bail 1" --out <out>
agentic mutate: 16 mutants, 16 red, 0 SURVIVED, 0 with no verdict (33.5s)
```

```
agentic mutate src/daemon/agent-events.ts --timeout 1500 --replace 'return isText(payload.agent_id) ? payload.agent_id : null;' 'return (payload.agent_id as string | undefined) ?? null;' --replace '|| questionsOf(hookName, payload) !== null) return { is: "asks"' ') return { is: "asks"' --replace '["<agent-message", "<task-notification"]' '["<agent-message"]' --replace '["<agent-message", "<task-notification"]' '["<task-notification"]' --tests "<launcher> test/pane-state.test.ts --bail 1" --out <out>
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (6.9s)
```

```
agentic mutate src/daemon/pane-agents.ts --timeout 1500 --replace '        ended.delete(told.agent);<line break>        if (!working' '        if (!working' --replace 'if (!working.has(told.agent)) working.set(told.agent, false);<line break>        return;<line break>      case "outlives' 'return;<line break>      case "outlives' --tests "<launcher> test/pane-agents.test.ts --bail 1" --out <out>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (4.0s)
```

```
agentic mutate src/shared/notices.ts --timeout 1500 --replace '&& !asksAnew)' ')' --replace '(session.stateSince ?? 0) > (previous?.stateSince ?? 0)' '(session.stateSince ?? 0) !== (previous?.stateSince ?? 0)' --replace 'tells === "waiting" && (session' '(session' --tests "<launcher> test/view-notifications.test.ts --bail 1" --out <out>
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (5.8s)
```

The next calls break the seams of `apps/desktop/src/daemon/daemon-panes.ts`: the event of an agent after the pane's end, the follow of the session log, the lists sent at a change, the interruption and what the set is told; then what `#PanesSubject.relaunch` keeps and empties; then the silent start. The second mutant of the first call survived, and "wait with the interruption's text and no agent at work" of `apps/desktop/test/daemon-pane-agents.test.ts` then gained a call of the session's own beside the ask, which the last call shows red:

```
agentic mutate src/daemon/daemon-panes.ts --timeout 3000 --replace 'if (!own && !info.alive) return undefined;' '' --replace 'if (session.state.turnRuns) this.followLog' 'if (info.state === "working") this.followLog' --replace '    if (own && event) {' '    if (event) {' --replace 'if (moved) this.show(session);<line break>    else if' 'if' --replace '    session.state.interrupted(this.now());<line break>' '' --replace 'if (told !== undefined) this.paneAgents.told(info.id, told);' '' --tests "<launcher> test/daemon-pane-agents.test.ts --bail 1 -t '#2076'" --out <out>
agentic mutate: 6 mutants, 5 red, 1 SURVIVED, 0 with no verdict (1160.7s)
```

```
agentic mutate src/daemon/daemon-panes.ts --timeout 3000 --replace 'if (session.state.turnRuns) session.cutBeside = true;' '' --replace '    session.state = new PaneState();<line break>    Object' '    Object' --tests "<launcher> test/daemon-resume.test.ts --bail 1 -t '#2076'" --out <out>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (48.5s)
```

```
agentic mutate src/daemon/daemon-panes.ts --timeout 3000 --replace '    session.state.silent(this.now());<line break>' '' --tests "<launcher> test/daemon-panes-agent-state.test.ts --bail 1 -t 'no event in the time after its start'" --out <out>
red: the cases failed against the mutation (exit 1) (38.5s)
```

```
agentic mutate src/daemon/daemon-panes.ts --timeout 3000 --replace 'if (session.state.turnRuns) this.followLog' 'if (info.state === "working") this.followLog' --tests "<launcher> test/daemon-pane-agents.test.ts --bail 1 -t 'S8 of #2076'" --out <out>
red: the cases failed against the mutation (exit 1) (58.7s)
```

Cases that drive another program:

- `apps/desktop/test/daemon-pane-agents.test.ts` "is refused once the session's turn ended": each start of the chain stands on the pane's events, which the case tells the daemon itself, shown reached by the waits for the pane finished and for the pane at work; the read of the lists stands on those events, shown reached by the refused start's answer, sent after them
- `apps/desktop/test/daemon-pane-agents.test.ts` "wait for the person while the agent asks for a permission": each read of the lists stands on the events told, shown reached by the waits for the pane that waits, that finished again and beside which no agent works
- `apps/desktop/test/daemon-pane-agents.test.ts` "wait with the interruption's text and no agent at work": the interruption stands on the watch of the session log, shown reached by `replay`, which waits for the watch to be armed and to have read each batch; the read of the lists stands on the interruption, shown reached by the wait for its text
- `apps/desktop/test/daemon-pane-agents.test.ts` "keep the last state of a pane whose program ended": the late event stands on the program's end, shown reached by the waits for its `exit` and for the list that holds the pane ended; the read of the lists stands on that event, shown reached by the wait for the name given after it
- `apps/desktop/test/daemon-pane-agents.test.ts` "say from the end of the session's turn that its agent works": the case is as phase 2 left it, but that its reading of the notices stands in a function of the file
- `apps/desktop/test/daemon-resume.test.ts` "still offers a pane whose process ended in the middle of its session's turn": the signal stands on the stand-in shell running with its trap set, shown reached by the wait for the launch it writes after the trap; the resume stands on the pane's end, shown reached by the wait for its offer; the read of the offer and of the record stands on the refused resume and the name, shown reached by their answers and the wait for the name
- none in `apps/desktop/test/pane-state.test.ts`, `apps/desktop/test/pane-agents.test.ts`, `apps/desktop/test/view-notifications.test.ts`: they call the modules with values
