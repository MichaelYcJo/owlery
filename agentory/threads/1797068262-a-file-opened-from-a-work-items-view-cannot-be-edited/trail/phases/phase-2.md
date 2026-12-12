# Phase 2: 1797068262-a-file-opened-from-a-work-items-view-cannot-be-edited

## What this phase found

The frame held for this phase. It was read with the rows of `frame/plan.md` *Judgments of the run*, none of which opens as a correction row, and against #180's merged code and phase 1's daemon. The gaps and the choices below are the phase's. `renderer.ts` stood past the guide of `scripts/file-sizes.mjs` before the phase, at 838 lines at `658d1645b`, and grew by one line, the import of the save's handlers. The edit's own code stands in `file-edit.ts` and its words in `view/file-edit.ts`, as `frame/design.md` *Scope* item 6 places them. Judged against `docs/architecture.md` *Overall layout*.

**#180's merged code against the frame.** The answer `worktreeFile` reached the window without `edit`, since `files-view.ts#takeWorktreeFile` copied five of its fields. It now copies `edit` too, and leaves it absent where the daemon sent none (E17). The tab's file head is built by `fileHead` in `files-view.ts`, which the edit fills. No difference from #180's H1, H2, H3 or H5 was met.

**#180's cases and places this phase narrows** (`frame/plan.md` *Alternatives considered*, the last `left to the build` row):

- `test/files-view.test.ts`, the case of #180's S3: it asserted `contenteditable` `false` for `src/committed.txt`, a tracked file of a free work item, which now takes typing. The assertion is gone, and the title no longer says "read-only". The case's other assertions stand. E1's case of `test/file-edit.test.ts` holds that such a file takes typing. Its E2 and E3 cases hold the read-only drawing.
- The cases of #180's S7 and S8 in that file open no edit, so they stand as written. Phase 3 changes S8's leaving (E15).
- Places that said the file is drawn read-only: the head comment of `files-view.ts`, the head comment of `diff-editor.ts`, and the docstring of its `READ_ONLY`, which now names the editable drawing as the one that shares none of it. The rule `#files .file-head .path` of `index.html` lost its `flex: 1`, so the unsaved mark stands beside the path.
- A read again whose text is the text the drawing holds now draws the head alone and keeps the drawing. Before this phase, every read again drew the file anew. The drawing then keeps the keyboard and the caret. #180's S7 case still holds the line in sight.
- An editable file whose line breaks are all `\r\n` is drawn with the `\r` out of each line's text. #180 drew every file with lines split at `\n` alone, so each such line held its `\r`. A file that cannot be edited is drawn as before.

**Choices taken from `left to the build` rows of `frame/plan.md` *Alternatives considered*:** none met this phase.

**Gaps of the frame, filled.** Each is read by the proofer, and by phase 3's builder where it says so.

- *How the window tells git's output (E7) from the daemon's sentence (E5, E6) in H3's `uncommitted`.* H3 carries both in one field. The window reads `uncommitted` as git's output where the save it sent was to commit (`commits` of H2 at the press) and nothing was committed. It then says "Saved, and the commit was refused, so the change stands in the Changes tab's changes not staged." and draws the output under that sentence, in the fixed-width face. Otherwise it says "Saved. " and then the daemon's sentence. A file whose state changed between its read and its save draws the daemon's sentence as if it were git's output. Judged against `frame/design.md` H3 and E7.
- *The window's sentences.* A commit reads "Saved and committed <7 digits>.". A held work item with an unsaved edit reads the daemon's reason, then "The edit is kept here and not saved." (E10). A daemon of an earlier build reads `view/file-edit.ts#EDIT_UNKNOWN_SAYS`. That sentence also stands where the lists carry no `handHeld`, and where the daemon answers a save with `unknown` (E17).
- *Where the edit's parts stand in the head.* The unsaved mark stands after the path. The field and "Save" stand after "Open in editor", so #180's cases still find "Open in editor" as the head's first button. The sentences stand under them, each on a line of its own.
- *When the field and "Save" stand.* Each stands only while the text is unsaved. ⌘S in the field saves, beside ⌘↩. Once a save from the field leaves no unsaved text, the field goes, and the keyboard goes back to the drawing.
- *How long "Save" waits.* "Save" waits until the read that follows the save's answer has come, as well as while the save is on its way. A second save sent before that read would carry the `read` the first save replaced, and the daemon would refuse it as changed on disk. Phase 3's builder reads this rule.
- *What a read again does to an unsaved edit* (`file-edit.ts#editTakes`). The unsaved text is never replaced. The edit takes the read's `edit` only where the read's text is the text the edit started from or last saved. A refused read again of such a file leaves the drawing as it stands. The refusal is said in the tree's place, if anywhere. Phase 3 builds E13's notice on this rule, and its builder reads it.
- *The refusal of a save whose edit the tab let go* (leaving the tab, phase 2) is said in the status line, and its answer is let go.
- *The text the drawing holds* (`view/file-edit.ts#fileTextParts`, `fileTextOf`). The drawing holds the lines between the byte order mark and the last line's line break. Text typed or pasted with any line break is split at it, and a save joins the lines with the file's own line break.
- *A marked line in an editable drawing.* Each marked line is held by where it starts. A change maps that position past what it inserts there, so a line break typed at a marked line's start moves the mark down with the line.
- *Which keys the editable drawing binds.* It binds only undo and redo (`history()` and `historyKeymap` of `@codemirror/commands`) and ⌘S. `defaultKeymap` was first included. Its mutant survived every case, because the page's own keys moved the caret, broke lines and deleted text. So it was removed, since a binding no case needs is a feature nobody asked for. Judged against `skills/implement/SKILL.md` *The build holds to the request*.
- *The control of the way back in the file's head.* The head holds one control for the window, drawn for the work item of the file shown. It stands where `view/new-inspection.ts#wayBackStands` says, as the commit bar's does.

**Departures from the frame.** `pnpm install` added, beside `@codemirror/commands` 6.11.2, the packages it depends on: `@codemirror/language` 6.13.1, `@codemirror/streamparser` 6.0.0, `@lezer/common` 1.5.7, `@lezer/highlight` 1.2.5 and `@lezer/lr` 1.4.13. Each declares the MIT licence in its `package.json`. `frame/plan.md` *Operational impact* names the one dependency alone.

**What phase 3 needs from this phase.**

- The edit lives in `file-edit.ts#edit`, one for the tab, and `dropEdit` lets it go. `files-view.ts#dropFiles` calls `dropEdit`, and so does a draw of a file with no text. E15 replaces that leaving.
- `editTakes` answers `kept` for every read of a file with an unsaved text, and keeps the edit's start where the read's text differs. E13's notice is the place to say so.
- The drawing's `taken()` gives the text sent and the mark that settles it, so the saved text becomes the one the drawing is compared against. E14 reads the document there, after a composition has ended.
- `test/file-edit.test.ts` runs its cases in order on one app. Each case leaves the files as the next one expects them, and the last one moves the worktree away.

**Copy, cut and paste** reach the drawing in E1's case as the page's clipboard events, raised with a `DataTransfer` of the case's own. So that case does not reach the system's clipboard or the app menu's Edit roles. It holds what CodeMirror's view takes of those events, and the machine's clipboard is never written.

**Seen red and mutation claims.** Each case the phase adds stands on units it adds. Each was shown able to fail by `agentic mutate`, run in `apps/desktop` after the commit that holds it.

Over `view/file-edit.ts` at `d177b61fe`: each arm of `editIs`, `saveKeyDoes`, `savedSays` and `saveRefusalSays`, and each part of `fileTextParts` and `fileTextOf`.

```
agentic mutate src/renderer/view/file-edit.ts --replace ... (18 pairs) --tests "node scripts/test-in-electron.mjs test/view-file-edit.test.ts --bail=1"
agentic mutate: 18 mutants, 18 red, 0 SURVIVED, 0 with no verdict (14.9s)
```

Over `diff-editor.ts#drawEditable` at `b19f2aea9`: the ⌘S binding, `history()`, `defaultKeymap`, the swap of editability, the marks' mapping, `edited`, `settle`, `text`, `focus`, the cut of the text, and the call of `changed`. The one that survived was `defaultKeymap`, which `ae26a4521` removed, as the gaps above state.

```
agentic mutate src/renderer/diff-editor.ts --replace ... (11 pairs) --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/file-edit.test.ts --bail=1"
agentic mutate: 11 mutants, 10 red, 1 SURVIVED, 0 with no verdict (266.2s)
```

Over `file-edit.ts` at `ae26a4521`, 29 mutants: the unsaved state and the view's redraw on its change; each term of `canSave`; ⌘S's move to the field; the message and the `read` sent; the refused class and git's output; each part `drawParts` shows or hides; `holdEdit`; each arm of `editTakes`; each step of `takeFileSaved`; the refusal's release of the save; and the read-only drawing of a file that cannot be edited.

```
agentic mutate src/renderer/file-edit.ts --replace ... (29 pairs) --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/file-edit.test.ts --bail=1"
agentic mutate: 29 mutants, 26 red, 3 SURVIVED, 0 with no verdict (752.6s)
```

Two of the three that survived were then held by cases of `05ebecf39`. One case presses ⌘S on a file with nothing unsaved and counts the saves the page sends. The other draws `mixed.txt` read-only with its lines split as git splits them:

```
agentic mutate src/renderer/file-edit.ts --replace 'current.unsaved && current.saving === null' 'current.saving === null' --replace 'if (!editable) {' 'if (false) {' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/file-edit.test.ts --bail=1"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (24.5s)
```

The third mutant took `!current.readAfterSave` out of `canSave`, and it still survives. No case holds the page between a save's answer and the read after it, since the read's answer cannot be held from the case. Not mutated: the guard `if (on === editable) return` of `drawEditable#editable`, the early return of `changed`, and the `dropEdit` calls on leaving. The first two only spare work. Phase 3's E15 replaces the third.

Over `files-view.ts` at `b19f2aea9`: `edit` copied from the answer, the head's version, the kept drawing on a refused read, the head drawn alone, and `holdEdit` in `showFiles`.

```
agentic mutate src/renderer/files-view.ts --replace ... (5 pairs) --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/file-edit.test.ts --bail=1"
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (138.8s)
```

The tab's mark in `work-item-view.ts` and `tabs.ts`, each one mutant, at `b19f2aea9`, then the window's two handlers in `renderer.ts` at `05ebecf39`:

```
agentic mutate src/renderer/work-item-view.ts --replace 'unsavedIn(workItem.id)' 'false' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/file-edit.test.ts --bail=1"
red: the cases failed against the mutation (exit 1) (47.2s)
agentic mutate src/renderer/tabs.ts --replace '...(unsaved ? [unsavedMark()] : [])' '' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/file-edit.test.ts --bail=1"
red: the cases failed against the mutation (exit 1) (47.4s)
agentic mutate src/renderer/renderer.ts --replace 'worktreeFileSaved: takeFileSaved,' 'worktreeFileSaved() {},' --replace ' || takeSaveRefusal(message.requestId, message)) return;' ') return;' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/file-edit.test.ts --bail=1"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (85.1s)
```

The CSS of `index.html` adds no behaviour a case reads. The screenshots of phase 4 show it.

**Suites and runs**, all in `apps/desktop` at `05ebecf39`, executed. The plan row's files, the built-app ones under `OWLERY_BACKGROUND=1`:

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/view-file-edit.test.ts test/file-edit.test.ts test/files-view.test.ts
Test Files  3 passed (3)
```

`node apps/desktop/scripts/tests-reading.mjs` over the phase's 13 changed paths since `658d1645b` printed 468 files, every test file, because `apps/desktop/package.json` and `pnpm-lock.yaml` are among the paths. That whole-suite set is the broad gate's, and `gaps.md` *Not verified* names it. Over the other 11 paths it printed 54 files: 48 of the layer `app`, every file of that layer, and 6 others:

```
node scripts/test-in-electron.mjs test/citations.test.ts test/file-sizes.test.ts test/role-bundle-shared-skills.test.ts test/tests-reading.test.ts test/themes.test.ts test/view-file-edit.test.ts
Test Files  6 passed (6)
OWLERY_BACKGROUND=1 pnpm run test:app
Test Files  41 passed | 7 skipped (48)
```

`test/file-edit.test.ts` once slowed, and the typecheck:

```
OWLERY_BACKGROUND=1 OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/file-edit.test.ts
Tests  11 passed (11)
pnpm run typecheck
exit 0
```

The run on the real path for *Done when* 1 and 2 is `test/file-edit.test.ts`. It starts the built app with its own daemon on a git repository whose branch holds a cleared inspection. It saves `.env` and reads the branch's head and the inspection as they were. It saves a tracked file with a message and reads the disk, the new commit, the lapsed inspection and "New inspection" in the file's head and at the view's foot. It then tells the pane's session as working, and reads the drawing read-only with the sentence in its head. No lint or formatter is configured in `apps/desktop`. The frame holds no keep file.
