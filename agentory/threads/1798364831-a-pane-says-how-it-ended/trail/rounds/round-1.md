# Review round 1: 1798364831-a-pane-says-how-it-ended

```aicd
target: f726c580e5d895db3b09be0c5ec422b61dcb0208 against origin/release/next
```

The base is `30ce940ec`, the merge base with `origin/release/next`. The probe the findings cite is one scratch file, `test_tmp_wait.test.ts`. It starts a real pane, hands the daemon the events of each run, and prints what the lists say after each event and which notifications they raise. It ran at the target, at the base, and at the target with the fixes of findings 1 to 3 tried together.

## Findings

### 1. A notification that comes after an agent's ask ended leaves the pane at "Needs you" until the session's own next event, though nobody is asked

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/pane-state.ts:71`, `apps/desktop/src/daemon/pane-state.ts:36`, `apps/desktop/test/pane-state.test.ts:98`, `docs/architecture.md:44`, `docs/architecture.ko.md:44`, `agentory/threads/1798364831-a-pane-says-how-it-ended/gaps.md:31`, `agentory/threads/1798364831-a-pane-says-how-it-ended/changelog.md:15`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_wait.test.ts` at the target and at the base
```

Why it matters: S7 of `frame/design.md` promises that the pane takes back the session's state when the agent goes on, and that a notification after the ask changes neither. The issue asks that a pane whose agent works reads as at work. `PaneState.ownEvent` passes over a `Notification` only while an ask stands. Claude Code's notification names no agent and comes seconds after the ask. Where the ask has ended by then, the notification is stored as the session's own wait, and an agent's later events never end that wait.

The probe ran four ways into it, and each one stuck at the target:

- An agent the session left behind makes two calls at once that both need permission. The person allows the first, and its end drops the agent's only ask. The notification of the second comes, the person allows that too, and the agent goes on.
- The same two calls, made while the session's own turn runs. The state then leaves `working`, so the daemon also stops following the session log, and an interruption of that turn goes unseen.
- One ask that the person answers before its notification arrives.
- An agent of a workflow asks before the session's turn ends. The `Stop` lists the workflow alone and drops the ask, and the notification comes after it.

After the agent's next `PreToolUse` and `PostToolUse` the target still said `waiting`, "Claude needs your permission to use WebFetch", in the pane and on the line. The base said `working` at the agent's next event in all four, so this worked before. The person looks for a question that is not there. `gaps.md` *Not done* and the changelog name only the first half, that the ask can end early.

The fix keeps such a notification apart from the session's own state and drops it at the next event of anyone. An agent's `SubagentStop` is left out, because Claude Code sends one about a second after a turn for a helper of its own. With it the probe gave the pane back in all four runs, and the cases of `pane-state.test.ts`, `agent-state.test.ts` and `daemon-panes-agent-state.test.ts` passed.

```diff
--- apps/desktop/src/daemon/pane-state.ts
   private readonly asks = new Map<string, StateNow>();
+  /** What a notification says that no ask stands beside. It names no agent, so it can be of an agent whose ask an earlier event of it ended, and it shows until the session or an agent goes on. */
+  private notified: StateNow | null = null;
 
   get shown(): StateNow {
     for (const ask of this.asks.values()) return ask;
-    return this.own;
+    return this.notified ?? this.own;
   }
 
     const agent = agentOf(payload);
+    // The end of an agent says nothing here: Claude Code tells the end of one the session did not leave.
+    if (hookName !== "Notification" && hookName !== "SubagentStop") this.notified = null;
     if (agent === null) this.ownEvent(hookName, payload, told, now);
 
   interrupted(now: number): void {
     this.asks.clear();
+    this.notified = null;
 
     const state = agentStateAfter(event, said.questions !== null, this.cut);
+    if (event === "notification") {
+      if (this.own.state !== "waiting" && this.notified === null) this.notified = { state, stateSince: now, ...stateFields(said) };
+      return;
+    }
     if (state === this.own.state) return;

--- apps/desktop/test/pane-state.test.ts, beside "takes a notification with no ask beside it as the session's own", whose title becomes "waits at a notification with no ask beside it until the next event of the session or of an agent, an agent's end aside"
+    // Two calls of one agent ask at once, and the notification of the second comes after the first ended the ask.
+    const at = left("a1");
+    at.tell(asks("a1"), asks("a1"), by("a1", "PostToolUse"), NOTIFIED);
+    expect(at.pane.shown).toMatchObject({ state: "waiting", stateText: NOTIFIED.message });
+    expect(at.tell(by("a9", "SubagentStop"))).toMatchObject({ state: "waiting" });
+    expect(at.tell(by("a1", "PreToolUse", { tool_name: "Read" }))).toEqual(FINISHED);

--- docs/architecture.md:44, after "An ask counts no more once the person interrupts the turn or gives the next prompt."
+ A notification names no agent, so one that comes with no ask beside it makes the pane wait only until the next event of the session or of an agent, an agent's end aside.

--- docs/architecture.ko.md:44, after "사람이 턴을 중단하거나 다음 프롬프트를 주면 에이전트의 물음은 더 세지 않습니다."
+ 알림 이벤트는 에이전트를 밝히지 않습니다. 그래서 곁에 물음이 없이 온 알림은 세션이나 에이전트의 다음 이벤트가 올 때까지만 칸을 기다리게 하고, 에이전트의 끝은 그런 이벤트로 세지 않습니다.

--- gaps.md, *Not done*, "An agent's ask ends at the next event of that agent", after "The pane then reads at work while the agent still waits for its answer."
+ Where Claude Code then sends its notification of the ask, the pane waits again until the next event of the session or of an agent.

--- changelog.md:15
- An agent that asks while another of its own calls still runs can read as at work before you answered, once that other call ends.
+ An agent that asks while another of its own calls still runs can read as at work before you answered, once that other call ends. It reads as waiting again once Claude Code sends its own notification of the ask.
```

```aicd
verdict: fixed 7efed9da9
answer: A notification is kept apart from what the session's own events left (`PaneState.notified`), and the next event of the session or of an agent ends it. The four ways in are cases, each against five events of an agent, and the running turn stays running, so its log is still read, which a case on the daemon holds. The diff of the round was changed in one point: the end of an agent that counts as at work ends that wait too, and only the end of an agent the set does not hold leaves it, since a pane whose last agent ended would else stay at "Needs you". So `takes` is told whether the ended agent was held (`PaneAgents.holds`). With each part of the change broken in turn the cases are red, 10 breaks. One survived at first: it cut a condition that changed nothing, since the event that ends an ask ends the notification too, and the condition was taken out. The table of which event sets, ends and leaves each wait stands in `trail/phases/phase-4.md`, each row with its case (`068762e81`). Cases that drive another program: none in `apps/desktop/test/pane-state.test.ts`, which calls the module with values; `apps/desktop/test/daemon-pane-agents.test.ts` "wait at a notification that comes after the agent's ask ended": each event stands on the pane's state in the newest lists, shown reached by the wait for it, and each line of the log on the daemon's watch having read the one before, by `replay`
location: `apps/desktop/src/daemon/pane-state.ts`, `apps/desktop/src/daemon/daemon-panes.ts`, `apps/desktop/src/daemon/pane-agents.ts`, `apps/desktop/test/pane-state.test.ts`, `apps/desktop/test/daemon-pane-agents.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798364831-a-pane-says-how-it-ended/gaps.md`, `agentory/threads/1798364831-a-pane-says-how-it-ended/changelog.md`, `agentory/threads/1798364831-a-pane-says-how-it-ended/frame/design.md`, `agentory/threads/1798364831-a-pane-says-how-it-ended/frame/plan.md`, `agentory/threads/1798364831-a-pane-says-how-it-ended/trail/phases/phase-4.md`
```

### 2. "Finished" is told twice at the end of an agent left behind: once as the agent ends, and once after the session's turn on its report

```aicd
severity: must
kind: decision changed
location: `apps/desktop/src/daemon/daemon-panes.ts:373`, `apps/desktop/src/daemon/pane-agents.ts:82`, `apps/desktop/test/daemon-pane-agents.test.ts:100`, `docs/architecture.md:51`, `docs/architecture.ko.md:51`, `agentory/threads/1798364831-a-pane-says-how-it-ended/changelog.md:5`, `agentory/threads/1798364831-a-pane-says-how-it-ended/frame/design.md:43`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_wait.test.ts` at the target and at the base, and read the log of the orchestrator's two runs on the real path
```

Why it matters: `frame/plan.md` *Alternatives considered* chose that "Finished" is told once, when the pane stops being at work, and S3 says the same. The build and its case rest on the recording of Claude Code 2.1.341, in which the session's prompt on the report comes 86 to 650 ms before the agent's `SubagentStop`. Both orders exist. In the orchestrator's runs with 2.1.358, all four ends of an agent left behind came in the other order: the lists read `finished` with no agent at work, up to a second later `working`, and then `finished` again.

In that order the probe raised `["Finished","Finished"]`. The first one is false, because the session is about to work on the report and the person who opens the pane finds it working. The base raised two as well, the first of them at the session's `Stop` while the agent worked. So the person is told as often as before, and the promise of one is not kept on the version they run. The changelog's sentence that "Finished" waits until the agent has ended is true to the letter and leaves out the second.

The same opening lets more through than a notification. The mark and the line go and come back. The acts held back by hand are free, and a chain that waits for the agent can start its next stage beside a session that begins to work a moment later. So the fix stands in the set of agents and not in `notices.ts`. The order is Claude Code's, outside this repository, and `SubagentStop` does not say whether a turn follows, so a bounded wait is what is left.

The fix counts an agent the session left behind for up to 5 seconds past its end, or until the session's own next event. The probe then raised one "Finished". Of the 50 cases of `daemon-pane-agents.test.ts`, `daemon-panes-agent-state.test.ts` and `chain-handover-pane.test.ts`, 49 passed, and the one below failed.

```diff
--- apps/desktop/src/daemon/daemon-panes.ts
+/** How long the end of an agent the session left behind waits for the session's own next event. The session begins a turn on the agent's report up to a second after that end (Claude Code 2.1.358, 2026-12-28), or shortly before it (2.1.341). */
+const REPORT_MS = 5000;

 export interface Session {
+  /** The agents the session left behind that ended while no turn of its own ran, each with the wait for the session's turn on its report. They count as at work until the session's next event or the end of the wait. */
+  reports: Map<string, NodeJS.Timeout>;

   (both places that make a Session)
       silentStart: undefined,
+      reports: new Map(),

   keepState:
-    if (told !== undefined) this.paneAgents.told(info.id, told);
+    if (own && event !== undefined) this.reported(session);
+    if (told?.is === "started") {
+      clearTimeout(session.reports.get(told.agent));
+      session.reports.delete(told.agent);
+    }
+    if (told?.is === "ended" && !session.state.turnRuns && this.paneAgents.leftBehind(info.id, told.agent)) {
+      clearTimeout(session.reports.get(told.agent));
+      session.reports.set(told.agent, setTimeout(() => this.reportOver(session), REPORT_MS));
+    } else if (told !== undefined) this.paneAgents.told(info.id, told);

+  /** Ends the agents of a pane whose report the session has taken, or takes no more. */
+  private reported(session: Session): void {
+    for (const [agent, wait] of session.reports) {
+      clearTimeout(wait);
+      if (session.info.alive) this.paneAgents.told(session.info.id, { is: "ended", agent });
+    }
+    session.reports.clear();
+  }
+
+  /** Ends them where the session began no turn in time, and tells every client. */
+  private reportOver(session: Session): void {
+    this.reported(session);
+    this.broadcastInbox();
+  }

--- apps/desktop/src/daemon/pane-agents.ts, before `works`
+  /** Whether the pane's session started this agent, ended the turn it ran in and has not been told of its end. */
+  leftBehind(paneId: number, agent: string): boolean {
+    return this.panes.get(paneId)?.working.get(agent) ?? false;
+  }

--- docs/architecture.md:51
- So the notification that a session finished waits until the agent has ended as well.
+ So the notification that a session finished waits until the agent has ended as well. The session then begins a turn of its own on the agent's report, and Claude Code can tell the agent's end before that turn begins: 2.1.358 told it up to a second before at each of four ends (2026-12-28). So an agent the session left behind that ends while no turn of the session runs counts until the session's next event, for 5 seconds at most, and the pane is not said to have finished in between.

--- docs/architecture.ko.md:51
- 그래서 세션이 끝났다는 알림도 그 에이전트까지 끝난 뒤에 옵니다.
+ 그래서 세션이 끝났다는 알림도 그 에이전트까지 끝난 뒤에 옵니다. 에이전트가 끝나면 세션은 그 보고를 받아 스스로 턴을 하나 더 시작하는데, Claude Code는 이 턴이 시작하기 전에 에이전트의 끝을 알릴 수 있습니다. 2.1.358은 네 번 모두 길게는 1초 먼저 알렸습니다(2026-12-28). 그래서 세션이 백그라운드에 남긴 에이전트가 세션의 턴이 돌지 않을 때 끝나면, 세션의 다음 이벤트가 올 때까지 길어도 5초 동안 더 셉니다. 그 사이에는 칸이 끝났다고 알리지 않습니다.

--- changelog.md:5
- The notification "Finished" waits until the agent has ended.
+ The notification "Finished" waits until the agent has ended and the session has finished the turn it starts on the agent's report. Where the session starts no such turn, the notification comes 5 seconds after the agent's end.
```

The fix pass owes three more things the snippet does not hold:

- Each wait of `reports` is cleared where `silentStart` is: `apps/desktop/src/daemon/daemon.ts:418`, `apps/desktop/src/daemon/daemon-work-items.ts:484`, and `apps/desktop/src/daemon/daemon-panes.ts:549`, `:702` and `:722`. Without it a wait can send lists after the daemon closed, or reach a pane started again.
- The case at `apps/desktop/test/daemon-pane-agents.test.ts:100` holds that the hold ends in the event of the agent's end (A2 and A8 of #2050), and it fails with the fix. It then has to assert that the hold stands at that event and ends at the `Stop` of the turn on the report. The wait of a pane whose session starts no turn needs a case of its own, with the bound given by an option as `silentStartMs` is.
- A case beside `:163` gives the events in the order `SubagentStop`, the prompt, `Stop`, and expects one "Finished".

S2 of the frame allows the later end, since it has the pane at rest at the latest once the session finished a turn after the agent's end.

```aicd
verdict: fixed 7efed9da9
answer: An agent that ends while no turn of its session runs counts as at work until the session's next event, for `REPORT_WAIT_MS`, 5 seconds, at most, and one "Finished" is told. Both orders of the two events are cases, and so are a session that begins no turn, an agent that asks or starts again within the wait, the pane's end with a resume, the pane's close and the daemon's close (`2542ddfda`). The diff of the round was changed in three points. The wait is taken for each held agent and not for those left behind alone, since one that came back at its own call or ask is held too. Each agent has its own wait, so the first to run out does not end the second early. And the pane's record is written again as a wait runs out, since it would else keep that work was under way. The case of #2050 (A2 and A8) now holds that the hold stands at the agent's end and ends at the `Stop` of the turn on its report, with the reason beside it. Each part was broken in turn, 13 breaks, and each is red now: three had survived and got cases of their own. The clear in `dropWorkItems` stands in no case: a delete and a removal call it once the panes' processes have ended, which clears the waits already. Cases that drive another program: `apps/desktop/test/daemon-pane-agents.test.ts` the cases of the lists beside an agent: each event stands on the pane's state in the newest lists, shown reached by the wait for it, a read that nothing changed stands on the daemon's answer to a chain's start asked after the events, and the case of the 5 seconds drives the daemon's timer by the case's own clock; `apps/desktop/test/daemon-resume.test.ts` the three cases of the report's wait: each act on the pane's process stands on the stand-in having written its start, by `launches`, the resume on the pane listed with its offer, and the two pauses measure the wait on purpose; `apps/desktop/test/chain-handover-pane.test.ts` "waits between two stages for an agent": the agent's end stands on the chain saying that it waits, by the wait for it; `apps/desktop/test/pane-tabs.test.ts` "marks the tab of a pane beside whose finished session an agent it started works": the agent's end and the `Stop` after it stand on the dialog open or on the button held, and each read on the dialog's sentence or on the lists the page noted, by the waits for them; none in `apps/desktop/test/daemon-panes-alive.test.ts`, whose changed line tells the daemon in the same process
location: `apps/desktop/src/daemon/daemon-panes.ts`, `apps/desktop/src/daemon/daemon.ts`, `apps/desktop/src/daemon/daemon-work-items.ts`, `apps/desktop/src/daemon/pane-agents.ts`, `apps/desktop/src/shared/protocol-sessions.ts`, `apps/desktop/test/daemon-pane-agents.test.ts`, `apps/desktop/test/daemon-resume.test.ts`, `apps/desktop/test/chain-handover-pane.test.ts`, `apps/desktop/test/pane-tabs.test.ts`, `apps/desktop/test/daemon-panes-alive.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798364831-a-pane-says-how-it-ended/changelog.md`, `agentory/threads/1798364831-a-pane-says-how-it-ended/gaps.md`, `agentory/threads/1798364831-a-pane-says-how-it-ended/user-flow.md`, `agentory/threads/1798364831-a-pane-says-how-it-ended/frame/design.md`, `agentory/threads/1798364831-a-pane-says-how-it-ended/frame/plan.md`
```

### 3. After the person allows the session's own call that starts an agent, the pane says "Needs you" for as long as that agent runs

```aicd
severity: must
kind: frame gap
location: `apps/desktop/src/daemon/pane-state.ts:47`, `apps/desktop/src/daemon/daemon-panes.ts:376`, `agentory/threads/1798364831-a-pane-says-how-it-ended/gaps.md:33`, `agentory/threads/1798364831-a-pane-says-how-it-ended/changelog.md:14`, `agentory/threads/1798364831-a-pane-says-how-it-ended/frame/design.md:46`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_wait.test.ts` at the target and at the base
```

Why it matters: the issue asks that a pane whose session's own agent has not ended reads as at work in the inbox. A `Skill` that runs in an agent of its own asks for permission by default, and `Agent` does under an ask rule. Once the person allows it, the events that follow are all the agent's. At the target the pane and the line stayed `waiting`, "Skill", through every call of the agent. The base said `working` at the agent's first call. The daemon does not follow the session log meanwhile, so an interruption of that turn is not seen either.

The build knows it: `gaps.md` *Not done* and the changelog state it, on the ground that S6 orders it. S6 speaks of a helper's tool call beside a session that waits. It does not weigh the session that waits for leave to start that very helper, whose start is the answer. A disclosed limit is no ground where the issue's words are unmet and the base did it right.

```text
The choice the frame leaves open: whether the start of an agent answers the
session's own ask to start one.

Taken as yes, `PaneState.takes` moves the session's own state to `working`,
with the time of the event and no text and no tool, when an agent is told as
started while the session's own state is `waiting` on a call of `Agent`,
`Task` or `Skill`. `keepState` then follows the session log again at that
event, as at an event of the session's own. Tried in a clone, it turned the
pane to `working` at `SubagentStart`, and every case of `pane-state.test.ts`
and 27 of `daemon-panes-agent-state.test.ts` passed. It misreads one narrow
run: another agent of the session starts an agent of its own while the person
still has the ask before them, until the ask's notification comes.

The row of S6 then names that exception, `gaps.md` drops the bullet at :33,
and the changelog drops the second sentence of :14, "Where you allowed the
session to start an agent, the pane can go on saying that it asks to use
`Agent` until that agent is done." A case holds the start, and one holds that
the session's ask for any other tool still waits at an agent's start.

Taken as no, the person has to be told why the inbox asks for them, and the
issue's first *Done when* item needs the owner's word to be narrowed.
```

```aicd
verdict: fixed 7efed9da9
answer: The start of an agent answers the session's own ask to use `Agent`, `Task` or `Skill` (`agent-events.ts#startsAgent`), so the pane says "Working" from that agent's first event, and the daemon follows the session's log again from there. What tells an ask of the session that still stands beside a working agent is its tool: an ask to use any other, a question, an interruption and an API error stay through every event of an agent, and an ask to start one stays through every event but a start. S6 and *Scope* item 3 of the frame are corrected with a row in *Judgments of the run*, the bullet of `gaps.md` is rewritten, and the changelog's sentence is out. What is left is in `gaps.md`: `SubagentStart` names no call and no parent, so an agent that starts one of its own while that ask stands reads as the answer. Seven breaks are red, one of them after a new assertion (`2542ddfda`). Cases that drive another program: none in `apps/desktop/test/pane-state.test.ts`; `apps/desktop/test/daemon-pane-agents.test.ts` "say that the session works again from the start of the agent it asked the person to start": the start stands on the pane listed as waiting and the interruption on the pane listed as working, each by the wait for it
location: `apps/desktop/src/daemon/agent-events.ts`, `apps/desktop/src/daemon/pane-state.ts`, `apps/desktop/src/daemon/daemon-panes.ts`, `apps/desktop/test/pane-state.test.ts`, `apps/desktop/test/daemon-pane-agents.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798364831-a-pane-says-how-it-ended/changelog.md`, `agentory/threads/1798364831-a-pane-says-how-it-ended/gaps.md`, `agentory/threads/1798364831-a-pane-says-how-it-ended/frame/design.md`, `agentory/threads/1798364831-a-pane-says-how-it-ended/frame/plan.md`
```

### 4. Two texts say that "[process exited with code 0]" means the program ended by itself, which a program that catches another party's kill makes false

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798364831-a-pane-says-how-it-ended/changelog.md:23`, `docs/architecture.md:122`, `docs/architecture.ko.md:122`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_wait.test.ts`, and `git grep -n -F "exited with code 0" -- docs agentory/threads/1798364831-a-pane-says-how-it-ended apps/desktop/src`
```

Why it matters: a pane's program that catches `SIGTERM` and exits with 0 was sent `SIGTERM` by the probe and not by Owlery. Its last line was `[process exited with code 0]`, at the target as at the base. The daemon cannot see who sent a signal the program caught, so the line is right in what it gives, and the sentence around it claims more. The person who reads the changelog would take a killed agent of that kind for one that finished, which is what #1843 is about. The search is a sample on the line's own words. It printed these three places and, in the frame's grounding, a phase record and two other changelog lines, sentences that stay true.

```diff
--- changelog.md:23
- It says `[process exited with code 0]` only where the program ended by itself.
+ It says `[process exited with code 0]` where the program itself exited with that code and Owlery had not told it to end. A program that catches a signal another program sent, and then exits by itself, still reads so, since nothing tells Owlery of that signal.

--- docs/architecture.md:122
- or `[process exited with code 0]` where the process ended by itself.
+ or `[process exited with code 0]` where the process exited with a code of its own. A process that catches a signal another program sent and then exits reads so too, since the terminal tells nothing of that signal.

--- docs/architecture.ko.md:122
- 프로세스가 스스로 끝났으면 `[process exited with code 0]`입니다.
+ 프로세스가 자기 코드로 끝났으면 `[process exited with code 0]`입니다. 다른 프로그램이 보낸 신호를 받아 처리하고 자기 코드로 끝난 프로세스도 이렇게 적힙니다. 터미널이 그 신호를 알려 주지 않기 때문입니다.
```

```aicd
verdict: fixed 391fd1e74
answer: Both editions and the changelog say that the line gives a code where the process exited with one of its own, also after it caught a signal another program sent. `user-flow.md` says "with a code of its own". The search prints these places still, and each stands: the corrected sentences in the three files; `docs/architecture.md`, `docs/architecture.ko.md` and `changelog.md` on a pane that Owlery ended; the changelog's sentence on what the line said before; and `frame/grounding.md`, `frame/plan.md` and `trail/phases/phase-1.md`, which say what a killed or an archived pane read before the change or what a named case reads, and none that the code means an end by itself.
location: `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798364831-a-pane-says-how-it-ended/changelog.md`, `agentory/threads/1798364831-a-pane-says-how-it-ended/user-flow.md`
```

## Confirmations

What matched: the change does what the two issues ask but for findings 1 to 3. The tab, the line, the count, the close and the dialogs read one rule, `apps/desktop/src/shared/pane-at-work.ts:9`, and the ended pane's line comes from `apps/desktop/src/daemon/process-ends.ts:27`.

What matched: what worked still works, but for the two returns to `working` that findings 1 and 3 name. The probe's six runs of events were compared event by event at the base and at the target.

What matched: the tests protect the change. A break of each of the three places the merges of #2127 and #2130 resolved by hand turned its cases red: `apps/desktop/src/shared/line-state.ts:193`, `apps/desktop/src/shared/notices.ts:374` and `apps/desktop/src/renderer/view/diff.ts:167`.

What the close decides by, beside what its next step decides by: a close asks where the pane is at work as the pressed tab was drawn or as the lists stand at the release, `apps/desktop/src/renderer/tabs.ts:54`. While the dialog is open its sentence follows the lists, `apps/desktop/src/renderer/renderer.ts:397`. "Close pane" then closes the panes the press named with no second reading, in the window or in the daemon. Both readings can only add a question, so none is closed unasked. An archive, a delete, a removal, a restart and a quit list every live pane, at work or not.

An agent that asks is still called "still working" in those dialogs. A person loses nothing by it: the close still asks first and names the agent, and the line and the pane say what it asks.

The two choices the build filled itself hold. The close dialog that follows the lists is what keeps its sentence true. The tab in front that stood whole in sight stays so as it widens, `apps/desktop/src/renderer/tab-strip.ts:70`, and one the person scrolled away from is left alone.

The candidates `case-candidates.mjs --new origin/release/next` printed, one line each:

- `view-pane.test.ts:39` with the cases of other functions: a table of `closeAsks`, which shares its shape alone with them. It stands.
- `view-pane.test.ts:55` with `:59`: one pane alone, and one among idle panes with the count of the close. Two sentences, and both stand.
- `process-ends.test.ts:12` with three cases of other files: each reads another function. It stands.
- `view-notifications.test.ts:15` with `:19`: the wait and the finish, two states with two words. Both stand.
- `view-stage.test.ts:8` with `protocol.test.ts:6`: no fact in common. It stands.
- `view-notifications.test.ts:27` with `:49`: a state that tells nothing, and a state told already. Both stand.
- `daemon-accounts.test.ts:443` with `daemon-role-sessions.test.ts:547`: two sentences, given by two readers of the adapter's exit. Both stand.
- `PaneAtWorkView` of `screenshots-pane-at-work.ts:16` types the two records of its own file, and `VIEWS` of `screenshots.ts:13` gives its own file the views and their type. The exports serve no other file and change nothing a person meets, so both stand.

Cases that drive another program:

- `apps/desktop/test/daemon-pane-agents.test.ts` "is refused once the session's turn ended": the start of the chain at 80 and after stands on the state the events left, shown reached by `paneIs` at 79 and 90 and `c.until` at 85
- `apps/desktop/test/daemon-pane-agents.test.ts` "is let go in the event of the agent's own end": the read of the hold stands on the event taken in the same process, called at 107; the start at 110 stands on the lists, shown reached by `c.until` at 109
- `apps/desktop/test/daemon-pane-agents.test.ts` "is taken again where no event tells of the agent's end": the start and the read of the lists stand on the end each row makes, shown reached by the row's own `paneIs` or the pane's `exit` message at 124 to 129
- `apps/desktop/test/daemon-pane-agents.test.ts` "say from the end of the session's turn": the reads stand on the lists of the last event, shown reached by `paneIs` at 168 and `c.until` at 173
- `apps/desktop/test/daemon-pane-agents.test.ts` "go out at the start and at the end of an agent": the reads stand on the lists, shown reached by `paneIs` at 181 and `c.until` at 184 and 188
- `apps/desktop/test/daemon-pane-agents.test.ts` "wait for the person while the agent asks": the reads and the start stand on the pane's state, shown reached by `paneIs` at 196, 200 and 206 and `c.until` at 210
- `apps/desktop/test/daemon-pane-agents.test.ts` "wait with the interruption's text": the reads stand on the ask and on the log's entry being read, shown reached by `paneIs` at 223 and `c.until` at 228
- `apps/desktop/test/daemon-pane-agents.test.ts` "keep the last state of a pane whose program ended": the late event at 240 stands on the program's end, shown reached by the `exit` message at 238 and `c.until` at 239; the last reads stand on the lists after it, shown reached by the answer at 242 and `c.until` at 243
- `apps/desktop/test/daemon-panes-claude.test.ts` "refuses a change whose pane's process has not ended within the wait": the read of the last line stands on the exit, shown reached by the `exit` message at 667 and the `replay` at 673
- `apps/desktop/test/daemon-panes-sessions.test.ts` "ends a session's output with the signal": the read of the output stands on the exit, shown reached by the `exit` message at 196 and the `replay` at 198
- `apps/desktop/test/daemon-resume.test.ts` "keeps the conversation a pane's own hook command named" and "offers a resume on a pane whose process ended while its daemon ran": the reads stand on the launch, the state and the resume, shown reached by `until`, `staying.launches` and `answer` at 71 to 100 and 136 to 154
- `apps/desktop/test/daemon-resume.test.ts` "offers a pane whose process ended beside an agent": the kills stand on the launched program, shown reached by `staying.launches` at 169 and 183 and `until` at 185; the reads of the offer stand on the end, shown reached by `until` at 173 and 187; the resume's first output stands on the resume, shown reached by `answer` at 181
- `apps/desktop/test/daemon-resume.test.ts` "offers after its daemon a pane beside whose finished session an agent worked": the close stands on the launch, shown reached by `staying.launches` at 195; the offer after the name stands on the lists, shown reached by `answer` at 202 and `until` at 203
- `apps/desktop/test/daemon-resume.test.ts` "still offers a pane whose process ended in the middle of its session's turn": the kill stands on the launch, shown reached by `staying.launches` at 217; the refused resume and the name stand on the end and on each answer, shown reached by `until` at 220 and 226 and `answer` at 223 and 225
- `apps/desktop/test/daemon-work-items-archive-panes.test.ts` "ends the output of each pane an archive ended": the archive stands on the trap being set, shown reached by the program's "ready" at 103; the reads stand on each exit, shown reached by the `exit` messages at 105 and the `replay` at 110
- `apps/desktop/test/daemon-role-sessions.test.ts` "says a session failed, with the signal": the read stands on the session's end, shown reached by the `headless` message at 554
- `apps/desktop/test/daemon-accounts.test.ts` "says that a refresh failed by the signal": the read stands on the refresh's end, shown reached by `accountsAfter` in the case's last line
- `apps/desktop/test/claude-adapter.test.ts` "kills a CLI that ignores the signal": the stop stands on the CLI and its child running, shown reached by `pidIn`; the reads stand on the child's end and the exit event, shown reached by `until` at 415 and 417
- `apps/desktop/test/claude-adapter.test.ts` "reports the signal that ended a CLI": the read of the events stands on the exit event, shown reached by `run`, which settles at it
- `apps/desktop/test/claude-role-launch.test.ts` "fails the launch of a session that lists the role's agent", "fails a role launch whose session" and "fails a role launch whose session gives a result": the reads stand on the exit event, shown reached by `run`, which settles at it
- `apps/desktop/test/pane-tabs.test.ts` "marks the tab of a pane beside whose finished session": the reads of the tab stand on the lists drawn, shown reached by `app.until` at 171, 177 and 188; each close and each answer in the dialog stands on the dialog, shown reached by `DIALOG_OPEN` at 185, 206 and 230 and its closing at 192, 212 and 216; the release of a held press stands on the page having read the lists, shown reached by `app.until` at 202; the menu's reads stand on the menu, shown reached at 223 and 226; the last reads stand on the tab gone, shown reached at 232 and 233
- `apps/desktop/test/pane-tabs.test.ts` "keeps the pane's tab in front inside": the reads after the lists widened the tab stand on the mark drawn, shown reached by `app.until` at 455
- `apps/desktop/test/screenshots-pane-at-work.ts` the views `pane-at-work` and `close-asks`: the press on "+ Claude Code" stands on the view, the events on the second tab, the shot on both marks and the dialog's sentence, each shown reached by the `app.until` before it; the leave stands on the dialog closed and the one mark left, shown reached by its own `app.until`
- `apps/desktop/test/screenshots-views.ts` the view of the resume: the shot stands on the offer drawn, shown reached by `app.until` at 496, whose words alone changed
- none in `apps/desktop/test/last-look.test.ts`, `apps/desktop/test/line-state.test.ts`, `apps/desktop/test/notices.test.ts`, `apps/desktop/test/pane-agents.test.ts`, `apps/desktop/test/pane-at-work.test.ts`, `apps/desktop/test/pane-state.test.ts`, `apps/desktop/test/process-ends.test.ts`, `apps/desktop/test/view-accounts.test.ts`, `apps/desktop/test/view-diff.test.ts`, `apps/desktop/test/view-line.test.ts`, `apps/desktop/test/view-notifications.test.ts`, `apps/desktop/test/view-pane.test.ts`, `apps/desktop/test/view-removal.test.ts`, `apps/desktop/test/view-stage.test.ts`, `apps/desktop/test/view-tab-strip.test.ts`: functions called in the case; `apps/desktop/test/themes.test.ts`: the text of the style sheet; `apps/desktop/test/screenshot-command.test.ts`, `apps/desktop/test/screenshots.test.ts`, `apps/desktop/test/screenshots.ts`: the lists of views; `apps/desktop/test/screenshots-app.ts`: an export and a comment; `apps/desktop/test/chain-handover-pane.test.ts`: a title and a comment alone

One subject: `apps/desktop/src/daemon/daemon-panes.ts` the panes' processes and what their events change; the new state rule and the words of an end went to `pane-state.ts` and `process-ends.ts`, and what grew is the wiring to them.

One subject: `apps/desktop/src/daemon/daemon-role-sessions.ts` the headless role sessions; it grew by the import of the sentence that `process-ends.ts` holds.

One subject: `apps/desktop/src/renderer/index.html` the window's one page and its styles; it grew by the styles of the mark on a tab.

One subject: `apps/desktop/src/renderer/renderer.ts` the window's handling of the daemon's messages; it grew by the redraw of the open close dialog beside those of the other dialogs.

One subject: `apps/desktop/test/screenshots-views.ts` the way to each view of the screenshot run; the two new views stand in `screenshots-pane-at-work.ts`, and this file only takes them in.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Rows 2 and 3, the runs on the real path. The two logs were read for finding 2 alone. In the second, every point the run checks held, and neither run met two asks at once or a permission for a call that starts an agent | `gaps.md` *Not verified* | the orchestrator |
| Row 1, the full suite, the lint and the typecheck | `gaps.md` *Not verified* | the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_wait.test.ts`, the four runs of finding 1 | `at the base:` the pane and the line read `working` at the agent's next event after the notification, `at the target:` they read `waiting` to the end of each run |
| the same, an agent's end told before the prompt on its report | `at the base:` "Finished" at the session's `Stop` beside the agent and at the last `Stop`, `at the target:` "Finished" at the agent's end and at the last `Stop` |
| the same, the session's own `Skill` allowed | `at the base:` `working` from the agent's first call, `at the target:` `waiting` through every call of the agent |
| the same, a program that catches a `SIGTERM` the probe sent and exits with 0 | `at the base:` `[process exited with code 0]`, `at the target:` the same |
| the same with `test/daemon-pane-agents.test.ts`, `test/chain-handover-pane.test.ts` and `test/daemon-panes-agent-state.test.ts`, on the target with the fixes of findings 1 to 3 | 56 cases passed and one failed, the case of #2050 that finding 2 names. The four runs gave the pane back, one "Finished" was told, and the allowed `Skill` read `working` |
| `agentic mutate` on `line-state.ts`, `notices.ts` and `view/diff.ts`, each putting the session's state alone in the place of the shared rule, with `line-state.test.ts`, `notices.test.ts` and `view-diff.test.ts` | each red, by the case of the agent at work |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | the five files of the `One subject:` lines, and none past the limit |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | the candidates judged under *Confirmations* |
