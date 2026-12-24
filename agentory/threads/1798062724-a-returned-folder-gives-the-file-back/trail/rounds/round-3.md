# Review round 3: 1798062724-a-returned-folder-gives-the-file-back

```aicd
target: bd864fd94, fixes d8e1d3366..bd864fd94
```

## Findings

### 1. The English sentences on the ring say that any press on a held text takes the ring away until the next key

```aicd
severity: should
kind: unforeseen defect
location: `docs/design.md:531`, `apps/desktop/src/renderer/index.html:626`, `agentory/threads/1798062724-a-returned-folder-gives-the-file-back/frame/design.md`, `agentory/threads/1798062724-a-returned-folder-gives-the-file-back/changelog.md`, `agentory/threads/1798062724-a-returned-folder-gives-the-file-back/pr.md`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_press.test.ts`, `git grep -n -E "until the next key|from the next key on" -- docs/design.md docs/product.md apps/desktop agentory/threads/1798062724-a-returned-folder-gives-the-file-back`
regression: round-2#1
```

Why it matters: the unit is the sentence on the ring that `77f90547c` wrote. The frame says that a held text shows the ring `docs/design.md` gives it. The fix took the wording round 2 gave, "not after a press on that text until the next key", and that wording is too wide. The probe held a text that had the keyboard, saw the ring, and pressed another line of it: the ring stood. A press takes no ring from a text that shows one. The ring is missing only where the press is what brought the keyboard to the held text. The Korean sentence says exactly that and holds, so the two editions now differ.

The harm is small. The ring shows in more cases than the sentence says, so a person always sees at least what the sentence promises, and no case of the suite holds the wrong half. A later agent that reads the English row could take the standing ring for a defect. No policy clause and no promise is broken, so it is no `must`.

This is the third finding in a row on the sentences about the ring, after `round-1#2` and `round-2#1`. It takes no `recurs:` line, since no place of it stands in a function or a method.

```text
docs/design.md:531
  A file held read-only says why in the head in `--state-waiting`, and has no caret, so the ring round its
  text says that the keyboard is in it, but not where a press on that text brought it, until the next key.

apps/desktop/src/renderer/index.html:626
  ... as Chromium tells of a focus to show: not where a press on the held text brought it, until the next
  key, and otherwise wherever the keyboard came from, a text that held it as it turned read-only among them.

frame/design.md, *Scope* item 1
  ... while the keyboard is in it, but, where a press on the held text brought it, only from the next key on.
frame/design.md, `## Rule changes`: the `to:` line of docs/design.md, as the document then reads.

changelog.md
  It shows a ring while the keyboard is in it, but where a click on it brought the keyboard, only from the
  next key on.

pr.md
  ... so it now shows the focus ring while the keyboard is in it, but where a click on it brought the
  keyboard, only from the next key on.
```

```aicd
verdict: fixed 985af1e3c
answer: Each place says that the ring is missing only where a press brought the keyboard to the held text, until the next key, as the round's probe saw and the Korean edition says. The finding names no earlier one by a `recurs:` line, so no chain stands at its third finding, and the fix is one clause at each place.
```

## Confirmations

```aicd
confirms: round-2#1
```
What holds: the four sentences no longer say what round 2 found false. The ring's sentences name the next key and the text drawn while held, `docs/product.md:175` tells a reading that could not be made from a loader's refusal, and the row of `docs/design.md` gives the caret and the ring each its place. Finding 1 is about the new words alone. The two places where the fix left the wording of round 2 are right:

- `apps/desktop/src/renderer/file-tree.ts:56` says "here" twice. `readTreeAgain` asks for a refused folder too, at "Refresh" and where `changesKey` moves, so without "here" both halves would be false.
- `frame/design.md` *Scope* item 1 says "while the keyboard is in it" in place of the ways it came there. Round 2 saw a third way, a text first drawn while held, so the list was incomplete and the new words cover it.

What matched: whether the change does what the issue asks. The work item's own commits in the range change sentences and comments alone, so the code is what round 2 confirmed.

What matched: whether what worked before still works in the merged tree. The merge of the base has no resolution of its own. It brings no change to a file of the window, and leaves the reason a list gives in `handHeld` and the reads of folders and files as they were. The items of `## Rule changes` each quote a sentence that the base holds once and one that the target holds once.

What matched: whether the tests protect the change. The fix touches no seam, so no break is owed.

One subject: `apps/desktop/src/renderer/index.html` it is the window's one page, and the range rewords one comment in it.

The other files that `node scripts/file-sizes-notice.mjs --grew origin/release/next` names, `apps/desktop/test/file-edit.test.ts` and `apps/desktop/test/workflow-edit.test.ts`, and the one `paired` line of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` stand as round 2 judged them, since the range changes none of these files.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a syllable of macOS's own Korean input source ends whole at the start of a hold | `frame/questions.md` Q1 | a person |
| The desktop suite, the repository-wide lint and the typecheck at this commit | `gaps.md` | the broad run |

## Probes

The probe file held the set-up of `apps/desktop/test/file-edit.test.ts`. It ran in a clone at the target, from `apps/desktop`.

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_press.test.ts`: the hold starts with the keyboard in the text, then a press on another line of it | the ring before the press and after it |
| the same: the keyboard moved to the page, then a press on the held text, then Shift alone, then a letter, then another press | no ring after the first press, and the ring from Shift on, through the last press |
