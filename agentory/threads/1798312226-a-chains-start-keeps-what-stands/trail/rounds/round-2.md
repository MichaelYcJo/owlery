# Review round 2: 1798312226-a-chains-start-keeps-what-stands

```aicd
target: 4c493b42ec5fe994ee74668815c589956fa4271e, fixes 31f6b9780404e532331e07f23313d71e66672365..4c493b42ec5fe994ee74668815c589956fa4271e
```

The verifying round over the fix pass of round 1, by the proofer that ran round 1. The branch's own commits in the range are `85430e86e`, `0ad33aa36`, `ac6737e4a`, `d81b8b987` and `b07fdf0e4`. `4c493b42e` merges the base, which brought #2110. The round leaves nothing open.

## Findings

None.

## Confirmations

```aicd
confirms: round-1#1
```
What holds: the probe `says` of round 1, run again at the target on a pane whose turn ended beside an agent, gives `handHeld` "A session of the work item, or an agent it started, is working." and refuses the send with "A session of the work item, or an agent it started, is working. Send the comments once that has ended." After the agent's end `handHeld` is null. The other sentences were read at `apps/desktop/src/daemon/word-tries.ts:105`, `apps/desktop/src/daemon/cut-stage-files.ts:216`, `apps/desktop/src/daemon/decision-carry.ts:35`, `apps/desktop/src/daemon/chain/says.ts:415` and line 19 of `changelog.md`. The class is covered. The `git grep` of round 1 prints, under `apps/desktop/src`, the constant, its one use and five comments that name the agent in the same sentence. A wider search, for a session, a pane or an agent beside a word for working, ending or waiting, over the daemon, the window, the protocol and `docs/`, found one more sentence a person can read that names a session alone, at `apps/desktop/src/daemon/chain-start-refusal.ts:193`. It is right: line 192 has answered before it where an agent works.

```aicd
confirms: round-1#2
```
What holds: the case "is refused for the pane's own work item alone, and taken for another" stands at `apps/desktop/test/daemon-pane-agents.test.ts:101`. With the condition on the work item taken out of `apps/desktop/src/daemon/daemon-work-items.ts:758`, it fails at line 108, where the other work item's start gets the agent's sentence, and the file's other 8 cases pass.

What matched: whether each changed sentence says what the code does. Each changed line of the 21 source files was read, and the changed sentences of `docs/architecture.md`, `docs/product.md` and `docs/roadmap.md` with their Korean editions. Each describes a read of `WorkItemsSubject.works` (`apps/desktop/src/daemon/daemon-work-items.ts:762`), which is true for a session of a live pane, an agent such a session started and a headless session. The two editions say the same. The line of a chain that waits, "The chain waits for a session of the work item, or an agent it started, to stop working before the next stage.", is said by `apps/desktop/src/daemon/chain-turn.ts:101` where `works` is true. The setup command's line is said where it is false and the command runs. "To stop working" holds for a session, whose turn ends and which does not end itself, and for an agent. The old line named the pane and was wrong for a headless session too.

What matched: whether the merge of the base holds with this work. Git resolved it alone. In `apps/desktop/src/daemon/chain/standing.ts` and `apps/desktop/src/daemon/chain/step.ts` the fields `named` of this work and `partHead` of #2110 stand side by side. A later part of a work item on the base `release/1.0+rc` was run at the target: the standing reads the branch, `partHead` is the branch's commit, and the part's bounds count 2 rounds of the earlier part and a ceiling at round 8. Read against the recorded commit alone, as before this work, the same history gives no earlier part and the ceiling at round 6. So the two works need each other here, and they fit.

What matched: whether `apps/desktop/src/daemon/plan-parts.ts` and the start beside loose records agree on the folder they share. A settle reads `decisions.md`, `frame/plan.md` and `gaps.md` of a work item's directory in the release's own checkout, and `loose-records.ts#writtenWhole` names none of the three, so no file is a reason for both. A plan with an open phase that no commit holds keeps the directory by the settle's read and does not refuse `owed`, which reads the phases from the head. A round record of the later part, and an edit of the earlier part's round record, that no commit holds are each refused by name.

What matched: whether the records a later step acts on hold at the target. The range changed `changelog.md` alone among them. Its line 19 names staging, committing and saving beside the send, which `apps/desktop/src/daemon/hand-git-act.ts:157` holds back by the same read.

What matched: the one line `case-candidates.mjs --new` prints, `paired` for `apps/desktop/test/chain-judgments.test.ts:103` and `apps/desktop/test/comment-stages.test.ts:161`. The case stands, as round 1 judged: one writes back a round's record and the other a batch's, by two paths of the stage. The new case of finding 2 is in no line.

Cases that drive another program:

- `apps/desktop/test/daemon-pane-agents.test.ts` "is let go in the event of the agent's own end": the reads at lines 92 and 93 stand on the end of the turn, shown reached by the wait at line 91; the read at line 96 stands on the event at line 95, whose call returns with the lists sent; the start at line 98 stands on the list without the hold, shown reached by the wait at line 97
- `apps/desktop/test/daemon-pane-agents.test.ts` "is refused for the pane's own work item alone": the events at line 106 stand on the pane's start, shown reached by the wait at line 105; the starts at lines 107 and 108 stand on those events, whose calls have returned
- `apps/desktop/test/daemon-hand-git-pane.test.ts` "refuses staging while a live pane": the acts at lines 38 and 39 stand on the pane at work, awaited at line 37; the act at line 46 on the gate's turn, awaited at line 45; the read at line 51 on the acts' answers, each awaited
- `apps/desktop/test/daemon-hand-git-pane.test.ts` "refuses a commit while a pane": the commit at line 69 stands on the pane at work, awaited at line 68; the commit at line 73 on the gate's turn, awaited at line 72; each push on its own answer, awaited there
- `apps/desktop/test/daemon-hand-save.test.ts`, the case whose refused save is read at line 176: the second save stands on the first's commit in its hook, shown reached by the wait at line 166; the hook's release on the headless session at work, shown reached by the wait for its message; the read on the save's answer, awaited there
- `apps/desktop/test/daemon-record-reads-pane.test.ts` the case whose lists are read at line 37: the decision at line 30 stands on the session's start, shown reached by the wait at line 27; the read on the lists, awaited at line 35. The session stays at work through the stand-in's own 100 ms, as before this work
- `apps/desktop/test/daemon-route-commit-panes.test.ts`, the case whose refused answer is read at line 143: the batch's commit stands on the change that waits, shown reached by the wait at line 137; the read at line 144 on the refusal, awaited at line 143; the case's end on the commit, awaited at line 146
- `apps/desktop/test/daemon-route-work-item-panes.test.ts` "sends the stored answer as the work item's route while its commit waits": the read at line 108 stands on the change that waits, shown reached by the wait at line 107; the read at line 117 on the failed try, by the wait at line 116; the reads at lines 120 to 122 on the commit, by the wait at line 119
- none in `apps/desktop/test/chain-store.test.ts`, `apps/desktop/test/cut-stage-files.test.ts`, `apps/desktop/test/hand-git-act.test.ts`, `apps/desktop/test/route-change.test.ts`, `apps/desktop/test/view-decisions.test.ts`, `apps/desktop/test/view-file-edit.test.ts`, `apps/desktop/test/wait-word.test.ts`, `apps/desktop/test/word-taken.test.ts`, `apps/desktop/test/word-tries.test.ts`: calls of functions with values; `apps/desktop/test/daemon-word-cases.ts`, `apps/desktop/test/file-edit.test.ts`, `apps/desktop/test/screenshots-edit.ts`, `apps/desktop/test/unsaved-edit-kept.test.ts`: the text of a constant beside the cases, and no case, act or wait

One subject: `apps/desktop/src/daemon/chain-command-stages.ts` holds the chain command's subcommands that hand a step and record its answer, and the range's further lines there are the base's.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The start beside an agent of a real session in the built app, which another agent runs now | `agentory/threads/1798312226-a-chains-start-keeps-what-stands/gaps.md` *Not verified*, row 4 | the orchestrator, before the preflight |
| The view `file-held` of the screenshot run, which waits for the new sentence in the head of a file. The text was read to be the daemon's own, and no run has drawn it since the change. The broad run skips it, and no row of `gaps.md` names it, though the diff changes paths of the `screenshots` entry of `agentory/config.json` | `apps/desktop/test/screenshots-edit.ts:17` | the orchestrator, by `pnpm run screenshots` or by leaving it to #2076, whose phase 4 takes that run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_item.test.ts`: the cases of `daemon-pane-agents.test.ts` with `paneAgentWorks` counting the panes of each work item | 8 passed, and "is refused for the pane's own work item alone, and taken for another" failed at line 108: expected `done`, received the sentence that names the agent |
| `node scripts/test-in-electron.mjs test/test_tmp_says.test.ts`: the probe of finding 1 at the target, a pane whose turn ended beside an agent | State `finished`, `handHeld` "A session of the work item, or an agent it started, is working.", offer `first`; the send refused with that sentence and "Send the comments once that has ended."; the press refused with the agent's sentence; `handHeld` null after the agent's end |
| the same file, a second part that was to read a waiting chain's line | It read nothing: its stand-in never held the stage, so the chain ended before the events. The line is read by "waits between two stages for an agent" of `apps/desktop/test/chain-handover-pane.test.ts`, and its text by `apps/desktop/test/chain-store.test.ts:156` |
| `node scripts/test-in-electron.mjs test/test_tmp_parts.test.ts`: a later part of a work item on `release/1.0+rc`, and `owed` beside a plan, a round record and an edit of an earlier round record that no commit holds | Base `release/1.0+rc`, `named` the recorded commit, bounds `{"earlier":2,"ceiling":8}`; against the recorded commit alone `{"earlier":0,"ceiling":6}`. Beside the plan `owed` gave the gate. Beside each round record it exited 1 and named the file |
| `git grep -n -E "session of the work item (is working|works)|SESSION_WORKS" -- apps/desktop/src apps/desktop/test` | 7 lines under `src`, judged above, and titles and comments of cases that set a session at work under `test` |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | one line, `paired`, judged above |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | the four files round 1 judged; the fix pass grew none of them |
