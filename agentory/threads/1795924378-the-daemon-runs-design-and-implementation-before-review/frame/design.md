# Design: the daemon runs design and implementation before review (#55)

## Grounding

The tree as read at `c5efdf53`, the merge of `release/v0.3.0` at `8fb1e441` into this work item's branch, after `git fetch origin` at 2026-11-30T13:20Z. The first frame was read at `3332b520`, on `24a46ff6`, with #372, #50, #51, #52, #53 and #54 read on their branches. `git log --first-parent 24a46ff6..8fb1e441` (executed) lists what the release took since, among them, by issue and pull request: #372 (#423, `5467eda3`), #50 (#439, `aced9dfb`), #51 (#449, `cad8c3c3`), #52 (#461, `d8964bee`), #453, every route left to the orchestrator (#475, `cfaf1490`), #53 (#486, `4750a1ca`), #129 (#494, `60b54542`), #474 (#509, `2ad4a585`), #393 (#511, `19376625`), #410 (#513, `7cfd1a29`) and #54 (#514, `8fb1e441`). Every coordinate below is `c5efdf53` unless its row names another commit.

| Policy clause | What it fixes for this work |
|---|---|
| `gh issue view 55 --json updatedAt,comments` (executed, 2026-11-30T13:24Z) | The issue was last updated 2026-11-29T03:57Z, before the first frame, so its body and comments are as the first frame read them. *Re-triaged on 2026-11-28* holds over the text above it. *Done when*: a person picks one issue, answers once and closes the window, and the daemon carries the work item through every stage of its route, to a cleared pull request where the route ends at the inspection and to where #372 says it ends otherwise; the order is the daemon's code and each stage starts from the files the stage before it left; a finding that changes the design is folded back by the orchestrator's judgment and recorded; the chain goes on across a restart of the app and, after a restart of the daemon, from the last finished stage; a question a stage meets does not stop the chain, and a stage that cannot go on stops its one work item's chain with the reason on its line and a notification; the cost is split by stage on the inspection sheet, design and implementation included; the suite runs a whole path through the fake adapter; once the batch is answered the daemon starts the chain itself; each role session starts through the queue under the cap on agents, and no queue of its own is added. The comments of 2026-11-22 carry #36's reading: a cut stage starts again from the committed records, and before a cut run is picked up the daemon checks that the earlier stage's process no longer runs in that worktree, and ends it or waits. The comment of 2026-11-27 carries #127's row on a role session's file tools under the launch's `denyRead`. The section *Rows carried here by the settle of release 0.0.2* carries whether a role session ends when its daemon crashes. |
| The orchestrator's message to the first framer, 2026-11-29 (read then; the owner's words "그렇게하자" are quoted in it and were not opened: the orchestrator's finding) | No decision stops the work past the batch: a decision that arises during the run is taken by the AI and recorded; a decision costly to undo is taken as the choice easiest to undo and marked heavy on the work item's line and at the top of the pull request body; an action that leaves the machine is prepared and left as a step for the person while the work goes on to its pull request; a change on the machine waits for no one, a secret is never committed or sent, and an edit of `.env` is marked heavy; the batch at the outset still waits. *Scope* items 9 to 12 and `## Rule changes` build it. |
| `routing.md` (read) | `Planning` `framer`, `Implementation` `crafter`, the review chain, `open the pull request` into `release/v0.3.0`, `Automation` `yes`. |
| `docs/product.md` *What we promise* and *What the user sees in the first session* (read) | A person answers once and walks away; design, implementation, the rounds, the gate and the verdict run without them. The cost is split by stage. |
| `docs/architecture.md:337`, the paragraph opening **The daemon runs a work item's review rounds** (read) | "Nothing in the window starts its rounds: handing over an issue does, from milestone 3 (issue #55), a creation from an issue whose route is left to the orchestrator runs only the judgment of the route". The daemon keeps no position of its own, and "a chain that failed, was stopped or was cut by the daemon's end goes on from the records at its next start". |
| `docs/architecture.md` *What a session survives*, its table and `:67` (read) | "A person chooses "Restart Daemon…"": "a run starts the cut stage again". "Issue #61 builds the panes' part in milestone 4, and issue #55 the run's part in milestone 3." So the restart's part of this work holds for every chain the daemon's end cut, not for a hand-over alone. |
| `docs/architecture.md` *Memory design*, the paragraph opening **A headless session over the cap on agents waits in a queue** (read); `apps/desktop/src/daemon/agent-queue.ts:11#QueueRank` and `daemon.ts:5258` in `runStage` (read) | A headless session asked for at the cap is queued; `runStage` takes `running-chain` where the chain already ran a stage in this run and `first-stage` otherwise. So every stage this work starts goes through the queue with no code of its own. |
| `docs/iadd.md` *How Owlery runs IADD*, *What Owlery takes from each principle* row 1, *The record blocks* and *What holds for every workflow* 4 and 7 (read) | A question after the outset is decided from the code and the policy; today one with no default parks its one work item, and an `undecided` verdict parks from the third. Owlery opens a pull request only at a cleared head. The step owed comes from the records. |
| #54's records, `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/frame/design.md` *Scope* items 6, 7, 9 and 10 and *Out*, and `changelog.md` (read) | Built and merged: `ROLE_STAGES`' `crafter at build`, the kind `build`, `stepOwed`'s `{ is: "build", phase, of, last }` and `{ is: "unplanned" }` (`chain.ts:716`), `Daemon#runBuild` (`daemon.ts:5324`) with one fresh session a phase, `stage-records.ts#recordBuild` and its `phaseCommits` (`:684`), a build's asks to `Daemon#runRuling` with the asked kind `build` (`daemon.ts:5470`), and `whyNoChain`'s pass for a build's draft. *Out*: "Who writes `Implementation` `crafter`. The handover that starts the daemon's chain writes it (#55)"; "The start of the chain once the batch is answered, the fold of a finding into the frame and its `Reframed` line: #55"; "When the chain starts again after the judgment and the batch is #55's". So the first frame's `frame/questions.md` Q6, whether #54's names hold, is answered: they hold. |
| `apps/desktop/src/daemon/chain.ts:716#stepOwed` (read) | After `parked` and #51's first arm of `route`: `frame` where `Planning` names a framer, nothing is reviewed or built and no frame stands; `build` or `unplanned` where `Implementation` names a crafter and no round record stands; `framed` where the routing names a framer and not a crafter; then #51's second arm, the rounds, `reviewed`, the gate, the inspection and `cleared`. Every step of every route is read from the records. |
| `apps/desktop/src/daemon/daemon.ts:5078#runChain`, its rests at `:5121` to `:5123` and `:5128` to `:5133` (read) | After #51's judgment made with nothing built the chain rests `rested` with `routeJudgedSays`, whatever the routing names. Before a build, a round, a fix pass, the gate, the inspection and `cleared`, it reads the request's hold (`batchHeld`) only where it has just written `batch: none` (`batchOwedBeforeBuild`); a work item whose frame wrote its batch goes on to its build with no read of the request. |
| `apps/desktop/src/daemon/daemon.ts:4878#whyNoChain`, `:4970#batchHeld`, `:3976#answerBatch`, `:1802` to `:1815` (read) | A start is refused while the work item's batch holds an open question (`BATCH_WAITS`), or another work item of its request holds one or holds no batch yet, with "The work item waits for its request's answers: <titles>." or "The work item waits for its request's other work items to be framed: <titles>.". `answerBatch` writes the answers and starts no chain; `grep -n 'resumeChain\|startChain('` over `daemon/` (executed) lists no call from it. So the hold is #53's and the start after the batch is this work's. |
| `apps/desktop/src/daemon/daemon.ts:2836#handOver`, `:2796#recordPicked`, `:1340` to `:1405` (read) | Two issues or more picked are handed over in one request: each work item is made with its records' commit and its setup, no pane starts, and `judgeRoute` runs where the route is left; no chain starts otherwise. One issue picked makes a work item with the pane "Open" names. A creation from an issue on the direct route is refused at `:1359`: "the direct route makes no records, and a work item made from an issue keeps the issue's record in them". So the first frame's Q2 is answered by the tree. |
| `apps/desktop/src/daemon/chain.ts:1089#routingText` (read) | Every routing it writes holds `Planning` `the session` and `Implementation` `the session` (`:1122` and `:1123`), a hand-over's of two issues among them. |
| `apps/desktop/src/daemon/stage-records.ts:560#frameMarkOf`, `:594#recordFrame`, `:258#batchAtFrame`, `:463#recordRouteJudgment` (read) | #52's reader of the mark already passes each `Reframed <date> by <who>, after round <N>.` line under it, as `pr-check/skills/code-review/scripts/chain_check.py:262#REFRAME_RE` reads it. The frame's commit writes the batch of a work item made from an issue. A route judgment asks the route question in the batch only where the routing names no framer. |
| `apps/desktop/src/daemon/record-blocks.ts:440#DECISION_BLOCK`, `:524#STEP_BLOCK`, `:602#RULING_BLOCK` (read) | A decision's kind is `route`, `default`, `scope` or `answered`, with no line for its weight. #453 (`cfaf1490`) built the step: `step: <id>` with `does:`, `how:`, `grounds:`, at most one `by:` and `state:` `left` or `taken`, the form the first frame gave it. A ruling is `default`, `scope`, `answered` or `park`. |
| `agentory/threads/1795946049-the-orchestrator-judges-every-route/frame/design.md` `## Rule changes` (read); this design's `## Rule changes` read by the plugin's `skills/settle/scripts/rule_changes.py#parse` (executed: 28 operations, none refused) | #453's operations, not yet settled, add the step block to `docs/iadd.md` *The record blocks* and its Korean edition. This design's operations on that block quote #453's `to:` as their `from:`, which the settle meets after #453's in merge order. Every other `from:` of this design stands in `docs/` at `c5efdf53` (executed: `git grep -F`) |
| `apps/desktop/src/daemon/decision-record.ts:968#withStep`, `:981#withStepTaken`; `daemon.ts:1747`, the message `markStepTaken`; `renderer/view.ts:487#decisionMark`, `:510#STEPS_HEAD`; `renderer/shared.ts:404` to `:428` (read) | #453 built the step's write, the person's "Mark taken", the view's "Steps for you" and the line's "1 step for you". This work writes steps through them and adds none of them. |
| `apps/desktop/src/daemon/chain.ts:1788#Ruling`, `:1845#rulingsOf`, `:1993#parkedGrounds`, `:1783#undecidedParked`; `daemon.ts:971#park`, `:5481` to `:5484`, `:5546` to `:5548` (read) | The park's writers in the chain are the ruling's park arm and the `undecided` verdict past `UNDECIDED_CEILING`. `git grep -n -e '\.park('` over `apps/desktop` (executed) lists those two and cases in `test/daemon-inbox.test.ts`, `test/daemon-word.test.ts`, `test/chain.test.ts` and `test/daemon-work-items.test.ts`. |
| `apps/desktop/src/daemon/chain.ts:350#mergeOwed`; `github.ts:457#BodyRecords`, `:581#pullRequestBody` (read) | The merge is held on the person's choice, the base, the draft, the head, the inspection and the checks; nothing reads a decision's weight or a step. The body opens with the inspection section. |
| `apps/desktop/src/shared/protocol.ts:690#ChainStage`, `chain.ts:2341#chainRead`, `:2328#DAEMON_ENDED`, `repositories.ts:317` (read) | A stage stores no process id. The store's load reads a chain stored `running` as `stopped`, its working stage `failed` with `DAEMON_ENDED`, and nothing starts it again. |
| `apps/desktop/src/daemon/daemon.ts:823` to `:833` (read) | The leave at the daemon's start: a work item whose chain reads `stopped` and that holds no batch takes a request of its own. A hand-over cut while it framed would leave its request there, before this work's start could run it again. |
| `apps/desktop/src/daemon/daemon.ts:1159`, `shared/protocol.ts:885#LedgerEntry`, `shared/inspection-sheet.ts:101#STOPPED_WORDS`, `:145` (read) | A daemon that closes enters each working session with `stopped: "daemon"`; the sheet draws such an entry "Stopped with the daemon", and an entry with no usage "No cost reported". A crash writes no entry. So the next daemon writes a cut stage's entry in the existing form, and no field and no sheet line is added. |
| `apps/desktop/src/daemon/adapters/claude.ts:629` to `:632` and `:686` (read) | A headless session's CLI leads its own process group, stopped by a signal to `-pid`, and the session gives its `pid`. |
| `ps -o lstart= -p $$`, and `ps -o lstart= -p 999999 >/dev/null 2>&1; echo $?` (executed by the first framer, 2026-11-29, Darwin 25.6.0) | `ps` prints a live process's start to the second, and exits 1 for a process that does not run. So a stored process id is read as the cut stage's only where `ps` names a start no earlier than the stage's `startedAt`. |
| `git check-ignore --no-index --stdin` in a scratch repository holding a force-added `.env` under the `.gitignore` line `.env` (executed by the first framer, 2026-11-29, git 2.54.0) | It names the tracked `.env` and exits 0, and exits 1 for a path no rule ignores. |
| `apps/desktop/src/daemon/daemon.ts:1196#queueChange`, `:732#changing` (read) | #410's pull request #513 puts every step of `Daemon#changing` through `queueChange`, which starts nothing after the close. Each start this work adds goes through it. |
| `apps/desktop/role-bundle/agents/orchestrator.md:117` to `:131` and `:285` to `:296`, `crafter.md:104` to `:111`, `framer.md:111` (read) | The orchestrator rules `park` for what only a person can give; the crafter's question "that only the person can answer goes to the person"; the framer asks nobody anything. |
| `docs/testing.md` *The layers* and *The runs of a work item* (read); the first line of each test file named below (executed: `head -1`) | Each file's layer; a phase runs its files by their suite's command, one built-app file alone with `OWLERY_BACKGROUND=1`, and the built-app batch at its end only where it changed what the app is built from. |
| `docs/design.md:488` and `:489` (read) | With two issues or more picked, "Name", "Branch" and "Open" are hidden and the creation opens no pane. |
| `CLAUDE.md` *Framing and research* (read) | This frame holds *What the daemon could do beyond the issue*, and the flow below was thought through against the tools of every day. |
| At `cf183762`, the close of phase 1 (read): `chain.ts#RouteAnswer` and `#routingText`, `stage-records.ts#recordIssue` and `#batchAtFrame`, `daemon.ts#handsOver`, `#recordPicked`, `#startAfterCreation`, `#chainSet` and `#whyNoChain`, `renderer/view.ts#routeFields` and `#routeOf`, `renderer/renderer.ts#formPick` and `#registerRepository` | The fold after phase 1 (`trail/phases/phase-1.md` *The frame read against the commit the phase began at*). `RouteAnswer` holds no hand-over flag: `routingText` takes `handedOver`, and writes the framer and the crafter with or without an answer, since `routeOf` sends no route where the repository is not on the Owl Chain. `batchAtFrame` adds the route question to the frame's batch where the routing holds a judgment of a route left to the orchestrator, so such a hand-over parks after its frame. `handsOver` refuses a value but `true` and a hand-over of no issue; "Register the repository only" sends `addRepository`, and `formPick` counts no issue while it is taken. `whyNoChain` refuses a start where `config.json` names no `Broad gate` command, and `chainSet` gives a work item stopped with no batch a request of its own. |
| At `100552dc`, the close of phase 2 (read): `github.ts#backSection` and its diff from `54ef08c1`; `daemon.ts#startRequest` and its three callers, the `answerBatch` message, `runChain` where the hold passes, and `runChain`'s end; `test/question-screen.test.ts`; `git diff --stat 54ef08c1 100552dc -- apps/desktop` (executed) | The fold after phase 2 (`trail/phases/phase-2.md` *The frame read against the commit the phase began at*). The body's table now opens with `Back.before`. `startRequest` runs after the answers, the first time a run passes the hold, and at a run's end; while the batch holds the request it writes again each resting chain's sentence from `batchHeld`. `question-screen.test.ts` stores no chain, and no line of `test/view.test.ts` changed in phase 2; `chain-handover.test.ts`'s case of a route left to the orchestrator starts through the answer alone, with no `startChain`. `startRequest` starts a `parked` chain only where its record holds no open question, and stops a refused start with `notResumedSays`. `inspection-sheet.ts:270#composeBack` puts every line of the kind `frame` in `Back.before`, whatever its round. |
| At `bbe05f7b`, the close of phase 3 (read): `chain.ts:772#Gate`, `:826#gateBefore`, `:1995#foldOf`; `test/chain-handover.test.ts:268`; `git grep -n -e 'foldOf(' -e 'gateBefore('` over `test/chain.test.ts` and `test/chain-judgments.test.ts`, and `git grep -c 'rulingsOf('` over `apps/desktop/test` (executed); `docs/architecture.md:322` and `docs/architecture.ko.md:322`; `role-bundle/agents/orchestrator.md:24`; this design's `## Rule changes` read by the plugin's `rule_changes.py#parse`, and its two operations on `:322` placed by `#apply_op` on the documents at `bbe05f7b` (executed: 30 operations, none refused, both placed) | The fold after phase 3 (`trail/phases/phase-3.md` *The frame read against the commit the phase began at*). `Gate` is `"none" \| "judgment" \| "fold" \| "reframe" \| "ceiling"`, and `gateBefore` owes `reframe` where the round's fold folded findings and the design holds no `Reframed` line after that round. `foldOf` takes the round's open findings. Scenario 1's body's table holds "Judgment after round 1" between round 1 and its fix pass. The calls of `foldOf`, `gateBefore` and `rulingsOf` stand in `chain.test.ts`, and none in `chain-judgments.test.ts`. The documents name three judgments of the orchestrator agent, and the bundle's orchestrator definition four. |
| The search of `frame/plan.md` phase 5, run at `c5efdf53` (executed: the command of that cell, with `frame/keep-5.txt` not yet written) | It printed 16 lines. Each that the phase removes is named by *Scope* item 9 or a `## Removes` row; the four it keeps are the kind *Kept lines* names. |

### The flow, against the tools of every day

A developer reads a GitHub issue in the browser and decides it is Owlery's. In Owlery they press ⌘N, pick the issue in "Issue", leave "Open" on "Nothing: Owlery builds it", and press "Create", then go back to their editor. Picking three issues hands all three over the same way. A colleague handed the same issues would read the code, write a short design, ask their questions in one message, then build, open a pull request and ask for a review. Here the framers write the designs, the questions arrive once on the question screen with one notification, the person answers with ⌘Return, and the rest runs while they work on something else, as a CI pipeline runs after a push. A decision the build took that is hard to undo, such as a new record format, reaches them where a reviewer's eye first lands, at the top of the pull request, and on the line as a mark, as a "needs attention" label does in a tracker. A deploy the work would need is not run: it waits in the view as a step with its command, as a release checklist waits for its owner. A crash of the daemon or a restart of the Mac does not lose the work, as a CI run a runner lost is retried from its last finished job.

## Scope

### What the release already built of the first frame's scope

| First frame's *Scope* item | Built by | What stays this work's |
|---|---|---|
| 1, a hand-over | #53: two issues or more are handed over in one request with no pane (`daemon.ts:2836#handOver`) | the hand-over of one issue (*Scope* item 1) |
| 3, the start after the creation | nothing: `handOver` runs `judgeRoute` where the route is left, and starts no chain otherwise | all of it (*Scope* item 3) |
| 4, the request's hold and its start | #53: `whyNoChain`'s refusal and `batchHeld`, read in a run only after `batch: none` | the read before each step in a run, and the start (*Scope* item 4) |
| 7, the fold | #52: `frameMarkOf` reads `Reframed` lines under the mark | the gate, the judgment and the reframe (*Scope* item 7) |
| 10 and 11, the heavy decision and the step | #453: the `step:` block, `withStep`, `markStepTaken`, "Steps for you", "1 step for you" | the heavy line, the `leaves:` and `step` answers, *Read before merging* and the merge's hold (*Scope* items 10 and 11) |
| The cost by stage, design and build included | #52 and #54: the window's sheet's frame and build lines before the rounds (`shared/inspection-sheet.ts#composeBack`, `Back.before`) | the same lines in the pull request body's table, which `github.ts#backSection` wrote from the rounds' stages and `Back.after` alone at `54ef08c1`, against its docstring's "one table of every stage that ran"; phase 2 writes `Back.before` first there, and *User scenarios* row 1 shows it end to end |

### In

1. **A creation from one issue is a hand-over where it opens no pane.** The "New work item" form's "Open" field gains the option "Nothing: Owlery builds it" where exactly one issue is picked, chosen when the issue is picked (`frame/questions.md` Q1). With it chosen, "Name" and "Branch" are hidden as `view.ts:4085#pickedForm` hides them for two issues, and `createWorkItem` carries `handOver: true`, which the daemon reads as a creation of `Daemon#handOver` with that one issue. The daemon refuses `handOver` with no issue picked and with any value but `true` (`daemon.ts#handsOver`); "Register the repository only" sends `addRepository`, which carries no `handOver`, and the form counts no issue while it is taken (`renderer.ts#formPick`). With two issues or more, #53's hand-over stands as it is. No stored field says a work item was handed over: its routing does (*Scope* item 2).
2. **A hand-over's routing names the framer and the crafter.** `chain.ts#routingText` takes a parameter of its own, `handedOver`, which `Daemon#recordPicked` passes through `stage-records.ts#recordIssue` when `handOver` calls it, and writes `Planning` `framer` and `Implementation` `crafter` for it with or without a route answer, since the form sends no route where the repository is not on the Owl Chain (`view.ts#routeFields`, `routeOf`), with "Handed over <date> by the person, in the "New work item" form of Owlery's window." in *Why this way* in place of "The person's own session plans and builds the work.". Every other routing keeps `the session` in both rows.
3. **The daemon starts a hand-over's chain once the creation's records are committed.** `Daemon#handOver` ends by starting, through `queueChange` and `beginChain`, the chain of each work item it made, in place of its `judgeRoute`; `judgeRoute` stays for a creation from one issue with a pane whose route is left. The chain's first steps are #51's `route` where the route is left, then #52's `frame`. `runChain`'s rest after a judgment made with nothing built (`daemon.ts:5123`) holds where the run is `routeOnly` or the routing names no framer; where it names one, the chain goes on to the frame.
4. **The chain holds a request's work items together, and the batch's answer starts them.** Before a build, a round, a fix pass, the gate, the inspection and `cleared`, `runChain` reads `batchHeld` for every work item of a request, not only after it wrote `batch: none`, and rests `rested` with its sentence and `Chain.waits: "request"`. `Daemon#startRequest(request)` runs through `queueChange` after `answerBatch` has written, the first time in a run of a chain of a work item of a request that the hold passes, since that work item's batch was then the request's last and nothing of it stands open, and at the end of each such run. Where the batch still holds the request, it starts nothing and writes again the sentence of each chain resting on the hold as `batchHeld` now gives it, so a chain that waited for its request's other work items to be framed says, once they are, that it waits for its request's answers. Where `requestBatch` reads no work item framing and no question open, it starts, through `beginChain`, each work item of the request whose chain holds `waits: "request"`, or is `parked` with no open question in its record; a chain parked on another open question stays parked, and a start refused as any start is stops its chain with `chain.ts#notResumedSays`. No window message starts a chain. A hand-over whose start `whyNoChain` refuses, as in a repository whose `config.json` names no `Broad gate` command, or whose stage fails before its batch, stops with the reason, and #53's leave (`Daemon#chainSet`) gives its work item a request of its own, so a hand-over of several issues refused at its start splits into a request for each; `startRequest` neither keeps such a work item in its request nor starts it (`frame/plan.md` *Alternatives considered* row 3f).
5. **A route runs as its rows say, and the daemon adds no reader of a route.** The whole Owl Chain runs the frame, the build, the rounds with their fix passes, the gate, the inspection and the pull request stage. The inspection alone runs the frame, the build, #51's judgment again where it was made on nothing built, the gate, the inspection and the pull request stage. The review alone runs the frame, the build and the rounds, and rests at `reviewed`. A route left to the orchestrator runs #51's `route` first, then the route it judged; a judgment of direct on a built branch leaves #453's look as a step and ends at `reviewed`. The direct route takes no hand-over: the daemon refuses a creation from an issue on it (`daemon.ts:1359`). Each is read through `stepOwed`, and no code of this work names a route.
6. **A chain waits while a pane of its work item works.** Before each stage, where a pane of the work item works (`Daemon#works`, `daemon.ts:4663`), the chain keeps `running` with `paneWorksSays` and starts the stage once no pane works. Today `whyNoChain` reads that at the start alone.
7. **The fold: before a fix pass, the orchestrator judges whether the round's open findings change the design.** `chain.ts#gateBefore` owes the new gate `fold` before the fix pass on a round with an open finding, where `routing.md` reads `Planning` `framer`, the head holds `frame/design.md`, and the record holds no decision of the kind `fold` for that round. It comes after the judgment of convergence where both are owed. `Daemon#runFold` runs `orchestrator at judgment` on `chain.ts#foldPrompt`, which names the round record, its open findings and the frame, and reads one `fold:` block (`chain.ts#foldOf`), which refuses a finding the round does not leave open and a finding named twice. The answer is committed as a decision of the kind `fold`. On `fold: no` the fix pass follows. On `fold: yes`, `gateBefore` owes the gate `reframe` while the design holds no `Reframed … after round <N>.` line, so a chain started again after a cut reframe runs the reframe from the records and asks no second fold, and `Daemon#runReframe` runs `framer at frame`, kind `frame`, round N, on `chain.ts#reframePrompt`, which names the findings to fold and the fold's grounds; `stageName("frame", n)` reads "The reframe after round N" for N above 0, and `inspection-sheet.ts:87#STAGE_NAMES.frame` reads "Reframe after round N" there, where it reads "Framer" for every round today. `inspection-sheet.ts#composeBack` puts a frame line of round N above 0 among round N's stages and not in `Back.before`, where it puts every frame line today (`:270`), so the window's sheet and the pull request body's table (`github.ts#backSection`) list the reframe with the round that asked for it. The framer rewrites the frame's files in place and adds `Reframed <date> by framer, after round <N>.` under the mark. Owlery commits them through #52's `recordFrame`, whose `frameMarkOf` already reads that line. The fix pass then builds to the reframed frame.
8. **A chain the daemon's end cut goes on from the last finished stage.** `ChainStage` gains `pid`, the stage's process id, stored when the session starts and cleared when it ends. The store's load names the work items whose chain it read `running` (`RepositoryStore#cutAtLoad`), the leave at the start (`daemon.ts:823`) passes over them, and for each the daemon runs `Daemon#resumeCut` through `queueChange`: where the cut stage's stored `pid` runs and `ps -o lstart=` names a start no earlier than the stage's `startedAt`, it sends `SIGTERM` to that process group, waits for its end for at most 10 seconds and then sends `SIGKILL`. A process whose start `ps` cannot read is treated as running. Where the ledger holds no entry of that stage, as after a crash, it writes one with `state: "failed"`, `stopped: "daemon"` and `usage: null`, which the sheet draws "Stopped with the daemon" and "No cost reported". It then starts the chain, which reads the step owed from the records. A chain stored `stopped`, by the person or by a failure, is not started. An update of the app cuts nothing, as today.
9. **No stage stops on a question past the batch.** The orchestrator's ruling (`chain.ts#rulingsOf`) reads `default`, `scope`, `answered`, `chosen` and `step`, and refuses `park` with its sentence of *The words*. `chosen` is a decision no document answers and no default gives: the orchestrator takes the choice easiest to undo, which its `decided:` line names. Any ruling may hold one `heavy:` line, why the decision is costly to undo, which the orchestrator writes for a data format, an outside API's design, a migration, and a choice of that weight. `step` is a question whose answer is an action that leaves the machine (*Scope* item 11). An `undecided` verdict past `UNDECIDED_CEILING` no longer parks: the chain stops with `undecidedCeilingSays`, as a round at the ceiling of rounds stops it. `orchestrator.md` and `crafter.md` say the same, and `framer.md` says that a question for the person belongs to the batch alone.
10. **A heavy decision is recorded and shown.** `DECISION_BLOCK` takes the kinds `chosen`, `fold` and `local`, and at most one `heavy:` line. `Decision` gains `heavy`. `decisionMark` names the heavy decisions first, as "1 heavy", before #453's step count, and the view lists them first under *Decided without asking*, each with "Heavy:" and its reason. `github.ts#pullRequestBody` puts a section *Read before merging* above the inspection section where a heavy decision stands decided or a step stands left, listing each with its grounds, and never cuts it. `mergeOwed` holds a delegated merge, with `heavyUnreadSays`, while a heavy decision the person's look does not hold stands decided, or a step stands left.
11. **An action that leaves the machine is prepared and left as a step.** A stage's answer may hold `leaves:` blocks: what the action is, `how:` the command or the instructions that take it, and `grounds:`. A ruling `step` holds `does:`, `how:` and `grounds:`. The daemon writes each through #453's `decision-record.ts#withStep`, `state: left`, in the stage's commit, and the chain goes on; #453's view and "Mark taken" show and take it. The bundle's core says that a role session takes no action that leaves the machine, a deployment, a publication, a write to an outside service, a message sent or a push, and prepares it as a `leaves:` block. Owlery's own acts stay as #372 states them: the push of the work item's branch, the pull request, and a merge the person delegated.
12. **A change on the machine waits for no one, and a secret never leaves it.** Before and after each stage whose grant writes, the daemon reads the hash of each file of the worktree that git ignores and whose name is `.env` or opens with `.env.`, and where one was made, changed or removed, writes a decision of the kind `local`, `by: owlery`, with the `heavy:` line "An edit of `.env` is marked heavy by the owner's rule of 2026-11-29", in the stage's commit. The pull request stage pushes nothing where a path the branch changes against its base is one the repository's ignore rules ignore (`git check-ignore --no-index --stdin`), and the stage fails with `ignoredSentSays`, naming the path.
13. **The documents.** `docs/design.md` and `docs/design.ko.md` *Components and their states* gain, in this pull request, the option "Nothing: Owlery builds it" of the form's "Open" with "Name" and "Branch" hidden under it, the heavy count of the decision mark, and "Heavy:" in the view; *A pull request that changes the window carries its screenshots* names the form with one issue picked and the view with a heavy decision. Every other rule is an operation of `## Rule changes`.
14. **The cases**, as *User scenarios & acceptance* lists, each shown red as contract rule 15 asks, in a new `pty` file `apps/desktop/test/chain-handover.test.ts` that starts from `test/chain-run.ts:504#stageWorld`, and in the files each row names.

### Out, and why

- **The frame stage, the batch, the build stage and the route's judgment themselves**: #52, #53, #54 and #51. This work starts them, orders nothing of them, and reads their records.
- **The direct route under a hand-over**: the daemon refuses a creation from an issue on it (*Grounding*, the row of `handOver`), and #453's judged direct already leaves the person's look as a step.
- **A pane under `Automation` `yes`, whose hook lets through a question opening `No default can be taken: `** (`docs/architecture.md`, the paragraph opening **Under `Automation` `yes` a pane's session does not stop its run**). The pane is the person's session, not the daemon's chain: *What the daemon could do beyond the issue* item 1.
- **The stops of a chain that answer no question**: a failed stage, the orchestrator's `no` on convergence and the ceiling of rounds stay stops of the one work item (`frame/questions.md` Q3).
- **Reading a cut stage's cost**: its entry holds none (*What the daemon could do beyond the issue* item 3).
- **The inbox's four states (#56).**

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| 1. A whole path from a hand-over to a cleared pull request (Done when 1, 2, 6) | Given a repository whose `gh` stand-in lists an issue and the fake adapter answering every role, when the person creates a work item from it with "Nothing: Owlery builds it" and the whole Owl Chain, then the routing reads `Planning` `framer` and `Implementation` `crafter`; the chain runs the frame, rests `parked` on the batch, starts once `answerBatch` is answered with no other message, and runs the build of each phase, round 1, the orchestrator's fold of round 1, a fix pass, round 2, the gate, the inspection and the pull request stage, each reading the records the stage before it committed; and the inspection sheet's section holds a line for the frame and for each phase with their costs, and the body's table a line "Judgment after round 1" between round 1 and its fix pass | `apps/desktop/test/chain-handover.test.ts` (pty), one case end to end; `apps/desktop/test/pull-request.test.ts` (process) for the body's table of `backSection` |
| 2. Each route (Done when 7) | Given the same hand-over under the inspection alone, the review alone, and a route left to the orchestrator that the fake orchestrator judges the inspection alone with nothing built, then the first runs no round and clears, the second rests at `reviewed` with no gate, and the third runs `route` and the frame with no rest between them, parks on its batch, to which the frame's commit adds the route question (`stage-records.ts#batchAtFrame`), and once the batch is answered and the chain starts again (*Scope* item 4), runs the build, judges the route again on the build, and clears with no round. Given the direct route, the form offers no "Nothing" option | `chain-handover.test.ts`, one case per route; `apps/desktop/test/work-item-form.test.ts` (app) for the form |
| 3. A request waits for its batch, and its answer starts it | Given a hand-over of two issues, when the first framer ends with `batch: none` and the second is still framing, then the first chain rests with "The work item waits for its request's other work items to be framed" and builds nothing; once the second leaves a question, the first says it waits for its request's answers; once `answerBatch` is `done`, both chains start. Given a hand-over of two issues in a repository whose `config.json` names no `Broad gate` command, both chains stop with the reason before the frame, each work item holds a request of its own, and `startRequest` starts neither | `chain-handover.test.ts` |
| 4. The first stage waits for the machine | Given a cap on agents of 1 and a live pane that counts, when a hand-over is created, then its first stage is queued with its place on the line, and starts when the pane ends | `chain-handover.test.ts` |
| 5. A pane that works holds the next stage | Given a hand-over between two stages and a pane of it that works, then the chain says `paneWorksSays`, and starts the stage once the pane is idle | `chain-handover.test.ts` |
| 6. The fold (Done when 3) | Given a framed work item whose round 1 leaves a finding open, when the fake orchestrator answers `fold: yes`, then a decision of the kind `fold` is committed, a framer stage of round 1 rewrites the frame with a `Reframed … after round 1.` line under the mark, Owlery commits it, the fix pass follows, and the sheet and the body's table list the reframe's line among round 1's stages. With `fold: no`, the decision is committed and the fix pass follows with no frame stage. A chain started again asks no second fold for that round. `foldOf` reads `fold: yes` and `fold: no` with `grounds:`, and refuses another value, `findings:` under `no`, a finding the round does not leave open, a finding named twice, no block and two blocks | `chain-handover.test.ts`; `apps/desktop/test/chain.test.ts` (pty), calls of `foldOf` and `gateBefore`; `apps/desktop/test/inspection-sheet.test.ts` (logic) and `pull-request.test.ts` (process) for the reframe's line |
| 7. A restart of the daemon (Done when 4) | Given a chain whose build stage runs on a stand-in CLI that ignores the hangup, when the daemon ends as a crash ends it and a new daemon starts on the same run folder, then the new daemon ends the stored process that still runs, writes a ledger entry `stopped: "daemon"` with no usage, starts the build stage again from the records, and the chain goes on. Given a stored `pid` whose start `ps` names before the stage's start, it signals nothing. A chain stored `stopped` is not started. A hand-over cut while it framed keeps its request | `chain-handover.test.ts`; `apps/desktop/test/repositories.test.ts` (process) for `cutAtLoad` |
| 8. No ruling parks (Done when 5) | Given a crafter's answer that asks a question, when the fake orchestrator rules `chosen` with `heavy:`, then the decision is committed with its weight and the chain goes on. Given `park`, the ruling is refused with its sentence and the stage fails as on any refused answer. Given an `undecided` verdict past the ceiling, the chain stops with `undecidedCeilingSays`, and no question is written | `chain.test.ts`, calls of `rulingsOf`, where they stand at `bbe05f7b`; `chain-handover.test.ts` and `apps/desktop/test/chain-inspection.test.ts` (pty), one case end to end each |
| 9. A heavy decision is shown | Given a record with a heavy decision, then the line's mark reads "1 heavy" first, the view lists it first with its reason, the pull request body opens with *Read before merging*, and `mergeOwed` holds a delegated merge with `heavyUnreadSays` until the look holds the decision | `apps/desktop/test/view.test.ts` (logic); `apps/desktop/test/pull-request.test.ts` (process) for `pullRequestBody` and `mergeOwed`; `apps/desktop/test/decision-record.test.ts` and `apps/desktop/test/record-blocks.test.ts` (process) for the blocks |
| 10. An action that leaves the machine is left | Given a build whose answer holds a `leaves:` block, then the stage's commit holds a `step:` block `left`, the chain goes on to its pull request, the body lists the step under *Read before merging*, and a delegated merge holds until the step is taken | `chain-handover.test.ts`; `pull-request.test.ts` |
| 11. `.env` and the push | Given a build stage that writes an ignored `.env`, then a decision of the kind `local` with `heavy:` is committed. Given a branch that commits a path the ignore rules ignore, the pull request stage pushes nothing and fails naming the path | `chain-handover.test.ts`; `apps/desktop/test/chain-pull-request.test.ts` (pty) |
| 12. A stage that cannot go on stops its one work item (Done when 5) | Given two hand-overs and a build that fails in one, then that chain stops with the reason on its line and a notification, and the other runs on | `chain-handover.test.ts`; `view.test.ts` for `chainNotifications` |
| 13. The bundle's text | Given the bundle, then `orchestrator.md` holds the ruling forms with `chosen`, `step` and `heavy:` and no `park`, the crafter's definition sends no question to the person, and the core states the rule on actions that leave the machine | `apps/desktop/test/role-bundle.test.ts` (app) |
| 14. The form and the view in the built app | Given the form with one issue picked, then "Open" offers and chooses "Nothing: Owlery builds it" and hides "Name" and "Branch"; the view of a work item with a heavy decision shows "Heavy:" first | `work-item-form.test.ts` (app); the screenshots of *Scope* item 13 |
| 15. A real hand-over (Done when 1, and the two carried rows) | Given a scratch clone of a repository with one small open issue and a real login, when the orchestrator hands the issue over in the built app and ends the daemon with `kill -9` while a build stage runs, then a cleared pull request comes back, and the run's record says whether the CLI outlived its daemon and whether the rounds' file tools reached the worktree under `denyRead` | the orchestrator's run, a heavy command (`frame/questions.md` Q4) |

## Data & interfaces

### The protocol and the store

```ts
// createWorkItem gains:  handOver?: true             // one issue, no pane; refused with no issue and with any value but true
// routingText gains:     handedOver = false          // Planning framer and Implementation crafter, with or without a RouteAnswer
// Chain gains:           waits?: "request"           // a rest on the request's hold, which startRequest starts
// ChainStage gains:      pid?: number | null         // the stage's process id while it works; a store of an earlier build holds none
// Decision gains:        heavy: string | null
// RepositoryStore gains: cutAtLoad(): number[]       // the work items whose chain the load read `running`
```

A daemon of an earlier build sends none of the new fields, and a client reads their absence as none and null. The step (`LeftStep`, `markStepTaken`) and the ledger's `stopped: "daemon"` stand as they are.

### The records

Shown indented, so that no line of this design reads as a block.

        decision: 7 chosen
        decided: The ledger keeps the new field as an optional key, which an earlier build drops.
        grounds: No document names the format, and an optional key is the choice easiest to undo.
        heavy: A record format that a later build reads.
        by: orchestrator
        state: decided

A stage's answer holds a step as a block opened by `leaves:`, with `how:` and `grounds:`, which the daemon writes as #453's `step:` block. A ruling is `rules: <n> <kind>`, the kind `default`, `scope`, `answered`, `chosen` or `step`, with `decided:` for every kind but `step`, `does:` and `how:` for `step`, at most one `heavy:`, and `grounds:`. The fold's answer:

        fold: yes
        findings: 2, 3
        grounds: Finding 2 needs a record the frame's Data & interfaces does not hold.

`findings:` stands with `fold: yes` alone. The decision the daemon commits for it is `decision: <id> fold`, whose `decided:` reads "Findings 2 and 3 of round 1 change the design, so the framer reframes it." or "Round 1's open findings change no design.".

### Units

```ts
// chain.ts
function foldPrompt(given: { round: number; worktree: string; directory: string; open: readonly number[]; decisions: boolean }): StagePrompt;
function foldOf(answer: string, open: readonly number[]): { fold: boolean; findings: number[]; grounds: string };   // throws ChainStop, also for a finding not in `open` or named twice
function reframePrompt(given: { round: number; worktree: string; directory: string; findings: readonly number[]; grounds: string }): StagePrompt;
// Gate gains "fold" and "reframe"; gateBefore reads the record's fold decisions and the design's Reframed lines
function leftStepsOf(answer: string): Omit<LeftStep, "id" | "state" | "by">[];             // throws ChainStop
// Ruling gains { is: "chosen"; ... } and { is: "step"; does; how; grounds }; every ruling gains heavy: string | null; "park" is refused
// record-blocks.ts: DECISION_BLOCK's kinds gain chosen, fold and local, and `heavy:` at most one; RULING_BLOCK's gain chosen and step and lose park; LEAVES_BLOCK and FOLD_BLOCK, read in answers
// daemon.ts
//   startRequest(request: number): void;  resumeCut(workItemId: number): Promise<void>;  runFold(...); runReframe(...)
// github.ts: BodyRecords gains heavy and steps; pullRequestBody opens with the section READ_FIRST where either stands
// chain.ts#mergeOwed gains unread: { heavy: number; steps: number }, and holds where either is above 0
```

### The words

| Where | Words |
|---|---|
| The form's "Open", the new option and its hint | "Nothing: Owlery builds it" · "Owlery designs, builds and reviews the work while you are away, and asks its questions once." |
| `routingText`'s *Why this way* for a hand-over | "Handed over <date> by the person, in the "New work item" form of Owlery's window." |
| `paneWorksSays` | "The chain waits for the work item's pane to finish before the next stage." |
| `undecidedCeilingSays(n)` | "The inspector stayed undecided after n rulings, so the chain stops." |
| `heavyUnreadSays` | "Owlery holds the merge until you have read the work item's heavy decisions and taken its steps." |
| `ignoredSentSays(path)` | "The branch commits <path>, which the repository's ignore rules ignore, and Owlery sends no such file." |
| The refused `park` | "The orchestrator takes every decision after the batch, and the answer parks question N." |
| `stageName("frame", n)` and the sheet's `STAGE_NAMES.frame(n)`, above 0 | "The reframe after round N" · "Reframe after round N" |
| The decision mark | "1 heavy", "2 heavy", before #453's "1 step for you" and the decided count |
| The pull request's first section | `## Read before merging`, then "Heavy decisions", each with its reason and grounds, and "Steps left for you", each with its command |
| The view | "Heavy:" before a heavy decision's reason |

## What the daemon could do beyond the issue

The daemon outlives the window and sees every work item, record, hook event, cost and check result on the machine. Taken into this work, each cheap and inside its scope:

- **A chain the daemon's end cut starts again whoever started it** (*Scope* item 8). The issue names a hand-over, and `docs/architecture.md` *What a session survives* already says "a run starts the cut stage again" for every run; one read of the store's load serves both, and no hand-over flag is stored.
- **A delegated merge waits for the person to read a heavy decision or take a step** (*Scope* item 10), since the daemon already holds the look that counts the decisions the person has seen and #453's steps.
- **A committed ignored file is never pushed** (*Scope* item 12): one `git check-ignore` over the paths the pull request stage already reads.

Left for issues the orchestrator files, each outside the scope or not cheap:

1. **The pane's `ask` hook under the owner's rule**: refuse every question of a pane under `Automation` `yes`, with a reason that names `leaves:` for an action that leaves the machine, in place of letting `No default can be taken: ` through. Outside the scope: the pane is the person's session.
2. **The cost of a cut stage**, read from the CLI's session log of the stage's session id, which the daemon knows, so the sheet shows what a crash cost. Not cheap: a reader of the CLI's log format.
3. **An outside action seen by the sandbox, not only declared**: macOS logs each connection the sandbox denies, so the daemon could list a stage's denied hosts and propose a step for each that the stage's answer did not declare. Not cheap: the log's format is not public.
4. **A notification from the daemon while no window runs**, for a stopped chain and a ready batch: `chainNotifications` runs in the window today. Outside the scope: a notifier of the daemon's own.
5. **A request's progress on the question screen**: each work item's frame time and cost so far, from the ledger. Outside the scope: the question screen is #53's.
6. **The run of the files a phase left to the broad gate, before round 1**, which #54's *What the daemon could do beyond the issue* item 3 names; a hand-over is where a person is least there to run them. Outside the scope: its issue is #54's to file.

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
- change
  file: docs/iadd.md
  section: The record blocks
  from: The orchestrator's judgment of direct on a built branch writes one, whose `how:` says what the person looks at, and the person's "Mark taken" in the work item's view writes `taken`.
  to: The orchestrator's judgment of direct on a built branch writes one, whose `how:` says what the person looks at, and so does a stage's answer for each action that leaves the machine, given as a block opened by `leaves:` with `how:` and `grounds:`, and the orchestrator's ruling `step`. The person's "Mark taken" in the work item's view writes `taken`.
- change
  file: docs/iadd.ko.md
  section: 기록의 블록
  from: 만든 브랜치에서 orchestrator가 직접으로 판단하면 하나를 쓰고, 그 `how:`는 사람이 무엇을 볼지 말합니다. 작업 화면에서 사람이 "Mark taken"을 누르면 `taken`이 됩니다.
  to: 만든 브랜치에서 orchestrator가 직접으로 판단하면 하나를 쓰고, 그 `how:`는 사람이 무엇을 볼지 말합니다. 단계의 답이 컴퓨터 밖으로 나가는 행동마다 `leaves:`로 열고 `how:`와 `grounds:`를 담은 블록을 주면 하나씩 쓰고, orchestrator의 `step` 판단도 하나를 씁니다. 작업 화면에서 사람이 "Mark taken"을 누르면 `taken`이 됩니다.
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
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: Nothing in the window starts its rounds: handing over an issue does, from milestone 3 (issue #55), a creation from an issue whose route is left to the orchestrator runs only the judgment of the route, and a branch a person drives takes its inspection from its pane's chain.
  to: Nothing in the window starts its rounds: handing over an issue does, a creation from an issue with a pane whose route is left to the orchestrator runs only the judgment of the route, and a branch a person drives takes its inspection from its pane's chain.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 창에는 이 체인의 회차를 시작하는 것이 없습니다. 마일스톤 3부터 이슈를 맡기면 시작되고(이슈 #55), 경로를 orchestrator에게 맡긴 채 이슈에서 만든 작업은 경로 판단만 돌리며, 사람이 직접 모는 브랜치는 그 칸의 체인에서 검수를 받습니다.
  to: 창에는 이 체인의 회차를 시작하는 것이 없습니다. 이슈를 맡기면 시작되고, 칸을 열고 경로를 orchestrator에게 맡긴 채 이슈에서 만든 작업은 경로 판단만 돌리며, 사람이 직접 모는 브랜치는 그 칸의 체인에서 검수를 받습니다.
- add
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  to: **A hand-over runs its whole route in the daemon, from the creation's commit to where the route ends.** A creation from issues that opens no pane hands the work over: its `routing.md` names the framer and the crafter, and the daemon starts the chain once the creation's records are committed. The chain runs the route's judgment where the route is left to the orchestrator, then the frame, and holds every work item of the hand-over until each is framed and the batch is answered, which starts them; then the build, the stages the route's rows name, and the pull request stage. Before a fix pass on a framed work item, the orchestrator judges whether the round's open findings change the design; where they do, a framer reframes it under a `Reframed` line before the fix pass, and the judgment is a decision of the kind `fold`. A stage waits while a pane of its work item works.
    check: apps/desktop/test/chain-handover.test.ts apps/desktop/test/chain-judgments.test.ts
- add
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  to: **맡긴 일은 작업을 만든 커밋부터 경로가 끝나는 곳까지 데몬이 경로 전체를 돌립니다.** 칸을 열지 않고 이슈에서 만든 작업은 일을 맡긴 것입니다. 그 `routing.md`는 framer와 crafter를 밝히고, 데몬은 작업을 만든 기록이 커밋되면 체인을 시작합니다. 체인은 경로를 orchestrator에게 맡긴 곳에서는 경로의 판단을 먼저 돌리고, 그다음 설계를 돌립니다. 맡긴 일의 작업이 모두 설계되고 묶음에 답이 올 때까지 작업들을 붙잡아 두고, 답이 오면 시작합니다. 그다음 만들기, 경로의 행이 밝힌 단계들, PR 단계를 돌립니다. 설계가 있는 작업에서는 고침 단계 전에 orchestrator가 회차의 열린 지적이 설계를 바꾸는지 판단합니다. 바꾸면 고침 단계 전에 framer가 `Reframed` 줄을 달아 설계를 다시 쓰고, 그 판단은 `fold` 종류의 결정입니다. 작업의 칸이 일하는 동안 단계는 기다립니다.
    check: apps/desktop/test/chain-handover.test.ts apps/desktop/test/chain-judgments.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: The daemon asks the orchestrator agent for three judgments: the route of a work item the person left to it, whether the review rounds are converging, and what a stage's question is decided as. The agent starts, orders and skips no stage. A pane's session judges the convergence and the questions itself,
  to: The daemon asks the orchestrator agent for four judgments: the route of a work item the person left to it, whether the review rounds are converging, whether a round's open findings on a framed work item change its design, and what a stage's question is decided as. The agent starts, orders and skips no stage. A pane's session judges the convergence, the fold and the questions itself,
    check: apps/desktop/test/chain-handover.test.ts apps/desktop/test/chain.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 데몬이 orchestrator 에이전트에게 묻는 판단은 세 가지입니다. 사람이 맡긴 작업의 경로, 리뷰 회차가 수렴하는지, 그리고 단계가 낸 질문을 무엇으로 정할지입니다. 이 에이전트는 어떤 단계도 시작하거나 순서를 바꾸거나 건너뛰지 않습니다. 칸의 세션은 수렴과 질문은 스스로 판단하고,
  to: 데몬이 orchestrator 에이전트에게 묻는 판단은 네 가지입니다. 사람이 맡긴 작업의 경로, 리뷰 회차가 수렴하는지, 설계가 있는 작업에서 회차의 열린 지적이 설계를 바꾸는지, 그리고 단계가 낸 질문을 무엇으로 정할지입니다. 이 에이전트는 어떤 단계도 시작하거나 순서를 바꾸거나 건너뛰지 않습니다. 칸의 세션은 수렴, 설계를 바꾸는지, 질문은 스스로 판단하고,
    check: apps/desktop/test/chain-handover.test.ts apps/desktop/test/chain.test.ts
- change
  file: docs/architecture.md
  section: What a session survives
  from: Issue #61 builds the panes' part in milestone 4, and issue #55 the run's part in milestone 3.
  to: Issue #61 builds the panes' part in milestone 4. For a run, each stage stores its process's id, and a daemon that starts after another ended ends a cut stage's process that still runs, read as the stage's where `ps` names a start no earlier than the stage's, records the stage in the ledger as stopped with the daemon where the daemon before it wrote nothing, and starts the chain again from the records.
    check: apps/desktop/test/chain-handover.test.ts apps/desktop/test/repositories.test.ts
- change
  file: docs/architecture.ko.md
  section: 세션이 견디는 것
  from: 칸 쪽은 이슈 #61이 마일스톤 4에서, 실행 쪽은 이슈 #55가 마일스톤 3에서 만듭니다.
  to: 칸 쪽은 이슈 #61이 마일스톤 4에서 만듭니다. 실행에서는 단계마다 자기 프로세스의 id를 두고, 다른 데몬이 끝난 뒤 시작한 데몬은 `ps`가 그 단계보다 이르지 않은 시작을 밝히는 프로세스를 그 단계의 것으로 읽어 아직 돌면 끝내고, 앞의 데몬이 아무것도 적지 않았으면 그 단계를 데몬과 함께 멈춘 것으로 원장에 적고, 기록에서 체인을 다시 시작합니다.
    check: apps/desktop/test/chain-handover.test.ts apps/desktop/test/repositories.test.ts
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
| The ruling `park`, its type's arm, its block's option and its grounds | `apps/desktop/src/daemon/chain.ts:1788#Ruling`, `:1845#rulingsOf`, `:1993#parkedGrounds`, `record-blocks.ts:602#RULING_BLOCK` | `chosen` and `step` (*Scope* items 9 and 11); `rulingsOf` refuses `park` with its sentence |
| The park arm of the ruling's handler | `apps/desktop/src/daemon/daemon.ts:5481` to `:5484` | the handler commits each ruling as a decision or a step |
| The park of an `undecided` verdict past the ceiling, and the option's docstring that names it | `apps/desktop/src/daemon/daemon.ts:5546` to `:5548`, `:556`, `apps/desktop/src/daemon/chain.ts:1783#undecidedParked` | the stop with `undecidedCeilingSays` (*Scope* item 9) |
| `Daemon#park`, whose callers in the code are the two arms above | `apps/desktop/src/daemon/daemon.ts:971#park` | nothing in the code writes a park after this work. The cases in `test/daemon-inbox.test.ts`, `test/daemon-word.test.ts`, `test/chain.test.ts` and `test/daemon-work-items.test.ts` that build a parked record write it with `decision-record.ts#withQuestion` |
| The rule that a person alone parks a work item, the example `rules: 2 park`, and `park` among the rulings | `apps/desktop/role-bundle/agents/orchestrator.md:117` to `:131`, `:285` to `:296` | the ruling forms of *Data & interfaces*, and the rules of *Scope* items 9 and 11 |
| "one that only the person can answer goes to the person" | `apps/desktop/role-bundle/agents/crafter.md:108` to `:110` | each question is decided, and an action that leaves the machine is a `leaves:` block |
| The rest after a judgment made with nothing built, for a routing that names a framer | `apps/desktop/src/daemon/daemon.ts:5123` | the chain goes on to the frame (*Scope* item 3) |
| `judgeRoute`'s call in a hand-over | `apps/desktop/src/daemon/daemon.ts:2875` | the start of the chain, whose first step is the judgment (*Scope* item 3) |
| The reading of a chain stored `running` as stopped for good | the store's load through `apps/desktop/src/daemon/chain.ts:2341#chainRead` | `Daemon#resumeCut` starts it again after `chainRead` (*Scope* item 8); `chainRead` stays as the read before it |
| The statements that a question parks its one work item, and that a hand-over and the run's part of a restart are #55's to build | `docs/iadd.md`, `docs/architecture.md`, `docs/product.md` and their Korean editions, in the sections `## Rule changes` names | `## Rule changes`, which the settle writes |

**Kept lines.** Phase 5's search (`frame/plan.md`) keeps, in `frame/keep-5.txt`, each line of one kind: the reader of a question with no `asked:` line, which an earlier build wrote as a park, and the person's answer to it (`apps/desktop/src/daemon/decision-record.ts`'s `asked: "batch" | "park"` and its read, `shared/protocol.ts`'s `asked?:`, and `daemon.ts`'s filter of open parked questions at the answer). They stay because a record an earlier build wrote can hold an open parked question, which the person still answers in the view and the settle keeps. A second kind may join them in phase 5: a line of `rulingsOf` or `RULING_BLOCK` that reads the word `park` only to refuse it with the sentence of *The words*. The builder writes such a line into `frame/keep-5.txt` in the commit that writes it, and the phase record names it.

**What this work adds as a mechanism, and what goes for it.** It adds a decision's `heavy:` line, three decision kinds, the `leaves:` answer form and the ruling `step` that write #453's step, the fold's two gates, `fold` and `reframe`, and its block, a stored process id, a chain's `waits`, the store's `cutAtLoad`, the hand-over's option of one issue and its routing's two rows, and the refusal of a committed ignored path. What goes in return is the park: its ruling, its two writers in the chain and `Daemon#park`, which the owner's rule leaves with nothing to catch, and the rest after a judgment made with nothing built for a routing that names a framer. The heavy line and the step say what a park said, without the stop. The fold's gates replace nothing, since no code asked a fold before, and the issue asks for it. The stored process id replaces the sentence that the check was not built, and the cut stage's entry takes the ledger's existing form, so no ledger field and no sheet line is added. The first frame's stored `handedOver` and ledger `cut` are not built: the routing says who builds, and `stopped: "daemon"` says what cut a stage. No mark records a blocked step: a stage that cannot go on stops with its reason, as before.

Framed 2026-11-29 by framer, before the build.
