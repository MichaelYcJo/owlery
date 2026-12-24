# Review round 2: 1798062724-a-returned-folder-gives-the-file-back

```aicd
target: d8e1d3366, fixes 759e027d3..d8e1d3366
```

## Findings

### 1. Four sentences about the ring, the refused reading and the note do not hold as written

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/index.html:626`, `docs/design.md:531`, `docs/design.ko.md:531`, `docs/product.md:175`, `apps/desktop/src/renderer/file-tree.ts:56`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_ring.test.ts`, `git grep -n -i "\bring\b" -- docs`, `git grep -n -F "Each ask" -- apps/desktop/src/renderer`; read `apps/desktop/src/renderer/file-tree.ts:57`, `docs/product.md:175`
regression: round-1#3
```

Why it matters: the unit is the text the fix pass wrote. The frame asks that each comment and document state what the tab does (*Scope* item 5 and `## Rule changes`). The fixes of round 1 reworded the sentences that round named, and these came with them or were left beside them. The searches on the words are a sample; the rest was found by reading each sentence the range adds.

- **`index.html:626`** says that the ring does not show where a press on the held text brought the keyboard. The probe pressed the held text and saw no ring, then typed a letter, which writes nothing, and the ring stood. It also stood on a text first drawn while held, after the sentence of a refusal had the keyboard, which is neither a key nor a text that took typing as it was held.
- **`docs/design.md:531`** gives "the ring on the drawing" under *Focused by the keyboard*. A drawing that takes typing shows its caret and no ring, and a held one shows the ring. The row says of a held file only that it has no caret. `docs/design.ko.md:531` says the same.
- **`docs/product.md:175`** says "one that was refused". Every other refusal of that paragraph is the loaders' refusal of the text, and such a reading is not taken again at a change of the hold. The Korean edition says a reading that could not be made, and holds.
- **`file-tree.ts:56`** says "Each ask takes one change after it, so a folder that stays refused is asked for once at a change". Two changes under one ask on its way give one ask, as the case of T2 holds.

```text
apps/desktop/src/renderer/index.html:626
  /* A text that takes no typing draws no caret, so the ring says that the keyboard is in it, as Chromium
  tells of a focus to show: not after a press on the held text until the next key, and otherwise wherever
  the keyboard came from, a text that held it as it turned read-only among them. It stands over the text,
  since the column of numbers would cover the drawing's own outline. */

docs/design.md:531, in place of "A file held read-only says why in the head in `--state-waiting`, and has no caret."
  A file held read-only says why in the head in `--state-waiting`, and has no caret, so the ring round its
  text says that the keyboard is in it, but not after a press on that text until the next key.
docs/design.md:531, *Focused by the keyboard*, in place of "The ring on the drawing, the field or a button."
  The caret in a text that takes typing, and the ring on a text held read-only, the field or a button.

docs/design.ko.md:531
  읽기 전용으로 붙들린 파일은 머리에서 `--state-waiting`으로 그 까닭을 말하고 캐럿이 없습니다. 그래서 키보드가
  그 글에 있으면 글을 두르는 고리가 그렇다고 알리고, 그 글을 눌러서 키보드가 간 뒤에는 다음 키를 칠 때까지
  고리가 없습니다.
docs/design.ko.md:531, in place of "그림, 칸, 단추에 고리가 생깁니다."
  칠 수 있는 글에는 캐럿이, 읽기 전용으로 붙들린 글과 칸과 단추에는 고리가 생깁니다.

docs/product.md:175
  The reading is taken again as the text changes and where the branch's head moves, and one that could not
  be made is asked for again also once the reason that holds the work item has changed since. A loader's
  refusal holds no save.

apps/desktop/src/renderer/file-tree.ts:56, in place of "Each ask takes one change after it, so a folder that stays refused is asked for once at a change."
  An ask clears the note, so at most one ask follows each refusal, and a folder that stays refused is asked
  for again only at a later change.
```

`frame/design.md` `## Rule changes` takes the new `to:` of `docs/product.md` and an item for each edition of `docs/design.md`. No code changes, so no case is owed.

```aicd
verdict: fixed 77f90547c
answer: each sentence the finding names takes the finding's wording, read against the rule of `index.html`, `readRefusedFoldersAgain` and `askRefusedAgain`, and against the round's probes. One differs: the comment of `file-tree.ts` says "here" twice, since "Refresh" and a move of `changesKey` ask for a refused folder too. The six nits are taken; the one on *Scope* item 1 of `frame/design.md` says "while the keyboard is in it" in place of the two ways the keyboard came there, since the round saw a third. No code changes, and no case is owed. Of the finding's searches, `\bring\b` over `docs` prints the new sentences of `docs/design.md` and the rings of other controls, which stand, and "Each ask" over `apps/desktop/src/renderer` prints a sentence of `files-view.ts` on another act, the reading asked for after each read of the file.
location: `apps/desktop/src/renderer/index.html`, `docs/design.md`, `docs/design.ko.md`, `docs/product.md`, `apps/desktop/src/renderer/file-tree.ts`, `agentory/threads/1798062724-a-returned-folder-gives-the-file-back/frame/design.md`, `agentory/threads/1798062724-a-returned-folder-gives-the-file-back/frame/plan.md`, `agentory/threads/1798062724-a-returned-folder-gives-the-file-back/changelog.md`, `agentory/threads/1798062724-a-returned-folder-gives-the-file-back/pr.md`
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: each ask clears `moved` and takes the hold as it stands, at `apps/desktop/src/renderer/file-tree.ts:40`, `apps/desktop/src/renderer/files-view.ts:157` and `apps/desktop/src/renderer/workflow-edit.ts:213`. Only a list drawn with another value sets it, and a refusal alone never does, so no loop can start: an ask needs both a refusal and a change after the ask before it. The value compared and the value noted come from the same lists. The two cases of T2, run at the target, hold the sequence that round 1 saw fail, with the real folder. Each opens the window by keeping the ask in the page, and each counts the asks that follow.

What a list drawn only at the release leaves unseen: the window takes each list at once and draws at the release, and the note is made at the draw. So where the hold changes and changes back within one press of the main button, no change is noted, and a refusal of that time stays until "Refresh" or another change. It needs the button held across two reads of the daemon, about 3 seconds apart. The close says so. This is the same limit as an absence between two reads, and no finding.

```aicd
confirms: round-1#2
```
What holds: the ring stood after Tab in both appearances of the three themes the app has, `night-watch`, `register` and `desk`, each in the theme's `--focus`. The layer takes no pointer: at the left edge, at the top edge and in the middle the element under the pointer was the drawing's own. The editor holds nothing beside its lines and its screen-reader line, so the layer covers no control. A press on the held text shows no ring until the next key, and a text that takes typing shows none.

```aicd
confirms: round-1#3
```
What holds: each sentence that round 1 named now says what the tab does, in both editions, except the one of `docs/product.md:175` that finding 1 takes up for its new words. "Where the keyboard was in the text, neither takes it from the person" speaks of the text alone, so the menu of a workflow file's head no longer breaks it. The class was the sentences and the lists on this behaviour; finding 1 names what is left of it.

What matched: whether the change does what the issue asks, by the two cases run and by reading the range with the code it calls.

What matched: whether what worked before still works. The range changes when a refused read is asked for again and one style, and leaves the drawing's keyboard, composition and saves as round 1 read them.

What matched: whether the tests protect the fixes. The close names a break of each part of the note and of the ring, and the one that survived was turned red by `64b80bafa`. Each new case waits for what the page or the daemon sets before it acts.

One subject: `apps/desktop/src/renderer/index.html` it is the window's one page, and the range adds one rule to the styles of the Files tab.

One subject: `apps/desktop/test/file-edit.test.ts` each of its cases acts on the edit of one file in the Files tab through one set-up.

One subject: `apps/desktop/test/workflow-edit.test.ts` each of its cases reads or edits a workflow file or an inspector module in the Files tab, and the range adds one case of its reading.

The line `paired` of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, for the two cases of T2: both stand, since the first holds the note of the tree and of the file and the second that of the loaders' reading, which three modules keep apart.

## Nits

| What differs | Location |
|---|---|
| "none where a press on the held text brought it" holds only until the next key: "and, after a press on the held text, none until the next key" | `frame/design.md` *Scope* item 1 |
| "Each ask is followed by one more at most until its answer comes" says the opposite of what is built: "No ask follows one on its way because of the hold, and at most one follows each refusal, so refusals that keep coming ask in no loop" | `frame/design.md` *Scope* item 3 |
| A hold that changes and changes back within one press of the mouse's main button is not noted, and the item on an absence between two reads does not name it: "The same holds where the lists tell of it while the person holds the mouse's main button down, since they are drawn at the release" | `frame/design.md` *Out*, second item |
| "It shows a ring where Tab brought the keyboard, or where the keyboard was in the text as it turned read-only": "It shows a ring while the keyboard is in it, but after a click on it only from the next key on" | `changelog.md` *What this does not cover* |
| "it now shows the focus ring where Tab brought the keyboard or where the keyboard was in it as it turned read-only": "it now shows the focus ring while the keyboard is in it, but after a click on it only from the next key on" | `pr.md:3` |
| The *Verified by* cell of phase 1 names the cases of K1 to K6 and of T4 and leaves out the two of T2 and the one of the ring | `frame/plan.md` *Phases* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a syllable of macOS's own Korean input source ends whole at the start of a hold | `frame/questions.md` Q1 | a person |
| Whether the screenshot run is owed. The range touches a path the `screenshots` entry of `agentory/config.json` selects, and no shot was read for a held text with the keyboard in it | `frame/plan.md` *Operational impact* | the orchestrator |
| The desktop suite, the repository-wide lint and the typecheck at this commit | `gaps.md` | the broad run |

## Probes

The probe file held the set-up of `apps/desktop/test/file-edit.test.ts`. Both ran in a clone at the target, from `apps/desktop`.

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/file-edit.test.ts test/workflow-edit.test.ts -t 'T2\)'` | both cases passed; they hold what R1 of round 1 saw fail |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_ring.test.ts`: a press in the text, then the hold, then a commit that draws another text | the ring at the hold and after the commit |
| the same: a press on the held text, then a commit, then another press and a letter | no ring after the press nor after the commit, and the ring after the letter |
| the same: Tab into the held text, in `night-watch`, `register` and `desk`, dark and light | the ring in each, in the theme's colour of the focus |
| the same: the element at four points of the drawing under the ring | the numbers' column, a line and twice the text, never the layer |
| the same: a composition ended by the hold, and a text drawn held after the sentence of a refusal had the keyboard | the keyboard in the text and the ring in both; no ring once the file took typing |
