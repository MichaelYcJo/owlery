# Design: the inbox tells each work item's state on one line (#56), and the view's commits show why (#426)

## Grounding

The tree as read at `2bd45770`, this work item's routing commit on `5467eda3` of `release/v0.3.0`. This work stands on works that had not merged when it was read. Each was read with `git show origin/<branch>:<path>` after `git fetch --all --prune` on 2026-11-29 at about 04:20Z, and none was checked out: #50 at `52414156` (`origin/feat/50-a-work-item-starts-from-a-github-issue`, built, round 2 closed), #51 at `b1a05297` (`origin/feat/51-the-orchestrator-judges-a-work-items-route`, its frame `1795922958-the-orchestrator-judges-a-work-items-route`), #52 at `d10501be` (`origin/feat/52-a-role-session-frames-the-work`, its frame `1795922966-a-role-session-frames-the-work`), #53 at `fe451dda` (`origin/feat/53-the-questions-of-a-work-item-have-a-screen`, its frame `1795922973-the-questions-of-a-work-item-have-a-screen`), #54 at `8018372a` (`origin/feat/54-a-role-session-builds-what-the-design-says`, its frame `1795924369-a-role-session-builds-what-the-design-says`), #55 at `9db7925f` (`origin/feat/55-the-daemon-runs-design-and-implementation-before-review`, its frame `1795924378-the-daemon-runs-design-and-implementation-before-review`) and #222 at `aadcfd0a` (`origin/fix/222-the-approval-line-draws-the-route`, its frame `1795920321-fix-222-the-approval-line-draws-the-route`). Apart from #50, each of those branches holds its frame alone. A coordinate that names a unit one of them adds is that work's frame at that commit, and says whose. Every other coordinate is `2bd45770`.

| Policy clause | What it fixes for this work |
|---|---|
| `gh issue view 56 --json title,body,comments,labels,milestone` (executed) | No comment. The two re-triage sections hold over the text above them. *Done when*: every line shows exactly one state, and the list is read and moved through by state; the person's waits (the batch of #53, a park on what only the person can give, a stopped stage) are each named on the line, and a question decided without asking leaves the line `in progress`; `in progress` names the running stage, and the approval line follows the route #222 builds, with no place added here; a work item with a pane and a running chain shows one state by a stated rule, written into `docs/product.md`; the summary counts work items by these states; the states travel in the protocol as neutral values, guessed from no terminal output. Added: a route with no inspector, a direct work item, and a work item queued under the cap on agents each show a state by a rule this frame states and `docs/product.md` *Foundation* holds; neither of the first two ever shows `cleared`, and the line of a route that took no inspector says so in #371's words. |
| `gh issue view 426 --json title,body,comments,milestone,state` (executed), and the orchestrator's message of 2026-11-29 (read: the owner moved #426 into milestone 3 that day and this work takes it; the move itself was not opened, so it is the orchestrator's finding) | *Done when*: the view's commits mark the commit each round read, the commit the inspection names, and, where the inspection lapsed, the first commit after it that changed more than the closing records; a case and a screenshot in every theme hold it. The orchestrator asks that #56 and #426 be framed as one design: the line says the state, and the view's commits say why the work item stands there. |
| `gh issue view 22`, `gh issue view 27` (executed) | Both are closed. #22's comment: the summary can say a work item moved from review to its inspection, read from the chain state the approval line draws. #27 built the choices a waiting line shows, read from the hook's payload. Neither leaves anything open for this work. |
| `gh issue view 371 --json body,milestone` (executed) | Open, in milestone 3, with no branch on `origin` at the fetch. "Which of the inbox's four states that line shows is #56's rule." Its words for a route with no inspector are not written yet. The line today says `view.ts:571#REVIEWED_LINE`, "Reviewed: the route takes no inspection". |
| The owner's rule of 2026-11-29, as #55's issue body and #55's `frame/design.md` *Grounding* quote it (read at `9db7925f`) | Past the batch at the outset no decision stops the work. A heavy decision is marked on the line. An action that leaves the machine is left to the person as a step, and the work goes on to its pull request. So what the person owes, as the line tells it, is the batch's answers, a heavy decision to read, a step to take and a merge. |
| `docs/design.md` *Principles* 3 and 4 (read, with the whole document) | 3: each theme has one way to say a work item needs the person, and it is spent on nothing else. 4: a state is said by a shape, a colour and words, and no two states are told apart by colour alone. So every state in which the person owes an act draws the wait's mark in the signal, and two states that share a mark and a colour differ by another shape and by their words. |
| `docs/design.md` principles 1 and 8, *The voice of the window's words* (read) | 1: red stands on the inspection's mark alone, and the owl is drawn where an inspection's mark is. 8: the pull request that draws a form writes its row in both editions and leaves none to the settle. Voice: "A state is two words at most. The four states are "Needs you", "Working", "Finished" and "Asleep"", and a counting sentence puts the words after the count. |
| `docs/design.md` *Components and their states*, rows *A line of the inbox*, *A row of a list of records*, *A state's mark*, *The inspection's place* and *The approval line*; *A pull request that changes the window carries its screenshots* (read) | A line holds a state's mark, a second row of text and parts, and ends in the inspection's place: blank, lit where cleared at the head, parted where lapsed. A route with no inspection keeps the place blank and says `REVIEWED_LINE`. A commit is a row of a list of records. Every view a pull request changes is shot in every theme that draws it differently. |
| `docs/product.md` *Foundation* (read) | "Each work item shows its state (waiting for answers, in progress, cleared, inspection lapsed) on one line." A lapsed inspection makes the line wait and raises a notification. A line names the stage that runs, and a line that waits on a question or on its pane keeps saying so while a stage runs. |
| `docs/product.ko.md`, `docs/design.ko.md` and `docs/architecture.ko.md`, the same sections (read) | The Korean editions hold the same sentences: the four states as 질문 대기, 진행 중, 합격, 효력을 잃음 (`product.ko.md:22`) and the voice line at `design.ko.md:499`. |
| `docs/architecture.md` *Overall layout* (read) | "Agent state is judged from events, never guessed from what the terminal screen prints." The screen and the phone use one protocol. |
| `docs/testing.md` *The layers* and *The runs of a work item* (read) | A file names the lightest layer its cases need on its first line. A phase runs the files it changed and the files that read them, a unit file as `node scripts/test-in-electron.mjs test/<file>` and a built-app file as `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`, and the built-app files once at its end where it changed what the app is built from. The whole suite is the broad gate's. |
| `apps/desktop/src/renderer/view.ts:273#inboxLine`, `:301#lineSince`, `:194#saysMoreThanTheBranch`, `:208#pullRequestLine`, `:226#inspectionLine`, `:241#branchLine`, `:181#pullRequestSays`, `:331#STATES_BY_URGENCY`, `:339#STATE_IN_SENTENCE`, `:354#stateHeading`, `:371#inboxGroups`, `:1443#StateFilter`, `:1446#filterChoices`, `:1474#matchWorkItems`, `:1539#STATE_IN_CHANGE`, `:1605#changeOf`, `:1702#summarySentence`, `:1719#bellSays`, `:2023#lineText`, `:2108#commitLines`, `:2208#moveSelection`, `:2228#inboxKey` (read) | The window composes the line's state itself, as an `AgentState` or null, from the record's open questions, the chain's state, the newest live pane of a kind that reports state, the pull request and the inspection. A lapsed inspection waits; a cleared one, a merged pull request and a pane that finished take `finished`. The groups, the sentence, the filter and the bell count the three values and null, in the order waiting, working, finished, then Asleep. The comment of `inspectionLine` leaves the reviewed line's state "until the inbox's states say more (#56)". No key moves between groups. |
| `apps/desktop/src/shared/protocol.ts:24#AgentState`, `:370#WorkItem`, `:630#Chain`, `:646#Recorded`, `:658#Inspection`, `:714#Look`, `:814#BackRound`, `:840#BackRecords`, and the `inbox` message at `:1103` (read) | The protocol carries each pane's `AgentState`, the chain's state and stages, the inspection's state and its cleared commit, and no state of the line. A look is the client's copy of the work items and the sessions. `BackRecords`, which the view asks with `readBackRecords`, holds each round's `target` and `lapsedBy`, the first commit after the cleared one that changed more than the closing records. |
| `apps/desktop/src/daemon/daemon.ts:4601#broadcastInbox`, with its comment "Every change of a pane's `alive` or `state` ends here." (read) | Every change of a pane's state already sends the whole of the work items, so a state the daemon composes there reaches the window at no cost of messages. |
| `apps/desktop/src/daemon/inspection-sheet-records.ts:95#lapsedByOf`, `:112#backRecords` (read) | The daemon already reads, for the sheet, each round's target and the commit that lapsed the inspection. #426 needs no new read of git. |
| `apps/desktop/src/renderer/shared.ts:428`, the section "Commits" (read) | The preview and the view draw the same commit rows from `commitLines`: a mark of a commit gained since the look, the hash, the subject, the counts and the age. |
| `apps/desktop/src/renderer/view.ts:606#hasBack`, `:627#backKey` (read) | The view asks the back's records where the work item holds an inspection, a round or a chain, and asks again when they change. So wherever a round, an inspection or a lapse exists to mark, the view holds the records that name them. |
| #53's `frame/design.md` *Scope* items 4, 6 and 7, *Data & interfaces* `shared/batch.ts`, *Out* (read at `fe451dda`) | `requestBatch(workItems, request)` gives a request's work items, those still framing, the open questions and `ready`; the daemon and the window call it, so both read one rule. A line whose ready request holds an open question of its own batch says "Waiting for answers (N questions)", one whose request's open questions are another's says "Waiting for its request's answers", and one whose request is not ready says "Its request is still being framed" and takes its state from what else the line reads. `parkedWith` reads only the questions that park. *Out* leaves the four states to #56. |
| #55's `frame/design.md` *Scope* items 4, 8, 9, 10 and 11, *The words*, *Out* (read at `9db7925f`) | A hand-over's chain rests `parked` with `requestFramingSays` or `requestWaitsSays`; no ruling parks after the batch; a cut stage starts again from the records after the daemon starts. The line's decision mark names "1 heavy" and "1 step for you" before the decided count, and `mergeOwed` holds a delegated merge with `heavyUnreadSays` while either is unread. *Out*: "The inbox's four states (#56)". |
| #54's and #52's `frame/design.md` *Scope* item 1 and item 13 (read at `8018372a` and `d10501be`) | `view.ts#STAGES` gains `build` ("Crafter, phase N") and `frame` ("Framer, frame"). The line's words for a running stage come from that table, typed over every kind, so this work adds no row to it. |
| #51's `frame/design.md` *Scope* item 6 (read at `b1a05297`) | `CHAIN_STAGE_KINDS` gains `route`; after a creation from an issue the chain rests with `routeJudgedSays`. |
| #222's `frame/design.md` *Scope* items 1 to 4 (read at `aadcfd0a`) | `ROUTE_PLACES` and `approvalRoute`; the approval line holds the places its route runs; the direct route draws none. This work adds no place to it, as #56's re-triage says. |
`git grep -n -F <pattern> HEAD -- . ':!agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line'` at `2bd45770`, for `saysMoreThanTheBranch` and for `inbox's states say more`, and the two together as phase 1 runs them, `git grep -n -F -e saysMoreThanTheBranch -e "inbox's states say more" -- . ':!agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line'` (executed) | `saysMoreThanTheBranch` prints five lines, `view.ts:194`, `:203`, `:210`, `:217` and `:228`; the second pattern prints `view.ts:222`. *Removes* names each: the function and the comments that cite it go, and so does the comment that waits on this work. |
| The same search for `The four states are`, `네 상태는`, `waiting for answers, in progress, cleared, inspection lapsed` and `질문 대기, 진행 중, 합격, 효력을 잃음` (executed) | `docs/design.md:499` and `docs/design.ko.md:499`, which this pull request rewrites (principle 8); `docs/product.md:22` and `docs/product.ko.md:22`, which `## Rule changes` changes for the settle; and `docs/roadmap.md:23` with `docs/roadmap.ko.md:23`, milestone 3's row, which names the inbox's states as the milestone's purpose and stays true. So only the first two patterns are a phase's search. |
| `ls docs/README.md` (executed) | It does not stand. `skills/settle/rule-changes.md` picks each `file:` from that index, so each `file:` below is the document's path as it stands. The orchestrator answers whether an index is owed. |
| `agentory/follow-up.md` (executed: `ls agentory`) | It does not stand. |
| Probes | None ran. Each question here is what code at a named commit does or what a frame at a named commit says, and reading settled it. No library's API is in question, and no bug's cause: the defect is the window's composition of a state from parts that disagree, which `inboxLine` shows. Nothing in the tree composes a line's state outside `view.ts`: `git grep -n -E 'line\.state|inboxLine\(' -- apps/desktop/src` (executed) prints hits under `src/renderer/` alone. |

### The flow, against the tools of every day

A developer hands three issues over before lunch and comes back an hour later. In GitHub they would open the pull request list and read each row's badge: draft, checks running, changes requested, approved. A badge is one word per row, and the list is sorted by what needs them. Owlery's inbox is that list. Each line says one state in two words at most, with its mark: "Needs you" with the batch's count of questions, "Working" with "Crafter, phase 2", "Cleared" with the lit inspection's mark and "Ready to merge". They press ⇧J to jump to the next state, as a mail client jumps to the next label, and Enter opens the work item. In its view the commit list reads like `git log --oneline` with tags: "Round 1" beside the commit the first review read, the inspection's mark beside the commit it cleared, and "Lapsed the inspection" beside the commit that moved past it. That answers "why does this say lapsed?" without opening a record.

## Scope

### In

1. **One rule gives each work item one state, and the daemon sends it.** A new module, `apps/desktop/src/shared/line-state.ts`, holds `lineStateOf` (*Data & interfaces*), a pure function of a work item, the work items beside it, the sessions and the pane kinds. It reads the first of the moments below that holds, in this order, so a pane and a chain that disagree give one state by a stated rule (Done when 4):
   1. `waiting`, `batch`: the work item's request is ready and holds an open question of the work item's own batch (#53's `requestBatch`).
   2. `waiting`, `request`: the request is ready and its open questions are another work item's.
   3. `waiting`, `park`: the record holds an open question that parks (#53's `parkedWith`).
   4. `waiting`, `stopped`: the chain stopped.
   5. `waiting`, `pane`: the newest live pane of a kind that reports state waits.
   6. `working`, `stage`: the chain runs and its newest stage works, a stage queued under the cap on agents among them.
   7. `working`, `between`: the chain runs and no stage works.
   8. `working`, `framing`: the chain rests `parked` and its request is not ready, since another work item of it is still being framed.
   9. `working`, `pane-stage`: a pane's chain command handed a stage (`WorkItem.paneStage`).
   10. `working`, `pane`: that pane works.
   11. `lapsed`: the inspection at the branch's head lapsed and the pull request did not merge.
   12. `working`, `checks`: the pull request is open and its checks run.
   13. `waiting`, `check`: the pull request is open and a check failed.
   14. `finished`, `pull-request`: the pull request merged or closed, so the work left the person's hands, as a merged pull request finishes a line today.
   15. `cleared`: the inspection is cleared at the head.
   16. `finished`, `reviewed`: the route takes no inspection and its rounds hold at the head (`WorkItem.reviewed`).
   17. `finished`, `pane`: that pane finished its turn.
   18. Otherwise no state: the window's Asleep.

   `Daemon#lists` fills `WorkItem.state` with it for every work item it sends, the archived among them, at each `inbox` and `ready`. The window reads `WorkItem.state`, and calls the same function only where a daemon of an earlier build sends none and for a look whose copies hold none. So the protocol carries the state as a neutral value, and the phone of a later release reads the same one (Done when 6). Every input is an event, a record, the chain or git, and none is a terminal's output.
2. **The line takes six values, the four of *Foundation* among them.** `waiting` is "Needs you", `lapsed` is "Inspection lapsed", `working` is "Working", `cleared` is "Cleared", `finished` is "Finished", and none is "Asleep". *Foundation*'s waiting for answers, inspection lapsed, in progress and cleared are the first four. Finished and Asleep are the states of a work item that has no inspection to clear: a route with no inspector, a direct work item, a pane a person drives with no chain. A direct work item writes no records, so it holds no inspection and never shows `cleared`. A route with no inspector rests at `reviewed` and shows `finished` with `REVIEWED_LINE` (Done when 7). A stage queued under the cap shows `working` with "Waiting for the machine (N ahead)", as `lineText` already words it. A question decided without asking moves nothing in the order above, so the line stays where its chain puts it, and the decision shows as the count on the second row (#157).
3. **Each state is said by a shape, a colour and words (principles 3 and 4).** `waiting` and `lapsed` take the wait's mark in the signal, since each needs the person. They differ by the inspection's place, blank against parted, and by their words. `cleared` and `finished` take the finished mark. They differ by the inspection's place, lit against blank, and by their words. `working` takes the working mark, and no state but Asleep takes the asleep mark. No token, shape or colour is added.
4. **The inbox is read and moved through by state (Done when 1).** The groups, the inbox's sentence and the filter's choices follow the order Needs you, Inspection lapsed, Working, Cleared, Finished, Asleep. That keeps today's order of waiting, working and finished, and puts each new state after the one it was cut from. The sentence counts as "1 needs you, 1 inspection lapsed, 2 working, 2 cleared". The bell counts the group "Needs you", whose words it says. ⇧J and ⇧K move the selection to the first line of the next and the previous group, stopping at the ends. `inboxKey` reads Shift for these two keys alone, and the screen's hint says "⇧J ⇧K move to the next state".
5. **The line names each moment the person owes an act, and each moment of the work (Done when 2 and 3).** The second row says: for `batch` and `request`, #53's words; for `park`, the first question; for `stopped`, the chain's sentence; for `pane`, the pane's question or its state's words; for `check`, "Check failed: <name>"; for `stage`, the stage in short from `STAGES`, which #51, #52 and #54 extend; for `between`, nothing of its own, so the parts after it in `lineText` speak; for `framing`, "Its request is still being framed"; for `lapsed`, "Inspection lapsed". A heavy decision to read and a step to take are #55's "1 heavy" and "1 step for you" on the same row, in every state. A merge the person owes is said on the `cleared` line: "Ready to merge" where the pull request is open, its checks passed or it has none, and `PullRequest.held` is absent; "Merge held" where `held` holds a sentence, which the view shows whole; and "Cleared", as today, where the work item has no pull request. On a cleared line those words replace `pullRequestSays`' "Checks passed" and "Pull request open". A `finished` line keeps `pullRequestSays`' words, "Merged" and "Closed" among them.
6. **The age counts from the moment the state began.** `LineState.since` is `lineSince`'s time, moved into the rule: the earliest open question's time for `batch`, `request` and `park`, the chain's `since` for `stopped`, the stage's start for `stage`, the pane's `stateSince` for each `pane`, and null for `between`, `framing`, `pane-stage` and the states the branch gives, whose time the daemon does not keep.
7. **The summary counts by these states (Done when 5).** Its sentence keeps counting first the inspections cleared and lapsed since the look, then each other changed work item once, by its state in the inbox's order. `STATE_IN_CHANGE` gains "Inspection lapsed.", "Cleared." and "Finished." beside today's three. A work item changed where its state's value differs between the look and now, read from `WorkItem.state` on both sides, and through `lineStateOf` on a side that holds none.
8. **The view's commits say which commit each round read, which one the inspection names, and which one lapsed it (#426).** `view.ts#commitMarks` (*Data & interfaces*) reads the view's `BackRecords` and the work item's inspection. In the view's "Commits", a commit row gains after its subject: "Round N" for each round whose `target:` names it; the inspection's place at `--icon`, lit or parted as on the line, with "Inspected", on the commit the inspection names; and "Lapsed the inspection" on `lapsedBy`'s commit. A marked commit the list does not hold, as one past its 20 newest, is named in one sentence under the list, as "Not in the list: round 1 at 3f2a9c1." A pointer is told each mark whole: "Round 1 of the review read this commit.", "The inspection cleared this commit." and "This commit changed more than the closing records after the inspection cleared 3f2a9c1, so the inspection lapsed." The preview's commits stay as they are, since the preview holds no back records.
9. **The documents.** In this pull request, as principle 8 asks and as `docs/design.md`'s first paragraph asks of a window that differs from it, `docs/design.md` and `docs/design.ko.md` change: *The voice of the window's words*, the line on a state's words; *Components and their states*, the rows *A line of the inbox* (the states, what the second row says for each, ⇧J ⇧K), *A row of a list of records* (the commit's marks) and *The sidebar's head* where the bell counts; and *A pull request that changes the window carries its screenshots* (*Scope* item 10). `docs/product.md` and `docs/architecture.md` with their Korean editions change through `## Rule changes`.
10. **Screenshots in every theme.** The scene already holds a work item in each state, and the inbox's shot shows the new groups. The lapsed work item's records hold a round, the inspection and the commit after them, so the run adds the view `lapsed-commits`: that work item's view, its right column scrolled until "Commits" stands last. *A pull request that changes the window carries its screenshots* adds it in both editions. The run is `OWLERY_SCREENSHOT_THEMES=all pnpm run screenshots`.
11. **The cases**, as *User scenarios & acceptance* lists, each shown red as contract rule 15 asks.

### Out, and why

- **A place of the approval line**: #222 draws the places its route runs, and #56's re-triage adds none here.
- **#371's words for a route with no inspector**: #371 holds no branch. The line says `REVIEWED_LINE`, and #371 changes that one constant.
- **The batch, its screen and its words (#53), the hand-over's chain and its holds (#55), the stages' names (#51, #52, #54)**: this work reads their values and orders them in one rule.
- **The preview's commit marks**: the preview asks no back records, and asking them for each selected line would add a read of git at each move of the selection.
- **A notification of a state change while no window runs**: #55's *What the daemon could do beyond the issue* item 5 holds it.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| 1. Each arm of the rule (Done when 1, 2, 3) | Given one work item for each of *Scope* item 1's eighteen moments, when `lineStateOf` reads it, then it gives that moment's `is`, `why` and `since` | `apps/desktop/test/line-state.test.ts` (logic, new), one call per arm |
| 2. A pane and a chain that disagree (Done when 4) | Given a chain that runs a stage and a pane that waits, then `waiting`, `pane`; given the same chain and a pane that finished, then `working`, `stage`; given a stopped chain and a working pane, then `waiting`, `stopped`; given a cleared inspection and a working pane, then `working`, `pane` | `line-state.test.ts` |
| 3. The routes that never clear, and the queue (Done when 7) | Given `route` `review` with `reviewed` set, then `finished`, `reviewed`, and the line says `REVIEWED_LINE`; given a direct work item whose pane finished, then `finished`, `pane`; given a stage queued under the cap, then `working`, `stage`, and the line says "Waiting for the machine (1 ahead)" | `line-state.test.ts`; `apps/desktop/test/view.test.ts` (logic) for the words |
| 4. The batch and the request | Given a request of two work items, one still framing and one framed with a question open, then the first shows `working`, `stage` and the second `working`, `framing`; once both are framed, `waiting`, `batch` for the one that holds the question and `waiting`, `request` for the other | `line-state.test.ts` |
| 5. The daemon sends the state (Done when 6) | Given a daemon with a work item whose pane waits, when a client says hello and then the pane's hook reports work, then `ready` carries `state` `waiting`, `pane`, and the next `inbox` carries `working`, `pane` | `apps/desktop/test/daemon-inbox.test.ts` (pty), one case |
| 6. An earlier daemon and an earlier look | Given a work item with no `state`, then the window's line takes `lineStateOf`'s value; given a look whose copies hold none, then the summary compares through `lineStateOf` | `view.test.ts`; `apps/desktop/test/last-look.test.ts` (logic) |
| 7. Groups, sentence, filter and bell | Given six work items, one in each state, then `inboxGroups` gives six groups in *Scope* item 4's order with their headings, `inboxSummary` gives "1 needs you, 1 inspection lapsed, 1 working, 1 cleared, 1 finished", `filterChoices` holds each heading, and `bellSays` counts one | `view.test.ts` |
| 8. Moving by state | Given the six groups, when ⇧J is pressed on the first line, then the selection is the first line of "Inspection lapsed"; ⇧K there goes back; ⇧J in the last group stays; J and K still move one line; a modifier other than Shift is still refused | `view.test.ts`, calls of `inboxKey` and `moveToGroup` |
| 9. What a cleared line owes | Given a cleared work item with an open pull request whose checks passed and no `held`, then "Ready to merge"; with `held`, then "Merge held"; with no pull request, then "Cleared"; once it merged, then `finished`, `pull-request` and "Merged" | `view.test.ts`, calls of `lineText` |
| 10. The summary (Done when 5) | Given a look and three changed work items, one whose inspection cleared since the look, one whose state went from `waiting` to `working`, and one now `finished`, then the sentence reads "1 cleared, 1 working, 1 finished", each counted once | `view.test.ts`, calls of `summarySentence` |
| 11. The commit marks (#426) | Given back records of two rounds whose targets are two listed commits, an inspection cleared at the second, and `lapsedBy` naming a later listed commit, then `commitMarks` gives "Round 1" on the first, "Round 2" with "Inspected" on the second, and "Lapsed the inspection" on the third; given a round's target the list does not hold, then the foot names it; given no back records, no marks | `view.test.ts` |
| 12. The marks in the built app | Given the sheet's file's first work item, cleared after two rounds and lapsed by a later commit, when its view is open, then its commit rows carry "Round 1", "Round 2", the inspection's mark with "Inspected", and "Lapsed the inspection", each telling a pointer its sentence | `apps/desktop/test/inspection-sheet-view.test.ts` (app) |
| 13. The line in the built app | Given the inbox of the same file, whose work items hold a lapsed inspection and none, then the lapsed ones stand under "Inspection lapsed" with the wait's mark and the parted inspection's place, the other under its own group, and ⇧J moves the selection between the groups | `inspection-sheet-view.test.ts` (app), or the built-app file the phase finds whose scene holds a cleared and a lapsed line |
| 14. Screenshots in every theme | Given `OWLERY_SCREENSHOT_THEMES=all pnpm run screenshots`, then the inbox's shot shows the groups the scene's work items fall in, and `lapsed-commits` shows the three marks, in each theme and appearance; each shot is read against the rows of *Scope* item 9 | the run, from `apps/desktop`, alone on the machine; read at review |

## Data & interfaces

```ts
// apps/desktop/src/shared/protocol.ts
export const LINE_STATES = ["waiting", "lapsed", "working", "cleared", "finished"] as const;
export type LineStateName = (typeof LINE_STATES)[number];
export type LineWhy =
  | "batch" | "request" | "park" | "stopped" | "pane" | "check"        // waiting; "pane" also for working and finished
  | "stage" | "between" | "framing" | "pane-stage" | "checks"          // working
  | "lapsed" | "cleared" | "reviewed" | "pull-request";                // the states the branch gives
export interface LineState {
  /** The line's state, or null where nothing holds: the window's Asleep. */
  is: LineStateName | null;
  /** Which moment of `shared/line-state.ts#lineStateOf` gave it, or null with `is` null. */
  why: LineWhy | null;
  /** When the state began, by the daemon's clock, or null where the daemon keeps no time of it. */
  since: number | null;
}
// WorkItem gains: state?: LineState   // a daemon of an earlier build sends none, and a client calls lineStateOf

// apps/desktop/src/shared/line-state.ts
export function lineStateOf(workItem: WorkItem, world: { workItems: readonly WorkItem[]; sessions: readonly SessionInfo[]; paneKinds: readonly PaneKindInfo[] }): LineState;
export function lineSession(workItem: WorkItem, sessions: readonly SessionInfo[], paneKinds: readonly PaneKindInfo[]): SessionInfo | undefined; // moved from view.ts

// apps/desktop/src/renderer/view.ts
// InboxLine.state: LineStateName | null, read from WorkItem.state ?? lineStateOf(...)
// STATES_BY_URGENCY: readonly LineStateName[] = ["waiting", "lapsed", "working", "cleared", "finished"]
// StateFilter = "all" | LineStateName | "none" | "decided"
export function moveToGroup(groups: readonly { ids: readonly number[] }[], selected: number | undefined, key: "next-state" | "previous-state"): number | undefined;
// inboxKey also gives "next-state" and "previous-state", for ⇧J and ⇧K
export interface CommitMark { kind: "round" | "inspected" | "lapsed"; round?: number; inspection?: "cleared" | "lapsed"; says: string; title: string }
export function commitMarks(workItem: WorkItem, back: BackRecords | null): { byHash: Map<string, CommitMark[]>; missing: string | null };
```

A commit's hash in `WorkItem.commits` is the one git shortens, and a round's `target` or the inspection's commit is whole or as the record writes it, so a mark matches a row where either begins with the other.

### The words

| Where | Words |
|---|---|
| The groups' headings and the filter's choices | "Needs you", "Inspection lapsed", "Working", "Cleared", "Finished", "Asleep" |
| The inbox's sentence | "1 needs you", "2 need you", "1 inspection lapsed", "2 inspections lapsed", "2 working", "2 cleared", "2 finished" |
| A change's sentence | "Needs you.", "Inspection lapsed.", "Is working.", "Cleared.", "Finished.", "No agent is running." |
| A cleared line's second row | "Ready to merge", "Merge held", "Cleared" |
| The screen's hint | "⇧J ⇧K move to the next state" |
| A commit's marks | "Round 1", "Inspected", "Lapsed the inspection" |
| What a commit's mark tells a pointer | "Round 1 of the review read this commit.", "The inspection cleared this commit.", "This commit changed more than the closing records after the inspection cleared 3f2a9c1, so the inspection lapsed." |
| The foot of the commits | "Not in the list: round 1 at 3f2a9c1, the inspection at 9b1c2d3." |

## What the daemon could do beyond the issue

The daemon outlives the window and sees every work item, record, hook event, cost and check result on the machine. Taken into this work, being cheap and inside its scope:

- **It composes the line's state once for every client** (*Scope* item 1). It already sends the whole of the work items at each change of a pane's state, so the state costs no message, and the phone of a later release reads it with no rule of its own.
- **The commit marks reuse the records the daemon already reads for the sheet** (*Scope* item 8), so #426 adds no read of git.

Left for issues the orchestrator files:

1. **The age of a cleared or lapsed line.** The daemon could keep the time it first read an inspection cleared or lapsed at a head, so those lines carry an age as the waiting ones do. Today it stores no state of the inspection.
2. **A cleared line whose base moved.** `behindBase` is read already. A cleared work item behind its base lapses at a merge of the base, and its line could say so before the person merges.
3. **How long each work item waited for the person over its life**, from the times each line took and left `waiting`, summed on the inspection sheet beside the cost: the person's own wait, in their own numbers.
4. **What the person owes across the machine**: the summary could count the heavy decisions to read, the steps to take and the merges ready, over every work item, in one sentence.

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
  to: **A work item's line takes one state by one rule, which the daemon sends.** The first of these that holds gives it. It waits for the person ("Needs you") where its request's batch holds an open question, its own or another work item's, where its record holds a question that parks it, where its chain stopped, and where its pane waits. It is in progress ("Working") where its chain runs a stage, stands between two stages or waits for the other work items of its request to be framed, where a pane's chain command handed it a stage, and where its pane works. Its inspection lapsed where the inspection at its branch's head lapsed and its pull request did not merge. It is in progress while its pull request's checks run, and waits where one failed. It is finished where its pull request merged or closed. It is cleared where the inspection holds at the head. It is finished where its route takes no inspection and its rounds hold, and where its pane finished. Otherwise it is asleep. A stage waiting for the machine is in progress, and its line says so. A question decided without asking changes none of this, and a heavy decision and a step left for the person are marked on the line in every state. A cleared line says what the person owes next: "Ready to merge", or "Merge held" where Owlery holds a merge the person delegated. A direct work item writes no records and never shows cleared, and neither does a route that takes no inspection. The daemon composes the state from the panes' events, the chain, the records and git, and never from what a terminal prints, and sends it as a neutral value that the window and the phone read alike.
    check: apps/desktop/test/line-state.test.ts apps/desktop/test/daemon-inbox.test.ts apps/desktop/test/view.test.ts
- add
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  to: **작업의 줄은 규칙 하나로 상태 하나를 얻고, 그 상태는 데몬이 보냅니다.** 아래에서 먼저 맞는 것이 상태를 정합니다. 요청의 묶음에 열린 질문이 있으면(제 것이든 다른 작업의 것이든), 기록에 작업을 세우는 질문이 있으면, 체인이 멈췄으면, 칸이 기다리면 사람을 기다립니다("Needs you"). 체인이 단계를 돌리거나, 두 단계 사이에 있거나, 요청의 다른 작업이 설계되기를 기다리면, 칸의 체인 명령이 단계를 건넸으면, 칸이 일하면 진행 중입니다("Working"). 브랜치 head의 검수가 효력을 잃었고 PR이 머지되지 않았으면 효력을 잃음입니다. PR의 검사가 도는 동안은 진행 중이고, 검사 하나가 실패하면 기다립니다. PR이 머지되거나 닫혔으면 끝남입니다. head에서 검수가 합격해 있으면 합격입니다. 경로가 검수를 거치지 않고 회차가 head에서 유지되면, 칸이 턴을 끝냈으면 끝남입니다. 그 밖에는 잠듦입니다. 컴퓨터 차례를 기다리는 단계는 진행 중이고, 줄이 그렇게 말합니다. 묻지 않고 내린 결정은 이 가운데 어느 것도 바꾸지 않고, 무거운 결정과 사람의 몫으로 남긴 단계는 어느 상태에서든 줄에 표시됩니다. 합격한 줄은 사람이 다음에 할 일을 말합니다. "Ready to merge", 또는 사람이 맡긴 머지를 Owlery가 붙잡고 있으면 "Merge held"입니다. 직접 경로의 작업은 기록을 쓰지 않으므로 합격을 보이지 않고, 검수를 거치지 않는 경로도 마찬가지입니다. 데몬은 칸의 이벤트, 체인, 기록, git으로 상태를 짓고 터미널이 찍는 것에서는 짓지 않으며, 그 상태를 중립적인 값으로 보내 창과 휴대폰이 똑같이 읽게 합니다.
    check: apps/desktop/test/line-state.test.ts apps/desktop/test/daemon-inbox.test.ts apps/desktop/test/view.test.ts
- add
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  to: **A work item's view says which commit each round read, which commit the inspection names, and which commit lapsed it.** In the view's list of commits, a commit a round's record names carries that round's number, the commit the inspection names carries the inspection's mark, and, where the inspection lapsed, the first commit after it that changed more than the closing records says that it lapsed the inspection. A marked commit the list does not reach is named under it. The marks are read from the same records as the inspection sheet.
    check: apps/desktop/test/view.test.ts apps/desktop/test/inspection-sheet-view.test.ts
- add
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  to: **작업 화면은 회차마다 읽은 커밋, 검수가 가리키는 커밋, 검수의 효력을 잃게 한 커밋을 말합니다.** 작업 화면의 커밋 목록에서 회차의 기록이 가리키는 커밋에는 그 회차의 번호가, 검수가 가리키는 커밋에는 검수 표식이 붙습니다. 검수가 효력을 잃었으면, 그 뒤에 마감 기록보다 많은 것을 바꾼 첫 커밋에 검수의 효력을 잃게 했다는 말이 붙습니다. 표시된 커밋 가운데 목록이 닿지 않는 것은 목록 아래에 적습니다. 이 표시는 검수 시트와 같은 기록에서 읽습니다.
    check: apps/desktop/test/view.test.ts apps/desktop/test/inspection-sheet-view.test.ts
- add
  file: docs/architecture.md
  section: Overall layout
  to: **A work item's line state is one value the daemon composes and sends.** `apps/desktop/src/shared/line-state.ts` holds the rule. The daemon runs it at each list it sends, and the window runs it only for a daemon of an earlier build and for a look that holds no state, so the screen, the phone and the summary read one rule ([Foundation](product.md#foundation-the-inbox-the-owl-chain-and-the-inspection-sheet-with-terminals-on-call)). Its inputs are the panes' events, the chain, the records and git.
    check: apps/desktop/test/line-state.test.ts apps/desktop/test/daemon-inbox.test.ts
- add
  file: docs/architecture.ko.md
  section: 전체 구성
  to: **작업의 줄 상태는 데몬이 지어 보내는 값 하나입니다.** 규칙은 `apps/desktop/src/shared/line-state.ts`에 있습니다. 데몬은 목록을 보낼 때마다 그것을 돌리고, 창은 더 이른 빌드의 데몬을 만났을 때와 상태를 담지 않은 마지막으로 본 기록을 읽을 때만 돌립니다. 그래서 화면, 휴대폰, 요약 화면이 한 규칙을 읽습니다([바탕](product.ko.md#바탕-작업함-owl-chain-검수-시트-그리고-불러-쓰는-터미널)). 규칙이 읽는 것은 칸의 이벤트, 체인, 기록, git입니다.
    check: apps/desktop/test/line-state.test.ts apps/desktop/test/daemon-inbox.test.ts

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The window's own composition of the line's state: the expression of `inboxLine`'s `state`, and `saysMoreThanTheBranch`, which that composition's two readers call | `apps/desktop/src/renderer/view.ts:273#inboxLine` (its `state`), `:194#saysMoreThanTheBranch` with its calls at `:210` and `:228`, and the comments citing it at `:203` and `:217` | `shared/line-state.ts#lineStateOf`, whose order states the same precedence once (*Scope* item 1). `pullRequestLine`, `inspectionLine` and `branchLine` keep the words alone, keyed by `LineState.why` |
| `lineSince` as a reader of its own | `apps/desktop/src/renderer/view.ts:301#lineSince` | `LineState.since` (*Scope* item 6) |
| `lineSession` in the renderer | `apps/desktop/src/renderer/view.ts:119#lineSession` | `shared/line-state.ts#lineSession`, which the daemon needs too; the renderer imports it |
| The comment that leaves the reviewed line's state to #56 | `apps/desktop/src/renderer/view.ts:222`, the words "until the inbox's states say more (#56)" | `finished`, `reviewed` (*Scope* item 2) |
| The `AgentState` keys of the inbox's groups, sentence, filter and change sentence | `view.ts:331#STATES_BY_URGENCY`, `:339#STATE_IN_SENTENCE`, `:354#stateHeading`, `:1443#StateFilter`, `:1539#STATE_IN_CHANGE` | the same names, keyed by `LineStateName` |
| "Checks passed" and "Pull request open" on a cleared line | `view.ts:181#pullRequestSays`, its last arm, where `branchLine` gives a cleared line | "Ready to merge" and "Merge held" (*Scope* item 5); a finished line keeps them |
| The window's statement of four state words | `docs/design.md:499` and `docs/design.ko.md:499`, *The voice of the window's words* | the six words of *Scope* item 4, in the same line, in this pull request |
| *Foundation*'s list of four states | `docs/product.md:22` and `docs/product.ko.md:22` | `## Rule changes`, which the settle writes |

**What this work adds as a mechanism, and what goes for it.** It adds a rule, `lineStateOf`, and one protocol field that carries its value. What goes in return is the window's own composition of the same state, so the rule stands once, as it stood once before, and the field spares a later client a copy of it. It adds no gate, check, hook or label. The commit marks #426 asks for name records that already stand, and answer the question "why did this lapse?" that the view could not answer before.

Framed 2026-11-29 by framer, before the build.
