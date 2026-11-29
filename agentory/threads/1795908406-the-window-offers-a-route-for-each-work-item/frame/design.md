# Design: the window offers a route for each work item (#372, #371)

## Grounding

The tree as read at `cb3ac96c`, the routing commit on `647b901e` of `release/v0.3.0`.

| Policy clause | What it fixes for this work |
|---|---|
| `gh issue view 372 --json body,comments` (executed) | Each body's *Re-triaged on 2026-11-28* holds over the text above it, and *The owner's decision on 2026-11-29: who merges* holds over its item 5 where the two differ. The one comment, the owner's frame of 2026-11-28, says the direct route is a plain feature of Owlery and changes no IADD text. It asks nothing the body's re-triage did not already fold. |
| `gh issue view 371 --json body,comments` (executed) | The check reads the one route row #372 writes, and no prose. The one comment moves #371 beside #372 and asks nothing more. Which of the inbox's four states the line shows is #56's rule. |
| `routing.md` *Why this way* (read) | `Destination` `open the pull request` into `release/v0.3.0`. The owner's words that delegate the merge into the release branch are quoted there, and the merge into `main` stays the owner's. |
| `docs/product.md` *What we promise* (read) | Owlery is first a development tool, the Owl Chain is its default workflow, and a small change given to one agent directly is a plain feature whose pull request shows that no work item was declared. So the direct route is an equal choice of the form, with no warning around it. |
| `docs/iadd.md` *The records*, *A work item's directory* (read) | `routing.md` holds `Review`, `Destination`, `Planning`, `Implementation`, `Automation` and `Branch`. The readers find a directory by its `Branch` row. A file without the `Review`, `Destination` and `Branch` answers declares no work item. |
| `docs/iadd.md` *How Owlery runs IADD*, row *How a run ends* (read) | "Owlery writes `open the pull request` as the `Destination` of every work item it routes", and "no screen offers" `stop before the pull request`. *Scope* item 1 rewrites the row. |
| `docs/iadd.md` *What holds for every workflow* 7 (read) | "Owlery opens a pull request only at a cleared head. It posts the check `inspection`, writes no review and merges nothing." The merge destination needs it changed first: *Scope* item 2 changes it in phase 1, before any code merges. IADD's own invariant 7 is the owner's to change, apart from this work. |
| `docs/iadd.md` *What holds for every workflow* 4 (read) | The step owed comes from the committed records through the skeleton's function. So a route is read from `routing.md` at the head among `chain.ts#stepOwed`'s inputs, and no document or agent skips a stage. |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, row "Which path each work item takes (routing)" (read) | Choosing among the routes when the person leaves it is the orchestrator's judgment, which #51 builds. This work builds no judgment. |
| `docs/architecture.md`, the paragraph opening **After a cleared inspection the daemon pushes** (read) | The daemon pushes, opens and reads a pull request through the person's `gh`, "writes no review and merges nothing", and reads an open pull request again on a timer while a client is connected. *Scope* item 12 changes both clauses. |
| `docs/architecture.md`, the paragraph opening **The daemon runs a work item's review rounds** (read) | Nothing in the window starts the daemon's chain, and a branch a person drives takes its inspection from its pane's chain. So a route the window stores reaches a run through the pane's environment today, and through `Daemon#startChain` once #55 starts it. |
| `docs/architecture.md`, the paragraph opening **The PR check runs on GitHub without the app** (read) | A connected repository's workflow fetches `pr-check/` at the tag of the release that last wrote it. So a `routing.md` that an older pin reads as no declaration must not be written: *Alternatives considered* row 2. |
| `CLAUDE.md` *Framing and research* (read) | This frame holds *What the daemon could do beyond the issue*, and the flow was thought through against the tools a developer uses every day (*The flow, against the tools of every day*). |
| `docs/testing.md` *The layers*, *A case that only reads an input is a call*, *The runs of a work item* (read) | Each planned case goes into a file that already names the lightest layer its cases need. A reader of an input (a routing, a pull request's read) is called in the case's process, with one end-to-end case for each arm. A phase runs the files it changed and the files that read what it changed, and the built-app files once at its end where it changed what the app is built from. |
| `docs/design.md` principle 8 and *A pull request that changes the window carries its screenshots* (read) | Each new form gets its row in *Components and their states* in both editions, in the pull request that draws it, and a new view joins the screenshot run's list in both editions. |
| `scripts/documents-check.mjs` (read) | Each `docs/*.md` and `README.md` keeps its Korean twin with as many lines opening with `#` and with `|`. Every document change of this work lands in both editions. |
| `docs/roadmap.md` *Releases and the tracker*, the bullets on the release branch and on squash (read) | This repository's release branches are named `release/v<version>`, and a release's pull requests merge into its branch by squash, which a ruleset enforces. |
| The plugin's `skills/implement/orchestration.md` *What the answer writes* and *Under agentic*, and `skills/implement/routing-question.md` *Question 1* (read, 0.41.0) | A source weighed and not copied. Its answers `agentic`, `complete`, `manual` and `direct` set rows. Its `direct` writes no declaration, and its commits carry `IADD-Routing: no work item`. Its exit stands last in the question. A route is raised and never lowered. |
| `pr-check/lib/routing.py#parse`, probed (executed: `python3 -I test_tmp_routing_probe.py <clone>/pr-check/lib` on a `git clone --no-local` of `cb3ac96c` under the scratch directory) | A routing with an `Inspection` row parses as before, the row ignored. A routing whose `Destination` reads `merge into the release branch` parses as `None`: no declaration. |
| `gh repo view --json defaultBranchRef,squashMergeAllowed,mergeCommitAllowed,rebaseMergeAllowed,viewerDefaultMergeMethod` in this repository (executed, 2026-11-29) | `{"defaultBranchRef":{"name":"main"},…,"viewerDefaultMergeMethod":"SQUASH"}`. One call gives the default branch Owlery never merges into and the method GitHub's own merge button offers first. |
| `gh pr merge --help` and `gh pr checks --help`, gh 2.100.0 (executed) | `--match-head-commit SHA` makes GitHub refuse a merge where the pull request's head moved, and `--squash`, `--merge` and `--rebase` name the method. `gh pr checks --required` lists the required checks alone, which the merge does not read (*Alternatives considered* row 7). |
| `git grep -n -P 'merges nothing|The person merges|머지하지 않|머지는 사람이' -- . ':!agentory/threads/1795908406-the-window-offers-a-route-for-each-work-item'` at `cb3ac96c` (executed) | Ten lines, in `README.md`, `README.ko.md`, `docs/iadd.md`, `docs/iadd.ko.md`, `docs/architecture.md`, `docs/architecture.ko.md`, `apps/desktop/src/daemon/github.ts`, `apps/desktop/test/chain-run.ts`, `docs/roadmap.md` and `docs/roadmap.ko.md`. *Removes* names each line the build changes, and *Kept lines* gives the reason for each kept one. |
| `git grep -n -i 'pr merge\|mergePullRequest' -- apps/desktop/src pr-check` at `cb3ac96c` (executed) | Prints nothing: no code of the tree merges a pull request. The merge is new and extends `github.ts`'s calls of `gh`. |
| `apps/desktop/src/daemon/chain.ts#stepOwed` and `#routingText` (read) | The order reads no row of `routing.md`: a hand-written `straight to the PR` still owes round 1. `routingText` writes fixed rows. No stored field of a work item names a route (`repositories.ts#StoredWorkItem`, `shared/protocol.ts#WorkItem`, read). |
| #310's body, the finding of #127's phase 3 (read; nobody's probe of this frame, answerer #310's framer) | A role session's commands reach no outside host, so no role session can call GitHub to merge. The merge is the daemon's code alone. |

### The name "no work item"

In the window a work item is the branch, the worktree and the inbox line milestone 1 built. In the records it is a directory under `agentory/threads/`. The route with no IADD work item keeps the window's work item and writes no directory. So:

- The records keep their vocabulary, which the check reads: the trailer `IADD-Routing: no work item` and the title "Not judged: no work item is declared" speak of the records' work item, and stay.
- The window never says "no work item". It names the route **Direct, no records**, and its sentences say "no records" (*Data & interfaces*, *The window's words*).
- `docs/iadd.md` names it *the direct route* and states once which of the two is absent.

### The flow, against the tools of every day

A developer presses ⌘N, names the work and picks the base and the pane, as today, and now the route and where the run ends. The defaults are the whole Owl Chain and "Open the pull request", so a person who reads neither field gets the run of today. A typo fix takes "Direct, no records": the Claude Code pane opens without the Owl Chain, its commits end with the trailer, and the person pushes and opens the pull request with `gh pr create` or on GitHub's page, as they would without Owlery, and the check passes it as not judged. GitHub's own merge button offers the repository's default method and "Enable auto-merge". Owlery's merge takes the same default method (`viewerDefaultMergeMethod`) and does not use auto-merge, for the reason *Alternatives considered* row 6 gives. A release branch is where a developer already merges work before the release goes to `main`, as this repository does under the owner's delegation, so the merge destination names that branch in its label and is offered only where the base is one.

## Scope

### In

1. **The routes, written once, in `docs/iadd.md` *The records* (both editions).** A subsection *A work item's route*, before *A work item's directory*, holds the table of routes and the table of destinations of *Data & interfaces*, with the rows of `routing.md` that name each, who may choose each, and the statement of *The name "no work item"*, and ends with a `check:` line naming the cases of *User scenarios* rows 1, 2, 4 and 5. The row `routing.md` of *A work item's directory* names the two new rows `Inspection` and `Merge` with their answers. The row *How a run ends* of *How Owlery runs IADD* says that a run ends where its route's destination puts it, and cites the subsection. #371, #220 and #222 read this subsection. The code that writes and reads the rows is held to the table as every record form of `docs/iadd.md` is: written from it, and read against it at review.
2. **`docs/iadd.md` *What holds for every workflow* 7 changes first (both editions), with the README's merge sentence.** Item 7 says: Owlery opens a pull request only at a cleared head, posts the check `inspection` and writes no review; it merges a pull request only where the person chose the merge destination for its work item, only into a release branch, only while the inspection is cleared at the pull request's head and every check GitHub lists on that head has passed, and never into the repository's default branch. `README.md` *The inspection check on GitHub* (both editions) replaces "Owlery writes no review and merges nothing. The person merges." with the same rule in one sentence, and its table gains the row of *Scope* item 3's title. `pr-check/README.md` names that title beside "One with no cleared inspection there gets a failed check". The new text holds none of the spellings of *The searches*.
3. **The check titles a route with no inspector.** `pr-check/lib/routing.py#parse` reads the optional rows `Inspection` (`the inspector`, `none`) and `Merge` (`the person`, `Owlery`) on the terms of the optional rows it reads today: an absent or unreadable answer reads as `None`, which every reader takes as `the inspector` and `the person`. `chain_check.py` gives the failed title `Not cleared: the work item's route takes no inspection` where the inspection arm refused and every work item whose inspection arm refused answers `Inspection` with `none`. Where one of those work items reads otherwise, the title stays `Not cleared: no inspection at the head commit`. The check still fails: no pull request reaches the base without a cleared inspection. A lapsed inspection keeps its own titles.
4. **The daemon's one reader of a route.** `decision-record.ts` gains `routeRows(text)`, which reads `Review`, `Destination`, `Inspection` and `Merge`, and gives the `branch` too, so `declaredBranch` reads through it, with the check's strictness: `Review` and `Destination` as `declaredBranch` reads them, and the two optional rows as `routing.py` does. Every reader of the daemon and of the chain command reads a route through it.
5. **The order follows the route.** `Standing` gains the route's `review` and `inspection`, read in `standingOf` from `routing.md` as the head holds it. `stepOwed` then decides, after the question that parks:
   - under `Review` `straight to the PR`, no round is owed and no round record is read by the order: the first step is the gate, then the inspection, then `cleared`;
   - under `Inspection` `none`, the step where the order would owe the gate is the new step `reviewed`, with the last round, and the order owes no gate and no inspection;
   - every other route reads as today.
   `inspection-state.ts` needs no new rule, since with no verdict block it gives no inspection; it gains only `owedSays`'s sentence for `reviewed`. The daemon's `runChain` rests a chain at `reviewed` with `reviewedSays(round)`: "Review round N left nothing open. The work item's route takes no inspection, so the chain ends here." The chain command's `owed` prints `{"step":"reviewed","round":N}` and tells the daemon that the pane's stage ended, as it does for `cleared`.
6. **A first start writes the route the person chose.** `chain.ts#routingText` takes a route answer, `RouteAnswer` of *Data & interfaces*, or none. With none it writes today's text. With one it writes the route's rows from the tables of *Data & interfaces*, the line `Answered <date> by the person, in the "New work item" form of Owlery's window.`, and a *Why this way* that names the route and the destination in the window's words. A route left to the orchestrator writes the rows of the whole Owl Chain and `Automation` `yes`, the line `Answered <date> by the person, who left the route to the orchestrator.`, and a *Why this way* that says Owlery's code holds no judgment of the route (#51), so it wrote the whole Owl Chain. `stage-records.ts#declaredDirectory` passes the answer through. The chain command's `start` reads the answer from `OWLERY_ROUTE`, refuses a value that does not read and names it, and refuses the direct route: "This work item's route makes no IADD records, so no chain runs for it." Its `--automation` keeps its meaning and is written beside the route's rows. Under a route left to the orchestrator, `--automation no` is refused, since that route writes `yes`. A routing that stands is never rewritten.
7. **A pane's session reads the route through the bundle and the chain command.** `apps/desktop/role-bundle/skills/inspection/SKILL.md` gains the row `reviewed` in *The loop*'s table: the rounds hold and the route takes no inspection, so the chain ends; the session opens no pull request unless the person asks for one in this run, and such a pull request fails the check under *Scope* item 3's title. The loop runs `owed` "until it prints `cleared` or `reviewed`". The row `cleared` keeps "Where the work goes to a pull request". The bundle states no list of routes: the chain command reads the rows from `routing.md` and the answer from `OWLERY_ROUTE`, so the list has its one home in `docs/iadd.md`. The paragraph of `docs/architecture.md` (both editions) that opens **In a pane the session runs each stage** names the step `reviewed`, how `start` reads `OWLERY_ROUTE`, and the route in the daemon's paragraph, beside `ceiling`.
8. **The "New work item" form offers the route and the destination.** Under "Open" stand two fields in the form of a field, "Route" and "When it is done", with the options, the order, the defaults and the hints of *The window's words*. "Merge into <base>" is offered only where the base the form holds is a release branch (*Data & interfaces*). Under "Review only" the second field holds "Stop at the branch" alone. Under "Direct, no records" the second field is hidden, and the route's hint says the pane's own agent opens any pull request. Both fields are hidden, and no route is sent, where "Register the repository only" is checked and where the daemon's plan says the repository is not on the Owl Chain, since a route then means nothing. The `createWorkItem` message carries `route`, `RouteChoice` of *Data & interfaces*. The daemon refuses a route that does not read, and a merge destination whose base is no release branch, with a sentence the form shows, and creates nothing. `StoredWorkItem` keeps the choice with the time it was answered, and `WorkItem.route` carries the route the window shows: the one `routing.md` at the head names where the directory stands, and the stored choice before it. A work item made before this work keeps `route: null` and runs as today. `docs/product.md` *Foundation* (both editions) gains one paragraph, with its `check:` line: the form takes the route once, at the creation, and a later change is the person stepping in, by an edit of `routing.md` that the next step owed follows. `docs/design.md` *Components and their states* (both editions) gains the row "The route of the "New work item" form".
9. **A pane of the work item carries its route.** `PaneStart` gains the stored route. A Claude Code pane that carries the Owl Chain holds `OWLERY_ROUTE` (*Data & interfaces*), which `hooks.ts#PANE_VARIABLES` names, so `withoutPaneVariables` keeps it out of the broad gate's command and of a daemon started in a pane. A Claude Code pane of a work item on the direct route carries no role bundle and no `OWLERY_CHAIN`, and its system prompt ends with the direct head, `pane-chain.ts#directHead`: "This session makes a change with no IADD records. End each commit's message with the trailer `IADD-Routing: no work item`. Its pull request is not judged by the check `inspection`." The head is a file of the run folder, as the Owl Chain's head is.
10. **The daemon's chain refuses the direct route.** `Daemon#whyNoChain` gives "The work item's route makes no IADD records, so no chain runs for it." where the stored route is direct and no directory names the branch. `Daemon#startChain` passes the stored answer to `declaredDirectory`.
11. **The window's line says the route took no inspection.** Where a work item's route takes no inspection and the order owes `reviewed` at its head, the daemon sends `WorkItem.reviewed`, the head's commit, read with the inspection at each read of the branch. The line's text, where nothing says more (`view.ts#inspectionLine`), is "Reviewed: the route takes no inspection", and its state is the one the line takes with no inspection, until #56 sets it. The view's foot keeps the inspection's place blank and says the same sentence under it. `docs/design.md` (both editions) states the words in the row "The inspection's place".
12. **The daemon merges into the release branch where the person chose it.** `github.ts` gains `repositoryFacts` (`gh repo view --json defaultBranchRef,viewerDefaultMergeMethod`), `mergePullRequest` (`gh pr merge <url> --<method> --match-head-commit <head>`), and `baseRefName` and `isDraft` among what `viewPullRequest` keeps. `chain.ts#mergeOwed` (*Data & interfaces*) decides from values alone. The watch (`Daemon#watched`, `#readPullRequest`) reads a work item that owes a merge whether or not a client is connected, finds the branch's open pull request through `openPullRequests` where the daemon stores none, as for a pull request a pane's session opened, and merges where `mergeOwed` says so. A merge that GitHub refuses stores the refusal's sentence on the pull request, and is asked again only where the head or the checks changed. `PullRequest.held` carries why Owlery did not merge a pull request that owes a merge, and the work item's view shows it under the pull request. The paragraph of `docs/architecture.md` (both editions) that opens **After a cleared inspection the daemon pushes** says what the daemon calls `gh` for, the merge among it, and that a work item owing a merge is read on the timer whether or not a client is connected. `github.ts`'s head comment and `test/chain-run.ts#ghStandIn`'s comment say what is merged and when.
13. **Screenshots.** The screenshot run's scene gains a work item whose route took no inspection and whose rounds hold, so the inbox shows its line, and the run captures the "New work item" form with "Review only" chosen. `docs/design.md` *A pull request that changes the window carries its screenshots* (both editions) adds "the "New work item" form" to its list of views, and the new work item to the scene's sentence. The pull request carries each shot in Night watch's dark and light appearances and in each theme that draws the form or the line otherwise.
14. **Cases hold each route, each title and the merge's rule**, as *User scenarios & acceptance* lists, each shown red as contract rule 15 asks.

### Out, and why

- **A control of the window that changes a route after the creation.** The issue makes a later change the person stepping in, recorded with its grounds and followed from the next step owed. An edit of `routing.md` committed on the branch is that, and the order already reads the file at the head. *What the daemon could do beyond the issue* names the control.
- **The orchestrator's judgment (#51), the batch (#53), the pane's route question (#220), the approval line (#222) and the inbox's states (#56).** Each reads this work's list and rows and holds its own build. This work sends `WorkItem.route` and `WorkItem.reviewed`, which #222 and #56 read.
- **IADD's own invariant 7.** The owner decides it apart from this work.
- **A repository's own name for a release branch.** `frame/questions.md` row Q2 holds it, with its default.
- **GitHub's auto-merge, the merge of a settle's pull request (#239), and a merge of a release into `main`.** *Alternatives considered* row 6 gives the first, #239 holds the second, and no route, setting or delegation does the third.
- **The `Planning` and `Implementation` rows of a route.** The bundle holds no framer and no crafter stage, so a route the window writes keeps `the session` in both, as today. #52 and #54 change them with their stages.
- **Asking `Automation` in the window.** No issue of this work asks it, and #220 sets it from the route in a pane.

### Kept lines

Phase 1's and phase 4's search keeps these kinds. The keep files hold the lines.

| Kind | Where | Why it stays |
|---|---|---|
| The history of milestone 2 | `docs/roadmap.md` and `docs/roadmap.ko.md`, the row of milestone 2, "The person merges" | It states what milestone 2 built, a named moment that stays true (contract rule 19). Kept in `keep-1.txt` and `keep-4.txt`. |
| The daemon's pull request stage, before the merge is built | `docs/architecture.md` and `docs/architecture.ko.md`, the paragraph opening **After a cleared inspection the daemon pushes**; `apps/desktop/src/daemon/github.ts`, its head comment; `apps/desktop/test/chain-run.ts#ghStandIn`, its comment | Each states the code as it stands until phase 4. *Scope* item 12 rewrites each in phase 4, so they stand in `keep-1.txt` and not in `keep-4.txt`. |

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| 1. The check titles a route with no inspector | Given a ready pull request whose work item's `routing.md` answers `Inspection` `none` and holds settled rounds and no `inspection.md`, when the check runs, then it fails titled `Not cleared: the work item's route takes no inspection`. Given the same routing without the row, the title stays `Not cleared: no inspection at the head commit`, and so it does where one of two judged work items answers `none` and the other does not. | `apps/desktop/test/pr-check.test.ts`, three cases beside those at its lines 655 to 672, shown red against the unchanged `chain_check.py` |
| 2. The readers of a route agree | Given each routing of *Data & interfaces*' tables, and an `Inspection` or a `Merge` answer outside its vocabulary, when `decision-record.ts#routeRows` and `routing.py#parse` read it, then both give the same route, the unreadable answer reading as `the inspector` and `the person`. | `apps/desktop/test/decision-record.test.ts`, calls; `apps/desktop/test/decision-record.test.ts`, one case that runs `routing.py` over the same texts, beside the group that already runs it |
| 3. The document's tables and the code agree | Given `docs/iadd.md` *A work item's route* in both editions, when the review reads each route's rows and each destination's rows against `routingText`, `routeRows` and `routing.py#parse`, then each matches. | read at review, as every record form of `docs/iadd.md` is; no case reads `docs/iadd.md`, so a change of the document alone keeps the suite skipped (`docs/testing.md` *A document the suite reads*) |
| 4. The order follows each route | Given a standing under each route, when `stepOwed` reads it, then the inspection alone owes the gate with no round, the review alone owes `reviewed` where the whole chain would owe the gate, and the whole Owl Chain and a routing with no `Inspection` row owe what they owe today. End to end, a daemon's chain under the review alone rests at `reviewed` with `reviewedSays`. | `apps/desktop/test/chain.test.ts`, calls of `stepOwed` and one chain end to end |
| 5. A pane's `start` and `owed` follow the route | Given a worktree whose environment names `OWLERY_ROUTE` for the review alone, when the session runs `start`, then the routing holds the route's rows and the person's answer with its date, and `owed` after the rounds settle prints `reviewed`. Given the direct route, `start` refuses with its sentence. Given a value that does not read, `start` refuses and names it. Given no `OWLERY_ROUTE`, `start` writes today's text. Given a route left to the orchestrator and `--automation no`, `start` refuses. | `apps/desktop/test/chain-command.test.ts` |
| 6. The form offers the routes | Given the "New work item" form on a repository on the Owl Chain, when it opens, then "Route" stands on "Whole Owl Chain" and "When it is done" on "Open the pull request"; "Merge into <base>" is offered only where the base is a release branch; "Review only" leaves "Stop at the branch" alone; "Direct, no records" hides the second field; "Register the repository only" hides both. A creation sends the route, and the daemon stores it, and refuses a merge destination whose base is no release branch. | `apps/desktop/test/work-item-form.test.ts` (built app); `apps/desktop/test/daemon-work-items.test.ts` for the stored route and the refusals |
| 7. A pane carries its route | Given a work item on the review alone, when a Claude Code pane starts in it, then its environment holds `OWLERY_ROUTE`, and `withoutPaneVariables` drops it. Given the direct route, the pane's command carries no `--plugin-dir`, and its system prompt ends with the direct head. | `apps/desktop/test/hooks.test.ts` and `apps/desktop/test/pane-chain.test.ts` |
| 8. The line says the route took no inspection | Given a work item whose route takes no inspection and whose head owes `reviewed`, when the inbox draws it, then its line says "Reviewed: the route takes no inspection". | `apps/desktop/test/view.test.ts`; `apps/desktop/test/daemon-inbox.test.ts` for `WorkItem.reviewed` |
| 9. The daemon merges only at a cleared head with every check green, and never into the default branch | Given a routing that answers `Merge` `Owlery` and an open pull request into `release/x`, when `mergeOwed` reads it with a cleared inspection at the pull request's head, every listed check passed with `inspection` among them, the head the daemon read and a base that is not the default branch, then it owes the merge, with the repository's default method. It owes none for a base that is the default branch, a base `main` that is not the default branch, a base that does not begin `release/`, a pending or a failed check, a list without `inspection`, a lapsed inspection, a moved head, a draft, and a routing that answers `Merge` `the person` or holds no such row. End to end, the watch merges once through the stand-in `gh` with `--match-head-commit`, with no client connected, and refuses one arm with its sentence on `held`. | `apps/desktop/test/pull-request.test.ts`, calls of `mergeOwed`; `apps/desktop/test/chain-pull-request.test.ts`, the two cases end to end |
| 10. The documents hold | Given the changed documents, when the documents' leg runs, then every twin holds as many `#` and `|` lines, and the searches of *The searches* print nothing. | `node scripts/documents-check.mjs` from the repository's top; the searches of phases 1 and 4 |

## Data & interfaces

### The routes (the table `docs/iadd.md` holds)

| Route | The window's words | What runs | `routing.md` | Who may choose it |
|---|---|---|---|---|
| The whole Owl Chain | Whole Owl Chain | every stage of the Owl Chain's skeleton: review rounds with their fix passes, the broad gate, the inspection | `Review` `through the review chain`, `Inspection` `the inspector`; a routing with no `Inspection` row reads the same | the person, or the orchestrator where the route is left to it |
| The inspection alone | Inspection only | the broad gate and the inspection, with no review round | `Review` `straight to the PR`, `Inspection` `the inspector` | the person, or the orchestrator |
| The review alone | Review only | review rounds with their fix passes, and no broad gate and no inspection. The chain ends at the step `reviewed`, and a pull request of the branch fails the check, titled `Not cleared: the work item's route takes no inspection` | `Review` `through the review chain`, `Inspection` `none`, `Destination` `stop before the pull request` | the person alone |
| The direct route | Direct, no records | one agent in the person's pane, with no directory under `agentory/threads/`. Each commit ends with `IADD-Routing: no work item`, and the check passes the pull request as `Not judged: no work item is declared` | no `routing.md` | the person alone |

A route **left to the orchestrator** ("Leave it to the orchestrator") is no route of its own: the orchestrator chooses the whole Owl Chain or the inspection alone and writes its grounds. Owlery's code holds no such judgment yet, and #51 builds it, so Owlery writes the whole Owl Chain's rows and says so in *Why this way*. A route outside IADD, the review alone or the direct route, is never the orchestrator's choice.

### The destinations

| Destination | The window's words | `routing.md` | Where it is offered |
|---|---|---|---|
| Stop at the branch | Stop at the branch | `Destination` `stop before the pull request` | every route but the direct one, and the only one under the review alone |
| Open the pull request | Open the pull request | `Destination` `open the pull request`, `Merge` `the person`; a routing with no `Merge` row reads the same | the whole Owl Chain, the inspection alone and a route left to the orchestrator; the default |
| Merge into the release branch | Merge into the release branch (the answer carries no base) | `Destination` `open the pull request`, `Merge` `Owlery` | the same routes, where the work item's base is a release branch, by the person alone |

A `Merge` row under `stop before the pull request` reads as `the person`. A **release branch** is a branch whose name, without a remote's name, begins `release/`, and which is not the repository's default branch. Owlery merges into no other branch.

### `routing.md`'s new rows

| Row | Answers | Absent or unreadable reads as | Read by |
|---|---|---|---|
| `Inspection` | `the inspector`, `none` | `the inspector` | `stepOwed`, the check's title, the window's line, #222 |
| `Merge` | `the person`, `Owlery` | `the person` | `mergeOwed` |

Both are optional, for the reason `routing.py#parse` gives its optional rows: a required row would turn every routing written before it into no declaration. A third `Destination` answer was not taken (*Alternatives considered* row 2).

### The protocol and the store

```ts
type RouteName = "whole" | "left" | "inspection" | "review" | "direct";
type DestinationChoice = "stop" | "pull-request" | "merge";
// The person's answer in the form; `destination` is null for the direct route.
interface RouteChoice { route: RouteName; destination: DestinationChoice | null }
// createWorkItem gains: route?: RouteChoice
// StoredWorkItem gains: route: (RouteChoice & { answeredAt: number }) | null
// WorkItem gains:       route?: { route: RouteName; destination: DestinationChoice | null } | null
//                       reviewed?: string | null   // the head's commit, where the order owes `reviewed` there
// PullRequest gains:    base: string; draft: boolean; held: string | null
```

`WorkItem.route` reads `routing.md` at the head where the directory stands, as `whole`, `inspection` or `review`, and the stored choice before it. A daemon of an earlier build sends no such field, and a client reads its absence as no route. A stored work item of an earlier build reads `route: null`.

### The pane's environment

`OWLERY_ROUTE` holds one line of JSON, `{"route":"review","destination":"stop","answered":"2026-11-29"}`, the date being the day of the creation on the person's clock. It is set only on a pane that carries the Owl Chain and whose work item stores a route.

### `RouteAnswer`, the step and `mergeOwed`

```ts
interface RouteAnswer { route: Exclude<RouteName, "direct">; destination: DestinationChoice; answered: string }
// Step gains: { is: "reviewed"; round: number }
function mergeOwed(given: {
  merge: "the person" | "Owlery";      // the `Merge` row at the head
  destination: string | null;          // the `Destination` row at the head
  pullRequest: PullRequest;            // as the watch read it
  head: string;                        // the branch's head the daemon read
  inspection: Inspection | null;       // the daemon's reading at that head
  defaultBranch: string;               // from `repositoryFacts`
}): { owed: true } | { owed: false; why: string | null };
```

`why` is null where nothing was asked of Owlery, as for a routing with no merge destination, and a sentence otherwise, which `held` carries.

### The window's words

| Field | Options, in order | The hint under the field, for the option chosen |
|---|---|---|
| Route | "Whole Owl Chain", chosen when the form opens; "Leave it to the orchestrator"; "Inspection only"; "Review only"; "Direct, no records" | "Review rounds, the broad gate, and an inspection by an agent that built none of the work." · "The orchestrator chooses the whole chain or the inspection only, and writes why. Until it can judge, it takes the whole chain." · "The broad gate and an inspection, with no review round." · "Review rounds and nothing after them. The pull request's check fails, since no inspection clears it." · "One agent makes the change in this pane, with no records. Its pull request is not judged, and the pane's agent opens it." |
| When it is done | "Open the pull request", chosen when the form opens; "Stop at the branch"; "Merge into <base>" where the base is a release branch | "Owlery opens the pull request once the inspection is cleared." · "The branch stays where the chain leaves it." · "Owlery merges the pull request into <base> once its inspection is cleared at its head and every check has passed. Owlery never merges into <default branch>." |

The line says "Reviewed: the route takes no inspection". The daemon's chain says `reviewedSays`. The check's title is `Not cleared: the work item's route takes no inspection`.

### The searches

Phases 1 and 4 run, from the repository's top:

```
git grep --no-color --no-line-number -P 'merges nothing|The person merges|머지하지 않|머지는 사람이' -- . ':!agentory/threads/1795908406-the-window-offers-a-route-for-each-work-item' | LC_ALL=C sort | diff - agentory/threads/1795908406-the-window-offers-a-route-for-each-work-item/frame/keep-<N>.txt
```

Run at `cb3ac96c`, the search prints the ten lines *Grounding* names, so it can fail: a sentence left standing prints a `<` line. The text this work writes for item 7, the README and the architecture paragraph avoids the four spellings, the Korean ones among them: the Korean edition writes the rule as what Owlery merges into, as "Owlery가 머지하는 곳은 … 뿐입니다", and never as "머지하지 않습니다".

## Rule changes

- nothing
  why: this work item's subject includes the policy root's own text, so it writes each rule it changes into `docs/` and `README.md` in its pull request, as *Scope* items 1, 2, 7, 8, 11, 12 and 13 state. `docs/iadd.md` *What holds for every workflow* 7 has to change before the code that merges lands (#372's decision of 2026-11-29), and #371, #220 and #222 read the list of routes as a document that stands, which a section left for the settle would not be until after the release.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The sentences that Owlery writes `open the pull request` for every work item it routes and that no screen offers `stop before the pull request` | `docs/iadd.md` *How Owlery runs IADD*, row *How a run ends*, both editions | *A work item's route*, the destinations' table (*Scope* item 1) |
| "writes no review and merges nothing" | `docs/iadd.md` *What holds for every workflow* 7, both editions | item 7's new text (*Scope* item 2) |
| "Owlery writes no review and merges nothing. The person merges." | `README.md` *The inspection check on GitHub*, both editions | the sentence of *Scope* item 2 |
| "it writes no review and merges nothing", and "while a client is connected" for a work item that owes a merge | `docs/architecture.md`, the paragraph opening **After a cleared inspection the daemon pushes**, both editions | the paragraph's new text (*Scope* item 12) |
| "calls `gh` for nothing else: it writes no review and merges nothing" | `apps/desktop/src/daemon/github.ts`, its head comment | the comment's new text (*Scope* item 12) |
| "Owlery writes no review and merges nothing" | `apps/desktop/test/chain-run.ts#ghStandIn`, its comment | the stand-in answers `pr merge` and `repo view`, and the comment names the calls it answers |
| The fixed rows of a first start's routing, and "the work goes through the review chain to a pull request" | `apps/desktop/src/daemon/chain.ts#routingText` and its docstring | the route's rows (*Scope* item 6); with no answer the text stays as today |
| `Review` and `Destination` as the only rows of a route a reader knows | `apps/desktop/src/daemon/decision-record.ts#REVIEW_ANSWERS` and `#DESTINATION_ANSWERS` | `routeRows`, which reads the four rows in one place (*Scope* item 4) |
| "Run `owed` again after each step, until it prints `cleared`." | `apps/desktop/role-bundle/skills/inspection/SKILL.md` *The loop* | "until it prints `cleared` or `reviewed`" (*Scope* item 7) |

This work adds two optional rows, a step, a check title, a pane variable and a merge. What each takes out in return: the title takes out the reading of a route's failure as a broken pull request, which #370's owner met, and adds no mark of a blocked step, since the failure stands and only its words name its cause. The two rows replace the prose #370's work item wrote, which no reader read. The step `reviewed` replaces the gate the order owed on a route that never runs one, so nothing of its own goes. The variable follows `OWLERY_BASE`'s form, and `withoutPaneVariables` removes it where the others go. Nothing else of the tree stood on the old facts beyond the rows above.

## What the daemon could do beyond the issue

- **Show what a shorter route saved.** The ledger holds each stage's cost by work item, so the inspection sheet could show, beside a route's cost, what the rounds of the whole chain cost on the repository's earlier work items. It is #51's evidence and the sheet's design: an issue.
- **Raise a direct route that outgrew itself.** The daemon sees a direct work item's commits and could say on its line when its diff passes what a small change holds, as the plugin raises `direct` to a work item and never lowers it. Its bound is a judgment: an issue.
- **Change a route from the view.** A control that writes the edit of `routing.md` with the person's grounds, which the order follows from the next step: an issue (*Scope*, *Out*).
- **Offer the archive once Owlery merged.** A work item whose pull request Owlery merged into the release branch could offer its archive on its line: an issue.
- **Start the settle after a release's last merge.** The same rule of a release branch is what #239 needs for its trigger, and the daemon sees each merge it makes. #239 holds it.

None is both cheap and inside this issue's scope, so this work takes none of them.

Framed 2026-11-29 by framer, before the build.
