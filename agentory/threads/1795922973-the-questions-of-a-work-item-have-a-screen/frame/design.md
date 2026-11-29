# Design: the questions of a work item have a screen (#53)

## Grounding

The tree as read at `e09974ab` (`release/v0.3.0`), with this work item's routing commit `308accaa` on it. #372 was read at `71d01681` of `origin/feat/372-the-window-offers-a-route-for-each-work-item`, and #50 at `52414156` of `origin/feat/50-a-work-item-starts-from-a-github-issue`, both with `git show` and neither checked out. The frames of #51, #52 and #129 were read in their worktrees at 2026-11-29T03:42Z, where each `frame/design.md` stood as the template with its title and mark and no scope, and #51's frame held a `frame/keep-4.txt` beside it (executed: `ls`, `wc -l`, `cat`, `grep -A6 '^## Scope'`).

| Policy clause | What it fixes for this work |
|---|---|
| `gh issue view 53 --json body,comments` (executed) | *Re-triaged on 2026-11-28* holds over the text above it. The screen holds the batch: the one moment the person answers, while handing the work over. A question decided without asking after the batch does not come to it. The batch is ready at the end of the design stage on a route that runs one, and at routing on a route that does not. The batch holds the framer's questions (#52), the judged path and its reason where the route was left to the orchestrator (#51), and the models #129 recommends once #129 lands. What the batch changes is the stages that have not run. A request that hands over several work items asks all of them on one screen before the first work item's first edit. A step after the submission goes through the view's reversal #119 built. The frame states where a park is answered. The one comment, carried from #119 on 2026-11-22, adds that a line of an issue that leaves a decision to a person is checked against the tree before it enters the batch, which is the framer's and the orchestrator's judgment and not this screen's. |
| `routing.md` *Why this way* (read) | The pull request goes into `release/v0.3.0`, and the owner's words that delegate its merge are quoted there. The build waits for the work it stands on to merge. |
| `docs/product.md` *What we promise* (read) | "A person answers the questions about one issue once and walks away." Under `agentic`, what needs the person is asked once, in one batch, before the first edit of the request, for every work item the request hands over. A later question is decided from the code and the policy and recorded, and only what they cannot answer and the session cannot give itself parks its one work item. |
| `docs/architecture.md` *What changes because Owlery is not a plugin*, row *Asking the person* (read) | The question screen is an input form with choices and defaults, so a phone can show it later. A decision made in place of asking is counted on the line and listed in the preview and the view. |
| `docs/architecture.md` *Where Owlery started*, the table's last row (read) | "The question batch (`frame/questions.md`) Becomes the app's question screen". This work names the record the screen reads (*Rule changes*). |
| `docs/architecture.md` *Records are committed to the repository*, the paragraphs opening **A work item's records are the one source** and **A decision is** (read) | `decisions.md` holds each decision and each question as an `iadd` block, the daemon reads it in the worktree whether or not it is committed, and an `open` question is an open row of the record, which the settle keeps. |
| `docs/architecture.md` *Records are committed to the repository*, the paragraph opening **The daemon commits a person's word** (read) | An answer is a person's word: the daemon commits the record alone where no session of the work item works, and tries again after a failure. The batch's answers take that path, and its commit also carries the directory's `routing.md` where HEAD holds one and the worktree's differs from it, as after a route answer rewrote it, which *Rule changes* writes into the paragraph (`frame/plan.md` *Alternatives considered* row 17a). |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the table and the paragraph opening **Under the routing answer `agentic`** (read) | Batching what to ask into one set for every work item a request hands over is the orchestrator's judgment, and so is whether the tree already answers a line of an issue. A park starts nothing, stops nothing and refuses nothing in another work item, and "the person's answer in the app ends it". |
| `docs/architecture.md` *Creating a work item warns where the disk would not hold its worktree or the worktrees are at their cap, and creates it on the person's word* (read; executed for the fold after phases 3 and 4: `git show e09974ab:docs/architecture.md`, `grep -c "It refuses nothing"`, which printed 1) | A creation warns where the worktrees would pass their cap, and "It refuses nothing, since the person may know what they are about to remove". A creation of several issues takes that warning for every worktree it makes, and no refusal at the cap (*Scope* item 8). |
| `docs/iadd.md` *How Owlery runs IADD*, row *A question after the outset*, and *The record blocks*, the bullet on `decisions.md` (read) | "The batch at the outset is milestone 3's." The question block holds `asks:`, `grounds:`, `by:`, `option:` lines, `default:`, `state:` and `answer:`, and the daemon alone reads it. |
| `docs/iadd.md` *A workflow as data*, the paragraph opening **A stage runs on the first of these that names a model** (read) | A work item's own choice of a model is a row of its `routing.md`, which #129 builds. |
| `docs/design.md` *Principles* 2, 3, 4 and 8, *Components and their states*, *The voice of the window's words* and *A pull request that changes the window carries its screenshots* (read) | The window reports and does not converse, so the screen is a form and draws no chat. One signal is spent on what needs the person. A state is said by a shape, a colour and words. A form this document does not state is written into both editions in the pull request that draws it, and none is left to the settle. A screenshot is taken of each view the work changes, in Night watch's two appearances and in each theme that draws the part otherwise. |
| `docs/testing.md` *The layers*, *A case that only reads an input is a call* and *The runs of a work item* (read) | A case names its layer. A case whose fact is how the daemon reads an input is a call, with one case end to end for each arm. A phase runs the files it changed under the command of the suite that owns them, and the broad gate runs once. |
| `CLAUDE.md` *Framing and research* (read) | The frame holds *What the daemon could do beyond the issue*, and the flow is thought through against the tools a developer uses every day. |
| `agentory/follow-up.md` (executed: `ls agentory`) | The file does not stand, so no follow-up row waits on this work. |

### What the tree already holds, read before anything is added

- **#119 built the answer form, the record, the commit and the notification for a park** (read). `record-blocks.ts:483#QUESTION_BLOCK` reads a question with its options and its default. `decision-record.ts:406#withQuestion` and `:446#withAnswer` write it. The client's `answerQuestions` (`protocol.ts:942`, handled at `daemon.ts:1439`) answers every open question of one work item at once, and `Daemon#personWrote` (`daemon.ts:3281`) commits the record. `view.ts:818#askedSection` and `work-item-view.ts:1078#showQuestions` draw every question at once with its options as radio buttons, its default chosen, and a field for another answer. `view.ts:874#parkNotifications` raises "Waiting for your answer". `chain.ts:412#stepOwed` owes `parked` while any question of the record is open, so no stage runs past an open question.
- **Every prompt the daemon writes for a stage already names `decisions.md`** as "The decisions and the answers to hold to" (`chain.ts:660`, `:687`, `:730`, `:762`, `:791`, read). An answer written into the record reaches the next stage with no new reader.
- **The block reader refuses a line its kind does not name** (`record-blocks.ts:581`, read). A daemon of an earlier build therefore names a question block that holds this work's new lines as one it did not read, and decides nothing on it.
- **The store keeps fields it does not check** (`repositories.ts:92#isStoredWorkItem`, read), so a daemon of an earlier build reads a file that holds `request`, and drops it at its next write.
- **#372 offers a route in the "New work item" form**, among them "Leave it to the orchestrator" (`RouteName` `left`), and writes the whole Owl Chain's rows for it, since Owlery's code holds no judgment of the route yet (#372's `chain.ts:681`, `:713#routingText`, read at `71d01681`).
- **#50 writes a work item's directory at its creation from an issue**, in one commit with its `routing.md` and its `issue.md` (#50's `stage-records.ts:186#recordIssue`, read at `52414156`), and its form picks one issue (#50's `frame/design.md` *Scope* item 6).

So this work does not build a second answer form, reader, writer or commit. It marks which questions are the batch's, gathers a request's batch onto one screen, and adds the hand-over of several issues that makes a request of more than one work item.

### The merged tree, read for the fold after phase 1

Phase 1 took `origin/release/v0.3.0` at `d8964bee` by the merge `9d83af3f`, which brought #372, #50, #222, #51, #220 and #52 (`trail/phases/phase-1.md` *The merge of the release*). The frame was read again at `81b831eb`, the branch's head after phase 1, with `git grep` and `git show` (executed):

- **#51 judges the route in `routing.md`, not in the batch.** `decision-record.ts#withRouteJudgment` rewrites the `Review` row and fills the routing's `route` block (`record-blocks.ts#ROUTE_BLOCK`) with `judged:`, `read:`, `by:` and `grounds:`. `stage-records.ts#recordRouteJudgment` commits it, for the daemon's chain (`Daemon#runRoute`) and the chain command alike (`chain-command.ts#route`). The creation from an issue calls `Daemon#judgeRoute` right after its commit where the person left the route (`daemon.ts`, the `createWorkItem` handler), and `judgeRoute` runs the chain for the step `route` alone through `beginChain`, so `whyNoChain` reads it as a start. `chain.ts#stepOwed` owes `parked` for any open question before it owes `route`, and `route` before `frame`.
- **#52's frame stage reads no batch.** `chain.ts#stepOwed` owes `frame` where the routing's `Planning` row reads `framer`, the head holds no round record and the branch no build, and `framed`, a rest, once `frame/design.md` stands. `Daemon#runFrame` runs `stage-records.ts#frameStage` and `#recordFrame`, which commits the files of `frame/` and the record of decisions where the worktree holds them uncommitted. Nothing in `apps/desktop/src` reads the table of `frame/questions.md` (`git grep -n "questions.md" -- apps/desktop/src`), and the framer of the role bundle writes what only a person can answer as its rows (`apps/desktop/role-bundle/agents/framer.md`).
- **No creation writes `Planning` `framer`.** `chain.ts#routingText` writes `| Planning | the session |` in every routing it makes, so a work item reaches the frame stage where its routing was edited, or where a branch the person picked holds a routing of its own (`stage-records.ts#recordIssue`).
- **Phase 1 built *Scope* items 1, 2, 4 and 5 on that tree**, with the decisions `trail/phases/phase-1.md` *Decisions made while building* records, folded into the items below. It set no request at a creation: `RepositoryStore#newRequest` stands and no creation calls it.
- **#222's approval line reads the open questions through `renderer/view.ts#parkedWith`** (`view.ts#approvalPlaces`), so the line draws a question of the batch as a role's "Needs you" until phase 3 narrows `parkedWith`.

### The branch, read for the fold after phase 2

The frame was read again at `d8ecc496`, the branch's head after phase 2, against `trail/phases/phase-2.md`, `gaps.md` and the hunks of `d2701224`, `e443bc37` and `661c513a` (executed: `git show`, `git grep`):

- **Every creation from one issue gives its work item a request of its own** (`daemon.ts`, the `createWorkItem` handler, `this.store.newRequest()` where `picked` stands). So `Daemon#runChain` stops a work item that holds no batch and owes a round, a fix pass, the gate, the inspection or the pull request stage with `NO_BATCH_STOPS` only where `Daemon#othersOfRequest` gives another work item that has not left the request (`#batchUnwritten`). A start of the stopped work item puts it back in its request while it runs, its records still owe no step that writes a batch, and it stops again for as long as another work item of its request stands (`gaps.md` *Not done*, the first bullet). *Scope* item 4 replaces the stop (`frame/plan.md` *Alternatives considered* row 14a).
- **`recordFrame` writes the batch only where the head holds the directory's `issue.md`**, the condition `recordRouteJudgment` reads, and a frame with no issue commits the record as it stands (`test/chain.test.ts`, the line under *refuses, with nothing committed, a frame whose mark names another party*).
- **`batchAtFrame` throws naming the 1-based line of `frame/questions.md`**, where a table's head that holds `Who can answer` lacks another column of `stage-records.ts#QUESTION_COLUMNS`, where a row holds another count of cells than its head, and where a `Who can answer` cell holds none of the form's three values (`#personRows`). `recordFrame` gives it the record as `decision-record.ts#writeRecord` hands a change, the head of a new record where none stands, and prefixes its refusal with `<directory>/frame/questions.md does not give the batch its questions: `.
- **`chain.ts#routeQuestion` takes its default from `routeChoiceOf`, and from the `Review` row where that route is not offered**, since the reader refuses a `default:` that names no option.
- **The grounds of the two `batch: none` blocks say that the person chose the route** (`stage-records.ts#CHOSEN_NO_BATCH`, `#FRAMED_NO_BATCH`). `recordIssue` writes the first wherever the routing declares its rows with no `route` block and names no framer, which holds for a creation whose client sent no route (`renderer/view.ts#routeOf`) and for a branch the person picked whose own routing declares the route. `batchAtFrame` writes the second wherever `routeQuestion` gives none.
- **After the judgment's commit wrote the route question, the chain rests with "The chain goes on once the work is built."** `Daemon#runChain`'s arm of the step `route` rests `rested` with `chain.ts#routeJudgedSays` where nothing is built or the run is the judgment's alone, and `chain-command.ts#route` prints the same sentence, while the record holds an open question of the batch and `Daemon#whyNoChain` refuses the next start with `BATCH_WAITS`. `git grep -n "goes on once the work is built" -- apps/desktop/test` lists the cases that pin the sentence. *Scope* item 3 changes it (`frame/plan.md` *Alternatives considered* row 15a).
- **The chain command's judgment has its case in `test/chain-command.test.ts`**, *writes, with the judgment `route` commits for a work item made from an issue, the route question of its batch*.

### The flow, against the tools of every day

A developer triages in GitHub's issue list in the browser, where several issues are picked at once with their boxes and acted on together. In Owlery the same person presses ⌘N, types in "Issue", picks one issue with Return and adds two more with ⌘Return, as ⌘ adds to a selection in Finder and in Mail. They leave the route to the orchestrator and press "Create 3 work items", and go back to their editor and terminal. The framers run. When the last of the three has framed, one notification of macOS says the hand-over waits for answers, as a review request arrives once and not once for each comment. The press opens the question screen. Every question stands on its default, so a person who agrees with every default presses ⌘Return once, as GitHub's "Submit review" sends every pending comment of a review at once. A person who disagrees moves with Tab and the arrow keys, types a reason in Korean through the macOS input source, and sends. They leave. A later question never brings them back: it is decided and listed in the view, or it parks one work item, whose line says so. A person who changes their mind after sending writes a reversal in the view, as #119 built.

### What the daemon could do beyond the issue

The daemon outlives the window and sees every work item, record, cost and check result on the machine. Taken into this work, being cheap and inside the batch:

- **One notification for a request, raised when its last work item's batch is ready**, and not one for each work item as it frames (*Scope* item 6).

Left for issues the orchestrator files:

- The screen names what each work item's framing cost so far, from the ledger the daemon keeps per work item, so the person sees the price of the questions before answering. The ledger is composed on demand for the inspection sheet alone (`docs/architecture.md` *State lives in three places*), so this is a new read path.
- A batch the person leaves unanswered goes on with its defaults after a time the person sets in the settings (`frame/questions.md` Q1).
- The screen marks a question of a kind the person answered with its default on their last few work items, read from the committed records the daemon already reads.
- The view takes a reversal of an answer given in the batch, as #119's reversal takes one of a decision.
- The phone's question screen, which reads the same protocol.
- The batch shows what the framer answered from the tree in place of asking, so the person sees what was not asked.

## Scope

### In

1. **A question of the batch says so in its block, and a batch that held no question says so in a block of its own.** `QUESTION_BLOCK` takes two optional lines: `asked: batch`, for a question asked in the batch at the outset, and `sets: route`, for a question whose answer rewrites the work item's route. A question without `asked:` is one that parks, as every question written before this work is. A block holding `sets:` without `asked: batch`, or `sets:` with no `option:` line, is refused with its sentence. A new kind, `BATCH_BLOCK`, opens with `batch: none` and holds one `grounds:`: the batch held no question for the person, and why. `readDecisionRecord` gives each question its `asked` and `sets`, and the record its `noBatch`, the grounds of that block or null. It names as refused a second `batch: none` block, and a `batch: none` block in a record that holds a question asked in the batch. `settle.ts` reads through the same reader, so an open question of the batch is an open row of the record, and a `batch: none` block is none.
2. **The daemon writes the batch, and a route the person chooses there rewrites `routing.md`.** `decision-record.ts` gains `withBatchQuestion(text, question)`, which appends a question block with `asked: batch` and the `sets:` its question names; `withNoBatch(text, grounds)`, which appends the `batch: none` block; and `withRoute(text, change, day)`, and `chain.ts` gains `rerouted(text, route, day)`, as *Data & interfaces*, *The route's writers*, gives them. The two rewrite the `Review` and `Inspection` rows of a `routing.md` to the rows of #372's table for `whole`, `inspection` or `review`, writing an `Inspection` row after the `Destination` row where none stands, take out each `route` block that reads, and add under *Why this way* the line `Changed <day> by the person, in the batch: <the route's words>.`. Every other line stays as it is. The block goes because the person's answer is the person stepping in, as `docs/iadd.md` *A work item's route* has a person's edit that removes the block step in, and a block left in place would let `stepOwed` judge the route again on the built diff over the person's answer. `rerouted` refuses `left` and `direct`, and `withRoute` refuses `review` under a `Destination` other than `stop before the pull request` and a `routing.md` that declares no route (`decision-record.ts#routeRows`).
3. **A work item made from an issue holds its batch once the step before its build has run, and the step that runs it writes the batch in its own commit.** Which step that is follows the order `chain.ts#stepOwed` owes, in which an open question parks the judgment of the route and the frame alike:
   - **The routing declares the route, and names no framer:** `stage-records.ts#recordIssue` writes `decisions.md` with `batch: none` into the creation's one commit beside `routing.md` and `issue.md`, with the grounds "The routing declares the work item's route, and the route runs no design stage.". It writes it where the routing it commits, or the one that stands for a branch the person picked, declares the route's rows and holds no `route` block that leaves the route to the orchestrator and no `Planning` row that reads `framer`, and where the record holds no batch. The routing's rows may hold the person's answer in the form, the rows a creation writes where its client sent no route, or a picked branch's own, so the grounds name the routing and no one who chose it.
   - **The routing leaves the route to the orchestrator, and names no framer:** `stage-records.ts#recordRouteJudgment` writes the route question (*Data & interfaces*, *The route question*) into `decisions.md` and commits it in the judgment's one commit, with the judged route as its default and the judgment's grounds as its grounds. It writes it where the block held no judgment before this one, where the head holds the directory's `issue.md`, and where the record holds no batch, so the judgment made again on a built diff writes none. The question is written after the judgment and not at the creation: a question in the creation's commit would park the judgment (`stepOwed` owes `parked` before `route`), and the question's default would be the whole Owl Chain's rows that stand before any judgment (`frame/plan.md` *Alternatives considered* row 11a). The chain command's `route` writes it through the same function, so a judgment made from a pane writes the same batch. Where the judgment's commit wrote the route question, `Daemon#runChain` rests the chain `parked`, whether or not the branch holds a build, as it rests after a frame that wrote a question, and `chain.ts#routeJudgedSays` says "The orchestrator judged the route: <the route>. The route is asked in the work item's batch, on the question screen." in place of "The chain goes on once the work is built.", which it keeps for a judgment that wrote no question. The chain command's `route` prints the same sentence (`frame/plan.md` *Alternatives considered* row 15a).
   - **The routing names a framer:** where the head holds the directory's `issue.md`, `stage-records.ts#recordFrame` writes the batch into the frame's one commit through `stage-records.ts#batchAtFrame` (*Data & interfaces*), after it has read the three files of `frame/` and the design's mark, and before its commit. The judgment of a route left to the orchestrator then stands in the routing already, since `stepOwed` owes `route` before `frame`, so `recordRouteJudgment` writes no batch where `Planning` reads `framer`. The frame of a work item made without an issue writes no batch.
   - **The records owe none of these steps:** where a work item of a request (`StoredWorkItem.request`) holds no batch and its records owe a round, a fix pass, the gate, the inspection or the pull request stage, as after a person's edit took the routing's `route` block out before the judgment, or on a picked branch whose routing holds a `route` block judged before, `Daemon#runChain` writes `batch: none` into `decisions.md` before that stage, with the grounds "No step before the build asked the person: the records owed no judgment of the route and no frame.", and commits it alone (*Data & interfaces*, *The batch before the build*). Where the write or its commit fails, the chain stops with its sentence, and the work item has left its request as one stopped before its batch does.
   A work item made without an issue gets no batch: it is not handed over, and its pane's session asks the person in the pane (`docs/architecture.md`, row *Asking the person*).
4. **A request is the work items one creation hands over, and the daemon holds them together until their batch is answered.** `StoredWorkItem.request` holds the request's id, given by `RepositoryStore#newRequest` from the store's `nextRequestId`, for every work item made from an issue: the creation from one issue gives it from phase 2 on, and the creation of several from phase 4 (*Scope* item 8). A work item that leaves its request takes another id from the same function, as the end of this paragraph states. `shared/batch.ts#requestBatch` reads a request's batch from the work items the daemon sends (*Data & interfaces*), and both the daemon and the window call it, so the two read one rule. A request is **ready** once each of its work items that is not archived holds its batch: a question asked in the batch, or `batch: none`. A work item whose chain stops before its batch leaves its request for good, so one stopped stage holds no other work item, and its own batch, once its chain runs again and writes one, is asked on its own. The leave is stored, and is not read from the chain's state, which the next start sets to `running` (`trail/rounds/round-1.md` finding 1). The write of the stopped chain gives the work item a request of its own from `RepositoryStore#newRequest`, in the same write of the store (*Data & interfaces*, *The store*). Its batch is then the one work item of that request, and the request it left reads it no more (`frame/plan.md` *Alternatives considered* row 16a).
   The hold reads whether the work item started holds its batch, so the step that writes a batch runs while the request waits. `Daemon#whyNoChain` refuses the start of a work item that holds its batch while one of these holds, each with its sentence:
   - its own batch holds an open question: "The work item waits for the answers of its batch, on the question screen." (`daemon.ts#BATCH_WAITS`);
   - another work item of its request holds an open question of the batch: "The work item waits for its request's answers: <the other work items' titles, joined by commas and "and">." (`Daemon#batchHeld`);
   - another work item of its request holds no batch yet: "The work item waits for its request's other work items to be framed: <their titles, joined the same way>.".
   A work item that holds no batch yet is refused by none of the three, so the judgment of its route and its frame run whatever the rest of its request holds. Its records then owe `route` or `frame`, and the commit of either writes its batch (*Scope* item 3), after which `stepOwed` owes `parked` or the rest `framed` and nothing is built. Where its records owe neither, `Daemon#runChain` writes its `batch: none` before its first stage that builds (*Scope* item 3, the fourth bullet), and reads the hold again: where `Daemon#batchHeld` gives a sentence, the chain rests `rested` with it and runs no stage, and each later start is refused with it by `whyNoChain`, as for any work item that holds its batch; where it gives none, the chain goes on to the stage. So a work item whose records owe no step that writes a batch holds no other work item of its request, since it holds its batch, and waits only for answers the person gives, so its request never holds it for ever. Its build still follows its request's answers, which the hold exists for, and whether a person's start of it may mean "go on without the request" is `frame/questions.md` Q4, whose default (a) this item builds. The existing sentence for an open question stays for a park. Phase 1 built the first two refusals for every start of a request's work item. Phase 2, the first phase whose creation gives a request, narrows them to a work item that holds its batch and adds the third refusal, so no request is made before its hold lets the frame and the judgment run (`frame/plan.md` *Alternatives considered* row 12a). Phase 3 writes the batch before the build in place of the stop phase 2 built there (`frame/plan.md` *Alternatives considered* row 14a).
5. **`answerBatch` answers a request at once.** The client sends one answer for each open question of the batch of every work item of a ready request (*Data & interfaces*). The daemon reads every work item's record and checks every answer, then asks each worktree that takes an answer whether it can take a commit (`worktrees.ts#whyNoCommit`) and rewrites each routing an answer changes once without writing it, and only then writes any. Before the first write it refuses, with no file changed: a request that is not ready, a question it does not hold as an open question of the batch, a question answered twice, a question left without an answer, an empty answer, an answer to a `sets: route` question that names none of its options, and every refusal `answerQuestions` makes for a work item's worktree. Each write checks its record again in the worktree's turn, as `answerQuestions` does, and the checks and the writes do not hold the worktrees between them, so a word another client writes in that time can refuse a later work item's write after an earlier one's was written (`gaps.md` *Not done*). It writes each work item's answers through `Daemon#personWrote`, and the routing through `chain.ts#rerouted` where a route question was answered with a route the routing does not hold, or with the one it holds while a `route` block still leaves the route to the orchestrator (`Daemon#reroutingOf`); it then answers `done` and sends the lists. The commit of a person's word carries the directory's `routing.md` beside the record where HEAD holds a routing and the worktree's differs from it (`Daemon#routingOwed`), as one commit of the two files with the subject "chore: record the person's answers and the work item's routing", and its tries after a failure cover both. A routing no commit holds is no word of the person's, and is left out.
6. **The window has one question screen, and a line, a notification and the view lead to it.** The sidebar holds "Questions" under "Inbox", with the count of the ready requests that hold an open question. The screen lists each such request, the first ready first, and under it each of its work items with each open question of its batch, in the form of *Data & interfaces*, *The screen*. "Send answers" sends `answerBatch` for the request. A line of a work item whose ready request holds an open question of its batch waits, and says "Waiting for answers (N questions)" in its second row, or "Waiting for its request's answers" where it holds none itself. A line whose request is not ready says "Its request is still being framed" where its chain is not stopped, not waiting for the machine and not at work in a stage, and takes its state from what else the line reads. One notification is raised when a request becomes ready with an open question, titled with its first work item's title and "and N more" where it holds more, saying "Waiting for answers", and its press opens the screen at that request. The work item's view, while its batch waits, lists the questions without fields, and while its request is ready holds "Answer the questions", which opens the screen at its request. After the answers it lists each question of the batch with its answer, under "Answered in the batch", until the look holds each as answered, as #119's section lists a park's. A record whose batch held no question shows in the view's facts as the row "Questions" with "None needed you." and the block's grounds.
7. **A park stays in the work item's view, and the screen holds the batch alone.** `answerQuestions` answers the questions that park, and refuses a question of the batch with "Question N is asked in the batch, and is answered with the rest of its request on the question screen.", so one work item's batch is never answered apart from its request, nor a route question with free words and no rewrite of the routing. `view.ts#parkedWith`, the park's notification, the view's answer form and #222's approval line read the questions that park, those without `asked: batch`, and no question of the batch. A park arrives after the batch, for one work item, and its line and its view already carry it, so the screen is no place the person has to come back to for one work item's late question (`frame/plan.md` *Alternatives considered* row 4).
8. **The "New work item" form hands over several issues in one creation.** The field "Issue" (#50's) adds the highlighted issue to the pick at ⌘Return and at a ⌘ press where the pick does not hold it, and Return and a press still pick one in place of the pick. Each picked issue stands under the field as its number and title with a button that takes it out, and "Clear" takes them all. With two issues or more picked, "Name" and "Branch" are hidden, since each work item takes its issue's title as its name and a branch Owlery makes from it, as #50 makes one; "Open" is hidden, and the creation opens no pane; and the main button reads "Create N work items". The route and "When it is done" stand for each. `createWorkItem` carries `issues`, the numbers in the order picked, which replaces #50's `issue`. The daemon makes each work item as #50 makes one, every worktree and its records' commit before any setup, under one request. Where a step fails before the first setup, it removes every worktree and branch the creation made, keeps no work item, and answers with the sentence and the issue it failed at. Where the worktrees would pass their cap, the form's warning counts every worktree the creation makes, and the creation is refused nothing at the cap (*Grounding*, the row of `docs/architecture.md` *Creating a work item warns where the disk would not hold its worktree or the worktrees are at their cap, and creates it on the person's word*). Each work item's setup then runs as one creation's does.
9. **Korean typed into an answer arrives as typed.** The screen's fields take the person's input source. A Return or a ⌘Return pressed during a composition (`isComposing`, or the key code 229) does nothing, and the field keeps what was composed. The daemon writes the answer with the white space at its ends removed and no other change, as `answerQuestions` does.
10. **The documents.** `docs/design.md` and `docs/design.ko.md` are written in this pull request, as their principle 8 asks: the rows "The question screen", "The "Questions" item of the sidebar" and "The issues of the "New work item" form" of *Components and their states*, the row of the questions a work item is parked with narrowed to a park, and *A pull request that changes the window carries its screenshots* with the new views and the request of the scene. Every other rule this work adds or changes is an operation of *Rule changes*, since #51, #52 and #129 change the same sections beside it.
11. **Screenshots in every theme** (*User scenarios* row 12).

### Out, and why

- **The judgment of the route (#51), the framer's stage and how it writes its questions (#52), and the models (#129).** #51 and #52 stand in the tree since `9d83af3f`, and this work changes neither's own record: it reads #51's judgment from the routing's `route` block as the route question's default and grounds, and #52's questions for the person from the rows of `frame/questions.md` (*Scope* item 3). #129 adds `sets: model <stage>`, and writes its questions through `withBatchQuestion`.
- **The start of the chain after the batch (#55).** "Once the batch is answered, the daemon starts the chain itself" is #55's. This work refuses a start while the batch waits, and `answerQuestions`'s resumption of a parked chain stays for a park alone.
- **A batch that goes on with its defaults by itself.** `frame/questions.md` Q1 holds it, and the batch waits until then.
- **Changing an answer after the submission.** The issue sends that through the view's reversal #119 built, which reverses a decision. A reversal of an answer is filed (*What the daemon could do beyond the issue*).
- **The inbox's four states (#56) and the approval line (#222).** This work sends the questions with `asked`, which #56 can read, and draws the line's words for the batch. #222's approval line stands in the tree and reads the questions through `parkedWith`, which phase 3 narrows to a park (*Scope* item 7); the line draws no place for the batch.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| 1. The record holds the batch | Given a record with a question asked in the batch, a question with `sets: route`, a question that parks, and a `batch: none` block, when `readDecisionRecord` reads it, then each question carries its `asked` and `sets` and the record its `noBatch`. Given `sets:` without `asked: batch`, `sets:` with no option, two `batch: none` blocks, or `batch: none` beside a question of the batch, then the reader refuses at the line with its sentence. `withBatchQuestion`, `withNoBatch` and `withRoute` write blocks and rows the reader reads back, `withRoute` takes out the `route` block, `rerouted` refuses `direct` and `left`, and `withRoute` refuses `review` under `open the pull request` and a routing that declares no route. | `apps/desktop/test/decision-record.test.ts` and `apps/desktop/test/record-blocks.test.ts`, calls, each shown red with its arm removed |
| 2. The settle keeps a directory whose batch waits | Given a released work item whose record holds an open question of the batch, when the settle reads the release, then it keeps the directory. Given `batch: none` alone, it keeps none for it. | `apps/desktop/test/settle.test.ts` |
| 3. The step before the build writes the batch in its commit | Given a creation from an issue with the route chosen in the form, when the daemon makes it, then the creation's one commit holds `decisions.md` with `batch: none` and its grounds, and the work item holds a request of its own. Given the route left to the orchestrator, the creation's commit holds no `decisions.md`, and the judgment's one commit holds `routing.md` with the judgment and `decisions.md` with the route question, its default the judged route's option and its grounds the judgment's; the chain then rests `parked` with the sentence that the route is asked in the batch; the judgment made again on a built diff writes no second question, and a judgment through the chain command writes the same record and prints the same sentence. Given a routing whose `Planning` row reads `framer` and a head that holds the directory's `issue.md`, neither commit holds a batch, and the frame's commit holds `decisions.md` with a question for each open row of `frame/questions.md` that `a person` answers, the route question where the routing holds a judged `route` block, or `batch: none` where neither stands. Given a row of that table that does not read, the frame is not committed, and the sentence names the file and the line. Given a head with no `issue.md`, the frame's commit holds the record as it stood. | `apps/desktop/test/daemon-work-items.test.ts` for the creation and the judgment right after it; `apps/desktop/test/chain-judgments.test.ts` for the judgment's commit; `apps/desktop/test/chain-command.test.ts` for the chain command's judgment; `apps/desktop/test/chain.test.ts` for the frame's commit and for `routeJudgedSays`; `apps/desktop/test/decision-record.test.ts` for `routeQuestion` and `batchAtFrame`, calls |
| 4. The order and the chain hold the batch | Given a record with an open question of the batch, when `stepOwed` reads its standing, then it owes `parked`. Given two work items of one request, one with an open question of the batch and the other with `batch: none`, when the daemon is asked to start either chain, then each start is refused with its sentence, and once the batch is answered neither sentence stands. | `apps/desktop/test/decision-record.test.ts` for the question the reader gives open, which `stepOwed`'s existing call with an open question holds; `apps/desktop/test/chain.test.ts` for the two refusals, where `whyNoChain`'s other arms are built (`trail/phases/phase-1.md` *Departures in where the cases stand*) |
| 5. `requestBatch` reads one rule | Given the work items of a request in each case, all with their batch, one without, one archived, and every question answered, when `requestBatch` reads them, then it gives the request ready or not, the work items being framed and the open questions, as *Data & interfaces* states. | `apps/desktop/test/view.test.ts`, calls |
| 6. The answers of a request go at once | Given a ready request of two work items, one with a route question and a question of the framer's, the other with two questions, when the client sends `answerBatch` with an answer to each, then each record holds its answers, the first work item's `routing.md` holds `straight to the PR` with the line of the change where the person chose "Inspection only", each work item's commit holds the files its word changed, and the answer is `done` before the lists that carry it. Each refusal of *Scope* item 5 made before the first write changes no file of either worktree, and names its question. | `apps/desktop/test/daemon-inbox.test.ts`; `apps/desktop/test/daemon-word.test.ts` for the commit of the record with `routing.md`, and the try after a failed commit |
| 7. The line, the notification and the view lead to the screen | Given a ready request with open questions, when the inbox draws its lines, then each says "Waiting for answers (N questions)" or "Waiting for its request's answers" and waits; a line of a request not ready, whose chain is not stopped, not waiting for the machine and not at work in a stage, says "Its request is still being framed". Given the lists before and after the request became ready, `batchNotifications` gives one notification for the request, and none for a request every work item of which is muted or a request it already gave one for. A park's line, notification and form read no question of the batch. The view's section and its facts row say what *Scope* item 6 states. | `apps/desktop/test/view.test.ts`, calls |
| 8. The screen takes the answers by the keyboard | Given the built app with a ready request of two work items, when the screen opens, then the keyboard stands on the first question's chosen option, every question's default is chosen, ↑ and ↓ move a question's choice, Tab on an option moves to the next question, a word typed in "Another answer" chooses it, a `sets: route` question has no such field, Return in a field moves to the next question, and ⌘Return sends. The records then hold each answer, and the screen and the "Questions" count drop the request. | `apps/desktop/test/question-screen.test.ts`, a new built-app file |
| 9. Korean arrives as typed | Given the screen in the built app, when a composition of "날짜는 한국 시간으로" is replayed into "Another answer" through the debugging port, and Return and ⌘Return are pressed during the composition, then nothing is sent, the field holds what was composed, and once ⌘Return sends, the record's `answer:` line holds the words as composed. | `apps/desktop/test/question-screen.test.ts`, through `Input.imeSetComposition` and `Input.insertText` (`frame/questions.md` Q2) |
| 10. A notification opens the screen | Given a request's notification, when it is pressed, then the window opens the question screen at that request. | `apps/desktop/test/question-screen.test.ts`, built app |
| 11. Several issues make one request | Given the form with two issues picked, when the person creates, then the daemon makes two work items under one request, each named by its issue's title, with its own branch, directory, `routing.md`, `issue.md` and batch in one commit, and opens no pane. Given a failure at the second issue's records, it removes both worktrees and both branches and keeps no work item. Given a cap the two would pass, the form's warning counts both worktrees, and the creation is not refused. In the built app the field adds an issue at ⌘Return, takes one out at its button, hides "Name", "Branch" and "Open" with two picked, and the button reads "Create 2 work items". | `apps/desktop/test/daemon-work-items.test.ts`; `apps/desktop/test/repositories.test.ts` for `request` and `nextRequestId`; `apps/desktop/test/view.test.ts` for the field's calls; `apps/desktop/test/work-item-form.test.ts` (built app) |
| 12. Screenshots in every theme | Given the screenshot run's scene with a ready request of two work items handed over from two invented issues, when the run captures with `OWLERY_SCREENSHOT_THEMES=all`, then it writes the question screen, the inbox with the two lines and the "Questions" count, the view of a work item whose batch waits, and the "New work item" form with two issues picked, each in Night watch, Register and Desk, each dark and light. The review reads each against `docs/design.md`. | `OWLERY_SCREENSHOT_THEMES=all pnpm run screenshots` in `apps/desktop`; `apps/desktop/test/screenshots.test.ts` for the views' list; read at review |
| 13. The documents hold | Given the changed documents, when the documents' leg runs, then every twin holds as many `#` and `|` lines. | `node scripts/documents-check.mjs` from the repository's top |
| 14. A request holds its work items while one is framed | Given a request of two work items, one with `batch: none` and the other holding no batch with its records owing `route`, when the daemon is asked to start the first, then the start is refused with the third sentence of *Scope* item 4; the second starts, and its judgment writes its route question. Given the first with an open question of the batch and the second holding no batch, the second's judgment runs. Given a work item of a request that holds no batch and whose records owe a round, when its chain runs, then a commit of `decisions.md` alone holds `batch: none` with the grounds of *Scope* item 3's fourth bullet before any round, the chain rests with the hold's sentence while the other work item holds no batch or an open question of its batch, a start of it is then refused with that sentence, and the other work item's start is no longer refused for it; once the other holds its batch with no open question, its start runs round 1. Given it alone in its request, its chain commits the same block and runs round 1. Given a request of two work items, the first holding its batch and the second's chain stopped before its batch, then the store gives the second a request of its own at the stop; when the second is started again and its judgment or its frame writes its batch, the first's start is refused neither while the second is framing nor while the second's batch holds an open question, and the second's batch is ready in its own request. | `apps/desktop/test/chain.test.ts` |

## Data & interfaces

### The record

A question asked in the batch, as the daemon writes it into `decisions.md`, shown indented here so that no line of it reads as a block of this design:

        question: 4
        asks: Which route does this work item take?
        grounds: The issue changes one sentence of a document and no code, so the review rounds would read a diff the broad gate and the inspection already read.
        by: orchestrator
        asked: batch
        sets: route
        option: `Whole Owl Chain` Review rounds, the broad gate, and an inspection by an agent that built none of the work.
        option: `Inspection only` The broad gate and an inspection, with no review round.
        default: `Inspection only`
        state: open

A record whose batch held no question for the person:

        batch: none
        grounds: The routing declares the work item's route, and the route runs no design stage.

- `asked:` takes the one value `batch`, at most one line. `sets:` takes `route`, at most one line, and #129 adds `model <stage>`.
- A question's id is the record's next id, which decisions share (`decision-record.ts:344#nextId`), so the client names a question by its work item and its id.

### The route question

- **Asked where** the routing leaves the route to the orchestrator and the orchestrator has judged it: the routing holds a `route` block with its four lines of a judgment.
- **Options:** "Whole Owl Chain" and "Inspection only", the routes the orchestrator chooses among (#372's table), each with its hint of `shared/protocol.ts#ROUTE_OPTIONS` as what it implies. "Review only" is offered too where the routing's `Destination` reads `stop before the pull request`, since that route takes no other destination. The direct route is never offered: a work item that holds records cannot leave them.
- **Default:** the judged route's option, read from the routing's rows (`chain.ts#routeChoiceOf`). Where that route is not among the options offered, as the review alone under a destination that opens the pull request, the `Review` row decides it: "Inspection only" where it reads `straight to the PR`, and "Whole Owl Chain" otherwise, since the reader refuses a `default:` that names no option (`record-blocks.ts`, the check of `option:` and `default:`). **Grounds:** the `grounds:` line of the routing's `route` block. **By:** `orchestrator`.
- **Written by** `chain.ts#routeQuestion(routing): NewBatchQuestion | null`, beside `rerouted`, since it reads #372's route words, and null where the routing holds no judged `route` block. `recordRouteJudgment` calls it on the routing it is about to commit, and `batchAtFrame` on the routing the head holds.
- **Answer:** an option's label alone, since a route is a row and not words. The routing is rewritten where the answer names a route other than the one it holds, and also where it names that route while a `route` block stands, so that the block goes and the judgment is not made again over the person's answer (`Daemon#reroutingOf`).

### The route's writers

- `decision-record.ts#withRoute(text: string, route: RouteChange, day: string): string`, where `RouteChange` is `{ review: RouteRows["review"]; inspection: RouteRows["inspection"]; words: string }`: the rows and the words, given by its caller, with the refusals of *Scope* item 2.
- `chain.ts#rerouted(text: string, route: BatchRoute, day: string): string`, where `BatchRoute` is `RouteName` without `left` and `direct`: reads the route's rows and words from `chain.ts#ROUTES`, refuses `left` and `direct`, and calls `withRoute`. `chain.ts` imports `decision-record.ts`, so `withRoute` cannot read `ROUTES` without an import cycle, and the one table of routes stays in `chain.ts`.

### `stage-records.ts#batchAtFrame`

`batchAtFrame(record: string, questions: string, routing: string): string | null` gives the record of decisions with the batch a design stage leaves, from the record's text, the text of `frame/questions.md` and the routing the head holds, or null where the record holds a batch already. Where no record stands, the text is the head of a new record, as `decision-record.ts#writeRecord` hands a change one, so the record the frame writes opens as every record the daemon creates does. It appends through `withBatchQuestion` one question for each row of the table whose `Who can answer` cell reads `a person` and whose `Status` cell reads `open`: `asks:` the `Question` cell, `grounds:` the `Options & what each implies` cell, or the `Question` cell where that one is empty, `by: framer`, and one option, `Default`, which implies the `Default until answered` cell and is the default. It then appends the route question where `routeQuestion` gives one. Where it appended neither, it appends `batch: none` with the grounds "The framer left no question for the person, and the routing holds no judgment of the route to ask about.". It throws, naming the 1-based line of `frame/questions.md` and not a row's `#` cell, which a row whose cells do not split as its head's may not hold: where the head of a table that holds a `Who can answer` cell lacks another column it reads (`Question`, `Options & what each implies`, `Default until answered` or `Status`), so a table written with another head is refused and not read as no question; where a row holds another count of cells than its head; and where a row's `Who can answer` cell holds none of the three values of the form. `recordFrame` is its one caller, and calls it only where the head holds the directory's `issue.md`. It refuses the frame with the sentence prefixed by the file, as in "<directory>/frame/questions.md does not give the batch its questions: line 5 holds 5 cells, and the table's head 6", and the files stay as the next frame stage's draft. It writes the text `batchAtFrame` gives through `writeRecord` in the worktree's turn before the frame's commit, which takes the record as it takes every record of decisions it finds uncommitted (`stage-records.ts#outsideFrame`).

### The batch before the build

- **Written by** `Daemon#runChain`, through `stage-records.ts#recordNoBatch`, before a round, a fix pass, the gate, the inspection or the pull request stage, where the work item's `request` is not null and its record, as the worktree holds it, holds no batch (*Scope* item 3, the fourth bullet).
- **What it writes:** `withNoBatch` with the grounds "No step before the build asked the person: the records owed no judgment of the route and no frame.", through `writeRecord` in the worktree's turn, and a commit of `decisions.md` alone through `stage-records.ts#commitRecords`, with the trailer `IADD-Routing:` as every stage's record carries it and the subject "chore: record that no step before the build asked the person". A record that stands and cannot be read, and a commit that fails, throw a `ChainStop` with nothing committed.
- **After it:** the run reads the step again, and before the stage `Daemon#batchHeld` decides whether the chain rests with the hold's sentence (*Scope* item 4). It replaces `daemon.ts#NO_BATCH_STOPS` and `Daemon#batchUnwritten`, which phase 2 built and no commit before this work holds.

### `shared/batch.ts`

```ts
interface RequestBatch {
  request: number;
  /** The request's work items that are not archived, in the order they were made. */
  workItems: WorkItem[];
  /** Those among them that hold no batch yet: no question asked in the batch and no `batch: none`. */
  framing: WorkItem[];
  /** How many questions of the batch stand open across them. */
  open: number;
  /** No work item is framing, and a question is open. */
  ready: boolean;
}
function requestBatch(workItems: readonly WorkItem[], request: number): RequestBatch;
```

`requestBatch` reads no chain state. A work item whose chain stopped before its batch names another request from that stop on (*The store*), so the request it left does not list it.

### The protocol

- `Question` gains `asked: "batch" | "park"` and `sets: "route" | null`. A daemon of an earlier build sends neither, and a client reads their absence as `park` and null.
- `WorkItem` gains `request: number | null` and `noBatch: string | null`, the grounds of `batch: none`. A daemon of an earlier build sends neither, and a client reads their absence as null.
- From the window: `{ type: "answerBatch"; requestId: number; request: number; answers: { workItemId: number; questionId: number; answer: string }[] }`, answered by `done`, or by `error` with the refusal's sentence.
- `answerQuestions` answers the questions with `asked: "park"` alone, and is refused for a question of the batch (*Scope* item 7).
- A question carries `asked` and `sets` only where it is one of the batch's, and a work item carries `request` and `noBatch` only where it holds one, so the lists of a work item that holds neither are the shape a client of an earlier build reads.
- `createWorkItem` carries `issues?: number[]`, each a positive integer, none twice, which replaces #50's `issue?: number`. One number makes one work item as #50 does. Two or more make a request of several, and the daemon then reads neither `title`, `name`, `branch` nor `kind`.

### The store

- `StoredWorkItem.request: number | null`, null for a work item made without an issue and for one made before this work. The creation sets it. It changes once more where the work item's chain stops before its batch, and at no other write.
- **The leave at a stop** (`trail/rounds/round-1.md` finding 1). `Daemon#chainSet(workItemId, chain)` reads the work item as the store holds it before its write. It writes `request: RepositoryStore#newRequest()` in the same `setWorkItem` as the chain where three things hold: `chain.state` is `stopped`, the work item's `request` is not null, and the work item holds no batch (`shared/batch.ts#holdsBatch` of what the daemon reads of its record, `Daemon#batchItemOf`). `RepositoryStore#setWorkItem` takes `request` among its fields for that write. Every write of a stopped chain goes through `chainSet`: the rest of `Daemon#runChain` (`rest`), the stop of a chain that throws (`Daemon#beginChain`'s catch), and a chain not resumed after a start of the daemon. The list was made with `grep -n '"stopped"' apps/desktop/src/daemon/daemon.ts` at `06514eed` (executed), and its other lines write a ledger's state, not a chain's. A work item that holds its batch keeps its request at a stop, since its batch is part of the request's answers.
- `nextRequestId` beside `nextWorkItemId` in `repositories.json`, which only rises. A file without it reads as 1 above the highest `request` it holds, and 1 where it holds none.

### The screen

- **Its place:** `main#questions-screen`, a screen of its own, as `main#summary-screen` is (`index.html:731`), opened from the sidebar's "Questions", from "Answer the questions" in a work item's view, and from the notification.
- **Its head:** one sentence that counts, as the summary's does: "3 questions for 2 work items". With none: "No question waits for you." and the button "Go to the inbox".
- **A request:** a section headed by when its last batch was ready, as in "Handed over 12 min ago", then each work item: its title, its issue's number, and each open question of its batch in the form #119's section draws one (`work-item-view.ts:1078#showQuestions`): what it asks, who asks it, its grounds, each option as a round mark and its words with what it implies, "Default" beside the default, and "Another answer" with its field, which a `sets:` question does not hold.
- **A request's foot:** each request's section ends with "Send answers", the main button, and the hint "⌘Return sends the answers. Each question stands on its default until you choose another." A refusal stands above the button in the words the daemon sent. A request that is not ready is not listed.
- **No state is kept but the page's own:** the choices and the words typed stand in the page until sent, and a redraw keeps them where the request and its questions are the same, as `askedSection`'s `key` keeps a park's.

### The window's words

| Where | Words |
|---|---|
| The sidebar | "Questions", with the count of ready requests that hold an open question |
| A line whose request is ready, with its own questions | "Waiting for answers (1 question)", "Waiting for answers (3 questions)" |
| A line whose request is ready, with none of its own | "Waiting for its request's answers" |
| A line whose request is not ready | "Its request is still being framed" |
| The notification | title: the first work item's title, and " and N more" where the request holds more; body: "Waiting for answers" |
| The view, while the batch waits | head "Waiting for your answers", and the button "Answer the questions" while the request is ready |
| The view, after the answers | head "Answered in the batch" |
| The view's facts, for `batch: none` | "Questions": "None needed you." and the grounds |
| The form, with two issues or more | the button "Create N work items" |
| The refusals | each sentence of *Scope* items 4 and 5 |

## Rule changes

- change
  file: docs/iadd.md
  section: How Owlery runs IADD
  from: The batch at the outset is milestone 3's ([docs/roadmap.md](roadmap.md#milestones)).
  to: The batch at the outset is asked on the app's question screen, for a work item handed over from an issue, and it holds every question of the work items one hand-over makes ([What changes because Owlery is not a plugin](architecture.md#what-changes-because-owlery-is-not-a-plugin)).
- change
  file: docs/iadd.ko.md
  section: Owlery가 IADD를 돌리는 방식
  from: 최초의 묶음은 마일스톤 3의 몫입니다([docs/roadmap.ko.md](roadmap.ko.md#마일스톤)).
  to: 최초의 묶음은 이슈에서 맡긴 작업에 대해 앱의 질문 화면에서 묻고, 한 번 맡길 때 만든 작업들의 질문을 모두 담습니다([플러그인이 아니라서 달라지는 것](architecture.ko.md#플러그인이-아니라서-달라지는-것)).
- change
  file: docs/iadd.md
  section: A work item's directory
  from: each decision made without asking, each ruling, and each question that parks the work item, as blocks opened by `decision:` or `question:`,
  to: each decision made without asking, each ruling, each question of the batch asked at the outset, and each question that parks the work item, as blocks opened by `decision:` or `question:`, or the one block `batch: none` where the batch held no question,
- change
  file: docs/iadd.ko.md
  section: 작업의 디렉터리
  from: 묻지 않고 내린 결정, 판단, 작업을 세워 두는 질문 하나하나. `decision:`이나 `question:`으로 여는 블록이고,
  to: 묻지 않고 내린 결정, 판단, 처음에 묶음으로 물은 질문, 작업을 세워 두는 질문 하나하나. `decision:`이나 `question:`으로 여는 블록이고, 묶음에 질문이 없었으면 `batch: none` 블록 하나이며,
- change
  file: docs/iadd.md
  section: The record blocks
  from: The daemon alone reads them.
  to: A question asked in the batch at the outset also holds `asked: batch`, and one whose answer rewrites the work item's route holds `sets: route`, with each route it offers as an `option:`. A record whose batch held no question for the person holds one block opened by `batch: none`, with its `grounds:`. The daemon alone reads them.
- change
  file: docs/iadd.ko.md
  section: 기록의 블록
  from: 이 블록들은 데몬만 읽습니다.
  to: 처음에 묶음으로 물은 질문에는 `asked: batch`도 있고, 답이 작업의 경로를 고쳐 쓰는 질문에는 `sets: route`와 그 질문이 내놓는 경로마다 `option:`이 있습니다. 묶음에 사람에게 물을 질문이 없었던 기록에는 `batch: none`으로 여는 블록 하나와 그 `grounds:`가 있습니다. 이 블록들은 데몬만 읽습니다.
- change
  file: docs/architecture.md
  section: Where Owlery started
  from: | The question batch (`frame/questions.md`) | Becomes the app's question screen |
  to: | The question batch (`frame/questions.md`) | Becomes the app's question screen, which shows the questions of `decisions.md` asked in the batch |
- change
  file: docs/architecture.ko.md
  section: Owlery가 출발한 곳
  from: | 질문 묶음(`frame/questions.md`) | 앱의 질문 화면이 됩니다 |
  to: | 질문 묶음(`frame/questions.md`) | 앱의 질문 화면이 되고, 화면은 `decisions.md`에서 묶음으로 물은 질문을 보입니다 |
- change
  file: docs/architecture.md
  section: What changes because Owlery is not a plugin
  from: The app's question screen. It is an input form with choices and defaults, so it can also be shown on a phone once a mobile UI is attached.
  to: The app's question screen, which holds the batch alone: every question of the work items one hand-over of issues makes, asked once before the first work item's first edit. It is an input form with choices and defaults, so it can also be shown on a phone once a mobile UI is attached. A question that parks is answered in its work item's view.
- change
  file: docs/architecture.ko.md
  section: 플러그인이 아니라서 달라지는 것
  from: 앱의 질문 화면. 선택지와 기본값이 있는 입력 양식이라, 모바일 화면을 붙이면 휴대폰에도 띄울 수 있습니다.
  to: 앱의 질문 화면. 화면에는 묶음만 있습니다. 이슈를 한 번 맡길 때 만든 작업들의 질문을 모두, 첫 작업의 첫 편집 전에 한 번 묻습니다. 선택지와 기본값이 있는 입력 양식이라, 모바일 화면을 붙이면 휴대폰에도 띄울 수 있습니다. 작업을 멈춰 두는 질문은 그 작업의 화면에서 답합니다.
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: **A work item's records are the one source of the decisions made for it without asking and of the questions that park it.** They stand in `decisions.md` of the work item's directory, each as an `iadd` block.
  to: **A work item's records are the one source of the decisions made for it without asking, of the questions of its batch, and of the questions that park it.** They stand in `decisions.md` of the work item's directory, each as an `iadd` block. A question of the batch says so in its block, and a record whose batch held no question for the person says so in a block of its own.
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: **작업의 기록은 묻지 않고 내린 결정과 그 작업을 멈춰 둔 질문이 있는 단 하나의 자리입니다.** 둘 다 작업 폴더의 `decisions.md`에 `iadd` 블록으로 하나씩 둡니다.
  to: **작업의 기록은 묻지 않고 내린 결정, 그 작업의 묶음에 든 질문, 그 작업을 멈춰 둔 질문이 있는 단 하나의 자리입니다.** 모두 작업 폴더의 `decisions.md`에 `iadd` 블록으로 하나씩 둡니다. 묶음의 질문은 블록에 그렇다고 적고, 묶음에 사람에게 물을 질문이 없었던 기록은 그 사실을 블록 하나에 적습니다.
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: It commits the record alone where no session of the work item is working and its chain is not running.
  to: It commits the record where no session of the work item is working and its chain is not running, with the work item's `routing.md` beside it where HEAD holds a routing and the worktree's differs from it, as after the person's answer in the batch rewrote the route.
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: 데몬은 그 작업의 세션이 일하고 있지 않고 체인이 돌고 있지 않을 때 기록 파일 하나만 커밋합니다.
  to: 데몬은 그 작업의 세션이 일하고 있지 않고 체인이 돌고 있지 않을 때 기록 파일을 커밋합니다. HEAD에 routing이 있고 worktree의 routing이 그와 다르면, 사람이 묶음에서 한 답이 경로를 고쳐 쓴 뒤처럼, 그 작업의 `routing.md`도 같은 커밋에 담습니다.
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: a picked branch whose directory stands gets only `issue.md`.
  to: a picked branch whose directory stands gets `issue.md`, and the block `batch: none` of `decisions.md` where its routing declares the route, names no framer and its record holds no batch.
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: (이슈에서 고른 작업은 만들 때 이미 그 둘을 만듭니다)
  to: (이슈에서 고른 작업은 만들 때 이미 그 둘을 만들고, 디렉터리가 이미 있는 고른 브랜치에는 `issue.md`를 씁니다. routing이 경로를 정해 두었고 framer를 지목하지 않으며 기록에 묶음이 없으면 `decisions.md`의 `batch: none` 블록도 씁니다)
- change
  file: docs/iadd.md
  section: A work item's route
  from: The person steps in by an edit of the rows that removes the block, and a routing with no block owes no judgment.
  to: The person steps in by an edit of the rows that removes the block, or by the answer to the route question of the batch, which rewrites the rows and takes the block out, and a routing with no block owes no judgment.
- change
  file: docs/iadd.ko.md
  section: 작업의 경로
  from: 사람은 블록을 지우는 행 수정으로 끼어들고, 블록이 없는 routing에는 판단이 요구되지 않습니다.
  to: 사람은 블록을 지우는 행 수정으로 끼어들거나, 묶음의 경로 질문에 답해 끼어듭니다. 그 답은 행을 고쳐 쓰고 블록을 뺍니다. 블록이 없는 routing에는 판단이 요구되지 않습니다.
- add
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  to: **A hand-over's batch is written when it is ready, and the daemon holds the hand-over's work items until it is answered.** A work item made from an issue holds its batch in `decisions.md`: the questions for the person, each with its options and its default, or one block saying none was needed. The step before the build writes it in its own commit: the frame's commit where the routing names a framer, and otherwise the commit of the orchestrator's judgment where the routing leaves the route to the orchestrator, and the creation's commit where it declares the route. Where the records owe none of these steps, the daemon writes it in a commit of its own before the first stage that builds. A route left to the orchestrator is asked in the batch once it is judged, with the judged route as its default and the judgment's grounds as its grounds, and the person's answer rewrites `routing.md` for the stages that have not run and takes its `route` block out. The work items one creation hands over are one request, which the daemon keeps. The request is ready once each of its work items holds its batch, and a work item whose chain stops before its batch leaves it for good, under a request of its own. The daemon starts no stage of a work item that holds its batch while its request holds an open question of the batch or a work item that holds none yet, so the judgment and the frame of the work items still framing run meanwhile, and one message of the person's answers the whole request.
    check: apps/desktop/test/decision-record.test.ts apps/desktop/test/daemon-work-items.test.ts apps/desktop/test/daemon-inbox.test.ts apps/desktop/test/daemon-word.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/view.test.ts
- add
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  to: **맡긴 일의 묶음은 준비되면 기록하고, 데몬은 답이 올 때까지 그 일의 작업들을 붙잡아 둡니다.** 이슈에서 만든 작업은 묶음을 `decisions.md`에 둡니다. 사람에게 물을 질문마다 선택지와 기본값이 있고, 물을 것이 없었으면 그렇다고 적은 블록 하나가 있습니다. 묶음은 만들기 바로 앞 단계가 자기 커밋에 기록합니다. routing이 framer를 지목하면 프레임의 커밋에, 그렇지 않으면 routing이 경로를 orchestrator에게 맡겼을 때는 orchestrator가 판단한 커밋에, routing이 경로를 정해 두었을 때는 작업을 만드는 커밋에 기록합니다. 기록이 이 단계들 가운데 어느 것도 요구하지 않으면, 데몬이 만들기 첫 단계 전에 자기 커밋에 기록합니다. orchestrator에게 맡긴 경로는 판단이 선 뒤 묶음에서 묻고, 판단한 경로가 기본값, 판단의 근거가 근거입니다. 사람의 답은 아직 돌지 않은 단계를 위해 `routing.md`를 고쳐 쓰고 그 `route` 블록을 뺍니다. 한 번 만들어 맡긴 작업들은 요청 하나이고, 데몬이 그 요청을 기억합니다. 요청은 작업마다 묶음이 서면 준비되고, 묶음 전에 체인이 멈춘 작업은 요청에서 아주 빠져 제 요청을 따로 갖습니다. 데몬은 묶음을 갖춘 작업의 어떤 단계도, 그 요청에 묶음의 열린 질문이나 아직 묶음이 없는 작업이 있는 동안에는 시작하지 않습니다. 그래서 아직 프레임을 짜는 작업의 판단과 프레임은 그동안에도 돌고, 사람의 메시지 하나가 요청 전체에 답합니다.
    check: apps/desktop/test/decision-record.test.ts apps/desktop/test/daemon-work-items.test.ts apps/desktop/test/daemon-inbox.test.ts apps/desktop/test/daemon-word.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/view.test.ts
- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: and the person picks one by keyboard or pointer.
  to: and the person picks one by keyboard or pointer, and adds others to the pick with ⌘Return or a ⌘ press.
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: 사람은 키보드나 포인터로 하나를 고릅니다.
  to: 사람은 키보드나 포인터로 하나를 고르고, ⌘Return이나 ⌘를 누른 채 눌러 다른 이슈를 더합니다.
- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: The pick fills the name with the issue's title.
  to: A pick of one issue fills the name with its title.
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: 고르면 이름 칸에 이슈의 제목이 들어갑니다.
  to: 이슈 하나를 고르면 이름 칸에 그 제목이 들어갑니다.
- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: or the `issue.md` alone into the directory that names a picked branch, and commits what it wrote before the setup runs
  to: or the `issue.md` into the directory that names a picked branch, writes beside them the block `batch: none` of `decisions.md` where that routing declares the route, names no framer and the record holds no batch, and commits what it wrote before the setup runs
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: 고른 브랜치를 가리키는 디렉터리가 이미 있으면 그 디렉터리에 `issue.md`만)
  to: 고른 브랜치를 가리키는 디렉터리가 이미 있으면 그 디렉터리에 `issue.md`를 쓰고, routing이 경로를 정해 두었고 framer를 지목하지 않으며 기록에 묶음이 없으면 `decisions.md`에 `batch: none` 블록도 씁니다)
- add
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  to: **The questions of a hand-over stand on one screen, and the person answers them once.** The "New work item" form hands over one issue or several in one creation. Each work item's questions for the person, each with its choices and its default chosen, wait on the question screen until every work item of the creation has its own, and one notification then says so. Each such line says "Waiting for answers". The person answers by the keyboard alone, takes every default at one press, and sends the answers of the whole hand-over at once. Until then no work item of the hand-over runs a stage after the one that asked its questions. A work item that needed no question skips the screen, and its view says so and why. A question that arises later does not come to the screen: it is decided and listed in the view, or parks its one work item, answered in that view.
    check: apps/desktop/test/view.test.ts apps/desktop/test/question-screen.test.ts apps/desktop/test/work-item-form.test.ts apps/desktop/test/daemon-inbox.test.ts
- add
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  to: **맡긴 일의 질문은 한 화면에 서고, 사람은 한 번 답합니다.** "New work item" 양식은 이슈 하나나 여럿을 한 번에 맡깁니다. 작업마다 사람에게 물을 질문은 선택지와 미리 골라 둔 기본값과 함께 질문 화면에서 기다리고, 한 번에 만든 작업이 모두 제 질문을 갖추면 알림 하나가 그렇다고 알립니다. 그런 작업의 줄은 "Waiting for answers"라고 말합니다. 사람은 키보드만으로 답하고, 한 번 눌러 모든 기본값을 택할 수 있으며, 맡긴 일 전체의 답을 한 번에 보냅니다. 그때까지 맡긴 작업은 어느 것도 제 질문을 낸 단계 다음의 단계를 돌리지 않습니다. 물을 것이 없었던 작업은 화면을 건너뛰고, 작업 화면에 그렇다는 것과 그 까닭이 나옵니다. 나중에 생긴 질문은 이 화면에 오지 않습니다. 결정되어 작업 화면에 나오거나, 그 작업 하나를 멈춰 두고 그 작업 화면에서 답합니다.
    check: apps/desktop/test/view.test.ts apps/desktop/test/question-screen.test.ts apps/desktop/test/work-item-form.test.ts apps/desktop/test/daemon-inbox.test.ts

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The reading of every open question as a park: the line's question, the park's notification, the view's answer form and the approval line take each open question of the record | `apps/desktop/src/renderer/view.ts#parkedWith` and each of its callers, which `git grep -n parkedWith -- apps/desktop/src` lists | `parkedWith` reads the questions without `asked: batch`, and the batch's questions are `shared/batch.ts#requestBatch`'s and the screen's (*Scope* items 6 and 7) |
| The one sentence of `whyNoChain` for every open question | `apps/desktop/src/daemon/daemon.ts#whyNoChain`, its last arm | It stays for a park, and the batch's three sentences of *Scope* item 4 stand before it |
| The answer to any open question of one work item through `answerQuestions` | `apps/desktop/src/daemon/daemon.ts`, the `answerQuestions` handler | It answers the questions that park, and `answerBatch` the batch's (*Scope* items 5 and 7) |
| The commit of a person's word that holds the record alone | `apps/desktop/src/daemon/daemon.ts#commitOwed`; `docs/architecture.md` *Records are committed to the repository*, the paragraph opening **The daemon commits a person's word**, both editions | The commit carries `routing.md` beside the record where HEAD holds a routing and the worktree's differs from it, as after the person's answer rewrote it (*Scope* item 5, *Rule changes*) |
| "issue.md alone" for the creation's records on a picked branch whose directory stands | #50's operations on `docs/product.md` *Foundation* and `docs/architecture.md` *Records are committed to the repository*, both editions, which the settle writes before this work's (`trail/rounds/round-1.md` finding 2) | The creation's commit holds `decisions.md` with `batch: none` beside `issue.md` where the routing declares the route and names no framer (*Scope* item 3, the first bullet; *Rule changes*) |
| The leave of a work item stopped before its batch, read from its chain's state | `apps/desktop/src/shared/batch.ts#requestBatch`, its filter of a member whose chain is `stopped` and that holds no batch; `apps/desktop/src/daemon/repositories.ts`, the docstring of `StoredWorkItem.request`, "nothing changes it after that" (`trail/rounds/round-1.md` finding 1) | The leave is stored: the write of the stopped chain gives the work item a request of its own (*Scope* item 4; *Data & interfaces*, *The store*) |
| `createWorkItem`'s `issue`, one number | `apps/desktop/src/shared/protocol.ts`, `createWorkItem`, as #50 wrote it | `issues`, which holds one number or several (*Data & interfaces*) |
| "The batch at the outset is milestone 3's" | `docs/iadd.md` *How Owlery runs IADD*, both editions | the first operation of *Rule changes* |
| The mapping of the batch to `frame/questions.md` alone | `docs/architecture.md` *Where Owlery started*, both editions | the table's row names the questions of `decisions.md` asked in the batch (*Rule changes*) |
| "The chain goes on once the work is built." after a judgment whose commit wrote the route question | `apps/desktop/src/daemon/chain.ts#routeJudgedSays`, said by `Daemon#runChain`'s arm of the step `route` and printed by `chain-command.ts#route` | The chain rests `parked` with the sentence that the route is asked in the batch, and keeps the old sentence for a judgment that wrote no question (*Scope* item 3, the second bullet) |

**This work adds two lines of the question block, a block kind, a message, a request the daemon keeps, a screen and a notification, and what each takes out in return is named here.** The batch reuses #119's reader, writer, commit of the person's word, answer form and notification, so no second of any of them stands. The batch's two lines take out the reading of every open question as a park, which would otherwise draw a hand-over's questions as a park's in each work item's view and raise one notification for each work item. `answerBatch` stands beside `answerQuestions` because its rule is the request's, every question of every work item at once, where a park's is one work item's. The request is the one fact that holds a hand-over's work items together. Without it, the first work item framed would be built before the last one's questions are asked, which the issue's *Done when* refuses. The hold's third sentence is what keeps that line true while a work item of the request is still being framed, and the batch the daemon writes before the build of a work item whose records owe no step that writes one is what keeps the hold from waiting for ever on it (*Scope* items 3 and 4). The block it writes states what the records hold, that nothing asked the person, and records no blocked step; it takes the place of the stop phase 2 built, a mark that told the person of a block and removed none of its cause. The `batch: none` block replaces nothing: before this work no record said that a work item needed no question, and the issue asks for one. The leave at a stop adds no field. It gives the work item's `request` another id, so the store keeps no second fact beside the one that holds a hand-over together, and it takes out the reading of the leave from the chain's state (the row above). Nothing this work adds records a blocked step.

Framed 2026-11-29 by framer, before the build.
