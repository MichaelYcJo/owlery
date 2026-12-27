# Phase 2: 1798312225-a-handed-comment-is-the-one-the-person-saw

## What this phase found

**Choices from the rows left to the build.**

- The view module holds what a pick was made on, and the window's module holds only the picks themselves. `apps/desktop/src/renderer/view/pull-request-comments.ts#picksStanding` says which picks stand on the rows and whose text was edited, `#handCarries` what a press of "Hand to the crafter" takes, and `#setAsideTakes` what a press of "Set aside" takes. A button is pressable where its function gives something, and its press sends what the same function gives, so a pressable button never sends an empty hand (judged against S7 and S9 of `frame/design.md`).
- S7's sentence is "The writing of lee that you picked was edited on GitHub, so its pick was let go. Read the new text and pick it again." GitHub lets a person other than the author edit a comment, so the sentence says whose writing it is and not who edited it. It stands in `--ink-muted` in an element of its own, beside the sentence of the last hand, and goes at the next pick, at a press and when the person opens another work item.
- S8's sentence is "The text of the review 401 changed since the view showed it: read it, and hand it again."

**Gaps of the frame filled.**

- The frame did not say what a picked comment with no words does to "Hand to the crafter". This phase left the button off. The fix pass of round 1 turned it on in `4e5fcc178`, as S9 of `frame/design.md` now says, and the daemon's refusal of the press names the comment. The proofer reads it at `apps/desktop/src/renderer/view/pull-request-comments.ts#handCarries`.
- A pick made while the row shows no text yet takes the text the row shows once it shows one, and a comment its author emptied counts as edited. The proofer reads both at `apps/desktop/src/renderer/view/pull-request-comments.ts#picksStanding`.
- A pick of a comment or a check that was handed since, or that the lists no longer hold, is let go at the draw. A pick no longer comes back ticked when the same check fails again. The proofer reads it at the same function.
- A shared workflow's file can hold a carriage return, which a page draws as the end of a line. A sign stands for one inside a line, since its second part would stand under no mark, and for one at a line's end only on a line that a change removes or adds, where it can be all that parts the two. A file whose lines all end in the two characters is shown with no sign for them. The proofer reads it at `apps/desktop/src/renderer/view/adoptions.ts#shownLines`.
- The name of every check of the section stands signed, and not only a failed one's, since one function writes each row. The row keeps GitHub's own name beside it, by which the window asks for the output and finds the pick. The proofer reads it at `apps/desktop/src/renderer/view/facts.ts#pullRequestFacts`.

**Two rows of `frame/design.md` *Rule changes* worded a rule otherwise than this phase wrote it in the document**, and `1abe02971` rewrote both rows to say what the documents say.

- The first row said that the window shows the person the same text before they hand it over. An issue's text is handed over from a list that shows the title alone, as *Cases left out* states, so `docs/architecture.md` says that the window shows a pull request's comments and failed checks with the same signs.
- The last row said that a comment is picked again after its author edited it. `docs/design.md` says that its text was edited, for the reason S7's sentence gives.

**Each further statement of R3 and R5 outside `docs/` that this phase rewrote.** All of them stand with the facts of the two searches of the frame.

- R3: the headers of `apps/desktop/src/renderer/view/pull-request-comments.ts` and `apps/desktop/src/renderer/view/adoptions.ts`; in `apps/desktop/src/renderer/view/facts.ts` the comments on a check's row and on its output; in `apps/desktop/src/renderer/pull-request-comments.ts` the comment on a row.
- R5: the header of `apps/desktop/src/renderer/pull-request-comments.ts` and its comments on the picks, the buttons and the hand.
- For #2053: in `apps/desktop/src/renderer/column.ts` the comment on `showPullRequest`, which now says that the part is drawn for a work item with no pull request too.

**The read of each sentence the work item wrote** corrected one: `docs/design.md` and `docs/design.ko.md` say of the screenshots' scene that its review holds words a person cannot see. The rest, `changelog.md` among them, hold at HEAD.

**The search for each fact the change removed or changed**, from the repository's top, after the frame's searches of R1 to R5:

```
git grep -n -E 'pickedEvents' HEAD -- . ':!agentory/threads'
git grep -n -E 'by (its|their) kind and (its )?id' HEAD -- . ':!agentory/threads'
git grep -n -E 'handPullRequestComments' HEAD -- . ':!agentory/threads'
git grep -n -E 'Hand to the crafter' HEAD -- . ':!agentory/threads'
git grep -n -E 'other people( |'"'"')?wr(ite|ote)|others wrote' HEAD -- . ':!agentory/threads'
git grep -n -E 'handPicked|handTakes|commentText' HEAD -- . ':!agentory/threads'
git grep -n -E 'fileWords|lineChanges|each line it adds' HEAD -- . ':!agentory/threads'
git grep -n -E 'rows: \{ name|row\.name|checksDrawn|CheckPick' HEAD -- . ':!agentory/threads'
git grep -n -E '고른 댓글|댓글의 글' HEAD -- . ':!agentory/threads'
```

- `apps/desktop/src/daemon/comment-events.ts` and `apps/desktop/test/comment-events.test.ts` ask to name a comment by its kind and its id: an entry is still named so, and its `text` names nothing.
- `apps/desktop/src/shared/protocol.ts`, on the message that sets comments aside: a set aside carries no text.
- `docs/product.md` and `docs/product.ko.md`, the paragraph on what comes back from a pull request, and `docs/design.md` and `docs/design.ko.md`, the row of a failed check's pick: each says that picked checks and comments are handed together, which holds.
- `docs/roadmap.md` and `docs/roadmap.ko.md`, the row of release 0.9.0: what that release shipped.
- `docs/aicd.md`, on `trail/comments/batch-N.md`, `apps/desktop/src/daemon/chain/comments-prompt.ts`, `apps/desktop/src/daemon/chain/record-names.ts`, `apps/desktop/src/daemon/daemon-handlers.ts`, `apps/desktop/src/renderer/renderer.ts` and `apps/desktop/src/renderer/view/line.ts`: each names the comments or the press and says nothing of the text a hand takes or of how a text is drawn.
- `apps/desktop/src/renderer/index.html`, on the dialog of the shared workflows: the look of its lines, which did not change.

**The time the signs take.** The window writes them again at each list the daemon sends. A text of 65,536 characters took 0.8 ms and 150 comments of 1,000 characters 1.9 ms on the machine of the build, in a Node process of its own.

**Each new case was seen red**, against the code before the change or against a break of the unit it holds. The commands ran from `<root>`, the repository's top, and `S` stands for a scratch directory of each call.

```
agentic red --from 45f07380c --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/view-check-output.test.ts test/view-adoptions.test.ts test/comment-events.test.ts'" --timeout 3600 apps/desktop/src/renderer/view/facts.ts apps/desktop/src/renderer/view/adoptions.ts apps/desktop/src/daemon/comment-events.ts
agentic red: red (exit 1 with the paths as 45f07380c holds them, exit 0 at HEAD 079f17817; 0 of 3 paths did not stand at 45f07380c, and 0 files of HEAD's were taken out; 10.8s)
```

```
agentic mutate apps/desktop/src/renderer/view/pull-request-comments.ts --replace '!event.words ? "" : (kept?.text ?? null)' 'kept?.text ?? null' --replace 'given !== null ? seenText(given)' 'given !== null ? given' --replace 'name: seenText(name), state' 'name, state' --replace 'check: { kind: "check", name }' 'check: { kind: "check", name: seenText(name) }' --replace '.filter((row) => row.pickable && picks' '.filter((row) => picks' --replace '.filter((pick) => pick.pickable && picks' '.filter((pick) => picks' --replace 'given !== null && on !== given) edited' 'on !== given) edited' --replace 'if (on !== null && given' 'if (given' --replace 'standing.set(key, on ?? given)' 'standing.set(key, on)' --replace 'for (const { key } of pickedChecks(facts, picks)) standing.set(key, null);' '' --replace 'given !== "" && given === picks.get(key)' 'given === picks.get(key)' --replace 'given !== "" && given === picks.get(key)' 'given !== ""' --replace 'comments.length < rows.length ? [] : ' '' --replace '[{ ...event, text: given }]' '[{ ...event, text: seenText(given) }]' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/view-pull-request-comments.test.ts'" --timeout 3600 --out S
agentic mutate: 14 mutants, 13 red, 1 SURVIVED, 0 with no verdict (37.5s)
```

The one mutant that survived sent the text as the row shows it, which the daemon would refuse as another text. `7f3c17a35` added the assertion, and the same break is red against it:

```
agentic mutate apps/desktop/src/renderer/view/pull-request-comments.ts --replace '[{ ...event, text: given }]' '[{ ...event, text: seenText(given) }]' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/view-pull-request-comments.test.ts'" --timeout 3600
red: the cases failed against the mutation (exit 1) (4.9s)
```

```
agentic mutate apps/desktop/src/renderer/view/pull-request-comments.ts --replace 'if (facts === null) return { picks: standing, edited: [] };' 'if (facts === null) return { picks: new Map(picks), edited: [] };' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/view-pull-request-comments.test.ts'" --timeout 3600
red: the cases failed against the mutation (exit 1) (3.5s)
```

```
agentic mutate apps/desktop/src/renderer/view/facts.ts --replace 'text: seenText(ours.text)' 'text: ours.text' --replace 'name: seenText(check.name), check: check.name' 'name: check.name, check: check.name' --replace 'check: check.name, ...CHECK_SAYS' 'check: seenText(check.name), ...CHECK_SAYS' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/view-check-output.test.ts test/view-line.test.ts'" --timeout 3600 --out S
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (7.0s)
```

```
agentic mutate apps/desktop/src/renderer/view/adoptions.ts --replace 'parts.map(seenText)' 'parts' --replace '.join(signOf("\r"))' '.join("\r")' --replace ' && !(changes && mark !== " ")' '' --replace 'changes && mark !== " "' 'mark !== " "' --replace 'changes && mark !== " "' 'changes' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/view-adoptions.test.ts'" --timeout 3600 --out S
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (8.8s)
```

```
agentic mutate apps/desktop/src/daemon/comment-events.ts --replace 'ref.text !== undefined && ref.text !== kept.text' 'false' --replace 'ref.text !== undefined && ' '' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/comment-events.test.ts'" --timeout 3600 --out S
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (5.1s)
```

The seams of the window, over the built app with `OWLERY_BACKGROUND=1`, which no narrower layer draws. The first takes out the call that #2053 asks for, and S11's case alone fails:

```
agentic mutate apps/desktop/src/renderer/column.ts --replace 'checksDrawn = undefined;<line break>    showPullRequestComments(workItem);' 'checksDrawn = undefined;' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/pull-request-comments-view.test.ts'" --timeout 3600 --out S
red: the cases failed against the mutation (exit 1) (57.8s)
```

```
agentic mutate apps/desktop/src/renderer/pull-request-comments.ts --replace 'picked = standing.picks;' '' --replace 'edited = editedSays(standing.edited);' '' --replace 'if (box.checked) edited = "";' '' --replace 'shown === null || handCarries(shown, picked).length === 0' 'false' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/pull-request-comments-view.test.ts'" --timeout 3600 --out S
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (295.0s)
```

```
agentic mutate apps/desktop/src/renderer/column.ts --replace 'askCheckOutput(workItemId, called,' 'askCheckOutput(workItemId, name,' --replace 'pick.check.name === row.check' 'pick.name === row.name && false' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/pull-request-comments-view.test.ts'" --timeout 3600 --out S
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (1683.1s)
```

**The runs of the *Verified by* cell**, in `apps/desktop` at `0ac709487`. `c0a28ad12` after it moves the unseen words of the screenshots' scene from one comment to another, which only the screenshots and two documents hold, so the screenshots, the typecheck and the documents' check below ran at it.

- `node scripts/test-in-electron.mjs` over the six test files of the phase that are no built-app file, with `test/unseen-text.test.ts`, `test/file-sizes.test.ts`, `test/citations.test.ts` and `test/screenshot-command.test.ts`: `Test Files  10 passed (10)`, `Tests  217 passed (217)`. The other files that read a path of the phase are the broad run's, as row 1 of `gaps.md` holds.
- `OWLERY_BACKGROUND=1 pnpm run test:app`: `Test Files  80 passed | 13 skipped (93)`, `Tests  623 passed | 22 skipped (645)`.
- `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-line-comments.test.ts test/pull-request-comments-view.test.ts`: `Tests  30 passed (30)`.
- `pnpm --filter @owlery/desktop run screenshots`, from the repository's top, at `c0a28ad12`: exit 0. The two shots of the view `pull-request-comments` stand in `screenshots/`, and lee's review holds `⟨U+E0073 and 12 more⟩` in each. The view `batch`, which the cell named too until `1abe02971`, draws the questions of a request and no part this phase changed, so no shot of it is committed.
- `pnpm run typecheck` and `node scripts/documents-check.mjs`, at `c0a28ad12`: exit 0.

Cases that drive another program:

- `apps/desktop/test/pull-request-comments-view.test.ts` "shows a comment's new text once its author edited it on GitHub": the picks of kim's and the bot's comments, at line 296, stand on their rows with their texts, which come in one answer with lee's, shown reached by the wait for lee's text at line 293; the reads of kim's new text, of the boxes, of the sentence and of the button, at lines 309 and 310, stand on the draw of the edited texts, shown reached by the wait for lee's edited text at line 306, since one answer brings both and one draw shows both; the click and the read after it, at lines 312 to 314, stand on that same draw, and the page answers a click in the same turn; the read of the count of the texts' reads, at line 325, stands on the daemon's word of the text written again, shown reached by the wait for the file at line 322 and the pause at line 324, which stood before this phase
- `apps/desktop/test/pull-request-comments-view.test.ts` "shows nothing of a work item's pull request in the view of one that has none": the picks at line 401 stand on the failed check's box and the bot's row, shown reached by the wait at line 400; the press of "Hand to the crafter", at line 403, stands on the button pressable with both picked, shown reached by the wait at line 402; the click on the third work item, at line 406, stands on the daemon's refusal of the hand, shown reached by the wait at line 404; the reads of the empty part and of the buttons, at lines 408 and 409, stand on the third work item's view, shown reached by the wait at line 407, and one draw writes the whole section; the read of the boxes and the sentences, at line 413, stands on the first work item's rows drawn again, shown reached by the wait at line 412
- `apps/desktop/test/pull-request-comments-view.test.ts` "shows a failed check's name, and its output under": the press of "Show output", at line 425, stands on the row whose output the daemon keeps, shown reached by the wait for the button at line 424; the failure's text under the row is itself waited for, at line 426
- none in `apps/desktop/test/daemon-line-comments.test.ts`: a daemon in the case's own process, whose answers and lists each read waits for; `apps/desktop/test/comment-events.test.ts`, `apps/desktop/test/view-adoptions.test.ts`, `apps/desktop/test/view-check-output.test.ts`, `apps/desktop/test/view-line.test.ts`, `apps/desktop/test/view-pull-request-comments.test.ts`: units called in the case's own process; `apps/desktop/test/fixtures/sample-gh/gh`: the stand-in's words of one comment; `apps/desktop/test/screenshots-comments.ts`: its header comment alone
