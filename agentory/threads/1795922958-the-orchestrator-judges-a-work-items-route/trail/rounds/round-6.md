# Review round 6: 1795922958-the-orchestrator-judges-a-work-items-route

```iadd
target: bc1deda2, fixes a4f57dc4..bc1deda2
```

This round verifies what followed round 5's target, `a4f57dc4`. The range holds a merge of the base, so the round reviews the branch's own commits and the merge's resolution, and holds the work item against the merged tree. The branch's own commits are `01e2b99b` (round 5's record), `2b18fbe7` (the records fix), `f8217ccd` (its close), `260caabd` (the gate's run), `a1e43bba` (the re-audit) and `bc1deda2` (the four shots taken again), printed by `git log --no-merges a4f57dc4..bc1deda2 ^origin/release/v0.3.0` (executed). None of them changes a path under `apps/`. The merge is `7326c20f`, which takes `3ba85fc6`, #222's change to the approval line (PR #445), and resolves conflicts in `docs/design.md` and `docs/design.ko.md` alone (executed, `git show --remerge-diff --format= 7326c20f`). #222's own text is that work item's, held at its pull request, and this round reviews none of it.

The round read these files whole at `bc1deda2`: `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `frame/keep-4.txt`, `gaps.md`, `changelog.md`, `pr.md`, `inspection.md`, `trail/gate.md` and `trail/rounds/round-5.md`. No `pr.<lang>.md` stands, since `Commit and pull request language` is English. It read the phase records and rounds 1 to 4 for their coordinates. No `agentory/parity.json` stands, so no legacy comparison applies. It opened the four shots at `bc1deda2`, and the view's dark shot at `fa998e5d` for finding 2.

The round carried, without establishing them again: round 4's probes of the two `routeOnly` guards, the inspection's re-runs of `chain.ts:1249`, `withRouteJudgment`, `recordRouteJudgment`'s in-turn check and `49517647`'s two guards, and round 1's row on whether the two dialog shots belong to the pull request, which stays the orchestrator's (round 1, *Not judged*). The merge changes none of that code: what it brings under `apps/` is #445's change, applied unchanged (*Probes*, the patch-id row).

## Findings

### 1. A route left to the orchestrator and judged to take the inspection alone draws the crafter's and the inspector's places, while `docs/design.md` and `docs/design.ko.md` at line 473 give such a route the proofer's place too

```iadd
severity: should
location: `docs/design.md:474`, `docs/design.ko.md:474`
evidence: read `docs/design.md:473`, `docs/design.ko.md:473`, `docs/iadd.md:71`, `apps/desktop/src/daemon/inspection-state.ts:120`, `apps/desktop/src/renderer/view.ts:513-519`, `apps/desktop/src/renderer/view.ts:792-806`, `apps/desktop/test/daemon-inbox.test.ts:1970`, `apps/desktop/test/view.test.ts:1695-1703`; executed `git show --remerge-diff --format= 7326c20f`, `git grep -n -F -e 'under a route left to the orchestrator' -e '맡긴 경로에서는' -- docs apps/desktop/src apps/desktop/test`
regression: round-5
```

Why it matters: the unit is the merge `7326c20f`'s resolution of the row *The approval line* in both editions, which keeps #445's sentence beside this work's row *The route of a work item's view*. The merged tree's `docs/design.md:473` says a work item "holds the place of each role whose stages its route runs ...: the crafter's, the proofer's and the inspector's under the whole Owl Chain and under a route left to the orchestrator". This work makes that false once the orchestrator judges. `docs/iadd.md:71` says "The judgment rewrites `Review` to the route chosen". `inspection-state.ts:120` then reads `straight to the PR` as the route `inspection`, and `daemon-inbox.test.ts:1970` pins that the daemon sends `{ route: "inspection", ... left: { judged: ... } }` for such a work item. `view.ts:796#approvalPlaces` draws `ROUTE_PLACES.inspection`, the crafter's and the inspector's places, with "Inspection only" after the heading (`view.test.ts:1695-1703` holds each route's places and words). So the window draws two places for a route left to the orchestrator and judged to take the inspection alone, and the design gives it three. Before #445 merged, `docs/design.md` gave every work item four places, and this work's judgment changed none of them, so the contradiction exists only in the merged tree. A review reads the screenshots of a later pull request against this row (`docs/design.md` *A pull request that changes the window carries its screenshots*), so a reviewer who meets a two-place line on a judged route would read it as a defect.

#222's text is the merged-in side and is not this finding's location. The location is this work's row at line 474 of each edition, in the file the fix changes. The fix rewrites the clause of line 473 in the same two files, since this work's `frame/design.md` *Rule changes* writes its changes into `docs/` in both editions and leaves none to the settle. The search printed `docs/design.md:473` and `docs/design.ko.md:473` alone. `view.ts:516`, the `left` row of `ROUTE_PLACES`, covers the stored answer of the form, which the daemon sends only where it read no routing, so it stays. A search on these words is a sample: a statement of the same fact in other words escapes it.

The fix sets beside the frame: *Scope* item 12 adds the view's fact "Route" and its row, and *Scope* item 1 lets the judgment rewrite `Review`. The merge kept #445's sentence on the places of a left route, written when such a route always held the whole Owl Chain's rows, and gave no clause to a judged one.

```md
<!-- docs/design.md:473, the clause after "as [A work item's route](iadd.md#a-work-items-route) names them:" up to the sentence on the framer -->
the crafter's, the proofer's and the inspector's under the whole Owl Chain, the crafter's and the inspector's under the inspection only, and the crafter's and the proofer's under the review only. A route left to the orchestrator holds the whole Owl Chain's places until the orchestrator judges it, and the places of the route it judged once it has.

<!-- docs/design.ko.md:473, the same clause -->
Owl Chain 전체에서는 crafter, proofer, 검수자의 자리이고, 검수만에서는 crafter와 검수자의 자리이며, 리뷰만에서는 crafter와 proofer의 자리입니다. orchestrator에게 맡긴 경로는 orchestrator가 판단하기 전에는 Owl Chain 전체의 자리를, 판단한 뒤에는 판단한 경로의 자리를 갖습니다.
```

```iadd
verdict: fixed 3e8962d7
location: `docs/design.md:474`, `docs/design.ko.md:474`, `docs/design.md:473`, `docs/design.ko.md:473`
answer: the orchestrator writes the record's clause in both editions: a route left to the orchestrator holds the whole Owl Chain's places until it is judged, and the judged route's places after.
```

### 2. `gaps.md:31` to `:34` link the four shots at `fa998e5d`, so the pull request's body shows the shots that `bc1deda2` replaced, and the links name an abbreviated commit

```iadd
severity: should
location: `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/gaps.md:31`, `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/gaps.md:32`, `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/gaps.md:33`, `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/gaps.md:34`
evidence: read `gaps.md:30-34`, `docs/design.md:543`, `docs/design.ko.md:543`; executed `git log --format=%h -- agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/screenshots`, `git diff --stat fa998e5d bc1deda2 -- agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/screenshots`, `git show fa998e5d:agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/screenshots/night-watch-dark-view.png`, `git grep -n -F 'blob/fa998e5d' -- agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route`
regression: round-5
```

Why it matters: the unit is `bc1deda2`, which replaced the four files under `screenshots/` and left the links of `gaps.md` *Not done* at `fa998e5d`. `docs/design.md:543` says "The link names a commit and not the branch, so the image the body shows is the one made at that commit", and that `<commit>` "is the full id of the commit that holds the file". `fa998e5d` holds the shots taken before the merge. Its dark view (opened) shows nine work items, a framer's place "Not started" and no route's words after "Approval line". The shots at `bc1deda2` (opened) show eleven work items and the line "Approval line Whole Owl Chain" with the crafter's, the proofer's and the inspector's places, as the merged `docs/design.md` describes the view's work item. `agentic pr-body` copies `## Not done` into the body, so the pull request would show its reviewer the shots the merge replaced. The links also name eight characters, where `docs/design.md:543` asks for the full id.

The search printed the four lines of `gaps.md` alone, outside the round records. `trail/rounds/round-5.md` names `fa998e5d` as a statement about its own round and stays. The snippet covers the four lines.

The fix sets beside the frame: *Scope* item 12 asks for the view's shots, and `frame/plan.md` *Judgments of the run* has the shots taken again where the scene changes. `bc1deda2` took them again and did not move the links to the commit that holds them.

```md
<!-- gaps.md:31 to :34 -->
  ![night-watch-dark-dialog](../blob/bc1deda205ec63eb70db64ef45ada6d8821c8945/agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/screenshots/night-watch-dark-dialog.png?raw=true)
  ![night-watch-dark-view](../blob/bc1deda205ec63eb70db64ef45ada6d8821c8945/agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/screenshots/night-watch-dark-view.png?raw=true)
  ![night-watch-light-dialog](../blob/bc1deda205ec63eb70db64ef45ada6d8821c8945/agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/screenshots/night-watch-light-dialog.png?raw=true)
  ![night-watch-light-view](../blob/bc1deda205ec63eb70db64ef45ada6d8821c8945/agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/screenshots/night-watch-light-view.png?raw=true)
```

```iadd
verdict: fixed 3e8962d7
location: `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/gaps.md:31`, `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/gaps.md:32`, `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/gaps.md:33`, `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/gaps.md:34`
answer: the four links now name `bc1deda205ec63eb70db64ef45ada6d8821c8945` whole, the commit that took the shots again.
```

## Confirmations

```iadd
confirms: round-5#1
```
What holds: `frame/plan.md:53`, Q1's *Who can answer* cell (`frame/questions.md:16`), `gaps.md:17` and `pr.md:1` read as round 5's snippet at `bc1deda2`. `git diff --stat 2b18fbe7 bc1deda2` over the work item's directory touches only `inspection.md`, the four shots, `trail/gate.md` and `round-5.md` (executed), so none of the four lines moved after the fix. `git grep -n -F -e 'before the first review round' -e 'after phase 4'` over the records but the rounds and `inspection.md` printed only `frame/plan.md:53`, whose sentence now says the run left the measurement for after the merge (executed, a sample).

```iadd
confirms: round-5#2
```
What holds: `changelog.md:5` reads "It never chooses a route outside IADD, review only or the direct route, which stay the person's." at `bc1deda2`, as round 5's snippet, and agrees with `docs/iadd.md:71` and `chain.ts:1249`. The searches for "and so is review only" and "review only, which stays" printed nothing (executed).

What matched: the merge's resolution in `docs/design.md`. The conflict at *Components and their states* keeps #445's row *The approval line* whole and this work's row *The route of a work item's view* after it. The conflict in the paragraph that opens *A pull request that changes the window carries its screenshots* keeps #445's eleven work items, the work items made on "Inspection only" and on "Direct, no records", and the approval line of the view's work item "on the whole Owl Chain, which holds no framer's place". It also keeps this work's routing "whose route the orchestrator judged as the whole Owl Chain", whose facts "show the route with the judgment's day and grounds". `docs/design.ko.md` resolves both conflicts the same way, sentence for sentence. Read in `git show --remerge-diff --format= 7326c20f`. `node scripts/documents-check.mjs` passed, 8 documents with their twins (executed). Phase 4's search, piped to `diff` against `frame/keep-4.txt`, exited 0 at `bc1deda2` (executed).

What matched: the counts against the merged `test/screenshots.ts` and `test/screenshots.test.ts`. `VIEWS` holds 25 views (executed, counted with `node -e` over `test/screenshots.ts`), and the list that opens the section in both editions names the same 25: the merge left that sentence unchanged and #445 wrote it. `WORK_ITEMS` holds 11 entries (`screenshots.test.ts:216-250`, read), as "eleven" and "열한 개" state. The file's own header says "eleven work items", and its "without the app" case counts 150 shots, 25 views in three themes and two appearances (`screenshots.test.ts:487`, read).

What matched: `view.ts`, `view.test.ts` and `screenshots.test.ts` hold both works' facts. Under `apps/`, `git diff a1e43bba bc1deda2` and #445's own diff, `git diff 3ba85fc6^ 3ba85fc6`, give the same patch-id, and so do `git diff 3ba85fc6 bc1deda2` and this branch's own diff against `aced9dfb` (executed). So the merge applied each side unchanged and wrote no line of its own under `apps/`. In `view.ts`, `routeFact` and the fact "Route" after "Base" (`view.ts:2164-2191`) stand beside `ROUTE_PLACES`, `approvalPlaces` and `approvalRoute` (`view.ts:513-519`, `:792-812`). In `view.test.ts`, the cases of the fact "Route" and of the form's hint (`:5393-5413`) and of the route's unread line (`:1326`) stand beside #445's cases of the places and the words of each route (`:1695-1703`). `view.test.ts` passed 656 cases at `bc1deda2` (executed). In `screenshots.test.ts`, the view's work item is written by `judgedRoutingText` with `SHOWN_GROUNDS` (`:1164-1166`), and the run waits for "judged by the orchestrator on" with its grounds (`:1172`). #445's views `reviewed`, `inspection-only` and `direct` stand beside it (`:733-748`), read. The view's work item is judged the whole Owl Chain, so #445's line draws it the crafter's, the proofer's and the inspector's places, and the wait on `place("proofer")` still finds its place.

What matched: the four shots at `bc1deda2`, opened. Each view shot shows the fact "Route" reading "Whole Owl Chain, judged by the orchestrator on 2026-11-23:" with the grounds of `SHOWN_GROUNDS`, after "Base" and before "Worktree". Its approval line reads "Approval line Whole Owl Chain" with the Crafter's place "4 commits", the Proofer's place "1 round" and the Inspector's place "Gate failed", and no framer's place. The sidebar lists eleven work items, among them "Check the columns of the export" and "Fix a typo in the README". The dialog shots show the form with "Review only" chosen over the same eleven-item scene. Each shot agrees with the merged paragraph of *A pull request that changes the window carries its screenshots* and with the row *The route of a work item's view*. `bc1deda2`'s message says the merge brought "two more work items into the scene", and the scene went from nine to eleven.

What matched: under an unjudged route left to the orchestrator, the daemon reads the rows as the whole Owl Chain and sends `left: { judged: null }` (`daemon-inbox.test.ts:1966`). The heading's words are then "Whole Owl Chain" and the fact reads "Left to the orchestrator, not judged yet. The whole Owl Chain stands until it judges." The two agree. Read.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the typecheck of the whole app and the broad gate at `bc1deda2`, `unverified`. `trail/gate.md`'s newest run names `f8217ccd`, and the merge `7326c20f` after it brings #445's code under `apps/`, so the gate is owed again, and with it a new inspection. The round ran `view.test.ts` alone | `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/trail/gate.md` | the orchestrator, at the broad gate; then the inspector |
| The built-app files the merge reaches, `approval-line.test.ts` and `screenshots.test.ts`, which hold the approval line and the view's fact together in the built app. Not run: the spawn withheld every built-app file | `apps/desktop/test/approval-line.test.ts`, `apps/desktop/test/screenshots.test.ts` | the orchestrator, at the broad gate |
| Whether the two dialog shots belong to the pull request, carried from round 1: they show the form with "Review only" chosen, so this work's hint under "Leave it to the orchestrator" stands in neither | `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/screenshots/night-watch-light-dialog.png` | the orchestrator |
| `frame/questions.md` Q1 stands `open`, carried from rounds 1 to 5. It is measured after the merge | `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/frame/questions.md:16` | the orchestrator, after the merge |

## Probes

| Command | Result |
|---|---|
| `git clone --no-local` of the worktree into `<scratch>/round-6/clone`, checked out at `bc1deda2`, with the worktree's two `node_modules` linked in | the clone stands at `bc1deda2` |
| `git diff 3ba85fc6^ 3ba85fc6 -- apps`, `git diff a1e43bba bc1deda2 -- apps`, `git diff 3ba85fc6^ a1e43bba -- apps` and `git diff 3ba85fc6 bc1deda2 -- apps`, each through `git patch-id --stable` | the first two give `087c5fb2`, the last two `07f9add0`: the merge applied #445's change and this branch's change under `apps/` unchanged |
| `node scripts/test-in-electron.mjs test/view.test.ts`, in the clone's `apps/desktop` | 656 passed, exit 0 |
| `node scripts/documents-check.mjs`, from the clone's top | "The documents' leg passed: 8 documents, each with its Korean twin.", exit 0 |
| Phase 4's search (`frame/plan.md:48`), from the clone's top, piped through `LC_ALL=C sort` to `diff -` against `frame/keep-4.txt` | `diff` printed nothing, exit 0 |
| `PYTHONDONTWRITEBYTECODE=1 python3 -B pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.0 --worktree`, from the worktree's top with this record written | exit 0. It judges no ready pull request, since `gh pr view` found none for the branch, and reads no pull request body under `--worktree`. It names this record's two findings as open, with no close block. It says the inspection lapsed, since `agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/changelog.md` changed after the cleared commit `260caab`, and that a new inspection is owed at HEAD. It printed no notice at a line of a `frame/design.md`, and left no file in the worktree |
| The plugin's own `chain_check.py`, run with `--baseline origin/release/v0.3.0 --root` on the worktree and `--worktree` | exit 0, the same lines but two: its note on the body is shorter, and it says the inspection lapsed since `bc1deda2` touches `screenshots/night-watch-dark-dialog.png` outside the closing records |
