# Design: the inspection sheet scrolls sideways at the window's least width (#1408)

## Grounding

The tree as read at `59a1f079e`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/design.md` *Principles*, item 8 ("Every form is stated here") | The pull request that draws the stage line's new form writes its row in both editions, so `## Rule changes` holds an operation on `docs/design.md` and one on `docs/design.ko.md`, and the build writes both (*Scope* item 5). |
| `docs/design.md` *Components and their states*, the row "A row of a list of records" | It states the stage line's eight columns, which cells wrap, and the sentences of the second row. The work changes those sentences (`## Rule changes`). |
| `docs/design.md` *The layout's measures*, the paragraph opening **The window narrows no further than its least width, 1,230 points** | The result holds at the least width and wider. A window narrower than the least width, on a display whose work area is narrower, is #1216's subject and out of scope (*Scope*, out). |
| `docs/design.md` *A pull request that changes the window carries its screenshots* | The work changes what the inspection sheet draws, so the pull request carries the shots of each view that shows the sheet, in Night watch's dark and light appearances and in Register, which sets a fact in the fixed-width face and so draws the line differently (*Scope* item 7). |
| `docs/testing.md` *The runs of a work item* | The phase runs the test files the listing names for its paths, the typecheck once, and its new app-layer case once slowed (`frame/plan.md` *Phases*, *Verified by*). |
| `CLAUDE.md` (the repository's), *Work items across sessions and machines*, the rule opening **A heavy check runs where its input changed** | The diff changes paths the `screenshots` entry of `Check inputs` in `agentory/config.json` selects (`apps/desktop/src/renderer/`, `docs/design.md`), so the screenshot run is owed. |

**What produces the symptom.** Read at `59a1f079e`: `apps/desktop/src/renderer/index.html` sets every list of stages in one grid of eight columns, the stage's name in `minmax(min-content, 1fr)` and seven columns in `auto`, with a gap of `--space-5` (12px) between columns, so 84px of gaps. Its rule `#back .stage :is(.time, .tokens, .cache) { white-space: nowrap; }` and the rule on `.model` keep a model, a time and both count pairs on one line. `apps/desktop/src/renderer/sheet.ts` draws the tokens cell as `<input> / <output>` and the cache cell as `<read> / <written>`. `apps/desktop/src/shared/inspection-sheet.ts` *tokenWords* writes each count whole with a comma at each thousand, so the two count cells grow with what a stage used and have no bound. The sum of the eight columns' least widths, the gaps and the sheet's padding (`--space-9`, 28px each side) is wider than the box the view leaves the sheet at 1,230 points. The producer stands in the repository, and it is what the issue asks to change: the issue asks for the stage rows to stand within the box. So the frame changes the line's layout, and the rule of `agents/framer.md` that asks for a `rejected` row of the symptom's fix does not apply.

**The issue's measure.** Read from the issue body (#1408, an `app`-layer probe on 2026-12-17, nobody of this run re-ran it): at 1,230 points the sheet's `scrollWidth` in its `clientWidth` is 596 in 471 in Night watch and Desk, and 642 in 471 in Register; 533 and 580 where every model cell says "Opus"; at 1,440 it is 681 in 681 in every theme.

**The probe of the candidates.** Executed on 2026-12-17: `<electron> --user-data-dir=<scratch>/electron-data <scratch>`, where `<scratch>` is the framer's scratch directory holding `test_tmp_sheet_width.js` and `test_tmp_sheet_width_2.js` and `<electron>` is the Electron 45.3.3 binary of an installed checkout. The probe loads `apps/desktop/src/renderer/index.html` and `themes.css` from `git show 59a1f079e:` with the page's script removed, draws a chain of stages in `#back` as `sheet.ts` draws its classes, and reads `scrollWidth` in `clientWidth` in each theme and appearance. The light and dark appearances gave the same widths in every run. The probe's page draws about 42 to 50 points wider than the issue's built app (the scene's cells: 638 against 596 in Night watch, 692 against 642 in Register), so its widths rank the candidates and the app-layer case of *Scope* item 6 holds the result.

| Candidate | Cells | Night watch, Desk | Register |
|---|---|---|---|
| The current eight columns, at 1,440 points (box 681) | a full model id `claude-sonnet-4-5-20250929`, counts in the millions, two usage windows | 820 in 681 | 882 in 681 |
| The current eight columns, at 1,440 points (box 681) | "Sonnet", the same counts | 695 in 681 | 756 in 681 |
| Eight columns, each count pair wrapping at its spaces, gap 8px | real-sized counts (`8,412,330 / 312,004`) | 478 in 456 | 508 in 456 |
| Two rows of four columns | counts of 31 million | 456 in 456 | 490 in 456 |
| Six columns, tokens and cache out of the line, model and time kept whole | a full model id | 546 in 471 | 569 in 471 |
| Six columns, tokens and cache out of the line, model wrapping at its hyphens, time at its spaces | every set above, with a vertical scroll bar (box 456) and without (box 471) | within the box | within the box |

The first two rows show that the eight columns overflow at the app's own size too, not only at the least width: the full model id passes the box by more than the probe's margin in every theme, and Register does so with "Sonnet" and large counts.

**Structural assumptions.**

- An `app`-layer case can put the built app's window at the least width: `apps/desktop/test/dialog-foot.test.ts` and `apps/desktop/test/machine-dialog.test.ts` set the window's content size to `LEAST_WIDTH` from `apps/desktop/src/main/window-size.ts` and wait for `innerWidth` to equal it (read).
- An `app`-layer case already holds the sheet with no sideways scroll in every theme and appearance, at the app's own size: `apps/desktop/test/inspection-sheet-view.test.ts`, the case on "Show the record" (#425), which collects `the sheet <scrollWidth> in <clientWidth>` for each theme and appearance and expects none (read). The tree's intent is therefore a sheet within its box, and the new case holds it at the least width.
- The pull request's body draws its own table of the stages from the same list of column words: `apps/desktop/src/daemon/github.ts` writes its header row from `STAGE_COLUMNS` of `apps/desktop/src/shared/inspection-sheet.ts`, and `apps/desktop/test/pull-request-sections.test.ts` and `apps/desktop/test/pull-request-cases.ts` pin the header `| Stage | Model | Ended | Time | Tokens in / out | Cache read / written | Cost | Limit used |` (read).
- The sheet's stage line and its second row come from one renderer module each: `sheet.ts` draws the cells, and `apps/desktop/src/renderer/view/inspection.ts` *stageFacts* returns the second row's sentences, which `apps/desktop/test/view-inspection.test.ts` holds (read).
- #1216 ("a work item's view has no room in a window narrower than about 1,150 px, because the sidebar and the right column keep their widths") is open in the milestone "backlog: later" (executed: `gh issue view 1216 --json title,state,milestone`).
- The policy root has no index: `docs/README.md` does not exist at `59a1f079e` (executed: `ls docs`). Each `file:` of `## Rule changes` is the document that states the rule, with its Korean edition, which `docs/design.md` *Principles* item 8 asks for.

**The checks of the tree the phase's commit meets.** `scripts/file-sizes.mjs` sets a guide of 800 lines and a limit of 1,000 on files under `apps/desktop/src` and `apps/desktop/test`, and names `apps/desktop/src/renderer/index.html` as an exception. At `59a1f079e` (executed: `wc -l`) `sheet.ts` holds 380 lines, `view/inspection.ts` 170, `inspection-sheet-view.test.ts` 462 and `inspection-sheet.test.ts` 490, so no file the work grows nears the guide. `scripts/documents-check.mjs` requires each `docs/*.md` and its `.ko.md` twin to hold as many lines opening with `#` and with `|` (read); the operations change one table row's text in each edition and add no line.

**The search for other places that state the stage line.** Executed at `59a1f079e`: `git grep -n -i -e "eight columns" -e "count never" -e "never wrap" -e "STAGE_COLUMNS" -e "its tokens, its cache" -e "tokens in and out" -e "Tokens in / out" -e "Cache read / written" -e "\.tokens, \.cache" -e '"tokens"' -e '"cache"' 59a1f079e -- ':!agentory/threads'`. Each line it printed is accounted for:

- `apps/desktop/src/renderer/index.html`, the comment opening "Every list of stages sets its cells in the chain's eight columns" and the rules on `.tokens` and `.cache`: *Scope* item 1 and `## Removes`.
- `apps/desktop/src/renderer/sheet.ts`, the docstring of the stage line, its tokens and cache cells and its captions from `STAGE_COLUMNS`: *Scope* items 1 and 4, and `## Removes`.
- `apps/desktop/src/shared/inspection-sheet.ts`, `STAGE_COLUMNS` and its docstring "in the window's back and in the table of the pull request's body alike": *Scope* item 4.
- `apps/desktop/src/daemon/github.ts`, `apps/desktop/test/pull-request-cases.ts`, `apps/desktop/test/pull-request-sections.test.ts` and `apps/desktop/test/inspection-sheet.test.ts`: they read the pull request body's columns, which stay eight (*Scope*, out), so they hold as they stand.
- `docs/design.md` and `docs/design.ko.md`, the row "A row of a list of records": `## Rule changes`.
- Every other line names a budget's unit `"tokens"`, a folder named `cache` or a plugin cache path, none of which is the stage line, so each holds as it stands.

## Scope

In:

1. **The stage line in the window holds six columns.** Each list of stages on the sheet sets a stage's name, model, how it ended, time, cost and limit used in the columns H2 names, each at one place down the whole sheet, under the columns' words. The tokens cell and the cache cell leave the line. The files are `apps/desktop/src/renderer/sheet.ts` and the sheet's style in `apps/desktop/src/renderer/index.html`, its comment opening "Every list of stages sets its cells in the chain's eight columns" among it.
2. **The second row says what the stage's models used.** The sentence H1 states stands in the second row of each stage that reported usage, after the session's sentence. Its home is `apps/desktop/src/renderer/view/inspection.ts`, beside the second row's other sentences, since it is one more fact of the same row and no new subject.
3. **The line wraps within the sheet.** Where the sheet is too narrow for every cell on one line, the cells wrap as the rule of `## Rule changes` states, so the sheet stands within its box at the least width and wider (rows "At the least width" and "At the app's own size" of *User scenarios & acceptance*).
4. **The pull request body keeps its own eight columns.** `STAGE_COLUMNS` of `apps/desktop/src/shared/inspection-sheet.ts` stays the body's list, unchanged, and its docstring stops saying the window shares it. The window's six words come from a list of their own.
5. **The rule changes reach both editions.** The build writes both operations of `## Rule changes` into `docs/design.md` and `docs/design.ko.md`.
6. **The cases.** A new `app`-layer case holds the sheet within its box at `LEAST_WIDTH` in every theme and appearance, with the widest cells of the row "At the least width". A `logic` case holds the sentence H1 states. The existing `app`-layer case on "Show the record" (#425) in `apps/desktop/test/inspection-sheet-view.test.ts`, which pins round 1's second-row text, takes the new sentence into what it expects.
7. **The screenshots.** The screenshot run makes the shots of each view that shows the inspection sheet, and the work item commits them in its folder `screenshots/`, in Night watch's dark and light appearances and in Register.

Out:

- **The pull request body's table of stages.** GitHub's page draws that table at the page's width, not in the window's sheet, and the issue reports the window. The body's text stays as it is, byte for byte (row "The pull request's body").
- **A window narrower than the least width, and the widths of the sidebar and the right column.** #1216 holds them, in the milestone "backlog: later".
- **A screenshot taken at the least width.** The screenshot run keeps its window size; the `app`-layer case of item 6 holds the width.
- **The words of a model the window has no word for.** A full model id stays the model's own text in the cell (`modelText`). The follow-up draft names a shorter word for it as other work.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| At the least width | Given the built app's window at 1,230 points and a work item's view with its inspection sheet in front, whose stages hold, between them, a full model id such as `claude-sonnet-4-5-20250929`, a limit used of two windows, "Stopped with the daemon", a time of hours and minutes, a converted cost and "No cost reported", and counts in the millions. When the person looks at the sheet in each of the three themes and each appearance. Then the sheet's `scrollWidth` is at most its `clientWidth`, and no cell of a stage's line stands right of the sheet's edge. | The new `app`-layer case of *Scope* item 6, shown red against `59a1f079e` with `agentic red`. |
| The line's columns | Given any width of the window at its least width or wider. Then each stage's line holds its cells under the words H2 names, in that order, each column at one place down the sheet; the cost and the limit used stay the last two, and the limit used's right edge stands at its caption's right edge. | The new `app`-layer case, and the existing case of #1101 in `apps/desktop/test/inspection-sheet-view.test.ts`, which reads the last two captions and the limit used's place. |
| What wraps | Given the sheet too narrow for every cell of a line on one line. Then a column's words, how a stage ended, the cost's word "converted", the limit used and the stage's name wrap at their spaces, a time wraps only between its hours and its minutes, a model wraps only after a hyphen, and no amount and no count is broken inside. | The new `app`-layer case reads the cells of the widest line at the least width. |
| The counts in the second row | Given a stage whose entry reported usage. Then its second row holds the sentence H1 states, after the session's sentence and before the sentence of what it was given. Given a stage that reported no usage, the broad gate, a stage that ran in a pane with no usage, or a stage the records alone name. Then the second row holds no such sentence. Given a count no model reported. Then the sentence says "none" in its place. | The `logic` case of *Scope* item 6, and the existing #425 case, which reads round 1's second row. |
| At the app's own size | Given the window at 1,440 points, as the app opens. Then the sheet draws the same six columns and does not scroll sideways in any theme or appearance. | The existing #425 case, which reads the sheet's width in every theme and appearance at the app's own size. |
| The pull request's body | Given a pull request body the daemon writes for a work item with stages. Then its table of stages keeps the header `\| Stage \| Model \| Ended \| Time \| Tokens in / out \| Cache read / written \| Cost \| Limit used \|` and every row's cells as before. | `apps/desktop/test/pull-request-sections.test.ts`, unchanged, passing. |
| An older entry | Given a ledger line written before entries named a model or kept a usage window. Then the model's cell and the limit used's cell stay empty, as they do now, and the line stands within the box. | The new `app`-layer case's chain holds the broad gate's line, whose entry names neither. |

The work changes no message between the daemon and the window: the sheet's values reach the page as they do now, so a window and a daemon of one build hold no other case.

## User flow

The work changes no flow a user follows: it changes how one part of the view draws what it already shows, and no step a person takes.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The second row's sentence of what a stage's models used: `Tokens <in> in and <out> out, cache <read> read and <written> written.`, each value the count as the line's tokens hold it, whole with a comma at each thousand, or `none` where no model reported that count; as `Tokens 12,300 in and 2,100 out, cache 48,000 read and 9,200 written.` No sentence stands where the stage's line holds no tokens. | The person reading the sheet; the `logic` case and the #425 case of *Scope* item 6. |
| H2 | The window's column words over a stage's line, in this order: `Stage`, `Model`, `Ended`, `Time`, `Cost`, `Limit used`. | The person reading the sheet; the `app`-layer cases that read the captions (`apps/desktop/test/inspection-sheet-view.test.ts`, `apps/desktop/test/approval-line.test.ts`). |

## Rule changes

- change
  file: docs/design.md
  section: Components and their states
  from: A stage stands as its name, its model, how it ended, its time, its tokens in and out, its cache read and written, its cost and the limit it used, each in a column that stands at one place down the whole sheet, under the columns' words in the caption's ink. Where the sheet is too narrow for every cell on one line, a column's words, the cost's word "converted", the limit used and the stage's name wrap at their spaces, and a model, a time and a count never wrap. Under the columns, spanning them, stands its second row in `--ink-muted` at `--size-second`, wrapped: its facts as sentences, each left out where the stage has none, "Read `3f2a9c1`." for the commit it read, left out on a round's own line, whose part's title names that commit; "Session `<id>` under <account>." for the session that ran it, without " under …" where its entry names no account, and no sentence where its entry names no session, as a stage that ran in a pane has none; the model stands in its column and in no sentence;
  to: A stage stands as its name, its model, how it ended, its time, its cost and the limit it used, each in a column that stands at one place down the whole sheet, under the columns' words in the caption's ink. Where the window is at its least width or wider, no cell of a stage's line stands past the sheet's edge, so the sheet does not scroll sideways. Where the sheet is too narrow for every cell on one line, a column's words, how it ended, the cost's word "converted", the limit used and the stage's name wrap at their spaces, a time wraps only between its hours and its minutes, and a model wraps only after a hyphen; an amount and a count are never broken. Under the columns, spanning them, stands its second row in `--ink-muted` at `--size-second`, wrapped: its facts as sentences, each left out where the stage has none, "Read `3f2a9c1`." for the commit it read, left out on a round's own line, whose part's title names that commit; "Session `<id>` under <account>." for the session that ran it, without " under …" where its entry names no account, and no sentence where its entry names no session, as a stage that ran in a pane has none; "Tokens 12,300 in and 2,100 out, cache 48,000 read and 9,200 written." for what its models used, each count whole with a comma at each thousand and "none" for a count no model reported, and no sentence where the stage reported no usage; the model stands in its column and in no sentence;
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 단계는 이름, 모델, 어떻게 끝났는지, 걸린 시간, 들어가고 나온 토큰, 캐시에서 읽고 쓴 토큰, 비용, 쓴 한도로 서고, 각 칸은 시트 전체에서 한 자리에 서는 열에 놓이며, 열의 이름은 캡션의 잉크로 그 위에 옵니다. 시트가 모든 칸을 한 줄에 두기에 좁으면 열의 이름, 비용의 낱말 "converted", 쓴 한도, 단계의 이름이 띄어쓰기에서 줄을 바꾸고, 모델, 시간, 수는 줄을 바꾸지 않습니다.
  to: 단계는 이름, 모델, 어떻게 끝났는지, 걸린 시간, 비용, 쓴 한도로 서고, 각 칸은 시트 전체에서 한 자리에 서는 열에 놓이며, 열의 이름은 캡션의 잉크로 그 위에 옵니다. 창이 가장 좁은 너비이거나 그보다 넓으면 단계 줄의 어느 칸도 시트의 가장자리 밖에 서지 않으므로, 시트는 옆으로 스크롤되지 않습니다. 시트가 모든 칸을 한 줄에 두기에 좁으면 열의 이름, 어떻게 끝났는지, 비용의 낱말 "converted", 쓴 한도, 단계의 이름이 띄어쓰기에서 줄을 바꾸고, 시간은 시와 분 사이에서만, 모델은 하이픈 뒤에서만 줄을 바꾸며, 금액과 수는 중간에서 끊기지 않습니다.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 단계를 돌린 세션은 "Session `<id>` under <account>."이고, 항목에 계정이 없으면 " under …"가 빠지며, 항목에 세션이 없으면(칸에서 돈 단계가 그렇습니다) 문장이 없습니다. 모델은 열에 서고 어느 문장에도 없습니다.
  to: 단계를 돌린 세션은 "Session `<id>` under <account>."이고, 항목에 계정이 없으면 " under …"가 빠지며, 항목에 세션이 없으면(칸에서 돈 단계가 그렇습니다) 문장이 없습니다. 단계의 모델들이 쓴 토큰은 "Tokens 12,300 in and 2,100 out, cache 48,000 read and 9,200 written."이고, 각 수는 천마다 쉼표를 둔 온전한 수이며, 어느 모델도 보고하지 않은 수는 "none"이고, 단계가 쓴 것을 보고하지 않았으면 이 문장은 없습니다. 모델은 열에 서고 어느 문장에도 없습니다.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The window's tokens cell and cache cell of a stage's line, and their captions "Tokens in / out" and "Cache read / written" on the sheet | `apps/desktop/src/renderer/sheet.ts` | The counts land in the second row's sentence H1 states, in `apps/desktop/src/renderer/view/inspection.ts`; the pull request body keeps both columns. |
| The sheet's style for the `.tokens` and `.cache` cells of a stage's line, the rule that keeps them on one line among it | `apps/desktop/src/renderer/index.html` | No such cell stands on the line any more; the second row's style wraps the sentence as it wraps the row's other sentences. |

## What the daemon could do beyond the issue

- **Beyond the scope: a short word for every model id the ledger holds.** The daemon reads each ledger entry on the machine, so it knows every model id a workflow named, such as `claude-opus-4-1`. The window has a word only for the four choices a person makes (`MODEL_WORDS`), and writes any other id whole, which is the model cell's widest text. A word such as "Opus 4.1" for each id the daemon meets would narrow the cell and read the same in the window and the pull request body. It changes the words of both surfaces, so it is other work; the follow-up draft holds it.
- **Beyond the scope: a total of the chain's tokens at the sheet's foot.** With the counts moved into each stage's second row, the person no longer reads them down a column. The daemon holds every stage's usage, so the sheet's sums could say the chain's total tokens beside its total cost. The issue asks for no new fact, so it is no part of this work, and no draft is written for it, since nobody has asked for the total.

Framed 2026-12-17 by framer, before the build.
