# Review round 2: 1798312225-a-handed-comment-is-the-one-the-person-saw

```aicd
target: 8179e50e5, fixes 545d48dac..8179e50e5
```

## Findings

None.

## Confirmations

```aicd
confirms: round-1#1
```

What holds: `apps/desktop/src/shared/unseen-text.ts:43` keeps one joiner, non-joiner or zero-width space alone directly before a letter of a script that uses it, after any character but a space or a line's start. The probe of round 1, run again, keeps each Persian, Khmer and Thai writing it signed before. H1 and row 2 of *Cases left out* in `frame/design.md`, the two lines of `gaps.md` *Not done* and the title of the case at `apps/desktop/test/unseen-text.test.ts:51` say what the code does, and `docs/architecture.md:264` and `changelog.md` are true of these words now.

No run that hides text passes by the shorter pattern. Its test of the character before asks for no space alone, so an unseen character passes that test by itself. It never gets to stand there: `SHOWN` reads from the left, its second group takes a run of unseen characters from the first one on, the joiner with it, and what `JOINED` keeps is never followed by an unseen character. Only an emoji's selector or tone and a flag's last tag can stand unseen before a joiner that is kept, and there one joiner stays, as `apps/desktop/test/unseen-text.test.ts:42` holds. The probe put every text of four characters out of 31, and 1,500,000 longer ones, through `seenText`: in no result does an unseen character stand but as a part of an emoji or as one joiner alone beside such a letter, each result is given back unchanged, and so is each one cut one unit short and passed through `cutClean`. What passes is what row 2 of *Cases left out* names: one character beside a letter, and the letters stand in sight.

One gap of the cases, and no finding: with U+200D taken out of `JOINS` every case passes, since the cases put U+200C and U+200B before a letter after another script. The code keeps U+200D there as H1 says, and I know of no ordinary writing that needs it there (`apps/desktop/src/shared/unseen-text.ts:43`).

```aicd
confirms: round-1#2
```

What holds: `apps/desktop/src/renderer/view/pull-request-comments.ts:219` takes a picked event with no words, with its empty text, beside the others, so the button is on and `apps/desktop/src/daemon/comment-events.ts:106` answers with the sentence that names the event, before it compares any text. A picked comment whose text is not on its row still turns the button off. That is S9 of `frame/design.md`. An event that gains words while it is picked is let go with the word of the edit, or refused by the daemon as changed. Three breaks of the condition are red.

```aicd
confirms: round-1#3
```

What holds: the end of the case at `apps/desktop/test/pull-request-comments-view.test.ts:290` reads the sentence in the second work item's view, whose row of kim's comment stands by then. With the line of `picksOn` that empties the sentence taken out, that case alone is red at line 334, on kim's sentence, and the other ten pass.

```aicd
confirms: round-1#4
```

What holds: `apps/desktop/test/pull-request-comments-view.test.ts:379` waits until the row holds its text and no read is under way, so the click no longer meets rows that grow. The race is of the case and not of the app. The texts of the other pointer clicks on a comment's box, at lines 221, 237 and 247, stand from the wait that opens that case, as the close says.

```aicd
confirms: round-1#5
```

What holds: the two rows of *Rule changes*, *Scope* item 6 and the *Verified by* cell of phase 2 state what the documents and the shots hold, and the three correction rows are gone. The search of round 1 prints none of the old sentences.

What matched: whether the change does what the two issues ask. The range changes one pattern and one condition. The first widens what stays to the writing #2044 asks to keep and hides nothing more, and the second gives a press its answer back. No line of the range touches #2053's code.

What matched: whether what worked before still works. Each single emoji with its selector, the joined ones, decomposed Korean, Bengali, Sinhala, Urdu and plain Persian stay as written (probe), and a text of 400,000 characters is read in about 0.1 s.

What matched: whether the tests protect the change, but for the one gap named above. A run of two let through, the space let through and the pattern taken out are each red.

What matched: the two editions. The row of `docs/design.md:547` and that of `docs/design.ko.md:547` were read whole, and each now says that the text not on its row turns the button off, that an event with no words leaves it on, and that the daemon's refusal names the event. `gaps.md` was read whole: its line on the characters some writing needs names the five kinds the probe signed.

The lines of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, the three of round 1 and no new one:

- `paired bodies`, `apps/desktop/test/unseen-text.test.ts:21`: it stands, since no other case of the ten reads a line end, a tab or a wide space through `seenText`.
- `paired titles`, `apps/desktop/test/release-number.test.ts:74` and `apps/desktop/test/release-opening.test.ts:145`: both stand, since each holds the text of a prompt that its own unit writes.
- `unasserted`, `apps/desktop/test/pull-request-comments-view.test.ts:426`: it stands, since its waits for the signed name and the signed output are its assertions.

One subject: `apps/desktop/test/chain-prompts.test.ts` it holds the prompts of the chain's stages, and this range does not touch it.

Cases that drive another program:

- `apps/desktop/test/pull-request-comments-view.test.ts` "shows a comment's new text once its author edited it on GitHub": the click on kim's box, at line 327, is one the page makes on itself, and stands on rows whose texts stood since the wait at line 306; the click on the second work item, at line 332, stands on the word of kim's second edit, shown reached by the wait at line 331, which nothing said before, since the pick at line 313 emptied it; the read at line 334 stands on the second view's rows, shown reached by the wait at line 333
- `apps/desktop/test/pull-request-comments-view.test.ts` "says nothing in another work item's view of a press answered after the person moved to it": the scroll and the click on the box, at lines 380 and 381, stand on the row with its text and no read under way, shown reached by the wait at line 379
- none in `apps/desktop/test/comment-events.test.ts`, `apps/desktop/test/unseen-text.test.ts`, `apps/desktop/test/view-pull-request-comments.test.ts`: units called in the case's own process

Carried from round 1 and not judged again: the seams no line of the range touches, among them the records and prompts that call `seenText`, the shots and the view of a work item with no pull request.

## Nits

| What differs | Location |
|---|---|
| The gap that says a picked comment with no words leaves "Hand to the crafter" off, which `4e5fcc178` changed | `trail/phases/phase-2.md:13` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| #2044's promises on the real path, in the issue's record, the batch, the prompt and the view | rows 2 and 3 of `gaps.md` | the orchestrator, before the preflight |
| The suite whole, which no run of this round took | row 1 of `gaps.md` | the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_hidden.test.ts test/test_tmp_unseen.test.ts test/unseen-text.test.ts` in `apps/desktop` of a clone at the target | `Tests 12 passed (12)`. 2,423,521 texts of letters of seven scripts, spaces, emoji parts, a flag, joiners and ten other unseen characters: no unseen character out of place, none not given back, none after a cut of one unit. With a run let through by `JOINS` the probe names the runs, so it can see one. The writings of round 1's finding 1: kept. Signed as before: a mark of direction in Hebrew and Arabic, a Han character's selector, a soft hyphen, the Mongolian vowel separator, a selector after U+2605, U+2606, U+2192 and U+2022. The hand of a picked approval beside a comment: both taken, and `handPicked` answered "The review 2 holds no words to hand to the crafter." |
| `agentic mutate apps/desktop/src/shared/unseen-text.ts`, four breaks of `JOINS`, over `test/unseen-text.test.ts` | A run let through: red. The space let through: red. The pattern taken out: red. U+200D taken out: SURVIVED |
| `agentic mutate apps/desktop/src/renderer/view/pull-request-comments.ts`, three breaks of the condition of `handCarries`, over `test/view-pull-request-comments.test.ts` and `test/comment-events.test.ts` | Red, all three: the old condition put back, the comparison with the pick taken out, and an event with no words taken alone only |
| `agentic mutate apps/desktop/src/renderer/pull-request-comments.ts`, the line `edited = "";` of `picksOn` taken out, over `test/pull-request-comments-view.test.ts` with `OWLERY_BACKGROUND=1` | Red: `1 failed, 10 passed`, at line 334, `expected 'The writing of kim that you picked wa…' to be ''`. The file passed without the break |
| `grep -n -i -e 'conversation comment' -e 'Which frame'` over the frame's files, and `node scripts/documents-check.mjs` | No line; exit 0 |
