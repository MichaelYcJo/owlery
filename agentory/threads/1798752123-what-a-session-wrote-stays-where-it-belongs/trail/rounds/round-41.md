# Review round 41: 1798752123-what-a-session-wrote-stays-where-it-belongs

```aicd
target: f6624b65452e621a62929c50e4a912ae038c8d42 against origin/release/next
```

This is the first round of phase 11, the part that closes #2075. The base was at `bdb47fad2`. No earlier round was read, as the prompt asks, and no fact was carried. An unseen character is written here as its code point.

Four findings change what a person's keys do or what a sentence shows, and the fifth is the cases that are missing. Findings 1 to 3 stand in one module, `apps/desktop/src/renderer/unseen-signs.ts`. Their snippets build on one another in that order, and the probes named under `## Probes` ran over all of them together with the snippet of finding 4.

## Findings

### 1. In a file being edited, Backspace or Delete at the sign of a joiner or a variation selector also deletes the letter or space beside it, and an arrow key jumps over that letter

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/renderer/unseen-signs.ts:101`, `apps/desktop/src/renderer/unseen-signs.ts:111`, `apps/desktop/src/renderer/unseen-signs.ts:118`, `apps/desktop/test/unseen-signs.test.ts:223`
evidence: executed `PROBE_TEXTS=more node scripts/test-in-electron.mjs test/test_tmp_signs.test.ts -t keys` in `apps/desktop` of a clone at the target and of one with the base's `src`
```

Why it matters: a person who sees a sign and presses Backspace to take it out loses a letter of their code with it. The save then writes the loss. `docs/design.md` says that "the caret passes a sign as one character, and ⌫ or ⌦ at it deletes the whole run", S37 says that the run counts as one, and the changelog says that Backspace or Delete "removes what it stands for".

What the probe read, with the caret right after the sign for Backspace and right before it for Delete:

| Text | Key | At the target | At the base |
|---|---|---|---|
| `xa`, `U+200D`, `bc` | Backspace | `xbc` | `xabc` |
| `xa`, `U+200D`, `bc` | Delete | `xac` | `xa`, `U+200D`, `c` |
| `xa`, `U+FE0F`, `bc` | Backspace | `xbc` | `xbc` |
| `xa`, a space, `U+FE0F`, `bc` | Backspace | `xabc`, the space gone | not compared |
| `x1`, `U+FE0F`, ` c` | Backspace | `x c` | not compared |

The left arrow after the sign of `U+200D`, `U+200C`, `U+FE0F` or `U+034F` goes over the letter before the sign as well, the right arrow before `U+200D` goes over the letter after it, and both do the same with Shift.

The keys go to CodeMirror's commands by one character. Those commands step by what reads as one character, and a joiner or a variation selector is one with the letter beside it. The ranges that make a run one piece for the caret do not stop that step. The case of S37 uses tag characters, `U+200B` and `U+0007`, which are no part of the letter beside them, so it stays green.

The snippet deletes and passes exactly the sign. It keeps every key the replaced lines handled: the six commands with every key the editor's own list gives them, the move where the sign stands on the other side of the caret, and a deletion with a selection or in a read-only text left to the page. Text that runs from right to left keeps the editor's own move. It replaces the end of the file from the comment "Whether a sign ends, or starts" on, and `Direction` joins the import from `@codemirror/view`. The fix pass owes the case of S37 a line with `U+200D` and one with `U+FE0F`, each with a letter on both sides, read after each arrow key, Backspace and Delete.

```ts
/** The sign that ends, or starts, where the caret stands, or null. */
function signAtCaret(view: EditorView, side: "ends" | "starts"): { from: number; to: number } | null {
  const { head } = view.state.selection.main;
  let stands: { from: number; to: number } | null = null;
  view.plugin(unseenSigns)?.signs.between(head, head, (from, to) => {
    if ((side === "ends" ? to : from) === head) stands = { from, to };
  });
  return stands;
}

/** A deletion of the sign on the side it deletes, whole and alone: the editor's command goes by what reads as one character, which a joiner or a variation selector is one of with the letter beside it. */
const deletes = (side: "ends" | "starts"): Command => (view) => {
  const { main } = view.state.selection;
  if (view.state.readOnly) return false;
  if (!main.empty) return false;
  const sign = signAtCaret(view, side);
  if (sign === null) return false;
  view.dispatch({ changes: sign, userEvent: side === "ends" ? "delete.backward" : "delete.forward", scrollIntoView: true });
  return true;
};

/** A move over a sign on the side it goes to, by the sign alone for the same reason, and the editor's own move where the sign stands on the other side, or where the text round the caret runs from right to left. */
const passes = (side: "ends" | "starts", move: Command, extend: boolean): Command => (view) => {
  const { main } = view.state.selection;
  const line = view.state.doc.lineAt(main.head);
  const rightToLeft = view.bidiSpans(line).some((span) => span.dir === Direction.RTL && line.from + span.from <= main.head && main.head <= line.from + span.to);
  const over = extend || main.empty ? signAtCaret(view, side) : null;
  if (over !== null && !rightToLeft) {
    const head = side === "ends" ? over.from : over.to;
    view.dispatch({ selection: { anchor: extend ? main.anchor : head, head }, userEvent: "select", scrollIntoView: true });
    return true;
  }
  return (signAtCaret(view, "ends") ?? signAtCaret(view, "starts")) !== null && move(view);
};

/** What stands in the place of each command of the editor that goes one character. */
const ONE_CHARACTER = new Map<Command | undefined, Command>([
  [cursorCharLeft, passes("ends", cursorCharLeft, false)],
  [cursorCharRight, passes("starts", cursorCharRight, false)],
  [selectCharLeft, passes("ends", selectCharLeft, true)],
  [selectCharRight, passes("starts", selectCharRight, true)],
  [deleteCharBackward, deletes("ends")],
  [deleteCharForward, deletes("starts")],
]);

/** The keys that go one character at a sign in a drawing that takes typing. The page's own caret stops on each side of a sign in the same place of the text, so it does not get past one. */
export const keysAtSigns: KeyBinding[] = standardKeymap.filter(({ run }) => ONE_CHARACTER.has(run)).map(({ key, mac, run, shift }) => ({ key, mac, run: ONE_CHARACTER.get(run), shift: ONE_CHARACTER.get(shift) }));
```

```aicd
verdict: fixed 9ba205ca8
answer: The snippet was not taken: it mends the keys it lists, and findings 2 and 3 each add to the list. One handler of the page's `beforeinput` now decides every edit at a sign, by what the edit does and not by its key, so a menu's edit meets it too. `deletedTo` gives the end of a deletion, `editsAtSigns` holds the handler and the steps of the caret, and a character at a sign is the sign alone. The fix stands in `e0b7e9daa` to `9435ce004`. What the replaced `keysAtSigns` handled: a step by one character over a sign, with the arrows, Control and B or F, and with Shift, is kept and held by the cases "passes and deletes the sign alone" and "passes a sign between letters that run from right to left" of `apps/desktop/test/unseen-edits.test.ts`; Backspace and Delete, with Shift and with Control and H or D, are kept through `beforeinput`, held by "passes and deletes the sign alone" for the two keys, and Control and H or D were read and not pressed; a selection let go by an arrow, and one deleted at a sign, are kept, held by the same case and by "puts what is typed or composed over a selection". Dropped: the editor's own step where a sign stands on the far side of the caret only, since the page steps right there, as the 1080 and 430 presses of the round's probe `keys` showed. The same probes over the fix leave no failure of this finding, and the Hebrew one is gone. What they still print where the form differs from the probe's wish: Option and Delete at a sign before an emoji takes the sign alone, and Option and the right arrow at a line's end goes on past the break, as the page does. Each key reads the part of the line that is drawn, which ends what a key cost in a line of a megabyte: `unseenRuns` takes a part of a text, held by two cases of `apps/desktop/test/unseen-text.test.ts`, which count the length read, and by the case of a line drawn in parts of `apps/desktop/test/unseen-signs.test.ts`. Mutants that survived and their end: of the edits, `insertLineBreak` taken out is red on "starts a line at Enter", Control, Option and B on "goes on past a sign by the keys that take a word", the key of the map of signs on "keeps two signs that a deletion brings together", and a word's rule that reached a whole line on the deletion to a line's end, each in a later run; the code of `insertParagraph`, `isComposing`, a handler of `compositionstart`, the direction of the line, Control, Option and F, Option and the right arrow and a guard against a second sign survived because nothing needed it, and is gone; of `unseenRuns`, the skin tone is red on the case of random parts, a reading of whole pairs of surrogates is gone, and `step *= 2` as `step += 0` is equivalent, since the same runs come out and only slower. Cases that drive another program: `apps/desktop/test/unseen-edits.test.ts` "passes and deletes the sign alone": the keys at `:119` to `:140` stand on the file taking typing and on the text the keys before them left, shown reached by the waits of `edits` at `:86` and `:87` and of `holds` from `:120` to `:141`; the next round's write of the file stands on the save answered, by the wait of `saved` at `:94`; `apps/desktop/test/unseen-edits.test.ts` "passes a sign between letters that run from right to left": the keys stand on the same, shown reached by `:87`, `:149` and `:151`; none in `apps/desktop/test/unseen-text.test.ts`: it calls the functions alone
location: `apps/desktop/src/renderer/unseen-signs.ts`, `apps/desktop/src/shared/unseen-text.ts`, `apps/desktop/src/renderer/diff-editor.ts`, `apps/desktop/test/unseen-edits.test.ts`, `apps/desktop/test/unseen-text.test.ts`, `apps/desktop/test/unseen-signs.test.ts`, `docs/design.md`, `docs/design.ko.md`
```

### 2. In a file being edited, Option+Left and Option+Backspace after some signs do nothing however often they are pressed, and Ctrl+K stops at a sign

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/renderer/unseen-signs.ts:124`, `apps/desktop/test/unseen-signs.test.ts:223`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_more.test.ts -t 'join and stuck'` and `node scripts/test-in-electron.mjs test/test_tmp_signs.test.ts -t keys` in `apps/desktop` of a clone at the target and of one with the base's `src`
```

Why it matters: these keys worked before the change, and a person meets a dead key at exactly the place the sign asks them to look at. In `const name`, `U+200B`, ` = 1;` with the caret right after the sign, where a row names no other text:

| Key | At the target | At the base |
|---|---|---|
| Option+Left, three times | the caret stays at 11 | 6, 0, 0 |
| Option+Backspace, once, in `xa`, `U+0007`, `bc` with the caret right after the sign | nothing is deleted | `bc` |
| Ctrl+K from the line's start | `U+200B`, ` = 1;` stays, and a second press does nothing | the line is emptied |

Three presses of Option+Backspace in the first text deleted nothing either, and Option+Shift+Left is stuck in the same way. Shift+Delete before a sign and Ctrl+Backspace after one do nothing either. Command with an arrow, Backspace or Delete passes a sign as it should.

The phase's record says that "a move by a word, a line or to a line's end passes a sign without that". That does not hold for a move by a word to the left.

The snippet stands on the one of finding 1 and replaces its `keysAtSigns`. `cursorGroupLeft`, `cursorGroupRight`, `selectGroupLeft`, `selectGroupRight`, `deleteGroupBackward`, `deleteGroupForward` and `deleteToLineEnd` join the import from `@codemirror/commands`. The fix pass owes a case that presses Option+Left, Option+Backspace and Ctrl+K at a sign of `U+200B` with a letter before it.

```ts
/** The editor's command where a sign stands on the side it goes to, or for a deletion to the line's end anywhere before it, since the page's own stops at a sign. */
const atSign = (command: Command, side: "ends" | "starts"): Command => (view) => signAtCaret(view, side) !== null && command(view);
const toLineEnd: Command = (view) => {
  const { head } = view.state.selection.main;
  let ahead = false;
  view.plugin(unseenSigns)?.signs.between(head, view.state.doc.lineAt(head).to, () => {
    ahead = true;
    return false;
  });
  return ahead && deleteToLineEnd(view);
};

/** The keys at a sign in a drawing that takes typing, each of them the page's own elsewhere. The page's caret stops on each side of a sign in the same place of the text, so it does not get past one by a character, and it goes past some signs by no word either. */
export const keysAtSigns: KeyBinding[] = [
  ...standardKeymap.filter(({ run }) => ONE_CHARACTER.has(run)).map(({ key, mac, run, shift }) => ({ key, mac, run: ONE_CHARACTER.get(run), shift: ONE_CHARACTER.get(shift) })),
  { mac: "Shift-Delete", run: deletes("starts") },
  { mac: "Ctrl-Backspace", run: deletes("ends") },
  { mac: "Alt-ArrowLeft", run: atSign(cursorGroupLeft, "ends"), shift: atSign(selectGroupLeft, "ends") },
  { mac: "Alt-ArrowRight", run: atSign(cursorGroupRight, "starts"), shift: atSign(selectGroupRight, "starts") },
  { mac: "Alt-Backspace", run: atSign(deleteGroupBackward, "ends") },
  { mac: "Alt-Delete", run: atSign(deleteGroupForward, "starts") },
  { mac: "Ctrl-k", run: toLineEnd },
];
```

```aicd
verdict: fixed 9ba205ca8
answer: The same handler takes a deletion by a word and to either end of a line, whichever key asks for it, and the steps hold Option and the left arrow and Control, Option and B, with Shift too. The snippet hands those keys to the editor's commands, which take a word together with its sign. Here a word at a sign is the sign alone, as the page has it for a mark of punctuation, and a deletion to a line's end takes the signs in its way. By a word to the right the page passes a sign itself, which the case "goes on past a sign by the keys that take a word or the rest of a line" of `apps/desktop/test/unseen-edits.test.ts` holds, so those keys have no rule. The probe `join and stuck` over the fix: Option and the left arrow goes 10, 6, 0, and Control and K leaves an empty line. What survived a mutation is under finding 1. Two sentences of `trail/phases/phase-11.md` were false of their own commit, as the nits say, and were mended in `0caf5263a` with the changelog. Cases that drive another program: `apps/desktop/test/unseen-edits.test.ts` "goes on past a sign by the keys": the keys at `:158` to `:178` stand on the file taking typing and on the text before them, shown reached by `:87` and by the waits of `holds` from `:159` to `:179`
location: `apps/desktop/src/renderer/unseen-signs.ts`, `apps/desktop/test/unseen-edits.test.ts`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/trail/phases/phase-11.md`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/changelog.md`
```

### 3. Typing over a selection that ends before a sign puts the letters on both sides of the sign, and Korean composed between two signs doubles a letter

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/renderer/unseen-signs.ts:79`, `apps/desktop/src/renderer/unseen-signs.ts:91`, `apps/desktop/src/renderer/diff-editor.ts:553`, `apps/desktop/test/unseen-signs.test.ts:223`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_more.test.ts -t 'typed over a selection'` and `node scripts/test-in-electron.mjs test/test_tmp_signs.test.ts -t selections` in `apps/desktop` of a clone at the target and of one with the base's `src`
```

Why it matters: the text the save writes is not the text the person typed. S37 says "A save changes nothing that was not typed", and the changelog says "A save writes what you typed and nothing else".

`TAGS` stands for `U+E0067` and `U+E006F` below. Each row selects with Shift and the right arrow, then types `q` and `r`, or composes two Korean syllables:

| Text and selection | At the target | At the base |
|---|---|---|
| `ab`, a line break, `TAGS`, `cd`; the line break selected, then `qr` | `abq`, `TAGS`, `rcd` | `ab`, `TAGS`, `qrcd` |
| `U+200B`, `ab`, a line break, `TAGS`, `cd`; the first line with its break selected, then `qr` | `q`, `TAGS`, `rcd` | the same |
| `ab`, `U+200B`, a line break, `TAGS`, `cd`; the line break selected, then `한글` | `ab`, `U+200B`, `TAGS`, `ㅎ한글cd` | `ab`, `U+200B`, `한글cd`, the tags gone |

With `#` in the place of each sign, the last text comes out right at the target and at the base, typed and composed. The base was wrong at a hidden character too, and the change, which has the signs and the promise, leaves it wrong in another way. The Korean row holds with 150 ms before the first letter as well.

Two things produce it. The page's own replacement over a line break leaves the caret past the sign that follows, so the second letter lands there. And two runs that the deletion brings together become one sign with the caret inside it, so the composition has no place in the line and the editor reads it twice.

The snippet takes what is typed over a selection through the editor, takes a selection out before a composition starts, and keeps two joined runs as two signs while the caret stands between them. It has three parts. The first replaces the one line of `signsDrawn` that adds a sign, and the second the condition in `update`. The third gives `deletes` of finding 1 the line for a selection in place of `if (!main.empty) return false;`, and ends the file. `drawEditable` in `diff-editor.ts` then holds `typedAtSigns` after `unseenSigns`, with its import. With it, Backspace, Delete and a typed letter over any selection in a file being edited go through the editor and no longer through the page. The signs are also read again at each move of the caret, for the lines on the screen.

The fix pass owes a case for the first row and one for the last, which `app.rawInput` with `Input.imeSetComposition` can drive.

```ts
// In signsDrawn, in place of the line that adds a sign for each run:
      for (const run of unseenRuns(line.text.replace(/\r$/u, ""))) {
        // Two runs that a deletion between them joined stay two signs while the caret is between them, so what is typed or composed there goes in at the caret.
        const caret = view.state.selection.main.head - line.from;
        const parts = run.from < caret && caret < run.to ? [[run.from, caret], [caret, run.to]] as const : [[run.from, run.to]] as const;
        for (const [start, end] of parts) signs.add(line.from + start, line.from + end, Decoration.replace({ widget: new SignWidget(line.text.slice(start, end)) }));
      }

// In the plugin's update:
      if (update.docChanged || update.viewportChanged || update.selectionSet) this.signs = signsDrawn(update.view);

// In deletes, in place of its line for a selection:
  // A selection is the editor's to take out, since the page's own deletion over a line break leaves the caret past a sign that stands after it.
  if (!main.empty) return deleteCharBackward(view);

// At the end of the file:
/** What is typed over a selection goes where the selection stood: the page's own replacement over a line break leaves the caret past a sign that stands after it. */
export const typedAtSigns = EditorView.domEventHandlers({
  beforeinput(event, view) {
    if (event.inputType !== "insertText" || event.isComposing || event.data === null || view.state.readOnly || view.state.selection.main.empty) return false;
    view.dispatch(view.state.replaceSelection(event.data), { userEvent: "input.type", scrollIntoView: true });
    return true;
  },
  compositionstart(_event, view) {
    if (!view.state.readOnly && !view.state.selection.main.empty) view.dispatch(view.state.replaceSelection(""), { userEvent: "delete.selection" });
    return false;
  },
});
```

```aicd
verdict: fixed 9ba205ca8
answer: Where a selection holds or touches a sign, the editor replaces it, for typing, Enter and each deletion, and the page does not. Two runs that an edit brought together stay two signs while the caret stands between them, as the snippet has it, so a composition starts at the caret, and the signs are drawn again once the caret leaves. The snippet's own handler of a composition's start was written and taken out again, since each row of the probe came out right without it. One thing beyond the finding: Enter, with Shift or without, over a selection that ends before a sign put the next letter past the sign, and is mended by the same rule, held by "starts a line at Enter over a selection". Over the fix each of the twelve rows with a sign of the probe `typed over a selection` holds the text in its place, `typing` ran 396 insertions with no failure, and `selections` ran 880 edits and leaves six, which are the empty line the base adds at the end of a file where the selection touches no sign. Cases that drive another program: `apps/desktop/test/unseen-edits.test.ts` "keeps two signs that a deletion brings together": the keys stand on the file taking typing, the joined line and its signs, shown reached by `:87`, `:188`, `:189` and `:191`; `apps/desktop/test/unseen-edits.test.ts` "starts a line at Enter over a selection": the keys stand on the file taking typing, shown reached by `:87`, and the next round on the save, by `:199` and `:94`; `apps/desktop/test/unseen-edits.test.ts` "puts what is typed or composed over a selection": the keys stand on the text before them, shown reached by `:87`, `:208`, `:218`, `:224` and `:229`; the composition at `:214` on the editor having read the page's selection, by `:213`; the read of the disk at `:230` on the save answered, by `:94`
location: `apps/desktop/src/renderer/unseen-signs.ts`, `apps/desktop/src/renderer/diff-editor.ts`, `apps/desktop/test/unseen-edits.test.ts`
```

### 4. A refusal under the commit bar or in the comment field names a file without its sign

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/renderer/commit-bar.ts:48`, `apps/desktop/src/renderer/line-comments.ts:157`, `apps/desktop/src/renderer/line-comments.ts:167`, `apps/desktop/src/renderer/line-comments.ts:358`, `apps/desktop/src/renderer/line-comments.ts:370`, `docs/design.md:512`, `docs/design.ko.md:512`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_more.test.ts -t sentences` in `apps/desktop` of a clone at the target; read `apps/desktop/src/renderer/commit-bar.ts:41`, `apps/desktop/src/daemon/hand-push.ts:94`, `apps/desktop/src/daemon/comment-send.ts:44`
```

Why it matters: the row this change adds to `docs/design.md` says that the sign stands "in each name of a file there, in a file's head, in the tree and in the tabs' own sentences", and the changelog says "in what the two tabs say about a file". Two sentences of the Changes tab name a file with no sign, and both are ones a person acts on, by looking for that file:

- Under the commit bar, with such a file staged though git ignores it: "Nothing was committed: the index holds se`U+200B`cret.log, which the repository's ignore rules name, [...] Unstage it first." It drew 0 signs.
- In the comment field: "Owlery cannot comment on a`U+200B` b.txt: a review finding's location cannot name a path that holds white space, [...]". It drew 0 signs.

The refusals of a push and of sending the comments reach the window through the same lines (read, not run). Git's own output under the bar stays as git printed it, which the other branch of `say` does and the snippet keeps.

With the code as in the snippet, both sentences drew one sign, and the document and the changelog hold as they are. Each file's import gains `withSigns` from `./unseen-signs` where it has none. The fix pass owes a case for each of the two sentences.

```ts
// apps/desktop/src/renderer/commit-bar.ts, in say:
  } else said = withSigns(withCode(className, text, "p"));

// apps/desktop/src/renderer/line-comments.ts:
  if (now.said !== null) controls.append(withSigns(withCode(now.said.failed ? "line-comments-said failed" : "line-comments-said", now.said.text, "p")));
  if (now.readRefusal !== null) element.append(withSigns(withCode("line-comments-refused", now.readRefusal, "p")));
    if (composing.refusal !== null) composing.element.append(withSigns(withCode("line-comment-refused", composing.refusal, "p")));
    if (editing.refusal !== null) editing.element.append(withSigns(withCode("line-comment-refused", editing.refusal, "p")));
```

```aicd
verdict: fixed cec3a109f
answer: The five lines are as in the snippet. Each was seen red with its call taken out: the refusal of a commit and of a comment as the daemon gives them, in the case "shows the sign in the refusal of a commit and of a comment", and the answers to a sending, to a read of the comments and to an edit, in "shows the sign in each answer of the daemon", both of `apps/desktop/test/unseen-signs.test.ts`. That file's statement is under finding 5.
location: `apps/desktop/src/renderer/commit-bar.ts`, `apps/desktop/src/renderer/line-comments.ts`, `apps/desktop/test/unseen-signs.test.ts`
```

### 5. No case fails when the signs are taken out of a finding's file name, the list of pending comments or the tabs' refusals

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/test/unseen-signs.test.ts:182`, `apps/desktop/src/renderer/finding-view.ts:119`, `apps/desktop/src/renderer/line-comments.ts:178`, `apps/desktop/src/renderer/stage-controls.ts:116`, `apps/desktop/src/renderer/workflow-edit.ts:77`, `apps/desktop/src/renderer/file-tree.ts:221`, `apps/desktop/src/renderer/files-view.ts:283`, `apps/desktop/src/renderer/file-edit.ts:306`, `apps/desktop/src/renderer/diff-view.ts:193`
evidence: executed `node scripts/test-in-electron.mjs test/unseen-signs.test.ts test/diff-view.test.ts` in `apps/desktop` of a clone with those calls taken out
```

Why it matters: the row of `docs/design.md` and S39 promise the sign in these places, and a later change can drop any of them with the suite green. Finding 4 is what that looks like, since two such places were missed and no case said so. One clone had the calls taken out at once in `finding-view.ts` (all), `line-comments.ts:178`, `stage-controls.ts:116`, `workflow-edit.ts:77`, `file-tree.ts:221`, `files-view.ts:283`, `file-edit.ts:306`, `:344` and `:347`, and `diff-view.ts:193`, `:273`, `:296`, `:475`, `:482` and `:560`. Both files stayed green, 16 cases of 16. The phase's record says of most of these that they were read and not run.

The case of a control, a sentence and a dialog already has such a file and a world for it. Three more reads hold the places a person meets first, and each of them has to be seen red with its call taken out. The rest stays a choice of the fix pass.

```text
In apps/desktop/test/unseen-signs.test.ts, beside the case "shows the sign in a file's name where a control, a sentence and a dialog of the two tabs name the file (S39)":
1. A finding located at the file HIDDEN, opened from the sheet: `.finding-says` reads the name with its sign, and the title of its button "Open ... in the Files tab" holds `HIDDEN_READS`.
2. A pending comment on a line of HIDDEN: its row in the list reads `HIDDEN_READS`, and a press on it opens that file.
3. A refusal that names HIDDEN, under the commit bar (finding 4) and at a file's stage control: each draws one `.unseen`.
```

```aicd
verdict: fixed cec3a109f
answer: Each of the eight modules has a case that is red where its call is taken out, each call alone, 24 calls in all with those of finding 4: `finding-view.ts` six, `line-comments.ts` five, `commit-bar.ts` one, `stage-controls.ts` one, `workflow-edit.ts` one, `file-tree.ts` one, `files-view.ts` one, `file-edit.ts` three and `diff-view.ts` five. Three cases of `apps/desktop/test/unseen-signs.test.ts` hold them. Where the daemon gives such a sentence only in a rare state, the page's socket answers the one ask itself. Two calls of the same kind have no case, and were read: `apps/desktop/src/renderer/diff-view.ts:296`, the sentence on the place of a pull request's comment, and `apps/desktop/src/renderer/finding-view.ts:98`, the sentence on an editor that did not open. The round's item 2 asks that a press on a comment's row opens the file, which no row does today, so the case reads the name alone. Cases that drive another program: `apps/desktop/test/unseen-signs.test.ts` "shows the sign in the refusal of a commit and of a comment": the read at `:256` stands on the commit refused, shown reached by `:255`; the presses on the comment's list on the comment drawn, by `:260`, `:262` and `:265`; the read at `:269` on the comment refused, by `:268`; the case's end on the composer closed, by `:271`; `apps/desktop/test/unseen-signs.test.ts` "shows the sign in the name of the file a finding stands at": the reads stand on the finding's file and its fix, shown reached by `:277` and `:281`; the edit on the file drawn, by `opens` at `:122`; the write to the disk on the edit taken, by `:289`; the reads after the save on its refusal, by `:294`; the case's end on the file drawn again, by `:299`; `apps/desktop/test/unseen-signs.test.ts` "shows the sign in each answer of the daemon": each read stands on its answer drawn, shown reached by the wait of `shown` at `:317`; the presses on a comment on its card, by `:327` and `:336`; the comment's line on the file's lines drawn, by `:114` and `:116`; `apps/desktop/test/unseen-signs.test.ts` "draws the signs of a line the editor draws in parts": the reads stand on the line drawn, shown reached by `:400`, `:407`, `:410` and `:416`
location: `apps/desktop/test/unseen-signs.test.ts`
```

## Confirmations

What matched: the change does what #2075 asks in a diff and in a file that is read. Each such character of a line has a sign with its code in the Changes tab and the Files tab, emoji and words of Persian, Hindi, Thai and Arabic stay as they are, and a copy holds the file's text. I ran the rule over a table of characters and the drawing in the built app, and opened both shots of `screenshots/`, where the signs are readable in the dark and the light appearance. What a person edits does not hold yet, in findings 1 to 3.

What matched: no more was built than the issue and *Scope* 12 ask. `apps/desktop/src/renderer/renderer.ts` is not in the diff.

What matched: the signs stand in a module of their own, `apps/desktop/src/renderer/unseen-signs.ts`, over the one list of `apps/desktop/src/shared/unseen-text.ts`. The modules that draw the tabs call it and hold none of its logic.

A press on a name opens that very file, and the file's control to stage it, its tooltip and its words for a screen reader say the sign. The cases of S39 hold these. Cut, paste, undo, a drag to another place and a save next to signs gave the file's exact text in the probe, apart from findings 1 to 3.

The candidates: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed one line, `unreached export apps/desktop/test/screenshots.ts:13 VIEWS`. It stands. `VIEWS` is the list the screenshot run reads and `screenshot-command.test.ts` counts, and the change adds the view `unseen-signs` to it.

Cases that drive another program:

- `apps/desktop/test/unseen-signs.test.ts` "draws one sign at each run in a line of the Changes tab": the reads from `:136` on stand on the file's lines drawn, shown reached by the wait of `changes` at `:101`
- `apps/desktop/test/unseen-signs.test.ts` "draws no sign for the carriage return that ends a line": the reads stand on each file drawn, shown reached by the waits of `changes` at `:101` and of `opens` at `:107`
- `apps/desktop/test/unseen-signs.test.ts` "copies the file's text and no sign": the copy stands on the editor having read the page's selection, shown reached by the copy asked again until it holds the line at `:163`
- `apps/desktop/test/unseen-signs.test.ts` "shows the sign in a file's name in the Changes tab's list": the press at `:172` stands on the file's head drawn, shown reached by `changes` at `:101`; the reads after it on the file drawn, shown reached by `:173` and `:107`
- `apps/desktop/test/unseen-signs.test.ts` "shows the sign in a file's name where a control, a sentence and a dialog": the control's read stands on the control drawn, shown reached by `:187`; the sentence on the file's answer, by `:190`; the press on another file on the edit taken, by `:199`; the dialog's read and press on the dialog open, by `:201`; the case's end on the other file drawn, by `:204`
- `apps/desktop/test/unseen-signs.test.ts` "draws the signs of a line the editor draws in parts": the first reads stand on the line drawn, shown reached by `:210`; the left arrow at `:217` on the line's end on the screen, by `:216`; the last reads on the start drawn again, by `:219`
- `apps/desktop/test/unseen-signs.test.ts` "draws the signs in a file being edited": the first press stands on a text that takes typing, shown reached by `:225`; each next key on the text before it, by the waits of `holds` and by `:244`, `:247` and `:259`; the reads of the disk on the save answered, by `:262`
- `apps/desktop/test/screenshots-unseen.ts` the helper that shows the view and leaves it: the presses stand on the work item's view and its tab drawn, shown reached by `:42` and `:44`; the shot on the signs drawn, by `:46`; the leaving on the source and the sheet back in front, by `:53` and `:56`
- none in `apps/desktop/test/diff-view.test.ts`: its changed case reads one more fact of a drawing it already waited for at `:252`; `apps/desktop/test/screenshots.ts`, `apps/desktop/test/screenshots-views.ts`, `apps/desktop/test/screenshots.test.ts`, `apps/desktop/test/screenshot-command.test.ts`: they add a view to the run's list and count it; `apps/desktop/test/themes.test.ts`, `apps/desktop/test/unseen-text.test.ts`: they start no program

One subject: `apps/desktop/src/renderer/index.html` is the window's page with its styles, and the change adds the four lines of a sign's style to it.

One subject: `apps/desktop/test/screenshots-views.ts` is how the screenshot run shows each of its views, and the change adds one line for a type.

## Nits

| What differs | Location |
|---|---|
| The record says that a move by a word passes a sign without the editor's keys. Finding 2 has the run that shows otherwise | `trail/phases/phase-11.md`, *What this phase found*, the second item |
| The record says that every sentence of the two tabs that names a file shows its signs. Finding 4 names two that do not, and its fix makes the sentence true | `trail/phases/phase-11.md`, *What this phase found*, the fifth item |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite and the lint, which are `unverified` in `gaps.md` and were not run by this round | the branch | the orchestrator, by the broad run |
| What macOS's own Korean keyboard and VoiceOver do at a sign. The probes composed through the browser's own input commands, and read the words for a screen reader without one speaking them | `apps/desktop/src/renderer/unseen-signs.ts` | a person |

## Probes

Each ran in `apps/desktop` of a clone of the target in the round's scratch folder, in the built app, with the files `test/test_tmp_signs.test.ts` and `test/test_tmp_more.test.ts` of this round. "Over the snippets" means a clone with the snippets of findings 1 to 4 applied.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_signs.test.ts -t keys` (each key at each place of the caret, every deletion undone) | 1080 presses over 8 texts and 430 over 11 more. The failures are findings 1 and 2, and a left arrow at `U+200F` in Hebrew that goes from 4 to 1. Every undo gave the text back |
| the same, over the snippets | the 1080 presses leave the Hebrew case and eleven presses at a line's end, where no snippet changes the answer but for Ctrl+K, which no longer adds an empty line at the file's end. The 430 ran over the snippets of findings 1 and 2 and the typed part of 3, and leave the Hebrew case and Option keys that take a whole word with its sign |
| `node scripts/test-in-electron.mjs test/test_tmp_signs.test.ts -t selections` | 880 and 1176 edits of a selection. The failures beside a sign are finding 3. Over the snippets, 880 edits with no failure |
| `node scripts/test-in-electron.mjs test/test_tmp_signs.test.ts -t typing` | 396 and 473 insertions beside a sign by typing, Enter, composing and paste, with no failure. Over the snippets, 396 with none |
| `node scripts/test-in-electron.mjs test/test_tmp_more.test.ts -t 'typed over a selection'` | `at the base:` and `at the target:` as the table of finding 3. Over the snippets, each of the twelve rows with a sign holds the typed text in its place |
| `node scripts/test-in-electron.mjs test/test_tmp_more.test.ts -t cost` (a file of 1 MB) | one line with 250,000 signs: 233 ms to draw, 85 ms a key, 250 ms a step of scrolling. One line of Korean with no sign: 37 ms a key, 75 ms a step. 6,000 lines of 40 signs: 7 to 24 ms a key. At the base 1 to 4 ms a key and 15 ms a step |
| `node scripts/test-in-electron.mjs test/unseen-signs.test.ts test/file-edit.test.ts`, over the snippets | 7 and 26 cases passed |
| `node --experimental-strip-types test_tmp_regex.mjs` (the rule over a table of characters) | a variation selector alone, a soft hyphen, `U+034F`, `U+2800`, a lone surrogate and a private-use character have a sign. Emoji, a keycap, a flag and words of Persian, Hindi, Thai, Arabic, Malayalam and Sinhala have none. A run of 1,000,000 characters was read in 18 ms |
| `node scripts/file-sizes.mjs` | exit 0 |
