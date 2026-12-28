# Review round 3: 1798364831-a-pane-says-how-it-ended

```aicd
target: 497ae6990967f0e9174c4fd39d2288707796facb, fixes 7ba753e449748deb0c81a0c7a477efc60ebfec62..497ae6990967f0e9174c4fd39d2288707796facb
```

The range holds a merge of the base, `c54d084c3`, with no resolution of its own. The base before this work is `30ce940ec`, and what was merged changed none of the files that judge a pane's state.

## Findings

### 1. The end of an agent takes "Needs you" away while the session's second question still stands, which the base did not do

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/pane-state.ts:59`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_wait.test.ts`
regression: round-1#1
```

Why it matters: the session asks for two things at once while an agent works in the background, for example two `WebFetch` calls, and `WebFetch` asks by default. The person allows the first, and the pane waits at Claude Code's notification of the second. The agent then ends, and that end is its first event after the notification. The pane turns to "Working" with the question on the screen, and stays so until somebody opens it. Nothing notifies the person again.

At the base an agent's end moved no state, so the pane went on saying "Needs you" there. At a call of the agent the base loses the question as this branch does, which is #2136. So the branch is worse in one order: the notification comes while the agent writes its last message.

The clear at an agent's end came with the fix of round 1's finding 1, for an agent whose own ask had ended here too early. It is needed where the session's turn has ended, since only an agent can ask then. While the session's turn runs, the session can be the one that asks, so the wait should stay until the session's next event or an agent's next call.

That Claude Code asks twice at once is read from the run with two calls of `Agent`. Two calls of `WebFetch` were not run with Claude Code.

```ts
    // Claude Code tells the end of agents of its own as well, one about a second after a turn, and such an end says nothing of who asks. Nor does an agent's end while the session's own turn runs, since the session can be the one that asks.
    if (hookName !== "Notification" && (hookName !== "SubagentStop" || (held && !this.turnRuns))) this.notified = null;
```

The case, for `apps/desktop/test/pane-state.test.ts` after the one on a notification with no ask beside it. It was red at the target and green with the fix, with the file's other cases green:

```ts
  it("keeps the wait at a notification through the end of an agent while the session's own turn runs, since the session can be the one that asks (S7)", () => {
    const fetch = { tool_name: "WebFetch" };
    const at = told(PROMPT, by("a1", "SubagentStart"), { hook_event_name: "PermissionRequest", ...fetch }, { hook_event_name: "PermissionRequest", ...fetch }, { hook_event_name: "PostToolUse", ...fetch }, NOTIFIED);
    expect(at.tell(by("a1", "SubagentStop"))).toMatchObject(notified(6));
    expect(at.tell({ hook_event_name: "PostToolUse", ...fetch })).toMatchObject({ state: "working", stateSince: 5 });
  });
```

The statements that say "until the next event of the session or of an agent" need the exception in the same commit: `docs/architecture.md:44` with `docs/architecture.ko.md:44`, S7 of `frame/design.md`, the comment on `PaneState.notified`, and the row "An agent that counts as at work ends" of the table in `trail/phases/phase-4.md`. For `docs/architecture.md`:

```text
so one that comes with no ask beside it makes the pane wait only until the next event of the session or of an agent, and an agent's end counts as one only once the session's turn has ended.
```

For `docs/architecture.ko.md`:

```text
그래서 곁에 물음이 없이 온 알림은 세션이나 에이전트의 다음 이벤트가 올 때까지만 칸을 기다리게 합니다. 에이전트의 끝은 세션의 턴이 끝난 뒤에만 그런 이벤트로 셉니다.
```

```aicd
verdict: deferred #2136
answer: #2136 changes what this line decides by, one wait for the session's own asks, so that a second ask keeps the pane waiting whatever an agent does. A condition on this line would go with it. The order is rare: the notification has to come between an agent's last call and its end. `gaps.md` names it, and #2136 holds this round's events and case.
```

## Confirmations

```aicd
confirms: round-2#1
```
What holds: the comment on `AgentState`, `apps/desktop/src/shared/protocol-sessions.ts:25`, names the module that says which events change the state, and no longer states the old rule. The four nits' texts are in.

What matched: the close does what round 2 asked, and changes a comment and records alone.

What matched: what worked still works with the base merged in. #2135 changed the approval line and the branch's reads, and no sentence of this work's documents or records speaks of either.

What matched: the tests are those of round 2, since the range's own commits change none.

**The closure of row 2 of `gaps.md` holds.** The run's log shows the ask, the line "Needs you", the allowed command and the return at the agent's next event.

**The closure of row 3 holds, but for two things its item names and the closure does not: the count and the notification.** The nits give the sentence. The second run's log shows two agents whose commands end 3 s apart and one time that the pane reads finished.

**S4 is held for a person.** On macOS the window's close hides the window and leaves its page loaded, which "hides the window at its close on macOS" of `apps/desktop/test/background.test.ts` holds, so the window that opens again shows a page that never stopped following the lists. After a Quit the page is a new one, and there the reload is the right stand-in: the page starts with nothing and reads the daemon's lists. "stays while a session is alive, though no client is connected" of `apps/desktop/test/daemon-panes-alive.test.ts` holds that the daemon stays without a window.

**Two calls of `Agent` that both ask, as the run met them, are no worse than at the base.** At the base, the session's own `PostToolUse` ended the first wait right after the agent's start, and the agent's `PostToolUse` ended the wait at the notification. `gaps.md` and #2136 say it rightly. Finding 1 is the one order that differs.

**With one question of the session's, the branch is better than the base:** the pane goes on waiting through every event of an agent, where the base left the wait at the agent's next call.

Cases that drive another program: none, since the range's own commits change no test file.

## Nits

| What differs | Location |
|---|---|
| The item of row 3 names the count and the notification, and the closure says of neither that the run did not read it. Text, at the end of the closure: `The run read neither the count nor the notification, which cases of the suite hold.` | `agentory/threads/1798364831-a-pane-says-how-it-ended/gaps.md` *Not verified*, the third row |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Row 1 of *Not verified* | `gaps.md` | the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_wait.test.ts` at the target, two asks for `WebFetch`, the first allowed, the notification, then an agent's end | `waiting` at the notification, `working` at the agent's end |
| the same at the base | `waiting` at the notification and still after the agent's end |
| the same at both, the run's order with two asks for `Agent` | `waiting` at the notification, `working` at the agent's `PostToolUse` |
| `node scripts/test-in-electron.mjs test/pane-state.test.ts` in the clone, with the case of finding 1 | 1 failed and 20 passed at the target, 21 passed with the fix |
