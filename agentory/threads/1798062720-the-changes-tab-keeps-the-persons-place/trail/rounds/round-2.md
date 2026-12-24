# Review round 2: 1798062720-the-changes-tab-keeps-the-persons-place

```aicd
target: 3352f8bef, fixes 8b7da2ce4..3352f8bef
```

The round answers the four findings of round 1 and reads the merge `ef8019858` as resolved. `<P>` is a built-app probe, `test_tmp_round2.test.ts`, run in a clone at the target over the world of `apps/desktop/test/changes-place.test.ts`, with cases Q1 to Q4 described under `## Probes`.

## Findings

### 1. The records promise an added or changed file's held height in cases where the tab does not hold it

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798062720-the-changes-tab-keeps-the-persons-place/pr.md:15`, `agentory/threads/1798062720-the-changes-tab-keeps-the-persons-place/pr.md:17`, `agentory/threads/1798062720-the-changes-tab-keeps-the-persons-place/changelog.md:12`, `agentory/threads/1798062720-the-changes-tab-keeps-the-persons-place/changelog.md:13`, `agentory/threads/1798062720-the-changes-tab-keeps-the-persons-place/frame/design.md:57`, `agentory/threads/1798062720-the-changes-tab-keeps-the-persons-place/frame/questions.md:12`
evidence: executed `<P>` cases Q1, Q2 and Q4; executed `git grep -n -E "fewer than 2,000|off the screen|8 px|8 pixels|24 px|old diff|new counts" -- docs apps/desktop/src/renderer apps/desktop/test/changes-place.test.ts agentory/threads/1798062720-the-changes-tab-keeps-the-persons-place`
regression: round-1#1
```

Why it matters: the unit is the sentences the fix pass wrote on #1000. The frame had left the height out, round 1 had the pass say what the padding now gives, and the pass said it of every added file and every changed one. `pr.md` and `changelog.md` go into the pull request's body and the release note, and the owner answers Q1 by its text. The code does what *Scope* item 10 says, and needs no change.

- "An added file of fewer than 2,000 lines is now held at the height it is drawn at" fails for a file with a saved line comment, whose card stands under its line. A file of 60 lines was held at 1014.5 px and drawn at 1106.2 px. It fails too for a file too large to draw: one line of 3 MB was held at 41 px, and the sentence in its place took 62.8 px. `changelog.md`, A20 and Q1 say the same.
- "A file that changed while it was off the screen is held by its new counts, and no longer at the height of its old diff" fails where the counts stayed. A file whose four changes moved together kept +4 −4, was held at the 606 px of its old diff, and was drawn at 256.5 px. `changelog.md` says "A file that changed while it was off the screen no longer keeps the room of its old diff" with no condition.
- So a file can also be held too tall, where `pr.md` and `changelog.md` name only too short or the changed lines alone.

The search is a sample, since a sentence can say the fact in other words. Its other places hold: the `chosen` row of `frame/plan.md` states the padding and "once they change", and the comments in the code state the room and its condition.

```text
pr.md, from "An added file" to the end of that paragraph:
An added text file of fewer than 2,000 lines is now held at the height of its lines. A file whose counts changed while it was off the screen is held by its new counts.

pr.md, the next paragraph's first two sentences:
The first drawing of a file can still move the files below it and the scroll bar, where it is drawn higher or lower than it was held. The list does not count lines of context or further hunks, a comment under a line adds its own height, a file too large to draw shows a sentence in place of its lines, and a file whose diff changed while its counts stayed is held at the height it was last drawn at.

changelog.md, the item on added files:
- **An added file no longer moves the files below it by 8 pixels when it is first drawn.** Owlery now keeps room for all the lines of a file of fewer than 2,000. A file whose count of changed lines moved while it was off the screen gets the room of the new count.

changelog.md, the item "What stays as it was", its first sentence:
the first time a file is drawn, the files below it can still move and the scroll bar can jump, as for a file with unchanged lines around its changes, with changes in several places, or with a comment of yours.

frame/design.md, A20, its first Given:
Given an added file of fewer than 2,000 lines that the tab draws and that holds no comment, and that was never drawn, when it is first drawn, then its body keeps its height.

frame/questions.md, Q1, the sentence on added files:
An added file of fewer than 2,000 lines that the tab draws and that holds no comment is held at the height it is drawn at (amended 2026-12-24 by the orchestrator, by rounds 1 and 2).
```

```aicd
verdict: fixed f420519a4
answer: pr.md, changelog.md, A20 and Q1 take the round's wording, and gaps.md says that the path it names was run.
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `apps/desktop/src/renderer/index.html:622` holds the 8 px. Added files of no line, of 2, 4, 60 and 1,999 lines, with no newline at the end, with one very long line, and with Korean letters and an emoji were each held at the height they were drawn at (Q1). The case reads the held height against the drawing's own, so a new padding of the editor turns it red. What the pass wrote beside the fix is finding 1.

```aicd
confirms: round-1#2
```
What holds: `sayHead` in `apps/desktop/src/renderer/diff-view.ts` lets the old height go where the counts changed and nothing is drawn, and the case went red with that line taken out. The path named in `gaps.md` *Not done* is real: Q3 held the lines' answer, changed the counts, and scrolled away, and the file stood at 1014.5 px where its drawing takes 57.5 px. It can stay as disclosed. It needs a scroll of a drawn file past the 400 px margin in the time between two answers of the daemon, it costs empty room until the file comes near again, and the place the person reads is held when it is drawn. No sentence of the records promises that case, since each speaks of a file that is off the screen when its counts change. The fix pass owes nothing on it.

```aicd
confirms: round-1#3
```
What holds: `letMarksGo` frees a control only for a read whose id is not below `data-answered`, which is taken from the same growing count at the answer, before the read again it causes. A press sets `aria-disabled` alone, so a read while the act waits frees nothing, and the note goes with the mark, so the next press starts clean. A control let go off the screen is freed by the read that brings its file back, since that one has a higher id. The case went red with the read's id replaced by one that is always high enough.

```aicd
confirms: round-1#4
```
What holds: each of the two lines taken out now turns a case red. The place of a comment is held over "Refresh" at the comment's head, which is the one read after which its lines are still marked, so the case can fail where one after a commit could not.

What matched: whether what worked before still works after the merge `ef8019858`. In `apps/desktop/src/renderer/diff-editor.ts` #1910 changed `drawEditable`, `focusLine` and the head comment, and this work changed `drawHunks`. No function is changed by both, and `drawHunks` calls none of the other's. The Files tab keeps its keyboard by the text's own `tabindex` and by `cursorLine` and `focusLine`. `drawn-keyboard.ts` keeps it for the controls of a diff alone, and a focus the Files tab gives counts there as another element's, which ends what a diff is owed. Only one of the two tabs is drawn at a time.

What matched: the paragraph "The keyboard outlasts a draw" in both editions. Against the base's text it differs in the sentences on the Changes tab and on the fields of a parked work item alone, and #1910's sentence on a refused read stands whole in each. The second sentence had to change, since "do not either" would have followed a sentence that no longer says so. The two editions say the same, and each `from` and `to` of `## Rule changes` stands in the base's and in the target's document.

What matched: whether the tests protect the fixes. The seams of the fix diff are the line that lets a height go, the read's id handed to `letMarksGo`, and the two ends of a scroll. Each broken alone turned a case red.

One subject: `apps/desktop/src/renderer/index.html` is still the window's one page with its styles, and grew by the one comment line that says where the 8 px come from.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` prints that one line, for `index.html`. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints none: the case of A14, which it named in round 1, now holds an assertion of its own.

## Nits

| What differs | Location |
|---|---|
| The path of a file that leaves the screen between the two answers is given as "Read in the code and not run". This round ran it, and it does what the row says | `agentory/threads/1798062720-the-changes-tab-keeps-the-persons-place/gaps.md` *Not done* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a file with lines of context or several hunks needs its exact height | `frame/questions.md` Q1 | the owner |
| The held height of a file with long lines where macOS always shows scroll bars, which can add a bar's height to the drawing. The probe's machine shows none, and finding 1's wording holds either way for `pr.md` | `apps/desktop/src/renderer/index.html:622` | the orchestrator |
| The whole suite at the target | `gaps.md` *Not verified* | the orchestrator's broad run |
| The views of the screenshot run | `gaps.md` *Not verified* | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `<P>` Q1: held and drawn height of seven kinds of added file | equal for six: 24.5, 57.5, 58.5, 90.5, 1014.5 and 33008 px. A file too large to draw: 41 px held, 62.8 px drawn |
| `<P>` Q2: a comment saved on a file of 60 lines, the source opened anew | 1014.5 px held, 1106.2 px drawn |
| `<P>` Q3: new counts drawn, the file scrolled away before its lines were answered | 1014.5 px held, 57.5 px drawn |
| `<P>` Q4: on "Not staged", four changes in four places moved into one place while the file was off the screen | 606 px held, 256.5 px drawn. An untracked file of 100 lines beside it: 1675.5 px both |
| `agentic mutate apps/desktop/src/renderer/diff-view.ts` over `test/changes-place.test.ts` and `test/pull-request-comments-view.test.ts`: `now.scrollTo = null;` out, `now.comment.scrolled = true;` out, the read's id made always high enough, the line that lets the old height go out | the unbroken file passed, and all four breaks were red |
