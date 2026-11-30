# Review round 2: 1796009936-the-commits-show-what-the-inspection-reads

```iadd
target: 1a31a283, fixes d3678546..1a31a283
```

A verifying round over round 1's fix pass and the folds around it, with no merge of the base in the range. The range holds these commits: `81130ed5`, the round 1 record; `1e768926`, the frame fold that names the built-app cases by title; `ab77de91`, finding 1; `3b7d16db`, the view `commits`, which no finding names; `cced86eb`, finding 2; `b84d3ed2`, rows of `gaps.md`; `ce96ce6c`, the close blocks; and `1a31a283`, the fold of *Scope* items 15 and 16. The code this round reviews is the diff of that range. The round read `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, `pr.md` and `trail/rounds/round-1.md` whole at `1a31a283`. It carried the coordinates of round 1 and re-established no verdict from it. The phase records were not changed in the range (`git diff --stat d3678546 1a31a283`, executed). The fixes changed nothing in `apps/desktop/src` except the two lines of `ab77de91`. In `apps/desktop/test` they changed the new case of `ab77de91` and the view `commits` of `3b7d16db`, and nothing else.

## Findings

### 1. The screenshot file's head comment still says the view `commits` shows the lapsed view's commits

```iadd
severity: should
location: `apps/desktop/test/screenshots.test.ts:23`
evidence: executed `git grep -n -F "that view's commits" HEAD -- . ':!*/trail/rounds/*'`; read `apps/desktop/test/screenshots.test.ts:884-894`, `docs/design.md:538`
regression: round-1
```

Why it matters: `3b7d16db` made the view `commits` the inbox's preview of the lapsed work item (`apps/desktop/test/screenshots.test.ts:884-894`). In the same commit it rewrote the list of views in both editions of `docs/design.md`, from "that view's commits" to "that work item's commits in the inbox's preview". The head comment of the screenshot file copies that list, and its line 23 still reads "view of the lapsed one, that view's commits". That copy now says the shot is of the lapsed view's right column, which is the drawing the commit moved away from. `frame/design.md` *Scope* item 15, as `1a31a283` folds it, says the view is the inbox's preview of the lapsed work item, opened after its view. The fix rewrote the wait and both editions of the design document, and it left the comment that copies their list. Contract rule 19 has a change correct every statement of the fact it moves. The search above printed this one line outside the round records. It reads one wording, so it is a sample. The comment at `:150-153` ("the commit that lapsed it, which the view "commits" scrolls to") still holds, since the view scrolls the preview to its commits.

```ts
// apps/desktop/test/screenshots.test.ts:23
// view of the lapsed one, that work item's commits in the inbox's preview, the views of the three made on a route, the view of the one judged direct, the view of the one whose frame stage failed, the view of the one whose branch took another work item's commit, the view of the one whose setup failed, a work item's menu, the view of the work item at
```

```iadd
verdict: fixed 0dc3910d
answer: Line 23 of the head comment of `test/screenshots.test.ts` now says "that work item's commits in the inbox's preview", the words `3b7d16db` gave the same list in both editions of `docs/design.md`. The finding's search, `git grep -n -F "that view's commits" HEAD -- . ':!*/trail/rounds/*'`, run again at `6da32afe`, prints nothing (exit 1).
```

### 2. The closing memo gives a closed lid as the reason the screenshot file's listing cases did not run, though phase 3 ran them with the lid closed

```iadd
severity: should
location: `agentory/threads/1796009936-the-commits-show-what-the-inspection-reads/gaps.md:21`
evidence: read `agentory/threads/1796009936-the-commits-show-what-the-inspection-reads/gaps.md:21`, `agentory/threads/1796009936-the-commits-show-what-the-inspection-reads/trail/phases/phase-3.md:38`
regression: round-1
```

Why it matters: the row `b84d3ed2` added names two runs. The first is `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/screenshots.test.ts` alone. The second is the screenshot run. The row says "The Mac's lid was closed (...), so neither ran". `trail/phases/phase-3.md:38` ran the first command with the lid closed: it passed 7 cases and skipped 1. That line explains why. Without `OWLERY_SCREENSHOTS` the file's cases read `test/screenshots.ts` and start no app, so #496 does not reach them. The orchestrator reads this row to choose what waits for the display. As written, it holds back a run that the lid does not block, and it teaches the next pass that the lid blocks that run. The fix pass's commits added the row. `frame/plan.md` phase 3's *Verified by* gives that file its own command apart from the screenshot run, and the row joined the two under one reason. This round did not run the file (*Not judged*).

```text
gaps.md:21
  to: | Round 1's fix pass: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/screenshots.test.ts` alone, in `apps/desktop`, which phase 3's *Verified by* cell owes for the changed view `commits`, and which the pass did not run; the lid does not stop it, since without `OWLERY_SCREENSHOTS` it starts no app (`trail/phases/phase-3.md:38`). The screenshot run, whose wait that view now holds: the inbox's preview of the lapsed work item, with its commits' marks. The Mac's lid was closed (`ioreg` read `AppleClamshellState` `Yes`, #496), so the screenshot run did not run | the orchestrator; the screenshot run alone on the machine with the display on |
```

```iadd
verdict: fixed 6da32afe
answer: The row is split in two, in the pass's own words. The pass ran `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/screenshots.test.ts` alone in `apps/desktop` at `0dc3910d`, with the lid closed, under the machine's lock and `caffeinate -s -i`: 7 passed, 1 skipped, exit 0. So the row of that run is closed with that result, beside the reason a closed lid does not stop it (`trail/phases/phase-3.md:38`). The screenshot run stays open on a row of its own, for the orchestrator with the display on. `agentic unverified` reads the memo with 16 open rows and 1 closed and nothing unreadable.
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: `apps/desktop/src/daemon/worktrees.ts:1467-1468` puts `child.stdin?.on("error", () => {})` before `end`, under the comment `worktree-setup.ts#gitWith` holds. The case at `apps/desktop/test/worktrees.test.ts:1764-1772` is the round's. Executed in the round's clone at `1a31a283`, both cases of `commitsNamed` passed (2 of 2 run, 126 skipped). With the listener's line removed in the clone, the new case's own `expect` stayed green. Vitest then failed the run with exit 1 on `Uncaught Exception: Error: write EPIPE`, which it attributes to that case. So the case is red on the guard it names, as the close claims. The case left no `owlery-no-repository-*` folder in the temporary folder.

```iadd
confirms: round-1#2
```
What holds: the finding's search, run again at `1a31a283`, prints no line of `gaps.md` or `frame/design.md`. It prints the three dated lines round 1 left standing (`frame/plan.md:61`, `trail/phases/phase-1.md:5` and `:13`), and lines of `trail/rounds/round-1.md` that quote the old coordinates. `gaps.md:7` (`cced86eb`) and `frame/design.md:48`, `:59`, `:79`, `:80` and `:85` (`1e768926`) name the cases by the words their titles open with. Each of the four titles stands once in `apps/desktop/test/approval-line.test.ts` (`git grep -c -F` of each, executed). `gaps.md:8` says "those two cases" and names no line.

What matched: `3b7d16db`, read as a change of its own, answers round 1's *Not judged* row on the shots of `lapsed` and `commits`. The view now opens the lapsed work item's view and then the inbox (`screenshots.test.ts:887`). `renderer.ts#openList` (`apps/desktop/src/renderer/renderer.ts:373-380`) selects the work item whose view was left, so the preview shows the lapsed work item. The wait reads its title and the marks under `#inbox-preview-detail` (`screenshots.test.ts:891`), so a preview of another work item stops the run at its bound. `shared.ts#detail` (`:435`) lists the same commits for the preview as for the view, since its `take` names the step's press and not a count. Only the views `inbox` and `commits` press `#nav-inbox` (`screenshots.test.ts:830`, `:887`), and `inbox` waits for the preview of "Fix the login redirect". So no other shot holds that page. The listing and its count did not change, because `VIEWS` changed only in its docstring. `changelog.md:10`, both editions of `docs/design.md` at `:538` and `:543`, and *Scope* items 15 and 16 (`1a31a283`) say what the view now shows. `node scripts/documents-check.mjs` and `node scripts/test-in-electron.mjs test/themes.test.ts` passed in the clone at `1a31a283` (executed: "8 documents, each with its Korean twin"; 17 of 17).

What matched: the fix pass's reading of `apps/desktop/test/work-item-form.test.ts:272` holds. The case that expects "No inspection yet" (`:248`) creates its work item before the file puts its repository on the chain, which happens at `:359-361`. On a repository off the chain, `view.ts#routeFields` gives `shown: false` (`:4250`, `answered.owl`). `routeOf` then gives no route (`:4255`), and `renderer.ts:1944` sends none. `untakenSays` then gives null, and the place stays `none` (read; the case itself runs in `test:app`).

## Not judged

| What | Location | Who answers |
|---|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/screenshots.test.ts` alone at `1a31a283`. This round's attempt to run it was refused by the session's permission check, so it is read only. The listing cases read `VIEWS`, which `3b7d16db` did not change | `apps/desktop/test/screenshots.test.ts:612-615` | the orchestrator |
| The screenshot run's wait of the view `commits` in the inbox's preview, and the shot itself read against `docs/design.md` rows *The inspection's place* and *A row of a list of records* | `apps/desktop/test/screenshots.test.ts:884-894`; `gaps.md:16-18`, `:21` | the orchestrator, alone on the machine with the display on, then a later round that reads the shots |
| The changed built-app cases of `test/approval-line.test.ts`, green and red, and `OWLERY_BACKGROUND=1 pnpm run test:app` (#496) | `gaps.md:7-9`, `:11-13`, `:19` | the orchestrator, alone on the machine with the display on |
| The whole suite, the repository's typecheck and the broad gate, `unverified` here (contract rule 2) | `gaps.md:22` | the orchestrator, at the broad gate |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/worktrees.test.ts -t "commitsNamed\|throws git's words where git refuses the folder\|gives each name the commit it names"` in the round's clone at `1a31a283`, with the branch worktree's `node_modules` linked in, under the machine's lock and `caffeinate -s -i` | 2 passed, 126 skipped, exit 0 |
| The same file with `-t "throws git's words where git refuses the folder"`, after deleting the line `child.stdin?.on("error", () => {});` from the clone's `apps/desktop/src/daemon/worktrees.ts` with the edit tool; the clone's file was restored with `git checkout` after the run | 1 passed, 127 skipped, `Errors 1 error`: `Uncaught Exception`, `Error: write EPIPE`, attributed to the new case; exit 1 |
| `node scripts/documents-check.mjs` from the clone's top, and `node scripts/test-in-electron.mjs test/themes.test.ts` in its `apps/desktop`, at `1a31a283`, under the lock | "The documents' leg passed: 8 documents, each with its Korean twin.", exit 0; 17 of 17 passed, exit 0 |
