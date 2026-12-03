# Design: the inbox tells each work item's state on one line (#56)

## Grounding

The tree as read at `fab41a5b`, this work item's take-over commit, which holds `release/v0.3.3` merged in at `12a516f8`.

| Policy clause | What it fixes for this work |
|---|---|
| Issue #56 with its two re-triage sections (executed: `gh issue view 56 --json title,body,comments,labels,milestone`; no comment) | *Done when*: every line shows exactly one state and the list is read and moved through by state; the person's waits (the batch of #53, a park on what only the person can give, a stopped stage) are named on the line, and a question decided without asking leaves the line in progress; in progress names the running stage, and no place is added to the approval line; a work item with a pane and a running chain shows one state by a rule written into `docs/product.md`; the summary counts by these states; the states travel in the protocol as neutral values, guessed from no terminal output. Added: a route with no inspector, a direct work item and a work item queued under the cap on agents each show a state by a rule *Foundation* holds, the first two never `cleared`, and a route that took no inspector says so in #371's words. *Scope* items 1 to 8. |
| `docs/product.md` *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call* | "Each work item shows its state (waiting for answers, in progress, cleared, inspection lapsed) on one line"; a parked line stands with the work items that wait; a line names the running stage, and a line that waits on a question or on its pane keeps saying so while a stage runs; the summary counts the inspections cleared and lapsed since the look first, "2 cleared, 1 inspection lapsed, 1 needs you", and counts each changed work item once. The order of the rule and the summary's count (*Scope* items 1 and 6) keep each of these. |
| `docs/product.md` *What we promise*, the paragraph on `agentic` | Past the batch no decision stops a work item; a decision costly to undo is marked heavy on the line and read before the merge; an action that leaves the machine is left as a step. So a heavy decision and a step change no state (*Scope* item 3). |
| `docs/architecture.md` *Overall layout* | Agent state is judged from events, never from what the terminal prints; the screen and the phone use one protocol (*Scope* item 2). Each subject in a module of its own, a thin daemon root, files around 800 lines and none past 1,000 (`apps/desktop/test/file-sizes.test.ts`), and each name imported from the module that declares it, with each citation naming that file (`apps/desktop/test/citations.test.ts`): *Scope* items 1, 2 and 8. |
| `docs/architecture.md` *Where Owlery started*, the row *Asking the person* | The question screen holds the batch alone; a later question is decided and recorded; a question an earlier build parked a work item with is answered in its view. So waiting for answers is the batch, a park and a stopped chain, never a decision (*Scope* item 1). |
| `docs/architecture.md` *Memory design*, "A headless session over the cap on agents waits in a queue" | A queued stage's line says that it waits for the machine with its place in the queue, and its time counts from the stage's start. *Scope* item 3 keeps both on a `working` line. |
| `docs/design.md` *Principles* 3, 4 and 8 | 3: one signal per theme, spent on what needs the person. 4: a state is said by a shape, a colour and words. 8: every form is stated in the document. *Scope* items 4 and 9. |
| `docs/design.md` *Tokens*, the row *A state's marks*; *Components and their states*, the rows *A line of the inbox*, *An item of the sidebar*, *A state's mark* and *The inspection's place*; *The voice of the window's words* | Each theme draws five marks: asleep, at work, finished, needs the person, failure. A line ends in the inspection's place, lit where cleared and parted where lapsed; a sidebar's item draws no such place. "The four states are "Needs you", "Working", "Finished" and "Asleep"", and a counting sentence puts the words after the count. *Scope* items 4 and 9. |
| `docs/design.md` *A pull request that changes the window carries its screenshots* | Every view the change redraws is shot in Night watch's two appearances and in each theme that draws it differently. The scene holds a cleared work item with a pull request whose checks passed, a lapsed one, and the views `reviewed`, `inspection-only`, `direct` and `judged-direct`. *Scope* item 10. |
| `docs/testing.md` *The layers* and *The runs of a work item* | A file names its lightest layer; a phase runs the files it changed and those `node apps/desktop/scripts/tests-reading.mjs <paths>` prints, the built-app files in one batch at its end where it changed what the app is built from, and the typecheck once. `frame/plan.md` *Phases*. |
| `CLAUDE.md` *Framing and research*, and the owner's rules of 2026-11-30 and 2026-12-01 as the spawn gives them | The section *What the daemon could do beyond the issue*; a frame that plans and leaves the code; phases small enough that a review converges. |
| The plugin's `skills/implement/SKILL.md` *Document layout — two roots, three lifetimes*, and #539's frame, `agentory/threads/1796195988-the-form-decides-for-the-person-what-create-does/frame/design.md` *Rule changes* (read) | A work item whose subject is the code states each rule it changes in `## Rule changes`, `docs/design.md` among them, so that work items side by side do not rewrite one row; #539 in this release did so for its rows of `docs/design.md`. *Design* principle 8's "leaves none to the settle" is held by the policy in force, the baseline with the unsettled designs' rule changes, which review reads the window against. `## Rule changes` below. |

Facts the plan stands on:

| Fact | Label and source | What stands on it |
|---|---|---|
| The window alone composes a line's state today, in `apps/desktop/src/renderer/view/line.ts`, as one of three agent states or none: a park, a stopped chain, a ready request and a taken commit wait; a running chain works unless the pane waits; otherwise the pull request, then the inspection, then the pane give it. A lapsed inspection waits, a cleared one finishes, and a head that owes `reviewed` gives no state of its own "until the inbox's states say more (#56)". | read, `apps/desktop/src/renderer/view/line.ts` | The order of H1 keeps each precedence that holds and states the rest. |
| No file outside the renderer composes or reads a line's state: the files that call the line's state, its groups, its sentence, the bell, the history, the filter or the summary's sentence are `src/renderer/{list,shared,sidebar,summary,work-item-view}.ts`, `src/renderer/view/{line,lists,notifications,summary}.ts`, and the cases `test/view-{accounts,decisions,inspection,line,lists,questions,summary}.test.ts`, all under `apps/desktop/`. | executed at `fab41a5b`: `git grep -l -E 'inboxLine\(\|lineSince\(\|STATES_BY_URGENCY\|stateHeading\(\|inboxSummary\(\|bellSays\(\|historyLines\(\|filterChoices\(\|summarySentence\(\|inboxGroups\(' -- . ':!agentory/threads/'` | *Scope* item 8 names each. A sample, as contract rule 12 calls it. |
| Built-app files assert the groups' and the filter's words: `apps/desktop/test/decisions-and-questions.test.ts` (the filter's options) and `apps/desktop/test/notification-click.test.ts` (the bell's press shows `waiting`, "Showing: Needs you"). | executed at `fab41a5b`: `git grep -n -E 'Needs you' -- 'apps/desktop/test/*.test.ts'` | *Scope* item 8. A sample. |
| The daemon sends the whole of the work items, both lists, with the sessions, in every `ready` and `inbox`; each change of a pane's `alive` or `state`, of a chain and of a branch's reading ends in `broadcastInbox`. | read, `apps/desktop/src/daemon/daemon-clients.ts`, `apps/desktop/src/daemon/daemon-work-items.ts`, `apps/desktop/src/daemon/daemon-chain-start.ts` | A state composed where the lists are made reaches every client at no cost of messages (*Scope* item 2). |
| The queue under the cap is not in `inbox`: it travels in `headless` and `machine`, and the window words "Waiting for the machine (N ahead)" from them (`apps/desktop/src/renderer/view/machine.ts`). A queued stage is a `working` stage of a `running` chain. | read, `apps/desktop/src/shared/protocol.ts`, `apps/desktop/src/shared/protocol-chain.ts`, `apps/desktop/src/renderer/view/machine.ts` | The queue is no moment of the rule and changes no state; the window keeps its words (*Scope* item 3). |
| The look keeps a trimmed copy of each work item that holds no `request`, `took`, `route`, `reviewed` or `paneStage`, so the summary's reading of the look through today's composition already misses those. | read, `apps/desktop/src/daemon/last-look.ts` | The look keeps the composed state (H2, *Scope* item 6). |
| The rule of a request's batch already stands in `apps/desktop/src/shared/batch.ts`, read by the window, as one rule of the shared folder. | read | The rule's module stands in the same folder (*Scope* item 1). |
| Release 0.3.x: a non-converging review is settled by the orchestrator's `judgment` stage, and a question past the inspector's ceiling is carried to the person as one decision with a `heavy:` line, neither stopping the chain (#538, `c4095938`); a small last fix pass is confirmed by the inspection (#544, `652d060a`); a merge of the base keeps an inspection by its resolution (#536, `3be65ee7`); Create hands an issue over or opens a pane by the person's choice (#539, `2be8a492`); the route judgment is the stage `route` (#51, #673). | read, `apps/desktop/src/shared/protocol-chain.ts`, `apps/desktop/src/daemon/chain/carried.ts`; executed, `git log --oneline` of the release | Each reaches the line through a value the rule already reads (*Scope* item 3). None adds a moment. |
| #426 (the view's commit marks), #442 (a direct work item's blank inspection mark) and #371 (a route with no inspector's words) closed in release 0.3.0: the protocol's commit marks, the inspection's place of a route that takes none, and the words of a route that took no inspector stand. | executed, `gh issue view 426`, `442`, `371`; read, `apps/desktop/src/shared/protocol-work-item.ts`, `apps/desktop/src/renderer/view/inspection.ts`, `apps/desktop/src/renderer/view/inspection-words.ts` | Neither #426 nor #442 is in this work, and #371's words are the line's as they stand (*Out*). |
| Measures at `fab41a5b`: `apps/desktop/src/renderer/view/line.ts` 430 lines, `view/lists.ts` 270, `view/summary.ts` 257, `src/daemon/daemon-clients.ts` 353, `src/daemon/daemon.ts` 840, `src/daemon/last-look.ts` 250, `test/view-line.test.ts` 733, `test/view-lists.test.ts` 575, `test/view-summary.test.ts` 432, `test/daemon-inbox.test.ts` 503, `test/last-look.test.ts` 431. | executed, `wc -l` | The rule's cases stand in a new file; `daemon.ts` gains nothing (*Scope* items 1 and 2). |
| `git grep -n -F -e saysMoreThanTheBranch -e "states say more" -- . ':!agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line'` prints six lines, all of `apps/desktop/src/renderer/view/line.ts`: the function, its two calls, the two docstrings that cite it, and the comment that leaves the reviewed line's state to #56. | executed at `fab41a5b` | `## Removes` names each; phase 2's search, which keeps no line. |
| `git grep -n -F -e 'The four states are' -e '네 상태는' -e 'waiting for answers, in progress, cleared, inspection lapsed' -e '질문 대기, 진행 중, 합격, 효력을 잃음' -- . ':!agentory/threads/'` prints `docs/design.md`, `docs/design.ko.md`, `docs/product.md` and `docs/product.ko.md`, each changed by `## Rule changes`, and the roadmap's row 3 in both editions, which names the inbox's states as milestone 3's aim and stays true. | executed at `fab41a5b` | `## Rule changes`. |
| `docs/README.md` and `agentory/follow-up.md` do not stand. | executed, `ls` | Each `file:` is the document's path; no follow-up item joins. |
| `## Rule changes` below reads as twelve operations with no error, and each `from` stands in its section as written. | executed: the plugin's reader, `skills/settle/scripts/rule_changes.py`, on this file, from a script under the framer's scratch folder | The settle can write each operation. |
| No other probe ran: each question is what code or a record at `fab41a5b` holds, and reading settled it. | — | — |

### The flow, against the tools of every day

A developer hands three issues over, opens a pane on a fourth, and comes back after lunch. In GitHub they would read the pull request list by its badges and sort it by what needs them. Owlery's inbox is that list. It reads top down as "Needs you", "Inspection lapsed", "Working", "Cleared", "Finished", "Asleep": first what they owe, then what runs without them, then what came back. ⇧J jumps to the next state as a mail client jumps to the next label. A cleared line carries the lit mark in the list and in the sidebar alike, a lapsed one the parted mark beside the eye of a wait, and the bell counts both of the states that ask for the person. The summary reads "2 cleared, 1 inspection lapsed, 1 needs you".

## Scope

### In

1. **One rule gives each work item one state, in a module of its own, `apps/desktop/src/shared/line-state.ts`.** It is a pure function of the work item, the work items beside it, the sessions and the pane kinds, and it reads the first row of H1's order that holds. So a pane and a chain that disagree give one state (Done when 4): a wait from any source comes first, then work from any source, then what the branch gives, then a pane that finished. Its inputs are the panes' events, the records, the chain and git; none is a terminal's output (Done when 6). Scenarios 1 to 5.
2. **The daemon sends the state with every work item (H1), and the look keeps it (H2).** The daemon composes it where it makes the lists it sends, and `apps/desktop/src/daemon/daemon.ts` gains nothing. The window reads `WorkItem.state`, and runs the rule itself only on a work item that carries none: one from a daemon of an earlier build, and a look's copy an earlier build wrote. Scenarios 6 and 7.
3. **Six states, the four of *Foundation* among them (H3).** Waiting for answers is "Needs you", inspection lapsed is "Inspection lapsed", in progress is "Working", cleared is "Cleared"; "Finished" and "Asleep" stay for what has no inspection to clear. What each case of the issue shows:
   - a route with no inspector (the review alone, or a judged direct that keeps its records) ends `finished`, `reviewed`, its line saying #371's words as they stand; a direct work item writes no records, so it holds no inspection and shows what its pane, or a pull request the person opened, gives. Neither can show `cleared`, since `cleared` is read only from an inspection the head holds; a head whose route was changed to one of them after an inspection was written keeps that inspection's state, as the inspection's place already does;
   - a stage queued under the cap on agents is `working`, `stage`, and its line keeps saying "Waiting for the machine" with its place, its age counting from the stage's start;
   - a work item with a pane and a chain takes H1's order: a waiting pane over a running chain, a running chain over a pane that works or finished, a stopped chain over a pane that works;
   - a decision made without asking, a heavy decision, a question carried to the person past the inspector's ceiling (#538) and a step left for the person change no state; the line's second row keeps marking them in every state, as today;
   - a settlement, a ruling and a route's judgment are stages of a running chain, `working`, `stage`, with the stage's words.
   Scenarios 1, 3, 4, 5 and 8.
4. **Each state is said by a shape, a colour and words (principles 3 and 4).** "Needs you" and "Inspection lapsed" draw the mark of a work item that needs the person, in the signal; "Cleared" and "Finished" draw the finished mark; "Working" and "Asleep" keep theirs. Two states that share a mark differ by the inspection's place, parted or lit against blank, and by their words. A sidebar's item now ends in the inspection's place where its line is cleared or lapsed, so the sidebar tells them apart as the line does. No token, mark or colour is added. Scenario 9.
5. **The window reads and moves through the list by state (Done when 1).** The inbox's groups, its sentence and the filter's choices follow H3's order. The history lists the finished and the cleared lines, which it lists today. The preview and the view say the state's heading. The bell counts the "Needs you" and the "Inspection lapsed" lines, the two that draw the signal, and its press shows those two groups alone. A line's second row follows the row of H1 that gave the state, so its words and its state cannot disagree, and keeps today's words for each; the machine's wait and a search's branch still take the row as today. Scenarios 9 and 10.
6. **The summary counts by these states (Done when 5).** Each changed work item is counted once: as cleared or as an inspection lapsed where that happened since the look, and otherwise by its present state, in the order Cleared, Inspection lapsed, Needs you, Working, Finished, with one count for each word. A change's sentence names each of the six states. The summary's first control opens the first line that waits on an answer, otherwise the first that needs the person or whose inspection lapsed. Whether a work item changed compares the look's state with the present one (H2). Scenarios 12 and 13.
7. **⇧J and ⇧K move the selection to the first line of the next and of the previous group, stopping at the ends**, read by their place on the keyboard as J and K are, and the inbox's keys under the preview say so. Scenario 11.
8. **The places that state, call or pin today's composition say what holds after it**, in the commit that changes it: each source file and case file the *Grounding* searches print, and the `## Removes` rows. A case that pins today's precedence is moved to the rule's cases, or re-pointed at the window's reading of `state`. A further place outside the policy root is left to the build (`frame/plan.md` *Alternatives considered*).
9. **The documents.** `docs/product.md`, `docs/architecture.md` and `docs/design.md`, each with its Korean edition, change through `## Rule changes`.
10. **Screenshots in every theme**, of each view the change redraws, the summary, the inbox, `narrowed`, `finished`, `lapsed`, `reviewed`, `direct` and `judged-direct` among them. The scene's work items, as that section of `docs/design.md` names them, hold a line in each of the six groups: the finished work item under "Cleared", the reviewed and the judged-direct ones under "Finished", and three lines under "Asleep" (`frame/questions.md` Q2). The inbox's shot shows the groups that stand above the list's fold, with "Asleep" below it, and the sidebar's places of the cleared and the lapsed work item; the summary's shot names every one of the six, its sentence counting the five states *Scope* item 6 counts and each asleep line saying "Asleep."; the groups' order and the asleep lines are held by the logic cases of the lists and by the summary's shot, so the inbox's view gains no scroll and the scene no change. Scenario 14.

### Out, and why

- **The view's commit marks (#426) and a direct work item's inspection's place (#442)**: release 0.3.0 built both (*Grounding*).
- **#371's words, and the approval line's places (#222)**: the line says the words that stand; the re-triage adds no place.
- **New words on a cleared line, such as "Merge held" where Owlery holds a merge for a heavy decision unread**: no *Done when* asks them, and the heavy mark already stands on the line. *What the daemon could do beyond the issue* item 3.
- **The notifications**: each is raised by an event, a pane's state, a lapse or a pull request's checks, and raises what it raises today. Only a pull request's notification reads the line: it asks whether the pull request gives the line its state, which phase 2 reads from the line's row (`frame/plan.md` *Phases*, phase 2); the others read no line state and stay as they are.
- **The queue under the cap as a state of its own**: the person owes no act, the queue does not travel in `inbox`, and the line already words it.
- **An age for a cleared or a lapsed line**: the daemon keeps no time of either. *What the daemon could do beyond the issue* item 1.
- **A client other than the window**: the phone is a later release; H1 is what it will read.
- **A view of the history screen in the screenshot run**: the history now lists the cleared lines too, which the logic cases of the lists hold (scenario 10); no view of the run shows the history, and a view of it is an issue of its own.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| 1. Each row of the rule (Done when 1, 2, 3) | Given a work item for each row of H1's order, when the rule reads it, then it gives that row's `is`, `why` and `since` | `apps/desktop/test/line-state.test.ts` (logic, new), one case per row |
| 2. Two sources at once (Done when 4) | A running chain with a waiting pane: `waiting`, `pane`. A running chain with a pane that works or finished: `working`, `stage`. A stopped chain with a pane that works: `waiting`, `stopped`. A lapsed inspection while a chain runs: `working`. A cleared inspection with an open pull request whose checks run: `working`, `checks`. A merged pull request over a lapsed inspection: `finished`, `merged` | `line-state.test.ts` |
| 3. The routes that never clear, and the queue (Done when 7) | A review route whose head owes `reviewed`: `finished`, `reviewed`, the line saying "Reviewed: the route takes no inspection"; a judged direct: the same with "Direct: your look decides it is done"; a direct work item whose pane finished: `finished`, `pane`, never `cleared`; a running chain whose stage's session is queued: `working`, `stage`, the line saying "Waiting for the machine (1 ahead)" | `line-state.test.ts`; a logic case of the line's words |
| 4. The request | Two work items of one request, one framing and one framed: the first `working`, `stage`, the second `working`, `framing`; both framed with a question of the second open: the second `waiting`, `batch`, the first `waiting`, `request` | `line-state.test.ts` |
| 5. What changes no state | A heavy decision unread, a step left, a carried question and a decision made without asking each leave the state the rest gives, and the second row still counts them | `line-state.test.ts`; a logic case of the line's words |
| 6. The daemon sends it (Done when 6) | Given a daemon with a work item whose pane's hooks report waiting, when a client says hello and the hooks then report work, then `ready` carries `waiting`, `pane` with the pane's time, and the next `inbox` carries `working`, `pane`; an archived work item carries its state too | `apps/desktop/test/daemon-inbox.test.ts` (pty) |
| 7. Earlier builds | A work item with no `state` takes the rule's state in the window; a look without `state` is read, and its side is compared through the rule; the look the daemon records keeps `state` and reads it back | logic cases of the lists and the summary; `apps/desktop/test/last-look.test.ts` |
| 8. A pane and a chain on the real daemon | Given a built work item whose chain the daemon started and holds in a stage, and whose pane's hooks report waiting, then its state is `waiting`, `pane`, and once the hooks report work, `working`, `stage` | `daemon-inbox.test.ts` (pty); the run with a real Claude Code pane is the orchestrator's (`frame/plan.md` *Phases*) |
| 9. Marks and groups | Given one line in each state, then the inbox's groups are H3's six in order with their headings, each line drawing its state's mark; the cleared and the lapsed lines, and their sidebar items, end in the lit and the parted inspection's place | logic cases of the lists; `apps/desktop/test/inspection-sheet-view.test.ts` (app), whose scene holds a cleared, a lapsed and a plain work item |
| 10. Sentence, filter, history and bell | Given those lines, then the inbox's sentence reads "1 needs you, 1 inspection lapsed, 1 working, 1 cleared, 1 finished"; the filter offers All, the six headings and the decisions; the history holds the finished and the cleared lines; the bell counts two and its press shows those two groups alone | logic cases of the lists and the summary; `apps/desktop/test/notification-click.test.ts` (app) for the press |
| 11. Moving by state | Given the six groups, ⇧J on the first line selects the first "Inspection lapsed" line, ⇧K goes back, ⇧J in the last group stays, J and K still move one line, another modifier is still refused | logic cases of the keys; one built-app press |
| 12. The summary (Done when 5) | Given a look and four changed work items, one cleared since the look, one whose state went from `working` to `cleared` with the same inspection, one lapsed since the look and one now `waiting`, then the sentence reads "2 cleared, 1 inspection lapsed, 1 needs you", each counted once, and the first control opens the waiting one where it waits on an answer | logic cases of the summary; the built-app file that opens the summary |
| 13. A look and the present that differ in state alone | A work item whose state moved from `working` to `finished` since the look is listed; one whose state is the same and nothing else changed is not | logic cases of the summary |
| 14. Screenshots in every theme | `OWLERY_SCREENSHOT_THEMES=all pnpm run screenshots` shows the groups above the inbox's fold in H3's order with the sidebar's places beside them, the summary's sentence counting the five states *Scope* item 6 counts with each asleep line saying "Asleep.", and the state's heading in each view *Scope* item 10 names; each shot is read against the rows `## Rule changes` writes | the run, from `apps/desktop`; read at review |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **A work item's line state in the protocol.** `WorkItem` gains the optional field `state: { is: "waiting" \| "lapsed" \| "working" \| "cleared" \| "finished" \| null; why: string \| null; since: number \| null }`. `is` null is the window's Asleep, and `why` is null with it. `why` names the row of the order below that gave `is`, spelt as the table spells it. `since` is when the state began, by the daemon's clock: for rows 1, 2 and 4 the earliest of the times the daemon first read each open question of row 1 or 2 and the time a stopped chain stopped; for row 7 the stage's start; for rows 6, 8, 9, 10, 11, 19 and 20 the time of the state of the newest live pane of a kind that reports state, where one stands; and null otherwise, as for rows 3, 5, 12 to 18 and 21. A daemon of this build fills it on every work item of `ready` and `inbox`, in both lists. A work item another message carries may hold none, and a client reads an absent `state` by running the rule itself. A window of an earlier build ignores the field. | phases 2 to 4 (the window); a client of a later release, the phone among them |
| H2 | **The look keeps the state.** The work items of the look the daemon records, in `last-look.json` of its run folder, keep `state` as the lists carried it. A look an earlier build wrote holds none and is read without it. A look holding a `state` this build cannot read, as an `is` or a `why` a later build added, is no look, as a look holding any other field it cannot read is: after a downgrade the app opens once on the inbox with no summary, and the next look replaces the file. | phase 3 (the summary); a daemon of a later build that reads the file |
| H3 | **The states' words and order.** The groups' headings, the filter's choices and the states' words wherever the window names a state are "Needs you", "Inspection lapsed", "Working", "Cleared", "Finished" and "Asleep", in that order, for `waiting`, `lapsed`, `working`, `cleared`, `finished` and null. A counting sentence puts the words after the count: "1 needs you", "2 need you", "1 inspection lapsed", "2 inspections lapsed", "2 working", "2 cleared", "2 finished". | phases 3 and 4, their cases and the screenshot run; the person |

The order H1 reads, the first row that holds giving the state:

| # | `is` | `why` | Holds where |
|---|---|---|---|
| 1 | `waiting` | `question` | the record holds a question that parks the work item and has no answer; a question of the batch is none |
| 2 | `waiting` | `batch` | its request is ready and a question of its own batch stands open |
| 3 | `waiting` | `request` | its request is ready and only other work items' questions stand open |
| 4 | `waiting` | `stopped` | its chain stopped |
| 5 | `waiting` | `took` | its branch took another work item's unmerged commit and its pull request has not merged |
| 6 | `waiting` | `pane` | its newest live pane of a kind that reports state waits |
| 7 | `working` | `stage` | its chain runs and its newest stage works, a stage whose session waits for the machine among them |
| 8 | `working` | `between` | its chain runs and no stage works |
| 9 | `working` | `pane-stage` | a pane's session runs a stage of its chain through the chain command |
| 10 | `working` | `framing` | its request is not ready, since a work item of it holds no batch yet |
| 11 | `working` | `pane` | that pane works |
| 12 | `lapsed` | `lapsed` | the inspection its head holds lapsed and its pull request has not merged |
| 13 | `working` | `checks` | its pull request is open and its checks run |
| 14 | `waiting` | `check` | its pull request is open and a check failed |
| 15 | `finished` | `merged` | its pull request merged |
| 16 | `finished` | `closed` | its pull request closed |
| 17 | `cleared` | `cleared` | the inspection its head holds is cleared |
| 18 | `finished` | `pull-request` | its pull request is open and its checks passed, or it has none |
| 19 | `finished` | `reviewed` | its route takes no inspection and its head owes the step `reviewed` |
| 20 | `finished` | `pane` | that pane finished its turn |
| 21 | null | null | none of these |

## What the daemon could do beyond the issue

Taken into this work, being cheap and inside its scope: the daemon composes the state once for every client (*Scope* item 2), at no cost of messages, and the look keeps what it composed, so the summary compares like with like (H2).

Left for issues the orchestrator files:

1. **The age of a cleared or a lapsed line.** The daemon could keep the time it first read an inspection cleared or lapsed at a head, so those lines carry an age as a waiting one does.
2. **A notification while no window runs.** The daemon sees each state move into "Needs you" or "Inspection lapsed" and could raise the system's notification itself, where today only an open window does.
3. **A cleared line that says what the merge waits for**: "Merge held" where a heavy decision unread holds a merge the person delegated (#538's carried questions among them), and "Ready to merge" otherwise.
4. **How long each work item waited for the person over its life**, from the times its state entered and left "Needs you", shown on the inspection sheet beside the cost.

## Rule changes

- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: Each work item shows its state (waiting for answers, in progress, cleared, inspection lapsed) on one line.
  to: Each work item shows one state on one line: waiting for answers, inspection lapsed, in progress or cleared, and, for work that has no inspection to clear, finished or asleep.
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: 작업마다 상태(질문 대기, 진행 중, 합격, 효력을 잃음)가 한 줄로 보입니다.
  to: 작업마다 상태 하나가 한 줄로 보입니다. 질문 대기, 효력을 잃음, 진행 중, 합격 가운데 하나이고, 합격시킬 검수가 없는 작업이면 끝남이나 잠듦입니다.
- add
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  to: **A work item's line takes one state by one rule, and the daemon sends it.** A wait for the person comes first, from any source, then work from any source, then what the branch gives, then a pane that finished. The line waits for the person ("Needs you") where it is parked with a question, where its request's batch is ready with a question open, its own or another work item's, where its chain stopped, where its branch took another work item's unmerged commit, and where its pane waits. It is in progress ("Working") where its chain runs a stage or stands between two, where a pane runs a stage of its chain, where its request waits for a work item of it to be framed, and where its pane works. Then its inspection lapsed ("Inspection lapsed") where the inspection its head holds lapsed and its pull request has not merged; it is in progress while its pull request's checks run, and waits where one failed; it is finished where the pull request merged or closed; it is cleared ("Cleared") where the inspection holds at the head; and it is finished where its route takes no inspection and its rounds hold, and where its pane finished its turn. Otherwise it is asleep. A stage waiting for the machine is in progress, and its line says so. A decision made without asking, a heavy decision, a question carried to the person and a step left for the person change no state, and the line marks them in every state. Only an inspection gives cleared, so a route that takes no inspector and a direct work item never show it. The inbox groups its lines by state in the order Needs you, Inspection lapsed, Working, Cleared, Finished, Asleep, ⇧J and ⇧K move to the next and the previous state, and the bell counts the lines that need the person or whose inspection lapsed. The summary counts each changed work item once, as cleared or lapsed where that happened since the look and otherwise by its state. The daemon composes the state from the panes' events, the chain, the records and git, never from what a terminal prints, and sends it as a neutral value that every client reads alike.
    check: apps/desktop/test/line-state.test.ts apps/desktop/test/daemon-inbox.test.ts apps/desktop/test/view-lists.test.ts apps/desktop/test/view-summary.test.ts
- add
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  to: **작업의 줄은 규칙 하나로 상태 하나를 얻고, 그 상태는 데몬이 보냅니다.** 어느 쪽에서 오든 사람을 기다리는 것이 먼저이고, 그다음은 어느 쪽에서 오든 일하는 것, 그다음은 브랜치가 주는 것, 그다음은 턴을 끝낸 칸입니다. 줄은 질문으로 세워져 있을 때, 요청의 묶음이 준비되었고 질문이 열려 있을 때(제 것이든 다른 작업의 것이든), 체인이 멈췄을 때, 브랜치가 다른 작업의 머지되지 않은 커밋을 가져왔을 때, 칸이 기다릴 때 사람을 기다립니다("Needs you"). 체인이 단계를 돌리거나 두 단계 사이에 있을 때, 칸이 체인의 단계를 돌릴 때, 요청이 그 작업 하나가 설계되기를 기다릴 때, 칸이 일할 때 진행 중입니다("Working"). 그다음으로, head의 검수가 효력을 잃었고 PR이 머지되지 않았으면 효력을 잃음입니다("Inspection lapsed"). PR의 검사가 도는 동안은 진행 중이고, 검사 하나가 실패하면 기다립니다. PR이 머지되거나 닫혔으면 끝남입니다. head에서 검수가 유지되면 합격입니다("Cleared"). 경로가 검수를 거치지 않고 회차가 유지되면, 그리고 칸이 턴을 끝냈으면 끝남입니다. 그 밖에는 잠듦입니다. 컴퓨터 차례를 기다리는 단계는 진행 중이고, 줄이 그렇게 말합니다. 묻지 않고 내린 결정, 무거운 결정, 사람에게 넘긴 질문, 사람의 몫으로 남긴 단계는 상태를 바꾸지 않고, 줄은 어느 상태에서든 그것을 표시합니다. 합격은 검수에서만 나오므로, 검수자를 거치지 않는 경로와 직접 경로의 작업은 합격을 보이지 않습니다. 작업함은 줄을 상태별로 Needs you, Inspection lapsed, Working, Cleared, Finished, Asleep의 순서로 묶고, ⇧J와 ⇧K는 다음 상태와 앞 상태로 옮기며, 종은 사람이 필요한 줄과 검수가 효력을 잃은 줄을 셉니다. 요약 화면은 바뀐 작업 하나를 한 번씩 세는데, 마지막으로 본 뒤에 합격했거나 효력을 잃었으면 그것으로, 아니면 지금 상태로 셉니다. 데몬은 칸의 이벤트, 체인, 기록, git으로 상태를 짓고 터미널이 찍는 것에서는 짓지 않으며, 그 상태를 중립적인 값으로 보내 모든 클라이언트가 똑같이 읽게 합니다.
    check: apps/desktop/test/line-state.test.ts apps/desktop/test/daemon-inbox.test.ts apps/desktop/test/view-lists.test.ts apps/desktop/test/view-summary.test.ts
- add
  file: docs/architecture.md
  section: Overall layout
  to: - **A work item's line state is one value the daemon composes and sends.** `apps/desktop/src/shared/line-state.ts` holds the rule [Foundation](product.md#foundation-the-inbox-the-owl-chain-and-the-inspection-sheet-with-terminals-on-call) states. The daemon runs it where it makes the lists of each `ready` and `inbox`, and keeps its value in the look; a client runs it only on a work item that carries none, from a daemon of an earlier build or a look an earlier build wrote. So the screen, the phone and the summary read one rule, and none reads a terminal's output.
    check: apps/desktop/test/line-state.test.ts apps/desktop/test/daemon-inbox.test.ts apps/desktop/test/last-look.test.ts
- add
  file: docs/architecture.ko.md
  section: 전체 구성
  to: - **작업의 줄 상태는 데몬이 지어 보내는 값 하나입니다.** 규칙은 `apps/desktop/src/shared/line-state.ts`에 있고, [바탕](product.ko.md#바탕-작업함-owl-chain-검수-시트-그리고-불러-쓰는-터미널)이 그 규칙을 말합니다. 데몬은 `ready`와 `inbox`마다 목록을 만드는 자리에서 그것을 돌리고, 그 값을 마지막으로 본 기록에 남깁니다. 클라이언트는 상태를 담지 않은 작업, 곧 더 이른 빌드의 데몬이 보낸 작업이나 더 이른 빌드가 쓴 마지막으로 본 기록에서만 규칙을 돌립니다. 그래서 화면, 휴대폰, 요약 화면이 한 규칙을 읽고, 어느 것도 터미널 출력을 읽지 않습니다.
    check: apps/desktop/test/line-state.test.ts apps/desktop/test/daemon-inbox.test.ts apps/desktop/test/last-look.test.ts
- change
  file: docs/design.md
  section: The voice of the window's words
  from: The four states are "Needs you", "Working", "Finished" and "Asleep", and the window names a state by those words wherever it names one.
  to: The six states are "Needs you", "Inspection lapsed", "Working", "Cleared", "Finished" and "Asleep", in that order, and the window names a state by those words wherever it names one.
- change
  file: docs/design.ko.md
  section: 창의 문구가 가진 말투
  from: 네 상태는 "Needs you", "Working", "Finished", "Asleep"이고, 창은 상태를 부르는 모든 곳에서 이 낱말로 부릅니다.
  to: 여섯 상태는 차례대로 "Needs you", "Inspection lapsed", "Working", "Cleared", "Finished", "Asleep"이고, 창은 상태를 부르는 모든 곳에서 이 낱말로 부릅니다.
- change
  file: docs/design.md
  section: Components and their states
  from: | A state's mark | The theme's shapes for the state, in the state's colour, 16px wide.
  to: | A state's mark | The theme's shapes for the state, in the state's colour, 16px wide. "Inspection lapsed" draws the mark of a work item that needs the person, and "Cleared" the finished mark; the inspection's place, parted or lit, tells each from the state whose mark it shares, on a line, on a sidebar's item, and in the preview's and the view's own place of the inspection.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: | 상태 표시 | 그 상태에 대한 테마의 형태를 상태의 색으로, 16px 너비로 그립니다.
  to: | 상태 표시 | 그 상태에 대한 테마의 형태를 상태의 색으로, 16px 너비로 그립니다. "Inspection lapsed"는 사람이 필요한 작업의 표시를, "Cleared"는 끝난 표시를 그립니다. 같은 표시를 쓰는 상태와는 갈라지거나 밝혀진 검수 자리가 구별해 주며, 그 자리는 줄, 사이드바의 항목, 미리 보기와 작업 화면의 검수 자리에 섭니다.
- change
  file: docs/design.md
  section: Components and their states
  from: | An item of the sidebar | No ground and `--radius-line`.
  to: | An item of the sidebar | No ground and `--radius-line`. Where its work item's line is "Cleared" or "Inspection lapsed", the item ends in the inspection's place, drawn as on a line.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: | 사이드바의 항목 | 바탕이 없고 `--radius-line`입니다.
  to: | 사이드바의 항목 | 바탕이 없고 `--radius-line`입니다. 작업의 줄이 "Cleared"이거나 "Inspection lapsed"이면, 항목은 줄에서처럼 그린 검수 자리로 끝납니다.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The window's own composition of a line's state | `apps/desktop/src/renderer/view/line.ts#inboxLine`, its `state` | `apps/desktop/src/shared/line-state.ts`, read through `WorkItem.state` (H1, *Scope* items 1 and 2) |
| The test of whether something says more than the branch, with its two calls and the two docstrings that cite it | `apps/desktop/src/renderer/view/line.ts#saysMoreThanTheBranch`, and its calls and citations in `#pullRequestLine` and `#inspectionLine` | the order of H1, which states the same precedence once |
| The comment that leaves the reviewed line's state to this work | `apps/desktop/src/renderer/view/line.ts#inspectionLine`, the words "until the inbox's states say more (#56)" | H1's row 19 |
| The window's own count of a line's age | `apps/desktop/src/renderer/view/line.ts#lineSince` | H1's `since` |
| The window's second statement of the pull request's rows, 13 to 16 and 18, and its own test of whether the pull request gives the line its state | `apps/desktop/src/renderer/view/line.ts#pullRequestSays`, its `state`, and `apps/desktop/src/renderer/view/line.ts#pullRequestLine` | the reading of a pull request in `apps/desktop/src/shared/line-state.ts`, which the rule's rows and the pull request's notifications both read; `pullRequestSays` keeps the words |
| *Foundation*'s list of four states, and the voice's four state words | `docs/product.md` and `docs/product.ko.md` *Foundation*; `docs/design.md` and `docs/design.ko.md` *The voice of the window's words* | `## Rule changes` |

**What this work adds as a mechanism, and what goes for it.** It adds a rule and one protocol field that carries its value. What goes is the window's own composition of the same state and its own count of the age, so the rule stands once, as it stood once before, now where every client reads it. It adds no gate, check, hook or label.

Framed 2026-12-03 by framer, before the build.
