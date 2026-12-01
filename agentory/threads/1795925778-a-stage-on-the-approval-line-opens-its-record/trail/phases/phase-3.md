# Phase 3: 1795925778-a-stage-on-the-approval-line-opens-its-record

## What this phase found

### The frame read against the commit the phase began at

The phase began at `cc7712e7`, after the fold of `a19399ce`. The coordinates it opened hold there: `test/screenshots.ts#VIEWS`, `test/screenshots.test.ts#FINISHED_STAGES` and the view `finished` of its `show`, `test/chain-run.ts#chainEntry`, which names no session, account, model, head or given, `test/inspection-sheet-view.test.ts`'s `ranAs`, phase 2's selectors (`trail/phases/phase-2.md` *What the next phase needs*), and the paragraphs of `docs/design.md` *A pull request that changes the window carries its screenshots* that list the views and that set the finished work item's scene, in both editions.

Two statements of the frame do not hold against the tree as this phase built it. Neither stands in a file this phase writes, so the hand-back names each for the fold:

1. `frame/design.md` *Scope* items 6 and 8 give the marked stage, the marked round's title and its findings `--selected` with `--selected-edge`, and say nothing of where the edge stands. At HEAD their ground reaches `--space-3` into the sheet's margin, so the edge stands left of the text, and `docs/design.md`'s row "A row of a list of records: …" says so in both editions (`a2da1167`, below).
2. `frame/plan.md` *Phases* row 3's *Verified by* cell names `screenshots.test.ts`, the screenshot run and the documents' check. The phase also changed `src/renderer/index.html` and `test/approval-line.test.ts`, and the documents `themes.test.ts` reads, so it ran `test/approval-line.test.ts`, `test/themes.test.ts` and the suite `test:app`, which the cell does not name.

### Decisions settled while building

- **The finished chain's agent entries take their model and what they were given from the bundle's workflow** (`screenshots.test.ts#ranAs`, through `workflow.ts#loadWorkflow` and `#stageFor`), as `daemon.ts#beginHeadless` reads them, and not from literals as `inspection-sheet-view.test.ts`'s `ranAs` writes them. So the shot names what the daemon would write for that stage today: round on `opus`, given `agents/proofer.md` and `skills/code-review/SKILL.md`. The account is the scene's one account beside System default, "Work", and each session is an invented id in the form Claude Code gives a conversation. The gate's entry keeps `chainEntry`'s fields. No `head` is given, since *Scope* item 11 names a session, an account, a model and what was given, so the fix pass's line says no commit read. Judged against `frame/design.md` *Scope* item 11. The two `ranAs` stay apart: one helper for both would change `inspection-sheet-view.test.ts`, which this phase has no other ground to change (`skills/implement/SKILL.md`, no drive-by refactor).
- **The view `picked` follows `finished` in `VIEWS`, and starts from `show.finished`**, as `commits` starts from `show.lapsed`, so it stands alone whichever view ran before it. It waits for the picked place, both rounds marked, round 1's session sentence and the lit "Round 1" and "Round 2", then presses round 1's "Show the record" and waits for the record's text and "Hide the record". It scrolls the right column until the approval line stands at its top, so the picked place and the commits' lit marks show together.
- **A marked line's edge stood over the first letter of each line of the sheet in Register.** The read of the first run's shots found it: `--selected-edge` is an inset bar of 2px in Register's two appearances and `none` in the others, and the marked stage, title and finding had no padding, so the bar covered the first glyph of the line's name, its second row and the record's text. `a2da1167` gives each a `margin-left` of `-var(--space-3)` and a `padding-left` of `var(--space-3)`, so the ground reaches into the sheet's margin and the text stays where an unmarked line holds it, writes that in the row "A row of a list of records: …" of both editions, and pins it in `approval-line.test.ts`'s case of the press. Judged against `docs/design.md` *Components and their states*, which draws the sidebar's selected item with the same edge outside its text, and contract rule 14.
- **The shots the pull request carries are the second run's**, made at `a2da1167`'s tree: `picked`, `finished` and `view` in each theme and appearance, under `screenshots/`.

### Seen red, and each unit broken

Each new case was run against the tree before its code, and failed (executed):

- `test/screenshots.test.ts`, the listing case with `picked` added, against `screenshots.ts` before `VIEWS` held it: `expected [ …(70) ] to deeply equal [ …(72) ]`.
- `test/approval-line.test.ts`, the edge's assertion, against the app built from `7970923c`: `expected [ [ false, true ], [ false, true ] ] to deeply equal [ [ true, true ], [ true, true ] ]`, the first field of each pair being the guard the case names, the text past the edge.

`agentic mutate` was run on each unit that adds behaviour, after its commit (executed):

| File | Breaks | Cases | Verdict |
|---|---|---|---|
| `test/screenshots.ts`, at `331ceafd` | `VIEWS` without `picked` | `node scripts/test-in-electron.mjs test/screenshots.test.ts` | red |
| `src/renderer/index.html`, at `a2da1167` | the marked line without its `padding-left`; without its `margin-left` | `sh -c 'pnpm run build >/dev/null 2>&1 && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/approval-line.test.ts'` | 2 red |

The view `picked` of the run is no unit a case covers: the run is its own check, and it failed on no wait.

### The runs of the phase's set

From `apps/desktop` (executed):

| Command | At | Result |
|---|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/screenshots.test.ts` | `0b9797d0`'s tree before its commit, and `331ceafd` | 8 passed, 1 skipped, each time |
| `OWLERY_BACKGROUND=1 OWLERY_SCREENSHOT_THEMES=all OWLERY_SCREENSHOT_DIR=<scratch> pnpm run screenshots`, after `pnpm run build` | `7970923c`, and again at `a2da1167` | 216 screenshots each time, 1 passed and 8 skipped |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/approval-line.test.ts`, after `pnpm run build` | `a2da1167`'s tree before its commit | 11 passed |
| `node scripts/test-in-electron.mjs test/themes.test.ts`, a reader of `docs/design.md` | `331ceafd` | 17 passed |
| `OWLERY_BACKGROUND=1 pnpm run test:app`, after `pnpm run build` | `331ceafd` | 17 files passed and 2 skipped, 284 cases passed, 9 skipped and 1 failed: `machine-dialog.test.ts`'s case of scenario 14, "the window never showed 6 tabs", with the load near 12 |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/machine-dialog.test.ts` | `331ceafd`, the same build | 11 passed |

From the repository's top, `node scripts/documents-check.mjs` exited 0 at `3733a31a` and before `a2da1167` ("8 documents, each with its Korean twin"). `npx tsc --noEmit -p tsconfig.json` in `apps/desktop` exited 0 before `0b9797d0`; the repository's typecheck is the broad gate's. Each built-app run and each screenshot run took the shared lock and ran under `caffeinate -s -i` with the lid open.

The shots were opened (read): `picked` in each theme and appearance of the first run, where Register's showed the edge over the first letters, and `register-dark-picked`, `register-light-picked`, `night-watch-dark-finished` and `night-watch-light-view` of the second, where the edge stands left of the text. Each `picked` shot shows the picked proofer's place, both rounds marked, round 1's record under its line in the fixed-width face, each agent's line saying "Session `<id>` under Work, on opus." with what it was given, and "Round 1" and "Round 2" lit in the right column, against the rows of `docs/design.md` that *Scope* item 8 changes.
