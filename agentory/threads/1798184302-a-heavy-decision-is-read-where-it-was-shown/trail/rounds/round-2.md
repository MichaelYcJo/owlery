# Review round 2: 1798184302-a-heavy-decision-is-read-where-it-was-shown

```aicd
target: 83af153c5, fixes c775cd3f5..83af153c5
```

The range holds a merge of the base, `089f0a0c0`, whose resolution keeps both works' handlers in `daemon-wiring-clients.ts` and `daemon-parts.ts`. The code reviewed is the branch's own commits after it. The scratch probes named below are not in the tree; `## Probes` says what each did. No state this round tried lets a merge go out on a heavy decision that stands at the head and that nobody read, so no finding here continues that chain.

## Findings

### 1. What the hold tells the person to do about a line of the last commit leads back to the same hold, and never says that the way out costs a new inspection

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/chain/says.ts:203`, `apps/desktop/src/daemon/chain/says.ts:215`, `agentory/threads/1798184302-a-heavy-decision-is-read-where-it-was-shown/changelog.md:10`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_b.test.ts` (probe 2)
regression: round-1#2
```

Why it matters: `headApartSays` came with the fix, and the fix made each such line hold the merge. The frame promises in S31 that the hold says both ways it ends. For a line that was not read, one of the two ways does not end it.

Probe 2 followed the words with a decision block at the head whose first line has a space too many. The first hold says "Mend that text or take it out, and Owlery judges the merge anew". The person mends the file and reads the decision. The next hold says that the last commit holds "1 unread line", and to "Bring the file back" with `git restore`, "or commit the file as it stands now". Bringing it back restores the broken line and the first hold. Committing it ends the hold, and then the pull request says "No inspection is cleared at the pull request's head", since a commit of `decisions.md` lapses the inspection (`apps/desktop/src/daemon/left-steps.ts:3`). No sentence says so before. The merge does not go out by itself there: the line reads "Inspection lapsed", and the person starts a new inspection. The same cost follows "or commit the file" where a whole decision is missing from the worktree, and there bringing the file back does end the hold and costs nothing.

In `headApartSays`, with "It says the two ways the hold ends." of its comment as "It says how the hold ends: a line that was not read reads no better once it is back, so only a commit ends that one.":

```ts
  const ends =
    refused > 0
      ? "Bring the file back where it is gone, mend what was not read, and commit it, which asks for a new inspection."
      : `Bring the file back, as with \`git restore --source=HEAD --staged --worktree -- ${path}\`, and read it in the work item's view. Or commit the file as it stands now, which asks for a new inspection.`;
  return `Owlery holds the merge, since the branch's last commit holds ${holds} in ${path} that the file in the worktree does not hold the same, and the merge takes the commit. ${ends}`;
```

In `recordRefusedSays`, the end of the sentence, whose pin stands in `apps/desktop/test/chain-store.test.ts`:

```ts
 or take it out, and where the branch's last commit holds it too, commit the file, which asks for a new inspection.`;
```

`headUnreadSays` ends with "Commit the file so that it can be read, which asks for a new inspection." The case "says of each kind the head alone holds how many there are" of `pull-request-watch.test.ts` asks for both ways with three unread lines: split it into one call with `refused: 0` and one with `refused: 3`. The other statements of the fact:

```text
changelog.md, line 10, last sentence: Once that text is mended or taken out, and committed where the last commit holds it, the work is inspected again and Owlery judges the merge.
frame/design.md, S26, after "the merge is judged anew without waiting for the watch's next read": . Where the head holds that text too, the merge is then held on the head until a commit holds the mended file, which asks for a new inspection
frame/design.md, S31, "and the hold says both ways it ends": and the hold says how it ends, by the file brought back and read or by a commit, and by a commit alone where a line was not read
```

```aicd
verdict: fixed edfe744c8
answer: one function, `says.ts#headEndsSays`, chooses the words by the head and the worktree together: brought back and read, mended and committed, or committed alone, and each commit says it lapses the inspection and that "New inspection" follows. A line the head holds unread holds on the head from the start, whatever the worktree holds. The command names the branch and not `HEAD`, so it holds wherever the worktree stands, and the folder's hold names what to bring back and which others to change. A commit, the person's or Owlery's of a reversal, now makes the pull request due at once; the same words stood up to five minutes after it. `heavy-merge-walks.test.ts` and `heavy-merge-mended.test.ts` walk each row of S31's table by the words
```

### 2. A work item whose branch has no records yet waits for the person to "put the work item's records right", with a notification, before anything is ready to merge

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-pull-request.ts:716`, `apps/desktop/src/daemon/chain/says.ts:227`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_b.test.ts` (probe 2), read `apps/desktop/src/shared/line-state.ts:184`, `apps/desktop/src/daemon/creation-checks.ts:106`
regression: round-1#1
```

Why it matters: the fix gave the first judgment in `mergeRead` this hold. S31 stands under "the work item's merge is delegated and owed on every other condition", and the build says the hold before it judged any other condition.

A person makes a work item with no issue and chooses the merge into the release branch. No `routing.md` stands on its branch until its inspection starts. They work in a pane, and its session opens a draft pull request. The watch adopts it. Probe 2 ran that state with a draft and with a check still running: both hold with `personHold` `record`. The line leaves what it said for "Needs you", one notification says "The merge waits for you to put the work item's records right", and the pull request tells them that the last commit "has to hold exactly one folder under agentory/threads whose routing.md names the branch", and "Commit it so." Nothing is wrong with the records, and nobody writes that folder by hand: starting the inspection does. Before the fix the pull request said nothing. The hold of the worktree's folder, on the same lines, is right, since the head then holds a record.

With no such folder at the head no inspection is cleared there, so the merge is held anyway and the person has nothing to mend:

```ts
        // With no such folder at the head no inspection is cleared there either, so nothing waits for the person's hand on the record yet.
        if (at === null) return { ...read, held: recordUnplacedSays(item.branch, true) };
        const apart = recordUnplacedSays(item.branch, false);
        return { ...read, held: apart, personHold: "record", recordHold: { apart } };
```

and in `recordUnplacedSays`, for `head`:

```ts
  if (head) return `Owlery holds the merge until the branch's last commit holds exactly one folder under agentory/threads whose routing.md names the branch ${branch}. Where it holds none, the start of an inspection writes it. Where it holds more than one, take the branch out of the others and commit that.`;
```

A case of `heavy-merge-head.test.ts` that commits the folder away and sets `draft-1` expects that `held` and no `personHold`. The sentence of `frame/design.md` under S31's table becomes:

```text
Where the head's own record cannot be read, the merge is held, `record`, whatever the worktree holds. Where the head holds no one directory that names the branch, no inspection is cleared there, so the merge is held with that reason and no `personHold`.
```

```aicd
verdict: fixed edfe744c8
answer: the return in front of `mergeOwed` is gone, for the head's folder and for the worktree's alike, so `mergeOwed` alone orders what is said. The inspection is read in the head's own directory, so a worktree that lost its folder is still judged as inspected. A head with no one folder says that no inspection is cleared, or what comes before that, and the sentence for it is gone. The unread hold already stood in that order. 0e9fd26fb takes away a second condition on the base's turn that this left without use
```

### 3. No case fails where a record at the head that is too large to read is taken for one that holds nothing, which lets the merge go

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/branch-record.ts:73`, `apps/desktop/test/heavy-merge-head.test.ts:128`
evidence: executed `node scripts/test-in-electron.mjs test/heavy-merge-head.test.ts test/branch-record.test.ts` over the break of probe 4
regression: round-1#4
```

Why it matters: `headRecord` is new, and the frame promises under S31's table that a head whose record cannot be read holds the merge. It has two ways to that answer. The case on a link holds one. With the other, the `catch` for a file over the bound, giving `{ text: null }`, all 23 cases passed. That break sends a merge out on a heavy decision nobody read, which is the defect of round 1's finding 1. The code itself is right. The case below passed at the target and failed over the break:

```ts
  it("is held where the record at the head holds more than Owlery reads of a file, whatever the worktree's own holds", async () => {
    const w = await committed(["running-2"], (record) => writeFileSync(record, `${withDecision("", DECISION)}${"x".repeat(REPOSITORY_FILE_BYTES)}\n`));
    rmSync(w.at.record);
    const c = await w.window();
    expect(await c.asked({ type: "readLists", requestId: 1 })).toEqual({ type: "done", requestId: 1 });
    expect([w.hold(c), w.merges()]).toEqual([{ personHold: "record", held: headUnreadSays(w.at.path, `${RECORD_FILE} holds more than the ${String(REPOSITORY_FILE_BYTES)} bytes Owlery reads of such a file`) }, []]);
  });
```

with `REPOSITORY_FILE_BYTES` imported from `../src/daemon/repository-file`.

```aicd
verdict: fixed 5976799b3
answer: the finding's case stands, and fails where the catch gives a record that holds nothing
```

### 4. In a narrow page the button "Conversations…" still lies over the decision the view opened on, so it stays unread in plain sight

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/index.html:495`, `agentory/threads/1798184302-a-heavy-decision-is-read-where-it-was-shown/frame/plan.md:55`, `agentory/threads/1798184302-a-heavy-decision-is-read-where-it-was-shown/gaps.md:26`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_view.test.ts` (probe 5)
reopens: round-1#3
```

Why it matters: the close of round 1's finding 3 cut the tabs and the sheet, and left the header's buttons uncut "since a cut one could not be pressed". That reason does not hold. The column is drawn over every button that opens a pane but one. At a page 860 points wide "+ Claude Code" answers at none of its points, at 945 at a third, at 1025 "(continue)" at 8 %. Only the icon button "Conversations…" is drawn over the column, at 690 to 714 points across and 47 to 71 down, at every width under about 1200.

There it covers the point `inSight` asks at the middle of the words, in a page about 945 points wide, or at their left edge, about 1173 wide. At 945 by 330 and at 1173 by 330 the view itself scrolled the decision under it, and no read came in six seconds with nothing moved. At 945 by 590 the view opens on the decision clear of it, and it is unread only where the person scrolls it to that place. The base drew the button there too. The view does say "Not read yet", and a scroll ends it, so no merge waits for ever.

Let the buttons scroll as the tabs now do. Probe 5 ran this: the decision is read at each of those three sizes, no button is drawn over the column at seven widths from 760 to 1440, the page from 1230 up stands as it was, and "Conversations…" is reached by the keyboard from 945 up, where it can be pressed today at each width:

```css
      #view-actions { flex: 0 1 auto; min-width: 0; display: flex; align-items: center; gap: var(--space-2); margin-left: auto; }
      #pane-buttons { flex: 0 1 auto; min-width: 0; overflow-x: auto; scrollbar-width: none; display: flex; align-items: center; gap: var(--space-2); }
      #pane-buttons button, #side-by-side { flex: none; height: var(--icon-button); padding: 0 var(--space-4); border-radius: var(--radius-control); }
```

The comment over `#pane-area` ends "The header's buttons scroll in their own strip, so none is drawn over the column." A case at 945 by 330 beside the one at 760 by 475 holds it. The grounds of `plan.md:55` become "The panes' area is what holds the tabs and the sheet; the header's buttons scroll in a strip of their own", and `gaps.md:26` goes. Where the pass keeps the button as it is, both rows have to say what is so: one button, "Conversations…", reaches over the column, and the column hides the rest.

```aicd
verdict: fixed 888056d84
answer: the whole row, "Side by side" with it, scrolls in one strip, since a strip of the pane's buttons alone kept no width under about 945 points. At 1440 and at 1230 points the head draws pixel for pixel as before in the dark and the light appearance, so no shot changed. Under about 800 points the panes keep less than 60 points and no button is seen whole, which `gaps.md` says
```

### 5. The changelog says every missing or reworded file holds the merge, and one whose decision was read does not

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798184302-a-heavy-decision-is-read-where-it-was-shown/changelog.md:11`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_a.test.ts` (probe 1)
```

Why it matters: "Where that file is gone, emptied or worded otherwise, or its folder cannot be told, Owlery holds the merge". Probe 1 read the head's decision and then removed the file's heavy line, put another decision under its number, or stood the worktree on another commit: the merge went out, as S32 says it should. A person who relies on the sentence to stop a merge by removing the file sees it merge. The text:

```text
- **A merge you gave Owlery is held on what the last commit holds too.** The merge takes that commit, and the view shows the file in the worktree. Where the commit holds a heavy decision you have not read and that file is gone, emptied or worded otherwise, Owlery holds the merge and says how to bring the file back so that you can read it. It holds it too where it cannot tell which folder is the work item's. A decision you read with the commit's own words stays read, whatever becomes of the file.
```

```aicd
verdict: fixed bb681e09c
answer: the text of the finding stands in line 11, and line 10 says what a commit of the mended file costs
```

## Confirmations

```aicd
confirms: round-1#5
```
What holds: the sentence of `apps/desktop/src/daemon/github.ts:690` says "while this decision stands as written here", so it holds for a decision that was taken back or reworded too. The search of round 1's evidence line, run again, prints the constant, its pin in `pull-request.test.ts:596` and the records of phase 3 and round 1 alone.

```aicd
confirms: round-1#6
```
What holds: round 1's break, `withholdsLook` taken out of `looked()`, now fails the case of S29 in `heavy-decision-view.test.ts` and no other. The case's daemon is this build's with the mark taken out of each list the page parses, which is what the page of an earlier daemon reads.

What matched: round 1's findings 1 and 2 are met. Its probes, run again over the same acts, ask no merge in any of their 14 cases and hold no stale count. This round added sixteen states of the worktree and the head, each at the first judgment with the decision unread and again right before the call with it read (probe 1): the worktree detached at the head, at an earlier commit and on another branch; a merge and a rebase stopped in the record; the file out of the index alone; the decision's number with other words, not heavy or reversed; its `heavy:` line removed; `routing.md` naming another branch; the root's `README.md` gone; and a commit after the inspected head that takes the decision or its `heavy:` line out. None merged on an unread decision. Such a commit lapses the inspection, so the merge waits for a new one. The daemon asks for the branch's own head, wherever the worktree stands, and a pull request whose head on GitHub is another commit is held before the record is judged (`apps/desktop/src/daemon/chain/pull-request.ts:181`).

What matched: a decision reversed in the view is held until its commit, by the daemon's own commit of the word, and where that commit fails the hold stays and the view says "word not committed" with git's reason, tried again (probe 2). After the commit the inspection is lapsed, as before this work. A work item with no place for records, or with the earlier form of one, starts no inspection at all, so its delegated merge never went out; it is now said, as finding 2 has it. The folder's hold ends by itself once the folder is back or the second one goes, and the file's once it is back and read, and the merge is asked without a press (`heavy-merge-head.test.ts`, run here).

What matched: what `gaps.md` lists as passed without a name is what the reader passes. Of 38 forms (probe 3), those that are neither read, refused nor named are two backticks, a fence with no name, with another or a misspelt one, a block inside another fence, and plain text or a table's cell. An indented block, one in a list, a quotation, an HTML comment or a `details` element, an unclosed one, one after a byte order mark, and each misspelt key are refused, so they hold. No agent that follows the role bundle writes any of them: the bundle asks for each block in the agent's answer, the daemon writes `decisions.md` from it (`apps/desktop/role-bundle/agents/crafter.md:206`), and each example of the form opens with the name alone.

What matched: the mark reads the same field the hold counts, `Decision.read` of a decision that stands `decided` with a `heavy:` line (`apps/desktop/src/renderer/view/decisions.ts:148`, `apps/desktop/src/shared/heavy-decision.ts:11`), and an earlier daemon's lists show no mark. Where the head holds other words than the worktree, the mark speaks of the words shown, and the hold's sentence names the head's decision apart.

What matched: the cost is one listing of the records' folder and two reads of its files at the head at each read of GitHub, in place of two reads of one file each: 29 to 39 ms against 14 ms here, in a tree with seventeen folders of records, and it grows with them. Only a work item whose merge was given to Owlery pays it (`owesMerge`, `apps/desktop/src/daemon/daemon-pull-request.ts:535`), and the two later judgments use what the first read. No case that counts git's calls stands on that path but `daemon-merge-leaves.test.ts`, which passed.

What matched: the clip and the scrolling strip. With seven panes open at widths from 820 to 1230, each tab the base let the keyboard reach is still scrolled into view, and what does not fit is the same with the clip taken away (probe 6). The clip taken out fails its case.

What matched: the policy documents and their Korean editions say the rule of the head and the worktree, the two kinds of line and the mark as the code has them, and `## Rule changes` holds each text as it stands.

Carried from round 1 and not derived again: where the subsystems stand, the cost of a hundred decisions, and the order of the conditions before the record.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints no line for the cases of the change.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` the watch of a pull request and the judgment of its merge; the read of the head's record stands in `branch-record.ts` and the count in `pull-request-watch.ts`.

One subject: `apps/desktop/src/daemon/github.ts` what Owlery reads from and writes to GitHub; the growth is the guard and the copy of one stored field, and one sentence.

One subject: `apps/desktop/src/daemon/repositories.ts` the store of the repositories and their work items; the growth is the name of one stored field.

One subject: `apps/desktop/src/renderer/index.html` the page and its styles; the growth is one rule of a decision's row and two of the strip.

One subject: `apps/desktop/test/chain-pull-request.test.ts` the pull request stage's cases; the growth is one line of a case that stood.

One subject: `apps/desktop/test/repositories.test.ts` the cases of that store; the growth is the stored field's.

One subject: `apps/desktop/test/screenshots-app.ts` the app the screenshot run drives; the growth is one line.

One subject: `apps/desktop/test/screenshots-views.ts` the views that run draws; the growth is one line.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a tick under *Read before merging* on GitHub counts as a read, which the issue's first *Done when* item names | `frame/questions.md` Q2 | the owner |

## Probes

| Command | Result |
|---|---|
| 1. `node scripts/test-in-electron.mjs test/test_tmp_a.test.ts`: sixteen acts on the worktree or the branch, on the world of `heavy-merge-head.test.ts`, at the first judgment and right before the call | first judgment, unread: 0 merges in 16. Right before the call, the head's decision read: a merge where nothing else stood unread, and none for a line that was not read, a folder that cannot be told, or a commit that landed |
| 2. `node scripts/test-in-electron.mjs test/test_tmp_b.test.ts`: the words of each hold followed to the end; a head with no folder, plain, as a draft and with a check running; a reversal, and one whose commit a hook refuses | the holds of findings 1 and 2; after a commit of `decisions.md` the inspection is lapsed; the refused reversal stays held with `wordOwed` `retry`. Over the fix of finding 2 the three heads with no folder give `held` alone |
| Round 1's probes 1 to 3, `test_tmp_merge.test.ts` and `test_tmp_merge_two.test.ts`, run again | 0 merges in 14 cases; with GitHub failing, the count goes 1, 2, 1 as decisions come and are read |
| 3. `node scripts/test-in-electron.mjs test/test_tmp_forms.test.ts`: 38 forms of one decision through `readDecisionRecord` | as the confirmation above gives them |
| 4. Breaks of the fix's seams, one at a time, each over the test files of its unit: the folder's check at each of the two judgments; the hold said where the folder is not told; the head that cannot be read; the steps, the lines and the fences of the head; the person's read of the head's words; the decision shown in both; the reversal; the judgment again; the filing step; the fences sent; the refusal told by its sentence; a link and a file over the bound at the head; the stored field | each failed a case but four. The file over the bound is finding 3. Three guard no merge: `recordHold` left out of the hold of the last judgment, where the next read of GitHub, which followed at once in both shapes tried, sets it again; `recordHold` kept by a press of "Merge", which drops its sentence; and the guard on the two counts of a stored file |
| 5. `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_view.test.ts`: the view opened at the 20 sizes of round 1 and at heights of 330 to 475, each header button's points hit, and the styles of finding 4 | nothing but "Conversations…" is drawn over the column. Read at 760 by 475, 593 by 386, 945 by 420, 945 by 590, 1173 by 420, 1173 by 733 and 1025 by 350; not read at 945 by 330 and 1173 by 330, and read at both with the styles. At 593 by 203, a column 32 points high, coarse scrolls gave no read |
| 6. The same file: seven shells open, each tab of the strip focused at five widths, with the clip and without | the same tabs come into view |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/heavy-decision-view.test.ts` over `withholdsLook` taken out, and over the clip taken out | 1 of 9 failed each time, the case of S29 and the case of large text |
| `headRecord` and the two reads it replaced, timed four times over this branch's head | 29 to 39 ms and 13 to 14 ms |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | the eight files named above |
