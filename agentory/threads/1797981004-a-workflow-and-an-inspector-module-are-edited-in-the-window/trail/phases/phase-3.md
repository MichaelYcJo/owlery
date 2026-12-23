# Phase 3: 1797981004-a-workflow-and-an-inspector-module-are-edited-in-the-window

## What this phase found

**Departures from the frame.**

- *A choice names its place by a list of names, and no key of H1.* `frame/design.md` *Scope*, item 4, gives a choice's span from "a text, a key and a value". `apps/desktop/src/renderer/view/json-places.ts#valueSpan` takes the text and the names from its top, `["stages", "round", "model"]`, each matched whole. A stage's name may hold a dot, so a joined key can name two places, and H4 answers with the nearest name held where a choice must write nothing. H4 stays the rule of the mark alone.
- *More files than the modules of items 4 and 5.* The hold that keeps an open menu and a press through an answer is `apps/desktop/src/renderer/press.ts#holdMenus`. The window's one hold moved from `renderer.ts` to the new `apps/desktop/src/renderer/draws.ts`, since the Files tab and the reading now share it. `apps/desktop/src/renderer/files-view.ts` takes the answer of a file's read through it, so every file of the Files tab waits for the release of a press before it is drawn again, as the lists already did (#1645).
- *The modules offered are plain files.* H5 and S21 say each module file the head's commit holds. A link of a module file's name is left out, since the loaders refuse one, and S21's reason applies to it: the menu offers nothing the loaders would refuse for the file's kind. A module whose text the loaders refuse is offered, as H5 has it, and the reading then says the refusal.

**Gaps of the frame filled**, for the orchestrator to write into the frame and the round to read:

- *A stage, or a workflow, whose key is missing.* S18 offers a menu for each stage, and a choice writes over a value, so a key the text does not hold has no menu. Its row says "The text holds no `model` here." The person types the key, and the loaders' refusal says it is missing. Inserting a key would have to choose its place and its line's form in the person's text, which no line of the frame gives.
- *The sentences of S20.* "The provider and the model of each stage and the inspector module are chosen here once the text holds JSON." and its forms for a module and for a text that is no object stand in the rows' place. A `stages` or a stage that is no object says so on its own row.
- *A value that is none of the choices* stands as `sonnetx (not offered)`, an option that cannot be chosen, cut at 40 characters.
- *The row of a module file's one stage* is named by the key it stands under, `stage`, since the stage has no name of its own there.
- *When the menus follow the text*: after the same pause of 250 ms as the reading, and at once where the file turns read-only or back. In between, a menu may show what the text held a moment ago. A choice reads the text again as it is made, and writes nothing where the text no longer holds the key.
- *⌘ or Ctrl with a key on a menu does what it does in the text.* A person who chose from the keyboard undoes and saves without leaving the menu.
- *Two choices are two steps of undo*, however close they come, and a choice joins no typing before or after it.
- *The caret inside a value written over* keeps its place in it, and stands before the value's last quote where the new value is shorter.
- *The keyboard on a menu stays there through a head drawn again*, as after a commit of the branch.
- *Where the reading was not made* (`unread` of H3), the answer holds no `choices`, so the menus go with it.

**A defect of phase 2 put right**: `apps/desktop/src/renderer/view/json-places.ts#lineOfKey` found no place in a text that opens with a byte order mark, so a refused key's line was not marked there, while the daemon reads such a text. Both reads of that file now skip the mark.

**Choices taken from rows of `frame/plan.md` *Alternatives considered* that leave them to the build:**

- Row 10: the head comments of `files-view.ts`, `press.ts`, `workflow-edit.ts` and `diff-editor.ts`, under `apps/desktop/src/renderer/`, say what the change adds.
- Row 11: the menus stand under the reading, as the head's last element.
- Row 12: `renderer.ts` needed no cut. It holds 944 lines.

**What the next phase needs:**

- `apps/desktop/src/renderer/workflow-edit.ts#hostReading` appends the reading and the menus to the head. The sentence of the work items is a third element there.
- What a message of the daemon changes in the file's head is drawn through `apps/desktop/src/renderer/draws.ts#fileDraws`, or an open menu closes under the person. A change of the head's height goes through `workflow-edit.ts#keepingLines`, or the line being typed moves.
- At the scene's window size the head of a workflow file of five stages takes 316 px of 722 with a refusal of three lines, so one more sentence takes from the text's 406 px.

**A stand-in in a case.** On macOS a press opens a menu of the system's own, which no case can read or close and which would stand on the person's screen. The case of the open menu gives the menus Chromium's in-page form by a style it adds, and `select:open` holds in that form. That it holds for the system's menu too was not run, and is a row of `gaps.md`. Where it did not hold, an answer that comes meanwhile would redraw the head under the open menu.

**The run on the real path** is the case of S18 and S19 in `apps/desktop/test/workflow-edit.test.ts`: the built app on a temporary repository with its own daemon and real git. From the keyboard alone, the round's model `sonnetx` is chosen as another in its menu, undone, done again and saved with a message. The commit at the branch's head changes that one path, and its text is the text before with that one value changed.

**The runs.** `node apps/desktop/scripts/tests-reading.mjs` prints 372 test files for the changed paths. 366 of them come from `apps/desktop/src/daemon/workflow.ts`, whose one change is the word `export` before `PROVIDERS`, and 227 from `workflow-draft.ts`, which the daemon's entry reaches. The phase ran every built-app file of the listing, each file of the layers logic, process, daemon and pty that imports a changed module by its name, and what the listing prints for the other changed paths. The rest is the broad run's row of `gaps.md`.

In that run, of 104 files at fab39a177, 836 cases passed, 18 were skipped by the variable each waits for, and 8 failed, in three files. Run again in one run with the five files left, `machine-dialog.test.ts` and `release-dialog.test.ts` passed, and one case of `draft-releases-view.test.ts` lost the keyboard to the page; that file passed alone in a third run. The launcher's records hold a failure of the same case on three branches without this change, on 2026-12-22 and 2026-12-23, and one of the case of `release-dialog.test.ts` on a fourth. `workflow-edit.test.ts`, `workflow-draft.test.ts` and `daemon-workflow-drafts.test.ts` passed under `OWLERY_TEST_SLOW=1`.

In the blocks below `<scratch>` is the builder's scratch folder. The built-app runs held `OWLERY_BACKGROUND=1`. Each new case was seen red against a break of the unit it holds. `apps/desktop/src/renderer/view/json-places.ts`:

```
agentic mutate apps/desktop/src/renderer/view/json-places.ts --replace 'text.startsWith("\uFEFF") ? 1 : 0' '0' --replace 'heldBy(text, from).findLast(' 'heldBy(text, from).find(' --replace '    if (next === undefined) return null;' '    if (next === undefined) break;' --replace $'  try {\n    JSON.parse(text.slice(from));\n  } catch {\n    return null;\n  }\n' '' --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/view-json-places.test.ts --bail=1" --out <scratch>/j
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (11.4s)
```

`apps/desktop/src/renderer/view/workflow-edit.ts`:

```
agentic mutate apps/desktop/src/renderer/view/workflow-edit.ts --replace 'options.includes(value) ? value : null' 'value !== "" ? value : null' --replace 'words.length > NOT_OFFERED_MOST' 'words.length > 400' --replace '&& value.trim() !== ""' '' --replace '.replace(/\s+/gu, " ")' '' --replace 'if (choices === undefined) return null;' 'if (choices === undefined) return { rows: [], says: null };' --replace 'text.replace(/^\uFEFF/u, "")' 'text' --replace 'if (top === null) return' 'if (false) return' --replace 'if (stage === null) return' 'if (false) return' --replace 'Object.hasOwn(held, part) ?' 'true ?' --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/view-workflow-edit.test.ts --bail=1" --out <scratch>/v
agentic mutate: 9 mutants, 8 red, 1 SURVIVED, 0 with no verdict (19.9s)
```

The survivor was a check that `valueSpan` makes too, and is removed. `apps/desktop/src/renderer/press.ts#holdMenus`:

```
agentic mutate apps/desktop/src/renderer/press.ts --replace 'if (!open()) runKept();' 'if (true) runKept();' --replace $'      hold.draw(settle);\n    });' $'      settle();\n    });' --replace $'      kept.add(draw);\n      hold.draw(settle);' $'      kept.add(draw);\n      settle();' --replace 'else if (!asks) ask();' '' --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/press.test.ts --bail=1" --out <scratch>/p
agentic mutate: 4 mutants, 3 red, 1 SURVIVED, 0 with no verdict (9.7s)
```

The survivor, a kept draw run in a press that begins as the menu closes, is red since the second case of `holdMenus` holds such a press:

```
agentic mutate apps/desktop/src/renderer/press.ts --replace $'      hold.draw(settle);\n    });' $'      settle();\n    });' --timeout 2400 --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/press.test.ts --bail=1" --out <scratch>/p
red: the cases failed against the mutation (exit 1) (7.7s)
```

`apps/desktop/src/daemon/workflow-draft.ts#draftChoices`:

```
agentic mutate apps/desktop/src/daemon/workflow-draft.ts --replace 'const name = plain ? draftNamed(path)?.name : undefined;' 'const name = draftNamed(path)?.name;' --replace 'name === undefined || name === OWL_CHAIN' 'name === undefined' --replace '...modules.sort()' '...modules.sort().reverse()' --replace 'await heldWithFolder(worktree, commit, [' 'await heldWithFolder(worktree, "HEAD", [' --timeout 2400 --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/workflow-draft.test.ts --bail=1" --out <scratch>/dr
agentic mutate: 4 mutants, 3 red, 1 SURVIVED, 0 with no verdict (20.9s)
```

The page, `apps/desktop/src/renderer/workflow-edit.ts`:

```
agentic mutate apps/desktop/src/renderer/workflow-edit.ts --replace 'menus.get(JSON.stringify(each.names)) ?? madeMenu(each.names)' 'madeMenu(each.names)' --replace $'    if ((event.metaKey || event.ctrlKey) && reading?.drawing?.key(event) === true) event.preventDefault();\n' '' --replace $'  if (reading !== null) reading.chosen = null;\n' '' --replace 'keepingLines(current, () => putChoices(current, shown, disabled));' 'putChoices(current, shown, disabled);' --replace 'const disabled = !drawing.takesTyping();' 'const disabled = false;' --replace $'      drawMark(current);\n      drawChoices(current);\n    });' $'      drawMark(current);\n    });' --timeout 2400 --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/workflow-edit.test.ts --bail=1" --out <scratch>/w
agentic mutate: 6 mutants, 5 red, 1 SURVIVED, 0 with no verdict (326.7s)
```

The write over a span, `apps/desktop/src/renderer/diff-editor.ts#drawEditable`:

```
agentic mutate apps/desktop/src/renderer/diff-editor.ts --replace 'const span = editable ? at(' 'const span = true ? at(' --replace ', annotations: isolateHistory.of("full")' '' --replace ', selection: { anchor: kept(anchor), head: kept(head) }' '' --replace $'      afterComposition(() => {\n        const span' $'      [0].forEach(() => {\n        const span' --timeout 2400 --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/workflow-edit.test.ts --bail=1" --out <scratch>/d
agentic mutate: 4 mutants, 3 red, 1 SURVIVED, 0 with no verdict (216.1s)
```

The seams with the Files tab, `apps/desktop/src/renderer/files-view.ts` and `apps/desktop/src/renderer/draws.ts`:

```
agentic mutate apps/desktop/src/renderer/files-view.ts --replace '  fileDraws.draw(() => takeRead(message));' '  takeRead(message);' --replace 'else if (current.drawn.head !== headKey) keepingKeyboard(() => drawHeadAgain(workItem, current));' 'else if (current.drawn.head !== headKey) drawHeadAgain(workItem, current);' --replace $'  holdChoices();\n' '' --timeout 2400 --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/workflow-edit.test.ts --bail=1" --out <scratch>/f
agentic mutate: 3 mutants, 2 red, 1 SURVIVED, 0 with no verdict (120.3s)
```

```
agentic mutate apps/desktop/src/renderer/draws.ts --replace '#files select:open' '#files select:not(*)' --timeout 2400 --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/workflow-edit.test.ts --bail=1" --out <scratch>/r
red: the cases failed against the mutation (exit 1) (55.8s)
```

The four survivors are red since fab39a177: a read of another commit than the one asked for, rows that come back and move the line being typed, two quick choices undone in one step, and a menu that waits for a reading to be disabled:

```
agentic mutate apps/desktop/src/daemon/workflow-draft.ts --replace 'await heldWithFolder(worktree, commit, [' 'await heldWithFolder(worktree, "HEAD", [' --timeout 2400 --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/workflow-draft.test.ts --bail=1" --out <scratch>/dr2
red: the cases failed against the mutation (exit 1) (5.5s)
```

```
agentic mutate apps/desktop/src/renderer/workflow-edit.ts --replace 'keepingLines(current, () => putChoices(current, shown, disabled));' 'putChoices(current, shown, disabled);' --timeout 2400 --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/workflow-edit.test.ts --bail=1" --out <scratch>/w2
red: the cases failed against the mutation (exit 1) (47.8s)
```

```
agentic mutate apps/desktop/src/renderer/diff-editor.ts --replace ', annotations: isolateHistory.of("full")' '' --timeout 2400 --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/workflow-edit.test.ts --bail=1" --out <scratch>/d2
red: the cases failed against the mutation (exit 1) (76.9s)
```

```
agentic mutate apps/desktop/src/renderer/files-view.ts --replace $'  holdChoices();\n' '' --timeout 2400 --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/workflow-edit.test.ts --bail=1" --out <scratch>/f2
red: the cases failed against the mutation (exit 1) (82.7s)
```
