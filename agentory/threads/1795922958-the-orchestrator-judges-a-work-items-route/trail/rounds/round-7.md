# Review round 7: 1795922958-the-orchestrator-judges-a-work-items-route

```iadd
target: e9d9f52d, fixes bc1deda2..e9d9f52d
```

This round verifies what followed round 6's target, `bc1deda2`. The range holds three commits and no merge of the base: `00314318` (round 6's record), `3e8962d7` (the fix of both findings) and `e9d9f52d` (their close blocks), printed by `git log --oneline bc1deda2..HEAD` (executed). `git show --stat` of each (executed) gives `3e8962d7` the paths `docs/design.md`, `docs/design.ko.md` and this work item's `gaps.md`, with six lines added and six removed, and gives the other two `trail/rounds/round-6.md` alone. No commit of the range changes a path under `apps/` (`git diff --stat bc1deda2 HEAD -- apps` printed nothing, executed). `origin/release/v0.3.0` stands at `3ba85fc6`, an ancestor of HEAD (executed), so no base merge is owed to this round.

The spawn prompt claimed that the orchestrator wrote both fixes from round 6's text in one commit after `bc1deda2`. It did: `3e8962d7` is that commit, and its two hunks read as round 6's two snippets word for word (read, `git diff --word-diff bc1deda2..HEAD`).

The round read these files whole at `e9d9f52d`: `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, `pr.md`, `inspection.md`, `trail/gate.md` and `trail/rounds/round-6.md`. No `pr.<lang>.md` stands, since `Commit and pull request language` is English (`agentory/config.json`, read). It read the phase records and rounds 1 to 5 for their coordinates. No `agentory/parity.json` stands, so no legacy comparison applies.

The round carried, without establishing them again: round 6's patch-id rows, which show that the merge `7326c20f` applied #445's change and this branch's change under `apps/` unchanged, since no commit since touches `apps/`; round 4's probes of the two `routeOnly` guards; and the inspection's re-runs of `chain.ts:1249`, `withRouteJudgment` and `49517647`'s two guards. It also carried round 1's row on whether the two dialog shots belong to the pull request, which stays the orchestrator's.

## Findings

None.

## Confirmations

```iadd
confirms: round-6#1
```
What holds: `docs/design.md:473` now reads "the crafter's, the proofer's and the inspector's under the whole Owl Chain, the crafter's and the inspector's under the inspection only, and the crafter's and the proofer's under the review only. A route left to the orchestrator holds the whole Owl Chain's places until the orchestrator judges it, and the places of the route it judged once it has." `docs/design.ko.md:473` holds the same two sentences in round 6's Korean snippet (read). Round 6's search, `git grep -n -F -e 'under a route left to the orchestrator' -e '맡긴 경로에서는' -- docs apps/desktop/src apps/desktop/test`, printed nothing and exited 1 at `e9d9f52d` (executed). A search on these words is a sample, since the fact stated in other words escapes it.

The new clause matches `view.ts`'s places for each state of a left route (read):

- Not judged, with the routing read: `inspection-state.ts:120#routeAt` reads the whole Owl Chain's rows, which `chain.ts#routingText` writes for `left`, as `route: "whole"`. `daemon-inbox.test.ts:1966` pins `{ route: "whole", destination: "pull-request", left: { judged: null } }`. `view.ts:792#approvalPlaces` takes `ROUTE_PLACES.whole`, the crafter, the proofer and the inspector (`view.ts:514`). That is the whole Owl Chain's places.
- Not judged, with no routing read yet: the window holds the form's stored answer `left`, and `ROUTE_PLACES.left` (`view.ts:515`) holds the same three roles. `view.test.ts:1696` and `:1701` pin it. That is also the whole Owl Chain's places.
- Judged: `decision-record.ts:440#withRouteJudgment` writes `Review` from `ROUTES[judged.route]` and `Inspection` `the inspector`. `routeAt` then reads the judged route's rows, and `daemon-inbox.test.ts:1970` pins `route: "inspection"` with `left.judged` set. `approvalPlaces` takes `ROUTE_PLACES.inspection`, the crafter and the inspector (`view.ts:516`), and a judgment of the whole Owl Chain takes `ROUTE_PLACES.whole`. `view.test.ts:1697` pins the inspection's places. That is the judged route's places.
- `chain.ts:1249#routeJudgmentOf` lets the orchestrator answer only `whole` or `inspection`. So no judged route reaches `ROUTE_PLACES.review`, and the clause needs no third case.

`approvalPlaces` reads `workItem.route.route` alone and never `left.judged`. So the places follow the rows the routing holds at the head, and the clause's "once it has" is the commit of the judged routing, as `daemon-inbox.test.ts:1967-1970` waits for it. The row "The route of a work item's view" at line 474 of each edition is unchanged, and still reads "The whole Owl Chain stands until it judges." for a route not judged yet. That agrees with the new clause. Round 6's finding named line 474 among its locations, and `3e8962d7` touches line 473 of each edition, which the close's `location:` names too. No other statement of where a left route's places stand was found in `docs/`, `apps/desktop/src` or the work item's records outside the rounds: `git grep -n -i -F -e 'left to the orchestrator' -e '맡긴 경로'` over those paths printed `docs/design.md:473`, `docs/design.ko.md:473` and lines that speak of the routing, the block, the order or the view's fact, and none of them speaks of the approval line's places (executed, a sample). `docs/iadd.md:71` says the judgment rewrites `Review` to the route chosen, which is the reading the clause stands on.

#222's work item, `1795920321-fix-222-the-approval-line-draws-the-route`, stands unsettled at the target. Its `frame/design.md` *Rule changes* names `docs/product.md` and `docs/product.ko.md` alone (read). So the settle writes nothing into the row *The approval line* of `docs/design.md`, and the fix stays as written. The settle's `to` for `docs/product.md` reads "Each role the work item's route takes has a place". For a judged left route, that is the judged route's roles, which agrees with the new clause.

```iadd
confirms: round-6#2
```
What holds: `gaps.md:31` to `:34` link the four shots at `bc1deda205ec63eb70db64ef45ada6d8821c8945`, which `git rev-parse bc1deda2` gives whole (executed). `git cat-file -e` finds each of the four files at that commit (executed). `git diff --stat bc1deda2 HEAD -- .../screenshots` prints nothing, and `git log -1 -- .../screenshots` names `bc1deda2` as the last commit to touch them (executed). So the links name the full id of the commit that holds the files the branch carries, as `docs/design.md:543` asks. `git branch -r --contains bc1deda2` prints `origin/feat/51-the-orchestrator-judges-a-work-items-route` (executed), so GitHub resolves the link from the pull request. Round 6's search, `git grep -n -F 'blob/fa998e5d'` over the work item's directory, now prints only `trail/rounds/round-6.md:49`, the finding's own `evidence:` line (executed). `git grep -n -E 'blob/[0-9a-f]{7,39}/'` over the directory outside the rounds printed nothing, so no link names an abbreviated commit (executed). `gaps.md:29` names `fa998e5d` as the start of fix pass 3's range, a statement about that pass, and stays.

What matched: the documents' leg. `node scripts/documents-check.mjs` from the clone's top printed "The documents' leg passed: 8 documents, each with its Korean twin.", exit 0 (executed). So the edited row of each edition still holds as many `|` lines as its twin.

What matched: `view.test.ts` and `themes.test.ts`, which hold the approval line's places for each route and the forms of `docs/design.md` in both editions. Run together in the clone's `apps/desktop` at `e9d9f52d`, they passed 673 cases: 656 of `view.test.ts` and 17 of `themes.test.ts`, exit 0 (executed).

What matched: the records against the target. `changelog.md:10` says that the judged route rewrites the `Review` and `Inspection` rows alone, and `decision-record.ts:440` writes exactly those two (read). `pr.md`'s four quotes stand word for word at `frame/design.md:42`, `:44`, `:50` and `:56`, which the range did not change (read). Nothing in the range changes `routing.md`, `frame/`, `changelog.md`, `pr.md`, `inspection.md` or `trail/gate.md` (`git diff --stat bc1deda2..HEAD`, executed).

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the typecheck of the whole app and the broad gate at `e9d9f52d`, `unverified`. `trail/gate.md`'s newest run names `f8217ccd`, and the merge `7326c20f` after it brings #445's code under `apps/`, so the gate is owed again. So is the run after `3e8962d7`, which touches `docs/` (*Probes*, the check's row). The round ran `view.test.ts` and `themes.test.ts` alone. Nothing stays open in this round, so the orchestrator's broad run is what comes due, and the inspector's spawn after it | `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/trail/gate.md` | the orchestrator, at the broad gate |
| A new inspection. `inspection.md`'s last verdict block names `260caabd`, and the merge and the commits after it lapse it | `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/inspection.md` | the inspector, after the broad gate |
| The built-app files the merge reaches, `approval-line.test.ts` and `screenshots.test.ts`, carried from round 6. Not run: the spawn withheld every built-app file | `apps/desktop/test/approval-line.test.ts`, `apps/desktop/test/screenshots.test.ts` | the orchestrator, at the broad gate |
| Whether the two dialog shots belong to the pull request, carried from rounds 1 to 6 | `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/screenshots/night-watch-light-dialog.png` | the orchestrator |
| `frame/questions.md` Q1 stands `open`, carried from rounds 1 to 6. It is measured after the merge | `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/frame/questions.md:16` | the orchestrator, after the merge |

## Probes

| Command | Result |
|---|---|
| `git clone --no-local` of the worktree into `<scratch>/round-7/clone`, checked out at `e9d9f52d`, with the worktree's two `node_modules` linked in | the clone stands at `e9d9f52d` |
| `node scripts/test-in-electron.mjs test/view.test.ts test/themes.test.ts`, in the clone's `apps/desktop` | 2 files, 673 passed, exit 0 |
| `node scripts/documents-check.mjs`, from the clone's top | "The documents' leg passed: 8 documents, each with its Korean twin.", exit 0 |
| `git grep -n -F -e 'under a route left to the orchestrator' -e '맡긴 경로에서는' -- docs apps/desktop/src apps/desktop/test`, from the worktree's top | printed nothing, exit 1 |
| `git grep -n -F 'blob/fa998e5d'` and `git grep -n -E 'blob/[0-9a-f]{7,39}/'` over the work item's directory | the first printed `trail/rounds/round-6.md:49` alone. The second, with the rounds excluded, printed nothing, exit 1 |
| `PYTHONDONTWRITEBYTECODE=1 python3 -B pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.0 --worktree`, from the worktree's top with this record written | exit 0. It judges no ready pull request, since `gh pr view` found none for the branch, and reads no pull request body under `--worktree`. It refuses nothing in this record and names no finding as open. It says that the newest gate run is behind HEAD, since `3e8962d7` touches `docs/design.ko.md` outside the work item's records. It says that the inspection lapsed, since `agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/changelog.md` changed after the cleared commit `260caab`, and that a new inspection is owed at HEAD. It printed no notice at a line of a `frame/design.md` |
| The plugin's own `chain_check.py`, run with `--baseline origin/release/v0.3.0 --root` on the worktree and `--worktree` | exit 0, with the same lines but two. Its note on the body is shorter. It says that the inspection lapsed since `bc1deda2` touches `screenshots/night-watch-dark-dialog.png` outside the closing records. It printed no notice at a line of a `frame/design.md` |
