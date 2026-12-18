# Review round 1: 1797602919-a-skipped-framer-reads-as-no-framer

```aicd
target: bb265a204 against origin/release/v0.10.4
```

In this record `<clone>` is the round's own clone of the branch at `bb265a204`, made with `git clone --no-local` in the proofer's scratch directory, and `<root>` is the work item's worktree. This is the first round, so no fact is carried from an earlier one.

## Findings

### 1. A docstring of the skeletons still says the approval line draws a role's place only where the skeleton runs that role

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/shared/protocol-skeletons.ts:63`
evidence: executed `git grep -n -i -E "approval line|approval-line|approvalPlaces" -- apps/desktop/src apps/desktop/role-bundle apps/desktop/scripts` at `bb265a204` in `<clone>`, then read `apps/desktop/src/shared/protocol-skeletons.ts:63` and `apps/desktop/src/renderer/view/approval-line.ts:173-180`
```

Why it matters: the docstring of `skeletonRuns` says "so the approval line draws a role's place only where this holds (`renderer/view/approval-line.ts#approvalPlaces`)". At the target, `approvalPlaces` draws every role's place. It uses `skeletonRuns` only to decide which places are in the route (`approval-line.ts:173`), and a place out of it is drawn "Skipped" (`approval-line.ts:179`). A builder who next changes a skeleton, or the line, reads this docstring as the rule the window keeps, and would expect a role whose stages the skeleton does not run to vanish from the line. That is the behaviour this issue removes.

`frame/plan.md` *Alternatives considered* leaves "each further place outside the policy root that states that a place out of the route is left out" to the build. `trail/phases/phase-1.md` *What this phase found* claims that "One such place stood: the comment over the approval line's style in `apps/desktop/src/renderer/index.html`". It found that place by the framer's G12 search and by `git grep -n -i "approval line" -- docs`. Neither search reaches this line: G12's patterns do not include "draws a role's place only where", and the second search reads `docs` alone. So the claim is that one such place stood, and `protocol-skeletons.ts:63` is a second. The search above printed every comment under `apps/desktop/src` that names the approval line. Of those, this is the one line that still states the left-out place; `protocol-work-item.ts:284`, on an absent skeleton, still holds. The search runs on the words "approval line", so it is a sample (contract rule 12): a comment that states the same fact without those words escapes it.

```ts
/** Whether a skeleton runs a stage of a role: the inspector's inspection ends every skeleton, and each other role runs the stage kinds the skeleton holds, so the approval line puts a role's place in the route only where this holds, and draws it skipped elsewhere until something says of it (`renderer/view/approval-line.ts#approvalPlaces`). */
```

```aicd
verdict: fixed 670a5e18b
answer: The docstring of `skeletonRuns` now reads as the round's paste-ready text, which holds against `approval-line.ts#approvalPlaces` at HEAD: `skeletonRuns` only filters `inRoute`, and a place out of it that nothing says of takes `SKIPPED`. The class was searched beyond the words "approval line", by `git grep -n -I -E "skeletonRuns|(framer|proofer|inspector|crafter)'s place|place of (a|each|the) role|role's place" -- apps/desktop/src apps/desktop/role-bundle apps/desktop/scripts`, by `git grep -n -I -E "draw[sn]? (the|a|no|each|every|its) [a-z' ]*place" -- apps/desktop/src apps/desktop/test ':!apps/desktop/test/view-approval-line.test.ts'`, and by a search for "place only where", "draws no … place", "holds no … place", "no <role>'s place", "two places", "three places", "out of the line" and "omits" across `apps`, `docs`, `scripts` and `pr-check`. It found one more statement of the old fact: the title of the case of `apps/desktop/test/chain-skeletons.test.ts` that opens "runs a role's stage where the skeleton holds a stage kind of that role", which said the line "draws a role's place from the stages the skeleton runs"; the same commit rewrites it to "puts a role's place in the route". Every other line those searches printed is about another place, a records place, a count of places or the orchestrator, which holds no place of the line. The searches are a sample, since a comment can state the fact in words none of them holds. The finding's evidence command, run again at `670a5e18b`, prints `protocol-skeletons.ts:63` with the new text, and each other line it prints names the line without saying which places it holds. `pnpm run typecheck` exited 0, and `node scripts/test-in-electron.mjs test/chain-skeletons.test.ts test/citations.test.ts` in `apps/desktop` passed 34 of 34. `trail/phases/phase-1.md` says one such place stood, the comment in `index.html`; at its own commit the docstring and the case title stood too, so that sentence was false of its commit, and no fix pass writes that record.
location: `apps/desktop/src/shared/protocol-skeletons.ts:63`, `apps/desktop/test/chain-skeletons.test.ts:97`
```

## Confirmations

What matched: whether the change does what #1223 asks, executed and read. Each *Done when* item holds. (1) `approvalPlaces` maps over `ROLES` and returns all four places in every case but the direct route the person chose (`apps/desktop/src/renderer/view/approval-line.ts:170-181`). (2) A place out of the route that nothing says of takes `SKIPPED`, with the state `skipped`, the note "Skipped" and the words "Skipped" (`approval-line.ts:46`, `:179`). Its mark has shapes of its own in all six theme blocks (`apps/desktop/src/renderer/themes.css`, `--shape-skipped`), and no other state of a block shares them (`apps/desktop/test/themes.test.ts`, the case opening "holds a mark for every state in every block"). (3) The frame's chosen row on `Planning | the session` in `frame/plan.md` *Alternatives considered* weighs "Skipped" against "Your session" and a reason in the mark's words, and writes its grounds. (4) The direct route the person chose still returns null (`approval-line.ts:170`), which `apps/desktop/test/view-approval-line.test.ts` holds in the case opening "draws the crafter's place in the route and the three others skipped, and names direct by its judged words". (5) Both editions of `docs/design.md` and `docs/product.md` state the rule, the logic cases read the line for each route, no route, each `Planning` answer and `inspection-alone`, and the work item commits 48 shots, eight views in both appearances of the three themes.

What matched: whether what worked before still works, executed. A place out of the route that something says of still says it, and not "Skipped": with the skip moved ahead of what the records say (break 1 in `## Probes`), eight cases of `apps/desktop/test/view-approval-line.test.ts` failed, among them the one opening "says, at a place out of the route, what says of it in place of Skipped". A skipped place is no button and gives the view no back's tab: with `placeStarted`'s clause on a skip taken out (break 2), four cases of `view-approval-line.test.ts` and the case of `apps/desktop/test/view-inspection.test.ts` opening "gives the strip the back's tab" failed. "Your session" still applies only to a crafter's place in the route, because the skip is tested first (`approval-line.ts:179`), and the crafter is in every route's row of `ROUTE_PLACES`.

What matched: whether the tests protect the change, executed and read. The seams the diff touches are the line's precedence between what the records say and the skip, and `placeStarted`, which `shared.ts#approvalSection` and `inspection.ts#hasBack` read. The round broke both in `<clone>`, and cases failed on each break. The seam from `approvalSection` to the drawn class and the button, and the rule `.state.skipped` in `index.html`, are held by the build's mutation claims in `trail/phases/phase-1.md`. Those claims name the replaced text and run the built-app file on both sides, so the round did not run them again.

What matched: each pin `## Removes` names was read against what it pinned at `180d4abe6`, read. Every rewritten case still asserts each fact the old one held, with the skipped places added. The cases are the route table, no route, `inspection-alone`, the session's `Planning` row, absent rows, judged direct, rows that read direct, and the built app's lines with no route and on "Review only". A pin that read roles by `map(([role]) => role)`, such as the proofer's question under judged direct and under `inspection-alone`, now reads the whole place by its index, which holds more than before. The "Review only" case of `apps/desktop/test/approval-line.test.ts` used to hold a routing with no `Planning` row. It now holds the text of `apps/desktop/src/daemon/chain/routing.ts#routingText`, and it asserts that the daemon reads `Planning | the session` into `roles` (`approval-line.test.ts:250-254`, `:280`). The pin that the line drew no inspection's place is replaced by the inspection's place in the skipped inspector's place, which draws nothing and keeps its room (`:289-291`), as S1 states.

What matched: the committed shots, read. The round cropped the right column of each of the 48 files of `screenshots/` and opened the views `view`, `finished`, `reviewed`, `inspection-only`, `inspection-alone` and `judged-direct` in all six theme-and-appearance pairs. In each, the line holds Framer, Crafter, Proofer and Inspector in that order, and the skipped places are the ones H1 and the waits name: the framer's in `view` and `finished`, the framer's and the inspector's in `reviewed`, the framer's and the proofer's in `inspection-only` and `inspection-alone`, and three in `judged-direct`. Each skipped place carries the note "Skipped", the dash in Night watch and Desk, and the box with a dash in Register. `desk-dark-frame.png` draws no skipped place, and `desk-light-direct.png` draws no approval line.

One subject: `apps/desktop/src/renderer/index.html` the file stays the window's one page with the style of its parts, listed in `EXCEPTIONS` of `scripts/file-sizes.mjs`, since the change adds only the rule of the class `skipped` beside the other states' rules.

One subject: `apps/desktop/test/screenshots-views.ts` the file stays the screenshot run's way of bringing each view to the front and waiting for it, since the change adds two expressions those waits read and rewrites the waits of eight views in place.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.4`, run in `<root>`, exited 0 and printed no line, so no added or changed case is a `gated`, `unreached`, `unasserted` or `paired` candidate.

## Nits

| What differs | Location |
|---|---|
| The *Grounding* row on `docs/architecture.md` *Overall layout* says "The files this work grows stay under the guide but one (G13)", and G13 lists no count for `apps/desktop/src/renderer/index.html`. The change grows that file from 1983 to 1984 lines, past the guide of 800, so two grown files stand past the guide, as `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.4` prints | `agentory/threads/1797602919-a-skipped-framer-reads-as-no-framer/frame/design.md:16` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| In Night watch and Desk the skip's mark is a level dash just before the role's name, and the rule that joins the place before it to this one ends just before that dash. In `night-watch-dark-reviewed.png`, "Proofer", its rule, the dash and "Inspector" read as one line with a gap. The note "Skipped" says it in words. Whether a person reads the dash as a mark of its own, and not as the end of the rule, is a judgment of how the shots read, which the round cannot settle by reading code | `agentory/threads/1797602919-a-skipped-framer-reads-as-no-framer/screenshots/night-watch-dark-reviewed.png`, `apps/desktop/src/renderer/themes.css` `--shape-skipped` | the owner, through the shots in the pull request |
| The suite at `bb265a204` is `unverified` by this round. The round ran only the two breaks below. The broad run and the screenshot run's checks after its last shot are not the round's | `gaps.md` `## Not verified` | the orchestrator's broad run; the row on the screenshot run's checks is #1209's, as `frame/plan.md` *Judgments of the run* dated 2026-12-19 states |

## Probes

| Command | Result |
|---|---|
| Break 1, in `<clone>` through the `Edit` tool: `approval-line.ts:179` made `!inRoute.includes(role) ? SKIPPED : reached !== NOT_STARTED ? reached : …`, so a place out of the route is skipped whatever says of it; then `node scripts/test-in-electron.mjs test/view-approval-line.test.ts test/view-inspection.test.ts` in `<clone>/apps/desktop`; restored after | exit 1: 8 of the 29 cases of `view-approval-line.test.ts` failed, among them the cases opening "says, at a place out of the route, what says of it in place of Skipped", "draws the framer's place skipped, as no button, where the routing's Planning row names the session" and "marks the framer's place working while the chain's frame stage runs"; `view-inspection.test.ts` passed |
| Break 2, in `<clone>` through the `Edit` tool: `placeStarted` without ` && place.note !== SKIPPED.note`; the same command; restored after | exit 1: 5 cases failed, the ones of `view-approval-line.test.ts` opening "makes a button of each place that has started", "draws the framer's place first and not started", "draws the framer's place skipped, as no button" and "says "Your session" at the crafter's place", and the one of `view-inspection.test.ts` opening "gives the strip the back's tab" |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.4` in `<root>` | exit 0; it named `apps/desktop/src/renderer/index.html` (1984 lines, 1983 at the merge base) and `apps/desktop/test/screenshots-views.ts` (914 lines, 910 at the merge base) |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.4` in `<root>` | exit 0; no line printed |
