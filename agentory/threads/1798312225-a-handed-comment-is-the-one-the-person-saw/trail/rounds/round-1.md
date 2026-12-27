# Review round 1: 1798312225-a-handed-comment-is-the-one-the-person-saw

```aicd
target: 545d48dac against origin/release/next
```

## Findings

### 1. Ordinary Persian, Khmer and Thai is drawn and handed with signs wherever the joiner follows something other than a letter of that script

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/shared/unseen-text.ts:40`, `apps/desktop/test/unseen-text.test.ts:41`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_unseen.test.ts`; executed `git grep -n -F -e 'a word of a script' -e 'words of scripts' -e 'directly after a letter' -e 'after a letter of a script' -e 'zero-width space after a digit' HEAD -- apps docs agentory/threads/1798312225-a-handed-comment-is-the-one-the-person-saw`
```

Why it matters: #2044's first *Done when* item asks that the work "keeps emoji and scripts that join letters with such characters readable". `JOINED` keeps one joiner, non-joiner or zero-width space only directly after a letter of such a script. Persian also puts the non-joiner before an ending that follows a Latin word, a digit, a guillemet or a code span, which is how a comment about code is written. The probe gave a sign in each of these:

- the plural of "PR" and of "API", and of a word in a code span: `API⟨U+200C⟩` and then the Persian ending;
- an ending after a closing guillemet, after a Persian digit and after a Latin digit;
- Khmer after a digit and after its full stop, and Thai after "GitHub", with `⟨U+200B⟩`, though Khmer and Thai part their words so.

So one Persian sentence about three identifiers shows three signs inside its words, in the view, in `issue.md`, in the batch and in the prompt, and each says that something was hidden where nothing was. `docs/architecture.md:264` and its Korean edition say that a word of such a script keeps the characters it is written with, and `changelog.md` says that such words "stay as they are". Neither is true of these words, and both are true once the fix stands.

H1 of `frame/design.md` told the build to do this, and row 2 of *Cases left out* names only the character that is kept. `gaps.md` *Not done* names "a zero-width space after a digit or a full stop" and leaves out the Persian forms. No word of the issue and no answer of the owner leaves them out.

The fix keeps one such character alone directly before a letter of such a script too, after any character a person sees but a space. A run of two stays signed, and so does one between two letters of the scripts that need none. It was run with the added cases, over the six test files of the text (`## Probes`). The search is a sample. The statements it printed that the fix owes are H1 and row 2 of *Cases left out* in `frame/design.md`, the two lines of `gaps.md` *Not done* on the kept and the signed characters, and the title of the case at `apps/desktop/test/unseen-text.test.ts:48`, "one after a letter of a script that needs none".

```ts
// apps/desktop/src/shared/unseen-text.ts, after JOINED
/** The same one alone before a letter of such a script, after any character a person sees but a space: Persian writes an ending so after a Latin word, a digit, a guillemet or a code span, and Khmer and Thai part words so. */
const JOINS = `(?<=(?!${UNSEEN})\\S)[\\u200B-\\u200D](?=(?![${NEEDS_NONE}])\\p{L})`;

// and SHOWN takes it in its first group
const SHOWN = new RegExp(`(${FLAG}|${EMOJI}|${KEYCAP}|${JOINED}|${JOINS})|((?:${UNSEEN})+)`, "gu");

// apps/desktop/test/unseen-text.test.ts, in the record `kept` of the case S2
      "a Persian ending after a Latin word, a digit, a guillemet and a code span": ["API", "\u06F5", "\u00BB", "`foo`"].map((before) => `${before}\u200C\u0647\u0627`).join(" "),
      "Khmer after a digit": "\u17E5\u200B\u1781\u17C2",
      "Thai after a Latin word": "GitHub\u200B\u0E44\u0E14\u0E49",
```

```aicd
verdict: fixed 4eb513f98
answer: One such character alone directly before a letter of such a script stays, after any character a person sees but a space. The round's diff is taken in a shorter form: its test that the character before is no unseen one survived a break, and the grounds are that such a character is of one run with the joiner, which the second group of `SHOWN` takes whole, unless an emoji or a flag keeps it. So `JOINS` asks for no space before it and nothing more, and an ending after a heart with its selector and after the flag of England stays too. The round's cases are taken, with Khmer after its full stop, and with cases that stay signed: a run of two, a mark of direction beside the joiner, one after a space, one that opens a text and one between two Latin letters. Broken once each, the pattern taken out, the space let through, a letter or a digit asked for before it and any letter let through after it are red. The round's search still prints `changelog.md`, `docs/architecture.md` and the title at `apps/desktop/test/view-pull-request-comments.test.ts:65`, which hold at HEAD, and H1 of `frame/design.md` as `1abe02971` writes it. `gaps.md` *Not done* names the writing that stays signed. `docs/architecture.ko.md` holds too. Cases that drive another program: none in `apps/desktop/test/unseen-text.test.ts`: units called in the case's own process
location: `apps/desktop/src/shared/unseen-text.ts`, `apps/desktop/test/unseen-text.test.ts`, `agentory/threads/1798312225-a-handed-comment-is-the-one-the-person-saw/gaps.md`
```

### 2. One ticked approval with no words turns "Hand to the crafter" off with no word of why, where the press said it before

```aicd
severity: should
kind: frame gap
location: `apps/desktop/src/renderer/view/pull-request-comments.ts:217`, `apps/desktop/src/renderer/pull-request-comments.ts:148`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_unseen.test.ts`; read `apps/desktop/src/daemon/comment-events.ts:106`; read `apps/desktop/src/renderer/pull-request-comments.ts:136` at origin/release/next
```

Why it matters: an approval with no body is an event of the list, and its box can be ticked, since "Set aside" takes it. A person who ticks lee's request, kim's comment and dana's approval, to hand over what was written, meets a button that is off. The approval's row says "No words." and nothing says that this row is what holds the hand. At the base the button was on for the same picks, and the press gave the daemon's sentence, "The review 2 holds no words to hand to the crafter.", which names the row to untick. The probe gave `[]` from `handCarries` for such a pick beside a good one, with no sentence in the facts.

S9 of `frame/design.md` turns the button off while a text is not on its row, and says nothing of a comment that has none. `trail/phases/phase-2.md` names the choice as a gap it filled. The person at the button is the reader it breaks.

```text
The choice the frame leaves open: what a press of "Hand to the crafter" does, or what stands beside the button, while a picked event holds no words. Among the answers are the button on with the daemon's refusal, as at the base; the button off with a sentence that names the row; and a hand that leaves the event out and says so. docs/design.md and docs/design.ko.md, the row of the comments on a pull request, state the build's answer today.
```

```aicd
verdict: fixed 4e5fcc178
answer: As S9 of `frame/design.md` now says, a picked event with no words leaves "Hand to the crafter" on, and the press sends it with its empty text, so the daemon answers with its sentence that names the event. A case on the view's facts holds the entry beside a comment that has words and is red with the old condition put back, and the case of the daemon's refusals holds the same sentence for the empty text. The sentence of `trail/phases/phase-2.md` that a picked comment with no words leaves the button off, under *Gaps of the frame filled*, is no longer true of HEAD. Cases that drive another program: none in `apps/desktop/test/view-pull-request-comments.test.ts`, `apps/desktop/test/comment-events.test.ts`: units called in the case's own process
location: `apps/desktop/src/renderer/view/pull-request-comments.ts`, `apps/desktop/test/view-pull-request-comments.test.ts`, `apps/desktop/test/comment-events.test.ts`, `docs/design.md`, `docs/design.ko.md`
```

### 3. No case notices the word of an edited comment standing in another work item's view

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/pull-request-comments.ts:74`, `apps/desktop/test/pull-request-comments-view.test.ts:325`
evidence: executed `agentic mutate apps/desktop/src/renderer/pull-request-comments.ts`, with the line `edited = "";` of `picksOn` taken out, over `test/pull-request-comments-view.test.ts`: SURVIVED
```

Why it matters: `picksOn` takes the sentence "The writing of kim that you picked was edited on GitHub" away when the person opens another work item. With that line gone every case of the built-app file passes, and the next work item's view, where kim wrote too, says that a pick was let go there. That is #2053's harm in a sentence this work adds. S11's case reads the refusal and the last hand's sentence on the way back, and not this one.

A second break of the same file survived too: the line that takes the daemon's refusal away once the edit is said (`apps/desktop/src/renderer/pull-request-comments.ts:235`). Without it two sentences that ask for one thing stand together. It says nothing false, so no case is asked for it.

The lines below were run at the end of the case "shows a comment's new text once its author edited it": the file passes with them, and the first break is red.

```ts
    // The word of an edit is of a comment of this view, so the view of another work item does not say it.
    await app.evaluate(`${box("line:501")}.click()`);
    gh.answer("view", { out: viewed("2026-12-16T12:45:00Z") });
    gh.answer(COMMENTS_CALL, { out: written("2026-12-16T12:45:00Z", "notes/long.txt", 250, 251, lees, "Name the reviewer twice.") });
    await pressRefresh(app);
    await app.until(`document.querySelector("${PART} .comments-edited").textContent === ${JSON.stringify(editedSays(["kim"]))}`, "the word of kim's second edit");
    await app.click(SECOND);
    await app.until(`document.getElementById("view-title").textContent === "Second work" && document.querySelector('${PART} li[data-event="line:501"]') !== null`, "the second work item's rows");
    expect(await app.evaluate(`document.querySelector("${PART} .comments-edited").textContent`)).toBe("");
```

```aicd
verdict: fixed e1f0836ab
answer: The round's lines stand at the end of the case, whose title now says the word stands in that work item's view alone. With the line of `picksOn` that takes the word away taken out, that case alone is red: `expected 'The writing of kim that you picked wa…' to be ''`. Cases that drive another program: - `apps/desktop/test/pull-request-comments-view.test.ts` "shows a comment's new text once its author edited it on GitHub": the click on kim's box, at line 327, stands on the rows as they stood since the wait at line 306, whose text the read between them did not change; the word of kim's second edit is itself waited for, at line 331; the click on the second work item, at line 332, stands on that word, shown reached by the same wait; the read of the word in the second view, at line 334, stands on that view's rows, shown reached by the wait at line 333
location: `apps/desktop/test/pull-request-comments-view.test.ts`
```

### 4. A case of the built-app file clicks a box before the rows hold their texts, and failed so in one run of this round

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/pull-request-comments-view.test.ts:369`
evidence: executed `agentic mutate`, whose baseline ran `test/pull-request-comments-view.test.ts` with the lines of finding 3 added: 1 failed, 10 passed; read `apps/desktop/src/renderer/pull-request-comments.ts:131`
```

Why it matters: `pressThenMove` of the case "says nothing in another work item's view of a press answered after the person moved to it" opens the second work item, waits until the box stands and is enabled, and clicks it. The window draws the rows before the daemon's answer brings their texts, and a row without its text is shorter. So the bot's row moves down when the answer lands. In the failed run the press arrived on the box and the release on "From bots", so nothing was picked, and the wait for the button ran out. The broad run and the pull request's checks take this file, and the failure there names a defect the app does not have.

The case is the base's and this work did not change it. The lines this round added stand two cases before it, and leave the window at a view that the case between them leaves again. The three other runs of the file at the target's cases passed, so the race is rare.

The wait below was run with finding 3's lines, and the file passed.

```ts
      await app.until(`!document.getElementById("work-item-view").hidden && document.querySelector('${box(event)}') && !document.querySelector('${box(event)}').disabled && document.querySelector('${PART} li[data-event="${event}"] .comment-text') !== null && document.querySelector("${PART} .comments-says") === null`, `the second work item's view, whose ${event} stands with its text and can be picked`);
```

```aicd
verdict: fixed e1f0836ab
answer: The round's wait is taken: the box is clicked once its row holds its text and no read of the texts is under way. No case opens the window of this race on purpose, since the race is the case's own and not the app's. The round's failed run is its red, and the file passed in each run of this pass with the wait, one of them with `OWLERY_TEST_SLOW=1`. The file's other clicks of the pointer on a box are on the failed check's row, which stands above the texts, or in the case that opens with a wait for the three texts, which a set aside and a hand do not have the window read again. Cases that drive another program: - `apps/desktop/test/pull-request-comments-view.test.ts` "says nothing in another work item's view of a press answered after the person moved to it": the scroll and the click on the box, at lines 380 and 381, stand on the row with its text and no read under way, shown reached by the wait at line 379
location: `apps/desktop/test/pull-request-comments-view.test.ts`
```

### 5. Three rows of the plan correct frame sentences that still stand, and one more frame sentence is no longer true

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798312225-a-handed-comment-is-the-one-the-person-saw/frame/plan.md:48`, `agentory/threads/1798312225-a-handed-comment-is-the-one-the-person-saw/frame/plan.md:49`, `agentory/threads/1798312225-a-handed-comment-is-the-one-the-person-saw/frame/plan.md:50`, `agentory/threads/1798312225-a-handed-comment-is-the-one-the-person-saw/frame/design.md`
evidence: executed `grep -n -e 'conversation comment' -e 'Which frame' frame/design.md frame/plan.md` in the work item's directory; read `apps/desktop/test/fixtures/sample-gh/gh:208`
```

Why it matters: the frame is what HEAD holds, and no reader reads a row of *Judgments of the run* as a correction of it. So the first and the last row of *Rule changes* still state two rules that the documents do not, that the window shows an issue's text before the hand-over and that the author made the edit. Phase 2's *Verified by* and *Scope* item 6 still ask for shots of the view `batch`, which nobody took and nothing needs. A person who settles the work, or takes the screenshots again after a merge, acts on those sentences.

*Scope* item 6 also says that the scene's conversation comment holds the unseen characters. `c0a28ad12` moved them to lee's review, which is where the two shots show the sign, and no row says so.

```text
frame/design.md, Rule changes, first row: "The daemon gives an agent a text that another person wrote on GitHub with a sign in the place of what a person cannot see, and the window shows the person a pull request's comments and failed checks with the same signs before they hand them over"
frame/design.md, Rule changes, last row: "a comment is picked again after its text was edited, and is handed only while its text stands on its row"
frame/design.md, Scope item 6: "and the screenshots of the view `pull-request-comments`. The scene's review holds a run of unseen characters, so the shot shows the sign."
frame/plan.md, phase 2, Verified by: "run screenshots for the view `pull-request-comments`"
frame/plan.md, Judgments of the run: the three rows that open "Which frame statement this corrects" go, and the commit's body holds what they said.
```

```aicd
verdict: fixed 1abe02971
answer: The orchestrator rewrote the two rows of *Rule changes*, *Scope* item 6 and the *Verified by* cell of phase 2 in place, and took the three correction rows out of *Judgments of the run*.
location: `agentory/threads/1798312225-a-handed-comment-is-the-one-the-person-saw/frame/design.md`, `agentory/threads/1798312225-a-handed-comment-is-the-one-the-person-saw/frame/plan.md`
```

## Confirmations

What matched: whether the change does what the two issues ask, but for findings 1 and 2. Answered for tag characters, a zero-width space, a mark of direction, a control, half of a pair and a run of two in a comment, a review, a bot's comment, GitHub's hunk, a check's name, its address and its output, an issue's title, body and comments, a release's issues, labels, pull requests and milestone, and a shared workflow's lines, read from each call of `seenText` and from the daemon's calls of `gh`, and run in the two probes. For #2053 it was answered for a work item with no pull request, one whose pull request holds nothing written, and the way back to the first (`apps/desktop/src/renderer/column.ts:444`, `apps/desktop/src/renderer/pull-request-comments.ts:217`).

What matched: whether what worked before still works, but for finding 2. Joined emoji, tones, keycaps, every single emoji with its selector, decomposed Korean, Bengali, Sinhala, Urdu and plain Persian stay as written (probe). A text that did not change is never refused: the window sends back the string the daemon sent, and one with half of a pair compares equal over JSON (probe). A setup's text keeps its showing. The text a hand checks is the text it writes, since both are read before the first wait (`apps/desktop/src/daemon/comment-events.ts:107`).

What matched: whether the tests protect the change, but for finding 3. The build's record holds a break of each other seam: the call for every work item, the picks, the sentence, the hand, the output's name, the record, the prompt and the daemon's comparison. The replaced text of each is the seam it names.

The button and its press decide by one function, `handCarries`, over the facts last drawn, and the daemon compares the text again when it takes the message. "Set aside" does the same by `setAsideTakes`, and no wait stands between either reading and the act.

The gaps the build filled and this round judged sound: the address of a check in percent-encoded bytes, the bytes of a body counted with its signs, the room of the signs' sentence in `issue.md`, a pick made before the text stood, a carriage return in a shared workflow's line, and the sign in every check's name.

The two shots show lee's review with `⟨U+E0073 and 12 more⟩`, legible in both themes, and both boxes ticked.

The lines of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`:

- `paired bodies`, `apps/desktop/test/unseen-text.test.ts:21` with nine cases of other files: it stands, since the pair is two short comparisons in a row, and no other of them reads a line end or a space through `seenText`.
- `paired titles`, `apps/desktop/test/release-number.test.ts:74` and `apps/desktop/test/release-opening.test.ts:145`: both stand, since one holds the prompt of a release's number and the other the paragraph on a milestone, each written by its own unit.
- `unasserted`, `apps/desktop/test/pull-request-comments-view.test.ts:416`: it stands, since its two waits are its assertions, one for the signed name and one for the signed output, and the build's break of the name the output is asked by is red on it.

One subject: `apps/desktop/test/chain-prompts.test.ts` it holds the prompts of the chain's stages, and the 13 lines this work adds are a case of one of them.

Cases that drive another program:

- `apps/desktop/test/pull-request-comments-view.test.ts` "shows a comment's new text once its author edited it on GitHub": the picks of kim's and the bot's comments, at line 296, stand on their rows with their texts, shown reached by the wait for lee's text at line 293, since one answer brings every text; the reads of kim's text, the boxes, the sentence and the button, at lines 309 and 310, stand on the draw of the edited texts, shown reached by the wait at line 306; the click and its read, at lines 312 to 314, stand on that draw, and the page answers a click in the same turn; the count of the reads, at line 325, stands on the daemon's word after its write, shown reached by the wait for the file at line 322 and the pause at line 324, which measures that nothing comes
- `apps/desktop/test/pull-request-comments-view.test.ts` "shows nothing of a work item's pull request in the view of one that has none": the picks at line 401 stand on the check's box and the bot's text, shown reached by the wait at line 400; the press at line 403 stands on the button, shown reached by the wait at line 402; the click at line 406 stands on the refusal, shown reached by the wait at line 404; the reads at lines 408 and 409 stand on the third view, shown reached by the wait at line 407; the read at line 413 stands on the rows drawn again, shown reached by the wait at line 412
- `apps/desktop/test/pull-request-comments-view.test.ts` "shows a failed check's name, and its output under": the press at line 425 stands on the row whose output the daemon keeps, shown reached by the wait for its button at line 424; the output is itself waited for at line 426
- none in `apps/desktop/test/daemon-line-comments.test.ts`: a daemon in the case's own process, whose answers and lists each read waits for; `apps/desktop/test/chain-prompts.test.ts`, `apps/desktop/test/check-output.test.ts`, `apps/desktop/test/comment-batch.test.ts`, `apps/desktop/test/comment-events.test.ts`, `apps/desktop/test/issue-record.test.ts`, `apps/desktop/test/release-number.test.ts`, `apps/desktop/test/release-opening.test.ts`, `apps/desktop/test/release-proposal.test.ts`, `apps/desktop/test/unseen-text.test.ts`, `apps/desktop/test/view-adoptions.test.ts`, `apps/desktop/test/view-check-output.test.ts`, `apps/desktop/test/view-line.test.ts`, `apps/desktop/test/view-pull-request-comments.test.ts`: units called in the case's own process; `apps/desktop/test/fixtures/sample-gh/gh`: the stand-in's words of one review; `apps/desktop/test/screenshots-comments.ts`: its header comment alone

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| #2044's promises on the real path, in the issue's record, the batch, the prompt and the view | rows 2 and 3 of `gaps.md` | the orchestrator, before the preflight |
| The suite whole, which no run of this round took | row 1 of `gaps.md` | the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_unseen.test.ts` in `apps/desktop` of a clone at the target: 19 ordinary writings and each single emoji with a selector through `seenText`, and the hand of a picked approval with no words beside a comment | Signed: a Persian ending after a Latin word, a code span, a guillemet and a digit; Khmer after a digit and after its full stop; Thai after a Latin word; Hebrew and Arabic with a mark of direction; a Han character with a variant's selector; a soft hyphen; a Mongolian vowel separator; a selector after U+2605, U+2606, U+2192 and U+2022. Kept: the rest, and each single emoji. The hand took nothing, and `handPicked` answered "The review 2 holds no words to hand to the crafter." |
| The same file with `test/test_tmp_left_out.test.ts` and `unseen-text`, `issue-record`, `comment-batch`, `release-proposal`, `view-pull-request-comments` and `view-repository-setup`, with finding 1's fix and its cases in the clone | `Tests 80 passed (80)`, and each Persian, Khmer and Thai writing above kept |
| `test/test_tmp_left_out.test.ts`, the rows of *Cases left out* | An open batch of an earlier build: its characters reach the prompt, as the row says, from a state only an earlier version leaves. A joiner in an emoji: kept. The output of a check nobody opened: the prompt holds a sign. A path with tag characters: the batch holds them, in a name the branch's own commit gave the file |
| `test/test_tmp_left_out.test.ts`, an issue's title with tag characters | The framer's prompt holds none of them where the issue's record stands |
| `agentic mutate apps/desktop/src/renderer/pull-request-comments.ts`, two breaks, over `test/pull-request-comments-view.test.ts` with `OWLERY_BACKGROUND=1` | The sentence of an edit kept across work items: SURVIVED. The refusal kept beside that sentence: SURVIVED |
| The first break again, with finding 3's lines | No baseline: the case of finding 4 failed, `the window never showed hand pressable in the second work item's view`, its release on `span.comments-bots-head` |
| The first break again, with finding 3's lines and finding 4's wait | The file passed without the break, and the break was red: `expected 'The writing of kim that you picked wa…' to be ''` |
