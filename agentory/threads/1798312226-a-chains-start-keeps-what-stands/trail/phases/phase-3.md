# Phase 3: 1798312226-a-chains-start-keeps-what-stands

## What this phase found

**One place answers whether an agent works.** `apps/desktop/src/daemon/pane-agents.ts#PaneAgents` keeps the agents of each pane that have not ended, and its `paneWorks` is the one judgment of whether a pane works. `apps/desktop/src/daemon/daemon-work-items.ts#WorkItemsSubject.works` takes it for each reader of `frame/design.md` *Scope* item 4 that asks of a work item, the hold on the Mac takes it through `apps/desktop/src/daemon/keep-awake.ts#wantsAwake`, and the daemon's stop through `stopCounts`. The start asks `paneAgentWorks` before `works`, because the tool calls of such an agent set the pane to working too, and the sentence about the session would then name an end the start does not wait for.

**When a pane reads finished beside its agent.** The first tool call of the agent after the turn's end sets the pane to working, and it stays so until the end of the session's next turn, also through the silence of a long command. So a pane reads finished from the end of a turn until the agent's next tool call. The issue describes that time as every silence between two of the agent's events. The refusal holds in both.

**What the press is refused by.** The window offers a start by `apps/desktop/src/shared/new-inspection.ts#inspectionOffer`, which knows of no pane, so the control stands and the press is refused with the sentence of `apps/desktop/src/daemon/chain-start-refusal.ts#whyNoStart`. The daemon's own start reads the same function. The chain's turn asks `works` again before its first stage and waits there.

**What the events tell** is read in `apps/desktop/src/daemon/agent-events.ts#agentsTold`. Where the frame left something open or the recording showed it otherwise, this phase took:

- A `StopFailure` that names an `agent_id` is that agent's end. The frame names `SubagentStop` alone, and an agent whose turn ends on an API error would otherwise hold until the session's next turn ends. Grounds: `docs/architecture.md` *Overall layout*, "A turn that ends on an API error leaves its session waiting for the person."
- An agent the set does not hold comes back at its next tool call or its request for a permission, and not at any event of its own. The end of a tool call can close a call that began before the person interrupted the turn. A7 and the first `chosen` row of `frame/plan.md` *Alternatives considered* said "its next event" and "a later event", and were rewritten.
- An interruption drops only the agents that the session had not left in the background. The recording shows one that was left there going on, with its end told. Which ones were left there is known from the answer of the `Agent` call (`isAsync` with `agentId`) and from the list of a turn's end. The hooks reference documents neither field of that answer, so a version that drops them leaves such an agent uncounted from an interruption until its next tool call.
- A `SessionStart` whose `source` is `startup`, `resume` or `clear` empties the set. After `compact` and `fork` it stays, and the next turn's list corrects it.
- An entry of a turn's list counts where its `status` is `running` and its kind is `subagent` or `workflow`. The list brings an agent back whose end was told, as after a `SubagentStop` that a person's own hook blocked. A teammate that the list names stays only where the set held it, and leaves at its own end or once the list no longer names it.
- The set of a pane is dropped at the exit of its process and nowhere else. The close of a pane, the end of its program and a change of its account all pass there.

The proofer reads the list against the hooks reference and the recording.

**The fixture** (H4). `apps/desktop/test/fixtures/claude-background-agents.json` holds 70 events, each with its stage and its time from the start. Ids, paths and every text were replaced, and nothing of a transcript stands in it. `apps/desktop/test/background-agents.ts` hands a case the events of one stage.

**What lifts a hold whose end no event tells**, each by a case of `apps/desktop/test/daemon-pane-agents.test.ts`: the pane closed, its program ended, the session cleared, another conversation resumed, the turn interrupted, and the daemon started again. `apps/desktop/test/daemon-panes-claude.test.ts` holds the change of the account, and `apps/desktop/test/pane-agents.test.ts` the end of the session's next turn, over the recorded agents that the session and the person stopped.

**A chain that waits is woken by the agent's end.** A change of the pane's state asks a waiting chain again, and the end of an agent beside a finished pane changes no state. So `apps/desktop/src/daemon/daemon-panes.ts#PanesSubject.agentEvent` sends the lists where the answer of `paneWorks` changed alone.

**Limits this phase leaves.**

- The chain's line while it waits says "The chain waits for the work item's pane to finish before the next stage.", though the pane can read finished. The frame gives the start alone a sentence of its own. In the same way the refused send of comments, a refused git act and a refused save say that a session is working.
- An agent that waits for a permission holds the start and the Mac awake until the person answers.
- A teammate that is woken again with no `SubagentStart` counts by the pane's state alone.

**The searches for the old fact.** The facts: when a pane counts as working, which hooks are registered, and what a `StopFailure` of a subagent tells.

```
git grep -n -E "live pane (of the work item says|or a headless session)|a pane alive whose state is|while a pane is alive with the state|holds while a pane's live process" -- docs apps/desktop/src
git grep -n -i -E "(session|pane|agent)s?( of (it|the work item|this work item))?( that)? (is|are|says it is) working|no session of|working session|pane (that )?works|while (a|an) (session|pane|agent)" -- apps/desktop/src docs/product.md docs/design.md docs/testing.md docs/architecture.md
git grep -n -E "WorkItemsSubject.works|works\(id\)" -- apps/desktop/src
git grep -n -E "PostToolUseFailure|agent_id" -- docs apps/desktop/src
```

The first prints nothing now: each statement of R3's table was rewritten. The search found three more that stated the old fact, and they were rewritten: `apps/desktop/src/daemon/chain-turn.ts`, `apps/desktop/src/daemon/daemon-chain-run.ts` and the rule on an API error in `docs/architecture.md` with its Korean edition, which no row of `## Rule changes` names. What is left standing:

- `apps/desktop/src/daemon/comment-send.ts`, `apps/desktop/src/daemon/word-tries.ts`, `apps/desktop/src/daemon/decision-carry.ts`, `apps/desktop/src/shared/protocol-work-item.ts`: sentences a person reads, the first limit above
- `apps/desktop/src/daemon/daemon-word.ts`, `apps/desktop/src/daemon/daemon-route.ts`, `apps/desktop/src/daemon/daemon-wait-word.ts`, `apps/desktop/src/daemon/daemon-work-items.ts`, `apps/desktop/src/daemon/daemon-chain-run.ts`: they name the wait and take `works`, whose own text says what counts
- `docs/architecture.md`, the rules on the commit of a person's word, on the one way on of a chain and on a hand-over: the new rule says that what a working session holds back is held back by such an agent as well
- `apps/desktop/src/renderer/view/pane.ts`, `apps/desktop/src/renderer/view/stage.ts`, `apps/desktop/src/shared/line-state.ts`, `docs/design.md`, `docs/product.md`: what the window draws, which `frame/design.md` *Scope* leaves out
- `apps/desktop/src/daemon/daemon-machine.ts`: the cap on agents counts live panes, whatever their state
- `docs/architecture.md`, the table of the phone's view: which hooks carry the conversation, which this phase does not change

**Departure: which test files ran.** `node apps/desktop/scripts/tests-reading.mjs` printed 511 files for this phase's paths, 93 of them of the layer `app`. As in phases 1 and 2 the phase ran every printed file of the layer `logic`, and of the others those that name a changed unit or sentence, deliver a hook event to a daemon, or hold the Mac awake.

- The layer `logic`: 109 files passed, 1871 cases.
- The layers `process`, `daemon` and `pty`: 40 files in one run, 37 passed, `apps/desktop/test/pane-status-line.test.ts` skipped itself and 2 failed. In `apps/desktop/test/daemon-pane-agents.test.ts` a new case had read past the turn it is about, and was corrected. In `apps/desktop/test/chain-branch-name.test.ts` one case waited 30 s for a chain's commits and found five of six; it starts no pane. Both files passed in the next run, with `apps/desktop/test/chain-handover-pane.test.ts`: 3 files, 26 cases.
- The layer `app`: `apps/desktop/test/file-edit.test.ts`, `apps/desktop/test/keep-awake.test.ts`, `apps/desktop/test/line-comments-view.test.ts`, `apps/desktop/test/pane-tabs.test.ts`, `apps/desktop/test/pull-request-comments-view.test.ts`, `apps/desktop/test/terminal-basics.test.ts` and `apps/desktop/test/unsaved-edit-kept.test.ts` passed, 96 cases.

The others are the broad gate's (`gaps.md`). `pnpm run typecheck` and `node scripts/documents-check.mjs` exited 0.

**Seen red.** `pane-agents.test.ts` and `daemon-pane-agents.test.ts` load a module this phase adds, so each case is shown by breaks of the source, in a clone in the scratch folder.

```
agentic mutate apps/desktop/src/daemon/pane-agents.ts <19 pairs> --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/pane-agents.test.ts --bail 1'" --timeout 1200
agentic mutate: 19 mutants, 18 red, 1 SURVIVED, 0 with no verdict (88.4s)
```

```
agentic mutate apps/desktop/src/daemon/agent-events.ts <14 pairs> --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/pane-agents.test.ts --bail 1'" --timeout 1200
agentic mutate: 14 mutants, 13 red, 1 SURVIVED, 0 with no verdict (37.8s)
```

Each survivor got a case: an agent that is started again after its end, and the answer of an agent that finished in its turn. Run again, each read `red: the cases failed against the mutation (exit 1)`. Both new hooks taken out of `apps/desktop/src/daemon/hooks.ts` were red in `apps/desktop/test/hooks-files.test.ts`, `paneWorks` left out of `apps/desktop/src/daemon/keep-awake.ts` in `apps/desktop/test/keep-awake-wants.test.ts`, and the read taken out of `apps/desktop/src/daemon/chain-start-refusal.ts` in `apps/desktop/test/chain-start-refusal.test.ts`.

**Departure: the seams were broken behind switches in that clone**, as in phase 2, with a copy of the case's file for each break and one copy with none.

```
node scripts/test-in-electron.mjs <the 13 copies, in the clone>
 Test Files  9 failed | 4 passed (13)
```

One break stayed green there: the lists that go out where the agent's end changes no state. `apps/desktop/test/daemon-pane-agents.test.ts` got the case "is let go in the event of the agent's own end", and its copies ran again, each break red and the copy with none green:

```
node scripts/test-in-electron.mjs <the 7 copies, in the clone>
 Test Files  6 failed | 1 passed (7)
```

The breaks, each red in the file named:

- `apps/desktop/test/daemon-pane-agents.test.ts`: in `daemon-panes.ts`, no event told to the set, the lists not sent, the set kept at the exit of the process, and the interruption not told; in `daemon-work-items.ts`, `paneAgentWorks` always false; in `daemon-machine.ts`, the hold judged by the pane's state alone
- `apps/desktop/test/daemon-panes-claude.test.ts`: the set kept at the exit of the process a change of the account ends
- `apps/desktop/test/chain-handover-pane.test.ts`: `works` judged by the pane's state alone
- `apps/desktop/test/daemon-panes-alive.test.ts`: the count at the daemon's stop judged by the pane's state alone

Cases that drive another program:

- `apps/desktop/test/daemon-pane-agents.test.ts` "is refused once the session's turn ended": the presses and starts at lines 69, 73 and 78 stand on the events delivered to the daemon in the case's own process, shown reached by the waits for the lists that carry the pane as finished, working and finished, at lines 68, 72 and 76; the reads at lines 74 and 77 stand on the same waits
- `apps/desktop/test/daemon-pane-agents.test.ts` "is let go in the event of the agent's own end": the read at line 89 stands on the turn's end, shown reached by the wait at line 88; the read at line 92 stands on the event at line 91, whose call returns once the lists went out; the start at line 93 on that same call
- `apps/desktop/test/daemon-pane-agents.test.ts` "is taken again where no event tells": the start at line 106 stands on the wait at line 105; the start at line 108 on the pane's end, state or interruption, shown reached by the wait for the lists without the pane, for the pane's `exit`, for the lists with no state, or for the lists that carry it as waiting, at lines 97 to 101
- `apps/desktop/test/daemon-pane-agents.test.ts` "is taken by the next daemon": the start at line 115 stands on the wait at line 114; the start at line 120 on the next daemon's lists, shown reached by its `ready`, at line 118
- `apps/desktop/test/chain-handover-pane.test.ts` "waits between two stages for an agent": the events at lines 208 and 209 stand on the pane's start and the framer's, shown reached by the waits at lines 205 and 207; the read at line 215 on the chain's wait, shown reached by the lists that carry its sentence, at line 211; the read of the stages, at line 218, on the chain at rest, awaited there
- `apps/desktop/test/daemon-panes-claude.test.ts` "drops the stage a changed pane's session told": the event at line 435 and the read at line 436 stand on the pane's first launch and the stage it told, shown reached by the waits at lines 431 and 434; the read at line 445 on the change of the account, shown reached by its answer, the third launch and the lists that carry the new account, at lines 439, 440 and 442
- `apps/desktop/test/daemon-panes-alive.test.ts` "counts the panes that are alive": the events and reads at lines 91 to 95 stand on the pane working and the role session working, shown reached by the waits at lines 82 and 89, and each read after an event on the event's call having returned
- none in `apps/desktop/test/pane-agents.test.ts`, `apps/desktop/test/keep-awake-wants.test.ts`, `apps/desktop/test/chain-start-refusal.test.ts`, `apps/desktop/test/hooks-files.test.ts`: calls of functions with values; `apps/desktop/test/background-agents.ts`: a read of the fixture
