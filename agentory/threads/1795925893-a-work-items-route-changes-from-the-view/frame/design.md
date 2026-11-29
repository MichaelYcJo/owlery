# Design: a work item's route changes from the view (#393)

## Grounding

The tree as read at `091bbcad`, this work item's routing commit on `5467eda3` of `release/v0.3.0`, which holds #372's routes, `chain.ts#routingText`, `StoredWorkItem.route` and the delegated merge. This work stands on works that had not merged when they were read, each read with `git show origin/<branch>:<path>` on 2026-11-29 and none checked out: #51 at `b1a05297`, #222 at `aadcfd0a`, #55 at `9db7925f`, #53 at `fe451dda`, #52 at `d10501be` and #54 at `8018372a`, each its frame alone, and #50 at `52414156`, built. A coordinate that names a unit one of them adds says whose; every other coordinate is `091bbcad`.

| Policy clause | What it fixes for this work |
|---|---|
| `gh issue view 393 --json body,comments` (executed, 2026-11-29) | No comment. *Done when*: the view offers a control that changes the route and writes the edit, with its grounds, into `routing.md`; the order follows it from the next step owed, and a case holds it. Found by #372's frame, *What the daemon could do beyond the issue*. |
| `routing.md` of this work item (read) | `Planning` `framer`, `Implementation` `crafter`, the review chain, `open the pull request` into `release/v0.3.0`, `Automation` `yes`. The build waits for the works it stands on to merge. The merge into the release branch is delegated, and the merge into `main` stays the owner's. |
| The orchestrator's spawn of this framer, 2026-11-29 (read; the orchestrator's words, nobody's finding) | #372's delegated merge reads `StoredWorkItem.route`, written only at the creation, as the person's choice in the form. A change in the view must say whether it changes that choice, and the merge must still merge only on the person's choice, never on an agent's edit of `routing.md`. The owner's rule of 2026-11-29, in #55's issue body, holds: no decision stops the work past the batch at the outset. |
| `docs/iadd.md` *A work item's route*, its first paragraph (read) | "The person chooses both in the "New work item" form, once, when the work item is made … A later change is the person stepping in, by an edit of `routing.md` that the next step owed follows. Such an edit can take the merge away and never grants it, since any session on the branch can write `routing.md`: Owlery merges a pull request only where the person chose "Merge into <base>" in the form." `## Rule changes` rewrites it. |
| `docs/iadd.md` *What holds for every workflow* 7 (read) | Owlery merges "only where the person chose the merge destination for its work item, only into the base the person chose it into". It names no form, so a choice the person makes in the view is held by it unchanged. |
| `docs/iadd.md` *What holds for every workflow* 4 (read) | The step owed comes from the committed records through the skeleton's function. So a change reaches the order only as a commit of `routing.md`, and a change written and not committed is followed by nothing. |
| `docs/product.md` *Foundation*, the paragraph opening **The "New work item" form takes the work item's route** (read) | The same three sentences as `docs/iadd.md`, and "once, at the creation" in its bold sentence. `## Rule changes` rewrites both. |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the paragraph opening **The daemon runs a work item's review rounds** (read) | "Before each stage it reads the round records, the work item's decisions and questions, the route its `routing.md` names and the branch's head." "Nothing in the window starts it." So a change committed between two stages is followed at the next one, and a chain that rests waits for a start. |
| `docs/architecture.md`, the paragraph opening **A role session's commands run in the operating system's sandbox** (read) | "The daemon itself listens on the loopback, and a client that names its port and its token has it act as a window does … Both stand in `daemon.json` of the run folder, so every role's commands are refused each read in the run folder." So a message of the window is the person's, and no role session can send one. A Claude Code pane is the person's own session, whose commands ask the person. This is the premise that keeps `StoredWorkItem.route` as the merge's reading of the person's choice (`plan.md` *Alternatives considered* row 1). |
| `docs/design.md` principle 8 and *A pull request that changes the window carries its screenshots* (read) | The pull request that draws a form writes its row in both editions and leaves none to the settle, and one that adds a view to the screenshot run adds it to that section's list in both editions. So the route dialog's row is written in this pull request, apart from `## Rule changes`. |
| `docs/testing.md` *The layers*, *A case that only reads an input is a call*, *The runs of a work item* (read) | A reader or a writer of a text is called in the case's process, with one case end to end for each arm. A phase runs the files it changed and the files that read what it changed, each under its suite's command, and the built-app files once at its end where it changed what the app is built from. |
| `CLAUDE.md` *Framing and research* (read) | This frame holds *What the daemon could do beyond the issue*, and the flow is thought through against the tools a person uses every day (*The flow, against the tools of every day*). |
| `apps/desktop/src/daemon/repositories.ts:42`, `#StoredWorkItem.route`, and `:47#StoredRoute` (read) | "The person's answer on its route in the "New work item" form, with the daemon's clock at the creation … Nothing changes it after the creation." `setWorkItem` (`:449`) takes no `route`. |
| `apps/desktop/src/daemon/chain.ts:255#mergeOwed` and `daemon.ts:4978#mergeRead` (read) | `chosen` is `item.route?.destination === "merge"`, and `chosenBase` is the stored base through `pushTarget`. The merge needs both the routing's `Merge` `Owlery` at the head and `chosen`, so an edit of the routing withdraws and never grants. The held sentences at `:269` and `:271` name the "New work item" form. |
| `apps/desktop/src/daemon/daemon.ts:3358#personWrote`, `:3562#commitOwed`, `:3618#passWords`, `:3646#works` and `:3655#inWorktree` (read) | A person's word is written into the worktree and committed alone, in the worktree's turn, where no chain of the work item runs and no session of it works; otherwise it waits, the pass tries it again, and `WorkItem.wordOwed` says what it waits for. A failed commit is tried again after a growing wait. |
| `apps/desktop/src/daemon/daemon.ts:3427#commitWord` (read) | A rename's routing is written into the worktree and committed only where nothing works, and "no stage's commit and no commit of a person's word holds `routing.md`". So no path of today commits a change of the routing that waited. |
| `apps/desktop/src/daemon/daemon.ts:3871#runChain`, lines 3882 to 3902 (read) | Each turn of the loop reads `whyNoRun`, the worktree, `chainDirectory`, which declares the directory from the stored answer where none stands, the base, then `standingOf` and `stepOwed`. A commit between `chainDirectory` and `standingOf` is read by that turn's step. |
| `apps/desktop/src/daemon/stage-records.ts#recordRound` (read) | "the worktree's head moved during the round" is refused. So a commit made while a stage runs fails that stage, and the change has to wait for the gap between two stages. |
| #54's `frame/design.md` *Scope* item 7 (read at `8018372a`) | Owlery refuses a build phase where "a change no commit holds touches a record the build does not write, which is `routing.md`". So a change written into the worktree while a stage runs would fail #54's stage, and nothing is written before its commit's turn. |
| #53's `frame/design.md` *Scope* items 2 and 5 (read at `fe451dda`) | `decision-record.ts#withRoute(text, route, date)` rewrites `Review` and `Inspection` to #372's rows for `whole`, `inspection` or `review`, adds `Changed <date> by the person, in the batch: <the route's words>.` under *Why this way*, and leaves every other line. `personWrote` commits `routing.md` with the record where the batch changed both. So the tree will hold a writer of a route's rows: this work extends it and adds no second one. |
| #51's `frame/design.md` *Scope* items 1, 2 and 11 (read at `b1a05297`) | A route left to the orchestrator holds the whole Owl Chain's rows and one `route` block in *Why this way*, which the judgment fills; "the person steps in by an edit of the rows that removes the block"; `routeRows` gains `left`, and the view gains the fact "Route". |
| #55's issue body and `frame/design.md` *Scope* items 1, 3 to 5 and 10 (executed: `gh issue view 55`; read at `9db7925f`) | A hand-over's chain runs the whole route in the daemon without resting until it ends, its `routing.md` names `framer` and `crafter`, and `mergeOwed` gains a hold for heavy decisions. A change that waited for a chain to rest would wait for the whole run there. |
| #222's `frame/design.md` *Scope* items 1 and 2 (read at `aadcfd0a`) | The approval line's places and its head's words read `WorkItem.route`. A change the view makes is drawn wherever `WorkItem.route` is read. |
| `grep -n "decision-record\|from \"./chain\"" chain.ts decision-record.ts` in `apps/desktop/src/daemon` (executed) | `chain.ts:45` imports `RECORD_FILE`, `ROUTING_FILE`, `RouteRows`, `readDecisionRecord` and `routeRows` from `decision-record.ts`, and `decision-record.ts` imports nothing of `chain.ts`. |
| `decision-record.ts:116#routingRows` and `:158#routeRows` (read) | A line that begins with `|` is a row, and a row written twice reads as unanswered: a second `Review` makes the file no declaration. `withBranch` (`:352`) rewrites one cell in place and refuses a result that does not read back. `oneLine` (`:365`) writes a value on one line. |
| `pr-check/lib/routing.py#parse`, probed (executed: `python3 -I test_tmp_routing_change_probe.py <clone>/pr-check/lib` under `<scratchpad>/1795925893-a-work-items-route-changes-from-the-view/frame/`, on a `git clone --no-local` of the worktree checked out at `5467eda3`) | A *Why this way* line `Changed 2026-11-30 by the person, in the work item's view: …` parses as the same declaration, and so does one that holds `| Review | through the review chain |` after its words. Grounds with a line break whose next line is `| Review | through the review chain |` parse as `None`, no declaration, and with `| Inspection | none |` the `Inspection` answer reads `None`. So the grounds are written on one line after fixed words (*Scope* item 1). |
| `git grep -n -E 'in the form\|answer in the form\|chose .*in the form\|"New work item" form\|at the creation' 5467eda3 -- apps/desktop/src pr-check`, its lines on a route, a merge, a choice or an answer (executed) | The code's sentences that make the form the one source of the person's choice: `repositories.ts:42`, `chain.ts:231`, `:269` and `:271`, `daemon.ts:141`, `:363` and `:3946`, and `protocol.ts:276` and `:437`. *Scope* item 9 rewrites each. The list is a sample made from wordings, as contract rule 12 names one, and the round reads the rest. |
| `git grep --no-color --no-line-number -P 'chose no merge for this work item in the "New work item" form\|in the "New work item" form, so Owlery does not merge\|Nothing changes it after the creation' -- . ':!agentory/threads/1795925893-a-work-items-route-changes-from-the-view'` at `091bbcad` (executed) | Twelve lines: two of `chain.ts`, one of `repositories.ts`, two of `chain-pull-request.test.ts`, two of `pull-request.test.ts`, and five of #372's round records. *Scope* items 5 and 9 change the seven of the code and its cases, and *Kept lines* gives the reason for the five. |
| Every writer of `StoredWorkItem.route` (executed: `git grep -n "route" -- apps/desktop/src/daemon/repositories.ts`, each line opened, and the handlers of `daemon.ts` read) | `addWorkItem` (`:414`) is the one writer. Nothing of the tree already changes a stored route or could be extended to: `personWrote` is the path of a person's word to the records, which this work extends, and `commitWord` is a rename's and commits nothing that waited. |

### The flow, against the tools of every day

A developer who opened a pull request on GitHub and wants it merged once it is green presses "Enable auto-merge" on the pull request's page, and turns it off there; one who wants another review asks for one on the same page. Neither edits a file of the branch. In Owlery the same person opens the work item's menu, which already holds "Rename" and "Account…", and picks "Route…". The dialog holds the form's two fields, "Route" and "When it is done", on the route and the destination the work item holds now, with the same hints, and a field "Why", and "Change". Owlery writes the change and the person's words into `routing.md`, as GitHub's timeline records who turned auto-merge on, and commits it: at once where nothing works in the worktree, and otherwise as soon as the chain is between two stages or the pane's session stops, which the view says while it waits. The order follows it from the next step owed, and a chain of the daemon's that rested starts again, so raising "Review only" to "Whole Owl Chain" runs the gate and the inspection with nobody asked again. A person who edits `routing.md` by hand in their editor, as today, is followed as today, and that edit can take a merge away and never grant one.

## Scope

### In

1. **One writer of a route's rows, `decision-record.ts#withRoute` (#53's), takes the view's change.** It takes a change of the shape *Data & interfaces* gives: the route, the destination, the grounds, and where the change was made, `batch` or `view`. For `view` it rewrites `Review`, `Destination`, `Inspection` and `Merge` to the rows of #372's tables (`chain.ts#ROUTES` and `#DESTINATIONS`, which move into `decision-record.ts` beside `routeRows`, so `routingText` and `withRoute` read one table: `chain.ts` imports `decision-record.ts`, and `decision-record.ts` imports nothing of `chain.ts`, so the tables cannot stay in `chain.ts` for `withRoute` without a cycle), writes `Inspection` and `Merge` where they do not stand, removes `Merge` under `stop before the pull request`, writes `Automation` `yes` for a route left to the orchestrator as `routingText` does and leaves the row as it stands for every other route, writes #51's unjudged `route` block for a route left to the orchestrator and removes the block for every other route, and appends under *Why this way* the one line of *Data & interfaces* *The line a change writes*, the grounds written through `oneLine` with each run of white space as one space. Every other line stays as it is, `Planning`, `Implementation` and `Branch` among them. It throws, as `withBranch` does, where the text declares no route (`routeRows` gives null) and where the result does not read back as the rows it wrote. The batch keeps its own line and its own refusals.
2. **The store keeps the person's latest answer, and a change no commit holds yet.** `RepositoryStore#setRoute(id, choice, grounds)` sets `StoredWorkItem.route` to the choice with the daemon's clock as `answeredAt`, and `StoredWorkItem.routeChange` to the grounds and that time. `RepositoryStore#routeWritten(id, at)` clears `routeChange` where its time is `at`, so a commit of an earlier change does not clear a later one. A store an earlier build wrote reads `routeChange: null`. `StoredWorkItem.route` stays the one reading of the person's choice: the form and the view write it, and nothing that reads a file of the branch does.
3. **The window's message `changeRoute`.** It carries the work item, a `RouteChoice` and the grounds. The daemon answers `done` before the lists that carry the change, and refuses with the sentences of *The window's words*, changing nothing: a route that does not read (`isRouteChoice`); grounds empty once their ends are trimmed; an archived work item; one with no branch (`NO_BRANCH_TO_WRITE`); one whose repository is not on the Owl Chain; one whose stored pull request merged; the direct route where a directory of the worktree's records names the branch; a choice that is the route and the destination `WorkItem.route` gives already; and a merge destination whose base `mergesInto` refuses, read by `Daemon#mergeBase` from the work item's stored base, which takes the repository and the base in place of the creation's message. It then stores the change (*Scope* item 2) and has it committed (*Scope* item 4).
4. **The change is committed before the next step owed is read, and never while a stage runs.** `Daemon#commitRouteChange(held)` runs in the worktree's turn (`inWorktree`), reads the stored change, and does nothing where none is owed. Where a directory names the branch, it writes `routing.md` through `withRoute` from the file as the worktree holds it and commits that file alone (`worktrees.ts#commitPaths`), with the subject `chore: the person changes the work item's route` and the trailer `IADD-Routing:` naming the directory, under the daemon's bounds of a commit. Where none does and the route makes records, it declares the directory with the new answer (`stage-records.ts#declaredDirectory`, whose `routingText` gains the grounds as one more sentence of *Why this way*), so a pane opened before the change, whose `OWLERY_ROUTE` names the old answer, finds the directory and writes none. Where the route is the direct one and no directory stands, nothing is written. It then clears the change (`routeWritten`). It is called at three places, and the first that can commit does:
   - at the message, where no chain of the work item runs and no session of it works (`Daemon#works`);
   - in `Daemon#runChain`, after `chainDirectory` and before `standingOf`, where a chain runs, so the turn's step reads the change;
   - by the pass over the owed words (`passWords`, `commitOwed`), where a session of the work item worked at the message and has stopped since. `owesWord` holds a work item with a `routeChange`, and a commit that fails is tried again on the words' terms, after a growing wait.

   After a commit made outside `runChain`, where the work item's daemon chain rests `rested`, the daemon starts it again from the records (`beginChain(id, worktree, false)`), as an answer resumes a parked chain, so a route that adds stages runs them. A chain stopped by a failure, the ceiling of rounds or a withheld verdict is not started: the change is no answer to its stop.
5. **The merge reads the person's latest answer, from the form or the view.** `mergeOwed`'s logic stays: `chosen` is the stored route's destination `merge`, and the routing at the head must answer `Merge` `Owlery`. Its held sentences at `chain.ts:269` and `:271` say "in Owlery's window" in place of "in the "New work item" form" (*The window's words*), and its docstring says that the view's change is the person's answer and that no file of the branch changes `chosen`. A change in the view to "Merge into <base>" grants the merge once its commit puts `Merge` `Owlery` at the head; a change away from it withdraws the merge at the message, before any commit. `Daemon#owesMerge` reads the stored route as before.
6. **The window shows the change while it waits.** `Daemon#workItemOf` sends as `WorkItem.route` the stored answer where a `routeChange` is owed, and otherwise what it sends today. `WordOwed` gains `of`, `record` or `route`, and `wordOwedOf` gives `{ of: "route", waits, why }` for an owed change. `view.ts#wordOwedSays` says, for a route, the sentences of *The window's words*. A daemon of an earlier build sends no `of`, which a client reads as `record`.
7. **The work item's menu offers "Route…", which opens the route dialog.** `view.ts#workItemMenu` gains "Route…" after "Rename" and before "Account…", for a work item that is not archived, with the description of *The window's words*. The dialog `route-dialog` of `index.html` is headed "Route" and the work item's name, and holds "Route" and "When it is done" with the options, the order and the hints `view.ts#routeFields` gives for the work item's repository and stored base, from a `workItemPlan` the dialog asks for when it opens, and a field "Why", then "Cancel" and "Change". "Direct, no records" is offered only where the daemon read no directory of the branch (`frame/questions.md` Q2). The dialog opens on `WorkItem.route`, or on "Whole Owl Chain" and "Open the pull request" where the work item has none. A refusal stands in the dialog as the other dialogs' refusals do, and the dialog closes at `done`. Under "Direct, no records" the hint gains the sentence of *The window's words* on the panes opened before. Where the plan says the repository is not on the Owl Chain, the dialog says so and holds no field.
8. **`docs/design.md` (both editions) states the dialog, and the screenshot run shows it.** *Components and their states* gains the row "The route dialog of a work item". *A pull request that changes the window carries its screenshots* adds "the route dialog of a work item" to its list of views, and `apps/desktop/test/screenshots.test.ts` captures it open on a work item of the scene. The pull request carries the shot in Night watch's dark and light appearances and in each other theme that draws a dialog otherwise.
9. **The code's text says the form and the view.** The docstrings at `repositories.ts:42`, `protocol.ts:276` and `:437`, `chain.ts:231`, and `daemon.ts:141`, `:363` and `:3946` say that the person's answer comes from the form or the work item's view. `protocol.ts` documents `changeRoute` as it documents `answerQuestions`.
10. **Cases hold each arm**, as *User scenarios & acceptance* lists, each shown red as contract rule 15 asks.

### Out, and why

- **The `Planning`, `Implementation` and `Branch` rows.** #52, #54 and #55 write the first two for a hand-over, and a rename writes the third. The view changes which stages the route's rows name and where the run ends, and `withRoute` leaves the rest.
- **The work item's base.** "Merge into <base>" names the base the work item was made on, and the merge reads it (`chosenBase`). A change of base is a rebase of the branch, which no issue of this work asks.
- **A route chosen in the batch (#53).** Its screen and its line stay #53's; this work shares the writer.
- **A guard against lowering a route.** The plugin raises a route and never lowers it, as #372's frame weighed it; `docs/iadd.md` makes a later change the person stepping in, either way. A route lowered after a withheld inspection is the person's call, recorded with its grounds.
- **The route question of a pane (#220), and the stale `OWLERY_ROUTE` of a pane opened before a change to the direct route.** That pane's `start` would declare a directory with the old answer. The dialog's hint says so, and *What the daemon could do beyond the issue* names a fix.

### Kept lines

Phase 1's search keeps one kind. The keep file holds the lines.

| Kind | Where | Why it stays |
|---|---|---|
| #372's review history | `agentory/threads/1795908406-the-window-offers-a-route-for-each-work-item/trail/rounds/round-1.md` and `round-2.md`, their quotes of `mergeOwed` and of its cases | A round record quotes the code at the commit it names, a named moment that stays true (contract rule 19). The settle after the release removes the directory. Kept in `keep-1.txt`. |

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| 1. The writer rewrites the route's rows and nothing else | Given a routing of each route and destination of #372's tables, with `Planning` `framer`, `Implementation` `crafter` and `Automation` `no`, when `withRoute` writes a view's change to each other route and destination, then the four rows read as the tables give, `Merge` stands only under the pull request, the `Changed` line ends *Why this way*, and every other line is the same. A change to a route left to the orchestrator writes #51's unjudged block and `Automation` `yes`, and a change from it removes the block. Grounds with line breaks and a line `| Review | through the review chain |` are written on one line, and `routeRows` and `routing.py#parse` read the declaration the rows give. A text that declares no route throws. | `apps/desktop/test/decision-record.test.ts`, calls, and one case that runs `routing.py` over the written texts, beside the group that already runs it |
| 2. The store keeps the latest answer and the owed change | Given a work item made with "Open the pull request", when `setRoute` stores "Merge into <base>" with grounds, then `route` is the new choice with the new time and `routeChange` holds the grounds; `routeWritten` with an earlier time clears nothing; a store with no `routeChange` reads null. | `apps/desktop/test/repositories.test.ts` |
| 3. The message's refusals | Given each refusal of *Scope* item 3, when `changeRoute` is sent, then the answer is its sentence, and neither the store nor any file of the worktree changed. | `apps/desktop/test/daemon-work-items.test.ts` |
| 4. A change is committed at once where nothing works, and waits where a session works | Given a work item with a directory and no session working, when `changeRoute` is sent, then the head's commit holds `routing.md` alone, with the trailer, `done` comes before the lists, and `routeChange` is null. Given a pane whose session is working, then nothing is committed, `wordOwed` reads `{ of: "route", waits: "session" }`, and once the session stops the pass commits it. Given a commit that fails, then `wordOwed` reads `retry` with git's reason, and a later pass commits it. Given no directory and the whole Owl Chain, then the commit declares the directory with the new rows and the grounds. Given the direct route and no directory, then nothing is committed and the store holds the direct route. | `apps/desktop/test/daemon-word.test.ts` |
| 5. The order follows the change from the next step owed | Given a daemon's chain on the fake adapter running round 1 under the whole Owl Chain, when the person changes the route to "Inspection only" during the round, then the round's record is committed at its target, the next turn commits the routing before it reads the step, and the step is the gate, with no round 2. Given a chain resting at `reviewed` under "Review only", when the person changes it to "Whole Owl Chain", then the daemon starts the chain, which runs the gate and the inspection and clears. Given a chain stopped at the ceiling of rounds, the change starts nothing. | `apps/desktop/test/chain.test.ts`, two cases end to end and one for the stopped chain |
| 6. The merge follows the person's answer, never an edit of the file | Given a work item made with "Open the pull request" whose routing a commit on the branch rewrote to `Merge` `Owlery`, when the watch reads its cleared pull request, then nothing is merged and `held` says "in Owlery's window". Given the person's change in the view to "Merge into <base>", once its commit stands, then the watch merges through the stand-in `gh`. Given a change away from the merge while the routing at the head still answers `Owlery`, then nothing is merged from the message on. | `apps/desktop/test/pull-request.test.ts`, calls of `mergeOwed` with the new sentences; `apps/desktop/test/chain-pull-request.test.ts`, the three arms end to end |
| 7. The menu and the dialog | Given a work item that is not archived, its menu holds "Route…" after "Rename", and an archived one's holds none. Given a work item with a directory, the dialog offers no "Direct, no records"; given a base `mergesInto` refuses, it offers no merge; under "Review only" it offers "Stop at the branch" alone. `wordOwedSays` gives the route's sentences. In the built app, "Route…" opens the dialog on the work item's route, a refusal stands in it, and "Change" with grounds closes it and the view's route shows the change. | `apps/desktop/test/view.test.ts` for `workItemMenu`, the dialog's fields and `wordOwedSays`; `apps/desktop/test/work-item-menu.test.ts` for the dialog in the built app |
| 8. The documents and the shots hold | Given the changed documents, when the documents' leg runs, then each twin holds as many `#` and `|` lines; phase 1's search prints nothing; the screenshot run writes the route dialog in each theme and appearance, and the shot is read against the row "The route dialog of a work item". | `node scripts/documents-check.mjs` from the repository's top; phase 1's search; `OWLERY_SCREENSHOT_THEMES=all pnpm run screenshots` from `apps/desktop`, alone on the machine, read at review |

## Data & interfaces

### The protocol and the store

```ts
// shared/protocol.ts
// ClientMessage gains:
//   { type: "changeRoute"; requestId: number; workItemId: number; route: RouteChoice; grounds: string }
// WordOwed gains: of?: "record" | "route"   // absent reads as "record"

// daemon/repositories.ts
// StoredWorkItem gains:
//   routeChange: { grounds: string; at: number } | null   // the person's change in the view that no commit of routing.md holds yet
// RepositoryStore gains:
//   setRoute(id: number, choice: RouteChoice, grounds: string): Held | undefined
//   routeWritten(id: number, at: number): void

// daemon/decision-record.ts (#53's withRoute, extended)
interface RouteChange {
  route: Exclude<RouteName, "direct">;
  destination: DestinationChoice;   // the batch passes the destination the routing holds
  grounds: string | null;           // null for the batch
  where: "batch" | "view";
}
function withRoute(text: string, change: RouteChange, date: string): string;   // throws where the text declares no route or the result does not read back

// daemon/chain.ts
// routingText gains: grounds: string | null = null   // one more sentence of *Why this way*: "Grounds: <grounds>."

// daemon/daemon.ts
// private commitRouteChange(held: Held): Promise<boolean>              // whether a commit was made
// private mergeBase(repo: string, base: string | null): Promise<void>  // the creation passes its message's base, the view the stored base
```

### The line a change writes

Under *Why this way*, after what stands there, on one line:

    Changed 2026-11-30 by the person, in the work item's view: "Inspection only" and "Open the pull request". Grounds: the diff is one file of copy.

The route's words are `ROUTE_OPTIONS`' labels and the destination's are `DESTINATIONS`' words, "Merge into the work item's base" for the merge, since a routing is not given the base's name.

### The window's words

| Where | Words |
|---|---|
| The work item's menu | "Route…", described "Change the stages that run for this work item and where its run ends, with why." |
| The dialog's heading | "Route" and the work item's name |
| The field "Why" | a text field, and under it "Owlery writes this into routing.md with the change." |
| The hint added under "Direct, no records" | "Panes opened before the change carry the Owl Chain until you close them." |
| The dialog where the repository is not on the Owl Chain | "This repository is not on the Owl Chain, so its work items have no route." |
| The buttons | "Cancel", "Change" |
| Refusals | "Say why the route changes." · "The work item's route is already <route> and <destination>." · "Work item <N> is archived. Restore it to change its route." · the sentence of `NO_BRANCH_TO_WRITE` · "The repository is not on the Owl Chain, so the work item has no route to change." · "The work item's pull request #<N> merged, so no step of its route is left to run." · "The work item's records stand in <directory>, and the direct route makes none, so Owlery does not change it to the direct route." · the merge's refusals of `Daemon#mergeBase`, each ending "Choose "Open the pull request"." |
| `mergeOwed`'s held sentences | "The routing answers Merge Owlery, and the person did not choose the merge for this work item in Owlery's window, so Owlery does not merge it." · "The pull request merges into <base>, and the person chose the merge into <chosen base> in Owlery's window, so Owlery does not merge it." |
| `wordOwedSays` for a route | "Your change of the route is not in routing.md yet: <why>. Owlery commits it once that has ended." · after a failed try, "Your change of the route was not committed: <why>. Owlery tries again." |

### The search

Phase 1 runs, from the repository's top:

```
git grep --no-color --no-line-number -P 'chose no merge for this work item in the "New work item" form|in the "New work item" form, so Owlery does not merge|Nothing changes it after the creation' -- . ':!agentory/threads/1795925893-a-work-items-route-changes-from-the-view' | LC_ALL=C sort | diff - agentory/threads/1795925893-a-work-items-route-changes-from-the-view/frame/keep-1.txt
```

Run at `091bbcad`, it prints the seven lines of the code and its cases that *Scope* items 5 and 9 change, each as a `<` line, so it can fail: a sentence left standing prints its line. The new sentences of *The window's words* and the docstrings of *Scope* item 9 hold none of the three spellings.

## Rule changes

- change
  file: docs/iadd.md
  section: A work item's route
  from: The person chooses both in the "New work item" form, once, when the work item is made, and the rows of `routing.md` hold them. A later change is the person stepping in, by an edit of `routing.md` that the next step owed follows. Such an edit can take the merge away and never grants it, since any session on the branch can write `routing.md`: Owlery merges a pull request only where the person chose "Merge into <base>" in the form.
  to: The person chooses both in the "New work item" form when the work item is made, and changes them later in the work item's view with the grounds of the change, and the rows of `routing.md` hold them. A change in the view is the person stepping in: Owlery writes it, with its grounds, into `routing.md` and commits it before the next step owed is read, so the order follows it from that step. A change before the work item's directory stands declares the directory, but under the direct route, which makes none, and the direct route is not offered once the directory stands. An edit of `routing.md` by hand or by any session on the branch is followed too, and it can take the merge away and never grants it: Owlery merges a pull request only where the person's own answer in Owlery's window, in the form or in the view, is "Merge into <base>", which Owlery keeps and no file of the branch changes.
    check: apps/desktop/test/decision-record.test.ts apps/desktop/test/daemon-word.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-pull-request.test.ts
- change
  file: docs/iadd.ko.md
  section: 작업의 경로
  from: 사람은 둘을 "New work item" 양식에서, 작업을 만들 때 한 번 고르고, `routing.md`의 행이 그것을 담습니다. 나중에 바꾸는 것은 사람이 끼어드는 일이고, 사람이 `routing.md`를 고치면 다음에 할 단계가 그것을 따릅니다. 그 편집은 머지를 거둘 수는 있어도 주지는 못합니다. 브랜치의 어느 세션이든 `routing.md`를 쓸 수 있기 때문이고, Owlery가 머지하는 PR은 사람이 양식에서 "Merge into <base>"를 고른 작업의 것뿐입니다.
  to: 사람은 둘을 작업을 만들 때 "New work item" 양식에서 고르고, 나중에 작업 화면에서 바꾸는 까닭과 함께 바꾸며, `routing.md`의 행이 그것을 담습니다. 작업 화면에서 바꾸는 것은 사람이 끼어드는 일입니다. Owlery는 그 바뀜을 까닭과 함께 `routing.md`에 쓰고 다음에 할 단계를 읽기 전에 커밋하므로, 순서는 그 단계부터 바뀐 경로를 따릅니다. 작업 디렉터리가 서기 전에 바꾸면 디렉터리를 선언합니다. 다만 기록을 만들지 않는 직접 경로로 바꿀 때는 선언하지 않고, 디렉터리가 선 뒤에는 직접 경로를 보이지 않습니다. 사람이 손으로, 또는 브랜치의 어느 세션이든 `routing.md`를 고치면 그것도 따릅니다. 그 편집은 머지를 거둘 수는 있어도 주지는 못합니다. Owlery가 머지하는 PR은 Owlery 창에서, 양식에서든 작업 화면에서든, 사람이 직접 한 답이 "Merge into <base>"인 작업의 것뿐이고, 그 답은 Owlery가 간직하며 브랜치의 어떤 파일도 바꾸지 못합니다.
    check: apps/desktop/test/decision-record.test.ts apps/desktop/test/daemon-word.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-pull-request.test.ts
- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: **The "New work item" form takes the work item's route and where its run ends once, at the creation.**
  to: **The "New work item" form takes the work item's route and where its run ends at the creation, and the work item's view changes them later.**
- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: A later change is the person stepping in, by an edit of `routing.md` that the next step owed follows. Such an edit can take the merge away and never grants it, since any session on the branch can write `routing.md`: Owlery merges a pull request only where the person chose "Merge into <base>" in the form.
  to: A later change is the person stepping in: "Route…" of the work item's menu changes the route and the destination with the person's grounds, which Owlery writes into `routing.md` and commits before the next step owed, and an edit of `routing.md` is followed from the next step owed as well. An edit of the file can take the merge away and never grants it, since any session on the branch can write `routing.md`: Owlery merges a pull request only where the person's answer in Owlery's window, in the form or in the view, is "Merge into <base>".
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: **"New work item" 양식은 작업의 경로와 실행이 끝나는 곳을 작업을 만들 때 한 번 받습니다.**
  to: **"New work item" 양식은 작업의 경로와 실행이 끝나는 곳을 작업을 만들 때 받고, 작업 화면이 나중에 그것을 바꿉니다.**
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: 나중에 바꾸는 것은 사람이 끼어드는 일이고, 사람이 `routing.md`를 고치면 다음에 할 단계가 그것을 따릅니다. 그 편집은 머지를 거둘 수는 있어도 주지는 못합니다. 브랜치의 어느 세션이든 `routing.md`를 쓸 수 있기 때문이고, Owlery가 머지하는 PR은 사람이 양식에서 "Merge into <base>"를 고른 작업의 것뿐입니다.
  to: 나중에 바꾸는 것은 사람이 끼어드는 일입니다. 작업 메뉴의 "Route…"가 사람의 까닭과 함께 경로와 목적지를 바꾸고, Owlery는 그것을 `routing.md`에 써서 다음에 할 단계 전에 커밋합니다. 사람이 `routing.md`를 고쳐도 다음에 할 단계가 그것을 따릅니다. 파일의 편집은 머지를 거둘 수는 있어도 주지는 못합니다. 브랜치의 어느 세션이든 `routing.md`를 쓸 수 있기 때문이고, Owlery가 머지하는 PR은 Owlery 창에서, 양식에서든 작업 화면에서든, 사람의 답이 "Merge into <base>"인 작업의 것뿐입니다.
- add
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  to: **A route the person changes in the work item's view is committed before the next step owed is read, and never while a stage runs.** The daemon keeps the change with the person's answer (`StoredWorkItem.route`), then writes `routing.md` through the one writer of a route's rows and commits that file alone, with the trailer `IADD-Routing:`, in the worktree's turn. Where nothing works in the worktree it commits at once. Where the daemon's chain runs, the chain commits it after one stage ends and before it reads the next step, since a commit during a stage moves the head the stage's record names and leaves a change a build stage refuses. Where a pane or a headless session of the work item works, the pass over the person's owed words commits it once the session stops, as it commits an answer, and tries a failed commit again. A daemon's chain that rests is started again after the commit, so a route that adds stages runs them, and a chain that a failure, the ceiling of rounds or a withheld verdict stopped is not. The merge reads the person's answer the store keeps, so an edit of the file alone can take a merge away and never grants one.
    check: apps/desktop/test/daemon-word.test.ts apps/desktop/test/chain.test.ts
- add
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  to: **사람이 작업 화면에서 바꾼 경로는 다음에 할 단계를 읽기 전에 커밋되고, 단계가 도는 동안에는 커밋되지 않습니다.** 데몬은 그 바뀜을 사람의 답(`StoredWorkItem.route`)과 함께 간직한 뒤, 경로의 행을 쓰는 하나뿐인 작성기로 `routing.md`를 쓰고, 그 파일만 트레일러 `IADD-Routing:`과 함께 워크트리의 차례에 커밋합니다. 워크트리에서 아무것도 일하지 않으면 곧바로 커밋합니다. 데몬의 체인이 돌면, 체인이 한 단계가 끝난 뒤 다음 단계를 읽기 전에 커밋합니다. 단계 도중의 커밋은 그 단계의 기록이 밝히는 head를 옮기고, 구현 단계가 거부하는 변경을 남기기 때문입니다. 작업의 칸이나 헤드리스 세션이 일하면, 사람의 밀린 말을 도는 작업이 답을 커밋하듯 세션이 멈춘 뒤 커밋하고, 실패한 커밋은 다시 시도합니다. 쉬고 있는 데몬의 체인은 커밋 뒤에 다시 시작하므로, 단계를 더하는 경로는 그 단계를 돌립니다. 실패나 회차의 상한이나 보류된 판정으로 멈춘 체인은 다시 시작하지 않습니다. 머지는 저장소가 간직한 사람의 답을 읽으므로, 파일만 고친 편집은 머지를 거둘 수는 있어도 주지는 못합니다.
    check: apps/desktop/test/daemon-word.test.ts apps/desktop/test/chain.test.ts

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| "Nothing changes it after the creation." | `apps/desktop/src/daemon/repositories.ts#StoredWorkItem.route`, its docstring | the docstring says the form and the view write it (*Scope* item 9) |
| The form as the one place of the person's choice in the merge's held sentences, and the cases that pin them | `apps/desktop/src/daemon/chain.ts#mergeOwed`, lines 269 and 271; `apps/desktop/test/pull-request.test.ts`, lines 91 and 95; `apps/desktop/test/chain-pull-request.test.ts`, lines 502 and 539 | the sentences of *The window's words*, "in Owlery's window", pinned by the same cases (*Scope* item 5) |
| "the person chose the merge for the work item in the "New work item" form" | `apps/desktop/src/daemon/chain.ts#mergeOwed`, its docstring | the docstring of *Scope* item 5 |
| "The person's answer in the "New work item" form" as what the store, the pane and `WorkItem.route` carry | `apps/desktop/src/shared/protocol.ts#RouteChoice` and `#WorkItem.route`, their docstrings; `apps/desktop/src/daemon/daemon.ts`, the docstrings at lines 141, 363 and 3946 | the same docstrings, naming the form and the view (*Scope* item 9) |
| The three sentences that make a later change an edit of `routing.md` alone and the form the one place of the merge's choice | `docs/iadd.md` and `docs/iadd.ko.md` *A work item's route*; `docs/product.md` and `docs/product.ko.md` *Foundation* | `## Rule changes`, for the settle |
| "once, at the creation" | `docs/product.md` and `docs/product.ko.md` *Foundation*, the bold sentence of the route's paragraph | `## Rule changes` |

This work adds a message, a stored field, a menu item with its dialog, one more kind of the words' pass and one call in the chain's loop. What each takes out in return: the stored change is no mark of a blocked step but the person's answer waiting for its commit's turn, and it takes out the person's one way of today, an edit of `routing.md` in an editor and a commit by hand, which needs a terminal and git and writes no grounds. It holds no count and no copy of the tree, since what it holds is cleared by the commit that writes it. The commit rides the words' pass and its retries, and adds no timer and no second retry. `withRoute` is #53's writer, extended, so no second writer of the rows stands. The `Changed` line is prose that no script reads and the proofer and the inspector read, as #53's line is. Nothing else of the tree stood on the old facts beyond the rows above.

## What the daemon could do beyond the issue

- **Say on the view where `routing.md` at the head reads another route than the person's latest answer.** The daemon reads both at each read of the branch, so a route that an agent's or a hand's commit rewrote could be named under the route with the commit that wrote it, which is where the person sees that the merge follows only their answer. Cheap, and it reads beside this issue's change: the orchestrator's to take or to file.
- **List the route's changes with their grounds in the view's fact "Route".** The `Changed` lines stand in the routing the daemon already reads at the head. An issue, since the fact is #51's.
- **Tell a pane opened before a change that its `OWLERY_ROUTE` is stale.** The chain command could ask the daemon for the route on the socket it already opens for turns, in place of the environment. An issue, beside #220's pane question.
- **Suggest a change from what the chain saw.** Where the rounds of the whole Owl Chain left nothing open on a repository's small diffs, the view could suggest "Inspection only" for the next such work item. #51's evidence and its judgment's: an issue.
- **Change the route of several work items at once from the inbox's selection.** A release's tail often lowers or raises several items together. An issue.

Framed 2026-11-29 by framer, before the build.
