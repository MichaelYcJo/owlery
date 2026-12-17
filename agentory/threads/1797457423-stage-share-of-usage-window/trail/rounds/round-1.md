# Review round 1: 1797457423-stage-share-of-usage-window

```iadd
target: ce6624cb3 against origin/release/v0.10.0
```

This is the first round, so no fact is carried from an earlier round. The round read issue #1101 through `gh issue view`, the diff `origin/release/v0.10.0...ce6624cb3` and the code it calls, then the frame, `gaps.md`, `changelog.md` and the three phase records.

## Findings

### 1. The policy row that lists a stage's columns still ends them at its cost, and says nothing of the wrap the new grid gives

```iadd
severity: should
kind: unforeseen defect
location: `docs/design.md:464`, `docs/design.ko.md:464`, `agentory/threads/1797457423-stage-share-of-usage-window/frame/design.md:91`
evidence: executed `git grep -n -o "A stage stands as its name.\{0,160\}" ce6624cb3 -- docs` and `git grep -n -i "cache read and written\|tokens in and out\|Cache read / written" ce6624cb3 -- docs`; read `apps/desktop/src/renderer/index.html:533-555`, `apps/desktop/src/shared/inspection-sheet.ts:40`
```

Why it matters: `docs/design.md` *Components and their states* states the stage's line twice. The change rewrote the row of the inspection sheet, which now says "A stage's line holds a column "Limit used" after its cost". The row "A row of a list of records" at `docs/design.md:464` was left as it stood: "A stage stands as its name, its model, how it ended, its time, its tokens in and out, its cache read and written and its cost, each in a column that stands at one place down the whole sheet". `docs/design.ko.md:464` says the same. `STAGE_COLUMNS` now holds eight columns (`apps/desktop/src/shared/inspection-sheet.ts:40`). A later agent that builds or reviews a stage's line from row 464 reads seven columns, and the two rows of one document contradict each other. The frame's `## Rule changes` holds operations on the row of the sheet and none on row 464, so the build followed the frame there.

The same row is also the place the shots of a stage's line are read against (`docs/design.md` *A pull request that changes the window carries its screenshots*: "Its review reads the screenshots against this document"). The grid now lets the cost's word "converted", the limit used and the stage's name wrap where the sheet is narrow, and a cost never wrapped before (`index.html:554-555` took `.cost` out of the rule with `white-space: nowrap`). That rule stands only in the comment at `index.html:533` and in `changelog.md`. Phase 3's record says that the row "says nothing of a wrap, so the round reads these against that row", which leaves the shots' reader no rule to read the wrap against.

The two searches found the sentence only at line 464 of each edition. A search on words is a sample: a statement of the columns in other words could escape it, and the fix pass owes any it finds.

```markdown
docs/design.md, row "A row of a list of records", in place of the sentence that opens "A stage stands as its name":

A stage stands as its name, its model, how it ended, its time, its tokens in and out, its cache read and written, its cost and the limit it used, each in a column that stands at one place down the whole sheet, under the columns' words in the caption's ink. Where the sheet is too narrow for every cell on one line, a column's words, the cost's word "converted", the limit used and the stage's name wrap at their spaces, and a model, a time and a count never wrap.

docs/design.ko.md, the same row, in place of the sentence that opens "단계는 이름, 모델":

단계는 이름, 모델, 어떻게 끝났는지, 걸린 시간, 들어가고 나온 토큰, 캐시에서 읽고 쓴 토큰, 비용, 쓴 한도로 서고, 각 칸은 시트 전체에서 한 자리에 서는 열에 놓이며, 열의 이름은 캡션의 잉크로 그 위에 옵니다. 시트가 모든 칸을 한 줄에 두기에 좁으면 열의 이름, 비용의 낱말 "converted", 쓴 한도, 단계의 이름이 띄어쓰기에서 줄을 바꾸고, 모델, 시간, 수는 줄을 바꾸지 않습니다.

frame/design.md `## Rule changes`: the orchestrator adds the matching `change` operation for each edition by a correction row, so the frame states what the tree holds.
```

```iadd
verdict: fixed 6252a2430
answer: Wrote the frame's two `change` operations for the row "A row of a list of records" into `docs/design.md:464` and `docs/design.ko.md:464`, each `to` exactly, each `from` matching once, and changed nothing else of the docs. The row now lists the limit used after the cost in each edition and states the wrap. Ran the evidence's two searches again at HEAD: the English sentence prints at `docs/design.md:464` alone, which now holds the new words, and the Korean sentence prints at `docs/design.ko.md:464` alone, the same. The word search for the columns prints `apps/desktop/src/shared/inspection-sheet.ts:40`, the eight columns of `STAGE_COLUMNS`, which stands as it should. `changelog.md`, the comments of `apps/desktop/src/renderer/index.html` and the rest of `docs` hold no other statement that the columns end at the cost, read by a search on "Cost" and on the columns' words and by reading the sheet's row of `docs/design.md`. `node scripts/documents-check.mjs` passed.
```

## Confirmations

What matched: whether the change does what the issue asks. A headless stage's entry keeps each window's first and last used share with its reset time (`apps/desktop/src/daemon/stage-windows.ts:27-43`, called at `apps/desktop/src/daemon/daemon-role-sessions.ts:660`), and the sheet shows the rise beside the cost in the window and in the body's table (`apps/desktop/src/shared/inspection-sheet.ts:210-217`, `apps/desktop/src/renderer/sheet.ts:227`, `apps/desktop/src/daemon/github.ts:546`). The issue's "stale or absent" is read as the frame reads it: a value with no share or no reset time is not used, a window that reset during the stage or whose share fell has no item, and a stage with no usable value keeps `windows: null` and an empty cell. The values come from the stage's own session, so none is older than the stage. Read.

What matched: whether what worked before still works. A ledger line without `windows` reads as null (`apps/desktop/src/daemon/ledger.ts:75`), the gate's, a pane's stage's and a cut stage's writers are unchanged and name no field, the account store still takes every `limit` event (`daemon-role-sessions.ts:402`), and the pull request check reads the body's markers and does not compose the table again. Read.

What matched: whether the tests protect the change. Each seam the diff touches has a break the build claims and that names the seam's own text: the keeping of a value and the write into the entry (phase 1, under `test/daemon-role-sessions-ledger.test.ts`), the body's cell and sentence (phase 2, under `test/pull-request-sections.test.ts`), the window's cell, sentence, eighth column and face (phase 2, under the app-layer case of `test/inspection-sheet-view.test.ts`). Each claim's test runs the modules on both sides of its seam, so reading settles it and the round ran no break again. Read.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.0` printed two files, each judged below.

One subject: `apps/desktop/src/renderer/index.html` is the window's page, its markup and its style with no logic, listed in `EXCEPTIONS` of `scripts/file-sizes.mjs` for that reason, and the change adds one rule line of the sheet's style to it.

One subject: `apps/desktop/test/screenshots-views.ts` holds how the screenshot run brings each view to the front and waits for it, and the change adds one list of the cells the view `finished` waits for.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.0` printed no line, so no case is a candidate to judge.

The crafter left three things for this round:

- The "under 1%" line, the inspection's line, the gate's empty cell and the sentence under the sums stand below the fold in the views `finished` and `picked`. This is no finding. The `docs/design.md` paragraph already named parts below the fold, such as the gate's empty model cell, and S12's run is the screenshot run, whose wait in the view `finished` holds each of those parts (`apps/desktop/test/screenshots-views.ts:252`). Only round 1's line shows in either view, so no choice of `FINISHED_RISES` brings both a whole percent and "under 1%" into one picture under the scene's one weekly window. The `gaps.md` *Not done* row says so and names the orchestrator.
- The wraps break no rule of the docs, because no row of `docs/design.md` says how a stage's line gives way. Finding 1 asks that the row state it. The name "Fix pass on round 1" breaking with "1" alone is not new: phase 2 measured the name's column at about 36 px in Register before the change, and the base grid `minmax(0, 1fr) repeat(6, max-content)` gave the name only what six unwrapped columns left. The new grid gives the name at least its widest word.
- G10's coordinate of `chainEntry` is a nit, below. The function stood in `apps/desktop/test/chain-roles.ts` at `65f461e14` too, and no choice of the build turned on it.

The phase records claim no pass of the whole suite. Each names its narrow set and its runs, so no record reads as a broad gate that passed. The broad gate is the orchestrator's.

## Nits

| What differs | Location |
|---|---|
| G10 says the run builds the finished work item's entries with `chainEntry` of `apps/desktop/test/screenshots-scene.ts`. The function stood in `apps/desktop/test/chain-roles.ts` at the commit G10 is dated to, and still does. | `agentory/threads/1797457423-stage-share-of-usage-window/frame/design.md:36` |
| Row 10 of *Alternatives considered* names "the seventh column". The column the build added is the eighth, as the comment at `apps/desktop/src/renderer/index.html:533` and phase 2's record say. | `agentory/threads/1797457423-stage-share-of-usage-window/frame/plan.md:43` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether Claude Code hands over a new `rate_limit_event` within one session when the used share moves. A stage whose session handed over one value reads "under 1%" on that premise alone (G3, Q2), and no run has moved a window during a session. A stage that spent a whole percent would read "under 1%" if the CLI hands over a value only when the status changes. | `apps/desktop/src/daemon/stage-windows.ts:27`, `agentory/threads/1797457423-stage-share-of-usage-window/frame/questions.md` Q2 | the orchestrator, through phase 1's run on the real path and the ledger's lines after it |
| Whether a session under an API key hands over no value with a used share and a reset time. The new paragraph of `docs/architecture.md` *Reading usage limits* states it, and the code takes any value the session hands over, whatever the account's `keyed` mark says. No run or case shows the CLI's stream under an API key. | `docs/architecture.md:194`, `apps/desktop/src/daemon/daemon-role-sessions.ts:400` | the orchestrator |
| Whether the sheet scrolls sideways at the window's least width of 1,230 points. `changelog.md` says that nothing of the sheet scrolls sideways. The case that checks it runs at the window's test size, and `#back` takes `overflow-y: auto`, so a grid wider than the sheet scrolls. | `agentory/threads/1797457423-stage-share-of-usage-window/changelog.md:7`, `apps/desktop/test/inspection-sheet-view.test.ts:324` | the orchestrator |
| The whole suite, the repository-wide lint and the typecheck, which no agent runs (contract rule 2). | the broad gate | the orchestrator |

## Probes

| Command | Result |
|---|---|
