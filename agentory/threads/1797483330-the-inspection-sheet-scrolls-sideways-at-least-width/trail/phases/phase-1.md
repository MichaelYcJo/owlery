# Phase 1: 1797483330-the-inspection-sheet-scrolls-sideways-at-least-width

## What this phase found

The frame held at HEAD: each path, list and handover of `frame/design.md` stood as it states, and no `chosen` row or handover was left unkept. The one choice of a `left to the build` row (a further place that states the eight columns) met three places the frame's search did not list, and the build changed each: `apps/desktop/test/screenshots-views.ts` (the picked-view step waited for round 1's second row to start "Session … under …. Given …", which the new sentence now separates, so the step takes the session and the sentence of tokens as its start and the "Given" sentence as a part of the row), the window's name for its list of columns, which the build wrote as `SHEET_COLUMNS` in `apps/desktop/src/shared/inspection-sheet.ts` beside `STAGE_COLUMNS` (the frame's *Scope* item 4 asks for "a list of their own" and names none), and the docstring of `STAGE_COLUMNS`. The proofer reads these; the reader of `screenshots-views.ts` is the screenshot run, which waited on the old text and failed until the step changed.

No gap of the frame was filled beyond that name, and no unit was added that the frame does not name. The time cell is drawn as the one or two spans `1 h` and `12 min` (`timeCell` in `apps/desktop/src/renderer/sheet.ts`), each kept on one line by the style, so that a time wraps only between its hours and its minutes while its text stays the string `spanWords` writes. A model is not styled at all: the browser's own line breaking breaks a model id after a hyphen and nowhere else, which the new case reads.

The new `app`-layer case stands after the #425 case in `apps/desktop/test/inspection-sheet-view.test.ts`, and it adds three stages to the cleared work item's ledger at its start (a full model id stopped with the daemon over 1 h 12 min with a converted cost, a stopped-at-limit stage of 2 h with no cost reported, and a line of the older kind with counts in the millions), so the cases before it read the sheet as before. The file starts the app with `inspectMain`, which the case needs to set the window's content size. The case returns the window to its own size and puts a plain work item's view in front, which the case after it expects.

The listing of `node apps/desktop/scripts/tests-reading.mjs` over the changed paths holds 242 test files, since `apps/desktop/src/renderer/index.html` and `apps/desktop/src/shared/inspection-sheet.ts` are read by most cases of the `app` layer and by the cases of the daemon's pull request body.

Run commands and what each printed, in `apps/desktop`:

- `pnpm run typecheck` ended 0 with no output of its own.
- `node scripts/test-in-electron.mjs <the 242 files>`: 233 files passed, 2 failed, 7 skipped; 2,437 cases passed and 9 failed. The failures were `test/daemon-merge-pull-request.test.ts` (one case, "a work item with no branch") and `test/file-edit.test.ts` (eight cases, the first of which timed out on a Save held at aria-disabled), in a run that waited for another worktree's whole-suite run on the machine. Both files, run again alone at the same HEAD, passed (34 of 34 cases), so they are `failing in one run of two` and no file of this change.
- `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/inspection-sheet-view.test.ts`: 7 of 7 cases passed, the new case among them.

Mutation claims and seen-red claims for the new cases:

A case is seen red against `5e28114d8`, the commit before the change, by `agentic red`, run in `apps/desktop` because the app-layer cases are skipped from the repository's root. The new `app`-layer case, the changed #425 case and the new `logic` case failed there; the failing lines of the new `app`-layer case read the old eight captions, the old eight cells and the cells past the sheet's edge.

```
agentic red --from 5e28114d8 --tests "node scripts/test-in-electron.mjs test/view-inspection.test.ts test/inspection-sheet-view.test.ts" src/renderer/index.html src/renderer/sheet.ts src/renderer/view/inspection.ts src/shared/inspection-sheet.ts
agentic red: red (exit 1 with the paths as 5e28114d8 holds them, exit 0 at HEAD f88f66093; 0 of 4 paths did not stand at 5e28114d8, and 0 files of HEAD's were taken out; 167.7s)
```

The seams the change touches are the page's style and the renderer's drawing of the sheet (`index.html`, `sheet.ts`) and the sentence (`view/inspection.ts`), each broken with `agentic mutate` under the cases that read it. In `index.html`, the rule that keeps each part of a time on one line, a model's nowrap added, and a model's `overflow-wrap: anywhere` added went red under the new case of the sheet at the least width; the grid's column count raised from five to six survived, as an empty sixth track costs 12 points the sheet has room for, and `overflow-wrap: anywhere` on `.time` survived, since the parts' nowrap holds there (an equivalent break).

```
agentic mutate src/renderer/index.html --replace "#back .stage .time .whole { white-space: nowrap; }" "#back .stage .time .whole { color: inherit; }" --replace "repeat(5, auto); column-gap" "repeat(6, auto); column-gap" --replace "#back .stage .ended { color: var(--ink-muted); }" "#back .stage .ended { color: var(--ink-muted); } #back .stage .model { white-space: nowrap; }" --replace "#back .stage .cost .converted { color: var(--ink-muted); }" "#back .stage .cost .converted { color: var(--ink-muted); } #back .stage .model { overflow-wrap: anywhere; }" --replace "#back .stage .time { color: var(--ink-muted); }" "#back .stage .time { color: var(--ink-muted); overflow-wrap: anywhere; }" --tests "node scripts/test-in-electron.mjs test/inspection-sheet-view.test.ts -t least" --out "<scratch>/mutants-index"
agentic mutate: 5 mutants, 3 red, 2 SURVIVED, 0 with no verdict (328.1s)
```

In `view/inspection.ts`, the sentence's guard inverted and its cache counts swapped both went red under the `logic` case.

```
agentic mutate src/renderer/view/inspection.ts --replace 'if (line.tokens !== null) facts.push(' 'if (line.tokens === null) facts.push(' --replace 'cache ${line.tokens.cacheRead} read and ${line.tokens.cacheWritten} written.`);' 'cache ${line.tokens.cacheWritten} read and ${line.tokens.cacheRead} written.`);' --tests "node scripts/test-in-electron.mjs test/view-inspection.test.ts"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (4.8s)
```

In `sheet.ts`, the six captions replaced by the pull request body's eight went red under the case; the unused import of `STAGE_COLUMNS` added beside the new one survived, which changes no behaviour; and the time cell's undivided string, with no span, timed out waiting for the machine's slots and has no verdict. So the case holds that a time never breaks inside its hours or its minutes only where a time meets a width that breaks it, and no run showed whether any time of the case did.

```
agentic mutate src/renderer/sheet.ts --replace '...SHEET_COLUMNS.map(' '...STAGE_COLUMNS.map(' --replace 'import { SHEET_COLUMNS, type Back' 'import { STAGE_COLUMNS, SHEET_COLUMNS, type Back' --replace 'if (parts === null) cell.append(part("whole", time ?? ""));' 'if (parts === null) cell.append(time ?? "");' --tests "node scripts/test-in-electron.mjs test/inspection-sheet-view.test.ts" --out "<scratch>/mutants-sheet"
agentic mutate: 3 mutants, 1 red, 1 SURVIVED, 1 with no verdict (667.5s)
```

The screenshot run, `pnpm --filter @owlery/desktop run screenshots` with `OWLERY_SCREENSHOT_THEMES=register`, passed the picked view's step after the change to `screenshots-views.ts` and then ended at the case's own limit of 300 s in a run that waited for other worktrees' runs on the machine, so it exited 1 in both runs taken after the change, with 316 and 308 of its files written. The 23 shots of the views that draw the sheet (`finished`, `picked`, `lapsed`, `view`, `cleared-again` and `came-back-sheet`, in Night watch's dark and light and in Register's dark and light) stand in `screenshots/` of the work item's directory, from the second run, and `register-light-came-back-sheet.png` is the one of them the run did not reach. Round 1's line in `register-dark-picked.png` shows six columns and the sentence of tokens in its second row, read with the Read tool.

The `Fast checks` key is absent from `agentory/config.json`, so no repository-wide fast check ran.
