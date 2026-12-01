# Implementation Plan: the approval line hides a handed-over work item's framer

## Technical context

The tree as read at `f48dd319`. The build starts after the release's part that splits the view has merged, and reads each unit below where the splits left it; the file named is the one that held the unit at `f48dd319`.

- `apps/desktop/src/shared/protocol.ts`: the work item's message, which gains H1. Its structural assumption is the design's *Grounding* fact "The route the window shows is not always the routing's".
- `apps/desktop/src/daemon/inspection-state.ts` and `apps/desktop/src/daemon/decision-record.ts`: the read of the routing at the branch's head. *Grounding* facts "The routing's rows are read already" and "The daemon reads the routing at the branch's head for the window".
- `apps/desktop/src/daemon/daemon.ts`: where the work item's message is composed. The same *Grounding* fact as the protocol's.
- `apps/desktop/src/renderer/view.ts`: the approval line's places (`ROUTE_PLACES`, `approvalPlaces`, `placeStarted`), and the summary's comparison of a work item with the look (`changesSince`), which S8 holds. *Grounding* facts "The line reads the work item alone" and "A place counts as started by its note".
- `apps/desktop/test/screenshots.test.ts` and `apps/desktop/test/screenshots.ts`: the scene and its views. *Grounding* fact "The screenshot scene holds no hand-over as a hand-over writes it".
- `apps/desktop/src/daemon/chain.ts`: read, not changed. *Grounding* facts "Who writes which rows" and "The frame stage does not depend on the route".

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The rows travel as a field of the work item's own, H1, read from the routing at the head | A reader has two fields to read for one routing. | chosen: the rows are the routing's and not the route's. A change of the route rewrites neither row, and the daemon shows the stored answer as the route while that change waits, so only a field outside `route` keeps the framer's place through that wait (S6). |
| The rows travel inside `route` | While a change of the route waits for its commit, the message's `route` is the stored answer, which holds no row. The framer's place then leaves the line and comes back at the commit. | rejected |
| The view reads `routing.md` itself | The line reads the work item's message alone, and the renderer reads no file of a worktree. | rejected |
| The daemon takes the rows from the read of the routing it already makes for the route, at each read of the branch | A reader that fails gives neither the route nor the rows. | chosen: one read of `routing.md` a branch read, one lifetime for the route and the rows, and one place where git's failure is caught. The rows' read is the route's subject, so its unit stands in the module that holds the read of the route at the head after the daemon's split, and the composition root gains none. |
| The framer's place follows H1's `planning` under every route that draws a line | A routing that names a framer in a repository whose chain never runs a frame shows a place that stays "Not started". The place says the truth of the routing there. | chosen: the chain owes the frame by the `Planning` row and by no route (*Grounding*, "The frame stage does not depend on the route"), so the line shows the stage wherever the chain will run it. |
| The framer joins the rows of `ROUTE_PLACES` | The table is keyed by the route, and no route says who plans. A hand-over's route and a pane's route of one name would draw one line. | rejected |
| `ROUTE_PLACES` is kept, and H1 adds to what it gives | Two sources decide the places, the route and the rows, and a later reader has to know both. | chosen: the premise that keeps the table is that a route stands where no row does. It holds: the stored answer of a work item with no routing at its head, and a work item with no route at all, carry a route or none and no row (*Grounding*, "The route the window shows is not always the routing's" and "The line reads the work item alone"). |
| `ROUTE_PLACES` is replaced by a place for each role read from its own row of the routing, `Planning`, `Implementation`, `Review` and `Inspection` | A work item whose head holds no routing has no row, so the table by route would have to stay beside the rows for it, and the route the person just chose in the view would not move the line until its commit. | rejected |
| Under `Implementation` `the session`, the crafter's place stays and names the person's session, "Your session" | The note is a third word for a place that has not started, and a reader of the code has to know that it is no start. | chosen: the build is a step of every work item that draws a line, so a line with no crafter's place reads as a line with no build, which is the misreading the issue reports of the framer. "Not started" there promises a crafter that the daemon never starts. "Your session" says who acts next. The words are two, in no first person, as `docs/design.md` *The voice of the window's words* asks. |
| Under `Implementation` `the session`, the crafter's place is drawn only where something says of it | Before the first commit the line starts at Proofer, "Not started", and nothing on it says that a build comes first or whose it is. At the first commit a place appears and the others move. | rejected |
| Under `Implementation` `the session`, the crafter's place says "Not started", as now | The person waits for a crafter that never starts. The issue names this as wrong. | rejected |
| Under `Planning` `the session`, the framer's place stands only where something says of it, as now | A person whose session draws a frame sees no place for it until the frame is committed. | chosen: a session that plans owes no frame for every work item, so a place that named the session would stand unstarted for the whole life of each work item that takes none. The issue calls today's line right there. |
| Under `Planning` `the session`, the framer's place names the person's session | Every work item of a pane that takes no frame shows a first place that never ends. | rejected |
| The scene's request is written by the routing's writer in its hand-over form, and the view `batch` is the shot of a handed-over work item before its frame starts | The view's wait and its committed shots change, and so does the second work item's line, whose crafter is now the daemon's. | chosen: the scene already tells that story at that view, a route judged and a frame not started, and its routing as written today is one no hand-over writes. A view costs a step of the built app's run and a member of `VIEWS`, and this one is there. |
| A new view of the screenshot run for the handed-over work item | One more work item of the scene and one more step of a run that the budget of `docs/testing.md` *The budget* reads, while the request's routing stays unlike a hand-over's. | rejected |
| One phase | The phase's diff reaches the protocol, the daemon and the view at once. | chosen: H1 with no reader draws nothing a person sees, and the phase's heavy runs, the built-app files and the screenshot run, are taken once. |
| Two phases, the daemon's field and then the view | The first phase ships a field nothing reads, and the built-app files run at the end of each. | rejected |
| The words S4's place says to a pointer and a screen reader | Either wording is read by a person alone, and the case the build writes pins the one it takes. | left to the build: S4 fixes that the words say the person's session builds; no program reads them. |
| How the code knows that the place of S4 has not started | No party reads it: S4 fixes that the place is no button and takes the mark of a place not started. | left to the build: the result is fixed, and the way to it is inside the view's module. |
| Which test files hold the new cases, and which view of the scene holds S4's wait | The release's splits decide the files, and the scene decides which work item's routing names the session with no build. A reader finds a case by its name. | left to the build: no program reads a case's file, and the scene's view is found by reading the scene after the splits. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | *Scope* items 1 to 6, and H1 | In `apps/desktop`: `node scripts/test-in-electron.mjs test/<file>` for each test file the phase changed and each file `node apps/desktop/scripts/tests-reading.mjs <paths changed>` prints from the repository's top, which are files of the layers `logic`, `process` and `pty`; `pnpm run typecheck`; `OWLERY_BACKGROUND=1 pnpm run test:app` for the layer `app`, owed since the phase changes `apps/desktop/src/`; and the heavy command `screenshots` of `agentory/config.json`, `pnpm --filter @owlery/desktop run screenshots`. The runs on the real path, one for each *Done when* item of the issue: the rows arrive, by the case of S1, which starts a daemon over a worktree whose routing the tree's writer wrote; the framer's place from the start, by the screenshot run's wait at the view `batch`, in the built app with its own daemon and a committed routing (S9); a row that names the session, by the screenshot run's wait at a view of S4; the cases of the view and the shot, by the view's cases of S2 to S5 and the shots committed under `screenshots/`. No run spawns an agent or needs another platform, so the build takes each. The whole suite and the broad gate are the orchestrator's. | `fef9c245` |

## Overlap with the release

Read on 2026-12-01: each of the five other work items' issue, #532, and its branch on `origin`, which held `routing.md` and no frame (the design's *Grounding*). The rows below stand on what the spawn says each moves.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #532, the part that splits the view | `apps/desktop/src/renderer/view.ts` (`ROUTE_PLACES`, `approvalPlaces`), `apps/desktop/test/view.test.ts`, `apps/desktop/test/screenshots.test.ts` | #532's part | The split moves the code this work edits, and its review compares moved code with the original. This build has not started, so it reads the moved code once and the split carries no line of this work through its move. |
| #532, the part that splits the daemon | `apps/desktop/src/daemon/daemon.ts`, where the work item's message is composed, and the daemon's test file of a work item's route | #532's part | The same ground. This work's lines there are few, and merged first they would stand inside a move that is held to change no behaviour. |
| #532, the part that splits the daemon's other modules | `apps/desktop/src/shared/protocol.ts`, the work item's message | #532's part | The same ground. |
| #532, the part that adds the bound on a file's length | That part's case reads the length of every file under `apps/desktop/src` and `apps/desktop/test`, and this work adds lines to files there | #558 | A check that reads the whole tree merges after the content it reads. Either order holds: this build keeps each file it grows under the bound, as the release's structure rule asks of every work item. |
| #532, the part that splits the chain | Nothing: this work reads `apps/desktop/src/daemon/chain.ts` and changes none of it or of its cases | #532's part, which carries the version's move | No file meets. This work's build takes that part's merge with the base. |

## Operational impact

None. The work adds no migration, no environment variable and no dependency. H1 is an added, optional field of a message, which a window or a daemon of an earlier build reads as absent (S5, S10). This pull request does not carry the release's version move.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| | | | |
