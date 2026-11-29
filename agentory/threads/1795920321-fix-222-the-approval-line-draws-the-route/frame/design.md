# Design: 1795920321-fix-222-the-approval-line-draws-the-route

## Grounding

The tree as read at `a39aee09`, the routing commit on `e09974ab` of `release/v0.3.0`, and #372's built tree as read at `cd4d93e5`, the tip of `origin/feat/372-the-window-offers-a-route-for-each-work-item` on 2026-11-29, by `git show cd4d93e5:<path>`. This work is built on #372 as merged, so every coordinate below that names `cd4d93e5` is what the build starts from once the release branch holds #372.

| Policy clause | What it fixes for this work |
|---|---|
| `gh issue view 222 --json body,comments` (executed, 2026-11-29) | No comment. The section *Re-triaged on 2026-11-28* holds over the text above it: the line reads the routes #372 lists, the route stands in the view in the words of #372's list, the framer place is in no route until #52 lands and is drawn that way for every work item, not as "Not started", the inspector place under the review alone is not in the route and nothing on the line reads as cleared, and the direct route draws no approval line. Done when 1 leaves the form of a place out of the route to the frame, with its grounds (`plan.md` *Alternatives considered* row 1). |
| `routing.md` *Why this way* (read) | `Planning` `framer`, so this frame's mark names `framer`. The build starts once #372 merges. The merge into `release/v0.3.0` is delegated, and the merge into `main` stays the owner's. |
| `docs/iadd.md` *A work item's route* at `cd4d93e5` (read) | The routes and what each runs: the whole Owl Chain runs review rounds with their fix passes, the broad gate and the inspection; the inspection alone runs the gate and the inspection with no round; the review alone runs rounds and fix passes and no gate and no inspection; the direct route writes no directory under `agentory/threads/`. A route left to the orchestrator writes the whole Owl Chain's rows. The window's words for the routes are "Whole Owl Chain", "Inspection only", "Review only" and "Direct, no records". |
| `docs/iadd.md` *How Owlery runs IADD*, row *The parties* (read) | "The role bundle holds no framer and no tracer." So no route of Owlery's runs a framer, and a framer's place says something only where a work item's records hold a frame another tool wrote, or an open question names the framer. |
| `docs/design.md` principle 1 (read) | "The inspection's mark is the one thing in wax." The approval line's inspector place holds the inspection's place. A line that keeps an inspector place under the review alone keeps a blank inspection's place on it, which reads as an inspection still to come. |
| `docs/design.md` principle 8 (read) | The pull request that draws a form writes its row in both editions and leaves none to the settle. So this work rewrites the row "The approval line" of *Components and their states*, the row of the same name in *The themes*, and the sentence after the table, in both editions, in its pull request. |
| `docs/design.md` principle 9 and `apps/desktop/test/themes.test.ts:223` (read) | Words stand at 4.5 to 1 against their ground. The test holds `--ink-faint` to that floor at rest and under the pointer, so the route's words can take the form of the heading's existing part `sum`, `.detail h3 .sum` (`apps/desktop/src/renderer/index.html:158` at `cd4d93e5`), which draws in `--ink-faint` at weight 500. |
| `docs/design.md` *A pull request that changes the window carries its screenshots* (read) | A screenshot of each view the work changed, in Night watch's dark and light appearances, and in each other theme that draws the changed part differently. *The themes* draws the line three ways, rules in Night watch, a ruled block of boxes in Register, short rules in Desk, so every theme and appearance is owed. A view added to the run is added to the section's list in both editions. |
| `docs/testing.md` *The layers*, *A case that only reads an input is a call*, *The runs of a work item* (read) | Each planned case goes into the file that already names the lightest layer its cases need: `view.test.ts` (`logic`) for `approvalPlaces`, and `approval-line.test.ts` (`app`) for what the page draws. A phase runs the files it changed and the files that read what it changed, and the built-app files once at its end where it changed what the app is built from. |
| `CLAUDE.md` *Framing and research* (read) | This frame holds *What the daemon could do beyond the issue*. The flow is thought through against the tools a person uses every day (*The flow, against the tools of every day*). |
| `apps/desktop/src/renderer/view.ts#approvalPlaces` at `cd4d93e5`, lines 741 to 772 (read) | `ROLES.map` draws all four roles for every work item that carries `recorded`, whatever its route. A role whose question, chain stage, pane stage and records say nothing falls through to `NOT_STARTED` (line 676). |
| `apps/desktop/src/daemon/daemon.ts#workItemOf` and `#readRecord` at `cd4d93e5` (read) | Every work item is sent `recorded`, `NOTHING_RECORDED` where it holds no directory, so at `cd4d93e5` every work item, a direct one among them, draws four places. `WorkItem.route` is the route `routing.md` at the branch's head names, read by `inspection-state.ts#routeAt` from the committed file, and the stored answer of the "New work item" form before it. |
| `apps/desktop/src/daemon/inspection-state.ts#routeAt` at `cd4d93e5`, lines 114 to 128 (read) | A routing gives `inspection` where `Review` answers `straight to the PR`, `review` where `Inspection` answers `none`, and `whole` otherwise. A route read from the records is never `left` or `direct`: those come from the stored answer alone. |
| `git grep -n -w route cd4d93e5 -- apps/desktop/src/renderer` (executed) | Each line it prints names the form's route fields, `REVIEWED_LINE`, `reviewedSays` or the decision kind `route`. No code of the renderer reads `WorkItem.route`, so nothing in the tree already draws the line from a route or could be extended to: the one reader of routes there is the form's. |
| `git grep -l approval cd4d93e5 -- apps/desktop/test` (executed), each hit opened | `view.test.ts`, `approval-line.test.ts` and `screenshots.test.ts` read the approval line. The other hits, in `chain-command`, `chain-judgments`, `daemon-inbox`, `daemon-word` and `last-look`, are a question's words "a push needs an approval". |
| `apps/desktop/test/approval-line.test.ts:155` at `cd4d93e5` (read) | The file writes its work item's `routing.md` and does not commit it, and the second client creates the work item with no route. So `WorkItem.route` is absent for it, and its case of a work item with no route draws the crafter's, the proofer's and the inspector's places, the issue's re-triage of 2026-11-28 holding over Done when 2. |
| `apps/desktop/test/screenshots.test.ts` at `cd4d93e5` (read) | The scene's work items made through the form store the form's default, "Whole Owl Chain". The stored ones (`STORED`) hold committed routings that read as the whole Owl Chain. "Trim the log's timestamps" is made on "Review only". No work item of the scene is on the inspection alone or on the direct route. |
| Probes | None was run. Each question above is what code at a named commit does, and reading it settled it. No bug's cause is in question: the defect is the drawing of every role, which `approvalPlaces` shows. |

### The flow, against the tools of every day

A developer reads a pull request's checks on GitHub as a list of the jobs that ran. A job the workflow does not hold is not listed, and a skipped one says "skipped". Nobody reads a list where a job that never runs stays "Queued" for ever. The approval line is that list for a work item: it holds the stages the route runs, each with how far it came, and the route's name stands on its head, as a workflow's name stands over its jobs. The person who chose "Review only" in the form sees "Approval line · Review only" over the crafter and the proofer, and the inbox's line and the view's foot say "Reviewed: the route takes no inspection" (#372). A work item made before routes were offered, or by a client that sends none, shows the crafter's, the proofer's and the inspector's places, and the framer's only where something says of it, since no route of Owlery's runs a framer.

## Scope

### In

1. **The places a route holds.** `view.ts` gains `ROUTE_PLACES` (*Data & interfaces*), which names for each route the roles whose stages it runs, in the line's order. The framer stands in no route, since the role bundle holds no framer. `approvalPlaces` then draws, for a work item whose `WorkItem.route` names a route, each role of that route's row, and each other role whose place says something: an open question names it, a stage of the work item's chain or of a pane's chain command marks it, its stage failed, or its records say how far it came, which is every result but `NOT_STARTED`. The places keep the order framer, crafter, proofer, inspector. A work item with no route, as one made before routes were offered or in a repository not on the Owl Chain, holds the crafter's, the proofer's and the inspector's places, and the framer's only where something says of it, as the issue's re-triage of 2026-11-28 asks. A work item on the direct route gets no places, and its view and its preview draw no approval section.
2. **The route stands on the section's head.** `view.ts` gains `approvalRoute(workItem)`, the route's words as the form's "Route" field names them (`ROUTE_OPTIONS`' label), or null where the work item has no route or is on the direct route. `shared.ts#approvalSection` puts them after the heading "Approval line" as a part of the heading, in the form of the sum on the heading "Changes": `--ink-faint` at weight 500.
3. **The line's drawing follows its places.** `shared.ts#approvalSection` puts the rule that joins a place to the next after each place's name but the last place's, and the inspector's place keeps the inspection's place there. `index.html` lays the places out as columns of one width that share the line's width, as many as the line holds, in place of `grid-template-columns: repeat(4, …)`, so Register's ruled block holds no empty column. The comment above the rule says so.
4. **`docs/design.md` states it, in both editions.** The row "The approval line" of *Components and their states* says which places stand for each route, in the words of [A work item's route](iadd.md#a-work-items-route), that a place out of the route stands only where something says of it, that the direct route draws no line, that the route's words stand after the heading, and that the rule joins each place to the next but the last. The row of the same name in *The themes* speaks of the line's places and boxes, not of four. The sentence after the table, "The app draws the approval line for every work item whose daemon sends what its records say.", names the direct route as the exception.
5. **Cases.** `view.test.ts` reads `approvalPlaces` and `approvalRoute` for no route, each route `WorkItem.route` can carry, and a place out of the route that something fills. `approval-line.test.ts` gains a work item whose committed routing answers `Inspection` `none`, whose view and preview draw the crafter's and the proofer's places, the head's words "Review only", no inspection's place in the section and no rule after the last place, within the column in every theme and appearance; and a work item created on the direct route, whose view and preview draw no approval section. The file's first case draws the crafter's, the proofer's and the inspector's places and says in its title that its work item has no route.
6. **Screenshots in every theme.** The screenshot run's scene gains a work item made on "Inspection only", whose routing the run commits, and one made on "Direct, no records". The run gains three views: `reviewed`, the view of "Trim the log's timestamps"; `inspection-only`, the view of the work item on the inspection alone; and `direct`, the view of the direct one. Each scrolls the right column as the view's shot does. `docs/design.md` *A pull request that changes the window carries its screenshots* (both editions) adds the three views to its list, names the two work items in the scene's sentence, and rewrites "its approval line shows two finished places, one not started and the inspector's place" for the whole Owl Chain's three places. The pull request carries, in each of the three themes and each appearance, the shot of every view whose shot shows the approval line, and the shot of `direct`.

### Out, and why

- **The inbox's line and the view's foot of a route with no inspection.** #372's *Scope* item 11 built them: "Reviewed: the route takes no inspection".
- **The daemon.** It already sends `WorkItem.route` and `WorkItem.reviewed` (#372). This work changes the renderer, its page, its cases and the documents.
- **The `Planning` and `Implementation` rows.** Owlery's routes keep `the session` in both (#372 *Scope*, *Out*). #52 adds the framer's stage and then the framer to rows of `ROUTE_PLACES`, and #54 changes the crafter's.
- **How a pane's route reaches `WorkItem.route`.** #220 asks the route in a pane. `plan.md` *Overlap with the release* names what the line needs from it.
- **The destination on the line.** The issue asks for the route. *What the daemon could do beyond the issue* names the rest.
- **Drawing the line from a workflow's skeleton.** #322's frame left it to this issue for once workflows compose. Owlery runs one workflow, so the routes' table is the skeleton the line reads, and composable workflows are a later issue's.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| 1. No route holds three places | Given a work item that carries `recorded` and no `route`, when the line is drawn, then it holds crafter, proofer and inspector, and the framer only where something says of it, a frame in its records or an open question naming it, and its head holds no route's words. | `apps/desktop/test/view.test.ts`, the group of `approvalPlaces`; `apps/desktop/test/approval-line.test.ts`, its first case |
| 2. The whole Owl Chain | Given `route` `whole`, or `left`, and records that hold no frame, when the line is drawn, then it holds crafter, proofer and inspector, and its head says "Whole Owl Chain", or "Leave it to the orchestrator". | `view.test.ts` |
| 3. The inspection alone | Given `route` `inspection` and records that hold no round, when the line is drawn, then it holds crafter and inspector, and its head says "Inspection only". | `view.test.ts` |
| 4. The review alone | Given `route` `review`, when the line is drawn, then it holds crafter and proofer, its head says "Review only", and no place holds the inspection's place. In the built app the last place holds no joining rule and nothing runs past the column in any theme or appearance. | `view.test.ts`; `approval-line.test.ts`, the new case of a committed routing that answers `Inspection` `none` |
| 5. The direct route | Given `route` `direct`, when the work item is drawn, then `approvalPlaces` gives null and neither the view nor the preview holds an approval section. | `view.test.ts`; `approval-line.test.ts`, the new case of a work item created on the direct route |
| 6. A place out of the route that something fills | Given `route` `whole` and records that hold a frame, then the framer's place stands first, "Framed". Given `route` `review` and an inspection cleared at the head, then the inspector's place stands, "Cleared". Given a route and an open question asked by a role out of it, then that role's place stands, "Needs you". | `view.test.ts` |
| 7. The documents hold | Given the changed documents, when the documents' leg runs, then each twin holds as many lines opening with `#` and with `|`. | `node scripts/documents-check.mjs` from the repository's top |
| 8. The screenshots | Given `OWLERY_SCREENSHOT_THEMES=all pnpm run screenshots`, then each view whose shot shows the line, `reviewed` and `inspection-only` among them, and `direct`, is written in each theme and appearance, and each committed shot is opened and read against the row "The approval line". | the run, from `apps/desktop`, alone on the machine; read at review |

Each new case of `view.test.ts` and `approval-line.test.ts` is shown red against the `approvalPlaces` and `approvalSection` of `cd4d93e5`, which draw four places whatever the route, as contract rule 15 asks.

## Data & interfaces

```ts
// apps/desktop/src/renderer/view.ts
/** The roles whose stages each route runs, in the line's order (`docs/iadd.md` *A work item's route*). No route holds the framer: the role bundle holds none. */
const ROUTE_PLACES: Record<Exclude<RouteName, "direct">, readonly Role[]> = {
  whole: ["crafter", "proofer", "inspector"],
  left: ["crafter", "proofer", "inspector"],
  inspection: ["crafter", "inspector"],
  review: ["crafter", "proofer"],
};
// approvalPlaces(workItem): null where `recorded` is absent, as at cd4d93e5, and where `workItem.route?.route` is "direct".
//   With no route: the whole Owl Chain's row, crafter, proofer and inspector, and the framer where its reached state is not NOT_STARTED, as a frame its records hold or a question the framer asks. With a route: each role of ROUTE_PLACES[route], and each other role whose reached state is not NOT_STARTED.
export function approvalRoute(workItem: WorkItem): string | null; // ROUTE_OPTIONS' label of the route; null with no route and for "direct"
```

The rule reads `NOT_STARTED` by identity, the one object `byRecords` gives where the records say nothing, so "Gate passed", which shares its state `no-agent`, is a place that says something and stands.

`shared.ts#approvalSection`: `heading(APPROVAL_HEAD, ...(route === null ? [] : [part("route", route)]))`, and the joining rule `part("join", "")` after each place but the last, the inspector's place keeping `markPlace("line", …)`. `index.html`: `.detail h3 .route` takes the rule of `.detail h3 .sum`, and `.approval .places` lays its places as `grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr)`.

The window's forms this work changes are written into `docs/design.md` and `docs/design.ko.md` in this pull request (*Scope* items 4 and 6), since `docs/design.md` principle 8 leaves none to the settle.

## Rule changes

- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: Each role has a place, with a mark, the role's name and a short note
  to: Each role the work item's route takes has a place, the whole Owl Chain's roles where the work item carries no route, and a role the route leaves out stands only where something says of it, with a mark, the role's name and a short note
    check: apps/desktop/test/view.test.ts apps/desktop/test/approval-line.test.ts
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: 역할마다 자리가 있고
  to: 작업의 경로가 거치는 역할마다, 경로가 없는 작업에서는 Owl Chain 전체가 거치는 역할마다 자리가 있고, 경로가 빼는 역할은 무언가 그 역할을 말할 때만 자리가 서며
    check: apps/desktop/test/view.test.ts apps/desktop/test/approval-line.test.ts

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| "The four roles in the order framer, crafter, proofer, inspector, …, four places of one width" as the line of every work item | `docs/design.md` *Components and their states*, row "The approval line", and `docs/design.ko.md`'s row "승인 줄" | the row's new text, which gives a work item with no route the crafter's, the proofer's and the inspector's places, and the framer's only where something says of it (*Scope* item 4) |
| "The four roles' names in a row" and "A ruled block of four boxes, one for each of framer, crafter, proofer and inspector" | `docs/design.md` *The themes*, row "The approval line", and its row in `docs/design.ko.md` | the same row, of the line's places (*Scope* item 4) |
| "The app draws the approval line for every work item whose daemon sends what its records say." | `docs/design.md`, the paragraph after *Components and their states*, and `docs/design.ko.md`'s "앱은 데몬이 기록에 적힌 것을 보내 주는 작업마다 승인 줄을 그립니다." | the same sentence, with the direct route named (*Scope* item 4) |
| "its approval line shows two finished places, one not started and the inspector's place" | `docs/design.md` *A pull request that changes the window carries its screenshots*, and `docs/design.ko.md`'s "끝난 자리 둘, 시작하지 않은 자리 하나" | the paragraph's new text: under the whole Owl Chain the line holds no framer's place (*Scope* item 6) |
| Drawing every role for every work item: `ROLES.map` and the docstring "The four places of a work item's approval line" | `apps/desktop/src/renderer/view.ts#approvalPlaces` | `ROUTE_PLACES` and the rule of *Scope* item 1 |
| "the four places in order" and the rule after each name but the inspector's | `apps/desktop/src/renderer/shared.ts#approvalSection` and its docstring | the rule after each place but the last (*Scope* item 3) |
| "four places of one width side by side" and `grid-template-columns: repeat(4, minmax(0, 1fr))` | `apps/desktop/src/renderer/index.html`, the rule `.approval .places` and the comment above it | columns of one width, as many as the line holds (*Scope* item 3) |
| "with the four places in order" | `apps/desktop/test/approval-line.test.ts`, its first case's title | the same title, naming a work item with no route (*Scope* item 5) |

This work adds no gate, check, hook, row, label or mark of the process. It adds a table of the window's, `ROUTE_PLACES`, and a route's words on a heading. In return it takes out the drawing of a role that no stage of the route will ever run. "Four roles" stays where it names the roles that exist, as in `view.ts`'s `ROLES` docstring and the `STAGES` comment, since the line still knows four roles.

## What the daemon could do beyond the issue

- **Say where the run ends.** The route's words on the head could carry the destination, "Review only · Stop at the branch", since `WorkItem.route.destination` is sent. A merge destination would then be visible before the merge happens. The issue asks for the route, and the head's words would grow past a caption's length: an issue.
- **Mark a route edited after the creation.** The daemon holds the stored answer and the routing at the head, and could say on the head where they differ, which is the person stepping in or a session that edited `routing.md`. #372's round 1 found that any session on the branch can write the file. An issue.
- **Show on the inspection sheet the stages a route skipped, with what they cost elsewhere.** The ledger holds what the whole chain's rounds cost on the repository's earlier work items, which #372's frame named for #51. That issue's.

None of these is both cheap and inside this issue's scope, so this work takes none of them.

Framed 2026-11-29 by framer, before the build.
