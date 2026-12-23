# Review round 2: 1797981004-a-workflow-and-an-inspector-module-are-edited-in-the-window

```aicd
target: 067f6247a, fixes 876dd9a06..067f6247a
```

## Findings

## Confirmations

```aicd
confirms: round-1#1
```

What holds: a head drawn again keeps its scroll, that of the titles in it, and the keyboard (`apps/desktop/src/renderer/files-view.ts`, `keepingKeyboard`). In the probe, at 1440 by 420, all three stood as before a commit, with the keyboard in the text and on the titles.

- A person who opens another file starts at its top. `drawFile` draws that file's head first with no reading in it, and only a head that holds a reading is bounded and scrolls (`apps/desktop/src/renderer/index.html:733`), so the scroll set on it stays 0. Leaving the tab or the view empties the place, so no older head is read there.
- A head that shrank kept the keyboard on its menu and stood at the end of what it can scroll. The case the fix added holds a head that grew.
- A person who scrolls or tabs is not moved back. The function reads the place and the keyboard, draws and gives both back in one step of the page, with no wait between them. In the probe a timer moved the keyboard and the scroll every few milliseconds through six redraws, and no scroll was set back and no menu took the keyboard from where it had gone.

```aicd
confirms: round-1#2
```

What holds: the button of a fact with the same title gets the keyboard back after the list is drawn anew, in the same step of the page (`apps/desktop/src/renderer/work-item-view.ts`, `showView`). It takes the keyboard only where a button of that list held it as the draw began, so it takes it from no place a person moved to. Round 1's break is now a red case.

```aicd
confirms: round-1#3
```

What holds: both breaks that survived in round 1 now turn the case written for each red.

```aicd
confirms: round-1#4
```

What holds: the break of the arm `read === null`, which survived in round 1, now turns the added case red, and that case alone.

What matched: the changed sentence on the other work items. `savesSays` picks a work item by what its branch chooses, and "reads what its own branch holds" is true whether that branch holds the file or not. S25, both editions of `docs/product.md` and `docs/design.md`, the copies in `## Rule changes`, `user-flow.md`, `changelog.md` and the comments say the same. The three new rows of *Judgments of the run* hold at the target.

What matched: the seams of the fix diff are the two calls of `keepingKeyboard` in `showFiles`, `fileDraws.draw` around `takeReadRefused`, and the fact list drawn anew. A case fails on the break of each.

One subject: `apps/desktop/test/workflow-edit.test.ts` it holds what a workflow file's or a module's head does in the built app, its reading, its menus, what it says of a save and what it keeps through a redraw, over one app and one repository. The case of the keyboard on a fact's "Open file" belongs to it by the button this work added. At 799 lines the file has no room under the guide of 800, so the next subject's cases need a file of their own.

One subject: `apps/desktop/src/renderer/index.html` the fix does not touch it, and round 1's reason stands: it holds the page's markup and style with no logic.

The two lines of `case-candidates.mjs` are those of round 1, `EditView` and `VIEWS`. They name no case, and the fix touches neither, so both stand. The fix's cases gave no line.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether #1855 should also name the keyboard in a file's text. Where a commit changes a file with no unsaved text, the file is drawn anew and the keyboard goes from its text to the page's body. The probe showed it once, and by reading the base draws such a file the same way, so it stood before this work. | `apps/desktop/src/renderer/files-view.ts`, `drawFile` | the orchestrator |
| Whether the system's own menu on macOS stays open through an answer, carried from round 1 | `gaps.md` `## Not verified` | the orchestrator's run before the preflight |
| The whole suite, the lint and the typecheck at the target | `gaps.md` `## Not verified` | the orchestrator's broad run |

## Probes

`test_tmp_round.test.ts` held the setup of `workflow-edit.test.ts` and one case, in a clone at the target. Each `agentic mutate` ran with `--cwd apps/desktop` and `node scripts/test-in-electron.mjs <the file named>` as its tests, and its run without the break was green.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_round.test.ts`: at 1440 by 420, an empty commit with the head scrolled and the keyboard in the text, then with it on the titles | Head's scroll 60 px before and after, then 174 px before and after. Titles' scroll 9 px before and after. The keyboard stayed. |
| The same run: a timer that moves the keyboard and the head's scroll every 3 ms through six commits, three of which change the file | No scroll set back. The keyboard moved by a redraw once, from the text to the body, as `## Not judged` says. |
| The same run: a commit that leaves the file with no stage, with the keyboard on the menu of the inspector module | The head's scroll went from 174 px to 35 px, the end of the shorter head, with the keyboard on the menu. |
| The same run: another file opened from a head scrolled to its end | Scroll 0 px, with 208 px to scroll. |
| `agentic mutate apps/desktop/src/renderer/files-view.ts`: `keepingKeyboard` taken from around `drawFile`, against `test/workflow-edit.test.ts` | Red: "keeps the keyboard on a menu where a commit changes the file" and "keeps, in a low window, the head's scroll". |
| The same: `fileDraws.draw` taken from around `takeReadRefused` | Red: "keeps an open menu where the daemon refuses a read of the file", and two cases after it. |
| The same: `keepingKeyboard` taken from around `drawHeadAgain` | Red: "keeps an open menu and the press that opened it" and "keeps, in a low window, the head's scroll". |
| The same: `after.scrollTop = top` removed | Red: "keeps, in a low window, the head's scroll". |
| `agentic mutate apps/desktop/src/renderer/work-item-view.ts`: the keyboard not given back to the fact's button, against `test/workflow-edit.test.ts` | Red: "keeps the keyboard on a fact's "Open file"". |
| `agentic mutate apps/desktop/src/daemon/inspection-state.ts`: the arm of `read === null` gives null, against `test/inspection-state.test.ts` | Red: "names the workflow the head chooses and its module where the reader gives none", alone. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | Named `apps/desktop/src/renderer/index.html` alone, 2097 lines from 2077, as in round 1. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | Printed `EditView` and `VIEWS`, as in round 1. |
