# Phase 11: 1798752123-what-a-session-wrote-stays-where-it-belongs

## What this phase found

This phase was built on a branch of its own from `635d69ec5`, and no other phase of the plan stands on that branch.

Where the tree or the build differs from the frame:

- **The two tabs have no find, so the half of S36 on a find has nothing to hold it.** The window's find bar searches the panes alone (`apps/desktop/src/renderer/find-bar.ts`). The case of S36 holds the copy.
- **The component alone did not make the run count as one under the keys, which *Scope* 12 left to S37.** In a file being edited the page's own caret stops on each side of a sign at the same place of the text, and a press of the left arrow before a sign moved nothing (run in the built app). So the left and the right arrow, Backspace and the delete key, with the keys macOS has for the same steps, go to the editor's own commands where the caret stands at a sign (`apps/desktop/src/renderer/unseen-signs.ts#keysAtSigns`). Elsewhere each key stays the page's. A move to a line's end passes a sign without that. A move by a word to the left does not, and a deletion by a word or with Control and K stops at a sign too, as round 54 found. Its fix pass put one rule for every edit and step at a sign in the place of these keys (`apps/desktop/src/renderer/unseen-signs.ts#editsAtSigns`).
- **Two modules of the window import CodeMirror now**, `diff-editor.ts` and `unseen-signs.ts`. The header of the first says so.
- **A file being edited shows no sign for the byte order mark at its start.** The drawing holds the text after it, as it did before (`apps/desktop/src/renderer/view/file-edit.ts#fileTextParts`), and a save writes the mark back. The diff shows its sign. `docs/design.md` says so.
- **The sentences of the two tabs that name a file show its signs too, and not only the list, the head and the tree that S39 names.** At this phase's last commit the refusals under the commit bar and in the comment field did not, as round 54 found, and its fix pass gave them their signs. The words for a screen reader and for the pointer hold them too. Judged against S39's "names it" and the row of `## Rule changes`. Git's own output stands as git printed it, which `docs/design.md` *Components and their states* says of it already.
- **`renderer.ts`, `connect.ts` and the dialogs, which the base moved since the frame, are not touched.** The signs of a tab's words are put in by the modules that draw the tabs.

Taken from the row "How a sign is drawn, its ink and its room in the line" of *Alternatives considered*: `--badge-ink` on `--badge` with `--radius-chip`, no padding, in the face and the size of the words round it, as `docs/design.md` gives for a small mark in a text. `apps/desktop/test/themes.test.ts` holds its contrast on each ground a sign stands on, in each theme. The sign's element is a block inside the line, and not an isolated part, since a run that holds the mark that ends an isolated part would end it, and a character after that mark would turn the line again.

The view `unseen-signs` of the screenshot run is new, since no view showed a sign. Its two shots stand under `screenshots/`. The run was taken at the tree of `48971c5a2` before the last commits, which change no drawing of that view.

Over the code before the change, six of the seven cases of `test/unseen-signs.test.ts` were seen red. The seventh is S36's, since a copy held the file's text before any sign stood in the line:

```
agentic red --from 635d69ec5 --timeout 900 --tests "sh -c 'cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/unseen-signs.test.ts'" apps/desktop/src
agentic red: red (exit 1 with the paths as 635d69ec5 holds them, exit 0 at HEAD 5b71cdfb5; 0 of 1 paths did not stand at 635d69ec5, and 1 files of HEAD's were taken out; 15.0s): a file HEAD holds under the paths did not stand at 635d69ec5, so a case that loads one fails at its import whatever the change did; read the failing line above
```

Each part of the signs was then taken out. The cases were seen red by these commands, each of whose `--tests` runs `test/unseen-signs.test.ts` in the built app. `<scratch>` is the builder's scratch directory:

```
agentic mutate apps/desktop/src/renderer/unseen-signs.ts --replace '.replace(/\r$/u, "")' '' --replace 'view.plugin(plugin)?.signs ?? Decoration.none' 'Decoration.none' --replace 'filter(({ run }) => ONE_CHARACTER.has(run))' 'filter(() => false)' --replace 'shift: atSign(shift)' 'shift: undefined' --replace '  [deleteCharBackward, (view) => signAtCaret(view, "ends")],' '' --replace '  [deleteCharForward, (view) => signAtCaret(view, "starts")],' '' --replace 'held.textContent = run;' '' --replace 'update.docChanged || ' '' --replace ', read + 1)' ', 0)' --replace 'sign.dataset.sign = signOf(run);' '' --tests "sh -c 'cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/unseen-signs.test.ts --bail 1'" --out <scratch>/m-signs
agentic mutate: 10 mutants, 8 red, 2 SURVIVED, 0 with no verdict (298.0s)
```

The case of S36 was seen red on its own where a sign holds nothing of its run:

```
agentic mutate apps/desktop/src/renderer/unseen-signs.ts --replace 'held.textContent = run;' '' --tests "sh -c 'cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/unseen-signs.test.ts --bail 1 -t S36'" --out <scratch>/m5-copy
red: the cases failed against the mutation (exit 1) (10.9s)
```

The two that survived, `update.docChanged || ` and `, read + 1)`, got their cases after that, and each was seen red alone:

```
agentic mutate apps/desktop/src/renderer/unseen-signs.ts --replace 'update.docChanged || ' '' --tests "sh -c 'cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/unseen-signs.test.ts --bail 1 -t S37'" --out <scratch>/m2-doc
red: the cases failed against the mutation (exit 1) (74.0s)
agentic mutate apps/desktop/src/renderer/unseen-signs.ts --replace ', read + 1)' ', 0)' --tests "sh -c 'cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/unseen-signs.test.ts --bail 1 -t parts'" --out <scratch>/m4-read
red: the cases failed against the mutation (exit 1) (40.0s)
```

The style's two parts and the places that call the signs were seen red in the same way, by the same `--tests`, with `-t S39` for the names:

```
agentic mutate apps/desktop/src/renderer/index.html --replace '.unseen { display: inline-block; direction: ltr;' '.unseen { direction: ltr;' --replace '.unseen-run { font-size: 0; }' '' --out <scratch>/m-css
agentic mutate: 2 mutants, 1 red, 1 SURVIVED, 0 with no verdict (199.3s)
agentic mutate apps/desktop/src/renderer/index.html --replace '.unseen-run { font-size: 0; }' '' --out <scratch>/m2-css
red: the cases failed against the mutation (exit 1) (7.3s)
agentic mutate apps/desktop/src/renderer/diff-editor.ts --replace '[unseenSigns, EditorState.lineSeparator' '[EditorState.lineSeparator' --replace '        unseenSigns,' '' --out <scratch>/m3-editor
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (17.3s)
agentic mutate apps/desktop/src/renderer/diff-view.ts --replace 'withSigns(part("path", fileHead(entry).path))' 'part("path", fileHead(entry).path)' --replace 'Open ${seenText(entry.path)}' 'Open ${entry.path}' --out <scratch>/m3-path
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (14.1s)
agentic mutate apps/desktop/src/renderer/file-tree.ts --replace 'seenText(entry.name)' 'entry.name' --replace 'withSigns(name)' 'name' --out <scratch>/m3-tree
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (16.0s)
```

Read and not run: the signs in a daemon's refusal, in the sentences of a finding but its source, in the list of the pending line comments and in the files inside a submodule. Each goes through the same function as the names above.

The account of the search for what the change removed. The facts are that a diff's text is the file's character for character, and that one module of the window imports CodeMirror:

```
git grep -n -i "one module\|characters\? .*cannot see\|character for character" -- docs apps/desktop/src
git grep -n -i "codemirror" -- apps/desktop/src docs/testing.md apps/desktop/test
```

- `docs/design.md` and its twin, the row on the scene of a pull request's comments, and `docs/architecture.md`: they stand, since they speak of GitHub's texts.
- `apps/desktop/src/daemon/hotfix-prefix.ts` and `apps/desktop/src/daemon/records-migration.ts`: they stand, since they speak of a branch's name and of the records.
- `apps/desktop/test/editor-candidates.ts` and the cases of the editors' measurement: they stand, since they speak of the measurement's own pages.

Cases that drive another program: none of a window or a process the cases do not own. The cases of `test/unseen-signs.test.ts` drive the app they start, and each act waits for the state it stands on, which the file's run with `OWLERY_TEST_SLOW=1` showed as well.

- none in `apps/desktop/test/diff-view.test.ts`, whose changed case reads one more fact of the drawing it waited for
- none in `apps/desktop/test/screenshots-unseen.ts`, `apps/desktop/test/screenshots.ts`, `apps/desktop/test/screenshots.test.ts`, `apps/desktop/test/screenshots-views.ts` and `apps/desktop/test/screenshot-command.test.ts`, which add a view of the app the run starts and count it
- none in `apps/desktop/test/themes.test.ts` and `apps/desktop/test/unseen-text.test.ts`, which start no program
