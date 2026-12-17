# Review round 1: 1797483330-the-inspection-sheet-scrolls-sideways-at-least-width

```iadd
target: ff455abf7 against origin/release/v0.10.1
```

This round reviews the branch at `ff455abf7` against its merge base `59a1f079e` with `origin/release/v0.10.1`. The base has since taken #1383 and #1395 (`9bb0bb975`). Their diff touches no file this branch changes (executed: `git diff --stat 59a1f079e origin/release/v0.10.1`), so this round reads no merge. It is the first round, so it carries no fact from an earlier round.

Commands the spawn prompt named, run at the target from `<root>`:

- `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.1` printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines. It named no file, so this record has no `One subject:` line.
- `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.1` printed no line and exited 0. It named no case, so no case needs a judgment here.

## Findings

### 1. No case can fail where a time of under a minute is left free to wrap, so the rule that a time wraps only between its hours and its minutes is held only for times of hours

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/src/renderer/sheet.ts:209`, `apps/desktop/test/inspection-sheet-view.test.ts:389`
evidence: executed `git grep -n -e "endedAt" -e 'wide("' -- apps/desktop/test/inspection-sheet-view.test.ts apps/desktop/test/chain-roles.ts`; read `apps/desktop/src/renderer/sheet.ts:206`, `apps/desktop/src/shared/inspection-sheet.ts:196`, `apps/desktop/src/renderer/index.html:556`
```

Why it matters: the acceptance row *What wraps* of `frame/design.md`, and the sentence the diff writes into `docs/design.md` *Components and their states*, say that a time wraps only between its hours and its minutes. `spanWords` (`apps/desktop/src/shared/inspection-sheet.ts:196`) writes four forms: `under 1 min`, `4 min`, `1 h` and `1 h 12 min`. `timeCell` (`apps/desktop/src/renderer/sheet.ts:206`) keeps a form of hours on one line through its first regular-expression branch. Every other form goes through the line `if (parts === null) cell.append(part("whole", time ?? ""));` at `:209`, and only the span made there keeps `under 1 min` from wrapping at its spaces. The style rule `#back .stage .time .whole { white-space: nowrap; }` at `apps/desktop/src/renderer/index.html:556` reads that span.

`trail/phases/phase-1.md` claims that the mutant `cell.append(time ?? "")` of that line timed out waiting for the machine's slots and has no verdict, and `gaps.md` hands its verdict to this round. Reading settles it: the mutant survives. The search above lists every stage time the file's ledger holds. Each `chainEntry` stage lasts 4 minutes (`apps/desktop/test/chain-roles.ts:242`), and the case's own entries last 72, 130 and 4 minutes (`apps/desktop/test/inspection-sheet-view.test.ts:390` to `:392`). So the sheet holds no `under 1 min`. A `4 min` cell left as bare text cannot wrap either. The grid never sets the time column narrower than its widest unbreakable piece. That piece is the span `12 min` or `10 min`, which is wider than `4 min` in the tabular figures of `--font-fact`. Under the mutant, a quick stage's `under 1 min` breaks after `under` once the column narrows. That is the shape the build's own red break of the `.whole` rule showed: with the time's spans free to wrap, a time did break at the least width. The release would ship this behaviour of the new code with nothing to catch it if a later edit drops the span.

The fix adds a stage of under a minute to the case's ledger. The change has a cost: `under 1 min` becomes the time column's widest unbreakable piece, wider than `12 min`. So the fix pass reads the case's result in every theme for the sheet's width as well as for the time's breaks. If the sheet then passes its box, that is a defect of the layout at the least width. It is not a reason to leave the stage out.

```ts
    // Four more stages of the cleared work item's chain, written to the ledger as its other stages are: the widest cells the sheet draws, and a time of under a minute.
    const entries = [
      wide("fix-pass", 2, { model: "claude-sonnet-4-5-20250929", stopped: "daemon", account: { id: 1, name: "Work" }, session: "s-wide-1", windows }, 72, 12.34),
      wide("round", 3, { model: "claude-opus-4-1-20250805", stopped: "limit", account: { id: 1, name: "Work" }, session: "s-wide-2", windows }, 130, null),
      wide("round", 4, {}, 4, 0.28),
      wide("round", 5, {}, 0.5, 0.28),
    ];
```

The comment at `apps/desktop/test/inspection-sheet-view.test.ts:382` says "Three more stages" and changes with the list, as the snippet shows. The case's title at `:381` names "a time of hours and minutes" and should also name "a time under a minute". Its assertion `expect(read.count).toBeGreaterThanOrEqual(8)` still holds with one more line. The case is shown red against the mutant above with `agentic mutate`.

```iadd
verdict: fixed 6517a2ff7baa08d0f6ba1d4d05276f40757f1b07
answer: The case's ledger now holds a stage of half a minute (`wide("round", 5, {}, 0.5, 0.28)`), and its comment and title name the time under a minute. Run again in `apps/desktop`, `node scripts/test-in-electron.mjs test/inspection-sheet-view.test.ts` passed 7 of 7, so the sheet's width and the breaks of models, times and amounts hold in every theme and appearance with `under 1 min` as the time column's widest piece. Shown red with `agentic mutate src/renderer/sheet.ts --replace 'if (parts === null) cell.append(part("whole", time ?? ""));' 'if (parts === null) cell.append(time ?? "");' --tests "node scripts/test-in-electron.mjs test/inspection-sheet-view.test.ts -t least"`, which printed "red: the cases failed against the mutation (exit 1)"; the failing line is the case's `times` list in each theme, "1 " where the unspanned `under 1 min` breaks before `min`. No mutant of the fix survived. The read of the range, `agentic range agentory/threads/1797483330-the-inspection-sheet-scrolls-sideways-at-least-width --from ff455abf7 --out <scratch>/fix-1/range.txt` at 6517a2ff7, printed 131 lines and was read in full: it holds the one test hunk and the records. Statements it leaves standing: `trail/phases/phase-1.md` says no run showed whether any time of the case needed a break, which is true of its own commit and stays; HEAD's case now holds the under-a-minute time and the mutant is red. The first row of `gaps.md` stays as it reads: the screenshot run was not taken again by this pass, and its third row, which handed this mutant's verdict to the proofer, is answered by this close. The `Fast checks` key is absent from `agentory/config.json`.
```

## Confirmations

What matched: the change does what the issue asks. At `LEAST_WIDTH` the sheet's stage lines hold six columns (`apps/desktop/src/shared/inspection-sheet.ts:43`, `apps/desktop/src/renderer/sheet.ts:227` to `:234`, `apps/desktop/src/renderer/index.html:539`). The token counts move to a sentence of the second row (`apps/desktop/src/renderer/view/inspection.ts:108`). A new case of the `app` layer reads `scrollWidth` against `clientWidth` of `#back`, and each cell's right edge against the sheet's edge, in every pair of `THEMES` and `APPEARANCES` with the window at `LEAST_WIDTH` (`apps/desktop/test/inspection-sheet-view.test.ts:381` to `:461`). This answers both items of the issue's *Done when*. Read, and confirmed by sight: in `screenshots/register-dark-picked.png` round 1's line shows the six captions and the sentence of tokens in its second row.

What matched: what worked before still works. The pull request body still writes its table from `STAGE_COLUMNS` (`apps/desktop/src/daemon/github.ts:548`, `:584`), which the diff leaves at eight words, and `apps/desktop/test/pull-request-sections.test.ts:36` still pins its header. The sheet still shows each stage's tokens, so `docs/product.md` item 3 ("each with its cost, its tokens and its time") holds. A cell's `textContent` is unchanged for the time (its spans join to the string `spanWords` writes), the cost and the limit used. So the existing cases that read `.time`, `.cost` and `.limit-used` and the screenshot run's step for the finished view read what they read before. The screenshot step for the picked view (`apps/desktop/test/screenshots-views.ts:258`) waits for the sentence's new order. Read.

What matched: the tests protect the change at the seams the diff touches, except the one branch of finding 1. The seams are the style of `index.html` against the cells `sheet.ts` draws, and `stageFacts` against the second row. The phase record's mutation runs hold them (three red breaks of the style, two red mutants of the sentence, and the red break that puts the body's eight captions on the sheet). This round read those runs as claims and read the two survivors. The grid's tracks raised from five to six add an empty track and one gap of 12 points. The limit used's right edge still meets its caption's (the *The line's columns* row), so that survivor changes no promise. `overflow-wrap: anywhere` on `.time` is equivalent, because `white-space: nowrap` on each `.whole` span stops every wrap inside it. Read.

The phase record runs the 242 files the listing names, reports the two files that failed in that run and passed alone, and claims no pass of the whole suite. The suite stays `unverified` until the orchestrator's broad run. The screenshot run of the plan's *Verified by* cell ended at the 300-second limit of its case under the machine's load, and the record says so. The six views of the sheet stand in Night watch's dark and light and in Register's dark appearance, which is the set `docs/design.md` *A pull request that changes the window carries its screenshots* asks for. Only `register-light-came-back-sheet.png` is missing. `gaps.md` hands the clean run to the orchestrator.

## Nits

| What differs | Location |
|---|---|
| The plan's *Verified by* cell gives `pnpm --filter @owlery/desktop run screenshots` to phase 1, the build, and the row of `gaps.md` that holds its clean exit names the orchestrator as its party. | `agentory/threads/1797483330-the-inspection-sheet-scrolls-sideways-at-least-width/gaps.md` *Not verified* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the six-column line, with the counts in the second row, reads as the owner wants in the committed screenshots. | `frame/questions.md` Q1 | the owner |
| Whether the sheet stays within its box when a person zooms in at the least width. The window's View menu (`apps/desktop/src/main/menu.ts:83`, the `viewMenu` role) offers Zoom In, which narrows the page's width in CSS pixels below 1,230. The issue and the frame name no zoom, and this round ran no zoomed window. | `apps/desktop/src/main/menu.ts:83` | the orchestrator, who files an issue if the zoomed sheet should hold |
| The whole suite, the lint and the typecheck at the target: `unverified`. | `node scripts/gate.mjs` | the orchestrator's broad run |
| Whether the screenshot run exits 0 at the target and writes `register-light-came-back-sheet.png`. | `gaps.md` *Not verified*, the first row | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.1`, from `<root>` | exit 0; no file grew past the guide |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.1`, from `<root>` | exit 0; no line printed |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/inspection-sheet-view.test.ts -t "holds the sheet within its box"` in `<scratch>/clone/apps/desktop`, where `<scratch>` is this round's scratch directory, with `#back .stage .time .whole { white-space: nowrap; }` emptied | stopped by this round while the launcher still waited for the machine's slots, before vitest started; no result. The phase record's mutation run already holds this break red, so the round did not run it again. |
| `git grep -n -e "endedAt" -e 'wide("' -- apps/desktop/test/inspection-sheet-view.test.ts apps/desktop/test/chain-roles.ts`, from `<root>` | five lines: `chainEntry`'s 4 minutes and the case's 72, 130 and 4 minutes; no stage of under a minute (finding 1) |
