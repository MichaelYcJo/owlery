# Phase 2: 1795925778-a-stage-on-the-approval-line-opens-its-record

## What this phase found

### The frame read against the commit the phase began at

The phase began at `2904a7b7`, after the fold of `fe1606f2`. The coordinates of the window this phase opened hold there: `renderer/shared.ts#approvalSection`, `#detail`, `#commitTail`, `#stageLine`, `#stageLines`, `#roundPart` and `#backParts`; `renderer/view.ts#STAGES`, `#hasBack`, `#backKey`, `#backShown`, `#approvalPlaces`, `#placeWords` and `#commitLineMarks`; `renderer/work-item-view.ts#backTab`, `#showBack`, `#dropBack`, `#takeBackAnswer`, `#showView`, `#enterView`, `#leaveView` and `#takeStarted`; the `error` and answer arms of `renderer/renderer.ts`; and the rules `.approval .places`, `.place`, `.commit-mark` and `#back .stages` of `renderer/index.html`. Phase 1's `StageLine` and `BackRecords.left` are what the frame says they are, and `ServerMessage`'s `recordFile` with its `error` for a refusal.

Three statements of the frame do not hold against the tree as this phase built it. None stands in a file this phase writes, so the hand-back names each for the fold:

1. `frame/design.md` *Data & interfaces* gives `shared.ts#backParts(back, inspection, untaken, { picked, show })`. At HEAD the fourth argument is `acts?: SheetActs`, `{ picked, noStage, shown, show }`: `noStage` is the sentence of a picked role with no stage, which needs the head commit the records were read at (`BackRecords.head`), and `Back` does not carry it; `shown` gives the texts drawn under a line, which the view holds.
2. `frame/design.md` *Scope* item 7 gives "Session `<id>` under <account>, on `<model>`." and says nothing of an entry with no account, which `LedgerEntry.account` allows (null for a line written before entries named it). At HEAD the sentence leaves " under …" out where the entry names no account, as it leaves ", on …" out where it names no model.
3. `frame/design.md` *Scope* item 7 says "A second press hides it." and names no words of the button while the record is shown. At HEAD the button reads "Hide the record" while the record is shown, "Reading the record." stands under the row until the daemon answers, and a line that names several records says "Records" before them. `docs/design.md` states each, in both editions.

### Decisions settled while building

- **A place has started where its note is not "Not started"** (`view.ts#placeStarted`), the one state `approvalPlaces` gives from `NOT_STARTED`. So the inspector's place that says "Gate passed" with the mark of a place asleep is a button, and so is a place that waits on a question. Judged against *Scope* item 5, "each place whose state is not 'Not started'".
- **Which lines a picked role marks is read from `STAGES`, the table the places read** (`view.ts#markedBy`), and which commit marks it lights from the kind of the stage whose record names the commit (`#litBy`): `round` for "Round N", `gate` for "Gate passed", `inspection` for the verdict's word and for "Lapsed it". Judged against *Scope* item 6, "the roles `STAGES` gives the kinds `round`, `gate` and `inspection`".
- **For the proofer a round's part counts as a stage** in `noStageSays`, since its title and its findings are the round's record and are marked with it (*Scope* item 6).
- **The no-stage sentence stands first on the sheet, before the inspection's mark**, in `--ink`, so the scroll after the press reaches it at the sheet's top. *Scope* item 6 says "at its head".
- **The sheet's texts of records are kept by the line's kind and round** (`shared.ts#stageKey`), which name the records it left, and two lines of one stage, such as a stage run twice, show the record under both. They are let go with the sheet (`dropBack`) and when the sheet is asked for again at another key, since the head they were read at may hold another text then. Judged against `docs/architecture.md` *State lives in three places* as *Rule changes* amends it: "the window drops it with the sheet".
- **The cut sentence counts the characters of the text the daemon sent** (`view.ts#recordCutSays`), which is `GATE_OUTPUT_CHARS` for a cut text, so the window holds no copy of the daemon's bound. A cut text of the bound reads "Owlery shows the first 262,144 characters of this record.", as *Scope* item 7 writes it.
- **The picked role goes where the back goes out of front** (`showView`: `if (!backFront) picked = null`), before the right column is drawn, so a press of a pane's tab draws no lit mark. `enterView` and `leaveView` let it go too. The back's own tab keeps it.
- **The keyboard stays where it was pressed.** A press of a place draws the right column again, and the place's button takes the focus back; a drawing of the sheet keeps the focus on a line's record button where it stood there, as when the record's text arrives. *User scenarios* row 5 and *Scope* item 10, "the place takes the ring and Return presses it".
- **The ground of a press in the right column.** The picked place and a lit mark stand on `--selected` over `--ground-column`, and a place that is a button on `--hover` under the pointer, which no list of `themes.test.ts` held: the phase adds `PICKED_IN_THE_COLUMN` to the inks, the marks and the ring. A marked stage stands on `--selected` over the window's ground, which the lists already held.

### What the next phase needs

- A place that is a button is `#view-detail section.approval .place[data-role="<role>"] button.press`, and the picked one carries `aria-current="true"` and its `li` the class `picked`. A marked line is `#back .stage.marked`, a marked round `#back .round.marked`, a lit mark `.commit-mark.lit`, and the sentence of a role with no stage `#back .no-stage`.
- A stage line carries `data-line="<kind> <round>"` (`shared.ts#stageKey`), so round 1's own line is `#back .stage[data-line="round 1"]`, its second row `.second` with `.facts`, and its button `.second .show`; a shown record is `.record-text` in it. The sheet draws the record's text only once the daemon's `recordFile` arrives, so a shot waits for `.record-text`.
- A press of a place puts the sheet in front, so the view `picked` of *Scope* item 11 presses the proofer's place and then round 1's button, with no press of the sheet's tab.

### Seen red, and each unit broken

Each new case was run against the tree before its code, and failed (executed):

- `test/view.test.ts -t "#425"` against `2904a7b7`'s `view.ts`: the six new cases failed, five on `TypeError: <name> is not a function` (`placeStarted`, `markedBy`, `stageFacts`, `noStageSays`, `litBy`) and the case of `hasBack` on `expected false to be true`. The case of `recordCutSays`, written after, failed with `recordCutSays is not a function` against `view.ts` with its unit stashed.
- `test/approval-line.test.ts` and `test/inspection-sheet-view.test.ts -t "(#425)"` against the app built from `793f8f65`, which drew no button: the case of the line failed on "the window never showed the view's places as buttons". The sheet's case failed first on a wait that read the view opening to the sheet, which a case the filter skipped had made true; it was rewritten to wait for the proofer's place, and its red is the mutants below, which remove each part it reads.
- `test/themes.test.ts`: the pairs of `PICKED_IN_THE_COLUMN` passed at their first run. No break removes them alone: each is a token over `--ground-column`, and a change of `--selected`, `--hover` or `--ground-column` fails pairs that stood before this work too. `gaps.md` names it.

`agentic mutate` was run on each unit that adds behaviour, after its commit (executed):

| File | Breaks | Cases | Verdict |
|---|---|---|---|
| `view.ts`, at `793f8f65` | `hasBack` without the frame, without the gate's run, without the verdict; `markedBy` without its null guard; the lapse's kind as `gate`; the gate's kind as `round`; "Read" on a round's line; the commit whole; the session without its account, without its model; `given` without its documents; "Record" for several; no outside sentence; `noStageSays` without the proofer's rounds, without the lines; `placeStarted` read from the mark's state | `test/view.test.ts -t #425` | 14 red. The null guard survived: `STAGES[kind].marks?.role` is never null, so it guarded nothing, and `8e0b08e3` removed it. The lapse as `gate` survived as an equivalent mutant: both kinds mark the inspector's place |
| `shared.ts`, at `7fa10062` | a place not started drawn as a button; no `aria-current`; no press; no `lit`; no `marked` line; no `marked` round; no no-stage sentence; no facts; no record button; an empty record text; the button's words never "Hide the record"; no `data-line` | `test/approval-line.test.ts test/inspection-sheet-view.test.ts`, after `pnpm run build`, through one script | 12 red |
| `work-item-view.ts`, at `7fa10062` | no `scrollOwed` at a press; the picked role kept with a pane in front; no focus back on the place; a record never hidden; an answer never taken; no role picked at a press; no focus kept on the record button; no `dropRecords` when the sheet is asked for again | the same | 7 red. The last survived: no case changes the sheet's key while a record is shown. `gaps.md` names it |
| `renderer.ts`, at `7fa10062` | the `recordFile` arm takes nothing | the same | red |
| `index.html`, at `7fa10062`, and the padding again at `42ac3168` | no picked place's ground; no lit mark's ground; no marked stage's ground; the record text without the fixed-width face and its wrap; no `padding: 0` on a place that is a button | the same, and `test/approval-line.test.ts` alone for the padding | 4 red; the padding survived, and `42ac3168` pins that the button fills its place, after which it is red |

Not broken: the refusal under a line, the reading sentence, a record's path above its text and the cut sentence, which `shared.ts#stageLine` draws and no built-app case reaches, since the daemon refuses no record and cuts none in the cases' worlds, and no stage of them names several records. `recordCutSays` is held by its case in `view.test.ts`. `gaps.md` names the drawing.

### The runs of the phase's set

From `apps/desktop` (executed):

| Command | At | Result |
|---|---|---|
| `node scripts/test-in-electron.mjs test/view.test.ts test/themes.test.ts test/inspection-sheet.test.ts`, the cell's `test:unit` files | `42ac3168` | 3 files, 736 passed |
| `node scripts/test-in-electron.mjs test/refresh.test.ts`, a `logic` file that imports `src/renderer/view.ts` and that the cell does not name | `42ac3168` | 5 passed |
| `OWLERY_BACKGROUND=1 pnpm run test:app`, after `pnpm run build` | `42ac3168` | 18 files passed and 2 skipped, 285 passed and 9 skipped |
| `node scripts/test-in-electron.mjs test/view.test.ts` | `4327945c`'s tree before its commit | 702 passed |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/approval-line.test.ts test/inspection-sheet-view.test.ts`, after `pnpm run build` | `4327945c` | 14 passed |

From the repository's top, `node scripts/documents-check.mjs` exited 0 at `42ac3168` ("8 documents, each with its Korean twin"). `45e290d1` changes a docstring alone, and no run followed it. Each built-app run took the shared lock and ran under `caffeinate -s -i` with the lid open. `npx tsc --noEmit -p tsconfig.json` exited 0 before each code commit; the repository's typecheck is the broad gate's. The `test:unit` reader of `src/renderer/view.ts` outside the cell, `test/refresh.test.ts`, is a command the cell does not name.

### The read of the range, and what it corrected

`agentic range agentory/threads/1795925778-a-stage-on-the-approval-line-opens-its-record --from 2904a7b7` at `42ac3168` wrote 5,074 lines and said `changelog.md` was absent. The read took every changed line of the range with the unit around it and the records' part whole, lines 4,725 to 5,074. It found three statements HEAD contradicted in files this phase writes, which `4327945c` and `45e290d1` correct: `shared.ts#stageKey` stood between `stageLine`'s docstring and `stageLine`, so the docstring read as `stageKey`'s; a comment of `view.test.ts`'s case of the second row said a line with no account "says no account", where it leaves " under …" out; and `detail`'s docstring said a view gives "both" of its acts, which were three before this phase and are five now. A `git grep` of the sentences this phase reworded, "A stage stands as its name", "records count a round", "holds the back's tab", "with no press", "no listener" and "A view gives both of", outside this work item's directory found `view.ts#hasBack`'s docstring, which this phase rewrote, and the title of `view.test.ts`'s first case of `hasBack`, which still holds, since the case it names stands beside the new one. That search is a sample: a sentence of the window's that states the old rule in other words is not reached by it.
