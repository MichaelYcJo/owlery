# Design: a stage on the approval line opens its record (#425)

## Grounding

The tree as read at `cdb1ace3`, the merge of `release/v0.3.0` at `0ff7b99b` into this work item's branch, made on 2026-11-30. The first frame read the tree at `5467eda3` on 2026-11-29. Since then the release merged #50, #222, #51, #52, #53, #54, #129, #393, #426 with #442, #513 and the other items `git log --first-parent 5467eda3..0ff7b99b` lists, so every coordinate below was opened again at `cdb1ace3`, and a unit those items built is this tree's. The unmerged works this one meets were read with `git show origin/<branch>:<path>` after `git fetch origin` on 2026-11-30: #55 at `54ef08c1`, #56 at `154871a4`, and #489 with #499 and #500 at `8b2a6e16`.

| Policy clause | What it fixes for this work |
|---|---|
| `gh issue view 425 --json state,updatedAt,comments,milestone` (executed, 2026-11-30) | Open, in *milestone 3: hand over an issue*, no comment, last updated 2026-11-29T04:16Z, before the first frame. Done when 1: "Picking a stage on a work item's approval line shows the record it left (the frame, a round record, the gate's run, the inspection), with its session and its cost from the ledger." Done when 2: "A case and a screenshot in every theme hold it." |
| The first spawn prompt's account of the owner's words of 2026-11-29 (the orchestrator's finding; nobody in this frame opened the words themselves) | Picking a stage shows four things: the record it left, the session, the cost from the ledger, and the commit it read. The fourth is not in the issue's body, and this frame builds it as the spawn states it. The orchestrator answers for the account. |
| `frame/plan.md` *Judgments of the run*, the row of 2026-11-29 on *What the daemon could do beyond the issue* item 1 (read) | The orchestrator took item 1, a stage's line names the documents it was given, into the work. This reframe folds it: *Scope* item 1 keeps them in the ledger and *Scope* item 7 draws them. |
| `gh api repos/MichaelYcJo/iadd-workflows/...` at `599cc63a`, the tip of `feat/3-the-site-introduces-iadd` dated 2026-11-28T11:36Z (executed by the first framer, 2026-11-29) | The landing's `site/src/components/Chain.tsx` draws the chain's steps with a current step that a timer moves, and no step opens what it reads and leaves. A case-blind `grep` for "How it works" over the 22 files of `site/src/` and `spec/` at that tip found nothing. The design stands on the issue's Done when and the owner's four things, and on no drawing of the landing. |
| `routing.md` *Why this way* (read) | `Planning` `framer`, so the mark names `framer`. The merge into `release/v0.3.0` is delegated, and the merge into `main` stays the owner's. |
| `docs/product.md` *The inspection*, items 1 and 3 (read at `cdb1ace3`) | Item 1: the approval line shows each role's place with a mark, the name and a note. Item 3: the inspection sheet holds the inspection's record, each round with its findings, "and beside each round the stages that ran for it, each with its cost, its tokens and its time". So the sheet is already the place where each stage stands with its cost, grouped by its round. This work adds to it and moves none of it. |
| `docs/architecture.md:255` and `:258`, *State lives in three places*, the paragraphs opening **The daemon keeps the cost ledger in its run folder** and **The inspection sheet is composed from the committed records and the ledger each time it is opened** (read) | The paragraph lists the work item, the repository and branch, the role and stage, the times, how it ended and the usage; the code also writes the account and, since #129, the model the stage was launched on (`protocol.ts:894#LedgerEntry`). No entry holds a commit, a session id or a document the stage was given. The ledger outlives the daemon, so these facts are the ledger's to hold. The window asks for the sheet's two readings when it comes in front and drops them when it leaves, and the records are read as the branch's head commit holds them. A record the sheet shows whole follows the same rule. |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the paragraph opening **No tool of the app updates the approval line or records a cost** (read) | The line is drawn from the records, the chain and the pane's stage. This work adds a press to the line and draws nothing on it from anything else. |
| `docs/design.md` principles 3, 8 and 9, and `apps/desktop/test/themes.test.ts` (read) | A selection takes `--selected` with `--selected-edge`, as the sidebar's current item and the sheet's tab do (`index.html:261` and `:440`). A pull request that draws a form writes its row in both editions. Words stand at 4.5 to 1 against the ground drawn under them. This work changes three rows of *Components and their states*: "The approval line", "A row of a list of records: …" and "The inspection sheet". It needs no form the document lacks, so #431's forms are not needed, and #431 stays in the milestone *after launch: first findings and conveniences* (`gh issue view 431`, executed 2026-11-30). |
| `docs/design.md` *A pull request that changes the window carries its screenshots* and `apps/desktop/test/screenshots.ts:11#VIEWS` (read) | A view the run adds is added to the section's list in both editions. The finished work item ran round 1 with one finding, its fix pass, round 2, the gate and the inspection (`screenshots.test.ts:446#FINISHED_STAGES`), so its proofer's place is the one the new view presses. |
| `docs/testing.md` *The layers* and *The runs of a work item* (read), and the first line of each test file (executed with `head -1`) | `ledger`, `inspection-sheet`, `view`, `themes` and `stage-models` are `logic`; `inspection-sheet-records`, `pull-request` and `chain-command` are `process`; `daemon`, `daemon-inbox`, `chain`, `chain-gate`, `chain-judgments`, `chain-pull-request`, `accounts` and `gate` are `pty`; `approval-line`, `inspection-sheet-view`, `role-session`, `theme-controls` and `screenshots` are `app`. A phase runs the files it changed and the files that read them, a built-app file alone while its case is written, and `OWLERY_BACKGROUND=1 pnpm run test:app` once at its end where it changed what the app is built from. |
| `CLAUDE.md` *Framing and research* (read) | This frame holds *What the daemon could do beyond the issue*, and *The flow, against the tools of every day* below. |
| #426 with #442, PR #518 at `0ff7b99b`: `daemon/inspection-sheet-records.ts:153#commitMarks`, `shared/protocol.ts:50#CommitMark` and `:487#WorkItem.commitMarks`, `renderer/view.ts:2464#commitLineMarks` and `:729#untakenSays` (read) | The view's commits carry what the records at the head name of them: "Round N" on a round's `target:`, "Gate passed" on the newest run of `trail/gate.md`, the verdict's word on the newest verdict's commit, and "Lapsed it". The lists carry the marks; `commitMarks` reads them through `readRoundRecord`, `chain-records.ts#lastRun` and `#lastVerdict`. So the commit a round, the gate and the inspection read is shown from the commit's side. This work still owes the stage's side: on the sheet, beside each stage. It reads those commits through the same three readers, which `recordOf` (`inspection-sheet-records.ts:66`) and `Recorded.gate` and `.verdict` (`chain-records.ts:85`) read through too, and adds no reader of a record's commit. `untakenSays` is now `backParts`' third argument. |
| #52 and #54, at `cdb1ace3`: `daemon/chain.ts:88#FRAME_FOLDER`, `:91#FRAME_FILES`, `:94#PHASES_FOLDER` and `#phaseFile`; `view.ts:678#STAGES` rows `frame` and `build`; `shared/inspection-sheet.ts:87#STAGE_NAMES` and `#composeBack`'s `before` (read) | The frame's files and each phase's record `trail/phases/phase-<N>.md` have their constants. `STAGES.frame` marks the framer's place and `STAGES.build` the crafter's, with the phase as the round. The sheet draws the frame's, the builds' and a ruling during the build's lines in `Back.before`, before the rounds. |
| #54 at `cdb1ace3`: `daemon.ts:5328`, `stage-records.ts:762#recordBuild` and `:792`, and `#recordFixPass` at `:883` (read) | A build's and a fix pass's record commits carry the trailer `IADD-Built-By: <id>` from `named.id`, and the inspection's `built-by:` line names the same ids (`inspection-records.ts:244`). So the session's own id is already committed, and the ledger may carry it. |
| #222 at `cdb1ace3`: `view.ts:945#approvalPlaces` and `:627#ROUTE_PLACES`; `renderer/shared.ts:366#approvalSection`; `index.html:171`, the rule `.approval .places` (read) | The line holds the places the work item's route runs, and a place out of the route only where something says of it. A place is an `li` holding a mark, a name and a note, with no listener. |
| `renderer/shared.ts:435#detail`, `:547#stageLines`, `:566#roundPart` and `:594#backParts`, and `renderer/work-item-view.ts:1494#backTab`, `:1519#showBack` and `:1545#takeBackAnswer` (read) | `detail` serves the preview and the view, and its docstring says "A view gives both of `acts`, and a preview neither"; its acts are now `reverse`, `take` and `runSetup`. The sheet's tab puts the sheet in front by `backFront = true; showView()`, and `showBack` asks `readBackRecords` and `readLedger` once for each `view.ts:788#backKey`. A press of a place can take the same path. The stage lines stand in the subgrid of `#back .back-chain` (`index.html:466` to `:475`), whose six columns a second row can span. |
| `renderer/view.ts:767#hasBack` and `shared/protocol.ts:741#Recorded` (read) | `hasBack` holds where the inspection stands, the records count a round, or the daemon sent a chain. `Recorded` carries `framed`, `gate` and `verdict` besides `rounds`, so a frame, a gate's run or a verdict the head holds can open the sheet with no new field. |
| `shared/inspection-sheet.ts:28#StageLine`, `:155#stageLine` and `:260#composeBack`, and `daemon/github.ts:545#backSection` and `:581#pullRequestBody` (read) | A stage line is drawn only from a ledger entry, set beside its round by `entry.chain`, or into `before` or `after` by its kind. Records with no entry give a round's title, "Round 1, on `3f2a9c1`", and its findings, and no stage line. The body's table is the rounds' stages and `after` under `STAGE_COLUMNS`, and holds no line of `before`. This work keeps the body's table as it is. |
| `daemon/inspection-sheet-records.ts:114#backRecords` and `:66#recordOf` (read) | The daemon reads the round records, `inspection.md`, `trail/gate.md` and `trail/refusals.md` at the head, and `recordOf` already holds the gate's and the inspection's text. It sends no path, and no stage that the records alone say ran. |
| `daemon/daemon.ts:3262#enter`, the gate's entry at `:5697` and `recordGate` with `owed.head` at `:5714`, and `:3160#beginHeadless` with its `stageFor(workflow, role)` at `:3173` (read) | The ledger has two writers: every headless session's end, and the broad gate's end. Neither names a commit, a session id or what the stage was given. `beginHeadless` already reads the stage of the bundle's workflow to take its model, and `workflow.ts:57#Stage` holds the agent's definition and the documents the launch carries (`docs/iadd.md` *A workflow as data*). |
| `daemon/daemon.ts:607#HeadlessSession`, its field `named` at `:623`, and `shared/protocol.ts:699#ChainStage.headlessId` (read) | `named.id` is the session's own id once the adapter reports it, and its docstring says "They stay in the daemon: no message carries either." `headlessId` is "null once the daemon that ran it has ended, since the next daemon gives the id to another session", so the session a stage shows is the agent's own id from the ledger. |
| `daemon/daemon.ts:2094`, the case `readGateOutput`, and `daemon/gate.ts:17#GATE_OUTPUT_CHARS` (262,144) and `:63#outputCut` (read) | A text the window asks for at a press is answered whole up to a cut, with whether it was cut. A record's text takes the same answer and the same cut. |
| `git grep -n -w readRecord -- apps/desktop/src` at `cdb1ace3` (executed) | `Daemon#readRecord` (`daemon.ts:1058`) reads a work item's decision record. A client message named `readRecord`, which the first frame chose, would stand in the same file's switch beside its calls with another meaning, so the message is `readRecordFile` and its answer `recordFile`, names `git grep -w` finds nowhere in `apps/desktop/src` (executed). |
| `git grep -n -e 'addEventListener("click"' -- apps/desktop/src/renderer/shared.ts` and the `case "read…"` arms of `daemon.ts` at `cdb1ace3` (executed) | The only presses `shared.ts` adds are "Mark taken", "Reverse" and "Run setup again". No arm reads a record's text for the window. Nothing in the tree does what this work adds, or could be extended to, but the sheet, which this work extends, and #518's commit marks, whose readers it shares. |
| `git grep -n -e 'no message carries either' cdb1ace3 -- . ':!agentory/threads/1795925778-a-stage-on-the-approval-line-opens-its-record'` (executed) | It prints one line, `apps/desktop/src/daemon/daemon.ts:623`, the docstring of `HeadlessSession.named`, which phase 1 rewrites (*Removes* row 1). So the search of phase 1's *Verified by* cell can fail, and prints nothing once that phase holds. No keep file is owed. |
| #55 at `54ef08c1`, `frame/design.md` *Scope* items 7 and 8 and *Data & interfaces*, and `frame/plan.md` *Judgments of the run* of 2026-11-30 (read with `git show`) | #55 dropped the ledger's `cut` its first frame added. It adds a third writer of the ledger, `Daemon#resumeCut`'s entry for a stage a daemon's end cut, in the existing form, and a frame stage of round N above 0, the reframe, named "Reframe after round N" on the sheet. Both meet this work (`frame/plan.md` *Overlap with the release*). |
| Probes (executed) | One: `test_tmp_rule_changes.py`, under `<scratchpad>/1795925778-a-stage-on-the-approval-line-opens-its-record/frame/`, called the plugin's reader `skills/settle/scripts/rule_changes.py` of AgenticSeal 0.42.1 on this design with the policy root `docs`: `parse` read ten operations with no error and named no line as unread, and `apply_op` placed each of the ten in its document at `cdb1ace3`, so every `from:` stands once in its section. Every other question is what the code at `cdb1ace3` does, and reading it settled it. The work fixes no bug, so no cause is in question. |

### What the merged works built, and what this work still owes

| This work's need | Built by | What this work still owes |
|---|---|---|
| The places a route draws, and the framer's and the crafter's stages | #222, #52, #54 | Nothing of the places; *Scope* item 5 makes them buttons |
| The frame's and each build's line on the sheet | #52, #54 (`Back.before`) | Their second row and their records (*Scope* items 2, 3 and 7) |
| The commit each round, the gate and the inspection read | #426 with #442 (#518), on the view's commits | The same commits beside each stage on the sheet, through the same readers, and the commit the frame, a build and a fix pass started on, which no record names (*Scope* items 1 to 3) |
| The session that built, as an id | #54 and the fix pass, as the `IADD-Built-By` trailer | The id of every stage's session, the proofer's and the inspector's among them, in the ledger (*Scope* item 1) |
| The model a stage ran on | #129, as `LedgerEntry.model` | Nothing; *What the daemon could do beyond the issue* item 5 would draw it |

### The flow, against the tools of every day

A developer who wants to know why a CI job stands where it does opens the pull request's checks, presses the job, and reads its log beside the list of jobs. GitHub shows the job's commit, its run time and its output, and the list stays in view to press the next. The approval line is Owlery's list of jobs, and the inspection sheet is the page beside it. A press of "Proofer, 2 rounds" in a work item's view puts the sheet in front where the panes stand, marks the proofer's two rounds on it, and scrolls to the first. Each round shows the session that ran it, what it was given and its cost, and its part's title names the commit it read, which the view's commits mark "Round 1" in the right column. "Show the record" draws the round's record as the branch holds it, in the fixed-width face, where the person reads it and can select it. The line stays in the right column, so the next press moves to the inspector's gate and verdict. Nobody opens a terminal, an editor or `git show` to learn what a stage did.

## Scope

### In

1. **The ledger names the commit a stage started on, its session and what it was given.** `LedgerEntry` gains `head`, the commit the worktree's head named when the stage's session started its run, after any wait for the machine; `session`, the session's own id as its agent named it (`named.id`); and `given`, the agent's definition and the documents its launch carried, as `beginHeadless` read the stage of the bundle's workflow (`daemon.ts:3173`), or null where no workflow was loaded. `Daemon#enter` writes the three for a headless session. The gate's entry (`daemon.ts:5697`) writes `owed.head`, the commit the gate step was owed on, which `recordGate` writes into the run's record, and null for `session` and `given`. `ledger.ts#entryOf` reads each as optional, so a line written before this work reads as null for each, and a value of another type is no entry, as for every field. The docstring of `HeadlessSession.named` says that the id reaches the ledger and the model the adapter reported stays in the daemon.
2. **The records name each stage they say ran.** `BackRecords` gains `left`, built by `inspection-sheet-records.ts#backRecords` from the files the head holds in the work item's directory: the files of `frame/` (`FRAME_FOLDER`), `FRAME_FILES` first, for the kind `frame`; each phase record (`PHASES_FOLDER`, `phaseFile`) for the kind `build`, round `<N>`; each round record for the kind `round` and, where a finding of it holds a close, the kind `fix-pass` of the same round; `trail/gate.md` for the kind `gate`; and `inspection.md` for the kind `inspection`. Each names the commit its form says the stage read, where its form names one, through the readers #518's `commitMarks` reads through: a round's `target:` from `readRoundRecord`, the gate's newest run from `chain-records.ts#lastRun`, and the newest verdict's commit from `#lastVerdict`, over the texts `backRecords` and `recordOf` already read. The frame, the gate and the inspection are named with no round, since one file holds every run of them.
3. **Each stage on the sheet says what it read, who ran it, what it was given and what it left.** `composeBack` gives each `StageLine` its `kind` and `round`, `read`, `session` with its account's name, `given`, and `record`, the paths of the stage of `left` its kind and round match. `read` is the record's commit where its form names one, and the entry's `head` otherwise. A stage of `left` that no ledger entry names becomes a line of its own, `outside: true`, with no time, tokens or cost: a pane's chain writes the records and no ledger entry. It takes its place by the rule that places the stage lines today: the frame and the builds in `before`, a round's kinds beside its round, and the gate and the inspection in `after`. The pull request body's table keeps the stages the ledger holds and no `outside` line, and its sums do not change.
4. **The window asks for a record's text at a press.** The client message `readRecordFile` names the work item and a path relative to the work item's directory. The daemon answers `recordFile` with the text the branch's head commit holds there, through `worktrees.ts#fileAt`, whole up to `GATE_OUTPUT_CHARS` and with whether it was cut (`gate.ts#outputCut`). It refuses, with a sentence, a path outside the work item's directory, a path with a `..` part, and a path the head holds no file at.
5. **A place of the approval line is a button in a work item's view.** `shared.ts#detail` gains the act `pick`, beside `reverse`, `take` and `runSetup`, which the view gives and the preview does not. In the view, each place whose state is not "Not started" is a button whose words are the mark's (`placeWords`). A press puts the sheet in front as the sheet's tab does, and picks the place's role. `view.ts#hasBack` also holds where `recorded.framed` holds, or `recorded.gate` or `recorded.verdict` is not null, so every place a press can reach has a sheet to open. A place not started stays a mark, and so does every place of the preview.
6. **The sheet marks the picked role's stages and scrolls to the first.** The picked role belongs to the work item's view, and is kept until another place is pressed, a pane comes in front or the view is left, as the sheet's readings are kept. The sheet draws each line of the role's kinds, by `STAGES[kind].marks.role`, on `--selected` with `--selected-edge`. Where the proofer is picked, each round part's title and findings take the same ground, since they are the round's record. The sheet scrolls to the first marked part once for each press, after both readings have answered, and never again on a later list, so a scroll of the person's is kept. Where the sheet holds no stage of the role, one sentence stands at its head, with the head commit in short and the role's name: "The records at `3f2a9c1` hold no stage of the crafter's."
7. **Each stage line has a second row.** Under the columns, spanning them, in `--ink-muted` at `--size-second` and wrapped, stand the line's facts as sentences, each left out where its value is null: "Read `3f2a9c1`.", left out on a round's own line, whose part's title names the same commit; "Session `<id>` under <account>."; "Given `agents/proofer.md`, `skills/code-review/SKILL.md` and `skills/verify/SKILL.md`.", the agent's definition first; and "Record `trail/rounds/round-1.md`.", with several paths joined as a sentence joins them (`inspection-sheet.ts#joined`). An `outside` line says "Ran outside Owlery's daemon, which read no session and no cost of it." After them stands "Show the record", a button and not the main button, where the line names a record. A press asks `readRecordFile` for each path the line names and draws each text under the row, under its path where the line names more than one, whole and wrapped in the fixed-width face at `--size-caption` in `--ink-muted`, which the person can select, as a gate's output is drawn. A second press hides it. A refusal stands there in `--state-failed`. A cut text ends with the sentence "Owlery shows the first 262,144 characters of this record."
8. **`docs/design.md` states it, in both editions, in this pull request.** The row "The approval line" says that a place a view draws that has started is a button, with the states of a button: `--hover`, `--pressed`, the picked place on `--selected` with `--selected-edge`, and the ring. The row "A row of a list of records: …" gives a stage on the inspection sheet its second row and the record under it. The row "The inspection sheet" says that a press of a place puts it in front with the role's stages marked, and names the sentence of a role with no stage.
9. **The rule changes of `docs/product.md` and `docs/architecture.md`** are the operations of `## Rule changes`, in both editions. The rows of `docs/design.md` and `docs/design.ko.md` are written in this pull request, as principle 8 asks (*Scope* item 8), and so are no operation there.
10. **Cases.** `ledger.test.ts` reads an entry with `head`, `session` and `given`, one written before this work, and one whose `head` is not a string. `daemon.test.ts` reads that a headless stage's entry names the head it started on, its session's id and its stage's agent and documents, and that the gate's entry names the commit it was owed on; it asks `readRecordFile` for a record the head holds, a file the worktree holds and no commit does, and a path outside the directory. `inspection-sheet-records.test.ts` reads `left` from a world whose head holds a frame with a keep file, a phase record, a round with a close, the gate's record and the inspection. `inspection-sheet.test.ts` calls `composeBack` for a stage the ledger and the records both name, one the records alone name, and one the ledger alone names, and reads that the body's table and sums stay as they were. `view.test.ts` reads `hasBack` for a frame alone, a gate's run alone and a verdict alone. `approval-line.test.ts` presses a place in the view and reads that the sheet comes in front with the role's stages marked, that a place not started and every place of the preview are no buttons, and that the place takes the ring and Return presses it. `inspection-sheet-view.test.ts` presses "Show the record" and reads the record's text under the line, within the sheet's width in every theme and appearance. `themes.test.ts` holds each pair of words and ground the marked stage draws.
11. **Screenshots in every theme.** The run gains the view `picked`: the finished work item's view, with its proofer's place pressed and "Show the record" pressed on round 1, so the shot shows the picked place, the marked rounds, the second rows and the record's text. `docs/design.md` *A pull request that changes the window carries its screenshots* adds `picked` to its list in both editions. The pull request carries the shots of `picked`, `finished` and `view` in each theme and appearance.

### Out, and why

- **The preview.** It is the inbox's look at a line and holds no act of the view's (`shared.ts#detail`). A press there would open the view, which a press of the line already does.
- **A place not started.** It names no stage that ran, so it has nothing to show.
- **The orchestrator's judgments, rulings and route, and the pull request stage.** They mark no place (`view.ts#STAGES`), so no press reaches them. They stay on the sheet as they stand.
- **The commits each round, the gate and the inspection read, on the view's list of commits.** #426 with #442 built them (#518). This work reads the same commits through the same readers for the sheet.
- **The places a route draws, the frame stage, the build stage, the batch, the hand-over and the fold.** #222, #52, #54 and #53 built the first four, and #55 builds the rest. This work makes the places they draw into buttons and names the records their stages leave.
- **A transcript of the session.** The session is named by its own id and its account, which is what a person needs to open it in the agent's own tools. Drawing the conversation would read the agent's own files, which no part of the daemon reads today.
- **#431's forms.** No part of this work needs a label on a rule or a strip of numbers (*Grounding*, principles 3, 8 and 9).

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| 1. The ledger keeps the commit, the session and what was given | Given a stage the daemon runs, when it ends, then its entry names the head its worktree held when its session started, the id its agent named, and its stage's agent and documents, and the gate's entry names the commit its command ran on. Given a line written before this work, then it reads with the three null. | `apps/desktop/test/ledger.test.ts`; `apps/desktop/test/daemon.test.ts` |
| 2. The records name each stage they hold | Given a head that holds the frame with a keep file, phase 1's record, round 1 with a closed finding, the gate's record and a cleared inspection, when the daemon reads the sheet's records, then `left` names the frame, the build of phase 1, round 1, the fix pass on round 1, the gate and the inspection, with the paths each left and the commits round 1, the gate and the inspection read. | `apps/desktop/test/inspection-sheet-records.test.ts` |
| 3. A stage says what it read and left | Given a round the ledger and the records both name, then its line names the entry's session and account, what it was given and the round's record, and no commit read, which its part's title names. Given a frame stage the ledger names, then its line names the entry's `head` as read and the frame's files. Given a round the records alone name, then its line is `outside` with no cost. Given either, the pull request's body holds the same table and the same sums as before this work. | `apps/desktop/test/inspection-sheet.test.ts`; `apps/desktop/test/pull-request.test.ts` stays green |
| 4. A record's text at a press | Given a record the head holds, when the window asks `readRecordFile`, then the answer is the text the head holds, cut where it is longer than the cut. Given a path the head holds no file at, or one outside the work item's directory, then the answer is a refusal with its sentence. | `apps/desktop/test/daemon.test.ts` |
| 5. A press of a place opens its stages | Given a work item's view with a pane in front, when the person presses the proofer's place, then the sheet comes in front, the proofer's stages are marked, the first is in view, and the place is drawn picked. A press of the inspector's place then moves the mark to the gate and the inspection. | `apps/desktop/test/approval-line.test.ts` |
| 6. What is no button | Given a place "Not started", or any place of the inbox's preview, then it is no button and a press does nothing. | `apps/desktop/test/approval-line.test.ts`; `apps/desktop/test/view.test.ts` for `hasBack` |
| 7. A role with no stage | Given a work item whose records hold rounds and no closed finding, and whose ledger holds no fix pass, when the person presses the crafter's place "1 commit", then the sheet comes in front and says "The records at `<head>` hold no stage of the crafter's." | `apps/desktop/test/approval-line.test.ts` |
| 8. Show the record | Given the sheet with a picked round, when the person presses "Show the record", then the round's record stands under the line in the fixed-width face, whole and selectable, and a second press hides it. | `apps/desktop/test/inspection-sheet-view.test.ts` |
| 9. Words stand apart from the marked ground | Given each theme and appearance, then each word the marked stage draws stands at 4.5 to 1 or more against `--selected` over the sheet's ground. | `apps/desktop/test/themes.test.ts` |
| 10. The documents hold | Given the changed documents, when the documents' leg runs, then each twin holds as many lines opening with `#` and with `|`. | `node scripts/documents-check.mjs` from the repository's top |
| 11. The screenshots | Given `OWLERY_SCREENSHOT_THEMES=all pnpm run screenshots`, then `picked` is written in each theme and appearance, and each committed shot is opened and read against the rows *Scope* item 8 changes. | the run, from `apps/desktop`, alone on the machine; read at review |

Each new case is shown red against the code of the commit the build starts from, which names no commit, no session and nothing given in the ledger, sends no `left`, takes no `readRecordFile` and draws no place as a button, as contract rule 15 asks.

## Data & interfaces

```ts
// apps/desktop/src/shared/protocol.ts
interface LedgerEntry {
  // ...the fields that stand, `account` and `model` among them, then:
  /** The commit the worktree's head named when the stage's session started its run, or the commit a broad gate's command ran on. Null in a line written before this field, and where git named none. */
  head?: string | null;
  /** The session's own id as its agent named it, or null for a broad gate, for a session whose agent named none, and in a line written before this field. */
  session?: string | null;
  /** The agent's definition and the documents the stage's launch carried, by their paths in the role bundle, as the workflow the daemon loaded gave them. Null for a broad gate, where no workflow was loaded, and in a line written before this field. */
  given?: { agent: string; documents: string[] } | null;
}
interface BackRecords {
  // ...the fields that stand, then:
  /** Each stage the head's records say ran: its kind, its round or null where one file holds every run of its kind, the paths it left from the work item's directory, and the commit its record says it read, or null where its form names none. */
  left: { kind: ChainStageKind; round: number | null; paths: string[]; read: string | null }[];
}
// ClientMessage gains:  { type: "readRecordFile"; requestId: number; workItemId: number; path: string }
// ServerMessage gains:  { type: "recordFile"; requestId: number; workItemId: number; path: string; text: string; cut: boolean }, and an `error` for a refusal

// apps/desktop/src/shared/inspection-sheet.ts
interface StageLine {
  // ...the fields that stand, then:
  kind: ChainStageKind;
  round: number;
  read: string | null;
  session: { id: string; account: string | null } | null;
  given: { agent: string; documents: string[] } | null;
  record: string[];
  /** A stage the records say ran and the ledger holds no entry of. */
  outside: boolean;
}
```

A ledger entry matches a stage of `left` where their kinds are equal and the stage's `round` is null or equals the entry's. So #55's reframe, a frame stage of round N, matches the frame's files. An entry of a kind whose stage `left` does not hold, such as a frame stage that failed before Owlery committed its files, keeps `record` empty and draws no "Show the record".

`shared.ts#detail(entry, gained, { reverse, take, runSetup, pick })`: `pick?: (role: Role) => void`, given by `work-item-view.ts` and by no preview. `shared.ts#backParts(back, inspection, untaken, { picked, show })`: the role whose stages are marked, and the act that asks for a record's text.

## What the daemon could do beyond the issue

1. **Name the documents each stage was given.** Cheap and inside the scope. Taken by the orchestrator's judgment of 2026-11-29, and folded in this reframe as *Scope* items 1 and 7.
2. **Open a record in the person's editor at the line a finding names.** Cheap, and outside the issue, which asks for the record in the window. Filed as #432.
3. **Say on the place's mark what its role cost.** Not cheap: the lists carry no ledger by the rule of *State lives in three places*. Filed as #433.
4. **Show how long a stage waited for the machine.** Not cheap: the ledger keeps no such time today. Filed as #434.
5. **Name the model a stage ran on beside its session.** #129 put `model` in every ledger entry, so the session's sentence could read "Session `<id>` under <account>, on `<model>`." Cheap and inside the scope: one field the entry holds, in the sentence *Scope* item 7 writes. Not in the scope until the orchestrator takes it.
6. **Mark the picked role's commits on the view's list of commits.** A picked proofer could light the "Round N" marks #518 draws, and a picked inspector "Gate passed", the verdict and "Lapsed it", by the mark's `by`, so the commit a stage read stands lit in the right column beside the sheet. Cheap and inside the scope: `commitLineMarks` already gives each mark its `by`, and the view holds the picked role. Not in the scope until the orchestrator takes it.
7. **Show a frame as the stage left it, not as the head holds it.** After #55's reframe the head holds the newest frame, so the first frame stage's "Show the record" shows the reframe's text. The ledger could name the commit the stage's records were committed in, and the press read the record there. Not cheap: a fourth field and a second answer of `readRecordFile`. Outside the scope: an issue.
8. **Offer the command that reopens a stage's session.** "Session `<id>` under <account>" could carry the command that resumes it under that account's folder. Not cheap: whether the CLI resumes a role session's conversation under an account's config folder is not probed (`frame/questions.md`). Outside the scope: an issue.

## Rule changes

- change
  file: docs/product.md
  section: The inspection
  from: A place that waits or failed says why under the line.
  to: A place that waits or failed says why under the line. In a work item's view a place that has started is a button. A press puts the inspection sheet in front and marks there each stage of the place's role.
- change
  file: docs/product.ko.md
  section: 검수
  from: 기다리거나 실패한 자리는 줄 아래에 그 까닭을 말합니다.
  to: 기다리거나 실패한 자리는 줄 아래에 그 까닭을 말합니다. 작업 화면에서 시작한 자리는 누를 수 있는 단추입니다. 누르면 검수 시트가 앞에 오고, 그 자리의 역할이 돈 단계마다 시트에 표시됩니다.
- change
  file: docs/product.md
  section: The inspection
  from: check: apps/desktop/test/chain-records.test.ts apps/desktop/test/daemon-inbox.test.ts apps/desktop/test/view.test.ts apps/desktop/test/approval-line.test.ts
  to: check: apps/desktop/test/chain-records.test.ts apps/desktop/test/daemon-inbox.test.ts apps/desktop/test/view.test.ts apps/desktop/test/approval-line.test.ts apps/desktop/test/inspection-sheet-view.test.ts
- change
  file: docs/product.ko.md
  section: 검수
  from: check: apps/desktop/test/chain-records.test.ts apps/desktop/test/daemon-inbox.test.ts apps/desktop/test/view.test.ts apps/desktop/test/approval-line.test.ts
  to: check: apps/desktop/test/chain-records.test.ts apps/desktop/test/daemon-inbox.test.ts apps/desktop/test/view.test.ts apps/desktop/test/approval-line.test.ts apps/desktop/test/inspection-sheet-view.test.ts
- change
  file: docs/product.md
  section: The inspection
  from: A work item with no inspection yet shows the rounds and the cost so far.
  to: A work item with no inspection yet shows the rounds and the cost so far. Each stage stands with the commit it read, the session that ran it under its account, the documents it was given, and the record it left in the work item's directory: the frame, a phase record, a round record, the gate's record or the inspection. A press shows that record as the branch's head commit holds it. A stage that ran outside the daemon stands by its record alone.
- change
  file: docs/product.ko.md
  section: 검수
  from: 아직 검수가 없는 작업은 지금까지의 회차와 비용을 보입니다.
  to: 아직 검수가 없는 작업은 지금까지의 회차와 비용을 보입니다. 단계마다 그 단계가 읽은 커밋, 그 단계를 돌린 세션과 그 계정, 그 단계에 주어진 문서, 그리고 작업 디렉터리에 남긴 기록이 함께 놓입니다. 기록은 설계, 단계(phase) 기록, 회차 기록, 전체 검사 기록, 검수 가운데 하나입니다. 누르면 브랜치의 head 커밋에 담긴 그 기록을 보여 줍니다. 데몬 밖에서 돈 단계는 기록만으로 놓입니다.
- change
  file: docs/architecture.md
  section: State lives in three places
  from: when the stage started and ended on the daemon's clock, how it ended, and what the adapter reported it used.
  to: when the stage started and ended on the daemon's clock, how it ended, what the adapter reported it used, the commit the worktree's head named when the stage's session started, or the commit a broad gate's command ran on, the session's own id as its agent named it, and the agent's definition and the documents the stage's launch carried.
- change
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  from: 데몬의 시계로 단계가 시작된 때와 끝난 때, 어떻게 끝났는지, 어댑터가 알린 사용량이 담깁니다.
  to: 데몬의 시계로 단계가 시작된 때와 끝난 때, 어떻게 끝났는지, 어댑터가 알린 사용량, 단계의 세션이 시작될 때 워크트리의 head가 가리킨 커밋(전체 검사라면 그 명령이 돈 커밋), 에이전트가 알린 세션 자신의 id, 그리고 단계를 띄울 때 실어 보낸 에이전트 정의와 문서가 담깁니다.
- change
  file: docs/architecture.md
  section: State lives in three places
  from: No cost is written into a record of the repository.
  to: No cost is written into a record of the repository. A stage of the sheet names the record it left, and the window asks for that record's text only when the person presses for it. The daemon reads it at the branch's head commit, from the work item's directory alone, and the window drops it with the sheet.
- change
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  from: 비용은 저장소의 어떤 기록에도 적지 않습니다.
  to: 비용은 저장소의 어떤 기록에도 적지 않습니다. 시트의 단계는 자신이 남긴 기록을 가리키고, 창은 사람이 누를 때만 그 기록의 글을 묻습니다. 데몬은 그 글을 브랜치의 head 커밋에서, 작업 디렉터리 안에서만 읽고, 창은 시트와 함께 그 글을 버립니다.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| "They stay in the daemon: no message carries either." | `apps/desktop/src/daemon/daemon.ts:623`, the docstring of `HeadlessSession.named` | the docstring's new sentence: the id reaches the ledger, and the `ledger` message carries it, while the model the adapter reported stays in the daemon (*Scope* item 1) |
| A place drawn as an `li` with no press in every caller of `detail` | `apps/desktop/src/renderer/shared.ts#approvalSection` and its docstring | the same function, which draws a button where the view gives `pick` (*Scope* item 5) |
| "A stage stands as its name, how it ended, its time, its tokens in and out, its cache read and written and its cost" as the whole of a stage's line | `docs/design.md` *Components and their states*, row "A row of a list of records: …", and its row in `docs/design.ko.md` | the same row, with the stage's second row (*Scope* item 8) |
| `hasBack`'s three grounds as the whole rule | `apps/desktop/src/renderer/view.ts#hasBack` and its docstring | the same function, which also holds for a frame, a gate's run and a verdict (*Scope* item 5) |
| The sheet's stage line drawn only from a ledger entry | `apps/desktop/src/shared/inspection-sheet.ts#composeBack`, the module's header comment and the docstring of `StageLine` | `composeBack`, which draws a stage the records alone name as an `outside` line (*Scope* item 3) |

**What this work adds as a mechanism, and what goes for it.** It adds three optional fields of a ledger entry, one field of the sheet's records, and one request with its answer. None of them is a gate, a check, a hook, a rule of the process, a label or a mark of the process. Nothing of the tree goes for them, because each states a fact the tree did not hold: the commit a fix pass, a build or the frame started on, the session of a review round or an inspection, and what a stage was given are read nowhere today, and the text of a record reaches the window by no other path. The commit marks of #518 stay: they show from the commit's side what the sheet shows from the stage's side, through the same readers. The lines of the daemon's chain at the view's foot stay: they show the sessions the daemon still lists with their answers, and the sheet shows every stage the ledger and the records hold.

Framed 2026-11-29 by framer, before the build.
