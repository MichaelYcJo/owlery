# Review round 1: 1795946049-the-orchestrator-judges-every-route

```iadd
target: 09f67d4c against origin/release/v0.3.0
```

This is the first round, so no earlier round's coordinates are carried, and each fact below was established at the target. `git merge-base HEAD origin/release/v0.3.0` printed `76fef6bf`, the release branch's tip, which the merge `92e1aa87` took into the branch. So the branch's own change and the merges' resolutions are, together, `git diff 76fef6bf 09f67d4c`, and the round read that diff file by file: every hunk of the fifteen source and bundle files under `apps/desktop/src` and `apps/desktop/role-bundle`, the changed lines of the test files with the cases they add read whole, and the changed words of `docs/design.md` and its twin. `git show --remerge-diff --ignore-submodules=none --format= --name-only` printed nothing for `00e2993d` and seven files for `92e1aa87`, and the round read the resolution of `chain.ts`, `test/chain.test.ts`, `test/screenshots.ts` and `test/view.test.ts` in that command's full output. The parts of phases 2, 3 and 4's ranges that `gaps.md` *Not done* names as not read whole by their builders are covered by this read, since the net diff holds every changed line of them. The round read `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, `pr.md` and the four phase records whole at the target; no `pr.<lang>.md` stands, since `Commit and pull request language` is English. It read issue #453 (`gh issue view 453 --json title,body,comments`) and opened two of the twelve screenshots. The round ran in the branch's worktree the spawn names, read-only, and wrote nothing there but this record.

The suite stays labelled `unverified`, and the orchestrator answers it by the broad gate. `gaps.md` *Not verified* names each withheld built-app batch and the four bundle-reading files phase 4 did not run, so the label is honest. This round ran no test file.

## Findings

### 1. A routing whose rows read direct and that holds no `route` block is shown as "Direct, no records" with no approval line, though its records stand

```iadd
severity: should
location: `apps/desktop/src/renderer/view.ts:551-554`, `apps/desktop/src/renderer/view.ts:625-627`, `apps/desktop/src/renderer/view.ts:839-842`, `apps/desktop/src/renderer/view.ts:856-859`, `apps/desktop/src/renderer/view.ts:2218-2225`, `apps/desktop/src/daemon/chain-command.ts:479-481`, `apps/desktop/test/view.test.ts`
evidence: read `apps/desktop/src/daemon/chain.ts:934-938`, `apps/desktop/src/daemon/inspection-state.ts:119-124`, `apps/desktop/src/renderer/view.ts:551-554`, `apps/desktop/src/renderer/view.ts:839-859`, `apps/desktop/src/renderer/view.ts:2218-2225`, `apps/desktop/src/shared/protocol.ts:332-338`, `apps/desktop/src/daemon/chain-command.ts:461-481`, `agentory/threads/1795946049-the-orchestrator-judges-every-route/frame/design.md:201`
```

Why it matters: `chain.ts#routeChoiceOf` now reads `Review` `straight to the PR` with `Inspection` `none` as `direct` for every routing (`chain.ts:936-937`), and `inspection-state.ts#routeAt` sends that route with the destination the rows give and no `left` field where the routing holds no `route` block (`inspection-state.ts:123-124`). The view tells the direct route the person chose from a judged direct by `judgedRoute` alone (`view.ts:552-554`), which reads `route.left.judged`. A routing that reads direct and holds no block is neither. It is reached by the step-in the frame keeps for the person: "The person steps in by an edit of the rows that removes the block" (`frame/design.md:201`, the `to` of *A work item's route*). A person who removes the block of a judged direct and leaves its rows then sees, for a work item whose directory and records stand, no approval line (`approvalPlaces`, `view.ts:842`), "Direct, no records" as the fact "Route" (`routeFact`, `view.ts:2224`), no words at the head of the line (`approvalRoute`, `view.ts:859`) and `REVIEWED_LINE` in place of `DIRECT_LINE` (`reviewedLine`, `view.ts:626`). A pane's `choose-route --answer` is refused with "Direct, no records" for the same routing (`standsSays`, `chain-command.ts:480`). Before this work, the same rows were shown as "Inspection only" with the inspection's line, which was wrong too, but which drew the line and claimed no absence of records. The frame names no words for such a routing (*The words*), and *Scope* item 7 names the two cases, a judged direct and the direct route the person chose, and not this third one.

The direct route the person chose is told apart by its destination, not by a judgment: the stored answer of that route carries no destination (`protocol.ts#isRouteChoice`, `protocol.ts:336`), and every route `routeAt` reads from rows carries the one its rows give. The fix below keys the view and the chain command on that, and names a routing's direct by `JUDGED_LABEL.direct`. Those words are the fix pass's to confirm against *The words*; where it chooses other words for an unjudged routing's direct, it writes them into `frame/design.md` *The words* too. A case in `test/view.test.ts` that gives `{ route: "direct", destination: "pull-request" }` with no `left` to `approvalPlaces`, `approvalRoute`, `routeFact` and `reviewedSays` is owed beside it.

```ts
// apps/desktop/src/renderer/view.ts, beside judgedRoute
/** Whether a work item's route is the direct route the person chose, which makes no records: the stored answer, which takes no destination (`shared/protocol.ts#isRouteChoice`). A routing whose rows read direct, judged or not, keeps its records, and its route carries the destination its rows give (`daemon/chain.ts#routeChoiceOf`). */
function personsDirect(route: WorkItemRoute | null | undefined): boolean {
  return route?.route === "direct" && route.destination === null;
}

// reviewedLine
  return workItem.route?.route === "direct" && !personsDirect(workItem.route) ? DIRECT_LINE : REVIEWED_LINE;

// approvalPlaces
  if (recorded === undefined || personsDirect(workItem.route)) return null;

// approvalRoute
  const route = workItem.route?.route;
  if (route !== undefined && route !== "left" && (judgedRoute(workItem) || (route === "direct" && !personsDirect(workItem.route)))) return JUDGED_LABEL[route];
  return personsDirect(workItem.route) ? null : (ROUTE_OPTIONS.find((option) => option.value === route)?.label ?? null);

// routeFact, after the line of a route left and not judged yet
  if (route.route === "direct" && !personsDirect(route)) return JUDGED_LABEL.direct;
  return label(route.route);

// apps/desktop/src/daemon/chain-command.ts, standsSays: a direct route that `routingStands` read stands in a routing, so it keeps its records
  return `The work item's route stands: "${(judged || route === "direct") && route !== "left" && fromRouting ? JUDGED_LABEL[route] : routeLabel(route)}". ...`;
  // NAME NOT IN TREE: `fromRouting`, which `chooseRoute` passes as `routing !== null`, since `stands` from the daemon's stored answer names the person's direct
```

The docstrings of `judgedRoute`, `reviewedLine`, `approvalPlaces`, `approvalRoute` and `routeFact` say "the direct route the person chose" and "a route the orchestrator judged direct"; each owes the routing's direct with no block in the same pass.

```iadd
verdict: fixed 30c08417
answer: The finding holds: `chain.ts:936-937` gives `direct` for the rows whatever the block, `inspection-state.ts:123-124` sends it with no `left` where the block is gone, and the view and `standsSays` told the person's direct by the judgment alone. The fix keys on the destination, as the finding proposes, but in the fix pass's own words: it adds neither `personsDirect` nor `fromRouting`, which are names `frame/design.md` *Scope* and *Data & interfaces* and `frame/plan.md` phase 3's row hold nowhere (`skills/implement/fix-pass.md` *A fix that needs a unit the frame does not name waits for the fold*), and writes the test `destination === null` into the bodies the tree holds. `reviewedLine`, `approvalPlaces`, `approvalRoute` and `routeFact` read a direct that carries a destination as a routing's direct, `JUDGED_LABEL.direct` with the crafter's place and `DIRECT_LINE`; `standsSays` takes the `Stands` and names such a direct by `JUDGED_LABEL.direct`. The words are `frame/design.md` *The words*' `JUDGED_LABEL.direct`, "Direct, left to your look", so *The words* needs no new row; `docs/design.md` and its twin name the routing's direct in the rows "The approval line" and "The route of a work item's view", and `changelog.md` says it. The docstrings of `ROUTE_PLACES`, `judgedRoute`, `DIRECT_LINE`, `reviewedLine`, `approvalPlaces`, `approvalRoute`, `routeFact` and `standsSays` say it, and `8fa3ce07` corrected `JUDGED_LABEL`'s, which the read of the range found naming judged routes alone. New cases: `test/view.test.ts` "draws the crafter's place and names direct by its judged words for a routing whose rows read direct and that holds no `route` block, …", and in `test/chain-command.test.ts` "prints the route that stands and asks nothing: …" the person's edit that removes the block, then `choose-route --answer` refused with "Direct, left to your look". Each was shown red against the code of `eb157812`, with the cases written and no line of the fix, the view's at `approvalPlaces` giving null and the chain command's at "Direct, no records" (executed), and `agentic mutate` turned each of the four view branches and `standsSays`' branch back, each red (executed). `frame/design.md` *Scope* item 7 still says the line is drawn "where `route.left` holds a judgment", which HEAD widens to a routing's direct with no block; that line is the framer's, and the hand-back names it.
location: `apps/desktop/test/chain-command.test.ts`, `apps/desktop/src/shared/protocol.ts:304`, `docs/design.md:473-474`, `docs/design.ko.md:473-474`, `agentory/threads/1795946049-the-orchestrator-judges-every-route/changelog.md`
```

### 2. The second ground of the route's rule reads two ways, and the definition's one example of the inspection alone fits only the reading the definition does not state

```iadd
severity: should
location: `apps/desktop/role-bundle/agents/orchestrator.md:142-145`, `apps/desktop/role-bundle/agents/orchestrator.md:79-80`, `apps/desktop/test/role-bundle.test.ts:346`, `agentory/threads/1795946049-the-orchestrator-judges-every-route/frame/design.md:176`
evidence: read `apps/desktop/role-bundle/agents/orchestrator.md:74-80`, `apps/desktop/role-bundle/agents/orchestrator.md:124-152`, `agentory/threads/1795946049-the-orchestrator-judges-every-route/trail/phases/phase-4.md:15-16`; executed `gh issue view 453 --json title,body,comments` and `git grep -n -F "Where a wrong result breaks" -- apps agentory/threads/1795946049-the-orchestrator-judges-every-route`
```

Why it matters: the orchestrator agent judges every route left to it by this text alone, and `frame/questions.md` Q1, the one measurement of what a model judges by it, is deferred past the merge. The second ground reads "Where a wrong result breaks a behaviour, data or a contract that another part or another program reads, ..., choose the whole Owl Chain" (`orchestrator.md:142-145`). The clause "that another part or another program reads" can bind "a contract" alone, and then every change of a behaviour or of data goes to the whole Owl Chain, which is how issue #453 states the ground ("What a wrong result costs: behavior or data → the chain"). Or it can bind all three, which `trail/phases/phase-4.md` *Decisions settled while building* 1 says is the reading meant. The agent never opens that phase record. The grounds are weighed "in this order" (`orchestrator.md:124`), so the first reading decides before the third ground is reached, and the inspection alone could then never be chosen for a change of behaviour. The definition's only example of `route: inspection` is "a rounding of the total in `src/totals.ts`" (`orchestrator.md:80`), a change whose wrong result breaks data, which the first reading sends to the whole Owl Chain. Its grounds say that no check, record form or protocol reads the total, and not that no other part reads it. An example that two readings of the rule judge apart teaches the agent nothing about which reading holds. `frame/design.md:176` states the ground in the same two-way words ("A behaviour, data, or a contract another part or another program reads"), and `test/role-bundle.test.ts:346` pins the definition's sentence. `git grep` on "Where a wrong result breaks" printed those two lines of the definition and the test, a sample under contract rules 12 and 19; the design's line is in other words and was found by reading.

```markdown
<!-- apps/desktop/role-bundle/agents/orchestrator.md, the second ground -->
- **What a wrong result costs.** Where a wrong result breaks something that
  another part or another program reads, a behaviour, data or a contract,
  such as a protocol, a record form, a check, a hook, a permission, a role's
  grant, a migration or a rule of the policy documents, choose the whole Owl
  Chain. A behaviour that nothing but its own tests reads is weighed by the
  third ground. Where the person who looks can redo a wrong result in a
  minute, this ground points to `direct`.

<!-- the example of `route: inspection` -->
route: inspection
grounds: How large and how well specified: the issue names the one change, a guard in `src/import.ts` that skips a blank line of the file it reads, which `test/import.test.ts` holds and no other part, check, record form or protocol reads; the two earlier work items of the same kind each closed after one round with no `must` finding, at $0.60 and $0.45.
```

The fix pass owes the pin of `test/role-bundle.test.ts:346`, which quotes the old sentence whole, and the bullet of `frame/design.md:176` in the same words.

```iadd
verdict: fixed 3de08e28
answer: The fold `eb157812` settled the reading in `frame/design.md` *Data & interfaces* *The rule the orchestrator judges the route by*, *Scope* item 9 and *User scenarios* row 12, and the bullet of `frame/design.md:176` is the fold's. `orchestrator.md`'s second ground now says that a wrong result that breaks something another part or another program reads, "whether a behaviour, data or a contract", takes the whole Owl Chain, and that where nothing but the repository's own tests reads the behaviour or the data, the ground chooses no route and the third weighs the work. The example of `route: inspection` is the guard in `src/import.ts` the fold names, with `grounds:` that open with the third ground and say no other part reads the change. This departs from `trail/phases/phase-4.md` *Decisions settled while building* 2, whose example was a rounding of a total; the fold replaced it, since a total is data a display or another program may read (`frame/design.md` *Scope* item 9). `test/role-bundle.test.ts` pins both sentences of the second ground and the example's grounds, and pins "a rounding of the total" as gone; the case was shown red against the definition of `eb157812` at the first new pin (executed), and `agentic mutate` that removed the sentence of the tests, put the rounding back and dropped "whether" was red for each (executed). `changelog.md` states the ground. `git grep -n -F "Where a wrong result breaks" -- apps agentory/threads/1795946049-the-orchestrator-judges-every-route`, run again after `3de08e28`, prints `orchestrator.md:142` and `test/role-bundle.test.ts:347`, both the new sentence, `trail/rounds/round-1.md`, this record, and `trail/phases/phase-4.md:15`, phase 4's record of the sentence it wrote, which states that phase and stays.
location: `agentory/threads/1795946049-the-orchestrator-judges-every-route/changelog.md`
```

### 3. The protocol's comment of `WorkItem.route` names three routes the window shows, and the window is now sent direct too

```iadd
severity: should
location: `apps/desktop/src/shared/protocol.ts:482`
evidence: read `apps/desktop/src/shared/protocol.ts:482`, `apps/desktop/src/daemon/chain.ts:934-938`, `apps/desktop/src/daemon/inspection-state.ts:104-124`; executed `git grep -n -F "the inspection alone or the review alone" -- apps docs pr-check`
```

Why it matters: the comment of the field the daemon sends the window says the route is the one `routing.md` names "as the whole Owl Chain, the inspection alone or the review alone". From this work `routeAt` sends `direct` for a routing that reads `straight to the PR` with `none` (`chain.ts:936-937`), and the comment of `routeAt` was rewritten to say so (`inspection-state.ts:107`). A developer of a client reads the protocol's comment to learn which values arrive, and this one leaves direct out. `git grep` on the comment's words printed this line alone, a sample under contract rule 19.

```ts
  /** The route the window shows for the work item: the one `routing.md` at its branch's head names, as the whole Owl Chain, the inspection alone, the review alone or direct (`daemon/chain.ts#routeChoiceOf`), with `left` where its `route` block leaves the route to the orchestrator, where the daemon read a directory of the branch there, and otherwise the route the work item stores: the person's answer in the "New work item" form, or in a Claude Code pane of the work item before routing stood. Absent where neither stands, as for a work item made before routes were offered, and from a daemon of an earlier build: a client reads its absence as no route. */
```

```iadd
verdict: fixed 06a6a7a4
answer: The comment names the four routes as the finding's text does, and in the fix pass's own words also says that each route read from a routing carries the destination its rows give and that the person's stored direct carries none (`isRouteChoice`), which is how a client tells the two directs apart since finding 1's fix. No case reads the comment. `git grep -n -F "the inspection alone or the review alone" -- apps docs pr-check`, run again after `06a6a7a4`, prints nothing.
```

### 4. The list of the views says the judged direct's view is scrolled until the steps are the last thing in its column, and the shot shows the commits and the changes under them

```iadd
severity: should
location: `docs/design.md:538`, `docs/design.ko.md:538`, `apps/desktop/test/screenshots.test.ts:788`
evidence: read `agentory/threads/1795946049-the-orchestrator-judges-every-route/screenshots/night-watch-dark-judged-direct.png`, `apps/desktop/test/screenshots.test.ts:785-790`; executed `grep -o "the view of the one judged direct shows[^|]*" docs/design.md` and `grep -o '"Mark taken"과 함께 선 단계를 보이고[^.]*\.' docs/design.ko.md`
```

Why it matters: `docs/design.md` *A pull request that changes the window carries its screenshots* says what each shot shows, and a reviewer of a pull request that changes the window checks the shot against it. Its sentence ends "the column scrolled until the steps are the last thing in it", and the Korean edition says "단은 단계가 맨 끝에 오도록 내려 둡니다". In `night-watch-dark-judged-direct.png` the column stands unscrolled, and "Commits" and "Changes" follow "Steps for you". The run's `scrollIntoView({ block: "end" })` (`screenshots.test.ts:789`) cannot scroll the column at the shot's size, since the steps' end already stands above the column's foot, so it leaves the column at its top. The case's comment at `screenshots.test.ts:788` says the same as the document.

```text
docs/design.md, the end of the sentence on the one judged direct:
  ... and its step under "Steps for you" with "Mark taken", above the commits and the changes.

docs/design.ko.md, the same sentence:
  ... "Steps for you" 아래에 "Mark taken"과 함께 선 단계를 커밋과 바뀐 파일 위에 보입니다.

apps/desktop/test/screenshots.test.ts:788
      // The steps stand under the approval line, so the column is scrolled until the steps stand in it whole.
```

```iadd
verdict: fixed a341069e
answer: The shot was read and holds the finding: the column stands at its top and "Commits" and "Changes" follow "Steps for you". `docs/design.md` and its twin now say the step stands above the commits and the changes, in the finding's words. The case's comment says, in the fix pass's own words, that the scroll brings the steps in whole and that at the window's size the column stays at its top with the commits and the changes under the steps; the scroll stays, so the run draws no other shot, and no view's shot changes. `grep -o "the view of the one judged direct shows[^|]*" docs/design.md` and `grep -o '"Mark taken"과 함께 선 단계를[^.]*\.' docs/design.ko.md`, run after `a341069e`, print the new endings; `git grep -n -F -e "the steps are the last thing" -e "단계가 맨 끝에"` prints this record alone. `node scripts/documents-check.mjs` exits 0 (executed).
```

### 5. Three rows of `gaps.md` state the frame and the follow-up as they stood before the fold `d05b3cd4` and the issues it filed

```iadd
severity: should
location: `agentory/threads/1795946049-the-orchestrator-judges-every-route/gaps.md:9`, `agentory/threads/1795946049-the-orchestrator-judges-every-route/gaps.md:11`, `agentory/threads/1795946049-the-orchestrator-judges-every-route/gaps.md:13`, `agentory/threads/1795946049-the-orchestrator-judges-every-route/gaps.md:23`
evidence: read `agentory/threads/1795946049-the-orchestrator-judges-every-route/frame/design.md:54`, `agentory/threads/1795946049-the-orchestrator-judges-every-route/frame/design.md:57`, `agentory/threads/1795946049-the-orchestrator-judges-every-route/frame/plan.md:36`, `agentory/threads/1795946049-the-orchestrator-judges-every-route/frame/plan.md:81`, `apps/desktop/src/daemon/chain.ts:721-724`, `apps/desktop/src/daemon/stage-records.ts:238-240`; executed `gh issue view 463 --json title,state`
```

Why it matters: the inspector reads `gaps.md` as the closing memo of what stands unverified or undone. Row 11 says phase 2 builds the step on the worktree's record "where `frame/design.md` *Scope* item 5 refuses a worktree whose `decisions.md` differs from the head's". At the target, *Scope* item 5 says the opposite: "`recordRouteJudgment` refuses no worktree whose `decisions.md` differs from the head's" (`frame/design.md:54`), and `frame/plan.md` *Alternatives considered* row 13 rejects the refusal (`plan.md:36`). Row 13 says phase 3 lists the steps in the preview "where `frame/design.md` *Scope* item 8 names the view"; *Scope* item 8 now reads "The preview and a view list the steps" (`frame/design.md:57`). The *Not done* row at line 23 says the hand-back names the question rule's `docs/` "for `agentory/follow-up.md`", and the fold filed it as #463 (`plan.md:81`; `gh issue view 463` printed it open). Rows 9, 11 and 13 are addressed to this round, which answers each below, so the fix closes them with the answers.

Row 9's answer: `routeStage`'s throw is reached by no caller. Its two callers, `daemon.ts#runRoute` and the chain command's `owed`, give it a `Standing` that `standingOf` read at the same head, and the order owes `route` only where `Standing.left` is not null (`chain.ts:569`). `standingOf` reads `left` from `routeRows` of the same file (`chain.ts:721-724`), which is null where the routing declares no route. So the throw narrows a type and no case can reach it through the order.

```markdown
| closed `stage-records.ts#routeStage`'s refusal where the head's routing declares no route has no case | read by review round 1, `trail/rounds/round-1.md` finding 5: both callers pass a `Standing` that `chain.ts#standingOf` read at the same head, and `stepOwed` owes `route` only where `Standing.left`, which `routeRows` of that routing gives, is not null, so the throw is reached by no caller |
| closed Phase 2 builds the step of a judgment of direct on the record as the worktree holds it | read by review round 1, `trail/rounds/round-1.md` *Confirmations*: the fold `d05b3cd4` wrote the departure into `frame/design.md` *Scope* item 5 and `frame/plan.md` *Alternatives considered* row 13, and `stage-records.ts#commitRecords` commits the record with every stage's commit |
| closed Phase 3 lists the steps in the inbox's preview as well as in the work item's view; "Mark taken" stands in the view alone | read by review round 1, `trail/rounds/round-1.md` *Confirmations*: the fold `d05b3cd4` wrote the preview into `frame/design.md` *Scope* item 8, and `docs/design.md` *The steps of a work item's view* names both |

- The orchestrator's rule **A question is first decided from the code and the policy** reads the policy documents "under `docs/`", which is no policy root of a repository whose `config.json` names another `Policy root`. ... Phase 4 left the question's rule, since `frame/design.md` *Scope* item 9 names the route's rule alone. The fold filed it as #463.
```

```iadd
verdict: fixed 925c7d55
answer: Each row stated what the finding says: *Scope* item 5 and *Alternatives considered* row 13 at `d05b3cd4` say the opposite of row 11, *Scope* item 8 names the preview, and `gh issue view 463 --json title,state` printed #463 open (executed). Rows 9, 11 and 13 are closed with the answers the finding gives, which the fix pass read against `stage-records.ts:238-240`, `chain.ts:569` and `chain.ts:718-724` for row 9 (read), and the *Not done* row names #463 by `frame/plan.md` *Judgments of the run* row 2. The fix pass's later commit `a216e42d` added its own rows and closed phase 4's row of the bundle-reading files, which it ran.
```

### 6. `frame/plan.md` says the orchestrator answers Q1 before the first review round, and the run deferred it past the merge

```iadd
severity: should
location: `agentory/threads/1795946049-the-orchestrator-judges-every-route/frame/plan.md:55`
evidence: read `agentory/threads/1795946049-the-orchestrator-judges-every-route/frame/plan.md:55`, `agentory/threads/1795946049-the-orchestrator-judges-every-route/frame/plan.md:82`, `agentory/threads/1795946049-the-orchestrator-judges-every-route/frame/questions.md:18`, `agentory/threads/1795946049-the-orchestrator-judges-every-route/gaps.md:16`; executed `grep -rn -F "before the first review round" agentory/threads/1795946049-the-orchestrator-judges-every-route/`
```

Why it matters: the paragraph under *Phase 4's search* reads "After phase 4, the orchestrator answers `frame/questions.md` Q1 ... before the first review round, as a heavy command alone on the machine" (`plan.md:55`). *Judgments of the run* row 3 says Q1 "is not run before round 1" and leaves it to #51's measurement (`plan.md:82`), `frame/questions.md` Q1's status says "deferred" (`questions.md:18`), `gaps.md:16` names it unverified, and `pr.md` quotes the deferral. The plan thus gives two orders of the same act, and an inspector that reads the plan's paragraph as an order still owed finds it unmet. The `grep` printed `plan.md:55` alone; Q1's own *Who can answer* cell keeps its first framing beside the status that ends it, which is how a question row reads.

```markdown
After phase 4, `frame/questions.md` Q1, the measurement of `frame/design.md` *User scenarios* row 14, is left to the real-login measurement #51's *Done when* 5 owes after the merge, as *Judgments of the run* row 3 decides.
```

```iadd
verdict: fixed eb157812
answer: The framer's fold rewrote the paragraph under *Phase 4's search* with the finding's sentence, now `frame/plan.md:56`. `grep -rn -F "before the first review round" agentory/threads/1795946049-the-orchestrator-judges-every-route/`, run again after the fix pass's last commit, prints only this record's lines.
```

## Confirmations

What matched: *Scope* item 1. `chain.ts#routeJudgmentOf` takes the four routes from `JUDGED_ROUTES` and refuses another route, a `direct` with no `look:` and a `look:` under another route, each with the sentence of *The words* (`chain.ts:1404`, `:1421-1432`, read). `ROUTE_ANSWER_BLOCK` takes at most one `look:` (`record-blocks.ts:562-566`, read).

What matched: *Scope* item 2. `JUDGED_ROWS` gives the four routes' rows, and `withRouteJudgment` writes both rows and throws where they do not read back as given (`decision-record.ts:457-462`, read). `test/decision-record.test.ts` runs `routing.py#parse` over each written routing, so the check's reading of `straight to the PR` with `none` as a declaration is held by a case, not by reading alone.

What matched: *Scope* items 3 and 4. `stepOwed`'s body is unchanged and owes `route` again for a judgment with `read: nothing built` under `straight to the PR`, which direct writes (`chain.ts:569`, read). `routePrompt` names the four routes, the destination in `DESTINATION_LABELS`' words and the delegated merge only where `Destination` opens the pull request and `Merge` names Owlery (`chain.ts:1223-1250`, read).

What matched: *Scope* items 5 and 6, and the answer to `gaps.md` row 11. `recordRouteJudgment` builds the step only for `direct` on a built branch, computes the record's text in the worktree's turn before it writes the routing, and commits through `commitRecords`, which adds the record to every stage's commit wherever it stands (`stage-records.ts:110`, `:289-298`, read). So a word of the person's that no commit holds is carried, not written over, and the departure phase 2 took is the frame since `d05b3cd4`. The pane's chain command writes `decisions.md` from its own process, as `stage-records.ts:488` already does for an applied reversal, so the daemon's write of a person's word and the pane's write of the step are not ordered by one turn. That is a class older than this work, and the window is the time between one synchronous read and one rename; the round opens no finding for it. `markStepTaken` mirrors `reverseDecision`, its type checks included, and `withStepTaken` throws the two sentences of *The words* (`daemon.ts:1593-1611`, `decision-record.ts:611-616`, read). `owedWords` gives `taken`, and `wordSubject` names the one step where it is the only word owed.

What matched: *Scope* items 7 and 8, and the answer to `gaps.md` row 13. `routeChoiceOf` gives `direct`, `JUDGED_LABEL` stands in `shared/protocol.ts`, `ROUTE_PLACES.direct` is the crafter's place, and `shared.ts#detail` draws "Steps for you" in the preview and the view with "Mark taken" where `take` is given, which the view alone gives (`shared.ts:403-428`, `work-item-view.ts:1580`, read). The step's texts go through `part`, which sets `textContent` (`shared.ts:116-120`, read). `docs/design.md` *The steps of a work item's view* names the preview and the view, so the departure phase 3 took is the frame and the policy. The two shots opened, `night-watch-dark-judged-direct.png` and `register-light-inbox.png`, show the approval line with the crafter's place after "Direct, left to your look", `DIRECT_LINE` at the foot and on the inbox's line, "1 step for you" before "2 new", and the step with "Mark taken", as `docs/design.md` describes, but for finding 4.

What matched: *Scope* item 9. `orchestrator.md` holds the rule on the three grounds, the `direct` example with `look:`, the paragraph of the reader's three refusals and no sentence that the review alone and direct are the person's alone; `skills/inspection/SKILL.md` rows `route` and `reviewed` say what *Scope* item 9 gives (read). Finding 2 is on the rule's wording, not on its presence.

What matched: the merges. `00e2993d`'s resolution changed no file. `92e1aa87`'s resolution keeps both sides in `chain.ts`'s docstring of `stepOwed`, in `test/chain.test.ts` with #52's `planning` added to the judged routing's expected rows, in `VIEWS` with `judged-direct`, `frame` and `issues-found`, and in `test/view.test.ts`'s imports, as `trail/phases/phase-4.md` *The merge of release/v0.3.0* says (read). No unit of this work's diff and no sentence of its records is contradicted by what the merge brought in, but for the findings above.

What matched: `frame/design.md` *Rule changes*. Each `from` of its eighteen operations stands in the file it names at the target (executed: a script that splits the section into operations and searches each `from` in its file). No other work item's frame in the tree changes a sentence an operation of this one changes: #52's and the issue picker's operations in *Code runs the order, the orchestrator judges*, *Records are committed to the repository* and *A work item's directory* change other sentences (executed: `grep -n -F` on each section's heading over `agentory/threads/*/frame/design.md`).

What matched: `changelog.md` and `pr.md`. Each sentence of the changelog's list holds at the code; each quote of `pr.md` stands verbatim at the coordinate it names (read).

The chain check's run before this record printed one notice at a frame line, quoted here: "agentory/threads/1795946049-the-orchestrator-judges-every-route/frame/design.md:273  this `to` repeats a passage of `docs/iadd.md`: 4 of its runs of 15 words stand there, one of them "a person may also give a small change to one agent directly, knowing that it"". The repeated runs are the sentence of #372 that `docs/product.md` *What we promise* already holds and that the operation's `from` quotes; the `to` keeps it and appends this work's sentence, which `docs/iadd.md` does not hold. The repetition is not this work's, so the round opens no finding for it. The run printed no notice of a test pin.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the orchestrator agent on a real login judges a change of taste `direct` with a `look:` line and a change of a contract `whole`; finding 2 is on the text that judgment reads | `agentory/threads/1795946049-the-orchestrator-judges-every-route/frame/questions.md:18` | the owner, by the real-login measurement #51's *Done when* 5 owes after the merge |
| The built-app batch of each phase, and the four bundle-reading files phase 4 did not run; this round ran no test file | `agentory/threads/1795946049-the-orchestrator-judges-every-route/gaps.md:7-15` | the orchestrator, by the broad gate |
| The ten screenshots this round did not open, of the twelve under `screenshots/` | `agentory/threads/1795946049-the-orchestrator-judges-every-route/screenshots/` | the inspector |

## Probes

| Command | Result |
|---|---|
| `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.0 --root <the branch worktree> --worktree`, from the plugin's root, before this record | exit 0; one notice at `frame/design.md:273`, quoted under *Confirmations*, and the open states of a branch with no round, gate or inspection yet |
| A script over `frame/design.md` *Rule changes* that searches each operation's `from` in its file | eighteen operations, each `from` found or none given |
| `git show --remerge-diff --ignore-submodules=none --format= --name-only 00e2993d` and the same for `92e1aa87` | none for `00e2993d`; seven files for `92e1aa87` |
| `gh issue view 463 --json title,state` and `gh issue view 464 --json title,state` | both open, with the titles `frame/plan.md` *Judgments of the run* row 2 describes |
