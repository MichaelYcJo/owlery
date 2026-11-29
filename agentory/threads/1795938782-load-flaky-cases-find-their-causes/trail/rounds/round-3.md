# Review round 3: 1795938782-load-flaky-cases-find-their-causes

```iadd
target: 0fce07e4, fixes 53681dcb..0fce07e4
```

This is a verifying round. The range `53681dcb..0fce07e4` holds round 2's record (`9103bd09`), the orchestrator's fold of round 2's finding (`5fa77480`), its close (`bcb0ca95`), and a merge of the base, `0fce07e4`, which takes `origin/release/v0.3.0` at `cad8c3c3`: #222 (PR #445, `3ba85fc6`) and #51 (PR #449, `cad8c3c3`). The branch's own commits in the range change records alone: `git log --no-merges -p 53681dcb..0fce07e4 ^origin/release/v0.3.0` prints `5fa77480` (`frame/design.md` and `frame/plan.md`), `bcb0ca95` (`trail/rounds/round-2.md`) and `9103bd09`. The code the round reviews is the merge's resolution, which `git show --remerge-diff --format= 0fce07e4` prints. The text the merge brought in is #222's and #51's, and the round reviews none of it. It holds this work's diff and records against the tree as merged.

The round read these records whole at `0fce07e4`: `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, and `trail/phases/phase-1.md` to `phase-4.md`. No `pr.md` and no `pr.<lang>.md` stand. It read `trail/rounds/round-1.md` and `round-2.md` for their coordinates. No `agentory/parity.json` is declared.

Facts carried and not established again: the order of the creation's steps in `apps/desktop/src/daemon/daemon.ts`, which the round opened at the merged tree (`:1194-1224`) because #51 changed that file; the method of round 1's finding 3, a listing of each hook's closing line in the test files that start the built app, which the round ran again rather than carrying its result; and round 2's reading that the `BuiltApp.start` of `apps/desktop/test/layers.test.ts:122` stands in a fixture file's text, which holds because the release does not change `layers.test.ts`.

## Findings

None.

## Confirmations

```iadd
confirms: round-2#1
```
What holds: the last sentence of *Scope* item 3 (`frame/design.md:49`) now names its members and states no universal: "`machine-dialog.test.ts`'s three `beforeAll` hooks that start the app (`:56`, `:264`, `:368`) take `120_000`, since the start's cleanup now waits `APP_END_MS`." At the merged tree the three hooks still close at `apps/desktop/test/machine-dialog.test.ts:56`, `:264` and `:368` with `120_000`, and the `afterAll` hooks the same item names open at `:58`, `:266` and `:370`, because the release does not change the file. The decision has its row at `frame/plan.md:67`, which names round 1's finding 3 and round 2's finding as its grounds and `skills/implement/orchestration.md` *fold* as what it was judged against. The finding's search, run again, `grep -rn -F "120 s" agentory/threads/1795938782-load-flaky-cases-find-their-causes`, prints round 2's own record and `trail/phases/phase-3.md:5`, phase 3's dated statement of another fact, and no longer `frame/design.md:49`. `grep -rn -F "built-app files give"` over the same directory prints round 2's record alone. `5fa77480` changes only `frame/design.md` and `frame/plan.md`, and `bcb0ca95` only `trail/rounds/round-2.md`. Executed and read.

What matched: the merge's one resolution. `git show --remerge-diff --format= 0fce07e4` prints one hunk, the conflict in the import lines of `apps/desktop/test/approval-line.test.ts:29-31`. The resolution keeps the release's `RouteChoice` in the type import and this branch's `STOP_MS` in the import from `./built-app`. Each is used in the merged file: `RouteChoice` by the release's `createBranched` (`approval-line.test.ts:218`), and `STOP_MS` by this branch's `afterAll` (`:172`). `node scripts/test-in-electron.mjs test/approval-line.test.ts`, from `apps/desktop`, alone, passed 9 of 9, the release's two new cases among them. The type import is not checked by that run, since Vitest strips types, and the typecheck is the broad gate's. Executed and read.

What matched: the merge brings in nothing beside the release. `git diff --name-only cad8c3c3 0fce07e4` lists the same paths as `git diff --name-only aced9dfb bcb0ca95`, the branch's own diff against its merge base. The release and this branch both change `apps/desktop/test/approval-line.test.ts` and `apps/desktop/test/screenshots.test.ts`. `screenshots.test.ts` merged with no conflict, and its `afterAll` keeps this branch's `STOP_MS` (`screenshots.test.ts:1242`). Executed.

What matched: no built-app case the release added or changed awaits the app's start or stop outside this work's bounds. The round read the release's diff of the built-app files it changes: `approval-line.test.ts`, `role-bundle.test.ts`, `screenshots.test.ts` and `screenshots.ts`. `git diff aced9dfb cad8c3c3 -- apps/desktop/test`, searched for an added or removed line with `.stop(`, `stopNow(`, `BuiltApp.start`, `startWithPane`, `untilGone(`, `endNow(`, `beforeAll`, `afterAll`, `beforeEach` or `afterEach`, prints none. Its only matches are three `app.until(..., 20_000)` waits inside cases. The two new cases of `approval-line.test.ts` (`:224` and `:264`) create work items through the second client and start no app. The changed cases of `role-bundle.test.ts` read the bundle's files, and its two cases that start and stop the app moved from `:633` and `:671` to `:655` and `:693` unchanged, under describes of `120_000` (`role-bundle.test.ts:638`, `:690`). The `beforeAll` of `screenshots.test.ts` makes two more work items and waits up to 20 s for each, inside its `240_000` (`:1236`). The hook listing at the merged tree prints every `beforeAll` that starts the app closing at `120_000` or more (`screenshots.test.ts:1236` at `240_000`). `layers.test.ts:137` closes at `60_000`, and its hook starts no app. Every `afterAll` that stops the app closes at `STOP_MS`, 45 s (`test/built-app.ts:27-33`). The exceptions are the three hooks of `daemon-restart.test.ts` (`:115`, `:229`, `:262`), which keep `60_000` as phase 3 judged, and the release does not change that file. Executed and read.

What matched: this work's diff and records against the merged tree. #51 changed `daemon.ts`. The creation's steps there still run `pickedIssue`, `createWorktree`, `recordPicked`, `beginSetup`, `store.addWorkItem`, `readBranch`, `startSetup` and `startSession`, then send `workItemCreated` (`src/daemon/daemon.ts:1194-1224`). The one step #51 adds, `judgeRoute`, comes after that send. So the docstring of `howFar` (`apps/desktop/test/work-item-form.test.ts:100-104`) and Q3 (`frame/questions.md:15`) still claim only what the message tells. `recordPicked` (`daemon.ts:2531-2561`) is not changed by the release. The clause *Grounding* quotes stands at `docs/roadmap.md:103`. The release's `docs/` changes are to `architecture`, `design` and `iadd` in both editions, and to no section this work's records cite. `grep -n -F 'Releases and the tracker' agentory/threads/*/frame/design.md` prints, outside this work item, only the route work item's *Grounding* row, which reads the section. The *Rule changes* of the other frames name `docs/architecture.md`, `docs/architecture.ko.md`, `docs/product.md` and `docs/product.ko.md`, or nothing. Each changelog item still matches the merged tree. The third says the suite "gives each hook that waits for the app to stop the time that holds it", and the listing above holds it with the release's files among them. Executed and read.

What matched: no commit in `origin/release/v0.3.0..0fce07e4` carries another work item's trailer. `git log --format='%(trailers:key=IADD-Routing,valueonly)' origin/release/v0.3.0..HEAD` prints `1795938782-load-flaky-cases-find-their-causes` for 21 commits and `no work item` for the merge `0fce07e4`. That is the value `skills/commit-pr-convention/SKILL.md` gives a commit that belongs to no work item. It is also the value each earlier merge of `release/v0.3.0` into a work item's branch carries in this repository (`git log --all --merges` since 2026-11-20, among them `1f0b1117`, `937151d2` and `de16792a`). Executed.

What matched: `gaps.md` is unchanged in the range, so no row left `## Not verified` or `## Not done`. Its `unverified` labels at `gaps.md:7-8` are still honest: no party ran the typecheck or the suites over the changed files. Read.

One case the merge brought in is no finding of this work. The release's `createBranched` (`approval-line.test.ts:218-222`) waits 15 s for a creation to reach the second client's lists, and then reads the result with a non-null assertion. That is the shape of wait #440 was about, though on a creation with no issue. It is #222's text, and neither this work's diff nor its records claim to cover it. *Not judged* names who weighs it.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the release's 15 s wait for a creation in `createBranched` belongs to #440's class and wants an issue under `docs/roadmap.md` *Releases and the tracker*. The round reviews none of the merged-in text | `apps/desktop/test/approval-line.test.ts:218-222` | the orchestrator |
| The typecheck of the merged tree, the release's `RouteChoice` import beside `STOP_MS` among it, and the `test:unit` and `test:app` suites, labelled `unverified` | `gaps.md:7-8` | the orchestrator's broad gate |
| Whether the 30 s bounds hold in ten broad gates and ten runner runs in a row, and what throttles the background-started app | `frame/questions.md` Q1 and Q2, `gaps.md:9-12` | the orchestrator's broad gates and the pull request's `check` |

## Probes

| Command | Result |
|---|---|
| `git show --remerge-diff --format= 0fce07e4` | one hunk, the conflict in the imports of `approval-line.test.ts`, resolved to `RouteChoice` and `STOP_MS` both |
| `node scripts/test-in-electron.mjs test/approval-line.test.ts`, from `apps/desktop`, alone, the load near 6 before and 11 after, no other test on the machine | exit 0: 9 cases passed in 18.4 s |
| the listing of each `beforeAll` and `afterAll` hook's closing line in the test files that call `BuiltApp.start` or `startWithPane`, from `apps/desktop`, at `0fce07e4` | every hook that starts the app closes at `120_000` or `240_000`; every hook that stops it closes at `STOP_MS`, except `daemon-restart.test.ts`'s three at `60_000` |
| `git diff --name-only cad8c3c3 0fce07e4` against `git diff --name-only aced9dfb bcb0ca95` | the same paths |
| `PYTHONDONTWRITEBYTECODE=1 python3 -B pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.0 --worktree`, before this record | exit 0. It printed that the pull request's state is unknown, that it reads the working tree, and that it did not read the pull request's body. It then printed two lines: git carries no `trail/gate.md` and no `inspection.md`. It printed no notice at a line of `frame/design.md` |
| the same command, and the plugin's `skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.0 --root <the branch worktree> --worktree`, with this record standing | each exit 0, with the same two lines and no line on this record |
