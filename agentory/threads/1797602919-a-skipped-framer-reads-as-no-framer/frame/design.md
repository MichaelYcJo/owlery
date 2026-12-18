# Design: #1223, a skipped framer reads as no framer

## Grounding

The tree as read at `180d4abe6`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/design.md` *Components and their states*, the row "The approval line" | The rule this work rewrites: which places a line holds and what each says. *Scope* items 1 and 3, and the operations of `## Rule changes` on that row |
| `docs/design.md` *Principles*, items 4, 5, 8 and 9 | A skipped place is told from one not started by its shape and its words, not by colour alone (4); the mark's form is each theme's (5); the form is written into both editions in this pull request (8); the mark holds 3 to 1 against its ground (9), which the asleep colour already holds (G9). *Scope* item 2 |
| `docs/design.md` *Tokens* | A new token's values change this document, its Korean edition and the style sheet in one commit. Phase 1 writes all three |
| `docs/design.md` *A pull request that changes the window carries its screenshots* | The pull request carries the shots of each view it changed. Phase 2 |
| `docs/product.md` *The inspection*, item 1 | The product's promise of the approval line, which this work changes. `## Rule changes` |
| `docs/testing.md` *The runs of a work item* | The commands each phase's *Verified by* cell names |
| `CLAUDE.md` *Work items across sessions and machines*, the bullet **A heavy check runs where its input changed** | The screenshot run runs in this work item, since its diff changes `apps/desktop/src/renderer/`, and the views whose shots it commits are those *Scope* item 5 names |
| `docs/architecture.md` *Overall layout*, and `scripts/file-sizes.mjs` | No new subject: the skipped place is one more answer of the approval line's own module (*Scope*). The files this work grows stay under the guide but two (G13) |

Facts the scope, the decisions and the order stand on:

- **G1, what produces the symptom** (read). `apps/desktop/src/renderer/view/approval-line.ts` gives no place to a role out of the work item's route while the records say the role has not started. A role is out of the route where the route's table of places leaves it out, where the work item's skeleton runs none of its stages, or, for the framer, where the routing's `Planning` row does not read `framer`. The rule it follows is `docs/design.md` *Components and their states*, the row "The approval line", and `docs/product.md` *The inspection* item 1. Both stand in the repository, and both are what the issue asks to change, so this frame frames their change and owes no `rejected` row for a fix of the symptom alone.
- **G2, why the rule leaves the place out** (executed: `gh issue view 222 --json title,state`). #222, closed, chose to leave such a place out because a place out of the route read "Not started" for ever and made a finished work item look unfinished. Its title: "the approval line shows four roles whatever the route, so a route without a framer or review stays "Not started" for ever". This work keeps #222's result, a finished line reads finished, by a third answer, skipped (`frame/plan.md` *Alternatives considered*).
- **G3, the routing a pane's session writes** (read). `apps/desktop/src/daemon/chain/routing.ts` writes `Planning | the session` with `Implementation | the session` for every work item the person does not hand over, as a work item made in the form or in a pane, and `framer` with `crafter` for a hand-over. Its *Why this way* then says "The person's own session plans and builds the work."
- **G4, which roles can leave the route** (read). `apps/desktop/src/shared/protocol-skeletons.ts`: each skeleton runs a frame stage and a build stage, and only `inspection-alone` runs no review round. The table of places in `approval-line.ts` holds the crafter in every route. So the crafter's place is never out of the route, the framer's leaves it only by the `Planning` row, the proofer's by the route or by `inspection-alone`, and the inspector's by the route.
- **G5, what the window reads of the routing** (read). `apps/desktop/src/shared/protocol-work-item.ts`: the work item carries `route`, `roles` and `skeleton`. `roles` is absent where the daemon holds no reading of the branch and from a daemon of an earlier build, null where no routing at the head declares the work item or git could not say, and a row is null where the row is absent, written twice or holds another answer. The window holds every input the rule of *Scope* item 1 reads, so no change of the daemon or of the protocol is owed.
- **G6, what makes a place a button** (read). In `approval-line.ts` one test decides whether a place has started, by its note, and two readers stand on it: the view's places, where a started place is a button (`apps/desktop/src/renderer/shared.ts`), and whether the view holds the back's tab (`apps/desktop/src/renderer/view/inspection.ts`). A note that test does not name reads as started.
- **G7, how a mark gets its shape** (read). A mark takes its shape and its colour from a state's class on it, whose rule stands in the page's style in `apps/desktop/src/renderer/index.html`, and whose shapes each of the six blocks of `apps/desktop/src/renderer/themes.css` holds. `apps/desktop/test/themes.test.ts` reads the list of those classes, asks a shape of every class in every block, and holds the token tables of `docs/design.md` and `docs/design.ko.md` to `themes.css`.
- **G8, where a token row lands** (read). In both editions each of the sections *Night watch*, *Register* and *Desk* holds one table, which ends with the rows of `--shape-failed` and `--shape-failed-fill`, so an `add` of one row lands after them.
- **G9, the asleep colour holds the floor** (read). `apps/desktop/test/themes.test.ts` holds `--state-no-agent` at 3 to 1 on the window's ground and on the right column's, the two grounds a place of the approval line stands on.
- **G10, the screenshot run reads the places by role** (read). `apps/desktop/test/screenshots-views.ts` waits for the views of the work items made on "Review only" and on "Inspection only" and of the one whose skeleton is `inspection-alone` until the roles their lines draw read `crafter,proofer` or `crafter,inspector`. `apps/desktop/test/screenshots.test.ts` starts no app without `OWLERY_SCREENSHOTS`, so the suite meets those waits only in the screenshot run.
- **G11, sentences that hold as they stand** (read). Three sentences of `docs/design.md` name a place a line holds and say of no other place that it is missing, so each still holds with the skipped places added, and each edition keeps them: in *Components and their states*, the paragraph under the table, "A route the orchestrator judged direct keeps its records, and its line holds the crafter's place."; in *A pull request that changes the window carries its screenshots*, the sentence on the views made on "Review only" and "Inspection only", "which holds the places their routes take after the route's words", and the one on the view judged direct, "which holds the crafter's place after "Direct, left to your look"". The Korean edition's three sentences in the same places say the same.
- **G12, the places that state the left-out place** (executed, at `180d4abe6`, from the repository's top):
  `git grep -n -I -E "out of the route|out of every route|crafter's and the (proofer|inspector)'s places|holds the crafter's place|and no proofer's|place of each role whose stages|only where something says of it|leaves out stands only|places of its route alone|holds no place of the route|no framer's place|with no framer|role out of the route" 180d4abe6 -- . ':(exclude)agentory/threads'`
  It printed 48 lines in 21 files. The lines of `apps/desktop/src/renderer/view/approval-line.ts`, `apps/desktop/test/view-approval-line.test.ts`, `apps/desktop/test/screenshots-scene.ts`, `apps/desktop/test/screenshots-views.ts`, `apps/desktop/test/screenshots.ts`, `docs/design.md` and `docs/product.md` are named by *Scope* items 1, 4 and 5 and by `## Rule changes`. Every other line is the sentence "Build it with no framer." or "The work item runs through the review chain, with no framer." of a decision's fixture, or a case's title on a design with no framer's mark (`apps/desktop/test/chain-frame.test.ts`) or on a route's stages (`apps/desktop/test/route-stages.test.ts`), none of which says what the approval line draws, so each holds. The search is a sample (contract rule 12), and `frame/plan.md` leaves each further place by a row.
- **G13, the sizes a check holds** (executed: `wc -l`). `apps/desktop/test/file-sizes.test.ts` refuses a file of `apps/desktop/src` or `apps/desktop/test` past 1000 lines, and the notice names one past 800. At `180d4abe6`: `approval-line.ts` 195, `shared.ts` 622, `themes.css` 749, `view-approval-line.test.ts` 549, `approval-line.test.ts` 610, `themes.test.ts` 516, `screenshots-scene.ts` 621, `screenshots-views.ts` 910. Phase 1 adds the tokens `--shape-skipped` and `--shape-skipped-fill` to each block of `themes.css`, which stays under the guide. Phase 2 changes lines of `screenshots-views.ts` in place, so the proofer's notice may name it as grown past the guide. Phase 1's line of `apps/desktop/src/renderer/index.html`, a file `scripts/file-sizes.mjs` lists among its exceptions, grows it from 1983 lines to 1984, past the guide too.
- **G14, the policy root has no index** (read). `docs/README.md` does not stand, so each `file:` of `## Rule changes` is the document whose section states the rule.
- **G15, each operation of `## Rule changes` lands** (executed, at `180d4abe6`). A probe under the framer's scratch directory parsed this file's `## Rule changes` with the plugin's own reader, `skills/settle/scripts/rule_changes.py`, and applied each of the operations it read, in order, to the four documents of the tree with that reader's own placing. It read 34 operations and named no line as unread, and each operation placed with no refusal: each `from` stands once in its section, and each `add` of a token row lands in its theme's table. The probe did not print the reader's list of refused lines; the proofer's round reads it at the pull request through `chain-check`.

## Scope

In:

1. **Every drawn line holds the four places, Framer, Crafter, Proofer and Inspector, in that order** (rows S1 to S4 and S7). A place out of the route is the place G1 and G4 define, as the window reads it today; for the framer that is wherever `roles` is absent, null, or holds a `Planning` row that is not `framer`, the session's answer among them (S3, S4). A place out of the route that nothing says of is **skipped** (S1, S2). A place out of the route that something says of, a question its role asks, a stage of its role that runs or failed, a pane's stage of its role, or records that say how far it came, says that as it does today (S5). The change stands in `apps/desktop/src/renderer/view/approval-line.ts`, with the value of the place's state added in `apps/desktop/src/renderer/view/stages.ts` and the view's drawing in `apps/desktop/src/renderer/shared.ts`. Every comment and docstring of those files, and of `apps/desktop/src/renderer/view/inspection.ts`, that states the left-out place is rewritten in the same commit.
2. **The mark of a skip.** A skipped place is drawn with the state `skipped` (H1): the colour of a work item asleep, `--state-no-agent`, and shapes of its own, `--shape-skipped` and `--shape-skipped-fill`, in each of the six blocks of `apps/desktop/src/renderer/themes.css`, and a rule for the class in the page's style in `apps/desktop/src/renderer/index.html`. Night watch and Desk draw a level dash across the mark with no disc, and Register an empty box struck through by a level dash. Each value is the one `## Rule changes` writes into the token tables. The place's name stays in `--ink` and its note in `--ink-muted`, as every place's (S2, S8).
3. **The documents.** Each operation of `## Rule changes` on `docs/design.md`, `docs/design.ko.md`, `docs/product.md` and `docs/product.ko.md`, written by the phase its operation names.
4. **The cases.** The logic cases of `apps/desktop/test/view-approval-line.test.ts` read the line for each route, for no route, for each answer of the `Planning` row, for `roles` absent and null, and under `inspection-alone`. The built-app cases of `apps/desktop/test/approval-line.test.ts` read the drawn line where the work item's routing is the daemon's own with `Planning | the session`, and where the work item carries no route. `apps/desktop/test/themes.test.ts` takes `skipped` into its list of the states a mark is drawn for. The cases whose old pins `## Removes` names are rewritten to the new places.
5. **The screenshots.** The screenshot run's waits in `apps/desktop/test/screenshots-views.ts` read the four places of each route's view, and the comments of `apps/desktop/test/screenshots.ts` and `apps/desktop/test/screenshots-scene.ts` that list a view's places say the skipped ones. The work item commits, in the folder `screenshots/` of its directory, the shots in every theme and both appearances of the views `view`, `finished`, `reviewed`, `inspection-only`, `inspection-alone`, `judged-direct`, `direct` and `frame`: one view for each route the scene holds, the whole Owl Chain with `Planning` reading the session and reading the framer, the review only, the inspection only, the skeleton `inspection-alone`, a routing's direct, and the direct route the person chose, which draws no line (S9).

Out:

- **Why a place is skipped, in the mark's words.** The mark says "<Role>: Skipped" and no reason. A reason in words would read the route, the skeleton or the routing's row, which *What the daemon could do beyond the issue* names for the orchestrator to file.
- **The daemon and the protocol.** The window already holds every input of the rule (G5), so neither changes.
- **The inbox's line, the summary and the inspection sheet.** None of them draws a place of the approval line, so none changes.
- **The direct route the person chose.** It still draws no line (S6).

The work does not fall into parts that merge on their own: phase 2's waits and shots read what phase 1 draws.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 A route without review | Given a work item whose committed routing takes the review only, `Planning` reading the session, a build commit and one round. When the view and the inbox's preview draw its line. Then it holds Framer, Crafter, Proofer and Inspector in that order; the framer's and the inspector's places note "Skipped", carry the class and the mark `skipped`, and are no buttons; the mark says "Framer: Skipped" and "Inspector: Skipped"; nothing stands under the line for either; the inspector's place holds the inspection's place, which draws nothing and keeps its room, as on a line of a route that takes no inspection | built-app case of `apps/desktop/test/approval-line.test.ts`; logic case of `apps/desktop/test/view-approval-line.test.ts` |
| S2 Skipped is not "Not started" | Given any place out of the route that nothing says of. Then its note is "Skipped" and never "Not started", its mark is not the asleep one, and once the other places finish the line holds no place that reads as waiting to start | logic case; `apps/desktop/test/themes.test.ts` for the mark in every theme block |
| S3 `Planning` reads the session | Given the routing's `Planning` row reads `the session`, under each route that draws a line and on a line with no route. Then the framer's place is skipped while nothing says of it, and says "Framed" where the records hold a frame, "Needs you" where the framer asks, and the stage where a frame stage runs or failed | logic case; built-app case (S1's work item) |
| S4 Rows unknown | Given `roles` absent, null, or with a null `Planning` row, as from a daemon of an earlier build or for a work item no routing declares. Then the framer's place is skipped while nothing says of it, as under the session's answer | logic case |
| S5 Something says of a place out of the route | Given a place out of the route, and a question of its role, a stage of its role that runs, failed or ended at the usage limit, a pane's stage of its role, a frame, a round, a gate's run, a verdict or an inspection. Then the place says that, with the mark and the button it has today, and not "Skipped" | logic case |
| S6 The direct route the person chose | Given a work item on the direct route the person chose. Then no approval line is drawn, as today; a routing's direct, judged or with its block removed, draws the four places with the framer's, the proofer's and the inspector's skipped | built-app case of the direct route as it stands; logic case |
| S7 A framer named | Given the routing's `Planning` row names the framer. Then the framer's place is in the route, first and from the start, "Not started" until its stage starts, as today; under `inspection-alone` the proofer's place is skipped | logic case; the screenshot run's view `frame` |
| S8 Every theme | Given each of the three themes in each appearance. Then the skipped mark is drawn with a shape no other state of that theme uses, in `--state-no-agent`, and the four places stay inside the column and share the line's width | `apps/desktop/test/themes.test.ts`; the built-app case of the column's widths in every theme |
| S9 The screenshots | Given the screenshot run in every theme. When it captures each route's view. Then each view's line draws its four places, with the skipped ones marked, and the pull request's body links each committed shot | the screenshot run; `agentic pr-body`'s links |

## User flow

The work changes no flow a user follows: it changes what one part of a view draws, and no step a person takes.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | A skipped place of the approval line carries the state `skipped`, spelt so, where every place carries its state: as a class of the place's `li.place` element and of its mark's `.state-icon` element, beside `no-agent`, `waiting`, `working`, `finished` and `failed`. Its `.note` reads `Skipped`, its mark's words read `<Role>: Skipped` with the role's name in one capital, and it holds no `button.press` | phase 2's waits in `apps/desktop/test/screenshots-views.ts`; the person, through the drawn place |

## What the daemon could do beyond the issue

- **Say why a role is skipped.** The daemon reads the route, the skeleton and the routing's rows at each read of the branch, so it could send, for each skipped role, which of the three skips it. The mark's words could then say "Framer: Skipped, your session plans the work" or "Proofer: Skipped, the workflow runs no review round". It is cheap but adds a field to the protocol, so this frame leaves it out of the issue's scope.
- **Say whether the person's session planned.** Under `Planning | the session` the daemon sees the pane's hook events and its transcript, and could tell whether the session wrote a plan before its first edit. The framer's place could then say so in place of "Skipped". It is a feature proposal.
- **Weigh what a skip cost.** The daemon holds every cleared work item's route, rounds and cost, so it could show, per repository, what the work items that skipped the framer or the review spent in later rounds against those that did not. It is a feature proposal.

## Rule changes

- change
  file: docs/design.md
  section: The themes
  from: A ring with a thin filled edge at its right is asleep.
  to: A ring with a thin filled edge at its right is asleep. A level dash with no disc, a moon under the horizon, is a place of the approval line that its route skips.
- change
  file: docs/design.md
  section: The themes
  from: An empty box is asleep.
  to: An empty box is asleep. An empty box struck through by a level dash is skipped.
- change
  file: docs/design.md
  section: The themes
  from: A crescent is asleep.
  to: A crescent is asleep. A level dash with no circle is skipped.
- change
  file: docs/design.md
  section: Tokens
  from: `none` draws nothing.
  to: `none` draws nothing. The mark of a place of the approval line that its route skips takes the colour of a work item asleep, `--state-no-agent`, and shapes of its own, `--shape-skipped` and `--shape-skipped-fill`.
- add
  file: docs/design.md
  section: Night watch
  to: | `--shape-skipped` | `path("M2.4 8h11.2")` | `path("M2.4 8h11.2")` |
- add
  file: docs/design.md
  section: Night watch
  to: | `--shape-skipped-fill` | `none` | `none` |
- add
  file: docs/design.md
  section: Register
  to: | `--shape-skipped` | `path("M3 3h10v10H3zM5.5 8h5")` | `path("M3 3h10v10H3zM5.5 8h5")` |
- add
  file: docs/design.md
  section: Register
  to: | `--shape-skipped-fill` | `none` | `none` |
- add
  file: docs/design.md
  section: Desk
  to: | `--shape-skipped` | `path("M2.4 8h11.2")` | `path("M2.4 8h11.2")` |
- add
  file: docs/design.md
  section: Desk
  to: | `--shape-skipped-fill` | `none` | `none` |
- change
  file: docs/design.md
  section: Components and their states
  from: A work item whose route the daemon sends holds the place of each role whose stages its route runs, as [A work item's route](aicd.md#a-work-items-route) names them: the crafter's, the proofer's and the inspector's under the whole Owl Chain, the crafter's and the inspector's under the inspection only, the crafter's and the proofer's under the review only, and the crafter's under a routing whose rows read direct, the one the orchestrator judged and the one whose judgment's block the person removed alike, since its records stand. A route left to the orchestrator holds the whole Owl Chain's places until the orchestrator judges it, and the places of the route it judged once it has. A role whose stages the work item's skeleton does not run has its place out of every route ([A workflow as data](aicd.md#a-workflow-as-data)): under `inspection-alone`, which runs no review round, that is the proofer's place, so a routing of the whole Owl Chain's rows, and a work item that carries no route, hold the crafter's and the inspector's places there. Under every route that draws a line, a work item whose routing's `Planning` row names the framer also holds the framer's place, first and from the start, since its chain runs a frame stage before the build. Under any other answer of that row the framer's place is out of the route. Where the routing's `Implementation` row names the session, the crafter's place stays in the route and says that the person's session builds, until something else says of it. A place out of the route stands only where something says of it: an open question its role asks, a stage of its role that runs or failed, or records that say how far it came, such as a frame, an inspection or a run of the broad gate. A work item that carries no route, as one made before routes were offered or in a repository not on the Owl Chain, holds the crafter's, the proofer's and the inspector's places, and the framer's only where something says of it. A work item on the direct route the person chose draws no approval line.
  to: Every line holds the four places. A place is in the route where the work item's route runs its role's stages, as [A work item's route](aicd.md#a-work-items-route) names them: the crafter's, the proofer's and the inspector's under the whole Owl Chain, the crafter's and the inspector's under the inspection only, the crafter's and the proofer's under the review only, and the crafter's under a routing whose rows read direct, the one the orchestrator judged and the one whose judgment's block the person removed alike, since its records stand. A route left to the orchestrator has the whole Owl Chain's places in its route until the orchestrator judges it, and the places of the route it judged once it has. A role whose stages the work item's skeleton does not run has its place out of every route ([A workflow as data](aicd.md#a-workflow-as-data)): under `inspection-alone`, which runs no review round, that is the proofer's place, so under that skeleton the proofer's place is out of the route under a routing of the whole Owl Chain's rows and on a work item that carries no route alike. Under every route that draws a line, the framer's place is in the route where the routing's `Planning` row names the framer, since the chain then runs a frame stage before the build. Under any other answer of that row, the session among them, and where the row gives none, the framer's place is out of the route. Where the routing's `Implementation` row names the session, the crafter's place stays in the route and says that the person's session builds, until something else says of it. A place out of the route is skipped. It says "Skipped" until something says of it: an open question its role asks, a stage of its role that runs or failed, or records that say how far it came, such as a frame, an inspection or a run of the broad gate. From then on it says that as a place in the route does. So a finished work item's line reads as finished, and no place of a role its route does not run stays "Not started". A work item that carries no route, as one made before routes were offered or in a repository not on the Owl Chain, has the crafter's, the proofer's and the inspector's places in its route and the framer's out of it. A work item on the direct route the person chose draws no approval line.
- change
  file: docs/design.md
  section: Components and their states
  from: "Not started" for a place not started, "Your session" for the crafter's place not started
  to: "Not started" for a place in the route not started, "Skipped" for a place out of the route that nothing says of, "Your session" for the crafter's place not started
- change
  file: docs/design.md
  section: Components and their states
  from: take the mark of a work item asleep, a place at work the mark of work,
  to: take the mark of a work item asleep, a place skipped the mark of a skip, which *The themes* gives for each theme, a place at work the mark of work,
- change
  file: docs/design.md
  section: Components and their states
  from: A place not started stays a mark, and so does every place of the preview.
  to: A place not started and a place skipped each stay a mark, and so does every place of the preview.
- change
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  from: so its approval line holds the crafter's and the inspector's places and no proofer's,
  to: so its approval line holds the crafter's and the inspector's places and the proofer's skipped,
- change
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  from: and its approval line, on the whole Owl Chain, which holds no framer's place, shows the crafter's and the proofer's places finished
  to: and its approval line, on the whole Owl Chain, shows the framer's place skipped, the crafter's and the proofer's places finished
- change
  file: docs/design.ko.md
  section: 테마
  from: 오른쪽 가장자리만 가늘게 채운 고리는 잠든 것입니다.
  to: 오른쪽 가장자리만 가늘게 채운 고리는 잠든 것입니다. 원판 없이 가로로 그은 선, 곧 지평선 아래로 진 달은 경로가 건너뛰는 승인 줄의 자리입니다.
- change
  file: docs/design.ko.md
  section: 테마
  from: 빈 칸은 잠든 것입니다.
  to: 빈 칸은 잠든 것입니다. 가로 선 하나로 그어 지운 빈 칸은 건너뛴 것입니다.
- change
  file: docs/design.ko.md
  section: 테마
  from: 초승달은 잠든 것입니다.
  to: 초승달은 잠든 것입니다. 원 없이 가로로 그은 선은 건너뛴 것입니다.
- change
  file: docs/design.ko.md
  section: 토큰
  from: `none`은 아무것도 그리지 않습니다.
  to: `none`은 아무것도 그리지 않습니다. 경로가 건너뛰는 승인 줄 자리의 표시는 잠든 작업의 색 `--state-no-agent`를 쓰고, 모양은 그 자리만의 `--shape-skipped`와 `--shape-skipped-fill`입니다.
- add
  file: docs/design.ko.md
  section: Night watch
  to: | `--shape-skipped` | `path("M2.4 8h11.2")` | `path("M2.4 8h11.2")` |
- add
  file: docs/design.ko.md
  section: Night watch
  to: | `--shape-skipped-fill` | `none` | `none` |
- add
  file: docs/design.ko.md
  section: Register
  to: | `--shape-skipped` | `path("M3 3h10v10H3zM5.5 8h5")` | `path("M3 3h10v10H3zM5.5 8h5")` |
- add
  file: docs/design.ko.md
  section: Register
  to: | `--shape-skipped-fill` | `none` | `none` |
- add
  file: docs/design.ko.md
  section: Desk
  to: | `--shape-skipped` | `path("M2.4 8h11.2")` | `path("M2.4 8h11.2")` |
- add
  file: docs/design.ko.md
  section: Desk
  to: | `--shape-skipped-fill` | `none` | `none` |
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 데몬이 경로를 보내 주는 작업에는 그 경로가 단계를 돌리는 역할마다 자리가 있고, 경로는 [작업의 경로](aicd.ko.md#작업의-경로)가 부르는 이름을 따릅니다. Owl Chain 전체에서는 crafter, proofer, 검수자의 자리이고, 검수만에서는 crafter와 검수자의 자리이며, 리뷰만에서는 crafter와 proofer의 자리이며, 라우팅의 행이 직접으로 읽히는 경로에서는, orchestrator가 그렇게 판단했든 사람이 그 판단의 블록을 지웠든 기록이 남아 있으므로 crafter의 자리입니다. orchestrator에게 맡긴 경로는 orchestrator가 판단하기 전에는 Owl Chain 전체의 자리를, 판단한 뒤에는 판단한 경로의 자리를 갖습니다. 작업의 뼈대가 단계를 돌리지 않는 역할의 자리는 어느 경로에서나 경로 밖의 자리입니다([데이터로서의 워크플로](aicd.ko.md#데이터로서의-워크플로)). 리뷰 회차를 돌리지 않는 `inspection-alone`에서는 proofer의 자리가 그렇습니다. 그래서 그 뼈대에서 Owl Chain 전체의 행을 가진 라우팅과 경로가 없는 작업에는 crafter와 검수자의 자리가 있습니다. 승인 줄을 그리는 모든 경로에서, 라우팅의 `Planning` 행이 framer를 밝힌 작업에는 framer의 자리도 맨 앞에 처음부터 있습니다. 그 작업의 체인이 구현보다 먼저 설계 단계를 돌리기 때문입니다. 그 행의 답이 그 밖의 것이면 framer의 자리는 경로 밖의 자리입니다. 라우팅의 `Implementation` 행이 세션을 밝히면 crafter의 자리는 경로 안에 남고, 다른 무언가가 그 자리를 말하기 전까지는 사람의 세션이 구현한다고 말합니다. 경로 밖의 자리는 그 자리에 대해 무언가가 말할 때만 섭니다. 그 역할이 묻는 열린 질문, 그 역할의 단계가 돌거나 실패한 것, 또는 frame, 검수, 전체 검사의 실행처럼 그 역할이 어디까지 왔는지를 말하는 기록입니다. 경로가 없는 작업, 곧 경로를 고르기 전에 만든 작업이나 Owl Chain에 있지 않은 저장소의 작업에는 crafter, proofer, 검수자의 자리가 있고, framer의 자리는 무언가 그 자리를 말할 때만 섭니다. 사람이 고른 직접 경로의 작업은 승인 줄을 그리지 않습니다.
  to: 줄은 언제나 자리 넷을 모두 둡니다. 작업의 경로가 그 역할의 단계를 돌리면 그 자리는 경로 안의 자리이고, 경로는 [작업의 경로](aicd.ko.md#작업의-경로)가 부르는 이름을 따릅니다. Owl Chain 전체에서는 crafter, proofer, 검수자의 자리이고, 검수만에서는 crafter와 검수자의 자리이며, 리뷰만에서는 crafter와 proofer의 자리이며, 라우팅의 행이 직접으로 읽히는 경로에서는, orchestrator가 그렇게 판단했든 사람이 그 판단의 블록을 지웠든 기록이 남아 있으므로 crafter의 자리입니다. orchestrator에게 맡긴 경로는 orchestrator가 판단하기 전에는 Owl Chain 전체의 자리를, 판단한 뒤에는 판단한 경로의 자리를 경로 안에 둡니다. 작업의 뼈대가 단계를 돌리지 않는 역할의 자리는 어느 경로에서나 경로 밖의 자리입니다([데이터로서의 워크플로](aicd.ko.md#데이터로서의-워크플로)). 리뷰 회차를 돌리지 않는 `inspection-alone`에서는 proofer의 자리가 그렇습니다. 그래서 그 뼈대에서는 Owl Chain 전체의 행을 가진 라우팅에서도, 경로가 없는 작업에서도 proofer의 자리가 경로 밖에 있습니다. 승인 줄을 그리는 모든 경로에서, 라우팅의 `Planning` 행이 framer를 밝히면 framer의 자리는 경로 안에 있습니다. 그 작업의 체인이 구현보다 먼저 설계 단계를 돌리기 때문입니다. 그 행의 답이 세션을 비롯한 그 밖의 것이거나 그 행이 답을 주지 않으면 framer의 자리는 경로 밖에 있습니다. 라우팅의 `Implementation` 행이 세션을 밝히면 crafter의 자리는 경로 안에 남고, 다른 무언가가 그 자리를 말하기 전까지는 사람의 세션이 구현한다고 말합니다. 경로 밖의 자리는 건너뛴 자리입니다. 그 역할이 묻는 열린 질문, 그 역할의 단계가 돌거나 실패한 것, 또는 frame, 검수, 전체 검사의 실행처럼 그 역할이 어디까지 왔는지를 말하는 기록이 그 자리를 말하기 전까지는 "Skipped"라고 말하고, 그 뒤로는 경로 안의 자리처럼 그것을 말합니다. 그래서 끝난 작업의 줄은 끝난 것으로 읽히고, 경로가 돌리지 않는 역할의 자리가 "Not started"로 남지 않습니다. 경로가 없는 작업, 곧 경로를 고르기 전에 만든 작업이나 Owl Chain에 있지 않은 저장소의 작업에서는 crafter, proofer, 검수자의 자리가 경로 안에 있고, framer의 자리는 경로 밖에 있습니다. 사람이 고른 직접 경로의 작업은 승인 줄을 그리지 않습니다.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 메모는 시작하지 않은 자리에 "Not started", 라우팅의
  to: 메모는 경로 안의 시작하지 않은 자리에 "Not started", 아무것도 그 자리를 말하지 않는 경로 밖의 자리에 "Skipped", 라우팅의
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 잠든 작업의 표시를, 일하는 중인 자리는 일하는 중의 표시를,
  to: 잠든 작업의 표시를, 건너뛴 자리는 「테마」가 테마마다 정한 건너뜀의 표시를, 일하는 중인 자리는 일하는 중의 표시를,
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 시작하지 않은 자리와 미리보기의 모든 자리는 표시로 남습니다.
  to: 시작하지 않은 자리, 건너뛴 자리, 미리보기의 모든 자리는 표시로 남습니다.
- change
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  from: 승인 줄에 crafter와 검수자의 자리만 있고 proofer의 자리는 없고,
  to: 승인 줄에 crafter와 검수자의 자리가 있고 proofer의 자리는 건너뛴 자리이고,
- change
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  from: Owl Chain 전체에 있는 그 승인 줄에는 framer의 자리가 없고, 끝난 crafter와 proofer의 자리,
  to: Owl Chain 전체에 있는 그 승인 줄에는 건너뛴 framer의 자리, 끝난 crafter와 proofer의 자리,
- change
  file: docs/product.md
  section: The inspection
  from: Each role the work item's route takes has a place, the whole Owl Chain's roles where the work item carries no route, and the framer too where the work item's routing names a framer, and a role the route leaves out stands only where something says of it, with a mark, the role's name and a short note: not started, at work, waiting for the person, or how it ended.
  to: The line holds the four places in that order, whatever the route. A role the work item's route takes is in the route, the whole Owl Chain's roles where the work item carries no route, and the framer where the work item's routing names a framer. A role the route leaves out is skipped, and its place says so with a mark of its own until something says of it, so a finished work item does not read as unfinished. Each place has a mark, the role's name and a short note: not started, skipped, at work, waiting for the person, or how it ended.
- change
  file: docs/product.ko.md
  section: 검수
  from: 작업의 경로가 거치는 역할마다, 경로가 없는 작업에서는 Owl Chain 전체가 거치는 역할마다 자리가 있고, 작업의 라우팅이 framer를 밝히면 framer의 자리도 있으며, 경로가 빼는 역할은 무언가 그 역할을 말할 때만 자리가 섭니다. 자리에는 표시와 역할 이름, 그리고 짧은 메모가 있습니다. 메모는 시작하지 않았는지, 일하는 중인지, 사람을 기다리는지, 어떻게 끝났는지를 말합니다.
  to: 줄은 경로가 무엇이든 자리 넷을 그 순서로 모두 둡니다. 작업의 경로가 거치는 역할, 경로가 없는 작업에서는 Owl Chain 전체가 거치는 역할, 그리고 작업의 라우팅이 framer를 밝혔을 때의 framer는 경로 안에 있습니다. 경로가 빼는 역할은 건너뛴 역할이고, 무언가 그 역할을 말하기 전까지 그 자리는 자기 표시로 건너뛰었다고 말합니다. 그래서 끝난 작업이 끝나지 않은 것으로 읽히지 않습니다. 자리에는 표시와 역할 이름, 그리고 짧은 메모가 있습니다. 메모는 시작하지 않았는지, 건너뛰었는지, 일하는 중인지, 사람을 기다리는지, 어떻게 끝났는지를 말합니다.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The pin that a route draws no framer's place and only the places its route runs | `apps/desktop/test/view-approval-line.test.ts` *draws, for a work item whose route names one, the place of each role whose stages the route runs, in the line's order and with no framer, and names the route in the words of the form's Route field*, with the table of each route's places it shares with the cases below | The behaviour goes by the issue's request. The same case, rewritten, pins the four places with those out of the route skipped (S1, S2) |
| The pin that a line with no route draws the framer's place only where something says of it | `apps/desktop/test/view-approval-line.test.ts` *draws, for a work item that carries no route, as one made before routes were offered, in a repository not on the Owl Chain, or by a client or a daemon that sends none, the crafter's, the proofer's and the inspector's places, and the framer's only where something says of it, as a frame its records hold or a question the framer asks, and names no route* | Rewritten to pin the framer's place skipped there, and its frame and its question where they stand (S4, S5) |
| The pin that `inspection-alone` draws no proofer's place | `apps/desktop/test/view-approval-line.test.ts` *draws no proofer's place for a work item whose skeleton is `inspection-alone` under any route and under none, unless something says of that role, and draws the places it drew before for the Owl Chain's skeleton, for a null skeleton, for a work item that carries none and for a name this build does not know (H5, acceptance row 12)* | Rewritten to pin the proofer's place skipped (S7) |
| The pins that the session's `Planning` row and unknown rows draw the framer's place only where something says of it | `apps/desktop/test/view-approval-line.test.ts` *draws the framer's place only where something says of it where the routing's Planning row names the session, as on a line whose work item carries no rows (#558 S3)*, and *draws the line as a work item that carries no rows draws it where the rows are absent, null, or each row null: the crafter's place not started and the framer's only where something says of it (#558 S5)* | Rewritten to pin the framer's place skipped, and "Framed" where the records hold a frame (S3, S4) |
| The pins of the built app's lines that hold three places and two | `apps/desktop/test/approval-line.test.ts` *draws one section headed "Approval line" in the view's right column and in the inbox's preview for a work item that carries no route*, and *draws, for a work item whose committed routing takes no inspection, the crafter's and the proofer's places* | Rewritten to pin the four places with the skipped ones, in the view and in the preview (S1) |
| The screenshot run's waits on two places | `apps/desktop/test/screenshots-views.ts`, the waits of the views `reviewed`, `inspection-only`, `inspection-alone` and `judged-direct` | Rewritten in phase 2 to wait on the four places by H1 (S9) |

Framed 2026-12-18 by framer, before the build.
