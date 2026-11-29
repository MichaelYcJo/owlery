# Design: the orchestrator judges every route left to it (#453)

## Grounding

The tree as read at `e6c922e8`, this work item's routing commit, whose parent `84985880` is the commit of `release/v0.3.0` the branch was cut from. After `git fetch --all --prune` on 2026-11-29, the other work items of the release were read with `git show` and none was checked out: #52 at `9f95525c`, #55 at `529ead61`, #393 at `ef3a0ce7` and #220 at `565438fe` (their branches under `origin/feat/`). A coordinate that names a unit one of them adds is that work's tree or frame at that commit, and says whose. Every other coordinate is `e6c922e8`.

| Policy clause | What it fixes for this work |
|---|---|
| `gh issue view 453 --json title,body,comments,labels,milestone` and `--json author,createdAt` (executed, 2026-11-29) | Filed by the owner's account at 2026-11-29T09:53:57Z in milestone 3, with no comment. *Done when*: a route left to the orchestrator is judged among the whole chain, the inspection alone, the review alone and direct, with the grounds in the route block; a judgment of direct leaves the person's look as a step on the work item's line, by the owner's rule of 2026-11-29 (#55); the person's choice in the form still holds over a judgment, and the delegated merge reads the person's choice alone (#372); cases hold each judged route. The three grounds are who decides that the work is done, what a wrong result costs, and how large and how well specified the work is. The owner's words "이 프로젝트 뿐만아니라 이데몬이 다른사람에게 돌았을때도 판단이 필요하다는거야" stand in the body. |
| `gh issue view 1688 --repo MichaelYcJo/AgenticSeal --json title,body,comments` (executed) | The plugin's twin, with no comment. Its *Done when* is the plugin's routing text, "routed direct or with the person's look in the middle, and not through review rounds". It is another repository's work, and this work builds none of it. |
| `gh issue view 51 --json body`, *Re-triaged on 2026-11-28* (executed) | "No path the orchestrator chooses may skip an invariant … A route that leaves IADD, such as review without an inspector or no IADD work item, is the person's own choice (#372) and never the orchestrator's." #453 is the owner's later decision on the same point, a day after, and holds over it: the orchestrator may now choose the review alone and direct. What still holds of the re-triage is the invariants themselves, which the next row keeps. |
| `skills/core/SKILL.md` *Judgment is not licence to skip a party*, the invariants table (read) | "No pull request without a cleared inspection" is held by the check at a ready pull request. A judged route with no inspection keeps it: Owlery opens a pull request only at a cleared head (`docs/iadd.md` *What holds for every workflow* 7, read), and a pull request a person opens from such a branch fails the check (`pr-check/README.md`, read: `Not cleared: the work item's route takes no inspection`). So the judgment adds no path past an invariant; it adds routes that end at the branch. |
| `routing.md` of this work item (read) | `Planning` `framer`, `Implementation` `crafter`, the review chain, a pull request into `release/v0.3.0`, `Automation` `yes`. The owner's decision of 2026-11-29 that the daemon judges this for every repository it runs is relayed by the spawn (the orchestrator's finding) and stands in the issue's body (executed, row above). |
| `docs/product.md` *What we promise*, its first paragraph (read) | "A person may also give a small change to one agent directly, knowing that it is not IADD work, and its pull request shows that no work item was declared (#372)." A judged direct is not that route: the person left the route to the orchestrator, and the records stand. `## Rule changes` adds the sentence that says so. |
| `docs/iadd.md` *A work item's route*, the table and the paragraph on a route left to the orchestrator (read) | The direct route is "one agent in the person's pane, with no directory under `agentory/threads/`", chosen by "the person alone". The review alone is `Review` `through the review chain` with `Inspection` `none` and ends at the step `reviewed`. "A judgment of the inspection alone made before the build is made again on the built diff." `## Rule changes` rewrites the paragraph and the column *Who may choose it* of both rows. |
| `docs/iadd.md` *What holds for every workflow* 7 and *The record blocks* (read) | Owlery opens a pull request only at a cleared head. A field a script reads stands inside an `iadd` block. |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the table and the paragraph opening **Where the person leaves the route to the orchestrator** (read) | The cell "the whole Owl Chain or the inspection alone" and the sentences "It names the whole Owl Chain or the inspection alone and never a route outside IADD." and "Its answer rewrites the `Review` row". `## Rule changes` changes each, in both editions. |
| `apps/desktop/src/daemon/chain.ts#routeJudgmentOf`, `#OrchestratorRoute`, `#routePrompt`, `#routeJudgedSays`, `#judgedRoutingText`, `#ROUTES`, `#stepOwed` (read) | The answer's reader refuses every value but `whole` and `inspection` with "the orchestrator chooses the whole Owl Chain or the inspection alone, and the answer named …". `judgedRoutingText` takes `ROUTES[route].review`. `stepOwed` owes `route` again where a judgment with `read: nothing built` stands under `Review` `straight to the PR` and the branch holds a build: it reads the `Review` row alone, so every judged route with no review round is judged again on the built diff with no change of the order. The spawn names `ROUTE_JUDGED`: `git grep -n 'ROUTE_JUDGED'` exits 1 at `e6c922e8` (executed). The units of the route's blocks are `record-blocks.ts#ROUTE_BLOCK`, the routing's, and `#ROUTE_ANSWER_BLOCK`, the answer's (read). |
| `apps/desktop/src/daemon/decision-record.ts#withRouteJudgment`, `#routeRows`, `#nextId` (read) | The writer rewrites `Review` to the route given and writes `Inspection` `the inspector` whatever was judged. `routeRows` reads `Review` and `Inspection` apart, so `straight to the PR` with `none` reads as a declaration. A new block of `decisions.md` takes its id from `nextId`. |
| `pr-check/lib/routing.py#parse`, lines 238 to 279 (read) | Each row is read alone against its own answers, and no pair of answers is refused, so a routing that answers `Review` `straight to the PR` and `Inspection` `none` parses as a declaration. Read and not probed: the code holds no branch that joins the two rows. |
| `apps/desktop/src/daemon/daemon.ts#runChain`, `#runRoute`, `#judgeRoute`, the creation's call at line 1227 (read) | After a judgment the chain goes on to the step the judged rows owe where the branch holds a build, and rests with `routeJudgedSays` where it holds none. Under `straight to the PR` with `none` the next step is `reviewed` at round 0, which rests with `reviewedSays(0)`: "The work item's route takes no review round and no inspection, so the chain ends here." So the order runs a judged direct with no step of its own. |
| `apps/desktop/src/daemon/chain.ts#mergeOwed` and `daemon.ts#mergeRead` (read) | The merge is owed only where the stored answer of the person names the merge (`item.route?.destination === "merge"`) and an inspection is cleared at the head. Neither reads the route block, so a judgment cannot grant a merge, and a judged route with no inspection is never merged. |
| `apps/desktop/src/daemon/stage-records.ts#recordRouteJudgment` and `#routeStage` (read) | One module writes the judgment for the daemon's chain and the pane's chain command, refuses where the head's records owe no `route` step, and refuses where the worktree's `routing.md` differs from the head's. `routeStage` builds the prompt from the place, the standing and the base. |
| `apps/desktop/src/daemon/inspection-state.ts#routeAt` (read) | The window's route is read from the rows: `straight to the PR` gives `inspection` whatever `Inspection` says, `none` gives `review`, else `whole`. A judged direct would read as the inspection alone in the window. *Scope* item 7 changes the mapping. |
| `apps/desktop/src/renderer/view.ts#ROUTE_PLACES`, `#approvalPlaces`, `#approvalRoute`, `#routeFact`, `#REVIEWED_LINE`, `#decisionMark`, `#ROUTE_OPTIONS` (read) | The direct route draws no approval line and names no route on it; a judged route's fact reads "<label>, judged by the orchestrator on <day>: <grounds>", with `ROUTE_OPTIONS`'s label, which for `direct` is "Direct, no records"; a line under a route with no inspection whose step is `reviewed` says "Reviewed: the route takes no inspection". The hint of `left` says "the whole chain or the inspection only". |
| `apps/desktop/role-bundle/agents/orchestrator.md` *Rules*, **The three forms of an answer** and **The route is judged by what the review rounds would catch against what they cost** (read) | The rule names no repository's own document, but its last sentences say "Name `whole` or `inspection` and nothing else: the review alone and the direct route are the person's choice, never yours". *Scope* item 9 rewrites the rule on the issue's three grounds. |
| `apps/desktop/role-bundle/skills/inspection/SKILL.md` *The loop*, rows `route` and `reviewed` (read) | The pane's session hands the route to the orchestrator's subagent, and at `reviewed` opens no pull request unless the person asks. The row `reviewed` says "Round `round` left nothing open", which reads wrong at round 0. |
| #55's `frame/design.md` *Scope* items 10 and 11, *Data & interfaces*, `## Rule changes` (read at `529ead61`) | The owner's rule of 2026-11-29: an action that leaves the machine is prepared and left as a step for the person while the work goes on. The step's form: a block of `decisions.md` opened by `step: <id>`, holding `does:`, `how:`, `grounds:`, at most one `by:` and `state:` (`left` or `taken`); `WorkItem.steps`, `LeftStep`, the message `markStepTaken` answered `done`; the line's mark "1 step for you" before the decided count; the view's section "Steps for you", each step with "Mark taken", written as the person's word (`Daemon#personWrote`, which stands at `e6c922e8`, `daemon.ts:3498`, read). #55 is framed and not built, and its build waits for #52, #53 and #54. |
| `docs/testing.md` *The layers* and *The runs of a work item* (read), and the first line of each test file this work changes (executed: `head -1`) | `chain.test.ts`, `chain-judgments.test.ts`, `chain-pull-request.test.ts`, `daemon-work-items.test.ts`, `daemon-inbox.test.ts` and `daemon-word.test.ts` are `pty`; `chain-command.test.ts`, `pane-chain.test.ts`, `decision-record.test.ts`, `record-blocks.test.ts` and `inspection-state.test.ts` are `process`; `view.test.ts` is `logic`; `role-bundle.test.ts`, `screenshots.test.ts` and `decisions-and-questions.test.ts` are `app`. |
| `docs/design.md` principle 8, *Components and their states* rows "The approval line" and "The route of a work item's view", and *A pull request that changes the window carries its screenshots* (read) | A changed row is written in both editions in the pull request that draws it, with its screenshots. |
| `CLAUDE.md` *Framing and research* (read) | This frame holds *What the daemon could do beyond the issue*, and the flow below was thought through against the tools a developer uses every day. |
| `agentory/follow-up.md` (executed: `ls agentory`) | It does not stand. |
| The search of phase 4, below (executed) | At `e6c922e8` it prints 33 lines: 15 in code and cases, which *Removes* names, 6 in `docs/`, which `## Rule changes` changes for the settle, and 12 in other work items' records. Against `frame/keep-4.txt` it exits 1 and prints the 15 lines opening with `<`. |

The search of phase 4, run from the repository's top:

```
git grep --no-color --no-line-number -P "whole Owl Chain or the inspection alone|whole chain or the inspection only|never the orchestrator's choice|the person's choice, never yours|Name \`whole\` or \`inspection\`|Owl Chain 전체나 검수만|Owl Chain 전체와 검수만|orchestrator가 고르는 경로가 아닙니다|IADD 밖의 경로는 고르지 않습니다" -- . ':!agentory/threads/1795946049-the-orchestrator-judges-every-route'
```

### The flow, against the tools of every day

A developer picks an issue "the landing page's hero reads flat; rewrite its two lines" in the "New work item" form, chooses "Leave it to the orchestrator" and "Open the pull request", and goes back to their editor. A colleague given the same issue would not ask for a code review of two lines of copy: they would write it, open the page in a browser, and ask the person who owns the page to look. Owlery's orchestrator makes the same call and writes it down: done is the person's eye, a wrong line is redone in a minute, and nothing another program reads changes, so the route is direct. Once the lines are built, the judgment is made again on the diff, and the work item's line in the inbox says "1 step for you". The view lists the step: look at the work, with how to look, "Open `site/index.html` in a browser and read the hero". The developer looks, changes a word in their pane, looks again, and presses "Mark taken". No review round, broad gate or inspection ran. Where the developer then wants it merged into a branch the inspection guards, they change the route to the inspection alone, and the gate and one inspection run with no round. A change to the API under the same page goes the other way: done is a test, a wrong result breaks a caller, and the route is the whole Owl Chain.

## Scope

### In

1. **The orchestrator names one of four routes.** `chain.ts#OrchestratorRoute.route` takes `whole`, `inspection`, `review` and `direct`, and the answer's block (`record-blocks.ts#ROUTE_ANSWER_BLOCK`) takes at most one `look:` line. `chain.ts#routeJudgmentOf` refuses, with the sentences of *Data & interfaces* *The words*: any other route; a `direct` with no `look:` line; a `look:` line under any other route. Its other refusals stay as they are.
2. **Each judged route writes its two rows.** `chain.ts#JUDGED_ROWS` gives each judged route its `Review` and `Inspection` answers: `whole` and `inspection` from `ROUTES`, `review` from `ROUTES.review` (`through the review chain`, `none`), and `direct` as `straight to the PR` with `none`. `decision-record.ts#withRouteJudgment` takes both rows in place of `review` and writes both; `chain.ts#judgedRoutingText` reads `JUDGED_ROWS`. No other row of the routing changes: `Destination`, `Merge`, `Planning`, `Implementation`, `Automation` and `Branch` stay as the person's answer or the hand-over wrote them. The route block's form does not change.
3. **A judgment that skips the review rounds is made again on the built diff, direct among them.** `stepOwed`'s condition is kept as it stands: it reads `Review` `straight to the PR`, which both the inspection alone and direct write. Its docstring, and `ROUTE_OWED_SAYS`'s, name both routes. A judgment of `whole` or `review` made with nothing built is not made again: both keep the review rounds, which read the built diff.
4. **The prompt names the four routes and the person's destination.** `chain.ts#routePrompt` takes the routing's `destination` and `merge`, and its sentence on the choice names each route with what runs, as *Data & interfaces* *The words* gives it, and says that a route with no inspection ends at the branch whatever the destination, since Owlery opens a pull request only at a cleared head and merges only an inspected one. The answer's form in the prompt shows `look:` under `direct`. `stage-records.ts#routeStage` gives it the two rows from `routeRows`.
5. **A judgment of direct on a built branch leaves the person's look as a step.** Where `recordRouteJudgment` records `direct` and the order's `built` is true, it writes into `decisions.md`, in the same commit as `routing.md`, one `step:` block (`decision-record.ts#withStep`) whose `does:`, `how:`, `grounds:` and `by:` are `chain.ts#lookStep`'s (*Data & interfaces*), `state: left`. A judgment of direct with nothing built writes no step, since nothing stands to look at and the judgment is made again once the branch holds a build. `recordRouteJudgment` also refuses where the worktree's `decisions.md` differs from the head's, as it refuses for `routing.md`, so a person's uncommitted answer is never written over. The commit's subject stays `chore: record the orchestrator's judgment of the work item's route`.
6. **The step block, its reader and the person's mark, in #55's form.** `record-blocks.ts#STEP_BLOCK` reads `step: <id>`, `does:`, `how:`, `grounds:`, at most one `by:`, and `state:` `left` or `taken`; the block's id is taken from the record's one sequence of ids (`nextId`). `DecisionRecord` gains `steps`; `decision-record.ts#withStepTaken(text, id)` rewrites `state: left` to `state: taken`, and throws where no such step stands or it is taken already. `shared/protocol.ts` gains `LeftStep` and `WorkItem.steps`, and the window's message `markStepTaken`, which the daemon answers `done` after it commits the change as the person's word (`Daemon#personWrote`), or refuses with the sentences of *The words*. This is the part of #55's *Scope* item 11 that a step needs; the `leaves:` block of a stage's answer, the ruling `step`, *Read before merging* and the merge's hold stay #55's.
7. **The window reads the judged route from the rows.** `inspection-state.ts#routeAt` gives `direct` for `straight to the PR` with `none`, `inspection` for `straight to the PR` with `the inspector`, `review` for `through the review chain` with `none`, and `whole` otherwise. `view.ts#ROUTE_PLACES` gains `direct` with the crafter's place, and `approvalPlaces` and `approvalRoute` draw the line for the direct route where `route.left` holds a judgment, and draw none for the direct route the person chose. `routeFact` and `approvalRoute` name a judged route by `JUDGED_LABEL` of *The words*. A line whose head is `reviewed` under a judged direct says `DIRECT_LINE` in place of `REVIEWED_LINE`.
8. **The window shows the step.** `view.ts#decisionMark` puts the count of steps `left` first, "1 step for you", "2 steps for you", before the decided count. A view lists the steps under "Steps for you", after the approval line and before *Decided without asking*: each step's `does:`, then its `how:` and its `grounds:`, and "Mark taken" for a step `left`, which sends `markStepTaken`; a step `taken` reads "Taken" in place of the control. The form's hint for "Leave it to the orchestrator" names the four routes (*The words*). `docs/design.md` and `docs/design.ko.md` *Components and their states* change the rows "The approval line", "The route of a work item's view", "The route of the "New work item" form" and the decision mark's words in "A line of the inbox", and gain the row "The steps of a work item's view"; the paragraph after the table that says the direct route draws no approval line names the direct route the person chose. *A pull request that changes the window carries its screenshots* names a view with a step left, and the screenshot run's scene holds a work item judged direct with its step.
9. **The orchestrator's definition judges on the issue's three grounds, for any repository.** `apps/desktop/role-bundle/agents/orchestrator.md`: the rule **The route is judged by what the review rounds would catch against what they cost** becomes **The route is judged by who decides that the work is done, what a wrong result costs, and how large and how well specified the work is**, with the content of *Data & interfaces* *The rule the orchestrator judges the route by*; *The three forms of an answer* shows `route: direct` with `look:`; the description and *Job* name the four routes. `skills/inspection/SKILL.md` *The loop*: the row `route` says that for `direct` on a built branch the command also writes the step for the person's look; the row `reviewed` says, at round 0, that the route takes no review round, and, where the routing reads the judged direct, that the session tells the person the step left for their look, which the work item's view lists.
10. **Cases hold each judged route**, as *User scenarios & acceptance* lists, each shown red as contract rule 15 asks, and the fake adapter answers each of the four routes in the end-to-end cases.

### Out, and why

- **The direct route the person chooses.** It stays #372's, one agent in the person's pane with no records, and the creation still refuses it with an issue picked (`daemon.ts:1191`). A judged direct keeps the records the judgment and its grounds stand in, so it is no records-free route (`frame/plan.md` *Alternatives considered* row 2).
- **The `Planning` and `Implementation` rows.** A judged route says which stages of review run, and the framer and the crafter of a hand-over are #52's, #54's and #55's rows. A judged direct under `Planning` `framer` still frames the work (`frame/plan.md` *Alternatives considered* row 6).
- **The `Destination` and `Merge` rows, and the merge.** They stay the person's answer (#372), and `mergeOwed` reads the stored answer and a cleared inspection, as it does today.
- **#55's `leaves:` block, the ruling `step`, *Read before merging* and the merge's hold on a step.** #55 adds them to the step form this work builds.
- **The route dialog (#393).** The person who wants the inspection after their look changes the route as #372 states the person stepping in, by an edit of `routing.md`, and from #393's merge in the view.
- **AgenticSeal#1688.** The plugin's routing text is that repository's work.
- **The form's default route.** "Whole Owl Chain" stays chosen when the form opens; whether "Leave it to the orchestrator" opens chosen is a product choice no document makes (*What the daemon could do beyond the issue* item 2).

### Kept lines

Phase 4's search keeps two kinds. `frame/keep-4.txt` holds the lines.

| Kind | Where | Why it stays |
|---|---|---|
| Another work item's records | #372's `agentory/threads/1795908406-the-window-offers-a-route-for-each-work-item/frame/design.md`; #51's `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/` in `frame/design.md`, `frame/keep-4.txt`, `inspection.md`, `trail/phases/phase-1.md` and `trail/rounds/round-5.md` | Each states what its work item read, decided or found at a named frame, phase, round or inspection, a moment that stays true (contract rule 19). The settle after the release removes the directories. A frame of another work item merged before this work's build that quotes one of the patterns is of this kind, and the builder adds its lines. |
| A policy sentence the settle rewrites | `docs/iadd.md` and `docs/iadd.ko.md` *A work item's route*, the paragraph on a route left to the orchestrator; `docs/architecture.md` and `docs/architecture.ko.md` *Code runs the order, the orchestrator judges*, the table's row and the paragraph on a route left to the orchestrator | `## Rule changes` states each change, and the settle writes it into the policy root after the release. |

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| 1. The answer names one of four routes | Given an answer `route: review` or `route: inspection` with `grounds:`, `routeJudgmentOf` gives it with `look` null. Given `route: direct` with `grounds:` and `look:`, it gives the look. Given `route: direct` with no `look:`, `route: whole` with a `look:`, `route: none`, `route: Whole`, `route: left to the orchestrator`, no block or two blocks, it refuses with its sentence. | `apps/desktop/test/chain.test.ts`, calls; the cases that pin "the orchestrator chooses the whole Owl Chain or the inspection alone" rewritten |
| 2. Each judgment writes its rows | Given an unjudged routing with `Destination` `open the pull request` and `Merge` `Owlery`, when `judgedRoutingText` writes each of the four, then `Review` and `Inspection` read the rows of `JUDGED_ROWS`, the block holds the four lines, and every other line is the same, `Destination` and `Merge` among them. Given each result, `routeRows` reads the rows written, and the group that runs `routing.py` over the same texts reads each as a declaration with the rows written. | `apps/desktop/test/chain.test.ts`; `apps/desktop/test/decision-record.test.ts`, calls and its `routing.py` group |
| 3. The order follows each judged route | Given a judged `direct` with `read: nothing built` and a branch that holds a build, `stepOwed` owes `route`; with `read: <commit>`, it owes `reviewed` at round 0. Given a judged `review` with `read: nothing built` and a build, it owes round 1, and after a round that leaves nothing open, `reviewed`. | `apps/desktop/test/chain.test.ts`, calls of `stepOwed` |
| 4. The prompt | Given a routing whose `Destination` reads `open the pull request` and `Merge` `Owlery`, `routePrompt` names the four routes with what each runs, the destination and the delegated merge, and the sentence that a route with no inspection ends at the branch; its answer form shows `look:` under `direct`. | `apps/desktop/test/chain.test.ts`, calls; the case that pins the prompt rewritten |
| 5. A judgment of direct leaves the look as a step | Given a built branch whose route is left, when the fake adapter answers `route: direct` with a `look:` line, then the head's `routing.md` reads `straight to the PR` and `none`, its `decisions.md` holds one `step:` block `left` with `lookStep`'s lines, both in one commit, no round, gate or inspection runs, and the chain rests with `reviewedSays(0)`. Given the same answer with nothing built, no step is written, the chain rests with `routeJudgedSays("direct", false)`, and once a build is committed the next start judges again. Given a worktree whose `decisions.md` differs from the head's, nothing is written and the stage fails with the refusal. | `apps/desktop/test/chain-judgments.test.ts`, end to end on the fake adapter; `apps/desktop/test/decision-record.test.ts` for `withStep` |
| 6. Each judged route runs end to end | Given a built branch whose route is left, when the fake adapter answers `route: whole`, round 1 follows; `route: inspection`, the gate follows and no round; `route: review`, round 1 follows, and the chain rests at `reviewed` with no gate. | `apps/desktop/test/chain-judgments.test.ts`, one case each |
| 7. The person's choice holds over a judgment, and the merge stays the person's | Given a routing the person chose, with no route block, `stepOwed` owes no `route` for any route. Given a judged `direct` or `review` whose routing reads `Merge` `Owlery` and whose stored answer chose the merge, `mergeOwed` holds the merge with "No inspection is cleared at the pull request's head, so Owlery does not merge it." | `apps/desktop/test/chain.test.ts`, calls; `apps/desktop/test/chain-pull-request.test.ts`, one case |
| 8. The step and the person's mark | Given a record with a step `left`, `readDecisionRecord` gives it among `steps`; `withStepTaken` writes `taken`, and throws for an unknown id and for a step taken already; `STEP_BLOCK` refuses another state, a key twice and a missing `does:`. Given the daemon and a work item whose record holds a step `left`, `markStepTaken` commits `state: taken` as the person's word and answers `done`, and refuses an unknown id with its sentence. | `apps/desktop/test/record-blocks.test.ts`, `apps/desktop/test/decision-record.test.ts`, calls; `apps/desktop/test/daemon-word.test.ts` for the message |
| 9. A pane's command | Given a built worktree whose routing holds an unjudged block, `route <file>` with an answer of `direct` commits the judged routing and the step, and `owed` then prints `reviewed` at round 0. With an answer of `review` it commits the rows, and `owed` prints round 1. | `apps/desktop/test/chain-command.test.ts` |
| 10. The window | Given a work item whose rows read the judged direct with its block, `routeAt` gives `direct` with `left`; the approval line holds the crafter's place and its head names `JUDGED_LABEL.direct`; the fact "Route" reads `JUDGED_LABEL.direct`, the day and the grounds; the line's second row at `reviewed` reads `DIRECT_LINE`; the decision mark reads "1 step for you" first; the view lists the step under "Steps for you" with "Mark taken". Given the direct route the person chose, no approval line is drawn. Given a judged `review`, the fact reads "Review only, judged by the orchestrator on …". The form's hint for `left` names the four routes. | `apps/desktop/test/view.test.ts`; `apps/desktop/test/inspection-state.test.ts` for `routeAt`; `apps/desktop/test/daemon-inbox.test.ts` for `WorkItem.steps` |
| 11. The built app | When the view's "Mark taken" is pressed on a work item with a step left, the step reads "Taken" once the daemon's answer arrives. When `pnpm run screenshots` runs, the shot of the view shows a judged direct with its step. | `apps/desktop/test/decisions-and-questions.test.ts`, one case; `apps/desktop/test/screenshots.test.ts` |
| 12. The bundle's text | Given the role bundle, `orchestrator.md` holds the rule on the three grounds and the `direct` answer with `look:`, and no sentence that the review alone and the direct route are the person's alone; `skills/inspection/SKILL.md`'s rows `route` and `reviewed` say what *Scope* item 9 gives. | `apps/desktop/test/role-bundle.test.ts` |
| 13. The documents hold | Given the changed documents, every twin holds as many `#` and `|` lines, and phase 4's search prints nothing against its keep file. | `node scripts/documents-check.mjs` from the repository's top; phase 4's search |
| 14. A taste issue and a contract issue on a real login | Given an issue whose done is a page's copy and an issue that changes a protocol, each a work item of a scratch repository whose route is left, when the orchestrator agent judges each on a real login, then the first names `direct` with a `look:` line and the second `whole`, each with grounds that name the ground that decided it. | `frame/questions.md` Q1, a measurement after the last phase |

## Data & interfaces

### Types

```ts
// chain.ts
interface OrchestratorRoute { route: "whole" | "inspection" | "review" | "direct"; grounds: string; look: string | null }
const JUDGED_ROWS: Record<OrchestratorRoute["route"], { review: RouteRows["review"]; inspection: RouteRows["inspection"] }>;
function routeJudgmentOf(answer: string): OrchestratorRoute;                     // throws ChainStop with the sentences below
function judgedRoutingText(text: string, judged: OrchestratorRoute, read: string | null, day: string): string;
function routePrompt(given: { /* #51's fields */ destination: RouteRows["destination"]; merge: RouteRows["merge"] }): StagePrompt;
function routeJudgedSays(route: OrchestratorRoute["route"], built: boolean): string;
function lookStep(judged: OrchestratorRoute & { route: "direct" }): Omit<LeftStep, "id" | "state">;

// decision-record.ts
function withRouteJudgment(text: string, rows: { review: RouteRows["review"]; inspection: RouteRows["inspection"] }, judgment: RouteJudgment): string;
function withStep(text: string, step: Omit<LeftStep, "id" | "state">): string;   // a new block, `state: left`, with the record's next id
function withStepTaken(text: string, id: number): string;                         // throws where no step `id` stands, or it is taken
// DecisionRecord gains: steps: LeftStep[]

// record-blocks.ts
// ROUTE_ANSWER_BLOCK gains ["look:", spec(TEXT, "at most one", TEXT_SAYS)]
// STEP_BLOCK: step: <id>, does:, how:, grounds:, by: (at most one), state: left | taken

// shared/protocol.ts
interface LeftStep { id: number; does: string; how: string; grounds: string; by: string | null; state: "left" | "taken" }
// WorkItem gains:   steps?: LeftStep[]                 // a daemon of an earlier build sends none, read as none
// From the window:  { type: "markStepTaken"; requestId: number; workItemId: number; stepId: number }, answered by `done`

// inspection-state.ts#routeAt: straight to the PR + none → "direct"; straight + the inspector → "inspection"; through + none → "review"; else "whole"
// view.ts: ROUTE_PLACES: Record<RouteName, readonly Role[]>, direct: ["crafter"]; JUDGED_LABEL; DIRECT_LINE
```

The step's block, shown indented so that no line of this design reads as a block:

    step: 4
    does: Look at the work: the orchestrator judged that your eye decides it is done, so no review round, broad gate or inspection runs.
    how: Open `site/index.html` in a browser and read the hero's heading and its two lines.
    grounds: <the judgment's grounds>
    by: orchestrator
    state: left

### The words

| Where | Words |
|---|---|
| `routeJudgmentOf`, another route | "the orchestrator chooses the whole Owl Chain, the inspection alone, the review alone or direct, and the answer named `<value>`" |
| `routeJudgmentOf`, `direct` with no look | "a judgment of direct names what the person looks at on a `look:` line, and the answer holds none" |
| `routeJudgmentOf`, a look under another route | "a `look:` line stands under a judgment of direct alone, and the answer named `<route>`" |
| `routePrompt`, the choice | "The person left the route to you. Choose one, by the rule of your definition: `whole`, review rounds with their fix passes, the broad gate and the inspection; `inspection`, the broad gate and the inspection, with no review round; `review`, review rounds with their fix passes, with no broad gate and no inspection; `direct`, no review round, broad gate or inspection, with the person's look left as their step." |
| `routePrompt`, the destination | "The person chose \"<the destination's words>\"<, and delegated the merge to Owlery>. A route with no inspection ends at the branch whatever the destination: Owlery opens a pull request only at a cleared head, and merges only an inspected one." |
| `routeJudgedSays` | "The orchestrator judged the route: the whole Owl Chain." / "…: the inspection alone." / "…: the review alone, which ends at the branch." / "…: direct, and your look decides that the work is done.", each followed by " The chain goes on once the work is built." where the branch holds no build |
| `lookStep`'s `does:` | "Look at the work: the orchestrator judged that your eye decides it is done, so no review round, broad gate or inspection runs." |
| `lookStep`'s `how:` and `grounds:` | the answer's `look:` line, and its `grounds:` line |
| `JUDGED_LABEL` | `whole` "Whole Owl Chain", `inspection` "Inspection only", `review` "Review only", `direct` "Direct, left to your look" |
| `DIRECT_LINE` | "Direct: your look decides it is done" |
| The decision mark | "1 step for you", "2 steps for you", before the decided count |
| The view | the section "Steps for you"; "Mark taken"; "Taken" |
| `markStepTaken`, refused | "No step <id> stands in the work item's record." / "Step <id> is taken already." |
| The form's hint for "Leave it to the orchestrator" | "The orchestrator chooses the whole chain, the inspection only, the review only or direct from the issue, the change and this repository's earlier work, and writes why. Direct leaves your look as a step." |

### The rule the orchestrator judges the route by

`orchestrator.md` holds the rule, and no other text restates it. Its content:

- The person left four routes to the agent, each with what runs, as the prompt gives them: `whole`, `inspection`, `review` and `direct`. A route with no inspection, `review` or `direct`, ends at the branch: Owlery opens a pull request only at a cleared head and merges only an inspected one, and a pull request a person opens from it fails the inspection's check.
- Read what the prompt names: the issue's record, what the branch changed or that nothing is built, the repository's policy documents the change touches, the records of earlier work items under the records root, the costs the prompt lists, and the routing's destination. The rule names no repository's own documents: it holds for every repository Owlery runs.
- Weigh three grounds, in this order:
  - **Who decides that the work is done.** A test, a check or a reviewer's reading of facts: a route with review rounds or the inspection. The person's eye, such as how a page looks, how a text a person reads lands, its tone, a picture or a colour: `direct`, since review rounds converge on facts a reviewer can check and do not converge on taste.
  - **What a wrong result costs.** A behaviour, data, or a contract another part or another program reads, such as a protocol, a record form, a check, a hook, a permission, a role's grant, a migration or a rule of the policy documents: the whole Owl Chain. A result the person who looks redoes in a minute: `direct`.
  - **How large and how well specified the work is.** Small, specified by the issue and held by the repository's tests: the inspection alone, under #51's conditions as they stand (read whole in one pass, no contract, no earlier work item of the same kind with a `must` finding, and, where nothing is built, the issue names that change and no more).
- Choose `direct` only where the first two grounds both point to it. Where done is the person's eye and the change also touches a contract, choose the whole Owl Chain: the look follows the pull request anyway.
- Choose `review` where a reviewer's reading decides done and no broad gate or inspection reads anything the rounds do not, and the person's destination stops at the branch; under a destination that opens a pull request, prefer a route with the inspection.
- Where the person delegated the merge, they said they will not look before it lands: a route with no inspection holds the merge for their look, so choose one only where done is the person's eye.
- Where the agent cannot tell, it chooses the whole Owl Chain.
- `grounds:` names which ground decided it, with the paths or the contracts, the earlier work items by directory, and the costs. Under `direct`, `look:` names what the person looks at and how, on one line.
- A judgment of the inspection alone or of `direct` made before the build is made again on the built diff.

## Rule changes

- change
  file: docs/iadd.md
  section: A work item's route
  from: | The review alone | Review only | review rounds with their fix passes, and no broad gate and no inspection. The chain ends at the step `reviewed`, and a pull request of the branch fails the check, titled `Not cleared: the work item's route takes no inspection` | `Review` `through the review chain`, `Inspection` `none`, `Destination` `stop before the pull request` | the person alone |
  to: | The review alone | Review only | review rounds with their fix passes, and no broad gate and no inspection. The chain ends at the step `reviewed`, and a pull request of the branch fails the check, titled `Not cleared: the work item's route takes no inspection` | `Review` `through the review chain`, `Inspection` `none`, `Destination` `stop before the pull request` | the person, or the orchestrator, which keeps the person's destination |
- change
  file: docs/iadd.md
  section: A work item's route
  from: | The direct route | Direct, no records | one agent in the person's pane, with no directory under `agentory/threads/`. Each commit ends with `IADD-Routing: no work item`, and the check passes the pull request as `Not judged: no work item is declared` | no `routing.md` | the person alone |
  to: | The direct route | Direct, no records | one agent in the person's pane, with no directory under `agentory/threads/`. Each commit ends with `IADD-Routing: no work item`, and the check passes the pull request as `Not judged: no work item is declared` | no `routing.md` | the person alone. The orchestrator judges a route left to it direct with the records kept, as the paragraph below states |
- change
  file: docs/iadd.md
  section: A work item's route
  from: A route **left to the orchestrator** ("Leave it to the orchestrator") is no route of its own: the orchestrator chooses the whole Owl Chain or the inspection alone and writes its grounds. Until it judges, the routing holds the whole Owl Chain's rows and a `route` block with no judgment. The judgment rewrites `Review` to the route chosen and fills the block with its day, the commit it read or `nothing built`, and its grounds. A judgment of the inspection alone made before the build is made again on the built diff. The person steps in by an edit of the rows that removes the block, and a routing with no block owes no judgment. A route outside IADD, the review alone or the direct route, is never the orchestrator's choice.
  to: A route **left to the orchestrator** ("Leave it to the orchestrator") is no route of its own: the orchestrator chooses the whole Owl Chain, the inspection alone, the review alone or direct, by who decides that the work is done, what a wrong result costs, and how large and how well specified the work is, and writes its grounds. Until it judges, the routing holds the whole Owl Chain's rows and a `route` block with no judgment. The judgment rewrites `Review` and `Inspection` to the route chosen, direct as `Review` `straight to the PR` with `Inspection` `none`, and fills the block with its day, the commit it read or `nothing built`, and its grounds. Every other row stays as it stood, the destination and the merge the person chose among them. A judged direct keeps the work item's directory and runs no review round, broad gate or inspection, and its judgment on a built branch leaves the person's look as a step in `decisions.md`. A route with no inspection ends at the branch whatever the destination, since Owlery opens a pull request only at a cleared head and merges only an inspected one. A judgment of the inspection alone or of direct made before the build is made again on the built diff. The person steps in by an edit of the rows that removes the block, and a routing with no block owes no judgment.
    check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/decision-record.test.ts apps/desktop/test/chain-command.test.ts
- change
  file: docs/iadd.ko.md
  section: 작업의 경로
  from: | 리뷰만 | Review only | 지적 수정을 곁들인 리뷰 회차만 돌고, 전체 검사와 검수는 없습니다. 체인은 `reviewed` 단계에서 끝나고, 그 브랜치의 PR은 `Not cleared: the work item's route takes no inspection`이라는 제목으로 검사에서 실패합니다 | `Review` `through the review chain`, `Inspection` `none`, `Destination` `stop before the pull request` | 사람만 |
  to: | 리뷰만 | Review only | 지적 수정을 곁들인 리뷰 회차만 돌고, 전체 검사와 검수는 없습니다. 체인은 `reviewed` 단계에서 끝나고, 그 브랜치의 PR은 `Not cleared: the work item's route takes no inspection`이라는 제목으로 검사에서 실패합니다 | `Review` `through the review chain`, `Inspection` `none`, `Destination` `stop before the pull request` | 사람, 또는 사람이 고른 목적지를 그대로 두는 orchestrator |
- change
  file: docs/iadd.ko.md
  section: 작업의 경로
  from: | 직접 경로 | Direct, no records | 사람의 칸에서 에이전트 하나가 하고, `agentory/threads/` 아래에 디렉터리를 두지 않습니다. 커밋마다 `IADD-Routing: no work item`으로 끝나고, 검사는 그 PR을 `Not judged: no work item is declared`로 통과시킵니다 | `routing.md` 없음 | 사람만 |
  to: | 직접 경로 | Direct, no records | 사람의 칸에서 에이전트 하나가 하고, `agentory/threads/` 아래에 디렉터리를 두지 않습니다. 커밋마다 `IADD-Routing: no work item`으로 끝나고, 검사는 그 PR을 `Not judged: no work item is declared`로 통과시킵니다 | `routing.md` 없음 | 사람만. orchestrator는 맡은 경로를 기록을 둔 채 직접으로 판단하며, 그 방식은 아래 문단이 밝힙니다 |
- change
  file: docs/iadd.ko.md
  section: 작업의 경로
  from: **orchestrator에게 맡긴** 경로("Leave it to the orchestrator")는 따로 선 경로가 아닙니다. orchestrator가 Owl Chain 전체나 검수만을 고르고 그 근거를 적습니다. 판단하기 전까지 routing에는 Owl Chain 전체의 행과, 판단이 아직 없는 `route` 블록이 들어 있습니다. 판단은 `Review`를 고른 경로로 다시 쓰고, 블록에 그 날짜, 읽은 커밋 또는 `nothing built`, 근거를 채웁니다. 만들기 전에 내린 검수만 판단은, 만든 diff를 보고 다시 내립니다. 사람은 블록을 지우는 행 수정으로 끼어들고, 블록이 없는 routing에는 판단이 요구되지 않습니다. IADD 밖의 경로, 곧 리뷰만과 직접 경로는 orchestrator가 고르는 경로가 아닙니다.
  to: **orchestrator에게 맡긴** 경로("Leave it to the orchestrator")는 따로 선 경로가 아닙니다. orchestrator는 작업이 끝났는지를 누가 정하는지, 결과가 틀리면 무엇을 잃는지, 작업이 얼마나 크고 얼마나 분명히 적혀 있는지를 따져 Owl Chain 전체, 검수만, 리뷰만, 직접 가운데 하나를 고르고 그 근거를 적습니다. 판단하기 전까지 routing에는 Owl Chain 전체의 행과, 판단이 아직 없는 `route` 블록이 들어 있습니다. 판단은 `Review`와 `Inspection`을 고른 경로로 다시 쓰고(직접은 `Review` `straight to the PR`와 `Inspection` `none`), 블록에 그 날짜, 읽은 커밋 또는 `nothing built`, 근거를 채웁니다. 다른 행은 그대로 두며, 사람이 고른 목적지와 머지도 그렇습니다. 직접으로 판단한 작업은 작업 디렉터리를 그대로 두고 리뷰 회차도 전체 검사도 검수도 돌리지 않으며, 만든 브랜치에서 내린 그 판단은 사람이 볼 일을 `decisions.md`에 단계로 남깁니다. 검수가 없는 경로는 목적지가 무엇이든 브랜치에서 끝납니다. Owlery는 검수가 통과한 head에서만 PR을 열고, 검수한 것만 머지하기 때문입니다. 만들기 전에 내린 검수만 판단과 직접 판단은, 만든 diff를 보고 다시 내립니다. 사람은 블록을 지우는 행 수정으로 끼어들고, 블록이 없는 routing에는 판단이 요구되지 않습니다.
    check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/decision-record.test.ts apps/desktop/test/chain-command.test.ts
- change
  file: docs/iadd.md
  section: A work item's directory
  from: | `decisions.md` | each decision made without asking, each ruling, and each question that parks the work item, as blocks opened by `decision:` or `question:`, each with its `grounds:` and its state |
  to: | `decisions.md` | each decision made without asking, each ruling, each question that parks the work item, and each step left for the person, as blocks opened by `decision:`, `question:` or `step:`, each with its `grounds:` and its state |
- change
  file: docs/iadd.ko.md
  section: 작업의 디렉터리
  from: | `decisions.md` | 묻지 않고 내린 결정, 판단, 작업을 세워 두는 질문 하나하나. `decision:`이나 `question:`으로 여는 블록이고, 블록마다 `grounds:`와 상태가 있습니다 |
  to: | `decisions.md` | 묻지 않고 내린 결정, 판단, 작업을 세워 두는 질문, 사람의 몫으로 남긴 단계 하나하나. `decision:`, `question:`, `step:`으로 여는 블록이고, 블록마다 `grounds:`와 상태가 있습니다 |
- add
  file: docs/iadd.md
  section: The record blocks
  to: - **A step left for the person** is a block of `decisions.md` opened by `step: <id>`, holding `does:`, `how:`, `grounds:`, at most one `by:`, and `state:` (`left` or `taken`). The orchestrator's judgment of direct on a built branch writes one, whose `how:` says what the person looks at, and the person's "Mark taken" in the work item's view writes `taken`.
- add
  file: docs/iadd.ko.md
  section: 기록의 블록
  to: - **사람의 몫으로 남긴 단계**는 `decisions.md`에서 `step: <id>`로 여는 블록이고, `does:`, `how:`, `grounds:`, 많아야 하나인 `by:`, `state:`(`left`나 `taken`)가 있습니다. 만든 브랜치에서 orchestrator가 직접으로 판단하면 하나를 쓰고, 그 `how:`는 사람이 무엇을 볼지 말합니다. 작업 화면에서 사람이 "Mark taken"을 누르면 `taken`이 됩니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: | frame → craft → review rounds → broad gate (gate) → inspection → the pull request's body → PR → waiting on CI | Which path each work item takes (routing), where the person leaves it to the orchestrator: the whole Owl Chain or the inspection alone |
  to: | frame → craft → review rounds → broad gate (gate) → inspection → the pull request's body → PR → waiting on CI | Which path each work item takes (routing), where the person leaves it to the orchestrator: the whole Owl Chain, the inspection alone, the review alone or direct |
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: | frame → craft → 리뷰 회차 → 전체 검사(gate) → 검수 → PR 본문 → PR → CI 기다리기 | 작업마다 어느 경로로 갈지(routing). 사람이 orchestrator에게 맡긴 경우 Owl Chain 전체와 검수만 가운데 하나 |
  to: | frame → craft → 리뷰 회차 → 전체 검사(gate) → 검수 → PR 본문 → PR → CI 기다리기 | 작업마다 어느 경로로 갈지(routing). 사람이 orchestrator에게 맡긴 경우 Owl Chain 전체, 검수만, 리뷰만, 직접 가운데 하나 |
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: It names the whole Owl Chain or the inspection alone and never a route outside IADD. Its answer rewrites the `Review` row and fills the block with the day, the commit it read or `nothing built`, `orchestrator` and the grounds. A judgment of the inspection alone made with nothing built is made again once the branch holds a build, so a judgment that skips the review rounds stands on the built diff.
  to: It names the whole Owl Chain, the inspection alone, the review alone or direct, by one rule in every repository the daemon runs. Its answer rewrites the `Review` and `Inspection` rows and fills the block with the day, the commit it read or `nothing built`, `orchestrator` and the grounds, and a judgment of direct on a built branch also writes the person's look into `decisions.md` as a step, which the work item's line and view show until the person marks it taken. The destination and the merge stay the person's: a route with no inspection ends at the branch, and Owlery merges no head the inspection did not clear. A judgment of the inspection alone or of direct made with nothing built is made again once the branch holds a build, so a judgment that skips the review rounds stands on the built diff.
    check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/view.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 판단이 고르는 것은 Owl Chain 전체나 검수만이고, IADD 밖의 경로는 고르지 않습니다. 답은 `Review` 행을 다시 쓰고, 블록에 날짜, 읽은 커밋 또는 `nothing built`, `orchestrator`, 근거를 채웁니다. 아무것도 만들지 않았을 때 내린 검수만 판단은, 브랜치에 만든 것이 생기면 다시 내립니다.
  to: 판단이 고르는 것은 Owl Chain 전체, 검수만, 리뷰만, 직접 가운데 하나이고, 데몬이 돌리는 저장소마다 같은 규칙으로 고릅니다. 답은 `Review`와 `Inspection` 행을 다시 쓰고, 블록에 날짜, 읽은 커밋 또는 `nothing built`, `orchestrator`, 근거를 채웁니다. 만든 브랜치에서 내린 직접 판단은 사람이 볼 일도 `decisions.md`에 단계로 쓰고, 작업의 줄과 작업 화면은 사람이 그것을 했다고 표시할 때까지 그 단계를 보입니다. 목적지와 머지는 사람의 것으로 남습니다. 검수가 없는 경로는 브랜치에서 끝나고, Owlery는 검수가 통과하지 않은 head를 머지하지 않습니다. 아무것도 만들지 않았을 때 내린 검수만 판단과 직접 판단은, 브랜치에 만든 것이 생기면 다시 내립니다.
    check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/view.test.ts
- change
  file: docs/product.md
  section: What we promise
  from: A person may also give a small change to one agent directly, knowing that it is not IADD work, and its pull request shows that no work item was declared (#372).
  to: A person may also give a small change to one agent directly, knowing that it is not IADD work, and its pull request shows that no work item was declared (#372). A person who leaves the route to the orchestrator may get the same lightness from its judgment: where done is the person's eye and a wrong result is redone in a minute, the orchestrator judges the route direct, no review round, broad gate or inspection runs, the records stay, and the person's look is left as their step (#453).
- change
  file: docs/product.ko.md
  section: 무엇을 약속하는가
  from: 사람은 작은 변경을 IADD의 일이 아님을 알고서 에이전트 하나에게 직접 맡길 수도 있고, 그 PR은 작업 항목이 선언되지 않았다고 보입니다(#372).
  to: 사람은 작은 변경을 IADD의 일이 아님을 알고서 에이전트 하나에게 직접 맡길 수도 있고, 그 PR은 작업 항목이 선언되지 않았다고 보입니다(#372). 경로를 orchestrator에게 맡긴 사람도 그 판단으로 같은 가벼움을 얻을 수 있습니다. 작업이 끝났는지를 사람의 눈이 정하고 틀린 결과를 1분 안에 다시 할 수 있으면, orchestrator는 경로를 직접으로 판단하고, 리뷰 회차도 전체 검사도 검수도 돌지 않으며, 기록은 남고, 사람이 볼 일이 그 사람의 단계로 남습니다(#453).

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The refusal of every route but `whole` and `inspection`, and its sentence "the orchestrator chooses the whole Owl Chain or the inspection alone, and the answer named …" | `apps/desktop/src/daemon/chain.ts#routeJudgmentOf` | the refusals of *Scope* item 1 and *The words* |
| "The orchestrator's judgment of a route the person left to it: the whole Owl Chain or the inspection alone, and its grounds." | `apps/desktop/src/daemon/chain.ts#OrchestratorRoute`, its docstring | the docstring names the four routes and the look |
| "a route outside IADD, the review alone or the direct route, is never the orchestrator's choice." | `apps/desktop/src/daemon/chain.ts#routeJudgmentOf`, its docstring | the docstring states the refusals of *Scope* item 1 |
| "The person left the route to you: choose the whole Owl Chain or the inspection alone, by the rule of your definition." | `apps/desktop/src/daemon/chain.ts#routePrompt` | the two sentences of *The words* |
| The `Review` row alone as what a judgment writes, and the `Inspection` row written `the inspector` whatever was judged | `apps/desktop/src/daemon/decision-record.ts#withRouteJudgment`, and `chain.ts#judgedRoutingText`'s read of `ROUTES[route].review` | `JUDGED_ROWS` and the writer of both rows (*Scope* item 2) |
| `straight to the PR` read as the inspection alone whatever `Inspection` answers | `apps/desktop/src/daemon/inspection-state.ts#routeAt` | the mapping of *Scope* item 7 |
| "The direct route makes no records and draws no line.", and `ROUTE_PLACES` keyed with the direct route excluded | `apps/desktop/src/renderer/view.ts#ROUTE_PLACES`, its docstring and type | `direct: ["crafter"]`, drawn where a judgment stands (*Scope* item 7) |
| The judged route's label read from `ROUTE_OPTIONS`, which names a judged direct "Direct, no records" | `apps/desktop/src/renderer/view.ts#routeFact` and `#approvalRoute` | `JUDGED_LABEL` |
| "The orchestrator chooses the whole chain or the inspection only from the issue, the change and this repository's earlier work, and writes why." | `apps/desktop/src/renderer/view.ts#ROUTE_OPTIONS`, the hint of `left` (in `shared/protocol.ts` once #220 has moved the list) | the hint of *The words* |
| "Name `whole` or `inspection` and nothing else: the review alone and the direct route are the person's choice, never yours, and Owlery refuses any other answer.", and the rule **The route is judged by what the review rounds would catch against what they cost** | `apps/desktop/role-bundle/agents/orchestrator.md` *Rules* | the rule of *Scope* item 9 |
| The pins of the sentences above | `apps/desktop/test/chain.test.ts` (the cases of `routeJudgmentOf` and of `routePrompt`), `chain-command.test.ts`, `chain-judgments.test.ts` and `daemon-work-items.test.ts` (the refused `review`), `view.test.ts` (the hint), `role-bundle.test.ts` (the rule's sentence) | the cases of *User scenarios* rows 1, 4, 9, 10 and 12. The refused value in the three end-to-end cases becomes `none` |
| "Round `round` left nothing open" as the row's only reading | `apps/desktop/role-bundle/skills/inspection/SKILL.md` *The loop*, the row `reviewed` | the row of *Scope* item 9 |
| The sentences of the policy documents that the judgment names two routes and never a route outside IADD | `docs/iadd.md`, `docs/architecture.md` and their Korean editions, in the sections `## Rule changes` names | `## Rule changes`, which the settle writes |

**What this work adds as a mechanism, and what goes for it.** It adds two values of the orchestrator's answer and its `look:` line, the step block with its reader, its writer and the person's mark, and two words of the window. What goes in return is the refusal of the review alone and of direct, with its sentence in the code, the bundle and the cases, and the window's misreading of a routing that answers `straight to the PR` with `none`. The step block is #55's form, built here once so that #55 adds to it and builds no second one; the step replaces no record, since nothing before it told the person that a look was theirs to take. The order gains no step: `reviewed` at round 0 and the re-judgment on the built diff already stand. No mark records a blocked step: a judgment that fails leaves the routing and the record as they stood and says why on the chain's line.

## What the daemon could do beyond the issue

The daemon sees every work item of the machine, each stage's cost, each round's findings and each step the person marks taken. Taken into this work, being cheap and inside the judgment:

- **The judgment's prompt names the person's destination and a delegated merge** (*Scope* item 4), since the daemon already reads the routing's rows, so the judgment weighs whether the person said they will look.
- **The window reads the judged route from the rows** (*Scope* item 7), so the approval line and the fact "Route" show the route that runs, and not the person's answer "left".

Left for issues the orchestrator files:

1. **Read each judgment against what followed it.** A judged direct whose person changed the route afterwards, or a judged whole Owl Chain whose rounds raised only findings of wording, is the record the rule improves from (`skills/core/SKILL.md` *A judgment stands on a source document*). The daemon could list both kinds for the settle, for every repository it runs.
2. **"Leave it to the orchestrator" chosen when the form opens.** Now that the judgment can lighten a route as well as keep it, the person who walks away could leave it by default. That is a choice of what the product should be.
3. **Measure the look.** The time from a look step's commit to the person's "Mark taken", and the commits between, say how many looks a change of taste takes, which the judgment's prompt could read beside the costs.
4. **Open what the person looks at.** Where the step's `how:` names a page or a command, the view could offer to open the page or run the command in a pane of the work item.
5. **"Inspect it now" beside "Mark taken".** Once #393's route dialog stands, the step could offer the change to the inspection alone in one press, for a person who wants the inspected merge after their look.

Framed 2026-11-29 by framer, before the build.
