# Design: the approval line hides a handed-over work item's framer

## Grounding

The frame read the tree at `f48dd319`, whose files under `apps/` and `docs/` are those of the commit the release branch was cut at, `39d33ea2`. The build then merged the parts of issue #532 that split the view, the daemon's root and the daemon's other modules, at `01e7d994`, and a fold after phase 1 read the tree again at `deb58008`. Each row names the file that holds its unit at `deb58008`: `executed` on 2026-12-01, `git grep` for each unit's name at that head. A fact the fold added says so.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/design.md` *Components and their states*, the row "The approval line" | It states which places the line holds and each note's words. Its sentence "No route holds the framer's place" is the rule this work changes, and its list of notes gains the note of *Scope* item 3. Both stand in `## Rule changes`. |
| `docs/design.md` *The voice of the window's words* | A state is two words at most, and the window speaks in no first person. The note of *Scope* item 3 is held to it. |
| `docs/design.md` *A pull request that changes the window carries its screenshots* | The work commits a shot of each view it changed, in Night watch's dark and light appearances and in each other theme that draws the changed part differently. Its paragraph on the request of two work items describes the scene *Scope* item 5 changes. |
| `docs/product.md` *The inspection*, item "An approval line per work item" | It states which roles have a place. Its sentence gains the framer's place of *Scope* item 2. |
| `docs/testing.md` *The runs of a work item* | It fixes which runs the phase takes, which the plan's *Verified by* cell names. |
| `CLAUDE.md` *Work items across sessions and machines*, the rule on heavy checks | The screenshot run is owed, since the work changes paths the `screenshots` entry of `Check inputs` in `agentory/config.json` selects. |

Facts the scope, the decisions and the phase stand on:

- **The issue.** `executed` on 2026-12-01: `gh issue view 558 --json body,comments` printed the body this frame is drawn from and no comment.
- **The routing's rows are read already.** `read`: `apps/desktop/src/daemon/routing-declaration.ts` reads `Planning` as `framer`, `the session` or null, and `Implementation` as `crafter`, `the session` or null, null where the row is absent, written twice or holds another answer (`RouteRows`).
- **The daemon reads the routing at the branch's head for the window.** `read`: `apps/desktop/src/daemon/inspection-state.ts` reads `routing.md` at the head commit and gives the route the window shows (`routeAt`), and it drops the two rows there.
- **The route the window shows is not always the routing's.** `read`: `apps/desktop/src/daemon/daemon-work-items.ts`, where the work item's message is composed, sends the stored answer in place of the routing's route while a change of the route waits for its commit, and where the head holds no routing. So a field carried inside `route` would be lost in the first case.
- **Who writes which rows.** `read`: `apps/desktop/src/daemon/chain/routing.ts` (`routingText`) writes `Planning` `framer` and `Implementation` `crafter` for a hand-over, and `the session` in both rows for every other routing it writes.
- **The frame stage does not depend on the route.** `read`: `apps/desktop/src/daemon/chain/step.ts` (`stepOwed`) owes the frame wherever the routing names a framer, the head holds no round record and no `frame/design.md`, and the branch holds no build. No clause of it reads the route's name.
- **The line reads the work item alone.** `read`: `apps/desktop/src/renderer/view/approval-line.ts` (`approvalPlaces`) picks the places from the route through `ROUTE_PLACES`, draws a role out of the route only where something says of it, and reads nothing but the work item's message. A work item with no route draws the whole Owl Chain's places.
- **A place counts as started by its note.** `read`: `apps/desktop/src/renderer/view/approval-line.ts` (`placeStarted`) said at `f48dd319` that a place has started where its note is not "Not started", and `apps/desktop/src/renderer/shared.ts` draws a started place as a button in a work item's view.
- **The screenshot scene held no hand-over as a hand-over writes it.** `read` at `f48dd319`: `apps/desktop/test/screenshots.test.ts` wrote the routing of the request's two work items through `routingText` without its hand-over form, and gave the second its framer by replacing the `Planning` row's text. At `01e7d994` that write stands in `apps/desktop/test/screenshots-app.ts`, the request's constant in `apps/desktop/test/screenshots-scene.ts` and the views in `apps/desktop/test/screenshots-views.ts`. The first one's route is judged and its frame has not started; its view is the view `batch`.
- **The crafter's place counts every commit of the branch after its base.** Added by the fold, `read` at `deb58008`: `apps/desktop/src/renderer/view/approval-line.ts` gives the crafter's place the note of the message's count of new commits wherever that count is one or more, and `apps/desktop/src/daemon/branch-since-base.ts` counts the commits after the base commit with no regard for the paths they change. So a commit that changes the work item's records alone, the routing's own commit among them, says of the crafter's place. `executed` on 2026-12-01: `git diff --stat 01e7d994 HEAD -- apps/desktop/src/daemon/branch-since-base.ts` printed nothing, and `git diff 01e7d994 HEAD -- apps/desktop/src/renderer/view/approval-line.ts` changes no line that reads the count, so the count is not this work's. `read`: the shot `screenshots/night-watch-dark-batch.png` of the work item's directory shows Crafter "2 commits" over a branch whose two commits are the hand-over's and the judgment's. *Scope*, *Out*, and S4 and S9 stand on this fact.
- **No frame of the release's other work items stood yet.** `executed` on 2026-12-01: `git ls-tree -r --name-only origin/<branch> -- agentory/threads/<id>` printed `routing.md` alone for each of the five other work items the spawn names.

## Scope

In:

1. The daemon sends, with each work item, who plans and who builds as the routing at the branch's head says (H1).
2. The approval line holds the framer's place where H1's `planning` reads `framer`: scenarios S1, S2 and S6.
3. The approval line's crafter place names the person's session where H1's `implementation` reads `the session`: scenario S4.
4. Every other value of H1 draws the line as it is drawn now: scenarios S3 and S5.
5. The screenshot scene holds a handed-over work item before its frame starts, and the work commits the shots of its view: scenario S9.
6. The comments that state the old rule are rewritten in place (`## Removes`).

Out:

- **The framer's place under `Planning` `the session`.** It stays as it is, drawn only where something says of it. The issue asks for no change there, and the plan's *Alternatives considered* gives the reason it is not named as the crafter's is.
- **The proofer's and the inspector's places.** The routing's `Review` and `Inspection` rows already reach the window as the route.
- **A way for the form or the view to choose who plans and who builds.** The issue asks the line to show the rows, and not for a way to change them.
- **Which commits the crafter's place counts.** The place counts every commit after the base, a commit of the records among them (*Grounding*, "The crafter's place counts every commit of the branch after its base"). This work changes none of it, so the note of S4 stands only on a branch with no commit after its base, and the crafter's place of the view `batch` says the count of the records' commits. The plan's *Alternatives considered* gives the reason, in the row on the crafter's count.
- **`docs/` itself.** The settle writes `## Rule changes` into the policy documents.
- **What the daemon could do beyond the issue**, the part below: none of it is built here.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 The rows arrive | Given a work item whose branch's head holds a `routing.md` that declares it. When the daemon reads the branch. Then the work item's message holds H1 with the two rows' answers, `framer` and `crafter` for a routing a hand-over wrote and `the session` twice for one a pane's work item wrote. | A case that starts a daemon over a worktree whose routing the tree's own writer wrote and reads the message. |
| S2 The framer's place from the start | Given H1's `planning` is `framer`, the records hold no frame and no frame stage ran. Then the line's first place is Framer with the note "Not started", before Crafter, under the whole Owl Chain, a route left to the orchestrator, the inspection only, the review only and a routing's direct. It is no button. Once the frame stage runs, fails, asks or is recorded, the place says so as it does now. | A case of the view for each route, and the screenshot run's wait at the view of S9. |
| S3 `Planning` names the session | Given H1's `planning` is `the session`. Then the framer's place stands only where something says of it, as now. | A case of the view. |
| S4 `Implementation` names the session | Given H1's `implementation` is `the session`, and nothing says of the crafter's place: no open question of the crafter's, no stage of its role running or failed in the chain or in a pane, and no commit of the branch after its base, a commit of the work item's records among them. Then the crafter's place stands, with the mark of a place not started and the note "Your session". Its words for a pointer and a screen reader say that the person's session builds the work. It is no button in a work item's view. Once something says of the place, the place says that, as now: "Phase 2", "Needs you", "Failed", "1 commit". | A case of the view for each of those. No view of the screenshot run holds the note "Your session": the routing's own commit is a commit after the base, so a work item whose routing names the session says a count at the crafter's place from that commit on (*Scope*, *Out*, "Which commits the crafter's place counts"). The run's waits at the views `reviewed` and `inspection-only`, whose routings name the session, hold the count there as before. |
| S5 Nothing to read | Given the message holds no H1 or a null one: a daemon of an earlier build, a head with no routing, a work item with no branch. Or H1 holds a null row: the row is absent, written twice or holds another answer. Then the line is the line of today for that role: the crafter's place with "Not started", and the framer's only where something says of it. | A case of the view for an absent H1, a null H1 and each null row. |
| S6 A change of the route waits | Given a routing that names the framer, and a change of the route the person made in the view that no commit holds yet. Then H1 still holds the rows of the routing at the head, and the line holds the framer's place under the route the person chose. | A case of the daemon that changes the route while a commit of it waits and reads the message. |
| S7 The direct route the person chose | Given the direct route with no destination. Then no line is drawn, whatever H1 holds. | The case that holds it today, kept. |
| S8 The look | Given a look that an earlier build stored, which holds no H1, or a look taken before the rows changed. Then the summary names no work item as changed for H1's sake. | A case of the summary's changes with a look whose work item holds no H1. |
| S9 The screenshot run | Given the scene's request of two work items, each with the routing a hand-over writes. When the run opens the first one's view, the view `batch`, whose route is judged and whose frame has not started. Then its approval line holds Framer, Crafter, Proofer and Inspector in that order, and the framer's place says "Not started" and is no button. The crafter's place says the count of the branch's commits, which are the hand-over's and the judgment's, as it did before this work (*Scope*, *Out*, "Which commits the crafter's place counts"). The work commits that view's shots. | The screenshot run's wait at that view, and the shots under the work item's `screenshots/`. |
| S10 A window of an earlier build | Given a daemon of this build and a window of an earlier one. Then the window draws its line as before, since H1 is a field it does not read. | By H1's form: an added, optional field. No case holds it. |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The work item's message (`WorkItem` of the protocol) gains the optional field `roles`. Its value is `{ planning: "framer" \| "the session" \| null, implementation: "crafter" \| "the session" \| null }` or null. Each row's value is the answer of that row of the `routing.md` the branch's head holds, as `RouteRows` reads it, and null where that reader gives null. The daemon reads it at each read of the branch, with the route, and sends the object wherever the head holds a routing that declares the work item, also while a stored answer stands in for the routing's route. It sends null where it read the head and found no such routing, where git could not read the routing at the head, as it sends a null route there, and for a work item made with no branch, whose first reading the daemon stores before git is asked. The field is absent where the daemon holds no reading of the branch, and from a daemon of an earlier build. A client reads an absent field as null, and a null field or a null row as a row that says nothing. The daemon stores none of it. It is no change of the work item since a look. | The view's approval line; the cases of the view, which build a work item's message by hand; a window or a daemon of another build. |

## What the daemon could do beyond the issue

The issue asks the line to show a place sooner. The daemon knows more about that place than "Not started":

- **Why a place has not started.** The daemon holds the step the chain owes, the machine's queue and its cap on agents, the batch that waits for answers and each account's limit. A place not started could say "Queued", "Waits for answers" or "Next" in place of one note for every reason.
- **Whose session builds.** Under `Implementation` `the session` the daemon sees each pane of the work item and its hook events. The crafter's place could be a button that puts that pane in front, and could say whether that session works or is idle.
- **When the frame is likely to start and end.** The ledger holds how long the frame stages of earlier work items took and what they cost. A request of several issues could say how long its frames are likely to take before the person leaves the window.
- **Which commits are the build's.** The daemon reads every record of the work item and the paths each commit changes. It could count for the crafter's place only the commits that change something outside the work item's records, so a hand-over's own commits would not read as a build, and "Your session" would stand until the person's session commits code. It could also say which commits are the records' in the view's list of commits.
- **A routing that disagrees with what ran.** The daemon can see a routing that names the session while a frame stage of its chain ran, or one that names a framer in a repository whose workflow holds no frame stage, and say so on the line.

## Rule changes

- change
  file: docs/design.md
  section: Components and their states
  from: No route holds the framer's place, since no route the window offers runs the frame stage.
  to: Under every route that draws a line, a work item whose routing's `Planning` row names the framer also holds the framer's place, first and from the start, since its chain runs a frame stage before the build. Under any other answer of that row the framer's place is out of the route. Where the routing's `Implementation` row names the session, the crafter's place stays in the route and says that the person's session builds, until something else says of it.
- change
  file: docs/design.md
  section: Components and their states
  from: "Not started" for a place not started, "Needs you" for one that waits on the person's answer,
  to: "Not started" for a place not started, "Your session" for the crafter's place not started where the routing's `Implementation` row names the session, "Needs you" for one that waits on the person's answer,
- change
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  from: The second one's routing names a framer, and its frame's commit holds `frame/questions.md` with two rows a person answers and a question of the batch for each.
  to: Each one's routing names the framer and the crafter, as a hand-over's does. The second one's frame's commit holds `frame/questions.md` with two rows a person answers and a question of the batch for each.
- change
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  from: The view of a work item whose batch waits opens the first one's view, whose section lists its questions under "Waiting for your answers" with "Answer the questions".
  to: The view of a work item whose batch waits opens the first one's view, whose section lists its questions under "Waiting for your answers" with "Answer the questions". Its frame has not started, so its approval line holds the framer's place first, not started.
- change
  file: docs/product.md
  section: The inspection
  from: Each role the work item's route takes has a place, the whole Owl Chain's roles where the work item carries no route, and a role the route leaves out stands only where something says of it, with a mark, the role's name and a short note: not started, at work, waiting for the person, or how it ended.
  to: Each role the work item's route takes has a place, the whole Owl Chain's roles where the work item carries no route, and the framer too where the work item's routing names a framer, and a role the route leaves out stands only where something says of it, with a mark, the role's name and a short note: not started, at work, waiting for the person, or how it ended.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 창이 내놓는 어느 경로도 설계 단계를 돌리지 않으므로, 어느 경로에도 framer의 자리는 없습니다.
  to: 승인 줄을 그리는 모든 경로에서, 라우팅의 `Planning` 행이 framer를 밝힌 작업에는 framer의 자리도 맨 앞에 처음부터 있습니다. 그 작업의 체인이 구현보다 먼저 설계 단계를 돌리기 때문입니다. 그 행의 답이 그 밖의 것이면 framer의 자리는 경로 밖의 자리입니다. 라우팅의 `Implementation` 행이 세션을 밝히면 crafter의 자리는 경로 안에 남고, 다른 무언가가 그 자리를 말하기 전까지는 사람의 세션이 구현한다고 말합니다.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 메모는 시작하지 않은 자리에 "Not started", 사람의 답을 기다리는 자리에 "Needs you"이고,
  to: 메모는 시작하지 않은 자리에 "Not started", 라우팅의 `Implementation` 행이 세션을 밝힌 작업의 시작하지 않은 crafter 자리에 "Your session", 사람의 답을 기다리는 자리에 "Needs you"이고,
- change
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  from: 둘째 작업의 라우팅은 framer를 밝히고, 그 설계의 커밋에는 사람이 답할 행 둘이 있는 `frame/questions.md`와 행마다 묶음의 질문 하나가 담깁니다.
  to: 두 작업의 라우팅은 맡긴 작업의 라우팅처럼 framer와 crafter를 밝힙니다. 둘째 작업의 설계 커밋에는 사람이 답할 행 둘이 있는 `frame/questions.md`와 행마다 묶음의 질문 하나가 담깁니다.
- change
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  from: 묶음이 답을 기다리는 작업의 화면은 첫 작업의 화면을 열고, 그 구역은 "Waiting for your answers" 아래에 질문을 늘어놓고 "Answer the questions"를 둡니다.
  to: 묶음이 답을 기다리는 작업의 화면은 첫 작업의 화면을 열고, 그 구역은 "Waiting for your answers" 아래에 질문을 늘어놓고 "Answer the questions"를 둡니다. 그 작업의 설계는 아직 시작하지 않았으므로, 승인 줄의 맨 앞에 시작하지 않은 framer의 자리가 있습니다.
- change
  file: docs/product.ko.md
  section: 검수
  from: 작업의 경로가 거치는 역할마다, 경로가 없는 작업에서는 Owl Chain 전체가 거치는 역할마다 자리가 있고, 경로가 빼는 역할은 무언가 그 역할을 말할 때만 자리가 섭니다.
  to: 작업의 경로가 거치는 역할마다, 경로가 없는 작업에서는 Owl Chain 전체가 거치는 역할마다 자리가 있고, 작업의 라우팅이 framer를 밝히면 framer의 자리도 있으며, 경로가 빼는 역할은 무언가 그 역할을 말할 때만 자리가 섭니다.

## Removes

The work adds no gate, check, hook, CI step, rule, grammar, label or mark, so it owes no removal in return. It removes the statements of the old rule. Each coordinate names the file that held the unit at `01e7d994`, the commit the build started from.

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The comment's sentence that no route holds the framer because the role bundle holds none | `apps/desktop/src/renderer/view/approval-line.ts#ROUTE_PLACES` | The role bundle ships a framer since release 0.3.0. The comment is rewritten in place to the rule of S2. |
| The comment's clause that the framer's place stands only where something says of it "since no route of Owlery's runs a framer" | `apps/desktop/src/renderer/view/approval-line.ts#approvalPlaces` | Rewritten in place to the rules of S2 to S5. |
| The replacement of the `Planning` row's text that gives the scene's second handed-over work item its framer, with the guard that throws where the row is missing | `apps/desktop/test/screenshots-app.ts#startApp`, where the routings of the request's two work items (`HANDED_OVER`) are written | The routing's own writer gives both rows in its hand-over form, as the plan's *Alternatives considered* chooses. |

Framed 2026-12-01 by framer, before the build.
