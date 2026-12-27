# Plan: a pane says that it works, and how it ended

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| **The daemon sends one field beside the pane's state** (H1), read from #2050's set | A reader that forgets the field reads the session's turn alone | chosen: the field is one fact with one source, a window of an earlier build ignores it, and one shared reading serves the readers |
| **A helper moves the state only while it asks the person**, and its going on or its end gives back what the session's own events left | A helper that was answered and runs a long tool keeps the pane waiting until the tool ends, as a session's own does today | chosen over keeping the rule that takes the last event of anyone. That rule's premise, that an event in a pane is the session's, does not hold once a helper outlives a turn |
| The daemon's `paneWorks` and the window's reading are two rules | They drift apart, and the line says one thing while a chain's start says another | chosen: one rule in the shared module, which `paneWorks` calls with the set's answer |
| **A held act keeps its sentence while the helper asks the person** (S7) | The line says "Needs you" and the act says that an agent "is working", so a person may wait for an agent that waits for them | chosen: the hold is right, since the helper goes on once it is answered, and the line and the pane already show what it asks. A second wording would have to stand in each held act for one short state |
| **A line that works only by a helper shows no age** | The person does not see how long the helper has worked | chosen: the time the lists hold is the end of the session's turn, and "Working" beside it would be false |
| **The working mark on the tab of every pane at work**, drawn as "A state's mark" of `docs/design.md` | Several marks turn at once in a full strip | chosen: a mark for helpers alone would make a bare tab mean two things |
| **"Finished" is told once, when the pane stops being at work** | The person is not told that the session's own turn ended beside a helper | chosen: what they asked for is not finished then, and an ask of either still tells |
| **The dialogs that always ask add a note to the pane's name** | A long list grows by a few words | chosen: those dialogs ask already, so they need the fact and no second question |
| **Three endings of a pane's line**: by a signal, by its own exit, and by its own exit after Owlery ended it (S13 to S15) | A person who greps the line for "code" misses a signal | chosen: the line alone is what stays of an ended pane, and each ending is a different fact |
| **The adapter's event `exit` names the signal and gives no code where a signal ended the process** | A third adapter that gives neither | chosen: the two sentences that read the event stop saying a code no process gave |
| What the note, the tooltip and the resume's line say, beyond what `design.md` states of them | A sentence that a case holds changes, and the case with it | left to the build: no program reads the words, and each fact they must hold is a scenario |
| Whether a helper that starts or ends while the session's turn runs sends a list | A dialog drawn during a turn lacks the note | left to the build: the pane is at work either way, and the list at the turn's end carries the field |
| How the state module learns that a helper which asked has ended with no event of its own | The pane keeps waiting for an ask that nobody can answer, which S7 and S8 forbid | left to the build: the scenarios state the result, and the module has one caller |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing. It does not wait for #2050, and it can merge by itself | *Scope* item 7, S13 to S17, R4, the last row of `## Rule changes` and the last row of `## Removes` | In `apps/desktop`: `node scripts/test-in-electron.mjs test/<file>` for each file that `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints, a file the sandbox refuses left to the broad gate; `pnpm run typecheck`; `node scripts/documents-check.mjs`. The cases of S13 and S15 run a real terminal, which is the path a person's pane takes | 9265bdf32 |
| 2 | #2050's work, taken by merging the base once it is there | *Scope* items 1 and 2, and item 6 on the daemon's side: H1, S1 to S3, the line a resume prints in S12, S18, R2, R8, R5's statements in the daemon and in `docs/architecture.md`, the first and the third row of `## Rule changes` with what the sixth asks of `docs/architecture.md`, and the first two rows of `## Removes`. `closeAsks`, a statement of R2, is phase 4's | As phase 1 | b43b89dac |
| 3 | H1 of phase 2, by which a pane still reads at work once a helper's calls no longer move its state | *Scope* item 3, S6 to S8, R1 and the second row of `## Rule changes`. The case of #2050 that waits for the state working after a helper's tool call is rewritten to wait for the pane being at work | As phase 1 | 5aa3256c4 |
| 4 | H1 of phase 2 | *Scope* items 4 and 5, and the window's side of item 6: S5, S9 to S11, the offer of S12, R3, R5's statements in the window and in `docs/design.md`, R6, R7, the rows of `docs/design.md`, the screenshots of a tab at work and of the close dialog, and `user-flow.md` | As phase 1; `OWLERY_BACKGROUND=1 pnpm run test:app` for the files of the layer `app` that read a changed path; `pnpm run screenshots`, of which the views this phase changes are opened, and with them `file-held`, whose sentence #2050 changed. Then the orchestrator's run on the real path, since it starts an agent. Its stages: build and open the app on a scratch repository; have a Claude Code pane leave one agent in the background that works for some minutes; read the line, the tab and the count; press "×" and cancel; close the window and open it again; read the lists after the agent ended; then start a second agent, archive the work item, and read the archived pane's last line. Its bound is 30 minutes. Its time stands within the account's usage limit, the model's speed and the installed version of Claude Code | 8710ae691 |

## Overlap with the release

As read on 2026-12-27. The rows name the works whose branch or frame touches a file or a rule of this one.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #2054, #2055, #2050 | `apps/desktop/src/daemon/daemon-panes.ts`, `apps/desktop/src/daemon/pane-agents.ts`, `apps/desktop/src/daemon/daemon-clients.ts`, `docs/architecture.md` | theirs, before phase 2 | H1 is their set. Phase 1 meets it in the exit handler alone, and git merges that or the later of the two mends it |
| #2011, #2012 | `apps/desktop/src/daemon/adapters/claude.ts`, `apps/desktop/src/daemon/adapters/adapter.ts`, `apps/desktop/src/daemon/daemon-role-sessions.ts` | theirs | They are built. Phase 1 changes the event `exit` and the sentence that reads it, which they leave as they are |
| #2017 | `apps/desktop/src/shared/line-state.ts`, `apps/desktop/src/shared/notices.ts`, `apps/desktop/src/daemon/last-look.ts`, the rule of a line's state in `docs/product.md` | theirs, before phase 2 | It is built and adds rows to the line's rule, whose numbers move. This frame names the rows by what they say |
| #2016 with #996, and #2026 with #2074 | `apps/desktop/src/shared/notices.ts` and the rule of a line's state in `docs/product.md` | either | They change what a merge, a stop and a question give. The later one takes the other's clauses |
| #2072 | `apps/desktop/src/renderer/stage.ts` | either | They change when an answer of the daemon redraws the stage. This work gives the ended pane's bar another sentence, through `apps/desktop/src/renderer/view/pane.ts` |
| #2019 with #2066 | `apps/desktop/src/renderer/view/removal.ts`, `apps/desktop/src/renderer/view/diff.ts` | either | Other functions of the same files |
| #2049 | `docs/architecture.md`, on what keeps the daemon | either | It counts a pane's running process, which this work does not change |
| the works that change rows of `docs/design.md`, `docs/product.md` and `docs/architecture.md` | the same files, other rows | either | The later one merges the base |

## Operational impact

- A daemon keeps its build until it is replaced, so the window shows the tab's mark, the note and the new line once the daemon of this build runs. The person sees nothing false before that: the window reads the absent field as today.
- `panes.json` keeps its form. The value that says the agent worked is true in one more case.
- Phase 1 can merge by itself: it ends #1843 and holds no part of #2076. Phases 2 to 4 deliver #2076 together.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| | | | |
| 2026-12-27 | What did the reading of the frame against the issue propose? Proposals 0, agree 0, agree with a change 0, reject 0 | the frame of this commit, as the framer handed it back | `skills/implement/frame-reading.md`, *The frame is read against the issue at the spawn* |
| 2026-12-27 | Is each part of *What the daemon could do beyond the issue* taken? None is. They are lines of #2006 | none meets a condition of an issue | `docs/roadmap.md` *How a finding becomes an issue* |
| 2026-12-28 | Which prefix the pull request's title takes: `fix:`. Two readings that were false are put right: a pane that read as finished, and closed unasked, while its agent worked, and a last line that said a killed program exited with code 0. The tab's mark says the first of them where a person looks, and gives them nothing new to do | the diff: `apps/desktop/src/`, its cases and the documents of the policy root it names | the plugin's `skills/commit-pr-convention/SKILL.md`, *Commit messages* |
| 2026-12-28 | Whether the start of an agent answers the session's own ask to start one, which S6 did not weigh: yes. The session works from that start, by the names of the tools that start an agent (`apps/desktop/src/daemon/agent-events.ts#startsAgent`). The issue's first *Done when* item is met and not narrowed, and the base read the pane at work at the agent's first call | finding 3 of `trail/rounds/round-1.md` | issue #2076, *Done when*; S6 of `frame/design.md`, corrected with this row |
| 2026-12-28 | How "Finished" is told once where Claude Code tells an agent's end before the session's turn on its report: the agent counts until the session's next event, for 5 seconds at most. The parts this adds are `Session.reports`, `REPORT_WAIT_MS` with the option `reportWaitMs`, `endEventWaits` and three private methods in `apps/desktop/src/daemon/daemon-panes.ts`, and `PaneAgents.holds` | finding 2 of `trail/rounds/round-1.md`, and the two runs on the real path with Claude Code 2.1.358, in which each of four ends came up to a second before that turn | S2 and S3 of `frame/design.md`, S3 corrected with this row |
| 2026-12-28 | How long a notification with no ask beside it makes a pane wait: until the next event of anyone, kept in `PaneState.notified` apart from the session's own state. A pane never stays at "Needs you" where nobody is asked | finding 1 of `trail/rounds/round-1.md` | S7 of `frame/design.md`, corrected with this row |
