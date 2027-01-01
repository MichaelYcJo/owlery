# Review round 26: 1798642573-the-window-draws-the-path-of-each-work-item

```aicd
target: e775b4d138c346e3529e559da72fb5ee9c9dfe17, fixes f1e7816b1e0de50ce725d56df09c97e11c31c003..e775b4d138c346e3529e559da72fb5ee9c9dfe17
```

The round answers round 25 on the board and round 24 of the sibling branch, whose record came with the merge of the base, and it reads that merge, `2e4500949`. All the closes of round 25 and the one of round 24 hold. The merge lost nothing of either side. Two findings are open, each a `should`: a case that is missing, and a sentence that calls every milestone a release. The second changes words that the six shots of the board show. Carried from round 25 are where the board, the daemon's queue and the release's close stand, and no verdict.

The two records took the numbers 25 and 26 after this one was written. Round 25 was round 23 of this branch until the base brought round 24 of the sibling branch, and the check of the records reads each round's closes in the record after it.

## Findings

### 1. No case holds that the board lets go of a milestone whose repository was removed while another screen stood in front

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/renderer/board.ts:469`, `apps/desktop/test/board.test.ts:475`
evidence: executed `agentic mutate src/renderer/board.ts`, the first break of *Probes*
regression: round-25#7
recurs: round-25#5
```

Why it matters: the unit is `leaveRemoved` with the `turnTo` it calls, which the fix of round 25's finding 7 made. The frame keeps the last milestone picked while the window is open (H7) and says nothing of a repository that goes. The fix lets the milestone go, and `docs/design.md` now promises it. The gap came with the fix.

The code is right: a probe removed the repository with the summary in front, opened the board then, and found the menu at "Pick a milestone" with no lane. The case drives the other way in alone, a board that is in front as the lists change. A board that is not in front takes no lists, so `showBoard` has to let the milestone go by itself. With that call taken out, `test/board.test.ts` stays green, and a person who removed a repository from another screen would meet a blank menu again.

The case below was run as written: green at the target, and red with the call taken out.

```ts
// test/board.test.ts, after the case on a hidden and a removed repository
it("lets go of the milestone of a repository removed while another screen is in front", async () => {
  await openLanes();
  await leave();
  await keep("inbox");
  await handLists(`{ ...lists, repositories: [], workItems: [], archived: [], releases: [] }`);
  await app.click("#nav-board");
  await app.until(lanesAre(0), "no lane of the repository that was removed");
  expect(await value(`document.getElementById("board-milestone").selectedOptions[0]?.textContent`)).toBe("Pick a milestone");
  await listsBack();
  await openLanes();
});
```

The change is of a test file alone.

```aicd
verdict: fixed a9f1c607a
answer: `test/board.test.ts` holds the case as the round wrote it, which ran green with the board's other cases; the round saw it red with `leaveRemoved()` taken out of `showBoard`.
```

### 2. The last lane calls a milestone a release that Owlery did not open, also where the milestone is no release

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/view/board.ts:230`, `apps/desktop/test/view-board.test.ts:151`, `apps/desktop/test/board.test.ts:305`, `docs/product.md:108`, `docs/product.ko.md:108`, `docs/design.ko.md:656`, `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/changelog.md:13`, `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/user-flow.md:63`
evidence: read `apps/desktop/src/renderer/view/board.ts:227-230`, `apps/desktop/src/renderer/view/board.ts:31-58`; executed the screenshot run at the target, by the orchestrator, whose shot of the board this round opened
recurs: round-25#3
```

Why it matters: the menu lists every open milestone of a repository, and many are a goal, an area or a backlog. Under "Goal: sharing" the lane says "Owlery did not open this release, so it does not know whether its records are settled, or how far its pull request and its tag are." There is no release there, no records to settle, and no tag. A person reads that Owlery missed something. The finding stands in `releaseLane`, as round 25's finding 3 did.

Nobody asked for that claim. #1004 speaks of a release's work items and wants the release's own steps as the last lane. It says nothing of a milestone that is no release. The frame's row in *Cases left out* is on "a milestone whose release was not opened with Owlery", and H7 lists all open milestones, so the frame did not look at the milestone with no release.

Words alone put it right. What Owlery knows in both cases is that it opened no release for the milestone, and it cannot tell the two apart. To leave the lane out instead would take away the one sentence that answers a person whose milestone is a release. This does not decide Q2. On "Look them up", the lookup has to say the same of a milestone that names no release.

```ts
// view/board.ts, releaseLane
says: "Owlery opened no release for this milestone, so it has no settle, pull request or tag to show."
// The comment above it: "Where Owlery opened none, the milestone may be a release it knows nothing of, or none at all, and the lane says only that."
// The same sentence in test/view-board.test.ts:151 and test/board.test.ts:305.
```

```markdown
docs/product.md:108: Where Owlery opened no release for the milestone, the lane says so and guesses nothing, since a milestone can also be a goal and no release.
docs/product.ko.md:108: Owlery가 그 마일스톤에 연 릴리스가 없으면 그 줄은 그렇게만 말하고 짐작하지 않습니다. 마일스톤은 릴리스가 아니라 목표일 수도 있기 때문입니다.
changelog.md:13: If Owlery opened no release for the milestone, the line says so.
user-flow.md, `unopened`: Where Owlery opened no release for the milestone, that lane says so and nothing more
```

`docs/design.md:656` says it rightly already, "Owlery opened no release for that milestone", and its twin does not: it reads "Owlery가 그 마일스톤의 릴리스를 열지 않았으므로", which becomes "Owlery가 그 마일스톤에 연 릴리스가 없으므로". The six shots of the board show the old sentence, so they are taken again after the fix, before they are committed.

```aicd
verdict: fixed a9f1c607a
answer: The lane says "Owlery opened no release for this milestone, so it has no settle, pull request or tag to show." The two tests, both editions of `docs/product.md`, the Korean edition of `docs/design.md`, the changelog and `user-flow.md` say the same. H7 now names the repositories the sidebar shows. The board's shots are taken again after this commit.
```

## Confirmations

```aicd
confirms: round-25#1
```
What holds: the close says what is left, and the lane reads it. Two values are right where the round sketched one. Each way a close with a pull request can go, read in `daemon-release-close.ts`:

| The pull request and who merges | Where the value comes from | The lane |
|---|---|---|
| Open, Owlery merges, in a repository it settles or not | `openClose`, which `merge` runs first: `holds` while something is left, and while work still to merge comes before it | "Settle waits", or "needs you" at a stop |
| Open, the person merges, Owlery settles | `openClose`: `holds` where the settle keeps a sentence, `stands` where it keeps none | the same, or "not finished" beside "#80 needs you" |
| Open, the person merges, Owlery does not settle | `readUnsettled` at the branch's tip: `stands` | "not finished" beside "#80 needs you" |
| Closed by the person | `readUnsettled` at the tip: `stands` | "not finished", and the pull request needs the person |
| Merged, with no read between | `readUnsettled` at the head that merged | "not finished", and the sentence says when the pull request merged |
| Merged by Owlery's own read | the `openClose` right before it, which found nothing left | "done" |

A close with a directory that the settle keeps, where the person merges, has both in one sentence: mend it by hand, and then the merge. The lane gives the mark to "Settle" and says of the pull request that it waits until the release is settled again. That is the order the sentence gives, so it misleads nobody.

Three limits are left, and none is a finding:

- The read that merges the settle's pull request had fetched the tip before it, so its answer still says that something is left. The next read takes it back. Where the person merges in between, the read at the head that merged decides.
- The opposite, for seconds: the read after the settle clears the value and sends the lists, and the close's sentence is still the one of the settle until GitHub answered the rest of that read.
- Where the branch went with the merge and no read came in between, git cannot fetch it, and what the last read found stands for good. `docs/architecture.md` says so.

```aicd
confirms: round-25#2
```
What holds: `docs/product.md`, `docs/architecture.md` and their Korean editions say the same of when GitHub is asked, and the daemon's read of an open release's milestone is in each. The finding's command prints nothing at the target.

```aicd
confirms: round-25#3
```
What holds: the owner was asked Q2, and this part does not close #1004, whose *Done when* the lane is. The row of 2027-01-02 in `frame/plan.md` *Judgments of the run* says what is owed and before what, and Q2 stays `open` in `frame/questions.md`, as it is.

```aicd
confirms: round-25#4
```
What holds: row 7 of *Phases* takes the press, S26 says which half comes with which phase, and the changelog, both editions of `docs/product`, `user-flow.md` and `gaps.md` say that only the pull request of an archived work item opens until then. No sentence still promises the press now.

```aicd
confirms: round-25#5
```
What holds: round 25's probe, run again, leaves the page at 0 and at 118 px where a press moved it before, and a board come back to stands at the height it was left at.

```aicd
confirms: round-25#6
```
What holds: the refusal of the milestone picked before is said nowhere in the probe. Every ask that another takes the place of goes through `leaveReading`, and its answer or its refusal takes it out of the set again.

```aicd
confirms: round-25#7
```
What holds: in the probes, a refused list is said while a milestone is picked, a hidden repository leaves the entry in the menu over its lanes, and a removed one leaves "Pick a milestone". Finding 1 is the case that is missing. In `docs/design.md:503` the column of what is selected still reads "stays while the window is open". The sentence on a removed repository, in the same row, gives the exception, so the two are read together.

```aicd
confirms: round-25#8
```
What holds: in the probe, the issue that had come with the lists keeps its line as the release turns to `closing`. The race the fix also mends is real and mended the right way: both readings carry the daemon's clock, so the board's own answer, asked before the lists brought a newer one, is the older and is let go. A new pick clears the reading, so none of one milestone stands for another.

```aicd
confirms: round-25#9
```
What holds: in the probe, the left arrow moved the release's lane from 65 to 25 px with the board's listener in place. Up and down at the first and the last lane now scroll the board, which is what a page does.

```aicd
confirms: round-25#10
```
What holds: the probe's count reads "2 work items, 1 needs you, 1 inspection lapsed", and a lane has the mark at its head in just these two states.

```aicd
confirms: round-25#11
```
What holds: each of the three has its case. Taking `isClosed` out was right. `daemon.ts#close` has no wait between the line that marks the daemon closed and the one that ends every window's socket, and an ended socket reads as not open at once. So no read can begin between the two, and after them the queue passes over each socket. The new case drives the running daemon, where the old one drove a stand-in.

```aicd
confirms: round-24#1
```
What holds: `apps/desktop/measurements/daemon-stay.md` gives 12 an hour and 120 an hour once, for a passed check and for a failed one, in the words round 24 wrote. The merge brought that line whole and dropped this branch's older one.

**The merge of the base, `2e4500949`.** What matched: each file only one side changed is that side's, byte for byte. Thirteen files were changed by both, five of them this work item's records. In each, every line that either side wrote since `5699eac5a` is in the merge, but for two places:

- `path-strip.ts` lacks the base's two lines on the mark of a lapsed inspection. `path-node.ts` draws the same mark for the strip and the board, and the base's check of it stands in `test/path-strip.test.ts` as the base wrote it.
- In the row on a work item's path, both editions of `docs/design` hold the base's text, which says the same of the mark as this branch's did, and the base's words on what holds still.

`git show --remerge-diff` names more files than were joined by hand, since git merges from `839d43a95`. In those, the merge is what either side held.

**The claim of `pr.md` on #1005.** What matched: the fourth item of its *Done when* is met. A probe opened the board and then the view of two work items, one with a long path and one with a pull request, and compared every step: the words, the whole sentence and the mark were equal. Both are drawn by `path-node.ts` from `pathShown`, beside the same facts of what happens now. What differs is what a press does, and that a group stays closed on the board, and the issue asks neither to be the same. Items 1 to 3 merged with #2263. "Part of #1004" is right, since phases 7 and 8 are open.

**The other records since the merge.** What matched: `routing.md` names this branch. The three sentences of `user-flow.md` are what the code does. The closure of row 9 in `gaps.md` names the commit of the look, and the fixes after it changed no step the look read but the count, which then left the lapsed inspection out.

The line of `case-candidates.mjs --new origin/release/next`, `unreached export apps/desktop/test/screenshots.ts:13 VIEWS`, stands: the list was exported before, and the phase added a member.

Cases that drive another program:

- `apps/desktop/test/board.test.ts`, the cases the fixes added: each stands as the closes of round 25 state it, read whole. Each answer that a case hands in or keeps back is shown reached by `keptBack`, `answerKept` or an `until` before the read.
- `apps/desktop/test/daemon-release-close.test.ts` "says that something is left to settle once records come": each push and each change of the stand-in `gh` stands on the daemon's read of the state before, shown reached by `now`.
- `apps/desktop/test/daemon-release-close.test.ts` "says that something was left to settle at the head": its one read stands on the recorded merge, shown reached by `w.release`.
- `apps/desktop/test/daemon-release-settle.test.ts` "starts the settle of a closing release's tip": the read of the close without the value, shown reached by `run.release`, which waits past the one read that can still say it.
- `apps/desktop/test/daemon-work-path.test.ts` "begins no board's read": the close stands on two reads at their git, shown reached by the `until`. The last count stands on a fixed half second after the close, which can only let a fault pass and never fail a sound run.
- none in `apps/desktop/test/view-board.test.ts`, `apps/desktop/test/releases.test.ts` and `apps/desktop/test/daemon-board.test.ts`: calls in the case's own process.

One subject: `apps/desktop/src/daemon/daemon-release-close.ts`, 30 lines longer, is still the close of a release, and what is left to settle is a part of what it reads there.

One subject: `apps/desktop/src/renderer/index.html`, 54 lines longer, is still the window's one page with its style.

One subject: `apps/desktop/test/daemon-release-close.test.ts`, 60 lines longer, still holds the cases of that close.

One subject: `apps/desktop/test/daemon-release-settle.test.ts`, 2 lines longer, still holds the cases of the settle in a close.

One subject: `apps/desktop/test/screenshots-views.ts`, 1 line longer, still holds the views of the screenshot run.

## Nits

| What differs | Location |
|---|---|
| Two sentences state the board before the fixes: that the settle ended once the close holds a pull request, and a break of the line `isClosed` stood in | `trail/phases/phase-6.md:30`, `trail/phases/phase-6.md:99` |
| H7 says the board lists the milestones of the repositories Owlery keeps. It lists those of the ones the sidebar shows | `frame/design.md:212` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite of `apps/desktop` and the type check on the merged tree | `gaps.md` row 8 | the broad run |
| The shots of the view `board` in each theme. The run passed at the target, and finding 2 changes what the last lane says in them | `gaps.md` row 10 | the orchestrator, after the fix of finding 2 |
| The newest run in `trail/gate.md` and the verdict in `inspection.md` are the sibling part's, as the check says | `trail/gate.md`, `inspection.md` | the broad run and the inspector of this part |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs --reporter=verbose test/test_tmp_view.test.ts test/test_tmp_board.test.ts`, round 25's probes A, B, C2, D, G and H at the target, with J, a close with a pull request in each of its states, and I, a lane beside the view's strip | the results stand under the closes. Exit 1: E and F did not reach the lanes, since D had handed the page a reading dated a minute ahead, which the board rightly keeps |
| `node scripts/test-in-electron.mjs --reporter=verbose test/test_tmp_board2.test.ts`, probes E, F and I without D, and E2, a repository removed while the summary is in front | exit 0; the results stand under the closes and in finding 1 |
| `agentic mutate src/renderer/board.ts --tests 'node scripts/test-in-electron.mjs --bail 1 test/board.test.ts'`, `leaveRemoved()` taken out of `showBoard` | no case failed (finding 1) |
| The same, `leaveReading()` taken out of `turnTo` | no case failed, and none could: with no milestone picked the board draws neither an answer nor a refusal, and a later pick clears both and lets the ask go itself. No finding |
| `agentic mutate src/renderer/board.ts --tests 'node scripts/test-in-electron.mjs --bail 1 test/test_tmp_case.test.ts'`, the case of finding 1, against the same two breaks | green at the target, red on the first, and no failure on the second |
| Each path of the trees `5699eac5a`, `3832be602`, `921685c46` and `2e4500949` compared by its blob, and the thirteen that both sides changed by their lines | no file of one side alone differs from that side; the two places named above |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | exit 0, one line, judged above |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` and `node scripts/file-sizes.mjs` | five lines, judged above; exit 0 |
| `node scripts/records-check.mjs origin/release/next` | refused: the eleven closes of round 25, and what the next broad run and inspection write |
