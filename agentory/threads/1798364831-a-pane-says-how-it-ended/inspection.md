# Inspection: 1798364831-a-pane-says-how-it-ended

## Claims re-run

The breaks ran in a clone under the inspector's scratch directory at `12269b8f1`, each written, run and restored alone. `<launcher>` is `node scripts/test-in-electron.mjs`, run in `apps/desktop`. The two commits since are a sentence of `changelog.md` and a merge of the base with nothing resolved by hand, and the change outside this directory is the same patch at both commits.

| Claim | Source | Command | Result |
|---|---|---|---|
| `round-1#1` and `round-1#3`: a notification's wait and the start that answers an ask are held by their cases | `trail/rounds/round-1.md`, the `answer:` of findings 1 and 3 | `agentic mutate src/daemon/pane-state.ts`, six breaks: which end of an agent ends the notification's wait (two ways), the tool the start answers, a session that waits already, the first of two notifications, a session that begins anew. `<launcher> test/pane-state.test.ts --bail 1` | holds: 6 red, each by the case of its rule |
| `round-1#2`: an agent's end is held for the turn on its report, let go at an agent that asks or starts again, and ended by the session's next event | `trail/rounds/round-1.md`, the `answer:` of finding 2 | `agentic mutate src/daemon/daemon-panes.ts`, the three lines broken in turn. `<launcher> test/daemon-pane-agents.test.ts test/daemon-panes-sessions.test.ts --bail 1 -t '#2076\|signal where one ended'` | holds: 3 red, each by a case on the daemon's lists or its hold |
| The last line of a pane names the signal | `trail/phases/phase-1.md`, "Each new case was seen red" | the same call, `paneEnded(exitCode, 0, terminal.killed)`; and `agentic mutate src/daemon/process-ends.ts`, two breaks, with `test/process-ends.test.ts` | holds: 3 red. With the signal cut, the pane's line read `[process exited with code 0]`, as at the base |
| A turn that ends beside an agent tells no finish, and a later wait is told again | `trail/phases/phase-2.md` and `trail/phases/phase-3.md`, the breaks of `notices.ts` | `agentic mutate src/shared/notices.ts`, two breaks, with `test/view-notifications.test.ts` | holds: 2 red |
| The line and the close read the pane at work, and not the session's state alone | `trail/phases/phase-2.md`, the break of `line-state.ts`; `trail/phases/phase-4.md`, the breaks of `view/pane.ts` | `agentic mutate src/shared/line-state.ts` with `test/line-state.test.ts`; `agentic mutate src/renderer/view/pane.ts`, two breaks, with `test/view-pane.test.ts` | holds: 3 red |
| `round-3#1`: an agent's end takes "Needs you" away while the session's second question stands, and the base kept it | `trail/rounds/round-3.md`, finding 1 | a probe over `PaneState` with the finding's events; the base's `deliverEvent` read | holds: `waiting` at the notification, `working` at the agent's end. At the base an agent's end maps to no event, so it moved no state |
| The runs on the real path | `gaps.md`, rows 2 and 3 | the logs of the run at `7ba753e44` and of the run with two agents, which the orchestrator kept, read against each sentence of the two closures | holds: each point the closures name stands in the logs. The pane read finished once after each agent's end, and an ask to start an agent ended at that agent's start |
| `changelog.md` says how the line of an archived pane reads whose program catches the hangup | `changelog.md`, "A pane that Owlery ended says so" | a probe over `paneEnded` with the codes 0 and 129, and the log of the run at `7ba753e44` | holds: the line gives the program's code, and Claude Code's archived pane said `code 129`. The sentence said `code 0` until `1c348af56` |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #2076: a pane whose session's own agent has not ended reads as at work, in the inbox, on the tab and in the counts | `apps/desktop/src/shared/pane-at-work.ts`, read by `line-state.ts`, `notices.ts`, `tabs.ts`, `tab-strip.ts`, `view/pane.ts` and `PaneAgents.paneWorks`, which the daemon's count reads; the shots `pane-at-work` | holds |
| #2076: it stops reading so when that agent ends, is stopped, or the pane closes | `daemon-panes.ts` `keepState`, `awaitReport` and the exit handler; `pane-agents.ts` `told` | holds: at the session's next event after the end, or 5 seconds later; a stop that no event tells, at the end of the session's next finished turn; the process's end, at once |
| #2076: a press that closes such a pane asks first, and names that an agent still works | `tabs.ts` `closePanes`, `view/pane.ts` `closeSays`; the shots `close-asks`; the run on the real path | holds |
| #2076: a case holds each, red without the change | the rows of `## Claims re-run`; `trail/phases/phase-2.md` to `phase-4.md` | holds |
| #1843: the exit line of a pane that a signal ended names the signal | `process-ends.ts` `paneEnded`, called in the exit handler of `daemon-panes.ts` | holds. A program that catches the hangup and exits is not ended by it, and its line says that Owlery ended it |
| #1843: a pane whose process ended by itself keeps its line | the same | holds |

## Notes

No note.

```aicd
target: 7099067ddc3625af22424b95212b650cfe702083 against f2dfb428bfb810d8781546092e64de5d09e32f36
Verdict: cleared
```
