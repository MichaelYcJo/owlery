# Design: a start of the chain keeps what stands

The tree as read at `060c452a2`.

Words used below. A work item's **chain** is the run of stages the daemon makes for it, or that a pane's session makes through the chain command. A record is **loose** where its file in the worktree differs from the one the branch's head holds, and the file stands. An **odd name** is a branch's name that git takes and a review record's `target:` line does not, such as `release/1.0+rc`. A pane's **own agent** is an agent that the pane's Claude Code session started.

## Scope

1. **A start of the chain is refused over a loose record that a stage would write over** (#2054; L1 to L5, L8). The records are those a stage writes whole from the text the head holds: `inspection.md`, `trail/gate.md`, and the records in `trail/rounds/`, `trail/comments/`, `trail/gate-failures/` and `trail/merges/`. The judgment is one module of its own, `apps/desktop/src/daemon/loose-records.ts`, which the daemon's start, the chain command and the send of line comments ask. The send writes a batch's record before it starts the chain, so it is held to the same rule.
2. **The verdict the window reads is the one the branch's head holds** (#2054; L6, L7), as H1 states it. The daemon's read of a work item's records gives it. The offer of a start and the inspector's place of the approval line read that one value, as today.
3. **Every reader reads the branch against the base branch, whatever its name** (#2055; B1 to B6). A commit stands for an odd name in the base word of a record and nowhere else, as H2 and H3 state it. The readers are the callers of `apps/desktop/src/daemon/chain/standing.ts` that hand it a base or take one from it.
4. **A pane's own agent that has not ended counts as work of the work item** (#2050; A1 to A8). The daemon keeps which agents those are in a module of its own, `apps/desktop/src/daemon/pane-agents.ts`. Everything in the daemon that asks whether an agent works then gives one answer: the start of a chain, the wait of a running chain between two stages, the send of comments, the commits of a person's word and route, the hold that keeps the Mac awake, and the count of agents at the daemon's stop.

Out, with why:

- **What the window draws of a pane whose own agent still works.** The pane reads finished, and its close asks nothing. It takes a field of the protocol, the inbox's order and new screenshots, and no *Done when* item asks for it. It is handed back as a finding.
- **A commit of a loose verdict by Owlery.** `frame/grounding.md` *Alternatives dropped* says why.

### Cases left out

| The issue's words | Case left out | What the tree gives in it once the work is built | Why it is left out | What handling it would take | Decision |
|---|---|---|---|---|---|
| "A verdict that stands only in the worktree is not written over by a start of the chain" | A person changes a record while the chain already runs, before the stage that writes it ends | The stage writes over the change, as today | The issue asks this of a start. The stage's session is paid for by then, so a refusal at its write would throw its answer away | A read of the worktree before each stage and at each write, and a place where a stage's refused answer waits | deferred 2026-12-27, #2006: the issue asks this of a start, and a refusal at the write would throw a stage's answer away |
| "a case holds each that has it" | A person changes a record of the very stage that did not finish, such as `trail/gate.md` after a gate stage the daemon's end cut, and starts the chain | The next run writes over the change, as today | Owlery's own text stands in that file at that moment, and only the run folder's copy could tell the two apart. The gate keeps no such copy | A copy of the gate's record in the run folder before each write, as other stages keep one | deferred 2026-12-27, #2006: Owlery's own text stands in that file then, and only an edit by hand of that very text is lost |
| "Each reader reads the branch against the base branch where it stands, whatever its name" | Round 1's record names a commit that the base branch of an odd name does not hold, as after a forced push of that branch | The branch is read against the recorded commit, as today | The record is then the one thing that says what was reviewed, and a base that the branch's name no longer holds may be another base, named with `--base` | A field of the record for the branch's name beside the commit, which the check on GitHub and earlier builds would have to read | deferred 2026-12-27, #2006: it takes an odd name and a forced push of the base, and the reading is the one of today |
| "an agent that a session of the work item's pane started" | The session is a `claude` that a person typed in a pane of the kind terminal | The start is not refused | The daemon registers its hooks with the panes it starts as Claude Code, and knows of no session in a terminal pane | Hooks in the person's own settings, which Owlery does not write | deferred 2026-12-27, #2006: the daemon sees no session there at all, the agent's own among them |
| "an agent that a session of the work item's pane started" | A command that the session left in the background and that is itself an agent or changes files, such as a script that runs `claude -p` | The start is not refused once the turn ended | The hooks name such a command a shell. A hold on every shell in the background would hold a work item for as long as a development server runs | A way to tell which command writes files, which no hook gives | deferred 2026-12-27, nothing owed: no hook tells which command writes files, and a hold on every one would last as long as a development server |

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| L1 A verdict nobody committed | Given a branch that holds a build and its routing, and an `inspection.md` with a `withheld` verdict that no commit holds. When the person presses the control that starts the chain. Then nothing starts, the file stands as it stood, and the refusal names the file, says that no commit holds it and that the chain would write over it, and says to commit it or take it back and to start again | a case of the layer `daemon`, red on today's code: the press, the file and the chain as they stand after it |
| L2 The other records | Given one of the other records of *Scope* item 1, loose. Then the start is refused in the same way. Where more than one is loose, the sentence names one and says how many more | a case for each kind of record over the module's judgment; one start in the layer `daemon` with a loose round record |
| L3 Every start | Given a loose record of L1 or L2. Then a start the daemon makes by itself is refused by the same sentence, as it is refused over a loose file outside the work item's directory, and what becomes of the chain is what that refusal gives there today | a case of the layer `logic` or `daemon` on one such start |
| L4 A stage that was cut goes on | Given a record that Owlery's own stage, settlement or judgment wrote and that the daemon's end, a refused commit or a failed pass left loose. When the chain starts again. Then it is not refused for that record, and the next run finishes the commit or runs the stage again, as today. Where the run folder keeps nothing that can be read of the cut stage and its record stands loose, the start is refused as in L1, and the person's commit of the file lets it go on | the cases that stand, among them `apps/desktop/test/chain-inspection-cut.test.ts`, `apps/desktop/test/chain-judgment-cut.test.ts` and `apps/desktop/test/chain-gate-failures.test.ts`; a case for the unreadable copy. at the base: the daemon ends between the write of the verdict and its commit, the record stands loose, the next daemon starts the chain, and one commit holds the verdict: `apps/desktop/test/chain-inspection-cut.test.ts`, "expect([verdicts(worktree), readsHead(worktree, INSPECTION)]).toEqual([["cleared"], kept.texts.find(({ path }) => path === INSPECTION)?.after]);" |
| L5 A pane's chain | Given a loose record of L1 or L2, and a session that runs `start` or `owed` of the chain command. Then the command is refused with the same facts and prints no prompt. The commands that record a stage's answer are not refused, so an answer whose commit a hook refused is recorded by the same command again | cases of the chain command, one on `owed` with a loose verdict, one that repeats `inspect` after a refused commit |
| L6 One reading | Given L1. Then the window offers "First inspection", or "Continue chain" where the chain stopped, by the rule that stands for a branch with no verdict, and the inspector's place shows none | a case of the layer `daemon` on what the work item carries; the cases that stand on the offer and on the approval line |
| L7 Once it is committed | Given L1, and then a commit of the file. Then the window offers "New inspection", the press starts the chain, and the new verdict is written after the one that stood | a case of the layer `daemon` |
| L8 The send of line comments | Given a loose record in `trail/comments/` under the number the next batch would take. When the person sends line comments. Then the send is refused with the same facts, the comments stay pending and the file stands as it stood | a case of the layer `logic` on the send's refusal, and one of the layer `daemon`, red on today's code |
| B1 After a clearance | Given a cleared inspection, a base branch of an odd name, and a merge of that branch that brought `other.txt`. Then the view says of the inspection what it says with a base named `main`, on the whole route and on the route of the inspection alone, and never that `other.txt` changed after the cleared commit | a case for each of the two routes, red on today's code |
| B2 A pane's chain | Given a base branch of an odd name, merged into a branch with nothing built. Then the environment of a pane names the branch (H2), and the chain command run there finds no build, as with a base named `main`, before round 1's record and after it | a case of the pane's environment and one of the chain command, red on today's code |
| B3 The crafter's range | Given such a merge and a phase or a fix pass to build. Then the prompt's range and its list of commits hold no commit of the base | a case on the prompt, red on today's code |
| B4 A round after the merge | Given such a merge after a round that holds. Then a round is owed where one is owed with a base named `main`, and nowhere else | a case that reads the step owed with each of the two names |
| B5 What a record says | Round 1's `target:` line names a commit where the name is odd, as today, and each later round's reader takes it. The verdict's line is H3's | the cases that stand on the round's record; a case that writes a verdict and has the pull request check read it |
| B6 Other bases | Given a base branch that is gone, a work item that stores no branch, a base whose name the line takes, or a round 1 record that names another base than the stored one. Then each reads as today | the cases that stand in `apps/desktop/test/chain-standing.test.ts` and `apps/desktop/test/inspection-state.test.ts` |
| A1 An agent left in the background | Given a pane whose session ended its turn and whose own agent has not ended. When a start of the work item's chain is asked for, by a press or by the daemon. Then it is refused at any moment of that agent's run, between two of its tool calls too. The refusal says that an agent the pane's session started still works, that the start can come once it has ended, and that closing the pane ends it | a case of the layer `daemon` or `pty` that sends the recorded events (H4); the run on the real path of phase 3 |
| A2 The agent ends | When the agent ends, whatever its outcome. Then the next start is not refused for it, and a chain that waited goes on with no act of the person | the same |
| A3 The agent is stopped | When the session stops the agent, or the person does in the pane. Then the next start is not refused for it | the same, by the sources of `frame/plan.md` *Alternatives considered* |
| A4 The pane ends | When the pane is closed, its process ends, or it starts again under another account. Then none of its agents counts any more | a case of the layer `daemon` or `pty` |
| A5 An end that is not told | Given an agent whose end no event told. Then the end of the next turn that the session finishes puts it right, since that event lists what still runs. A turn the person interrupts, or one an API error ends, gives no such list. Where no turn comes, the hold ends with the pane, and the refusal has named that way | a case that leaves out the end's event, then ends a turn with a list that does not name the agent |
| A6 What does not count | A command in the background, a monitor, a cloud session, and an agent whose end was told before a late event of its own | cases of the layer `logic` on the module |
| A7 An interrupted turn | When the person interrupts a turn. Then an agent that ran in the turn does not count, and where it goes on after all it counts from its next tool call at the latest. One that the session had left in the background goes on and counts throughout | a case that sends the interruption and then a tool call of the agent, and the recorded interruption beside an agent in the background |
| A8 The Mac stays awake | Given "While an agent works" and A1's state. Then the Mac is held awake until the agent ends | a case of the layer `logic` beside those that stand on the hold |
| O1 Older builds | A window of an earlier build beside this daemon reads H1 in the field it reads today. A daemon's end ends its panes, so no agent and no environment of an earlier build outlives it | no new case: no field, message or stored state changes its form |

## User flow

The work changes the flow of a person who starts a work item's chain: a start over a loose record, and one beside a pane's own agent, are refused with a way on. The work owes `user-flow.md`.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | `recorded.verdict` of a work item, in the lists the daemon sends, is the newest verdict of the `inspection.md` that the branch's head holds, in the form the field has today, and null where the head holds none, where it does not read, and until the branch was read. `framed`, `rounds` and `gate` beside it keep their reading of the worktree. For an archived work item it stays what the archive's records give | windows of this build and of earlier ones |
| H2 | `OWLERY_BASE` in a pane's environment holds the name of the work item's stored base branch, whatever the name, and the commit the work started from only where no branch is stored | the chain command, and a pane's session that hands the value to git |
| H3 | Where round 1's record names the base by a commit and the base branch is read, the base word of the verdict's `target:` line is `<that commit>@<the commit the base branch stands at>`, and the commit alone where the two are one. This is the form a base's name takes today with a commit in the name's place | the check on GitHub, through `pr-check/lib/base_gained.py`; the inspection sheet; earlier builds |
| H4 | `apps/desktop/test/fixtures/claude-background-agents.json` holds the hook events of the real session that the orchestrator runs before phase 3, in the order they came, with the date and the version of Claude Code, with names, paths and texts of the person's replaced. Its shape beside those facts is phase 3's | phase 3's cases, and a person who asks what the design stands on |

## Rule changes

| Rule | Document |
|---|---|
| A start of the chain never writes over a record of the work item that no commit holds: it is refused and names the file, in the daemon's chain and in a pane's, and what Owlery's own cut stage left is taken up again. | `docs/architecture.md` and `docs/architecture.ko.md`, *Code runs the order, the orchestrator judges*, *순서는 코드가, 판단은 orchestrator가* |
| The inspector's place of the approval line shows the verdict the branch's head holds. | `docs/product.md` and `docs/product.ko.md`, *The inspection*, *검수*, in the item "An approval line per work item" |
| Every reader reads the branch against the base branch where it stands, whatever its name, and only a record's `target:` line names a commit in place of a name it does not take. | `docs/architecture.md` and `docs/architecture.ko.md`, *Code runs the order, the orchestrator judges*, *순서는 코드가, 판단은 orchestrator가*, in the rule "A chain's base follows the records, and a branch that left its base is refused." |
| The commit the work started from stands in for the base branch where that branch is gone, and what the branch merged from the base then counts as a build. | The same documents and heading, in the rule "A work item whose chain does not run has one way on for that chain, or none." |
| An agent that a pane's session started counts as work until it ends, so no chain of the daemon's starts beside it, and the pane's end ends the hold. | `docs/architecture.md` and `docs/architecture.ko.md`, *Overall layout*, *전체 구성*, beside the rules that read a pane's state from its hooks |
| "While an agent works" holds the Mac awake for such an agent too. | The same documents and heading, in the rule "The daemon keeps the Mac from idle sleep while an agent works." |

## Statements of a rewritten fact

### R1 Where the verdict the window reads comes from

*Scope* item 2 and H1.

```
git grep -n -E "inspector's last verdict|The last verdict block" -- docs apps/desktop/src
git grep -n -E "마지막 판정" -- docs
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/chain-records.ts`, "of the gate's last run and the inspector's last verdict" | `rewritten` |
| `apps/desktop/src/shared/protocol-chain.ts`, "The last verdict block of the inspection" | `rewritten` |
| `docs/product.md` *The inspection*, "The records give the frame, the commits of the branch" | `rewritten` |
| `docs/product.ko.md` *검수*, "기록에서는 설계가 있는지" | `rewritten` |

### R2 What a base with an odd name is read as

*Scope* item 3, H2 and H3.

```
git grep -n -E "started from stands in for the base|시작한 커밋으로 베이스를 밝혔으면|as round 1's target would|1's target would name|[Ww]hat round 1's target names the branch against|by its commit, as the daemon names one|a base recorded as a commit is that commit|every reader of a base|기준을 읽는 곳은 모두|byBase: \[true, true\]" -- docs apps/desktop/src apps/desktop/test
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/chain-command-here.ts`, "A name the round block's `target:` line does not take is named by its commit" | `stands`, since round 1's line still names the commit |
| `apps/desktop/src/daemon/chain/standing.ts`, "What round 1's target names the branch against" | `stands`, since it says what the line names and not what git reads |
| `apps/desktop/src/daemon/chain/standing.ts`, "a base recorded as a commit is that commit" | `rewritten` |
| `apps/desktop/src/daemon/chain/step.ts`, "What round 1's target names the branch against" | `rewritten`, with what git reads the branch against beside it |
| `apps/desktop/src/daemon/daemon-panes.ts`, "What a pane's command is made from" | `rewritten` |
| `apps/desktop/src/daemon/daemon-panes.ts`, "1's target would name for the work item" | `rewritten` |
| `apps/desktop/src/daemon/inspection-state.ts`, "`base` is what round 1's target names the branch against" | `rewritten` |
| `apps/desktop/test/chain-standing.test.ts`, "expect({ stored, pane, commit, byBase: await recorded(base)" | `rewritten`: a record that names the commit gives no build where the stored branch stands |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, "The commit the work started from stands in for the base branch" | `rewritten` |
| `docs/architecture.ko.md` *순서는 코드가, 판단은 orchestrator가*, "베이스 브랜치가 없어졌거나, 브랜치 이름이" | `rewritten` |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, "Where the head holds a round 1 record, every reader of a base" | `rewritten` |
| `docs/architecture.ko.md` *순서는 코드가, 판단은 orchestrator가*, "head에 1회차 기록이 있으면, 기준을 읽는 곳은 모두" | `rewritten` |

### R3 When an agent of a pane works

*Scope* item 4.

```
git grep -n -E "live pane (of the work item says|or a headless session)|a pane alive whose state is|while a pane is alive with the state|holds while a pane's live process" -- docs apps/desktop/src
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/comment-send.ts`, "Whether a live pane or a headless session of the work item is working." | `rewritten` |
| `apps/desktop/src/daemon/daemon-clients.ts`, "What the line of the daemon's stop counts" | `rewritten` |
| `apps/desktop/src/daemon/daemon-line-comments.ts`, "Whether a live pane or a headless session of the work item is working." | `rewritten` |
| `apps/desktop/src/daemon/daemon-route.ts`, "Whether a live pane of the work item says it is working" | `rewritten` |
| `apps/desktop/src/daemon/daemon-word.ts`, "Whether a live pane of the work item says it is working" | `rewritten` |
| `apps/desktop/src/daemon/daemon-work-items.ts`, "Whether a live pane of the work item says it is working" | `rewritten` |
| `apps/desktop/src/daemon/keep-awake.ts`, "`always`, and under `working` while a pane is alive with the state" | `rewritten` |
| `apps/desktop/src/daemon/stop-record.ts`, "The agents that work: a pane alive whose state is `working`" | `rewritten` |
| `apps/desktop/src/daemon/word-tries.ts`, "Whether a live pane or a headless session of the work item is working." | `rewritten` |
| `docs/architecture.md` *Overall layout*, "\"While an agent works\" holds while a pane's live process" | `rewritten`, with its Korean edition |

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The clause that a commit stands in for a base branch whose name the `target:` line does not take | `docs/architecture.md` *Code runs the order, the orchestrator judges*, and `docs/architecture.ko.md` *순서는 코드가, 판단은 orchestrator가* | It states the limit #2055 removes |

## What the daemon could do beyond the issue

None of these is in the work.

- **Show an agent of a pane that still works.** The daemon will know which panes hold one. The inbox and the pane could say so, and the pane's close could ask first. Cost: a field on the protocol, a row of the line's rule, two drawings and their screenshots.
- **Say in the view that a record is loose, before the press**, with a control that commits it. Cost: a read of git's status for each work item at each pass of the lists, and a commit whose text Owlery did not write.
- **Start the chain by itself once what refused the start is gone**: the file is committed, or the agent ended. Cost: a kept wish for each refused press, and sessions that start with nobody watching.
- **Name the base branch in the round's record beside the commit**, so that a reader of the record sees which branch an odd name was. Cost: a field that the check on GitHub and every reader of the record take.

Framed 2026-12-27 by framer, before the build.
