# Review round 2: 1798364831-a-pane-says-how-it-ended

```aicd
target: 7ba753e449748deb0c81a0c7a477efc60ebfec62, fixes f726c580e5d895db3b09be0c5ec422b61dcb0208..7ba753e449748deb0c81a0c7a477efc60ebfec62
```

The base is `30ce940ec`. The probe is the one of round 1, `test_tmp_wait.test.ts`, with eight more runs of events. It starts a real pane, hands the daemon the events, and prints what the lists say after each one and which notifications they raise.

## Findings

### 1. The comment on `AgentState` says that an agent's event changes the state only while that agent asks, which the fix of round 1's finding 3 made false

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/shared/protocol-sessions.ts:25`
evidence: executed `git grep -n -i -E "changes nothing of it|only while (that|such an|the) agent|one case alone" -- docs/architecture.md docs/design.md docs/product.md apps/desktop/src apps/desktop/test`
regression: round-1#3
```

Why it matters: the comment is what a client of the protocol reads of the state. It says that an event of an agent the session started "changes nothing of it, but that the pane is `waiting` while such an agent asks the person". Since the fix, the start of an agent moves the state to `working` where the session asked to start one, and an agent's event ends the wait at a notification. The head of `apps/desktop/src/daemon/pane-state.ts` and `docs/architecture.md:44` say so, so two sentences of the tree disagree. The search is a sample on the rule's words, and it printed no other statement of the old rule.

The replacement leaves the cases to the module that holds the rule, so the next change of the rule does not make it false again.

```ts
/** What a pane shows of its session's agent, judged from the session's own events and, in the cases `daemon/pane-state.ts` names, from those of an agent the session started. `waiting` is also what a pane that sent no event in the time after its start is called. */
```

```aicd
verdict: fixed b609de858
answer: The comment holds the record's text, and the four nits' texts are in.
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `PaneState.notified`, `apps/desktop/src/daemon/pane-state.ts:41`, keeps the notification apart, and the probe's four runs of round 1 gave the pane back at the agent's next event. The build's change to the snippet is right: the end of an agent that counted as at work ends the wait, and the end of a helper of Claude Code's own leaves it.

```aicd
confirms: round-1#2
```
What holds: the probe's run with the agent's end first raised one "Finished" where it had raised two. In the orchestrator's third run on the real path, the pane read finished once after each agent's end, and the acts held back stayed held until then. The three changes to the snippet are right, and the clears stand at the pane's end, its close, a removal and the daemon's close.

```aicd
confirms: round-1#3
```
What holds: `SubagentStart` turned the probe's pane from `waiting`, "Skill", to `working`. The real run asked for `Agent` and read `working` with an agent at work one second later.

```aicd
confirms: round-1#4
```
What holds: `changelog.md:23` and both editions of `docs/architecture.md`, line 122, now claim what the line gives and name the caught signal.

What matched: the fixes do what the round asked, and what the issues ask holds with them.

What matched: what worked still works. The probe compared the eight new runs at the base and at the target.

What matched: the tests protect the fixes. Five breaks of `PaneState` in the clone turned `pane-state.test.ts` red.

**A session's allowed tool that starts no agent.** The pane says "Needs you" from the ask until that call ends, so for as long as the allowed command runs. The base did the same with no agent at work. With one at work, the base went back to `working` at the agent's next call, also where the person had not answered yet, so it hid an ask that still stood. No event tells the two apart. The new state can last too long after an answer, and the old one could lose a question, so the new one is the better error. It raises no second notification, and `gaps.md`, the changelog and `docs/architecture.md` state it. This is no finding.

**No pane stays at work for good.** An agent that asks or starts again after its end loses its wait, and the next `Stop` of the session drops it. An end told twice arms the wait again. A daemon that ends inside the 5 seconds leaves the pane's record as one whose work was under way, so the next daemon offers it as cut, which `gaps.md` says. A resume starts with no wait and no agent, and each pane has its own. An agent that starts one of its own and ends first raised one "Finished", after the second had ended.

**The table of `phase-4.md` holds against the code, row by row**, but for the cell the nits name.

**The candidates of `case-candidates.mjs --new origin/release/next`** are the lines round 1 judged, and the fixes add none. Each stands for the reason given there.

Cases that drive another program:

- `apps/desktop/test/daemon-pane-agents.test.ts` "is let go in the event that ends the session's turn on the agent's report": the first event stands on the pane's state, shown reached by `paneIs` at 105; the read of the hold stands on events taken in the same process; the last start stands on the lists, shown reached by `c.until` on the acts held back
- `apps/desktop/test/daemon-pane-agents.test.ts` "is taken by the next daemon, which lists the pane as ended": the start stands on the pane's state, shown reached by `paneIs`, and the next daemon on the close awaited before it
- `apps/desktop/test/daemon-pane-agents.test.ts` "say that the agent works from its end through the turn": the reads after the agent's end stand on the lists, shown reached by the answer to the start asked after the events; the later reads on the lists of each event, shown reached by the `c.until` before them
- `apps/desktop/test/daemon-pane-agents.test.ts` "say that no agent works, and tell the finish once, 5 seconds after" and "go on saying that an agent works which asks the person": the events stand on the pane's state, shown reached by `paneIs` in `leaving`; the timer runs on the case's own clock in the same process; the last read stands on the lists, shown reached by `c.until`
- `apps/desktop/test/daemon-pane-agents.test.ts` "say at once that an agent has ended": each read stands on the daemon's state, shown reached by the `ready` message a new client is sent
- `apps/desktop/test/daemon-pane-agents.test.ts` "go out at the start and at the end of an agent" and "wait for the person while the agent asks": the reads after the agent's end stand on the shortened wait being over, shown reached by `c.until`
- `apps/desktop/test/daemon-pane-agents.test.ts` "say that the session works again from the start of the agent": the start stands on the ask listed and the interruption on the pane listed as working, shown reached by `paneIs`; the log's lines stand on the watch, shown reached by `replay`; the last read on the interruption, shown reached by `c.until`
- `apps/desktop/test/daemon-pane-agents.test.ts` "wait at a notification that comes after the agent's ask ended": each event stands on the state before it, shown reached by `c.until` or `paneIs`; the log's lines by `replay`
- `apps/desktop/test/daemon-resume.test.ts` "records the pane of an agent that ended with nothing under way": the kill stands on the launch, shown reached by `staying.launches`; the record on the wait being over, shown reached by `until` on the lists, which go out in the same turn of the event loop; the offer on the end, shown reached by `until`
- `apps/desktop/test/daemon-resume.test.ts` "ends the wait for an agent's report with the pane's process": the kill stands on the launch, shown reached by `staying.launches`; the resume on the end, shown reached by `until`; the agent's call on the new process, shown reached by `answer`; the pause measures the wait on purpose
- `apps/desktop/test/daemon-resume.test.ts` "ends the wait for an agent's report with the pane's close and with the daemon's": the events stand on each launch, shown reached by `staying.launches`; the record on the pane gone from the lists, shown reached by `c.until`; both pauses measure the wait on purpose, with the processes held past them
- `apps/desktop/test/chain-handover-pane.test.ts` "waits between two stages for an agent": the agent's end stands on the chain saying that it waits, shown reached by `c.until`; the stages on the chain at rest, shown reached by `c.chain`
- `apps/desktop/test/pane-tabs.test.ts` "marks the tab of a pane beside whose finished session": the agent's end and the `Stop` stand on the dialog open or the button held; each read on the dialog's sentence or on the lists the page noted, shown reached by the `app.until` before it
- none in `apps/desktop/test/pane-state.test.ts`: values handed to the module; `apps/desktop/test/daemon-panes-alive.test.ts`: one more event told to the daemon in the same process

One subject: `apps/desktop/src/daemon/daemon-panes.ts` the panes' processes and what their events change; the wait for a report needs the pane's state, its record and the lists, which this file holds, and which agents count stays in `pane-agents.ts`.

## Nits

| What differs | Location |
|---|---|
| "The agent ends while the dialog is open, and the dialog says that the pane is no longer at work": it says so only once the turn on the report has ended. Text: `The pane's work ends while the dialog is open, and the dialog says so`, and on the arrow `the work ends first` | `agentory/threads/1798364831-a-pane-says-how-it-ended/user-flow.md` the node `meanwhile` |
| The sentences on "Finished" hold for an agent that ends after the session's turn, and claim it of every one: an agent that ends during a turn is followed by "Finished" at that turn's end. Text for the last two sentences: `Where the agent ends after the session's turn, the notification "Finished" waits for the turn the session starts on its report, and for 5 seconds at most where none starts.` | `agentory/threads/1798364831-a-pane-says-how-it-ended/changelog.md:5` |
| "A pane never stays at "Needs you" where nobody is asked": `gaps.md` names a session's allowed tool as the state where it does. Drop the sentence | `agentory/threads/1798364831-a-pane-says-how-it-ended/frame/plan.md` *Judgments of the run*, the row on a notification with no ask beside it |
| "ends it", of the session's own wait at another event of its own: a call's end after an interruption leaves it. Text: `ends it, but a call's end after an interruption leaves it` | `agentory/threads/1798364831-a-pane-says-how-it-ended/trail/phases/phase-4.md` the second row of the event table |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether Claude Code starts a further turn after `Stop` on the report of an agent that ended during the turn. With events in that order "Finished" is told twice at the target, and three times at the base. The recording holds a report taken inside the running turn, and no log holds one taken after it. With two agents left behind, the second ending during the turn on the first's report meets it | `apps/desktop/src/daemon/daemon-panes.ts` `keepState` | the orchestrator, on the real path with two agents that end some seconds apart. Where it happens, one more bullet of `gaps.md` *Not done* states it, since the base tells one more and S3 speaks of an agent that outlives the turn |
| Rows 1 to 3 of *Not verified* | `gaps.md` | the broad run for row 1, the orchestrator for rows 2 and 3 |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_wait.test.ts`, the runs of round 1's findings | at the target, the four late notifications gave the pane back, one "Finished" was told, the allowed `Skill` read `working` from the agent's start, and the caught signal reads as before |
| the same, an agent left behind that ends during a later turn, whose report starts a further one, and two agents of which the second does | at the target two "Finished" each, the second after the further turn; at the base three, one of them while an agent still worked |
| the same, the session's `Bash` allowed beside an agent | at the target `waiting`, "Bash", until that call ended; at the base `working` from the agent's next call, answered or not. With no agent, `waiting` until the call ended at both |
| the same, an agent's ask that ended early, its notification, then another agent's call | the pane waits at the notification and reads `working` at the other agent's call, at both, as `gaps.md` says |
| the same, a workflow's agent that ends after the notification of its ask | the pane waits on after that agent's end until the session's next event, at both |
| the same, an agent that starts one of its own and ends first | at the target one "Finished", after the second agent's end and its report; at the base three |
| `agentic mutate src/daemon/pane-state.ts`, five breaks of the wait at a notification and of the answer by a start, with `test/pane-state.test.ts` | 5 red |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | the five files of round 1, of which the fixes grew `daemon-panes.ts` alone, to 905 lines |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | the lines of round 1 |
