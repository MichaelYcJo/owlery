# Review round 42: 1798752123-what-a-session-wrote-stays-where-it-belongs

```aicd
target: 05379c4865323764df716789b6b5f33f836c0b50, fixes c31df3834..05379c4865323764df716789b6b5f33f836c0b50
```

The five closes of round 41 hold. One finding is new: a defect that came with the signs, which round 41 missed and no fix introduced. An unseen character is written here as its code point. `<scratch>` in this record is the round's scratch folder.

## Findings

### 1. While the window is behind, a selection made with the keys after a letter is replaced by that letter, where the selection ends in a line with a sign

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/renderer/diff-editor.ts:553`, `apps/desktop/src/renderer/unseen-signs.ts:195`, `apps/desktop/test/unseen-edits.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_42.test.ts -t stall` in `apps/desktop` of a clone at the target, of one at `f6624b654` and of one with the base's `src`; read `apps/desktop/node_modules/@codemirror/view/dist/index.js:4390`
recurs: round-41#3
```

Why it matters: text disappears though the person only selected it, and a save writes the loss. S37 says "A save changes nothing that was not typed". The base does not do this. The loss stays small: it is on the screen, and ⌘Z brings the text back.

How a person comes to it: they type a letter and then select past the line's end with Shift and an arrow, while the window does not answer for about a third of a second. The selection has to end in a line that holds a sign. The probe had the lines `ab`, `c` `U+200B` `de`, `fg` `U+200B` and `end`, the caret after `ab`, and one key each 120 ms:

| The window is busy for | Keys | At the target | At the base |
|---|---|---|---|
| 0 or 150 ms | `r`, Shift and down twice | `abr`, the other lines as they were | the same |
| 300, 600 or 1000 ms | `r`, Shift and down twice | the line break and `c` are gone, and `r` stands in their place | nothing changed but the `r` |
| 300, 600 or 1000 ms | `r`, Shift and the right arrow twice | the line break is gone, and `r` stands in its place | nothing changed but the `r` |

Each row came out the same in three runs of three. With `#` in the place of the signs nothing was lost. With no delay, keys 35 ms apart were right as well, so a person's own speed does not reach it.

What produces it is in CodeMirror. Where a selection goes over a line break and ends in a line with a widget, it takes any change it reads within 50 ms of a typed letter for that letter typed over the selection (`insertingTextAt`). A move of the selection counts as such a change. Keys that waited behind a busy window are handled back to back, so they fall inside the 50 ms. Before this work no line of the file being edited held a widget. The same mistake took a deletion and an Enter for the last letter where the probes sent them within 50 ms.

The place is in `drawEditable`, as the third finding of round 41 was. The paths into it are a key and a press of the mouse, which the snippet both covers, and a composition, whose text comes with no key of its own after it.

The snippet forgets the letter at the next key or press, before the page acts on it. The letter's own event comes after its key and sets it again, so typing over such a selection still works. With the snippet all rows of the table match the base, and `unseen-edits.test.ts` and `file-edit.test.ts` pass (6 and 26 cases). It writes one field of the editor that its types do not give, so the case below is what holds it over an update of the package. The case below was red at the target and green with the snippet.

```ts
// apps/desktop/src/renderer/unseen-signs.ts, before `steps`:
/**
 * Forgets at each key and press what the page typed before it. Where a
 * selection over a line break ends in a line with a sign, the editor takes any
 * change that comes within 50 ms of a typed letter for a typing of that letter
 * over the selection (`insertingTextAt`), so a selection made while the window
 * was behind would be replaced by the letter. The letter's own event, which
 * comes after its key, sets it again.
 */
const forgetTyped = (_event: Event, view: EditorView): void => void Object.assign((view as unknown as { inputState: object }).inputState, { insertingTextAt: 0 });
const forgetsTyped = EditorView.domEventObservers({ keydown: forgetTyped, mousedown: forgetTyped });

// and in `editsAtSigns`:
export const editsAtSigns = [edits, forgetsTyped, keymap.of(STEP_KEYS.map(({ key, forward }) => ({ key, run: steps(forward, false), shift: steps(forward, true) })))];

// apps/desktop/test/unseen-edits.test.ts:
  it("selects over a line break into a line with a sign while the window is behind, and keeps the text (S37)", async () => {
    const lines = ["ab", "c\u200Bde", "fg"];
    await edits(lines, 1);
    await press(LINE_END);
    // The page is busy while the keys arrive, so it takes them one right after another.
    await app.evaluate(`void setTimeout(() => { const until = performance.now() + 600; while (performance.now() < until); })`);
    await Promise.all([press(typed("r")), press(SELECT_RIGHT), press(SELECT_RIGHT)]);
    await app.until(`getSelection().toString() === "\\nc"`, "the line break and a letter selected");
    await holds(["abr", ...lines.slice(1)], "the text with the letter typed and nothing taken");
    await saved();
  });
```

```aicd
verdict: fixed 90acbd9ad
answer: The observer and the case stand as the round gives them. `unseen-edits.test.ts` and `file-edit.test.ts` pass with them, 33 cases, and the round saw the case red without the observer.
```

## Confirmations

```aicd
confirms: round-41#1
```
What holds: Backspace, Delete and each arrow at a sign take the sign alone, also for `U+200D`, `U+200C`, `U+FE0F` and `U+034F`. I ran the probe `keys` of round 41 again: of its 430 presses over the characters of the finding none fails, and the Hebrew line it had left is right too. Control and H or D, which the close says were read and not pressed, are among the 1080 other presses and take the sign alone.

```aicd
confirms: round-41#2
```
What holds: Option with the left arrow, Option and Backspace, and Control and K go on past a sign. The build deletes the sign alone by Option and Backspace, where the finding's snippet took the word with it. That is what a person expects, since the page does the same at any mark that is no letter. After `foo.` Option and Backspace takes the full stop and leaves `foo`, and after `foo` with a sign it takes the sign and leaves `foo`. Option with each arrow and Option and Delete also stop at the same places for the two. The person sees the sign go, and the next press takes the word.

```aicd
confirms: round-41#3
```
What holds: each of the twelve rows with a sign of the probe `typed over a selection` has the text in its place, the Korean ones too. Of 880 edits of a selection six differ, each the empty line at the file's end that is #2288's. Finding 1 above is another way to lose a selection, which stood at `f6624b654` already.

```aicd
confirms: round-41#4
```
What holds: the refusal under the commit bar and the one in the comment field each drew one sign in the built app. The lines are `apps/desktop/src/renderer/commit-bar.ts:49` and the four of `line-comments.ts`.

```aicd
confirms: round-41#5
```
What holds: I took three calls out, one at a time, in `workflow-edit.ts`, `file-edit.ts` and `files-view.ts`, and a case of `unseen-signs.test.ts` was red each time. The two calls with no case are right as read and stand as they are. `diff-view.ts:296` wraps the sentence on a comment's place, and `finding-view.ts:98` the one on an editor that did not open. Both call the function the other sentences call, with the same argument, so what a case would hold is that one call is still there.

What matched: the fixes do what the five findings ask and no more. The edits at a sign stand in `apps/desktop/src/renderer/unseen-signs.ts` and the reading of a part of a text in `apps/desktop/src/shared/unseen-text.ts`.

What matched: an edit that meets no sign stays the page's. The handler returns before it changes anything where the selection, or the text a deletion would take, neither holds nor touches a run. A composition, a paste, a drop, a cut, undo and redo come with other names or are taken by the editor first. 120 random runs of 14 keys, among them arrows, deletions, Enter, composed Korean, undo and redo, gave the same text as a line with `#` in the place of the sign, but for runs whose keys came less than 30 ms apart, whose cause is finding 1's or which differ with `#` as well.

What matched: undo after an edit the editor made gives the text back, the caret stands where the edit was, and the file is unsaved until its text is the text read.

What matched: of a long line the part drawn is read alone, and its signs are right at its edges. 60 places of a line with 1,500 runs showed each sign once, and 40 keys at a run, some with the caret scrolled out of sight, changed that run alone. `unseenRuns` of a part gave what the whole text gives in 600,000 random texts and parts.

What matched: the changed sentences of the changelog and of `docs/design.md` and `docs/design.ko.md` say what the keys did in the probes, and the two editions say the same. None needs other words. "A save writes what you typed" holds again with finding 1 fixed.

The candidates: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed six lines. Five are `unasserted` cases of `apps/desktop/test/unseen-edits.test.ts`, and each stands because its asserts are the waits of `holds` or `signs`, which fail where the text does not come:

- `:116` holds that a joiner and a variation selector go alone.
- `:146` holds the arrows in Hebrew text.
- `:155` holds the keys that take a word or the rest of a line.
- `:183` holds that two joined runs stay two signs while the caret is between them.
- `:195` holds Enter over a selection before a sign.

The sixth, `unreached export apps/desktop/test/screenshots.ts:13 VIEWS`, stands as round 41 has it.

Cases that drive another program:

- `apps/desktop/test/unseen-edits.test.ts` "passes and deletes the sign alone": the keys stand on the file taking typing and on the text before them, shown reached by `:86`, `:87` and the waits of `holds` from `:120` to `:141`; the next round's write of the file on the save answered, by `:94`
- `apps/desktop/test/unseen-edits.test.ts` "passes a sign between letters that run from right to left": the keys stand on the same, shown reached by `:87` and `:149`
- `apps/desktop/test/unseen-edits.test.ts` "goes on past a sign by the keys": the keys stand on the same, shown reached by `:87` and the waits of `holds` from `:159` to `:177`
- `apps/desktop/test/unseen-edits.test.ts` "keeps two signs that a deletion brings together": the left arrow stands on the joined line and its two signs, shown reached by `:188` and `:189`
- `apps/desktop/test/unseen-edits.test.ts` "starts a line at Enter over a selection": the keys stand on the file taking typing, shown reached by `:87`; the next round's write on the save answered, by `:94`
- `apps/desktop/test/unseen-edits.test.ts` "puts what is typed or composed over a selection": the keys stand on the text before them, shown reached by `:87`, `:208`, `:218` and `:224`; the composition on the selection read, by `:213`; the read of the disk on the save answered, by `:94`
- `apps/desktop/test/unseen-signs.test.ts` "shows the sign in the refusal of a commit and of a comment": the reads stand on each refusal and on the comment's row, shown reached by `:255`, `:262` and `:268`; the presses on the comment drawn and removed, by `:260` and `:265`
- `apps/desktop/test/unseen-signs.test.ts` "shows the sign in the name of the file a finding stands at": the reads stand on the finding's file and its fix, shown reached by `:277` and `:281`; the write to the disk on the edit taken, by `:289`; the reads after the save on its refusal, by `:294`
- `apps/desktop/test/unseen-signs.test.ts` "shows the sign in each answer of the daemon": each read stands on its answer drawn, shown reached by `:317`; the presses on a comment on its card, by `:327`
- `apps/desktop/test/unseen-signs.test.ts` "draws the signs of a line the editor draws in parts": the reads stand on the line drawn, shown reached by `:400`, `:407`, `:410` and `:416`
- none in `apps/desktop/test/unseen-text.test.ts`: it calls the functions alone

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite and the lint, which are `unverified` in `gaps.md` and were not run by this round | the branch | the orchestrator, by the broad run |
| What macOS's own Korean keyboard, and a letter held down for its accents, do beside a sign. The probes replaced a word through the browser's own input command, which was right where the place given was counted as the page counts it | `apps/desktop/src/renderer/unseen-signs.ts` | a person |

## Probes

Each ran in `apps/desktop` of a clone at the target in `<scratch>`, in the built app with `OWLERY_BACKGROUND=1`, one run at a time. `test_tmp_signs` and `test_tmp_more` are round 41's.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_signs.test.ts` | 1080 presses, 880 edits of a selection, 396 insertions, and the mouse, copy, cut, drag and save. What differs: the six of #2288, Up and Down by the sign's width, and keys at a line's end or before an emoji that do what the page does there |
| the same with `PROBE_TEXTS=more` | 430 presses, 1176 edits of a selection and 473 insertions, and no failure but Up and Down |
| `node scripts/test-in-electron.mjs test/test_tmp_more.test.ts` | the rows of findings 1 to 4 of round 41 come out right. A key in one line of 1 MB took 2 to 4 ms with no sign and 6 to 10 ms with 250,000, where round 41 had 37 and 85 |
| `node scripts/test-in-electron.mjs test/test_tmp_42.test.ts -t stall` (keys while the page is busy) | `at the base:` nothing lost, `at the target:` the rows of finding 1, and the same at `f6624b654`. With the snippet of finding 1, nothing lost |
| `node scripts/test-in-electron.mjs test/unseen-edits.test.ts` with the case of finding 1 | red at the target, in the wait for the selection. With the snippet 7 of 7 passed |
| `node scripts/test-in-electron.mjs test/test_tmp_42.test.ts -t sequences` | 120 random runs of 14 keys. Six differ from the line with `#`, each with keys less than 30 ms apart, and with 80 ms between the keys each is right |
| `node scripts/test-in-electron.mjs test/test_tmp_42.test.ts -t queued` | 24 runs of arrows, a letter, Backspace and Delete in one line while the page is busy or calm: each right |
| `node scripts/test-in-electron.mjs test/test_tmp_42.test.ts -t across` (Enter, Space and deletions over selections) | 1376 edits. Enter over a selection that ends at a line's end and touches no sign adds an empty line, with `#` and at the base as well. Four put a space for the Enter, which came within 50 ms of a typed space: finding 1's cause |
| `node scripts/test-in-electron.mjs test/test_tmp_42.test.ts -t parts` | 60 places of a long line and 40 keys at a run. One place read its sign two characters off, where the probe asked the editor for the place of a run cut by the drawn part; the sign stood once and held its whole run |
| `node scripts/test-in-electron.mjs test/test_tmp_42.test.ts -t punct` | Option with each key at a full stop, a comma and a bracket, beside the same at a sign: the same places |
| `node --experimental-strip-types test_tmp_runs.mjs` | 600,000 random texts and parts, no difference |
| `node scripts/test-in-electron.mjs test/unseen-signs.test.ts` with one call taken out, three times, and `test/unseen-edits.test.ts` with the parting of two joined runs taken out | red each time |
