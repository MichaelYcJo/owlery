# Review round 1: 1795920321-fix-222-the-approval-line-draws-the-route

```iadd
target: 7d37effc against origin/release/v0.3.0
```

This round reviewed the branch at `7d37effc` against `origin/release/v0.3.0`, whose head `aced9dfb` is the merge base. It is the first round, so no fact was carried from an earlier one, and every coordinate below was opened at the target. Stage 1 read `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, `trail/phases/phase-1.md` and `trail/phases/phase-2.md` whole, and issue #222's body with its section *Re-triaged on 2026-11-28* (`gh issue view 222`, read only). No `pr.md` stands yet, and the records' language is English, so no `pr.<lang>.md` is owed. The code read is the diff of `apps/desktop/src`, `apps/desktop/test` and `docs/` against `aced9dfb`, with the calls it makes into `byRecords`, `byChain`, `byPane` (`view.ts:696-758`), `daemon.ts#workItemOf` (`daemon.ts:3377-3400`), `routeFields` and `routeOf` (`view.ts:3802-3823`). Eight of the 34 committed shots were opened, named in *What matched*.

## Findings

### 1. A work item that carries no route still draws the framer's place "Not started" for ever, which the issue's re-triage forbids for every work item

```iadd
severity: must
location: `apps/desktop/src/renderer/view.ts:790`, `apps/desktop/src/renderer/view.ts:765`, `apps/desktop/test/approval-line.test.ts:48-54`, `apps/desktop/test/approval-line.test.ts:175`, `apps/desktop/test/view.test.ts:1592-1606`, `apps/desktop/test/view.test.ts:1697-1704`, `docs/design.md:473`, `docs/design.ko.md:473`, `agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/changelog.md:8`, `agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/frame/design.md:36`, `agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/frame/design.md:56`, `agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/frame/design.md:108`
evidence: executed `gh issue view 222 --json body`, `git grep -n -F "four places" -- agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route docs apps/desktop/src apps/desktop/test`; read `apps/desktop/src/renderer/view.ts:790`, `apps/desktop/src/renderer/view.ts:3817`, `apps/desktop/src/renderer/view.ts:3821-3823`, `apps/desktop/src/renderer/renderer.ts:1903-1904`, `apps/desktop/src/daemon/daemon.ts:350`, `apps/desktop/src/daemon/daemon.ts:3383-3396`, `agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/frame/design.md:9`
```

Why it matters: the issue's section *Re-triaged on 2026-11-28* adds to *Done when*: "Until #52 lands, the framer place is not in any route, and the line draws it that way for every work item, not as 'Not started'." That section "holds over the text above it", so it holds over *Done when* 2, "A work item with no `routing.md` yet keeps the four places as now". The frame quotes the re-triage in its first *Grounding* row (`frame/design.md:9`: "the framer place is in no route until #52 lands and is drawn that way for every work item, not as "Not started""). Then *Scope* item 1 (`:36`) and scenario 1 (`:56`) keep the framer's place "as at `cd4d93e5`", which is "Not started", for a work item with no route. The frame gives no grounds for setting the re-triage aside there. The code follows the scenario: `view.ts:790` takes `ROLES`, the four roles, where `route` is null, so the framer stands "Not started" until a frame is recorded, which no route of Owlery's ever writes.

The work items that carry no route are not only the ones made before routes were offered. The form sends a route only where its route fields stand (`view.ts:3821-3823`), and they stand only where the plan says the repository is on the Owl Chain (`view.ts:3817`, `answered.owl`). Every work item is sent `recorded` (`daemon.ts:350` as the default, spread at `daemon.ts:3396`), and `route` only where a routing or a stored answer gives one (`daemon.ts:3383`). So every work item made in a repository that is not on the Owl Chain draws the framer, and the other three roles, "Not started" for ever. That is the defect the issue's title names, in a population no record of this work names.

The fix leaves the framer out of a line with no route unless something says of it, as every route already does. `git grep -n -F "four places"` at the target printed the statements of the old fact: `view.ts:765`, `approval-line.test.ts:48` and `:175`, `view.test.ts:1579` and `:1697`, `docs/design.md:473`, `docs/design.ko.md:473` ("네 자리"), `changelog.md:8`, and `frame/design.md:36`, `:56`, `:108` and `questions.md:12`. A search on these words is a sample: a statement of the fact in other words escapes it. The cases of the group `the approval line` in `view.test.ts` that read `EMPTY` with no route by position (`:1592`, `:1595`, `:1599-1606`) change with it, and running the file lists the rest. The frame's lines are the orchestrator's fold, not the fix pass's.

```ts
// apps/desktop/src/renderer/view.ts, after ROUTE_PLACES:
/** The places of a work item that carries no route: every role but the framer, whose place stands only where something says of it, since no route of Owlery's runs a framer (`docs/iadd.md` *How Owlery runs IADD*). */
const NO_ROUTE_PLACES: readonly Role[] = ["crafter", "proofer", "inspector"];

// apps/desktop/src/renderer/view.ts:790 becomes:
  const inRoute: readonly Role[] = route === null ? NO_ROUTE_PLACES : ROUTE_PLACES[route];

// apps/desktop/src/renderer/view.ts:764-765, the docstring's sentence becomes:
//  "A work item that carries no route, as one made before routes were offered or in a repository not on the Owl Chain, holds the crafter's, the proofer's and the inspector's places, and the framer's only where something says of it."

// apps/desktop/test/approval-line.test.ts:48-54: EXPECTED drops the framer's row, its docstring says "the crafter's and the proofer's finished, the inspector's not started", and the title at :175 says "the crafter's, the proofer's and the inspector's places" in place of "the four places".
// apps/desktop/test/view.test.ts:1697-1704: the case reads that a work item with no route and no frame holds NONE_STARTED.slice(1), and one whose records hold a frame holds the four places.
```

```markdown
<!-- docs/design.md:473, the sentence "A work item that carries no route, as one made before routes were offered, holds the four places." becomes: -->
A work item that carries no route, as one made before routes were offered or in a repository not on the Owl Chain, holds the crafter's, the proofer's and the inspector's places, and the framer's only where something says of it.

<!-- docs/design.ko.md:473, "경로가 없는 작업, 곧 경로를 고르기 전에 만든 작업에는 네 자리가 있습니다." becomes: -->
경로가 없는 작업, 곧 경로를 고르기 전에 만든 작업이나 Owl Chain에 있지 않은 저장소의 작업에는 crafter, proofer, 검수자의 자리가 있고, framer의 자리는 무언가 그 자리를 말할 때만 섭니다.

<!-- changelog.md:8, the second sentence becomes: -->
A work item that carries no route, such as one made before routes were offered or in a repository that is not on the Owl Chain, holds the crafter's, the proofer's and the inspector's places, and the framer's only where its records hold a frame.
```

```iadd
verdict: fixed 14e6cb73
location: `apps/desktop/src/renderer/view.ts:764-768`, `apps/desktop/src/renderer/view.ts:793`, `apps/desktop/test/view.test.ts:1599-1612`, `apps/desktop/test/view.test.ts:1838`
answer: Fixed as the finding asks, with the code in the fix pass's own words. The paste-ready `NO_ROUTE_PLACES` is a new module-level name that neither `frame/design.md` *Scope* item 1 nor *Data & interfaces* holds. `skills/implement/fix-pass.md` *A fix that needs a unit the frame does not name waits for the fold* stops a new unit, so `view.ts:793` (`:790` at the target) reads `ROUTE_PLACES[route ?? "whole"]` in the existing body: a work item with no route takes the whole Owl Chain's row, the crafter, the proofer and the inspector, and the framer stands only where something says of it. The docstring at `view.ts:764-768`, `approval-line.test.ts:48-53` and the first case's title, the two cases of `view.test.ts` the finding names, and `docs/design.md:473` with its Korean twin and `changelog.md:8` take the record's text. Two more cases of the group read the line of `EMPTY` by position and changed with it. They are the withheld case at `view.test.ts:1599-1612`, now read with `.at(-1)` and `.slice(0, -1)`, and the pane's round at `view.test.ts:1838`. This location line names them. Seen red before the change: `node scripts/test-in-electron.mjs test/view.test.ts` printed `Tests 2 failed | 651 passed`, at `view.test.ts:1592` and `:1705`, the framer's place where none was expected. `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/approval-line.test.ts` printed `Tests 1 failed | 8 passed` at `:176`, with the framer's row "Not started" received. After the change: `view.test.ts` 653 passed, `approval-line.test.ts` 9 passed (alone), `themes.test.ts` 17 passed, `node scripts/documents-check.mjs` passed, and `tsc` over `view.ts`, `view.test.ts`, `approval-line.test.ts` and `screenshots.test.ts` (scratch configuration extending `apps/desktop/tsconfig.json`) exited 0. `agentic mutate src/renderer/view.ts --replace 'ROUTE_PLACES[route ?? "whole"]' '(route === null ? ROLES : ROUTE_PLACES[route])'` against `node scripts/test-in-electron.mjs test/view.test.ts -t "the approval line"` printed `red` with exit 0. The evidence's `git grep -n -F "four places" -- agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route docs apps/desktop/src apps/desktop/test`, run again at `4747bf28`, still prints these places. `changelog.md:5` says what the line drew before. `phase-1.md:9`, `:16` and this record are past records. `index.html:167` and `docs/design.md:473`, with its twin, state the right column's width, which is still wide enough for four places. The frame lines are the orchestrator's fold and still state the old fact: `frame/design.md:24` ("which Done when 2 keeps"), `:30` ("still shows the four places"), `:40` (*Scope* item 5, "The file's first case keeps its four places"), `frame/design.md:79` (*Data & interfaces*, "With no route: the four roles"), `frame/plan.md:50` and `:55` (*Operational impact*, "draws the four places as before") and `frame/questions.md:12`. `frame/design.md:20`, `:108` and `:112-115` stand, since they are dated to `cd4d93e5` or name what was removed. The screenshot run after the fix, alone, at `65e43e29` (`OWLERY_BACKGROUND=1 OWLERY_SCREENSHOT_THEMES=all … pnpm run screenshots`), printed "150 screenshots", `Tests 1 passed | 7 skipped` and `exit=0`. No committed shot changed: every work item of the scene carries a route. The stored ones commit a routing through `commitInspection`, `commitClearedAfterAFix` and `parkedOnAQuestion` (`test/chain-run.ts`) or `routingText`, and the ones made through the form send its route. `night-watch-dark-parked.png`, opened from the run and from the commit, draws the same line, "Whole Owl Chain" with the crafter, the proofer and the inspector, and differs only in the run's temporary folder. So no shot was replaced.
```

### 2. The fold keeps 34 of the 66 shots that `docs/design.md` and the frame owe, on grounds that misread how Register and Desk draw the line

```iadd
severity: must
location: `agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/frame/plan.md:62`, `agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots`, `agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/frame/design.md:41`, `agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/trail/phases/phase-2.md:12`, `agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/gaps.md:21`, `agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/frame/questions.md:17`
evidence: executed `git show --stat 7d37effc`, `ls agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots`; read `docs/design.md:52`, `docs/design.md:534`, `agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/frame/design.md:16`, `agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/frame/plan.md:62`
```

Why it matters: `docs/design.md:534` says a pull request that changes the window "carries a screenshot of each view it changed, in Night watch's dark and light appearances, and in each other theme that draws the changed part differently". *The themes* row "The approval line" (`docs/design.md:52`) draws the line three ways: rules in Night watch, a ruled block of boxes in Register, short rules in Desk. The frame drew the same conclusion: "every theme and appearance is owed" (`frame/design.md:16`), and *Scope* item 6 (`:41`) has the pull request carry "in each of the three themes and each appearance, the shot of every view whose shot shows the approval line". Phase 2 committed those 66 shots at `5e662a35`. The fold `7d37effc` then removed the 32 Register and Desk shots of the eight views `inbox`, `view`, `find`, `menu`, `parked`, `finished`, `lapsed` and `tabs`, by the judgment at `frame/plan.md:62`.

That judgment's grounds are that the other 32 "show the same line in the other themes' tokens, which `themes.test.ts` holds". They do not. Each of those eight views draws the whole Owl Chain's line, which under this work lost its framer's place. In Register that is a ruled block of three boxes where it was four, a drawing that no committed shot shows: the Register shots that stand are of the two-box lines of `reviewed` and `inspection-only`. `themes.test.ts` holds tokens and contrast, not the drawing of a block of fewer boxes. Shot size is a cost the policy does not weigh, so it is no ground to depart from `docs/design.md`; a change of that rule is a rule change of its own.

The fold also left four records stating what the fold undid. `frame/design.md:41` says the pull request carries every theme. `phase-2.md:12` says "Their 66 shots, 11 views in 3 themes and 2 appearances, are committed under `screenshots/`". `gaps.md:21` says the shots of 14 of the run's 25 views are not committed, and gives reasons that cover none of the 32. `questions.md:17` answers Q1 with "commits the eleven views whose shots show the line". Restoring the shots makes all four true again. The app's code has not changed since the run at `3f8071ed`, so the shots of `5e662a35` still show the target.

```sh
git -C /Users/x/owlery-wt-222 checkout 5e662a35 -- agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots
```

```markdown
<!-- frame/plan.md: the row at line 62, "| 2026-11-29 | The work item commits the Night watch shots of the eleven views in both appearances, and the Register and Desk shots of the three new route views alone: 34 of the run's 66. | ...", is removed. -->
```

Where the orchestrator keeps the judgment instead, `frame/design.md:16` and `:41`, `phase-2.md:12`, `gaps.md:21` and `questions.md:17` each owe a correction, and `docs/design.md:534` with its Korean twin owes a rule change, since the judgment departs from the sentence it cites.

```iadd
verdict: fixed c144f214
location: `agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots`, `agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/frame/plan.md`
answer: The orchestrator's commit `c144f214` restored the 66 shots from `5e662a35` and withdrew the judgment row of `frame/plan.md` that had dropped 32 of them. `git log -1 --format=%h -- agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots` prints `c144f214`. The four records the finding names state what the tree holds again: 66 shots in 3 themes and 2 appearances. The fix pass's screenshot run after finding 1's fix changed none of them, as finding 1's close block says, so no shot was replaced.
```

### 3. The screenshot section says the views of "Review only" and "Inspection only" scroll until the approval line is the last thing in the column, and their shots show the commits and changes under it

```iadd
severity: should
location: `docs/design.md:536`, `docs/design.ko.md:536`, `apps/desktop/test/screenshots.test.ts:732`
evidence: executed `git grep -n -F "the last thing in it" -- docs apps/desktop/test`, `git grep -n -F "맨 아래에 올 때까지" -- docs`; read `apps/desktop/src/renderer/shared.ts:400-406`, `agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/register-dark-reviewed.png`, `agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/desk-dark-reviewed.png`, `agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots/desk-light-inspection-only.png`
```

Why it matters: `docs/design.md` says the review reads each shot against the document. The new sentence at `docs/design.md:536` says "The views of the work items made on "Review only" and on "Inspection only" scroll the right column until the approval line is the last thing in it". `detail` puts the approval section before the commits and the changes (`shared.ts:400-406`), and the column of both work items holds all of it. So `scrollIntoView({ block: "end" })` moves nothing. In `register-dark-reviewed.png`, `desk-dark-reviewed.png` and `desk-light-inspection-only.png` the sections "Commits" and "Changes" stand under the line. The Korean twin says the same ("승인 줄이 맨 아래에 올 때까지 오른쪽 단을 내려서 찍고"). The comment at `screenshots.test.ts:732` says "The approval line stands under the commits and the changes", which states the order backwards.

The two `git grep` runs printed the other statements of "the last thing in it". They are the view's shot (`screenshots.test.ts:158`, `:698`, `:720`, `:726`), the parked view, the setup, and `docs/design.md:573`, all from before this branch, so this finding leaves them alone. The search is a sample.

```markdown
<!-- docs/design.md:536 -->
The views of the work items made on "Review only" and on "Inspection only" show the approval line, which holds the places their routes take after the route's words, above the work item's commits and changes, and the view of the direct one shows its commit and no approval line.

<!-- docs/design.ko.md:536 -->
"Review only"와 "Inspection only"로 만든 작업의 화면에는 작업의 커밋과 바뀐 파일 위에 승인 줄이 나오고, 그 승인 줄은 경로의 말 뒤에 그 경로가 거치는 자리를 담습니다.
```

```ts
// apps/desktop/test/screenshots.test.ts:732
      // The approval line stands above the commits and the changes, and the column is scrolled to the line's end, which moves nothing while the column holds all of it.
```

```iadd
verdict: fixed 65e43e29
location: `apps/desktop/test/screenshots.test.ts:732`
answer: Applied the record's text. The comment at `screenshots.test.ts:732` is in `65e43e29`. The sentences of `docs/design.md:536` and `docs/design.ko.md:536` went into `14e6cb73` with finding 1's lines of the same files, and the Korean keeps its sentence on the direct route after the replaced one. `node scripts/documents-check.mjs` passed, and `themes.test.ts`, which reads both editions, passed 17. The evidence's `git grep -n -F "the last thing in it" -- docs apps/desktop/test` and `git grep -n -F "맨 아래에 올 때까지" -- docs`, run again at `4747bf28`, no longer print the sentence of the two route views. They print the view's shot and the parked view at `docs/design.md:536` and its twin, `screenshots.test.ts:158`, `:159`, `:698`, `:714`, `:720`, `:726`, `:748` and `:807`, `screenshots.ts:10`, and `docs/design.md:573` with its twin. Each states a view whose column holds more than the screen, which the finding leaves alone. The account of the fix pass's read of its range follows. `agentic range agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route --from 7d37effc --out <scratch>/fix-1/range.txt` printed `agentic range: 7d37effcda60ed9bc1bedca1187310e8df12ab26..65e43e299c9ab8b4f23a66e29aaa79b947c97c98` and `wrote: …/range.txt, 2179 lines`, with each shot `binary, not printed`. Read whole: the changed lines of every code and document section (`awk 'NR>=234 && NR<=1912 && /^[-+]/'`), the hunks of `changelog.md`, `frame/design.md`, `frame/plan.md` and this record (lines 1-94), and `gaps.md` and `questions.md` at HEAD. The rest of the widened code context was not read in this pass. The read found no statement of a file the fix pass writes that HEAD contradicts. The frame's statements it found are named in finding 1's close block. `gaps.md` gained the fix pass's unverified row in `4747bf28`.
```

## Confirmations

What matched: `ROUTE_PLACES` (`view.ts:512-517`) holds each route's roles as *Data & interfaces* gives them, and `approvalPlaces` (`view.ts:786-799`) gives null for the direct route and for no `recorded`. It drops a role out of the route only where its reached state is the object `NOT_STARTED`, so "Gate passed", which shares the state `no-agent`, still stands. Read, and executed by `view.test.ts`, whose route cases pass at the target.

What matched: `approvalRoute` (`view.ts:802-806`, the function from `:803`) gives `ROUTE_OPTIONS`' label (`view.ts:3767-3773`), and null for no route and for the direct route. Phase 1's departure, the guard it dropped, decides nothing the lookup does not, as `phase-1.md:8` claims. Read.

What matched: `approvalSection` (`shared.ts:338-356`) puts the joining rule after each place but the last, keeps the inspection's place in the inspector's, and puts `part("route", …)` after the heading. `index.html:160` gives `.route` the rule of `.sum`, and `index.html:167-168` lay the places as `grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr)`, with the comment rewritten. Executed by `approval-line.test.ts`, whose review case asserts the form and the shared widths in every theme and appearance.

What matched: both editions of `docs/design.md` rewrite the row "The approval line" of *Components and their states* (`:473`), the row of *The themes* (`:52`), the sentence after the table (`:490`) and the screenshot paragraphs (`:534`, `:536`), as *Scope* items 4 and 6 give them, and the Korean twin says what the English says. Read.

What matched: the `## Rule changes` blocks of `frame/design.md:91-102` quote `docs/product.md:78` and `docs/product.ko.md:78` exactly in `from:`, and no other unsettled frame of the release changes that sentence (`git grep -n -F "Foundation: the inbox" -- 'agentory/threads/*/frame/design.md'`: #50's blocks add and change other sentences of the section). Executed.

What matched: the phase records' claims of what was seen red name the line each case failed at and the guard removed, and the mutation runs list the mutants. Read, not re-run.

What matched: the shots opened, `register-dark-reviewed.png`, `desk-dark-reviewed.png`, `desk-light-inspection-only.png`, `night-watch-dark-view.png`, `night-watch-light-direct.png`, `night-watch-dark-menu.png`, `night-watch-light-parked.png` and `night-watch-dark-lapsed.png`, each draw the line the row "The approval line" gives for their route. "Review only" draws two places with one rule and no inspection's place. Register draws two boxes and no empty one. "Inspection only" draws the crafter's and the inspector's places with the inspection's place. The whole Owl Chain draws three places and no framer's place. The direct view draws no approval section. Read.

A gap no finding opens: *Scope* item 1 stands a place out of the route where "a stage of the work item's chain" marks it, working or failed, and no case reads that source for a role out of the route; the five sources the case at `view.test.ts:1713-1730` reads pass through the same one guard (`view.ts:795`), whose removal turns that case red.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The 26 committed shots this round did not open, which scenario 8 gives to "read at review"; the caller asked for a sample | `agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots` | the orchestrator, or the next round |
| The whole suite, the repository's typecheck and `test:app`, labelled `unverified` in `gaps.md:7-11`; this round ran two files | `gaps.md` | the orchestrator, at the broad gate |
| `screenshots.test.ts` and the screenshot run, which phase 2 ran and this round did not | `apps/desktop/test/screenshots.test.ts` | the orchestrator, at the broad gate |
| Whether the direct route's view foot, which says "No inspection yet" (`night-watch-light-direct.png`), and its inbox line's empty inspection mark should say the route takes no inspection, as the review route's foot does. The frame's *Out* gives "the view's foot of a route with no inspection" to #372, which built it for the review route alone | `agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/frame/design.md:45` | the orchestrator, as an issue |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/view.test.ts`, from `apps/desktop` | exit 0, 653 passed, 0.3 s |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/approval-line.test.ts`, from `apps/desktop`, alone | exit 0, 9 passed, 17.4 s against the layer's budget of 100.0 s |
