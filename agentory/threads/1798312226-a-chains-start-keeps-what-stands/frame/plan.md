# Implementation Plan: a start of the chain keeps what stands

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| A start is refused over a loose record, before any session, and names the file | A person has to commit or take back the file before the chain goes on | chosen: the text may be anybody's, and only its owner can say whether it is whole. The policy decides the same way for `routing.md` |
| The refusal covers the records a stage writes whole from the head's text, and no other file of the directory | A record of a kind that a later work adds is not covered until the module names it | chosen: the other files lose nothing at a start, and a refusal over them would stop the starts that take them up |
| A record that Owlery's own cut stage, settlement, weighing or failed pass left is no reason to refuse | A hand edit of that one record in that moment is written over (*Cases left out*) | chosen: without it, each daemon's end between a write and its commit would leave a chain that no longer goes on by itself |
| The pane's `start` and `owed` refuse, and the commands that record an answer do not | A session that skips `owed` can still write over a record | chosen: a commit that a hook refused leaves the answer loose, and the same command records it again. The send of line comments refuses too, since it writes a record of its own |
| The daemon gives the head's verdict in the field that carries the worktree's today | A loose verdict is not seen in the window until a start names it | chosen over a second field: every reader of every build then follows one reading, and the start judges by the same commit |
| The base's word and the base that git reads are two values, and every reader takes the second | A reader that is missed keeps the defect silently | chosen: the word belongs to the record's grammar. The build finds the readers from the callers of `apps/desktop/src/daemon/chain/standing.ts`, and B1 to B4 hold one of each kind |
| After round 1, a recorded commit gives way to the base branch where four things hold: the base stored for the work item, or named to the chain command, is a branch; its name is odd; the branch stands; and it holds the recorded commit | A record written against another base's commit, which the odd branch also holds, is read against the odd branch | chosen: the record cannot name an odd branch, so the stored name is what says which branch the commit stood for. Where one of the four fails, the record rules as today |
| The daemon keeps, for each live pane, the set of its session's agents that have not ended, from events of the session's hooks | An end that no event tells holds the start until the session's next turn ends or the pane closes | chosen. An agent enters at `SubagentStart`, or at a later event of its own where the set does not hold it and its end was not told. It leaves at `SubagentStop`. At the session's own `Stop` with a list of what runs in the background, the set becomes the agents and workflows of that list. An agent of the kind teammate leaves at its own stop alone. The set is empty once the pane's process ended. It is not stored |
| Where the run of phase 3's first stage shows that an agent the person stops ends with neither `SubagentStop` nor a turn, its end is read from the session's log, as an interrupted turn is read today | The log's format is not public, so a later version may stop saying it, and A5's way then stands alone | chosen for that outcome alone. Where an event or a turn does come, nothing reads the log for it |
| Where that run shows that the ids of the list are not the ids of the events, the list decides by whether it holds an agent at all | An agent whose end is lost beside another that runs is held until that one ends too | chosen for that outcome alone |
| A pane's agents answer in one place whether an agent works, for each reader of *Scope* item 4, and the start alone has a sentence of its own for them | A person's word given while a pane's agent works waits for its commit longer than today | chosen: that commit beside an agent that edits is the same defect, and today it waits at each of the agent's tool calls already |
| The full text of the refusals | No party reads it by spelling but the build's own cases. L1, L5 and A1 say what each states | left to the build: no person and no program breaks on either wording |
| Whether an earlier phase's reader of the base takes the second value as an argument or finds it in the standing | Nobody outside `apps/desktop/src/daemon` reads it | left to the build: no other person, program or phase breaks on either way |
| Each further statement of R1 to R3 outside the policy root that the searches did not print | A comment that says the old fact | left to the build: the proofer stands on what the build found, in `trail/phases/phase-N.md` under `## What this phase found` |
| The events A3, A5 and A7 rest on, as the real session gives them | A case that sends events no session sends | left to the build: phase 3's build takes them from H4, and the proofer reads which outcome held in `trail/phases/phase-3.md` under `## What this phase found` |

## Phases

No phase stands on another, and each can merge alone.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A start of the chain is refused over a verdict or another record that nobody committed, and the window offers a start by the verdict the branch holds. *Scope* items 1 and 2, H1, L1 to L8, R1, and the first two rows of `## Rule changes`. Begins `user-flow.md`. | In `apps/desktop`: `node scripts/test-in-electron.mjs test/<file>` for each file that `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints, a file of a layer the sandbox refuses left to the broad gate as a row of `gaps.md`; `OWLERY_BACKGROUND=1 pnpm run test:app` on the printed files of the layer `app`; `pnpm run typecheck`; `node scripts/documents-check.mjs`. The runs on the real path are cases: L1 and L7 in the layer `daemon`, with the daemon, git and the press as they are, where the refusal comes before any agent would start; L5 with the chain command itself in a real worktree. | 53c07ca0b |
| 2 | nothing | A merge of the base reads as the base's work, whatever characters the base branch's name holds. *Scope* item 3, H2, H3, B1 to B6, R2, the row of `## Removes`, and the third and fourth rows of `## Rule changes`. | The commands of phase 1, and `pr-check`'s cases through the files of `apps/desktop/test` that the listing prints. The runs on the real path are cases with a real repository whose base branch is named `release/1.0+rc`: B1 through the daemon's read of the branch, B2 through the environment a pane is given and the chain command run with it, B3 through the prompt the daemon hands a crafter, whose session is a stand-in that this phase does not change. | f897960b8 |
| 3 | nothing of phases 1 and 2; H4, whose events the orchestrator hands over before this phase's spawn | The daemon starts no chain while an agent that a pane's session started still works, and keeps the Mac awake for it. *Scope* item 4, H4 as a fixture, A1 to A8, R3, and the last two rows of `## Rule changes`. | The commands of phase 1. Two runs on the real path are the orchestrator's, since each starts an agent. **Before the spawn**, the issue's third *Done when* item: a real interactive Claude Code session in a scratch repository, with hooks that write each event's input to a file. Its stages: an agent in the background that ends by itself after a silence of a minute; one that the session stops; one that the person stops in the pane while the session is idle; a turn interrupted while an agent runs in it; one turn after each, with nothing in the background. It answers `frame/questions.md` Q1. Bound: 25 minutes. **After the build**, the first two *Done when* items: the built app, a work item with a build, a Claude Code pane whose session leaves an agent in the background; a press during its silence is refused; after its end a press starts the chain, which is then stopped; the same with an agent the person stops, and with the pane closed. Bound: 30 minutes, with the build of the app. Neither bound is set from a run. Limits outside the repository for both: the usage limit of the Claude account the sessions run under, the speed of the model's answers, and the version of Claude Code installed. | |

## Overlap with the release

Read on 2026-12-27 from the issues and from the frames in the other items' worktrees. The frames of #2016 with #996 and of #1744 with #2010 held no scope yet, and the others were still being written.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #2021, #2022 (item 4) | `apps/desktop/src/daemon/build-stages.ts` and the code of the chain command that records an answer, and what a cut stage leaves, which L4 reads | #2021 | It changes what a taken-back commit leaves loose or commits. Phase 1's exemption is then written once on what stands |
| #2013 (item 5) | `apps/desktop/src/daemon/daemon-reads.ts`, and the branch of a merged work item, where a start is refused already | either | No sentence and no rule is changed by both |
| #2017 (item 2) | `docs/architecture.md` *Code runs the order, the orchestrator judges*, in other rules | either | The two change no sentence in common |
| #2044, #2053 (item 6) | `apps/desktop/src/daemon/daemon-line-comments.ts`, and what a send is refused for: phase 1 adds one refusal (L8) and phase 3 rewrites one comment | either | One refusal and one comment on this side |
| #2015's second part (item 8) | `docs/architecture.md`, in other rules | either | Its phases 5 and 6 change the sorting of findings and two definitions of the role bundle, and this work changes neither |

#2016 with #996 (item 1) and #1744 with #2010 (item 3) meet this work in no file, rule or check their issues name.

## Operational impact

No migration, no new dependency and no change of a stored form. The release's version move is the settle's. A pane opened by this build on a base branch with an odd name finds the branch's name in `OWLERY_BASE`, where an earlier build gave the commit. Each Claude Code pane runs two more hooks, `SubagentStart` and `SubagentStop`, which hand their input to the daemon as the others do.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| | | | |
| 2026-12-27 | What did the reading of the frame against the issues propose? Proposals 0, agree 0, agree with a change 0, reject 0 | the frame of this commit, as the framer handed it back | `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
| 2026-12-27 | What the run before phase 3 showed: phase 3 builds the set as decided and reads no log | `questions.md` Q1. Three facts phase 3 meets: the `SubagentStop` of an agent still lists that agent as running, so its own id outranks its own list; the interruption of a turn sends no event; and a `SubagentStop` with an empty `agent_type` names an agent no event started. The run took 13 minutes of its bound of 25 | "`frame/plan.md` *Phases*, the row of phase 3" |
