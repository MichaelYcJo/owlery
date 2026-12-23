# Phase 2: 1798039754-a-redrawn-list-keeps-the-keyboard

## What this phase found

**A control the draw turns off or hides counts as gone (departure from H1).** H1 has `keepKeyboard` do nothing where the old element still stands. The summary's second control stays in the page and is hidden, and K4 gives the main control the keyboard then. So `apps/desktop/src/renderer/keyboard.ts#keepKeyboard` does nothing only where the old element stands neither disabled nor hidden. A draw that takes the keyboard off a control that still stands, by a `blur()` for one, keeps it off.

**K4 says more than the inbox does.** K4 has Enter act on nothing once the control is gone. On the inbox and the history the list's own key opens the selected line where the keyboard is on the page (`apps/desktop/src/renderer/renderer.ts#onKey`), as the third row of `frame/plan.md` *Alternatives considered* says. The build left that key as it is. The case holds that no control takes the keyboard and that Space opens nothing.

**The rule in both editions of `docs/architecture.md` names the places of this phase alone**: the sidebar's repositories, its status line, the lines of the three list screens and the summary. It says that the window's other places do not go through the module yet. Phases 3 and 4 widen that list, and the summary's and the settle's exceptions with it, as each makes its places true. It stands after the paragraph on a press that outlasts the lists.

**What phases 3 and 4 build on:**

- A draw is wrapped as `keepKeyboard(place, draw, gone)`, and `gone` runs after the draw, so what it needs of the old drawing is read before the call, as `apps/desktop/src/renderer/list.ts` reads whether the keyboard was on a line.
- A focus listener of a control hears the give-back as it hears a person's focus. The lists' lines select at a focus, so `list.ts` keeps its listener quiet while its draw runs. Another place whose controls act at a focus needs the same.
- `focusVisible` is passed at each give-back. Without it Chromium drew a ring where the mouse had put the keyboard on the control and a key had been pressed since.
- `apps/desktop/test/keyboard-place.test.ts` redraws through the refresh button's own click, which leaves the keyboard alone. Its `atTheDraw` runs a script inside a draw. Its cases share one app and archive all three work items by the end.

**Choices of the rows left to the build.** An address is a verb and the id the daemon gives, and for a draft and a failed tag the address of its page on GitHub, since one repository can hold two drafts of one tag. Where GitHub gives a draft another address, the row counts as gone. A failing case is named by its repository's id, its file and its name, so `apps/desktop/src/renderer/view/failing-cases.ts#FailingRow` holds `repositoryId`: two repositories can have one name. The sidebar's repositories and its status line are two places, since the status line is also drawn alone.

**The explicit focus after a press of a repository's fold and of "Show every work item" stays**, since the frame's `## Removes` does not name it and the second goes to another control on purpose.

The cases were seen red against the window before the change. K4's case and the summary's passed there: nothing took the keyboard before either, and the summary had a give-back of its own. The breaks below hold those two.

```
agentic red --from 621931926 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/keyboard-place.test.ts --bail 1'" apps/desktop/src/renderer
agentic red: red (exit 1 with the paths as 621931926 holds them, exit 0 at HEAD ed0ac6bf7; 0 of 1 paths did not stand at 621931926, and 1 files of HEAD's were taken out; 9.3s): a file HEAD holds under the paths did not stand at 621931926, so a case that loads one fails at its import whatever the change did; read the failing line above
```

No case loads `keyboard.ts` by import. The run of the whole file against the window before the change failed eight of its ten cases, the first with "the keyboard on #repositories button.fold after the draw, and it is on the page".

Each break of the module: a give-back that scrolls, one that turns the ring round, one that ignores an old control that stands, one that takes the keyboard from an element the draw gave it to, one with no selection, one with no `gone`, and one that finds no control again. `$T` stands for the `--tests` command of the run above:

```
agentic mutate apps/desktop/src/renderer/keyboard.ts --replace "preventScroll: true" "preventScroll: false" --replace "focusVisible: ringed" "focusVisible: !ringed" --replace "focusVisible: ringed }" "} as Focus" --replace "if (stands(on)) return;" "" --replace "if (after !== null && after !== document.body && after !== on) return;" "" --replace " && after !== on) return" ") return" --replace "setSelectionRange(...selection)" "focus()" --replace "give(gone?.());" "" --replace 'if (!give(again)) {' "if (true) {" --tests "$T"
agentic mutate: 9 mutants, 7 red, 2 SURVIVED, 0 with no verdict (57.8s)
```

The two that survived were the give-back with no `focusVisible` and the one that takes a control the draw turned off for one that took the keyboard. Two assertions were written, a draw after a key in the case of K14 and a control turned off in the summary's case, and both breaks fail there:

```
agentic mutate apps/desktop/src/renderer/keyboard.ts --replace "focusVisible: ringed }" "} as Focus" --replace " && after !== on) return" ") return" --tests "$T"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (20.3s)
```

The seams between the module and `list.ts#listScreen`, `sidebar.ts#showSidebar`, `sidebar.ts#showStatus` and `summary.ts#redrawSummary`, each call taken out, with the listener that selects at a give-back, a `gone` that also takes a draft's keyboard, and four addresses taken away:

```
agentic mutate apps/desktop/src/renderer/list.ts --replace "!drawing && selected" "selected" --replace "onLine && selected" "selected" --replace "keepKeyboard(lines, draw, () => (onLine && selected !== undefined ? lineButton(selected) : null));" "void onLine, void keepKeyboard, draw();" --tests "$T"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (24.1s)
```

```
agentic mutate apps/desktop/src/renderer/sidebar.ts --replace "keepKeyboard(repositories, () => drawRepositories(tree));" "drawRepositories(tree);" --replace "keepKeyboard(status, () => {" "((place: HTMLElement, run: () => void) => run())(status, () => {" --replace 'button.dataset.keyboard = `older-check ${String(repositoryId)}`;' "" --replace 'button.dataset.keyboard = `earlier-records ${String(repositoryId)}`;' "" --replace 'every.dataset.keyboard = "show-every";' "" --tests "$T"
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (21.8s)
```

```
agentic mutate apps/desktop/src/renderer/summary.ts --replace "keepKeyboard(screen, draw, () => main)" "keepKeyboard(screen, draw)" --replace "keepKeyboard(screen, draw, () => main)" "draw()" --replace 'second.dataset.keyboard = "open-inbox";' "" --tests "$T"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (27.1s)
```
