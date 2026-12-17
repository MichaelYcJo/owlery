# Review round 1: 1797457420-stopped-pull-request-stage-restart

```iadd
target: 19ca6f455 against origin/release/v0.10.0
```

This is the first round, so no fact is carried from an earlier round. The round carried, and did not re-establish, the build's mutation claims for the units the diff adds (`trail/phases/phase-1.md`, `phase-2.md` and `phase-3.md`), read as claims, and the frame's *Grounding* coordinates G1, G3 and G5 to G13 where no part of this round's reading turned on them. It re-ran the breaks of the seams named under `## Probes`.

Phase 1's `## Not done` item, the arm of a run for the route alone at `apps/desktop/src/daemon/daemon-chain-run.ts:363` whose judgment asks nothing, stands with no case at this target, as it stood at the base. The diff renamed the value that call reads, and its behaviour is unchanged, since `startAfterCreation` turns `routeOnly` into `"route"` alone (`apps/desktop/src/daemon/daemon-chain-start.ts:313`). By the seams row of the plugin's `skills/verify/SKILL.md` *The narrow command still has to be able to fail*, this change removes, moves or narrows no behaviour a case held there, so the gap owes this work no case, and the follow-up `gaps.md` `## Not done` names is the orchestrator's to file.

## Findings

### 1. The screenshot run's scene holds twenty-four work items, and `docs/design.md` and its Korean edition now say twenty-three

```iadd
severity: should
kind: acted-on record
location: `docs/design.md:576`, `docs/design.ko.md:576`, `agentory/threads/1797457420-stopped-pull-request-stage-restart/frame/design.md:148-157`
evidence: executed `git grep -n -F 'twenty-three invented work items' -- docs`, `git grep -n -F '스물세 개가' -- docs`, `awk '/^export const WORK_ITEMS/,/^\];/' apps/desktop/test/screenshots-scene.ts | grep -c '^ *{\? *title:'` (24 at the target, 23 at `77ade5581`); read `apps/desktop/test/screenshots.test.ts:4`, `apps/desktop/test/screenshots-scene.ts:73`
```

Why it matters: the paragraph that opens **`pnpm run screenshots`, run in `apps/desktop`, makes the screenshots.** counts the scene's work items and then names each one. A later change that adds a work item to the scene reads that count and adds one to it. #1100 is one such change, and `frame/plan.md` *Overlap with the release* tells it to keep "the count of the scene's work items that both reach". At the target the paragraph says twenty-three (`docs/design.md:576`) and 스물세 (`docs/design.ko.md:576`). `WORK_ITEMS` holds twenty-four, the command above counts them, and the comment of `apps/desktop/test/screenshots.test.ts:4` says twenty-four. The enumeration after the count also leaves out `HELD`, the work item whose chain rests on its account's usage limit (`apps/desktop/test/screenshots-scene.ts:73`). So the next writer starts one short again.

This work wrote the number. The two `change` operations of `frame/design.md` `## Rule changes` at lines 148-157 move twenty-two to twenty-three. But the frame's own read, `f61859ae9`, already held twenty-three in `WORK_ITEMS`, and this work adds the twenty-fourth. The build wrote the operations as they stand (`trail/phases/phase-3.md`, the paragraph that opens **A frame statement the tree does not hold**). That record calls the difference older than this work item. The difference is older, but the false number at the target is this work's own sentence, and contract rule 19 has the change that rewrites a sentence leave it true. The searches above run on the number's words and are a sample, so a statement of the count in other words would escape them. The three test comments that phase 3 moved to twenty-four are the places the search on `twenty-four` prints, and they already hold.

The fix covers both editions and the frame's operations. In `docs/design.md:576`:

```text
- The app opens on a temporary repository with twenty-three invented work items:
+ The app opens on a temporary repository with twenty-four invented work items:

- so its view offers "Retry pull request" where "Open pull request" would stand, one stands on a branch whose name starts with the hotfix prefix
+ so its view offers "Retry pull request" where "Open pull request" would stand, one holds one commit and its routing and is stored with a chain that rests on its account's usage limit after its first stage, so its view offers "Start now", one stands on a branch whose name starts with the hotfix prefix
```

In `docs/design.ko.md:576`:

```text
- 앱은 지어낸 작업 스물세 개가 있는 임시 저장소에서 열립니다.
+ 앱은 지어낸 작업 스물네 개가 있는 임시 저장소에서 열립니다.

- 화면이 "Open pull request" 자리에 "Retry pull request"를 내놓고, 하나는 이름이 hotfix 접두사로 시작하는 브랜치 위에 있고
+ 화면이 "Open pull request" 자리에 "Retry pull request"를 내놓고, 하나는 커밋 하나와 라우팅을 담고 첫 단계 뒤에 계정의 사용 한도에 걸려 쉬는 체인으로 저장되어 있어 화면이 "Start now"를 내놓고, 하나는 이름이 hotfix 접두사로 시작하는 브랜치 위에 있고
```

The orchestrator's correction row in `frame/plan.md` *Judgments of the run*:

```text
| <date> | Which frame statement this corrects: the two `change` operations of `## Rule changes` whose `to` reads "twenty-three invented work items" and "스물세 개가". In their place: `to: The app opens on a temporary repository with twenty-four invented work items:` and `to: 앱은 지어낸 작업 스물네 개가 있는 임시 저장소에서 열립니다.`, and the enumeration of each edition gains the work item that rests on its account's usage limit. | `WORK_ITEMS` of `apps/desktop/test/screenshots-scene.ts` held twenty-three at `f61859ae9` and holds twenty-four with this work's `RETRYABLE` (round 1, finding 1). | `docs/design.md` *A pull request that changes the window carries its screenshots*; contract rule 19 |
```

```iadd
verdict: fixed 58c9706f2
answer: Both editions of the paragraph in `docs/design.md:576` and `docs/design.ko.md:576` now say twenty-four ("스물네") and their enumeration names the work item resting on its account's usage limit, in the round's paste-ready clauses. The changelog's sentence at `changelog.md:5` now says the chain rests saying that pull request #N carries the inspection at the cleared commit where the pull request stood, or that pull request #N is open where the press opened it, matching `pullRequestCarriesSays` and `pullRequestOpenSays` in `apps/desktop/src/daemon/chain/says.ts`. After the fix commit `58c9706f2`, `git grep -n -F 'twenty-three invented work items' -- docs` and `git grep -n -F '스물세 개가' -- docs` print nothing, a broader `git grep -n -E 'twenty-three|스물세' -- docs` prints nothing, and the `awk` count of `WORK_ITEMS` prints 24; these searches are a sample over the count's words, and a statement of the count in other words was not searched for. `node scripts/documents-check.mjs` exits 0 and `test/tests-reading.test.ts` with `test/themes.test.ts` pass under `node scripts/test-in-electron.mjs`. The frame's `## Rule changes` operations are not written by this pass; their replacement `to` texts and the correction row stand in the scratch file named in the hand-back.
location: `changelog.md:5`
```

## Confirmations

What matched: whether the change does what issue #1374 asks. A chain stopped at a failed pull request stage, at a cleared head whose pull request has not merged, offers "Retry pull request" (`apps/desktop/src/shared/pull-request-retry.ts:25-35`). The press starts a run for that stage alone (`apps/desktop/src/daemon/daemon-chain-start.ts:214-228`, `apps/desktop/src/daemon/chain-turn.ts:236-237`), and that run pushes the head and edits the open pull request's body through `runPullRequest`, which `pullRequestOwed` still owes where the stored pull request was not pushed at the head (`apps/desktop/src/daemon/chain/pull-request.ts:25-29`). The issue's second *Done when* item is the first case of `apps/desktop/test/daemon-pull-request-retry.test.ts`, which refuses `gh pr edit` once and expects `list`, `edit`, `view`, the push to the remote and the rest at the end of the route. Read, and executed against the breaks under `## Probes`.

What matched: whether what worked before still works. `routeOnly` became the value `alone`, which `startAfterCreation` sets to `"route"` where it was true (`apps/desktop/src/daemon/daemon-chain-start.ts:313`), and `stepAct` and `judgedAct` read it where they read `routeOnly` (`apps/desktop/src/daemon/chain-turn.ts:236`, `apps/desktop/src/daemon/daemon-chain-run.ts:363`). "Open pull request" changes only where the new offer stands (`apps/desktop/src/shared/pull-request-offer.ts:41`), and `pressPlan` names an open or a merged stored pull request as before (`apps/desktop/src/daemon/pull-request-press.ts:117`). Read, and executed for the route's arm of the start (the second row of `## Probes`).

What matched: whether the tests protect the change. The seams the diff touches were broken one at a time, and each break of a seam the diff changed failed a case: the mode of the creation's start, the mode of the press's start, and the yield of the offer that opens a pull request. The one break no case fails on is the arm named in the prose above, which no case held at the base either. The window's seams in `column.ts` and `renderer.ts` were read against phase 2's breaks and not broken again, since only the built-app file reaches them. Executed, the breaks under `## Probes`.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` It grew by six lines, the mode's type and its docstring, and still holds the one subject of the chain's run loop.

One subject: `apps/desktop/src/renderer/index.html` It grew by the new control's element and its style rules, and still holds the window's one page with its style.

One subject: `apps/desktop/src/renderer/renderer.ts` It grew by the dispatch of the new control's two answers, and still holds the root's dispatch of the daemon's messages.

One subject: `apps/desktop/test/screenshots-views.ts` It grew by the script of one view and the scroll before another view's press, and still holds the scripts of the screenshot run's views.

The one line `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.0` printed, `unreached export apps/desktop/test/screenshots.ts:12 VIEWS`, names no case: `VIEWS` is read by `shots` in its own file (`apps/desktop/test/screenshots.ts:44`), which the screenshot run and `apps/desktop/test/screenshot-command.test.ts` read. Only its `export` keyword goes unimported, and that keyword stood at the base, so the line stands and owes no removal.

The label phase 3 gives `test:app`, not run, is honest. Phase 3 changed no path under `apps/desktop/src/`, and `docs/testing.md` *The runs of a work item* runs the built-app batch only for a phase that changed what the app is built from. The scroll phase 3 added before the presses of the views `pull-request-offered` and `release` is in the screenshot run's own scripts, and that run passed over all 85 views in phase 3's record.

## Nits

| What differs | Location |
|---|---|
| The changelog says that after a press the chain rests "with the sentence that the pull request carries the cleared commit". Where the press opens the pull request, as after a refused push or create, the sentence is `pullRequestOpenSays`, "Pull request #N is open." (`apps/desktop/src/daemon/chain/says.ts:128-130`), as the third case of `apps/desktop/test/daemon-pull-request-retry.test.ts` expects. | `agentory/threads/1797457420-stopped-pull-request-stage-restart/changelog.md:5` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite as a whole, the repository-wide lint and the typecheck at the target, which this round did not run (contract rule 2); the suite stands `unverified`. | `node scripts/gate.mjs` | the orchestrator, by its broad run |
| The issue's first *Done when* item on the real path, which `frame/plan.md` *Phases* row 2 gives to the orchestrator and `gaps.md` `## Not verified` names as open. | `agentory/threads/1797457420-stopped-pull-request-stage-restart/gaps.md` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| In `apps/desktop`, `judgedAct(..., standing.planning, alone === "route")` edited to `judgedAct(..., standing.planning, false)` at `src/daemon/daemon-chain-run.ts:363`, then `node scripts/test-in-electron.mjs test/chain-judgments-route.test.ts test/chain-orchestrator.test.ts test/chain-route-change.test.ts`, then `node scripts/test-in-electron.mjs test/daemon-creation-issues.test.ts test/chain-turn.test.ts`, then restored | No case failed: 41 passed, then 57 passed. The break of phase 1's claim reproduces, and the arm stands with no case. |
| `routeOnly ? "route" : null` edited to `null` at `src/daemon/daemon-chain-start.ts:313`, then `node scripts/test-in-electron.mjs test/daemon-creation-issues.test.ts test/chain-judgments-route.test.ts`, then restored | 1 failed: "runs no stage after a creation from an issue left to the orchestrator on a picked branch whose own routing holds no `route` block, and rests saying that no judgment is owed". |
| `"pull request"` edited to `null` in the call of `beginChain` at `src/daemon/daemon-chain-start.ts:224`, then `node scripts/test-in-electron.mjs test/daemon-pull-request-retry.test.ts`, then restored | 1 failed: the case opening "starts no stage, no role session and no gh where a commit after the press lapsed the inspection" (S5). |
| The line `if ("commit" in pullRequestRetry(item)) return null;` taken out of `src/shared/pull-request-offer.ts:41`, then `node scripts/test-in-electron.mjs test/pull-request-offer.test.ts test/pull-request-press.test.ts`, then restored | 2 failed: the case of the offer opening "offers nothing where the work item offers its stopped pull request stage again", and the case of the press opening "refuses with the sentence that the work item offers no pull request". |
| `git -C <root> status --porcelain` after the last restore | Printed nothing. |
