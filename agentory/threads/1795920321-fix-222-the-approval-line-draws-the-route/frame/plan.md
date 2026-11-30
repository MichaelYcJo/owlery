# Implementation Plan: 1795920321-fix-222-the-approval-line-draws-the-route

## Technical context

The tree as read at `a39aee09`, and #372's built tree as read at `cd4d93e5` (`frame/design.md` *Grounding*).

This branch was cut from `release/v0.3.0` before #372 merged. The build starts once #372 merges: before phase 1, the builder merges the release branch into this branch, so `WorkItem.route`, `WorkItem.reviewed`, `ROUTE_OPTIONS` and `REVIEWED_LINE` stand in the tree it builds on.

The code this builds on, at `cd4d93e5`:

- `apps/desktop/src/renderer/view.ts:498`, `ROLES`, and `:761`, `approvalPlaces`, which maps every role to a place through the question, `byChain`, `byPane` and `byRecords`, the last giving `NOT_STARTED` (`:676`) where the records say nothing. `:3539`, `ROUTE_OPTIONS`, the form's labels of the routes.
- `apps/desktop/src/renderer/shared.ts:336`, `approvalSection`, which draws the places, the joining rule after each name but the inspector's, and the inspection's place in the inspector's; `heading(text, ...parts)` already takes parts, as the heading "Changes" takes its `sum`.
- `apps/desktop/src/renderer/index.html:158`, `.detail h3 .sum`, and `:165` to `:175`, the approval line's rules, `repeat(4, minmax(0, 1fr))` among them.
- `apps/desktop/src/shared/protocol.ts`, `WorkItem.route?: RouteChoice | null`, `RouteName` `whole`, `left`, `inspection`, `review` and `direct`.
- `apps/desktop/test/view.test.ts:1525` to `:1640`, the group of `approvalPlaces`, whose fixtures `RECORDED` and `EMPTY` carry no route.
- `apps/desktop/test/approval-line.test.ts`, one app started for the file, a second client of the daemon that makes the work items, and the case that reads the line in every theme and appearance (`:177`).
- `apps/desktop/test/screenshots.test.ts` and `apps/desktop/test/screenshots.ts#VIEWS`, the scene and the list of views.

Constraints. `docs/design.md` principle 5: no selector and no module names a theme, so the line's layout for fewer places is one rule for every theme. `docs/testing.md`: the app's files run alone, one at a time, and the screenshot run starts the built app.

Failure scenario of the chosen approach, in six months. #52 adds the framer's stage to the Owl Chain and forgets `ROUTE_PLACES`. The framer's place then stays out of the line until its stage runs, and is drawn from then on, since a working stage says something. Nothing reads "Not started" for ever, and a case of #52 that reads the line before the frame catches the missed row. A new `RouteName` does not compile until `ROUTE_PLACES` gives it a row, since the table is a `Record` over the names.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| 1. **Leave a place out of the route off the line** (chosen) | A person who compares two work items finds the inspector in a different column. The route's words on the head say why, and no place moves within one work item's life but at its first start, when its routing names the route. | Chosen. The issue's defect is a place that never changes, and under every route of Owlery the framer is one: a dimmed place would stand on every line until #52 with words that never change. Under the review alone, leaving the inspector out takes the blank inspection's place off the line, which principle 1 keeps for an inspection to come. |
| 2. Dim a place out of the route, with the note "Not in route" | Every routed line carries a dimmed framer until #52, and a review-only line a dimmed inspector holding a blank inspection's place. The issue's "stays Not started for ever" becomes "stays Not in route for ever". | Rejected for row 1's grounds. It keeps the line four places wide, which row 1 gives up. |
| 3. Keep "Not started" and only add the route's words on the head | The line still reads unfinished on a finished work item, the defect the issue names. | Rejected. |
| 4. Read the `Planning` row: the framer's place stands where it answers `framer` | Owlery's routes write `the session` there (#372 *Scope*, *Out*), and the re-triage says the framer is in no route until #52 "for every work item". A routing another tool wrote with `framer` would show a framer's place "Not started" until that tool's framer writes the frame, which Owlery cannot see run. | Rejected. A frame another tool wrote still shows "Framed", by *Scope* item 1's rule that a place that says something stands. |
| 5. Draw only the route's places, even where the records say a role out of it ran | A work item whose records hold a frame, or a routing edited to `Inspection` `none` after a cleared inspection, hides what its records hold. The check still passes that pull request, since it titles a route with no inspection only where its inspection arm refused (#372's `frame/design.md` *Scope* item 3), so the line would say less than GitHub does. | Rejected: the records are what happened, and the route is what was planned. |
| 6. Keep four columns and leave a place out as an empty column | Register draws the line as a ruled block, so an empty column is a box with no edge inside the block's edge, and the joining rule of the place before the gap runs into nothing. | Rejected for the columns of one width that share the line's width (*Scope* item 3). |
| 7. **Replace the fixed `ROLES` with the stages of the workflow file**, `role-bundle/workflows/owl-chain.json`, sent by the daemon and narrowed by the route | The file names the stages the daemon starts, `round`, `fix-pass` and `judgment`, and the inspector. The crafter's place counts the branch's commits, which no stage of the file names, so the line would lose the place a person reads first. The window reads no workflow file, and the protocol would gain a field for the one workflow Owlery runs. | Kept the structure. The premise that keeps it, checked: Owlery runs one workflow (`docs/iadd.md` *How Owlery runs IADD*; `role-bundle/workflows/` holds `owl-chain.json` alone at `cd4d93e5`, executed with `git ls-tree`). #322's frame gives the line drawn from a workflow's skeleton to the time workflows compose. |
| 8. Words of the route of the line's own, such as "Left to the orchestrator" | Two names for one choice: the form says one thing and the line another. | Rejected. The head takes `ROUTE_OPTIONS`' label, the one the person chose. A route left to the orchestrator reads "Leave it to the orchestrator" until the first start writes the whole Owl Chain's rows, and "Whole Owl Chain" after it. |

## Phases

| Phase | Delivers | Verified by | Status |
|---|---|---|---|
| 1 | `frame/design.md` *Scope* items 1, 2, 3, 4 and 5 | From `apps/desktop`: `node scripts/test-in-electron.mjs test/view.test.ts`, the `logic` file, which the suite `pnpm --filter @owlery/desktop run test:unit` owns; `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/approval-line.test.ts`, alone, the `app` file, which `pnpm --filter @owlery/desktop run test:app` owns. The phase changes what the built app is built from, so `docs/testing.md` *The runs of a work item* has it end with `OWLERY_BACKGROUND=1 pnpm run test:app`; where the spawn refuses that run on the shared machine, the builder leaves it to the broad gate, labelled `unverified` with the orchestrator as its answerer. From the repository's top: `node scripts/documents-check.mjs`. Each new case shown red against `cd4d93e5`'s `approvalPlaces` and `approvalSection`. | `642bc138` |
| 2 | `frame/design.md` *Scope* item 6 | From `apps/desktop`: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/screenshots.test.ts`, alone, the run's own cases, `test:app`'s; then `OWLERY_SCREENSHOT_THEMES=all OWLERY_SCREENSHOT_DIR=<scratch>/shots pnpm run screenshots`, alone on the machine, which writes each view in each theme and appearance. Each shot of a view that shows the approval line, and the three new views', opened and read against the row "The approval line", and committed under the work item's `screenshots/`. From the repository's top: `node scripts/documents-check.mjs`. | `5e662a35` |

## Overlap with the release

The spawn names #372 and #220. #50's branch was read too, since it changes the screenshot run. Read on 2026-11-29: #372 at `cd4d93e5`, its tip, after its round 1; #220 at `325f815d`, its routing commit, with its frame a skeleton in its worktree and its issue's body; #50 at `52414156`, its tip, after its round 2.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #372, the window offers a route for each work item | This work reads what #372 adds: `WorkItem.route`, `ROUTE_OPTIONS`' labels, `docs/iadd.md` *A work item's route*, and the scene's work item "Trim the log's timestamps" with its `REVIEWED_RECORDS`. Both change `apps/desktop/src/renderer/view.ts`, `index.html`, `apps/desktop/test/screenshots.test.ts`, `screenshots.ts`, and `docs/design.md` with `docs/design.ko.md`: #372 the rows "The inspection's place" and "The route of the "New work item" form", the scene's sentence and the list of views; this work the row "The approval line", the row of *The themes*, the sentence after the table, the same scene's sentence and list of views. | #372 | The line draws nothing #372 has not sent, so this work cannot build before it. Merging the release branch after #372 lands puts every shared line of `screenshots.test.ts` and of the screenshot paragraph in front of the builder before phase 1, inside the rounds this work spends anyway. |
| #220, an Owl Chain pane asks the route | No file is known to be shared: #220's frame holds no *Scope* yet. Both read `routing.md`'s rows through `WorkItem.route`. A route a pane's session chooses reaches the line only through that field: a routing `start` commits is read at the head, and the direct route, which writes no routing, reaches it only where #220 tells the daemon to store the pane's answer. Without that, a work item whose pane chose "Direct, no records" carries no route, and the line draws its places "Not started", the defect this issue removes. | #222 | This work reads the field whatever writes it, so neither order costs a rework. This work is the smaller diff, in the renderer alone, and likelier to be cleared first. #220's frame then holds the one thing the line needs from it: the pane's direct answer stored where `WorkItem.route` reads it, with a case. |
| #50, a work item starts from a GitHub issue (not named by the spawn) | `apps/desktop/test/screenshots.ts#VIEWS`, where #50 adds `issues` after `dialog`; `apps/desktop/test/screenshots.test.ts`'s scene; `apps/desktop/src/renderer/view.ts` and `index.html`, in parts that are not the approval line's. | #50 | #50 is in its review rounds, past round 2, and the likelier to be cleared first. Phase 2 adds its three views to the list as it stands after #50, and the list's sentence of `docs/design.md` after #50's, which is a merge inside phase 2's own range. |

## Operational impact

None. No migration, no environment variable and no dependency. A daemon of an earlier build sends no `route`, and the window then draws the crafter's, the proofer's and the inspector's places, and the framer's only where something says of it, as for any work item with no route. This pull request carries no version move.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-11-29 | The frame is folded after phase 1: scenario 3 gains "records that hold no round", and `docs/product.md` item 1's "Each role has a place" becomes a rule change in both editions. Phase 2, the screenshots, waits for #50 to merge, which changes the screenshot scene. | The crafter's hand-back named both; `product.md` is a policy document the settle writes, and `design.md` is the window's, written here. | `docs/design.md` principle 8; `skills/settle/rule-changes.md` |
| 2026-11-29 | Withdrawn: the orchestrator had kept 34 of the run's 66 shots, on the grounds that the other themes differ only in their tokens. Round 1's finding 2 showed the grounds wrong: Register draws the line as ruled boxes and Desk as short rules (`docs/design.md` *The themes*), and `docs/design.md` asks a shot for each theme that draws the change apart. The 66 are restored from `5e662a35`. | Round 1, finding 2. | `docs/design.md` *A pull request that changes the window carries its screenshots* |
