# Review round 1: 1798184302-a-heavy-decision-is-read-where-it-was-shown

```aicd
target: c775cd3f5 against origin/release/next
```

The merge base is `3b49e005b`. The scratch probes named below are not in the tree; `## Probes` says what each did.

## Findings

### 1. A merge goes out on a heavy decision nobody read where the worktree's `decisions.md` no longer holds it and the head does

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/pull-request-watch.ts:196`, `apps/desktop/src/daemon/daemon-pull-request.ts:796`, `apps/desktop/src/daemon/chain/pull-request.ts:203`, `apps/desktop/src/daemon/chain/says.ts:10`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_merge.test.ts` (probe 1)
```

Why it matters: the head that Owlery merges holds a heavy decision, committed, unread and shown by no view. `unreadBeforeMerge` counts heavy decisions in the worktree's record alone. It is given `committed`, the record at the head, and uses it for the steps only.

- With the decision committed at the cleared head and the worktree untouched, the merge was held. That is the control.
- With `decisions.md` deleted in the worktree, or emptied, and nothing committed, Owlery called `gh pr merge`. The lists carried no decision, no hold and no line that says so.
- The judgment right before the call has the same hole. Where the work item's directory stopped resolving while GitHub answered (its `routing.md` gone, or a second directory that names the branch), `workItemDirectory` gives null, the record reads as empty, and the merge went out over a heavy decision told in that wait.

A missing record reads as a record with nothing in it, so this is the state beside #2031's three: a judgment on a record that is not there. A person meets it where an agent in a pane, or the person, removes or rewrites the record's file in the worktree and commits nothing. They see the pull request merged, with the decision in it. The base merges in this state too. It is still the fault the issue names, and `docs/architecture.md` now says that a delegated merge waits until the person has read every heavy decision.

The fix counts what the head holds and the worktree does not. It takes no `personHold`, because `heavy-reads.ts#holdShown` would strip `read` and `record` from the lists: the lists hold no such decision. The view then says the hold under the pull request.

```ts
// chain/says.ts, UnreadCounts gains:
/** How many heavy decisions the record at the branch's head holds unread that the worktree's record does not hold, or null where the worktree holds no one directory of the work item. */
gone: number | null;

// pull-request-watch.ts, unreadBeforeMerge. UnreadReads gains `holds`, which mergeStands gives as
// (read) => this.heavyReads.holds(item.id, read), and `placed`, workItemDirectory(item.worktree, item.branch) !== null.
const stands = new Set((given.text === null ? [] : readDecisionRecord(given.text).decisions).map(({ id }) => id));
const atHead = given.committed === null ? [] : readDecisionRecord(given.committed).decisions;
const gone = given.placed ? atHead.filter(({ id, decided, heavy, state }) => state.is === "decided" && heavy !== null && !stands.has(id) && !given.holds({ id, says: decided, heavy })).length : null;

// chain/pull-request.ts, mergeOwed, before the hold on heavy, steps and refused:
if (given.unread.gone !== 0) return held(recordGoneSays(given.unread.gone));   // NAME NOT IN TREE: recordGoneSays, a new sentence of says.ts
// "Owlery holds the merge, since the worktree's decisions.md does not hold <n> heavy decisions that the pull request does. Put the file back, and read them in the work item's view."
// For null: "Owlery holds the merge, since it finds no one directory of the work item's records in the worktree."
```

Cases owed: one of `pull-request-watch.test.ts` for each of the two answers, and one of the layer `daemon` that deletes the committed record.

```aicd
verdict: fixed ee2ec5809
answer: each judgment, the one right before the call among them, counts the record at the head and the one in the worktree together. A record that is missing, emptied, unreadable or in a folder that cannot be told holds the merge where the head holds a decision nobody read, and the hold says how it ends. Steps left and lines not read had the same fault and are counted the same way. The states stand in a table of `frame/design.md` S31, held by cases of `pull-request-watch.test.ts` and `heavy-merge-head.test.ts`. A decision read with the head's own words is read, whatever became of the file
```

### 2. A heavy decision in a fence that only looks like an `aicd` block still lets the merge go, though the changelog says a line Owlery cannot read holds it

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/shared/heavy-decision.ts:16`, `apps/desktop/src/shared/protocol-decisions.ts:84`, `apps/desktop/src/daemon/records-sent.ts:85`, `agentory/threads/1798184302-a-heavy-decision-is-read-where-it-was-shown/changelog.md:10`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_merge_two.test.ts` (probe 2), `git grep -n -i "cannot read now\|could not read a line\|reader only names\|reader refused holds" -- docs agentory/threads`
```

Why it matters: one space after the three backticks and `aicd` is enough. Beside a decision that was read, the probe wrote a whole decision block with a `heavy:` line under an opener with a trailing space. Owlery asked the merge. The view says at the same moment "Line 10 of decisions.md was not read", with the reason that the fence opens like an `aicd` block. The same holds for the word in capitals, four backticks and tildes.

The reader names a fence so only where its first word is `aicd` or `iadd` in some case (`apps/desktop/src/daemon/record-blocks.ts`, `INFOS_READ`), so every such notice is a block somebody meant to write. An agent that writes the record by hand makes this slip, and a person then finds a merge on a decision nobody read. `frame/design.md` *Scope* item 8 and S25 leave these fences out as "a fence that is no block". `frame/grounding.md` gives no ground for it.

`changelog.md` says "A line of the decisions Owlery cannot read now holds a merge you gave it. A heavy decision written in a wrong form used to be passed over." Both are false for this state, and so is "because Owlery could not read a line of the work item's decisions" in `docs/product.md`. All three become true with the fix, so none needs a rewrite. The search on the words is a sample.

```ts
// shared/heavy-decision.ts
/** The lines of a work item's `decisions.md` that were not read, in the order the daemon gives them: a block the reader refused, and a fence it names as one that looks like an `aicd` block and is none. A heavy decision may stand on either, and nobody was shown it as one, so a merge the person delegated waits for the text to be mended or taken out. A line of `routing.md` is none. */
export function refusedLines(unread: readonly Unread[]): Unread[] {
  return unread.filter(({ file }) => file === undefined);
}
```

`Unread.notice` then has no reader. The fix takes out the field, its comment, its write in `records-sent.ts#recordSent` with that function's comment, and the statements that a named fence holds nothing: *Scope* item 8 and H5 of `frame/design.md`, and the cases of `records-sent.test.ts`, `pull-request-watch.test.ts` and `heavy-reads.test.ts`. The two sentences of `docs/architecture.md` and its Korean twin on a refused line hold as they stand.

```aicd
verdict: fixed ee2ec5809
answer: a fence the reader names holds the merge as a refused line does, and `Unread.notice` is gone. The search of the evidence line, run again, prints the changelog's sentence, now true, and no statement that such a fence holds nothing outside `trail/`; `trail/phases/phase-2.md` still says so as what that phase did. What the reader names by no line is a block with another or a misspelt name, one inside another block, and plain text, which the changelog says
```

### 3. With the window's text enlarged, the tabs of the view's middle lie over the decision, so a person who reads it stays held

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/index.html:478`, `apps/desktop/src/renderer/decisions-in-sight.ts:76`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_view_four.test.ts` (probe 4) and `test/test_tmp_view_five.test.ts` (probe 5)
```

Why it matters: "Zoom In" of the View menu narrows the page. The middle of a work item's view then gives way to the right column, and its strip of tabs (`position: relative`, no clip on `#view-main`) runs out over that column. The words of the decision stay legible beside and under the tabs. `inSight` asks that a pointer reach the decision at its left edge, its middle and its right edge, and the left edge of each covered row answers with a tab.

- In a window of 1512 by 945 points, 5 of the 6 rows of the decision were covered at 158%, 173%, 189% and 207%. At 1728 by 1080 it was so from 189%. At 1440 by 900 all 6 rows were covered at 189%, there by the inspection sheet's seal.
- At a page of 760 by 475 the decision stood whole in the column for three seconds in the focused window, and no read was reported.

The merge waits, and the hold goes on saying "you have not read 1 heavy decision" to a person who has it in front of them. They get out by scrolling the decision off the strip where the column scrolls that far, by zooming out or by widening the window, and nothing tells them to. That is a person who needs large text.

With the one line below, no row was covered at any of the 20 sizes, and the read was reported at 760 by 475. No menu or card is drawn inside `#view-main` past its edge as this round read it. The screenshot run has not been taken over the change.

```css
#view-main { display: flex; flex-direction: column; min-width: 0; min-height: 0; overflow: clip; }
```

The case it owes belongs in `apps/desktop/test/heavy-decision-view.test.ts`: the view opened at a page of 760 by 475 reports the read.

```aicd
verdict: fixed 5aa2dc1b0
answer: the tabs and the sheet are cut at the edge of the panes' area, `#pane-area`, and not of `#view-main`, whose clip would have cut the buttons that open a pane in a page narrower than about 1200 points. The strip of tabs then scrolls, so the keyboard reaches each. No menu, card, dialog or sticky head is drawn past that edge. A built-app case reads the decision at 760 by 475
```

### 4. While GitHub does not answer, the hold goes on with a count that is no longer true

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/heavy-reads.ts:117`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_merge_two.test.ts` (probe 3)
```

Why it matters: the hold's sentence is stored with the pull request at a read of GitHub, and the lists carry it unchanged while any heavy decision stands unread. The line's "N heavy" is counted at each list.

- A second decision joined while `gh` failed. The line's count was 2, and the hold said "you have not read 1 heavy decision".
- The person read one of two while `gh` failed. The line's count was 1, and the hold said "you have not read 2 heavy decisions" and "Read them".

It lasts a few seconds where GitHub answers, and as long as the person is offline or `gh` is logged out. The merge itself is judged on the true count, so nothing goes out. A person who works offline reads that they have not read what they just read.

`holdShown` holds what the sentence needs but the count of the steps. Where the daemon stores the counts of the hold beside it, the lists can say it anew:

```ts
// heavy-reads.ts#holdShown, given also `steps`, the steps the stored hold counted.
// NAME NOT IN TREE: `heldSteps`, a number mergeOwed gives beside `personHold` and the store keeps with it.
if (hold === "read") return { ...pullRequest, held: recordHoldSays({ heavy: decisions.filter(heavyUnread).length, steps: pullRequest.heldSteps ?? 0, refused: refusedLines(unread) }) };
```

```aicd
verdict: fixed ee2ec5809
answer: the store keeps `PullRequest.recordHold` beside the hold, and `holdShown` says the sentence from the record at each send, so the counts follow a read or a change while GitHub does not answer
```

### 5. A new pull request goes on saying that the merge waits for the read of a decision the person has taken back

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/github.ts:690`, `apps/desktop/test/pull-request.test.ts:596`
evidence: executed `git grep -n -F "While the merge is Owlery's" -- apps docs agentory/threads`, read `apps/desktop/src/shared/heavy-decision.ts:11`
```

Why it matters: the body is written once and stays. The sentence was worded to hold before the read, after it, after the merge and where the merge goes back to the person, and it does. It does not hold once the person reverses the decision, or its words change. A decision that is `reversed`, `applied` or `carried` holds no merge, and a reworded one waits for a read of other words than these. A person who reads the pull request on GitHub then waits for, or looks for, a read that nothing asks. The search on the sentence's opening printed the constant, its pin and the phase record.

```ts
const READ_IN_OWLERY = "While the merge is Owlery's and this decision stands as written, it waits until you have read it in the work item's view in Owlery. You can still merge by hand.";
```

The comment above the constant and the pin of `pull-request.test.ts` take the same words.

```aicd
verdict: fixed 5a613e6a5
answer: the sentence now says the wait holds while the decision stands as written there, with its comment, its pin and S30
```

### 6. No case fails where the window sends an earlier daemon the look that lets its merge go

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/renderer/decisions-in-sight.ts:166`, `apps/desktop/test/heavy-decision-view.test.ts`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/heavy-decision-view.test.ts` over the break of probe 6, `grep -rln withholdsLook test src`
```

Why it matters: `frame/design.md` S29 promises that a window of this build tells an earlier daemon no `looked` while a heavy decision nobody opened stands. `view-sight.test.ts` holds the function that decides it. The one place that calls it is the seam, and with `!withholdsLook(...)` taken out of `looked()` all six cases of `heavy-decision-view.test.ts` passed. No other test names the function. The break lets the merge of the issue go out again during each update. The page can stand in for an earlier daemon by taking the mark out of the lists it receives:

```ts
it("tells a daemon that sends no mark of a read nothing of the person's look while a heavy decision no view showed stands (S29)", async () => {
  const { app } = await scene(["The drafts go to a file."]);
  // Before the lists of this step reach the page, each message of the socket loses `read` of its decisions, as a daemon of an earlier build sends them.
  // NAME NOT IN TREE: `markless`, which reloads the page with a listener set by Page.addScriptToEvaluateOnNewDocument.
  await markless(app);
  await focus(app, false);
  await app.evaluate(FRAMES_PAST);
  expect(await app.evaluate("window.__looks")).toBe(0);
});
```

```aicd
verdict: fixed 6447aee74
answer: a built-app case takes the mark out of every list the page reads and expects no `looked` until both views showed their decision. It fails with the call of `withholdsLook` taken out of `looked()`
```

## Confirmations

What matched: the change does what the issue asks in the states the issue names. A work item only listed keeps its merge held after the window left the front, one whose view showed the decision has its merge asked, and the hold and the line say why. This round read it in `heavy-decision-view.test.ts` and `heavy-reads-merge.test.ts` and ran the first, over the break of probe 6. The pull request's *Read before merging* as a second place is Q2, with the owner. Findings 1 and 2 are the states in which a merge still goes out unread.

What matched: what worked before still works. The steps' count, the filing steps, the release's hold and the order of `mergeOwed` stand as they were (`apps/desktop/src/daemon/chain/pull-request.ts:160`). The other counts of the line, the summary and the questions still read the look.

What matched: the tests protect the seams this round broke or whose break the phase records claim, but for the one of finding 6.

What matched: the values the merge is judged by are taken anew for each of the three judgments, the last with nothing awaited before the call (`apps/desktop/src/daemon/daemon-pull-request.ts:796`). A decision reworded after its read holds the merge again (probe 3), and so do a line the reader refuses and a key in capitals (probe 1). The read binds to the work item's id, the decision's id and both texts, and a deleted work item's reads are dropped.

What matched: a report during a read of GitHub leaves the pull request due, since the read sets its next time only where the due time is the one it began with (`apps/desktop/src/daemon/daemon-pull-request.ts:544`). The lists leave the hold out in the meantime (`apps/desktop/src/daemon/heavy-reads.ts:117`).

What matched: the view's looks cost little. With a hundred heavy decisions in the view a look took 2 to 4 ms, 7 ms at most, four times a second, standing, scrolling and under five lists in a row, with no task over 50 ms. The looks stop where no decision of the view waits or the window is not in front.

What matched: a tall decision is read by the keyboard alone, with "Page Down" and two seconds a page, and the opening leaves the keyboard where it stood. The first lines count only where they stood for the second, so a person who scrolls on at once is still held.

What matched: the scroll of an opening is made at an opening alone, by the person's own press, and a redraw does not move the view (`apps/desktop/src/renderer/decisions-in-sight.ts:159`). Reduced motion changes nothing, since it is no animated scroll.

What matched: one hold raises one notification, by one function for the window and the daemon. A second decision that joins, and one of two read, raise none (`apps/desktop/src/shared/merge-left.ts:59`).

What matched: the check that reads a pull request's body reads the lines between the inspection's markers, and the new line stands above them, indented by two spaces, so it is no marker (`pr-check/skills/code-review/scripts/chain_check.py:2872`). This round read it and ran no check over a body.

What matched: withholding `looked` from an earlier daemon keeps its look, so its summary and counts name again what the person saw, and hide nothing. The changelog says so.

What matched: both editions of `docs/architecture.md`, `docs/design.md` and `docs/product.md` say one thing, and each item of the frame's `## Rule changes` stands in them as given. The other sentences of `changelog.md`, its title among them, hold in the states this round tried, but for its line 10 (finding 2) and "a merge you gave Owlery waits until you have read each one" in the state of finding 1.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line, so there is no case to judge. The cases the work adds were read for an act before its state and for a deadline shorter than the suite's bound. Each waits on the state it names, and `heavy-reads-merge.test.ts` gives `listsWaitMs` the case's own bound.

What matched: the choices the build took from the rows left to it hold as code: the reading of sight, but for finding 3, `looked` moved into the new module, the reads dropped with their work item, and the two shots committed.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` the watch of a work item's pull request and the merge it owes; the nine lines it grew pass the record of reads to that judgment and to the body, and the record itself stands in its own module.

One subject: `apps/desktop/src/daemon/github.ts` what Owlery asks of GitHub and the text it sends there; the four lines it grew are the sentence in that text and its field.

One subject: `apps/desktop/test/chain-pull-request.test.ts` the pull request stage of a chain; the one line it grew waits for the read that replaced the look.

One subject: `apps/desktop/test/screenshots-views.ts` the views the screenshot run takes; the one line it grew belongs to the shot of the view that opens on its decision.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the issue's second place, the pull request's *Read before merging*, may be left out | `frame/questions.md` Q2 | the owner |
| Whether another program's window in front, a minimised window and a screen reader behave as read: this round's focus was the suite's stand-in, and it started no screen reader | `apps/desktop/src/renderer/decisions-in-sight.ts` | the orchestrator |
| The whole desktop suite, the lint and the typecheck, labelled `unverified` in the memo, which is honest | `gaps.md` *Not verified* | the broad run |

## Probes

Each ran in a clone at the target, from `apps/desktop`, as `node scripts/test-in-electron.mjs` with the file named, and with `OWLERY_BACKGROUND=1` where it starts the app.

| Command | Result |
|---|---|
| 1. `test/test_tmp_merge.test.ts`: the world of `watch-merge-cases.ts` with one heavy decision committed before the inspection, a change of the worktree's record, then the check passes and the watch reads twice | Held: the untouched record, the record taken out of git's index alone, `Heavy:` in capitals (`personHold` `record`). `gh pr merge` called once: the file deleted, the file emptied, and a fence with a trailing space, in capitals, of four backticks and of tildes. In the last wait before the call, with a new heavy decision told: `routing.md` gone, and a second directory naming the branch, `gh pr merge` called once each |
| 2. `test/test_tmp_merge_two.test.ts`, first case: a block with a `heavy:` line under an opener with a trailing space, beside a decision that is read | `gh pr merge` called once, and the lists carry the line with `notice` |
| 3. The same file, second and third case: `gh pr view` fails while a second decision joins and while one of two is read; a decision reworded after its read | The hold said 1 where 2 stood unread, and 2 where 1 did. The reworded decision held the merge |
| 4. `test/test_tmp_view_four.test.ts`: the page at the sizes four windows give at 144% to 207%, and what stands over the decision's rows | Rows covered at 13 of 20 sizes, by the tabs of `#place-tabs` or the sheet's seal. At 760 by 475 in the focused window, no read after 3 s |
| 5. `test/test_tmp_view_five.test.ts`: the same with `#view-main { overflow: clip; }` | No row covered at any size, and the read was reported |
| 6. The break of `looked()` in `src/renderer/decisions-in-sight.ts`, `withholdsLook` taken out, over `test/heavy-decision-view.test.ts` | No case failed |
| 7. `test/test_tmp_view.test.ts` and `test/test_tmp_view_two.test.ts`: a hundred heavy decisions standing, scrolled and under five lists; a tall decision by "Page Down" | The figures under `## Confirmations`; the read came at the fourth page |
