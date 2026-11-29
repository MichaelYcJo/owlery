# Design: the daemon runs design and implementation before review (#55)

## Grounding

The tree as read at `3332b520`, this work item's routing commit on `24a46ff6` of `release/v0.3.0`. This work stands on six works that had not merged when it was read, each read with `git show` and none checked out, after `git fetch --all --prune` at 2026-11-29T04:03Z: #372 at `353683fc` (`origin/feat/372-the-window-offers-a-route-for-each-work-item`, built, its gate recorded), #50 at `52414156` (built, its rounds closed), #51 at `836308a0`, #52 at `d10501be` and #53 at `fe451dda` (each its frame alone), and #54, whose frame was read on disk in `/Users/yc/Documents/GitHub/owlery-wt-54`, uncommitted, at 04:12Z. A coordinate that names a unit those works add is that work's tree or frame at that commit, and says whose; every other coordinate is `3332b520`.

| Policy clause | What it fixes for this work |
|---|---|
| `gh issue view 55 --json body,comments` (executed) | *Re-triaged on 2026-11-28* holds over the text above it. *Done when*: a person picks one issue, answers once and closes the window, and the daemon carries the work item through every stage of its route, to a cleared pull request where the route ends at the inspection and to where #372 says it ends otherwise; the order is the daemon's code and each stage starts from the files the stage before it left; a finding that changes the design is folded back by the orchestrator's judgment and recorded; the chain goes on across a restart of the app and, after a restart of the daemon, from the last finished stage; a question a stage meets does not stop the chain, and a stage that cannot go on stops its one work item's chain with the reason on its line and a notification; the cost is split by stage on the inspection sheet, design and implementation included; the suite runs a whole path, each route of #372 and a path #51 shortened, through the fake adapter; once the batch is answered the daemon starts the chain itself; each role session starts through the queue under the cap on agents, and no queue of its own is added. The comments of 2026-11-22 carry #36's reading: a cut stage starts again from the committed records, its cost is recorded as a cut stage's, and before a cut run is picked up the daemon checks that the earlier stage's process no longer runs in that worktree, and ends it or waits. The comment of 2026-11-27 carries #127's row: whether a role session's file tools reach the scratch folder and the worktree under the launch's `denyRead` of the run folder, answered at the first daemon-launched round on a real model. The section *Rows carried here by the settle of release 0.0.2* carries whether a role session ends when its daemon crashes. |
| The orchestrator's message to this framer, 2026-11-29 (read; the owner's words "그렇게하자" are quoted in it and were not opened: the orchestrator's finding) | The owner set that no decision stops the work past the batch: a decision that arises during the run is taken by the AI and recorded; a decision costly to undo is taken as the choice easiest to undo and marked heavy on the work item's line and at the top of the pull request body; an action that leaves the machine (a deployment, a publication, a write to an outside service, a message sent, a push to a branch the person merges) is prepared and left as a step for the person while the work goes on to its pull request; a change on the machine waits for no one, a secret is never committed or sent, and an edit of `.env` is marked heavy; the batch at the outset still waits. *Scope* items 9 to 12 and `## Rule changes` build it. |
| `routing.md` (read) | `Planning` `framer`, `Implementation` `crafter`, the review chain, `open the pull request` into `release/v0.3.0`, `Automation` `yes`. Its build waits for the works it stands on to merge. |
| `docs/product.md` *What we promise* and *What the user sees in the first session* (read) | A person answers once and walks away; design, implementation, the rounds, the gate and the verdict run without them. Owlery is first a development tool, and the Owl Chain is its default and is not forced. Step 4: the cost is split by stage. |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the table and the paragraphs opening **The role bundle holds one document**, **Under the routing answer `agentic`** and **The daemon runs a work item's review rounds** (read) | The order is code, `chain.ts#stepOwed`, and the daemon keeps no position of its own: before each stage it reads the records, so a chain that was stopped or cut goes on from them. "Nothing in the window starts it: handing over an issue does, from milestone 3 (issue #55)." The fold is the orchestrator's judgment. The agent starts, orders and skips no stage. |
| `docs/architecture.md` *What a session survives*, its table and the paragraph opening **A conversation comes back by its session id** (read) | A run that the daemon's end cut starts the cut stage again from the records, after the daemon checks that the cut stage's process no longer runs in that worktree, and ends it or waits. "issue #55 the run's part in milestone 3." |
| `docs/architecture.md` *Memory design*, the paragraph opening **A headless session over the cap on agents waits in a queue** (read) | A headless session asked for at the cap is queued and starts no process until a place frees; a running chain's stage starts before a chain's first stage. `daemon.ts:2648#beginHeadless` takes the rank, and `daemon.ts:3918`, in `runStage`, passes `running-chain` or `first-stage` (read). So every stage this work starts goes through the queue with no code of its own. |
| `docs/iadd.md` *How Owlery runs IADD*, *What Owlery takes from each principle* row 1, *The record blocks* and *What holds for every workflow* 4 and 7 (read) | A question after the outset is decided from the code and the policy; today one with no default parks its one work item, and an `undecided` verdict parks from the third. "Owlery opens a pull request only at a cleared head." The step owed comes from the records through the skeleton's function. |
| #372's `frame/design.md` *Data & interfaces* *The routes*, *The destinations* and *`RouteAnswer`, the step and `mergeOwed`* (read at `353683fc`) | Four routes and a route left to the orchestrator. The review alone ends at the step `reviewed` and stops at the branch. The direct route is "one agent in the person's pane, with no directory under `agentory/threads/`", and "the pane's agent opens any pull request". Owlery merges only where the person chose it, into a base none of the branches the person merges match, at a cleared head with every check green. |
| #50's `frame/design.md` *Scope* item 3 and *Out* (read at `52414156`) | A creation from an issue commits `routing.md` and `issue.md` before the setup, and "starts no chain"; "the chain's start for a handed-over issue: #55". |
| #51's `frame/design.md` *Scope* items 3 and 6 and *Out* (read at `836308a0`) | The step `route` comes after `parked` and before every other step. Right after a creation from an issue whose route is left, the daemon runs that one stage alone (`Daemon#judgeRoute`), and the chain rests with `routeJudgedSays`. "#55 runs the step `route` as its chain's first stage." |
| #52's `frame/design.md` *Scope* items 8, 10 and 11 and *Out* (read at `d10501be`) | The step `frame` is owed where `Planning` reads `framer`, no round record stands, no frame stands and nothing is built; `{ is: "framed" }` rests until #54. `recordFrame` reads the design's last line as the mark. "Who writes `Planning` `framer`": "the handover that starts the daemon's chain writes it (#55)". "The fold of a finding into the frame and its `Reframed` line: #55." |
| #53's `frame/design.md` *Scope* items 3 to 6 and *Out*, and `frame/questions.md` Q1 (read at `fe451dda`) | The batch is written at the frame's end (`batchAtFrame`, which #52's stage calls), or in the creation's commit where no design stage runs. A request is the work items one creation hands over, ready once each holds its batch. `whyNoChain` refuses a start while the request holds an open question of the batch. "The start of the chain after the batch (#55)." Q1, answered 2026-11-29 by the owner, "a로 하자": a batch waits for the person, and no timer is built. |
| #54's issue body (executed: `gh issue view 54`), and #54's `frame/design.md` *Scope* items 1, 6, 9 and 10 and *Out*, uncommitted in `/Users/yc/Documents/GitHub/owlery-wt-54` (read as its files stood at 2026-11-29T04:12Z, 203 lines, after the 04:03Z read found the template alone) | The pair `crafter at build` and the kind `build`, a stage's `round` the phase it builds; `stepOwed` owes `{ is: "build", phase, of, last }` for the first phase whose Status is open, after `parked`, #51's `route` and #52's `frame`, and rests at `{ is: "unplanned" }` where the head holds no `frame/plan.md`; `Daemon#runBuild` runs each phase as a fresh session, and a build's asks go to `Daemon#runRuling`; a failed build stage starts again from the files it left. "Who writes `Implementation` `crafter`": "The handover that starts the daemon's chain writes it (#55)." "The start of the chain once the batch is answered, the fold of a finding into the frame and its `Reframed` line: #55." This frame calls #54's step *the build step* and its stage *the build stage* where it means them, and `frame/questions.md` Q6 leaves to phase 1 the names #54's merged code holds. |
| #372's issue body, *The owner's decision on 2026-11-29: who merges* and *The owner's answer on 2026-11-29: which branches Owlery may merge into* (executed: `gh issue view 372`) | The merge into a release branch can be delegated; the merge into `main` is always the person's; no setting merges into a base a pattern of the branches the person merges matches. |
| `apps/desktop/src/daemon/chain.ts:412#stepOwed`, `:471#gateBefore`, `:839#Ruling`, `:896#rulingsOf`, `:829#undecidedAsk`, `:834#undecidedParked`, `:918#parkedGrounds`, `:1264#chainRead` (read) | `chainRead` reads a chain stored `running` as `stopped`, its working stage `failed` with `DAEMON_ENDED`. A ruling is `default`, `scope`, `answered` or `park`. |
| `apps/desktop/src/daemon/daemon.ts:3631#startChain`, `:3676#resumeChain`, `:3714#whyNoChain`, `:3788#runChain`, `:3905#runStage`, the ruling's handler from `:4028` with its park arm at `:4048` to `:4055`, the `undecided` park at `:4116` to `:4118`, `:795#park`, and the resumption after answers at `:1463` (read) | The chain runs until it rests; a stage's process is ended before the next stage starts; a park is written by `Daemon#park`, which the chain's two arms above call. |
| `apps/desktop/src/shared/protocol.ts:499#ChainStage`, `:527#Chain` (read) | A stage stores `headlessId`, which the next daemon drops, and no process id. |
| `apps/desktop/src/daemon/adapters/claude.ts:628` to `:631` and `:685` (read) | A headless session's CLI leads its own process group, stopped by a signal to `-pid`, and the session gives its `pid`. |
| `ps -o lstart= -p $$`, and `ps -o lstart= -p 999999 >/dev/null 2>&1; echo $?` (executed, 2026-11-29, Darwin 25.6.0) | `ps` prints a live process's start to the second, as `Sun Nov 29 13:00:37 2026`, and exits 1 for a process that does not run. So a stored process id is read as the cut stage's only where `ps` names a start no earlier than the stage's `startedAt`, which keeps a reused id from naming another process. |
| `apps/desktop/src/daemon/github.ts:518#pullRequestBody`, `:417#bodyRecords` (read) | The body is the inspection section, the sheet's section, then the changelog, the gate and *Decided without asking*; the inspection section is never cut, and nothing stands above it. |
| `apps/desktop/src/daemon/record-blocks.ts:440#DECISION_BLOCK`, `#QUESTION_BLOCK`, `#ASK_BLOCK` (read) | A decision's kind is `route`, `default`, `scope` or `answered`, and no line marks its weight. |
| `apps/desktop/src/renderer/view.ts:416#decisionMark`, `:874#parkNotifications`, `:889#chainNotifications` (read) | The line's mark counts unseen decisions and reversals against the person's look; a stopped chain raises a notification in the window. |
| `apps/desktop/role-bundle/agents/orchestrator.md` *Rules*, the paragraphs opening **The two forms of an answer** and **Only what a person alone can give parks a work item**, and `apps/desktop/role-bundle/agents/crafter.md:82` to `:93` (read) | The orchestrator parks on a permission, a credential, an approval or an unmade product choice; the crafter's question "that only the person can answer goes to the person". |
| `docs/architecture.md` *Agent adapters*, the paragraph opening **A role session's commands run in the operating system's sandbox** (read) | A role session's command reaches no host but the loopback. So no role session can take an action that leaves the machine; this work adds how one is left for the person, and contract rule 13's reading of that guarantee is `frame/questions.md` Q4. |
| `git check-ignore --no-index --stdin` in a scratch repository holding a force-added `.env` under the `.gitignore` line `.env` (executed: `<scratchpad>/1795924378-the-daemon-runs-design-and-implementation-before-review/frame/test_tmp_ignore`, git 2.54.0) | It names the tracked `.env` and exits 0, and exits 1 for a path no rule ignores. So the push's refusal of a committed ignored file is one exact read. |
| `docs/testing.md` *The layers*, *One world per file*, *A case that only reads an input is a call*, *The runs of a work item* (read) | Each case in the lightest layer it needs; a reader is called with its input, with one case end to end per arm; a chain's case starts from `chain-run.ts#stageWorld`. |
| `docs/design.md` principle 8 and *A pull request that changes the window carries its screenshots* (read) | A changed row of *Components and their states* is written in both editions in the pull request that draws it, with its screenshots. |
| `CLAUDE.md` *Framing and research* (read) | This frame holds *What the daemon could do beyond the issue*, and the flow below was thought through against the tools of every day. |
| `agentory/follow-up.md` (executed: `ls agentory`) | It does not stand. |

### The flow, against the tools of every day

A developer reads a GitHub issue in the browser and decides it is Owlery's. In Owlery they press ⌘N, pick the issue in "Issue", leave "Open" on "Nothing: Owlery builds it", and press "Create", then go back to their editor. A colleague handed the same issue would read the code, write a short design, ask their questions in one message, then build, open a pull request and ask for a review. Here the framer writes the design, the questions arrive once on the question screen with one notification, the person answers with ⌘Return, and the rest runs while they work on something else, as a CI pipeline runs after a push. A decision the build took that is hard to undo, such as a new record format, reaches them where a reviewer's eye first lands, at the top of the pull request, and on the line as a mark, as a "needs attention" label does in a tracker. A deploy the work would need is not run: it waits in the view as a step with its command, as a release checklist waits for its owner. A crash of the daemon or a restart of the Mac does not lose the work, as a CI run a runner lost is retried from its last finished job.

## Scope

### In

1. **A creation from an issue is a hand-over where it opens no pane.** The "New work item" form's "Open" field gains the option "Nothing: Owlery builds it", offered where an issue is picked and the route is not the direct one, and chosen when an issue is picked (`frame/questions.md` Q1). With two issues or more picked, #53's form hides "Open", and the creation is a hand-over. `createWorkItem` carries `handOver: true` for it, and the daemon refuses `handOver` without an issue, under the direct route, and where "Register the repository only" holds. `StoredWorkItem.handedOver` keeps the creation's time. A work item made from an issue with a pane is driven by the person in that pane, as #50 makes it, and no chain starts.
2. **A hand-over's routing names the framer and the crafter.** #372's `RouteAnswer` gains `handOver`, and `chain.ts#routingText` writes `Planning` `framer` and `Implementation` `crafter` for it, with the line "Handed over <date> by the person, in the "New work item" form of Owlery's window." in *Why this way*. Every other routing keeps `the session` in both rows.
3. **The daemon starts a hand-over's chain once the creation's records are committed.** `Daemon#startHandOver` calls `startChain` for each work item a hand-over made, after #50's `recordIssue` commit, without waiting for the setup. The chain's first steps are #51's `route` where the route is left, then #52's `frame`. For a hand-over this takes the place of #51's run of the judgment alone after the creation (`Daemon#judgeRoute`), since the chain owes the step itself; a creation from an issue with a pane keeps #51's run.
4. **The chain holds a hand-over's work items together until the request's batch is answered.** Before each step after `route` and `frame`, `runChain` reads the work item's request through #53's `shared/batch.ts#requestBatch`: where the request is not ready, the chain rests `parked` with `requestFramingSays`; where it holds an open question of the batch, it rests `parked` with `requestWaitsSays`. Once a frame stage's commit makes the request ready with no open question, and once `answerBatch` is answered `done`, `Daemon#startRequest` starts, through `startChain`, the chain of each work item of the request whose chain is `parked`. No window message starts a chain: the batch's answer is what starts it.
5. **A route runs as its rows say, and the daemon adds no reader of a route.** The whole Owl Chain runs the frame, the build, the rounds with their fix passes, the gate, the inspection and the pull request stage. The inspection alone runs the frame, the build, #51's judgment again where it was made on nothing built, the gate, the inspection and the pull request stage. The review alone runs the frame, the build and the rounds, and rests at #372's `reviewed`. A route left to the orchestrator runs #51's `route` first, then the route it judged. The direct route takes no hand-over (*Scope* item 1, `frame/questions.md` Q2): a creation on it opens its pane, and the daemon's chain refuses it with #372's sentence. Each is read through #372's `decision-record.ts#routeRows` and `stepOwed`, and no code of this work names a route.
6. **A chain waits while a pane of its work item works.** Before each stage of a hand-over, where a pane of the work item works (`Daemon#works`), the chain keeps `running` with `paneWorksSays` and starts the stage once no pane works. Before this work, `whyNoChain` read that at the start alone.
7. **The fold: before a fix pass, the orchestrator judges whether the round's open findings change the design.** `chain.ts#gateBefore` owes the new gate `fold` before the fix pass on a round with an open finding, where `routing.md` reads `Planning` `framer`, the head holds `frame/design.md`, and the record holds no decision of the kind `fold` for that round. It comes after the judgment of convergence where both are owed. `Daemon#runFold` runs `orchestrator at judgment` on `chain.ts#foldPrompt`, which names the round record, its open findings and the frame, and reads one `fold:` block (`chain.ts#foldOf`). The answer is committed as a decision of the kind `fold`. On `fold: no` the fix pass follows. On `fold: yes`, `Daemon#runReframe` runs `framer at frame`, kind `frame`, round N, on `chain.ts#reframePrompt`, which names the findings to fold and the fold's grounds. The framer rewrites the frame's files in place and adds `Reframed <date> by framer, after round <N>.` under the mark, the spelling `pr-check/skills/code-review/scripts/chain_check.py#REFRAME_RE` reads. Owlery commits them through #52's `recordFrame`, which reads the mark with each `Reframed` line under it as `chain_check.py#frame_foot` does. The fix pass then builds to the reframed frame.
8. **The chain goes on after a restart of the daemon from the last finished stage.** `ChainStage` gains `pid`, the stage's process id, stored when the session starts and cleared when it ends. At its start, for each hand-over whose chain was stored `running` (which `chainRead` reads as stopped, as today), the daemon runs `Daemon#resumeCut`: where the cut stage's stored `pid` runs and `ps -o lstart=` names a start no earlier than the stage's `startedAt`, it sends `SIGTERM` to that process group, waits for its end for at most 10 seconds and then sends `SIGKILL`. A process whose start `ps` cannot read is treated as running. It then writes the cut stage's ledger entry, `cut: true` with no usage, and starts the chain, which reads the step owed from the records. A chain the person stopped, a chain stopped by a failure and a pane's chain are not started. An update of the app cuts nothing, as today.
9. **No stage stops on a question past the batch.** The orchestrator's ruling (`chain.ts#rulingsOf`) reads `default`, `scope`, `answered`, `chosen` and `step`, and refuses `park` with its sentence of *The words*. `chosen` is a decision no document answers and no default gives: the orchestrator takes the choice easiest to undo, which its `decided:` line names. Any ruling may hold one `heavy:` line, why the decision is costly to undo, which the orchestrator writes for a data format, an outside API's design, a migration, and a choice of that weight. `step` is a question whose answer is an action that leaves the machine (*Scope* item 11). An `undecided` verdict past `UNDECIDED_CEILING` no longer parks: the chain stops with `undecidedCeilingSays`, as a round at the ceiling of rounds stops it. `orchestrator.md` and `crafter.md` say the same, and #52's `agents/framer.md` says that a question for the person belongs to the batch alone.
10. **A heavy decision is recorded and shown.** `DECISION_BLOCK` takes the kinds `chosen`, `fold` and `local`, and at most one `heavy:` line. `Decision` gains `heavy`. The line's decision mark names the heavy decisions first, as "1 heavy", and the view lists them first under *Decided without asking*, each with "Heavy:" and its reason. `github.ts#pullRequestBody` puts a section *Read before merging* above the inspection section where a heavy decision stands decided or a step stands left, listing each with its grounds, and never cuts it. #372's `mergeOwed` holds a delegated merge, with `heavyUnreadSays`, while a heavy decision the person's look does not hold stands decided, or a step stands left.
11. **An action that leaves the machine is prepared and left as a step.** A stage's answer may hold `leaves:` blocks: what the action is, `how:` the command or the instructions that take it, and `grounds:`. A ruling `step` holds the same lines. The daemon writes each as a `step: <id>` block of `decisions.md`, `state: left`, in the stage's commit, and the chain goes on. The line names "1 step for you"; the view lists each step with its command and "Mark taken", which writes `state: taken` as the person's word (`Daemon#personWrote`); *Read before merging* lists each step left. The bundle's core says that a role session takes no action that leaves the machine, a deployment, a publication, a write to an outside service, a message sent or a push, and prepares it as a `leaves:` block. Owlery's own acts stay as #372 states them: the push of the work item's branch, the pull request, and a merge the person delegated.
12. **A change on the machine waits for no one, and a secret never leaves it.** Before and after each stage whose grant writes, the daemon reads the hash of each file of the worktree that git ignores and whose name is `.env` or opens with `.env.`, and where one was made, changed or removed, writes a decision of the kind `local`, `by: owlery`, with the `heavy:` line "An edit of `.env` is marked heavy by the owner's rule of 2026-11-29", in the stage's commit. The pull request stage pushes nothing where a path the branch changes against its base is one the repository's ignore rules ignore (`git check-ignore --no-index --stdin`), and the stage fails with `ignoredSentSays`, naming the path.
13. **The documents.** `docs/design.md` and `docs/design.ko.md` *Components and their states* gain, in this pull request, the option "Nothing: Owlery builds it" of the form's "Open", the heavy and step counts of the decision mark, and the view's *Steps for you*; *A pull request that changes the window carries its screenshots* names the form with an issue picked and the view with a heavy decision and a step. Every other rule is an operation of `## Rule changes`.
14. **The cases**, as *User scenarios & acceptance* lists, each shown red as contract rule 15 asks, in a new `pty` file `apps/desktop/test/chain-handover.test.ts` that starts from the stage worlds #52 and #54 leave in `chain-run.ts#stageWorld`, and in the files each row names.

### Out, and why

- **The frame stage, the batch, the build stage and the route's judgment themselves**: #52, #53, #54 and #51. This work starts them, orders nothing of them, and reads their records.
- **The direct route under a hand-over** (`frame/questions.md` Q2, *What the daemon could do beyond the issue* item 2).
- **A pane under `Automation` `yes`, whose hook lets through a question opening `No default can be taken: `** (`docs/architecture.md`, the paragraph opening **Under `Automation` `yes` a pane's session does not stop its run**). The owner's rule reaches it, and the pane is the person's session, not the daemon's chain: *What the daemon could do beyond the issue* item 1.
- **The stops of a chain that answer no question**: a failed stage, the orchestrator's `no` on convergence and the ceiling of rounds stay stops of the one work item (`frame/questions.md` Q3).
- **Reading a cut stage's cost**: its entry holds none (*What the daemon could do beyond the issue* item 3).
- **The inbox's four states (#56)** and **a stage's default model (#129)**.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| 1. A whole path from a hand-over to a cleared pull request (Done when 1, 2, 6) | Given a repository whose `gh` stand-in lists an issue and the fake adapter answering every role, when the person creates a work item from it with "Nothing: Owlery builds it" and the whole Owl Chain, then the routing reads `Planning` `framer` and `Implementation` `crafter`; the chain runs the frame, rests `parked` on the batch, starts once the batch is answered with no window message, and runs the build, round 1, a fix pass, round 2, the gate, the inspection and the pull request stage, each reading the records the stage before it committed; and the inspection sheet's section holds a line for the frame and for the build with their costs | `apps/desktop/test/chain-handover.test.ts` (pty), one case end to end |
| 2. Each route (Done when 7) | Given the same hand-over under the inspection alone, the review alone, and a route left to the orchestrator that the fake orchestrator judges the inspection alone, then the first runs no round and clears, the second rests at `reviewed` with no gate, and the third runs `route`, the frame and the build, judges the route again on the build, and clears with no round. Given the direct route, the form offers no hand-over, and the daemon refuses `handOver` with its sentence | `chain-handover.test.ts`, one case per route; `apps/desktop/test/daemon-work-items.test.ts` (pty) for the refusal |
| 3. A request waits for its batch | Given a hand-over of two issues, when the first framer ends with no question and the second is still framing, then the first chain rests `parked` with `requestFramingSays` and builds nothing; once the second leaves a question, both say `requestWaitsSays`; once `answerBatch` is `done`, both chains start | `chain-handover.test.ts` |
| 4. The first stage waits for the machine | Given a cap on agents of 1 and a live pane that counts, when a hand-over is created, then its first stage is queued with its place on the line, and starts when the pane ends | `chain-handover.test.ts` |
| 5. A pane that works holds the next stage | Given a hand-over between two stages and a pane of it that works, then the chain says `paneWorksSays`, and starts the stage once the pane is idle | `chain-handover.test.ts` |
| 6. The fold (Done when 3) | Given a framed work item whose round 1 leaves a finding open, when the fake orchestrator answers `fold: yes`, then a decision of the kind `fold` is committed, a framer stage of round 1 rewrites the frame with a `Reframed … after round 1.` line under the mark, Owlery commits it, and the fix pass follows. With `fold: no`, the decision is committed and the fix pass follows with no frame stage. A chain started again asks no second fold for that round. `foldOf` reads `fold: yes` and `fold: no` with `grounds:`, and refuses another value, `findings:` under `no`, no block and two blocks | `chain-handover.test.ts`; `apps/desktop/test/chain-judgments.test.ts` (pty), calls of `foldOf` and `gateBefore` |
| 7. A restart of the daemon (Done when 4) | Given a hand-over whose build stage runs on a stand-in CLI that ignores the hangup, when the daemon ends as a crash ends it and a new daemon starts on the same run folder, then the new daemon ends the stored process that still runs, writes a ledger entry with `cut: true`, starts the build stage again from the records, and the chain goes on. Given a stored `pid` whose start `ps` names before the stage's start, it signals nothing. A chain the person stopped is not started | `chain-handover.test.ts`; `apps/desktop/test/ledger.test.ts` (logic) for the entry; `apps/desktop/test/inspection-sheet.test.ts` (logic) for the cut stage's line |
| 8. No ruling parks (Done when 5) | Given a crafter's answer that asks a question, when the fake orchestrator rules `chosen` with `heavy:`, then the decision is committed with its weight and the chain goes on. Given `park`, the ruling is refused with its sentence and the stage fails as on any refused answer. Given an `undecided` verdict past the ceiling, the chain stops with `undecidedCeilingSays`, and no question is written | `chain-judgments.test.ts`, calls of `rulingsOf`; `chain-handover.test.ts` and `apps/desktop/test/chain-inspection.test.ts` (pty), one case end to end each |
| 9. A heavy decision is shown | Given a record with a heavy decision, then the line's mark reads "1 heavy" first, the view lists it first with its reason, the pull request body opens with *Read before merging*, and `mergeOwed` holds a delegated merge with `heavyUnreadSays` until the look holds the decision | `apps/desktop/test/view.test.ts` (logic); `apps/desktop/test/pull-request.test.ts` (process) for `pullRequestBody` and `mergeOwed`; `apps/desktop/test/decision-record.test.ts` and `apps/desktop/test/record-blocks.test.ts` (process) for the blocks |
| 10. An action that leaves the machine is left | Given a build whose answer holds a `leaves:` block, then the stage's commit holds a `step:` block `left`, the chain goes on to its pull request, the line says "1 step for you", the body lists the step, a delegated merge holds, and "Mark taken" commits `state: taken` | `chain-handover.test.ts`; `view.test.ts`; `apps/desktop/test/daemon-word.test.ts` (pty) for the person's word |
| 11. `.env` and the push | Given a build stage that writes an ignored `.env`, then a decision of the kind `local` with `heavy:` is committed. Given a branch that commits a path the ignore rules ignore, the pull request stage pushes nothing and fails naming the path | `chain-handover.test.ts`; `apps/desktop/test/chain-pull-request.test.ts` (pty) |
| 12. A stage that cannot go on stops its one work item (Done when 5) | Given two hand-overs and a build that fails in one, then that chain stops with the reason on its line and a notification, and the other runs on | `chain-handover.test.ts`; `view.test.ts` for `chainNotifications` |
| 13. The bundle's text | Given the bundle, then `orchestrator.md` holds the ruling forms with `chosen`, `step` and `heavy:` and no `park`, the crafter's definition sends no question to the person, and the core states the rule on actions that leave the machine | `apps/desktop/test/role-bundle.test.ts` (app) |
| 14. The form and the view in the built app | Given the form with an issue picked, then "Open" offers and chooses "Nothing: Owlery builds it", and offers it under no direct route; the view of a work item with a heavy decision and a step shows both | `apps/desktop/test/work-item-form.test.ts` (app); the screenshots of *Scope* item 13 |
| 15. A real hand-over (Done when 1, and the two carried rows) | Given a scratch clone of a repository with one small open issue and a real login, when the orchestrator hands the issue over in the built app and ends the daemon with `kill -9` while the build runs, then a cleared pull request comes back, and the run's record says whether the CLI outlived its daemon and whether the rounds' file tools reached the worktree under `denyRead` | the orchestrator's run, a heavy command (`frame/questions.md` Q4) |

## Data & interfaces

### The protocol and the store

```ts
// createWorkItem gains:  handOver?: boolean         // refused without an issue, under the direct route, and with "Register the repository only"
// StoredWorkItem gains:  handedOver: number | null  // the creation's time; null for every other work item, and for one made before this work
// WorkItem gains:        handedOver?: boolean; steps?: LeftStep[]
// ChainStage gains:      pid?: number | null        // the stage's process id while it works; a store of an earlier build holds none
// Decision gains:        heavy: string | null
// LedgerEntry gains:     cut?: true                 // a stage the daemon's end cut, written by the next daemon with usage null
interface LeftStep { id: number; does: string; how: string; grounds: string; by: string | null; state: "left" | "taken" }
// From the window:       { type: "markStepTaken"; requestId: number; workItemId: number; stepId: number }, answered by `done`
```

A daemon of an earlier build sends none of the new fields, and a client reads their absence as `false`, none and null.

### The records

Shown indented, so that no line of this design reads as a block.

        decision: 7 chosen
        decided: The ledger keeps the new field as an optional key, which an earlier build drops.
        grounds: No document names the format, and an optional key is the choice easiest to undo.
        heavy: A record format that a later build reads.
        by: orchestrator
        state: decided

        step: 8
        does: Publish the new version of the package to npm.
        how: `pnpm publish --access public` in `packages/x`, after the merge.
        grounds: A publication leaves the machine, and the chain takes none.
        by: crafter
        state: left

A stage's answer holds a step as a block opened by `leaves:`, with `how:` and `grounds:`. A ruling is `rules: <n> <kind>`, the kind `default`, `scope`, `answered`, `chosen` or `step`, with `decided:` for every kind but `step`, `does:` and `how:` for `step`, at most one `heavy:`, and `grounds:`. The fold's answer:

        fold: yes
        findings: 2, 3
        grounds: Finding 2 needs a record the frame's Data & interfaces does not hold.

`findings:` stands with `fold: yes` alone. The decision the daemon commits for it is `decision: <id> fold`, whose `decided:` reads "Findings 2 and 3 of round 1 change the design, so the framer reframes it." or "Round 1's open findings change no design.".

### Units

```ts
// chain.ts
function foldPrompt(given: { round: number; worktree: string; directory: string; open: readonly number[]; decisions: boolean }): StagePrompt;
function foldOf(answer: string): { fold: boolean; findings: number[]; grounds: string };   // throws ChainStop
function reframePrompt(given: { round: number; worktree: string; directory: string; findings: readonly number[]; grounds: string }): StagePrompt;
// Gate gains "fold"; gateBefore reads the record's fold decisions
function leftStepsOf(answer: string): { does: string; how: string; grounds: string }[];      // throws ChainStop
// Ruling gains { is: "chosen"; ... } and { is: "step"; does; how; grounds }; every ruling gains heavy: string | null; "park" is refused
// decision-record.ts
function withStep(text: string, step: Omit<LeftStep, "id" | "state">): string;
function withStepTaken(text: string, id: number): string;
// record-blocks.ts: DECISION_BLOCK's kinds gain chosen, fold and local, and `heavy:` at most one; STEP_BLOCK; LEAVES_BLOCK and FOLD_BLOCK, read in answers
// daemon.ts
//   startHandOver(workItemIds: readonly number[]): void;  startRequest(request: number): void;  resumeCut(workItemId: number): Promise<void>
// github.ts: BodyRecords gains heavy and steps; pullRequestBody opens with the section READ_FIRST where either stands
// #372's chain.ts#mergeOwed gains unread: { heavy: number; steps: number }, and holds where either is above 0
```

### The words

| Where | Words |
|---|---|
| The form's "Open", the new option and its hint | "Nothing: Owlery builds it" · "Owlery designs, builds and reviews the work while you are away, and asks its questions once." |
| `requestFramingSays` | "The chain waits for the other work items of its hand-over to be framed." |
| `requestWaitsSays` | "The chain waits for the answers to its hand-over's questions." |
| `paneWorksSays` | "The chain waits for the work item's pane to finish before the next stage." |
| `undecidedCeilingSays(n)` | "The inspector stayed undecided after n rulings, so the chain stops." |
| `heavyUnreadSays` | "Owlery holds the merge until you have read the work item's heavy decisions and taken its steps." |
| `ignoredSentSays(path)` | "The branch commits <path>, which the repository's ignore rules ignore, and Owlery sends no such file." |
| The refused `park` | "The orchestrator takes every decision after the batch, and the answer parks question N." |
| The decision mark | "1 heavy", "2 heavy"; "1 step for you", "2 steps for you"; both before the decided count |
| The pull request's first section | `## Read before merging`, then "Heavy decisions", each with its reason and grounds, and "Steps left for you", each with its command |
| The view | "Heavy:" before a heavy decision's reason; the section "Steps for you", each step with "Mark taken" |
| The sheet's line of a cut stage | "Cut when the daemon ended: no cost was read." |

## What the daemon could do beyond the issue

The daemon outlives the window and sees every work item, record, hook event, cost and check result on the machine. Taken into this work, being cheap and inside its scope:

- **A delegated merge waits for the person to read a heavy decision** (*Scope* item 10), since the daemon already holds the look that counts the decisions the person has seen.
- **A committed ignored file is never pushed** (*Scope* item 12): one `git check-ignore` over the paths the pull request stage already reads.

Left for issues the orchestrator files:

1. **The pane's `ask` hook under the owner's rule**: refuse every question of a pane under `Automation` `yes`, with a reason that names `leaves:` for an action that leaves the machine, in place of letting `No default can be taken: ` through.
2. **A hand-over of the direct route**: one headless session with no records that builds the issue and stops at the branch, from which the person opens a pull request.
3. **The cost of a cut stage**, read from the CLI's session log of the stage's session id, which the daemon knows, so the sheet shows what a crash cost.
4. **An outside action seen by the sandbox, not only declared**: macOS logs each connection the sandbox denies, so the daemon could list a stage's denied hosts and propose a step for each that the stage's answer did not declare.
5. **A notification from the daemon while no window runs**, for a stopped chain and a ready batch: `chainNotifications` runs in the window today.
6. **A request's progress on the question screen**: each work item's frame time and cost so far, from the ledger.

## Rule changes

- change
  file: docs/iadd.md
  section: What Owlery takes from each principle
  from: | 1. A question never holds the work | the row *Asking the person* of [What changes because Owlery is not a plugin](architecture.md#what-changes-because-owlery-is-not-a-plugin), and `decisions.md`, whose decisions a later answer reverses ([Records are committed to the repository](architecture.md#records-are-committed-to-the-repository)) |
  to: | 1. A question never holds the work | past the batch at the outset, no decision stops a work item: the orchestrator takes each, a decision costly to undo as the choice easiest to undo with a `heavy:` line, and an action that leaves the machine is prepared and left as a `step:` for the person while the work goes on to its pull request. The row *Asking the person* of [What changes because Owlery is not a plugin](architecture.md#what-changes-because-owlery-is-not-a-plugin), and `decisions.md`, whose decisions a later answer reverses ([Records are committed to the repository](architecture.md#records-are-committed-to-the-repository)) |
- change
  file: docs/iadd.ko.md
  section: Owlery가 원칙마다 가져오는 것
  from: | 1. 질문은 작업을 붙잡지 않는다 | [플러그인이 아니라서 달라지는 것](architecture.ko.md#플러그인이-아니라서-달라지는-것)의 *사람에게 묻기* 행, 그리고 나중의 답이 그 결정을 뒤집는 `decisions.md`([기록은 저장소에 커밋합니다](architecture.ko.md#기록은-저장소에-커밋합니다)) |
  to: | 1. 질문은 작업을 붙잡지 않는다 | 처음의 묶음 뒤에는 어떤 결정도 작업을 멈추지 않습니다. orchestrator가 하나하나 정하고, 되돌리기 비싼 결정은 가장 되돌리기 쉬운 쪽으로 정해 `heavy:` 줄을 달며, 컴퓨터 밖으로 나가는 행동은 준비해서 사람의 몫인 `step:`으로 남기고 작업은 PR까지 계속 갑니다. [플러그인이 아니라서 달라지는 것](architecture.ko.md#플러그인이-아니라서-달라지는-것)의 *사람에게 묻기* 행, 그리고 나중의 답이 그 결정을 뒤집는 `decisions.md`([기록은 저장소에 커밋합니다](architecture.ko.md#기록은-저장소에-커밋합니다)) |
- change
  file: docs/iadd.md
  section: How Owlery runs IADD
  from: A question with no default that can be taken parks its one work item while the others go on.
  to: A question no document and no default answers is taken as the choice easiest to undo, and one costly to undo is marked heavy on the work item's line and at the top of its pull request. An action that leaves the machine is left as a step for the person, and the work goes on.
- change
  file: docs/iadd.ko.md
  section: Owlery가 IADD를 돌리는 방식
  from: 기본값을 정할 수 없는 질문은 그 작업 하나를 세우고, 다른 작업은 계속됩니다.
  to: 어떤 문서도 기본값도 답하지 않는 질문은 가장 되돌리기 쉬운 쪽으로 정하고, 되돌리기 비싼 결정은 작업의 줄과 PR 맨 위에 무거운 결정으로 표시합니다. 컴퓨터 밖으로 나가는 행동은 사람의 몫인 단계로 남기고, 작업은 계속 갑니다.
- change
  file: docs/iadd.md
  section: How Owlery runs IADD
  from: It rules on the first two, and from the third the work item parks for the person
  to: It rules on the first two, and at the third the chain stops, as it stops at the ceiling of rounds
- change
  file: docs/iadd.ko.md
  section: Owlery가 IADD를 돌리는 방식
  from: 처음 두 번은 orchestrator가 판단하고, 세 번째부터는 작업이 사람을 기다리며 섭니다
  to: 처음 두 번은 orchestrator가 판단하고, 세 번째에는 회차의 상한에서처럼 체인이 멈춥니다
- change
  file: docs/iadd.md
  section: The record blocks
  from: the kind `route`, `default`, `scope` or `answered`. It holds `decided:`, `grounds:`, at most one `by:`,
  to: the kind `route`, `default`, `scope`, `answered`, `chosen`, `fold` or `local`. It holds `decided:`, `grounds:`, at most one `heavy:`, which says why the decision is costly to undo, at most one `by:`,
- change
  file: docs/iadd.ko.md
  section: 기록의 블록
  from: kind는 `route`, `default`, `scope`, `answered` 가운데 하나입니다. 블록에는 `decided:`, `grounds:`, 많아야 하나인 `by:`,
  to: kind는 `route`, `default`, `scope`, `answered`, `chosen`, `fold`, `local` 가운데 하나입니다. 블록에는 `decided:`, `grounds:`, 결정을 되돌리기가 왜 비싼지 말하는 많아야 하나인 `heavy:`, 많아야 하나인 `by:`,
- add
  file: docs/iadd.md
  section: The record blocks
  to: - **A step left for the person** is a block of `decisions.md` opened by `step: <id>`, holding `does:`, `how:`, `grounds:`, at most one `by:`, and `state:` (`left` or `taken`). A stage's answer holds one as a block opened by `leaves:`, with `how:` and `grounds:`.
- add
  file: docs/iadd.ko.md
  section: 기록의 블록
  to: - **사람의 몫으로 남긴 단계**는 `decisions.md`에서 `step: <id>`로 여는 블록이고, `does:`, `how:`, `grounds:`, 많아야 하나인 `by:`, `state:`(`left`나 `taken`)가 있습니다. 단계의 답에서는 `leaves:`로 열고 `how:`와 `grounds:`를 담은 블록입니다.
- change
  file: docs/architecture.md
  section: What changes because Owlery is not a plugin
  from: Only what they cannot answer and the session cannot give itself parks its one work item, with the question on that work item's inbox line, while the daemon goes on with the others.
  to: Past the batch no decision stops a work item: what they cannot answer the orchestrator takes as the choice easiest to undo, and a decision costly to undo is marked heavy on the work item's line and at the top of its pull request. An action that leaves the machine, a deployment, a publication, a write to an outside service, a message sent or a push to a branch the person merges, is prepared and left as a step for the person in the work item's view, and the work goes on to its pull request.
- change
  file: docs/architecture.ko.md
  section: 플러그인이 아니라서 달라지는 것
  from: 코드와 정책으로 답할 수 없고 세션이 스스로 줄 수도 없는 것만 그 작업 하나를 멈춰 두고 작업함의 그 줄에 보이며, 데몬은 다른 작업을 계속 진행합니다.
  to: 묶음 뒤에는 어떤 결정도 작업을 멈추지 않습니다. 코드와 정책으로 답할 수 없는 것은 orchestrator가 가장 되돌리기 쉬운 쪽으로 정하고, 되돌리기 비싼 결정은 작업의 줄과 PR 맨 위에 무거운 결정으로 표시합니다. 배포, 공개, 바깥 서비스에 쓰기, 메시지 보내기, 사람이 머지하는 브랜치로의 푸시처럼 컴퓨터 밖으로 나가는 행동은 준비해서 작업 화면에 사람의 몫인 단계로 남기고, 작업은 PR까지 계속 갑니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: **Under the routing answer `agentic`, the orchestrator asks once for the whole request, and afterwards decides or parks one work item.**
  to: **Under the routing answer `agentic`, the orchestrator asks once for the whole request, and afterwards decides.**
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: **경로를 묻는 질문의 답이 `agentic`이면 orchestrator는 요청 전체에 대해 한 번만 묻고, 그 뒤에는 스스로 결정하거나 작업 하나만 멈춰 둡니다.**
  to: **경로를 묻는 질문의 답이 `agentic`이면 orchestrator는 요청 전체에 대해 한 번만 묻고, 그 뒤에는 스스로 결정합니다.**
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: It is asked once that result stands, and like any question the code and the policy cannot answer, it parks that one work item alone.
  to: Once that result stands, the orchestrator takes the option easiest to undo and marks it heavy, and the person reverses it in the view.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 그 선택은 결과가 나온 뒤에 묻고, 코드와 정책으로 답할 수 없는 다른 질문처럼 그 작업 하나만 멈춰 둡니다.
  to: 결과가 나오면 orchestrator가 가장 되돌리기 쉬운 안을 골라 무거운 결정으로 표시하고, 사람은 작업 화면에서 그것을 뒤집습니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: Only what the code and the policy cannot answer and the session cannot give itself, such as a permission, a credential or an approval, goes to the person, and the daemon then parks that one work item with the question. Owlery posts no question on a GitHub issue, and nothing waits for a reply there. The daemon's code keeps a park to one work item: a park starts nothing, stops nothing and refuses nothing in any other work item, and the person's answer in the app ends it.
  to: What the code and the policy cannot answer is taken as the choice easiest to undo, and a decision costly to undo, such as a data format, an outside API's design or a migration, carries a `heavy:` line, which the work item's line and the top of its pull request show. An action that leaves the machine, such as a deployment, a publication, a write to an outside service, a message sent or a push to a branch the person merges, is never taken by a stage: the stage prepares it as a `step:` the person takes, and the work goes on. A change on the machine waits for no one, a secret is never committed or sent, and an edit of a `.env` file is marked heavy. Owlery posts no question on a GitHub issue, and nothing waits for a reply there. A delegated merge waits until the person's look holds every heavy decision and no step is left.
    check: apps/desktop/test/chain-handover.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/view.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 코드와 정책으로 답할 수 없고 세션이 스스로 줄 수도 없는 것만 사람에게 갑니다. 권한, 인증 정보, 승인이 그런 것입니다. 그때 데몬이 그 작업 하나를 질문과 함께 멈춰 둡니다. Owlery는 GitHub 이슈에 질문을 올리지 않고, 거기서 답을 기다리는 것도 없습니다. 작업 하나를 멈춘 것이 다른 작업으로 번지지 않게 하는 것은 데몬의 코드입니다. 작업 하나를 멈춰 두어도 다른 작업에서는 아무것도 시작되지 않고, 멈추지 않고, 거절되지 않습니다. 사람이 앱에서 답하면 멈춰 둔 것이 풀립니다.
  to: 코드와 정책으로 답할 수 없는 것은 가장 되돌리기 쉬운 쪽으로 정하고, 데이터 형식, 바깥 API의 설계, 이전 작업처럼 되돌리기 비싼 결정에는 `heavy:` 줄을 달며, 작업의 줄과 PR 맨 위가 그것을 보입니다. 배포, 공개, 바깥 서비스에 쓰기, 메시지 보내기, 사람이 머지하는 브랜치로의 푸시처럼 컴퓨터 밖으로 나가는 행동은 어떤 단계도 하지 않습니다. 단계는 그것을 사람이 할 `step:`으로 준비하고, 작업은 계속 갑니다. 컴퓨터 안의 변경은 누구도 기다리지 않고, 비밀은 커밋하지도 보내지도 않으며, `.env` 파일을 고친 것은 무거운 결정으로 표시합니다. Owlery는 GitHub 이슈에 질문을 올리지 않고, 거기서 답을 기다리는 것도 없습니다. 맡긴 머지는 사람이 본 것에 무거운 결정이 모두 들고 남은 단계가 없을 때까지 기다립니다.
    check: apps/desktop/test/chain-handover.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/view.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: The question of an `undecided` verdict is first decided from the code and the policy by the orchestrator agent, and parks the work item only where they cannot answer it.
  to: The question of an `undecided` verdict is decided by the orchestrator agent, and where the inspector stays undecided past the ceiling the chain stops, as at the ceiling of rounds.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: `undecided` 판정의 질문은 orchestrator 에이전트가 먼저 코드와 정책으로 정하고, 그것으로 답할 수 없을 때만 작업을 멈춰 둡니다.
  to: `undecided` 판정의 질문은 orchestrator 에이전트가 정하고, 검수자가 상한을 넘어서도 판정을 내리지 못하면 회차의 상한에서처럼 체인이 멈춥니다.
- add
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  to: **A hand-over runs its whole route in the daemon, from the creation's commit to where the route ends.** A creation from an issue that opens no pane hands the work over: its `routing.md` names the framer and the crafter, and the daemon starts the chain once the creation's records are committed. The chain runs the route's judgment where the route is left to the orchestrator, then the frame, and holds every work item of the hand-over until each is framed and the batch is answered, which starts them; then the build, the stages the route's rows name, and the pull request stage. Before a fix pass on a framed work item, the orchestrator judges whether the round's open findings change the design; where they do, a framer reframes it under a `Reframed` line before the fix pass, and the judgment is a decision of the kind `fold`. A stage waits while a pane of its work item works. Each stage stores its process's id, and a daemon that starts after another ended ends a cut stage's process that still runs, records the cut stage in the ledger with no cost, and starts the chain again from the records. A creation from an issue with a pane, and a branch a person drives, take their inspection from the pane's chain.
    check: apps/desktop/test/chain-handover.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/ledger.test.ts
- add
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  to: **맡긴 일은 작업을 만든 커밋부터 경로가 끝나는 곳까지 데몬이 경로 전체를 돌립니다.** 칸을 열지 않고 이슈에서 만든 작업은 일을 맡긴 것입니다. 그 `routing.md`는 framer와 crafter를 밝히고, 데몬은 작업을 만든 기록이 커밋되면 체인을 시작합니다. 체인은 경로를 orchestrator에게 맡긴 곳에서는 경로의 판단을 먼저 돌리고, 그다음 설계를 돌립니다. 맡긴 일의 작업이 모두 설계되고 묶음에 답이 올 때까지 작업들을 붙잡아 두고, 답이 오면 시작합니다. 그다음 만들기, 경로의 행이 밝힌 단계들, PR 단계를 돌립니다. 설계가 있는 작업에서는 고침 단계 전에 orchestrator가 회차의 열린 지적이 설계를 바꾸는지 판단합니다. 바꾸면 고침 단계 전에 framer가 `Reframed` 줄을 달아 설계를 다시 쓰고, 그 판단은 `fold` 종류의 결정입니다. 작업의 칸이 일하는 동안 단계는 기다립니다. 단계마다 자기 프로세스의 id를 두고, 다른 데몬이 끝난 뒤 시작한 데몬은 아직 도는 잘린 단계의 프로세스를 끝내고, 잘린 단계를 비용 없이 원장에 적고, 기록에서 체인을 다시 시작합니다. 칸을 열고 이슈에서 만든 작업과 사람이 모는 브랜치는 칸의 체인에서 검수를 받습니다.
    check: apps/desktop/test/chain-handover.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/ledger.test.ts
- change
  file: docs/architecture.md
  section: What a session survives
  from: Issue #61 builds the panes' part in milestone 4, and issue #55 the run's part in milestone 3.
  to: Issue #61 builds the panes' part in milestone 4. For a run, each stage stores its process's id, and the daemon ends a cut stage's process that still runs, read as the stage's where `ps` names a start no earlier than the stage's, before it starts the chain again.
- change
  file: docs/architecture.ko.md
  section: 세션이 견디는 것
  from: 칸 쪽은 이슈 #61이 마일스톤 4에서, 실행 쪽은 이슈 #55가 마일스톤 3에서 만듭니다.
  to: 칸 쪽은 이슈 #61이 마일스톤 4에서 만듭니다. 실행에서는 단계마다 자기 프로세스의 id를 두고, 데몬은 `ps`가 그 단계보다 이르지 않은 시작을 밝히는 프로세스를 그 단계의 것으로 읽어, 아직 돌면 끝낸 뒤 체인을 다시 시작합니다.
- change
  file: docs/product.md
  section: What we promise
  from: Only what the code and the policy cannot answer and the session cannot give itself, such as a permission, a credential or an approval, parks the one work item it belongs to, with the question on that work item's line in the inbox, and every other work item goes on.
  to: No decision after the batch stops a work item. One costly to undo is taken as the choice easiest to undo and marked heavy on the work item's line and at the top of its pull request, so the person reads it before the merge. An action that leaves the machine, such as a deployment or a publication, is prepared and left as a step for the person, and the work goes on to its pull request.
- change
  file: docs/product.ko.md
  section: 무엇을 약속하는가
  from: 코드와 정책으로 답할 수 없고 세션이 스스로 줄 수도 없는 것만 그 질문이 속한 작업 하나를 멈춰 둡니다. 권한, 인증 정보, 승인이 그런 것입니다. 이때 질문은 작업함에서 그 작업의 줄에 보이고, 다른 작업은 모두 계속 진행됩니다.
  to: 묶음 뒤의 어떤 결정도 작업을 멈추지 않습니다. 되돌리기 비싼 결정은 가장 되돌리기 쉬운 쪽으로 정하고 작업의 줄과 PR 맨 위에 무거운 결정으로 표시해, 사람이 머지 전에 읽게 합니다. 배포나 공개처럼 컴퓨터 밖으로 나가는 행동은 준비해서 사람의 몫인 단계로 남기고, 작업은 PR까지 계속 갑니다.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The ruling `park`, its type's arm and its grounds | `apps/desktop/src/daemon/chain.ts:839#Ruling`, `:896#rulingsOf`, `:918#parkedGrounds` | `chosen` and `step` (*Scope* items 9 and 11); `rulingsOf` refuses `park` with its sentence |
| The park arm of the ruling's handler | `apps/desktop/src/daemon/daemon.ts:4048` to `:4055` | the handler commits each ruling as a decision or a step |
| The park of an `undecided` verdict past the ceiling | `apps/desktop/src/daemon/daemon.ts:4116` to `:4118`, `apps/desktop/src/daemon/chain.ts:834#undecidedParked`, and the option's comment at `daemon.ts:407` | the stop with `undecidedCeilingSays` (*Scope* item 9) |
| `Daemon#park`, whose callers in the code are the two arms above | `apps/desktop/src/daemon/daemon.ts:795#park` | nothing in the code writes a park after this work. The cases in `apps/desktop/test/daemon-inbox.test.ts`, `daemon-word.test.ts`, `chain.test.ts` and `daemon-work-items.test.ts` that build a parked record write it with `decision-record.ts#withQuestion`. The reader, the view's answer form, `parkNotifications` and `answerQuestions` stay, since a record an earlier build wrote can hold an open question, which the settle keeps |
| The rule that a person alone parks a work item, the example `rules: 2 park`, and `park` among the rulings | `apps/desktop/role-bundle/agents/orchestrator.md` *Rules*, the paragraphs opening **The two forms of an answer** and **Only what a person alone can give parks a work item** | the ruling forms of *Data & interfaces*, and the rules of *Scope* items 9 and 11 |
| "one that only the person can answer goes to the person" | `apps/desktop/role-bundle/agents/crafter.md:88` to `:89` | each question is decided, and an action that leaves the machine is a `leaves:` block |
| The reading of a handed-over chain stored `running` as stopped for good | the daemon's start, where it reads each stored chain through `apps/desktop/src/daemon/chain.ts:1264#chainRead` | `Daemon#resumeCut` starts it again after `chainRead` (*Scope* item 8). `chainRead` stays for every other chain |
| The statements that a question parks its one work item, and that the run's part of a restart is #55's to build | `docs/iadd.md`, `docs/architecture.md`, `docs/product.md` and their Korean editions, in the sections `## Rule changes` names | `## Rule changes`, which the settle writes |

**What this work adds as a mechanism, and what goes for it.** It adds a decision's `heavy:` line, three decision kinds, the `step:` block with its answer form and its message, the fold's gate and its block, a stored process id, a ledger entry for a cut stage, the hand-over's option, flag and stored time, and the refusal of a committed ignored path. What goes in return is the park: its ruling, its two writers in the chain and `Daemon#park`, which the owner's rule leaves with nothing to catch. The heavy line and the step say what a park said, without the stop: a park put a question on the line and waited, and a heavy decision or a step puts it on the line and in the pull request and does not wait. The fold's gate replaces nothing, since no code asked it before, and the issue asks for it. The stored process id replaces the sentence that the check was not built. The hand-over's flag stands where a creation from an issue could not tell a person's pane from a hand-over. No mark records a blocked step: a stage that cannot go on stops with its reason, as before.

Framed 2026-11-29 by framer, before the build.
