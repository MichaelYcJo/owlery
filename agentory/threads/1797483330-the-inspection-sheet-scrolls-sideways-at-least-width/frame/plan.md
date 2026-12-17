# Implementation Plan: the inspection sheet scrolls sideways at the window's least width (#1408)

## Technical context

The tree as read at `59a1f079e`.

- `apps/desktop/src/renderer/sheet.ts`: draws each stage's line and its captions. What produces the overflow is `frame/design.md` *Grounding*, the paragraph opening **What produces the symptom**.
- `apps/desktop/src/renderer/index.html`: the sheet's style, the grid of the chain and the rules that keep cells on one line.
- `apps/desktop/src/renderer/view/inspection.ts`: the second row's sentences (*Grounding*, *Structural assumptions*, the fourth item).
- `apps/desktop/src/shared/inspection-sheet.ts`: `STAGE_COLUMNS`, which the pull request body also reads (*Grounding*, *Structural assumptions*, the third item).
- `apps/desktop/test/inspection-sheet-view.test.ts`: the `app`-layer cases of the sheet, the one that already reads its width at the app's own size among them (*Grounding*, *Structural assumptions*, the second item). Putting the window at the least width is the first item of the same list.
- `docs/design.md` and `docs/design.ko.md` *Components and their states*: the row the rule changes edit.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The stage rows stand within the sheet's box at the least width, the first answer of the issue's *Done when* | A line with wider cells than the case holds could still pass the box; the rule of `frame/design.md` `## Rule changes` bounds each cell by its longest word, and the case holds the widest forms the code writes. | chosen: at the least width, which a start in the background keeps and to which a person may narrow the window, the cost and the limit used are what the sheet exists to show, and they stand in its last columns. The tree's own case already holds the sheet with no sideways scroll at the app's own size (*Grounding*, *Structural assumptions*), so the window's intent is a sheet within its box. |
| `docs/design.md` states that the sheet scrolls sideways at the least width, and how a person reaches the hidden cells, the issue's second answer | At the least width the cost and the limit used stand out of sight on every line. A mouse with no sideways wheel reaches them only by a scroll bar macOS hides until a scroll, and a person who does not scroll reads a sheet with no cost. The probe shows the same overflow at the app's own size with a full model id (*Grounding*, the table of the probe), so the scroll would not stay a case of the least width. | rejected |
| The tokens cell and the cache cell leave the line for one sentence of the second row (H1), and the line holds six columns (H2), at every width | A person who compared token counts down a column now reads them line by line. The cost, which sums them in dollars, and the limit used stay columns. | chosen: the counts are whole and have no bound (*Grounding*, **What produces the symptom**), so only a cell that wraps holds them, and the second row already says a stage's facts as wrapped sentences. The probe's six columns stand within the box in every theme, appearance and set of cells, with and without a vertical scroll bar. |
| Eight columns, each count pair wrapping at its spaces, with the gap narrowed to `--space-4` | The probe still passes the box with real-sized counts: 478 in 456 in Night watch and Desk, 508 in 456 in Register. Seven gaps cost 56 points at the narrower step, and each count column stays as wide as its longest count. | rejected |
| Eight columns with counts written short, as "8.4M" | Even at the width of a wrapped count pair (41 to 65 points per count column in the probe) the eight columns pass the box in every theme, and the short form changes the precision the pull request body's table shares (`tokenWords`). | rejected |
| Two rows of four columns for each stage's line | Register passes the box with counts of 31 million (490 in 456), and each stage then takes three rows with its second row of sentences. | rejected |
| Eight columns where the sheet holds them, six below a width the style names | Two forms of one part, which `docs/design.md` *Principles* item 8 allows only where both are stated. The eight-column form passes the box at the app's own size with a full model id in every theme (820 in 681 in the probe's page, beyond its margin), so a width chosen from one set of cells fails with another. The owner may still prefer it: `frame/questions.md` Q1 offers it. | rejected |
| Keep the eight cells and give the sheet more room by narrowing the sidebar or the right column | It moves the width at which the overflow starts and leaves it in place at the app's own size; it changes every view of the window, and #1216 holds it in "backlog: later". | rejected |
| Replace the chain's shared grid of columns with blocks of label and value for each stage | A person reads the cost and the limit used down the sheet by their column; blocks set each stage's facts apart and lose that. | rejected |
| Keep the chain's shared grid, with each list of stages set in its columns | The premise that keeps it is that six columns fit the box: the probe shows the six-column line within the box at 456 and 471 points with the widest cells it drew. | chosen: the grid sets each column at one place down the whole sheet, which `docs/design.md` *Components and their states* states, and only the cells it holds change. |
| A model wraps only after a hyphen, and a time only between its hours and its minutes | A model id breaks across two lines in the narrowest sheets, as `claude-sonnet-` above `4-5-20250929`. | chosen: with both kept whole, the six columns pass the box with a full model id in every theme (546 and 569 in 471 in the probe); with both wrapping, every set stands within it. |
| The pull request body's table keeps its eight columns and its text | none known: GitHub's page draws the table at its own width, and no reader of the body changes. | chosen: the issue reports the window, and `apps/desktop/test/pull-request-sections.test.ts` pins the body's header as it stands. |
| A further place outside the policy root that states, cites or reads the stage's eight columns, beyond the places `frame/design.md` *Grounding* lists from its search | A place the build does not meet keeps saying that the window draws eight columns. | left to the build: the search is a sample, so each further place the build meets is the build's to change or keep. The proofer reads what the build took in `trail/phases/phase-1.md` under `## What this phase found`. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The inspection sheet's stage lines hold six columns and wrap within the sheet at the window's least width and wider, and each stage's token counts move into its second row as a sentence. `frame/design.md` *Scope* items 1 to 7; H1 and H2. | In `apps/desktop`: `pnpm run typecheck`; `node scripts/test-in-electron.mjs` with the test files `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints, which reach the layers `logic` and `app`; each new or changed `app`-layer case once more under `OWLERY_TEST_SLOW=1`; `pnpm --filter @owlery/desktop run screenshots`. The run on the real path for the issue's first *Done when* item is the new `app`-layer case of *Scope* item 6: the built app, its own daemon reading the work item's committed records and ledger, its window at `LEAST_WIDTH`, in each theme and appearance; that case is also the issue's second *Done when* item. Each new case is shown red against `59a1f079e` with `agentic red`. | 381bde49f |

## Overlap with the release

Read on 2026-12-17 with `git fetch --all --prune`, `git diff --stat origin/release/v0.10.1...origin/<branch>` for each branch of the brief, and `gh issue view` for each issue. Only #1374's branch held commits then.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1383, a neutral check reads as passed | No file: its issue names `apps/desktop/src/daemon/pull-request-checks.ts` and the view's rows of checks. It carries the release's version move. | #1383 | The release's order puts the item that carries the version move first. |
| #1374, a stopped pull request stage can restart | Its branch changes `docs/design.md` and `docs/design.ko.md` (other rows of *Components and their states*, and the screenshot paragraphs) and `apps/desktop/src/renderer/index.html` (two blocks away from `#back`). No line of either diff touches the row "A row of a list of records" or the sheet's style. | #1374 | On 2026-12-17 its branch held its review rounds, a gate record and an inspection record (read: `git diff --stat`), so it is likelier to clear first. Its merge reaches this work's screenshot inputs (`docs/design.md`), so after the merge of the base this work reruns the screenshot run for its own committed shots only, as the repository's rule on heavy checks states. |
| #1416, a dialog's foot covers the card's edge on the hosted runner | From its issue: the dialogs' style in `apps/desktop/src/renderer/index.html`, and `apps/desktop/test/dialog-foot.test.ts`, which this work reads as the way to put the window at `LEAST_WIDTH` and does not change. | whichever clears first | Both change other rules of one style sheet, which git merges line by line; neither reads what the other changes. |
| #1388, merge offered while the pull request stage stopped | From its issue: the view's merge button, and so likely `docs/design.md` *Components and their states* in another row. | whichever clears first | Rows of one table that differ merge line by line, and the later item keeps both rows where it merges the release branch. |

## Operational impact

None: the work adds no dependency, no environment variable and no migration, and the daemon's messages to the window do not change. It does not carry the release's version move.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-17 | What did the orchestrator's reading of the frame against the issue propose? 0 proposals: 0 agreed, 0 agreed with a change, 0 rejected. | The frame as the framer handed it back on 2026-12-17, committed in the work item's first commit. The issue's *Done when* takes its first answer: the stage rows stand within the box in every theme at the least width, held by a new case of the `app` layer at `LEAST_WIDTH`; the second answer is a `rejected` row. Q1 of `frame/questions.md` leaves the six-column line's look to the owner over the committed screenshots, with the frame as written as its default, so the delegated merge waits on that look. | `skills/implement/orchestration.md` *The frame is read against the issue at the spawn* |
| 2026-12-17 | Which prefix the pull request's title takes: `fix:`, and the pull request carries `Closes #1408` | At the window's least width the inspection sheet's stage table scrolled sideways in every theme, a defect of what ships; the change lays the table out in six columns with the token counts in each stage's second row, held by the new `app`-layer case and the committed shots. | `skills/commit-pr-convention/SKILL.md`, the prefixes; the issue's *Done when* |
