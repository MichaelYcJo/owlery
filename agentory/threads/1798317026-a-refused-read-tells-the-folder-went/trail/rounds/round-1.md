# Review round 1: 1798317026-a-refused-read-tells-the-folder-went

```aicd
target: 0f32ae687060e8bd23c4e8a4e0202f7f317ebb23 against release/next
```

A finding round. The diff was read against issue #1225 with its comments and the code it calls, then against the frame. In the paths below `<scratch>` is this round's scratch folder, and each probe file named `test_tmp_*` stood in a clone there and in no commit.

The change answers the state the release's pull request met: the tree, the open file and the reading of a workflow file. Four things are left. Finding 1 is the one a person meets with no race: the folder has only to be away while they scroll the Changes tab. Findings 2 and 3 need the folder to move within one read, some tens of milliseconds, and they stand because the issue's *Done when* says "No read". Finding 4 needs a folder whose permissions refuse its attributes, and it answers the question the round was asked first.

## Findings

### 1. The lines of a file in the Changes tab, and a finding's file, still say that the worktree is gone after the folder is back

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/renderer/diff-view.ts:174`, `apps/desktop/src/renderer/diff-view.ts:369`, `apps/desktop/src/renderer/finding-view.ts:46`, `apps/desktop/src/renderer/finding-view.ts:90`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_changes.test.ts` (P1); executed `git grep -n -E "not asked again|say so until" -- apps/desktop/src docs agentory/threads/1798317026-a-refused-read-tells-the-folder-went`
```

Why it matters: the first *Done when* item of the issue's newest comment reads "A read the daemon refuses because the folder is gone has the lists say so, so the return is told and the window reads again". For `readDiffFile`, and for the three reads of a finding's file, the daemon now tells the lists and the window does not read again. In the built app a work item's branch changed 24 files. The folder went, and the person scrolled the Changes tab, whose list was already drawn. 13 files said "The worktree … is gone, so Owlery cannot read its changes." The folder came back, a list said so, and 10 seconds later the same 13 files still said it. The sentence is false then, and it stays until the person scrolls each file out of sight and back, presses "Refresh", or something else of the work item moves. No race is needed: the folder can be away for a minute.

`showChanges` asks again only where the list itself was refused (`asked.refusal`), and a `FilePlace` keeps no reason that held the work item. `finding-view.ts` keeps none either, and its `drawn` key does not move with the lists.

`gaps.md` *Not done* and `changelog.md` name both as left. `frame/design.md` S1 names the tree, a file and a draft, which is less than the issue's "A read the daemon refuses". None of the three is a ground for leaving a *Done when* item unmet, and no row of *Cases left out* defers it.

The part for `diff-view.ts` below was run in a clone: 15 refused files went to 0 with no press (P1). The part for `finding-view.ts` was not run. The fix also owes a case of the layer `app`, such as one in `apps/desktop/test/changes-place.test.ts`, red without it. It rewrites the second bullet of `gaps.md` *Not done* and the second sentence of the last-but-one paragraph of `changelog.md`. It changes a path that `Check inputs` names for `screenshots`, so the screenshot run is due.

```ts
// apps/desktop/src/renderer/diff-view.ts: import `handHeldNow` from "./shared".
// FilePlace gains, after `asked`:
  handHeld: string | null | undefined;
  moved: boolean;
// newPlace gives them `handHeld: null, moved: false`.
// askLines, after `place.asked = request();`:
  place.handHeld = handHeldNow(workItemId);
  place.moved = false;

/** Reads again each file whose lines were refused, where what holds the work item has changed since they were asked for, a change seen while the ask was on its way among them, as `file-tree.ts#readRefusedFoldersAgain` does a folder's. */
function readRefusedLinesAgain(workItem: WorkItem, now: Asked): void {
  for (const place of now.files.values()) {
    if (place.handHeld !== workItem.handHeld) place.moved = true;
    if (place.asked === null && place.moved && place.shows !== null && "refused" in place.shows) askLines(workItem.id, now, place);
  }
}
// showChanges, after `const now = asked!;`:
  readRefusedLinesAgain(workItem, now);

// apps/desktop/src/renderer/finding-view.ts: import `handHeldNow` from "./shared".
// FindingAsk gains `handHeld: string | null | undefined; moved: boolean;`, and askFinding gives them `handHeld: handHeldNow(workItemId), moved: false`.
// showFinding, after its first line:
  if (asked.handHeld !== workItem.handHeld) asked.moved = true;
  const refused = [asked.file, asked.fixFiles, asked.fixBody].some((answer) => answer !== null && "refusal" in answer);
  if (refused && asked.moved) askFinding(asked.workItemId, asked.opening);
```

```aicd
verdict: fixed 19efbf153
answer: One unit now decides which refused asks are made again, `shared.ts#asksAgain`, on what `holdAtAsk` notes at the ask, and the tree, the open file, a workflow file's draft, the list, a file's lines, a finding's file with its fix and the inspection sheet all ask it; the three copies of that decision in `file-tree.ts`, `files-view.ts` and `workflow-edit.ts` are gone, each of whose items `asksAgain` keeps: the reason compared with the one at the ask, a change seen while the ask is on its way noted, one ask after each refusal, and what was read left alone. `38f4c1e44` holds the change, and `19efbf153` adds that a file's lines whose refusal is drawn after the list that tells of the return are asked for again at once, since no later list need come. The two cases of #2087 are "reads again the lines of each file that were refused while the work item's folder was gone" in `changes-place.test.ts` and "reads again, once the work item's folder is back and with no press" in `diff-view.test.ts`, the second for the file with its fix and for the fix alone; each failed with the sources of `b23f05d27`. Of the mutants of `shared.ts` (2), `finding-view.ts` (4) and `diff-view.ts` (5) none survives at HEAD: the condition on a waiting ask survived and was taken out of the code, and "every file is asked for again at a change of the reason" survived until the case A13 of `changes-place.test.ts` counted the reads of lines too. The evidence's `git grep` prints `apps/desktop/src/daemon/chain/settlement.ts`, `apps/desktop/src/daemon/daemon-pull-request.ts`, `apps/desktop/src/daemon/leftover-ends.ts` and `docs/architecture.md`, each on a question, a pull request or a process and none on a read of a worktree, and this round record. The second bullet of `gaps.md` *Not done* and the sentence of `changelog.md` are taken out, and both editions of `docs/product.md` say what the Changes tab and the sheet read again. Cases that drive another program: `apps/desktop/test/changes-place.test.ts` "reads again the lines of each file that were refused": the move of the folder away stands on the asks of the lines held in the page, shown reached by the wait for "the lines of the files near the screen asked for"; the lists given to the page once more and the move back stand on every ask answered and refused with the list that says that the folder is gone, shown reached by the wait for "the lines refused again once a list said that the folder is gone"; the last count of lists stands on the lines drawn and no read on its way, shown reached by the wait for "the lines drawn once the folder is back" and by `read`; `apps/desktop/test/changes-place.test.ts` "draws the list once the work item's folder came back": the count of the reads stands on the list that says that nothing holds the work item, shown reached by `holds(false)`; `apps/desktop/test/diff-view.test.ts` "reads again, once the work item's folder is back and with no press": the press of the finding's place stands on the sheet drawn, shown reached by the wait for "the finding's place as a button"; the move away stands on the reads held in the page and each other one answered, shown reached by the wait for "the reads the folder goes under held back, and each other one answered"; the read of the refusals and the move back stand on the refusals drawn and no read on its way, shown reached by the wait for "the refusals in their halves, with no read on its way"; the counts and the status line stand on the file and the fix drawn, shown reached by the wait for "the finding's file and the fix's diff once the folder is back"
location: `apps/desktop/src/renderer/shared.ts`, `apps/desktop/src/renderer/file-tree.ts`, `apps/desktop/src/renderer/files-view.ts`, `apps/desktop/src/renderer/workflow-edit.ts`, `docs/product.md`, `docs/product.ko.md`
```

### 2. The inspection sheet answers with what a git said that found no folder: that the head holds no such record, or "spawn git ENOENT"

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-reads.ts:605`, `apps/desktop/src/daemon/daemon-reads.ts:628`, `apps/desktop/src/renderer/sheet.ts:47`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts` (P2); read `apps/desktop/src/renderer/view/inspection.ts:154`
```

Why it matters: the second *Done when* item reads "No read answers with what a git said that found no folder". Two reads of a work item's worktree stand outside `daemon-diffs.ts` and `daemon-workflow-drafts.ts`, and the frame's *Scope* item 1 names those two files alone. With the folder moved between the git that names the head and the git that reads the record:

- `readRecordFile` answered "The head `b8dc466` holds no file at `trail/gate.md` in the work item's directory." That commit holds the file, and the read before had given its text. So the sheet says something false about the state of the work.
- `readBackRecords` answered "spawn git ENOENT", which takes the sheet's whole place.

After the folder was back and the lists were read, `backKey` had not moved, so the sheet asks for nothing again until the person leaves its tab and returns.

`record-source.ts#placeStood` was written for this state, and the pass over the branches uses it (`daemon-reads.ts:383`). These two reads do not. The window for it is some tens of milliseconds, as for the case S3.

`whileStanding` cannot be put around the two reads as it stands: where the folder is gone by hand, the records can have a place in the repository's own folder, and the read then has an answer. The fix below keeps that. It was run in a clone (P2): both reads then answer that the worktree is gone, and the 18 cases of `daemon-reads-records.test.ts` and the 2 of `daemon-reads-record-file.test.ts` passed. It stands on finding 3's fix for the form of `placedAt`. Two parts of the first *Done when* item were not run and are owed with it: the refusal tells the lists before it is sent, by the `tellGone` of `daemon-wiring-changes.ts`, and `sheet.ts#showBack` asks again where the last ask was refused and `handHeld` moved since, by the note finding 1 gives a file's place.

Where the release is not to take this finding or the next one, the words that change are the issue's item, and narrowing them is the owner's.

```ts
// apps/desktop/src/daemon/diff-reads.ts: export `placedAt`, `placedAnew` and `READS_AGAIN`.
// apps/desktop/src/daemon/daemon-reads.ts#ReadsSubject:

  /** What `read` gives of a work item's records at their place (`daemon-record.ts#RecordSubject.placeOf`). Where that place is the worktree and it moved under the read, a git of the read may have found no folder, so the read is made again at the place the records have then, `READS_AGAIN` times at most. It throws that the worktree is gone where it is and the records have no other place. */
  private async atPlace<T>(held: Held, read: (place: RecordPlace | null) => Promise<T>): Promise<T> {
    const { worktree } = held.item;
    for (let again = READS_AGAIN; ; again -= 1) {
      const place = this.record.placeOf(held);
      // The records are found through the work item's directory, so an answer with neither a place nor the folder would say that the head holds none.
      if (place === null) standing(worktree, "the records of its stages");
      const before = placedAt(worktree);
      const ended = await read(place).then((value) => ({ value }), (error: unknown) => ({ error }));
      const after = placedAt(worktree);
      if ((place?.folder ?? worktree) === worktree) {
        if (again > 0 && (after === null || placedAnew(before, after))) continue;
        standing(worktree, "the records of its stages");
      }
      if ("error" in ended) throw ended.error;
      return ended.value;
    }
  }
// In `readBackRecords` and `readRecordFile`, `this.record.placeOf(held)` and the `standing` line under it go, and what follows them, up to the message each sends, is the `read` handed to `this.atPlace(held, async (place) => …)`, which returns that message. `readRecordFile` returns null where the daemon closed, and then sends nothing.
```

```aicd
verdict: fixed c35028e8b
answer: Both reads of the sheet go through `daemon-reads.ts#ReadsSubject.atRecords`, which gives the read to `whileStanding` with the sentence of the sheet, unless the records' place is the repository's own folder, whose read the worktree does not touch; each turn looks for the place anew, so a record is read where it has a place by then. The two parts the round did not run are run now: the lists tell that the folder is gone before the refusal is sent, by `ReadsSubject.tellGone`, which moved there from `daemon-wiring-changes.ts` so that the diffs, the drafts and the sheet share it; and `sheet.ts#showBack` asks again for the records and for each record shown under a line that was refused, by the `asksAgain` of finding 1. In place of the round's own loop in `atPlace` stands `whileStanding`, which keeps its items: the place looked for at each turn, the bound of the turns, the refusal in the sheet's words, and a read from the repository's folder that a missing worktree does not refuse. The race cases are S3 of `daemon-gone-reads.test.ts` for "the words of a git that found no folder" and "the head without the record", where a stand-in git moves the worktree away once it answered `rev-parse` and before the daemon has the answer, and S4 for the record, where the look of the lists at the folder is held until the case put it back. Of the seven mutants of `daemon-reads.ts` and the five of `sheet.ts` none survives at HEAD: "a record that was read is asked for again" survived until `da82ee8bb` had the case show a record while nothing held the work item. What stays is named in `gaps.md` *Not done*: where the folder stays gone and the branch gave the records a place meanwhile, no reason changes and the sheet asks again only once its tab is left and entered. Cases that drive another program: `apps/desktop/test/inspection-sheet-view.test.ts` "asks again for its records, and for a record shown under a line": the moves of the folder stand on the refusal drawn, shown reached by the wait for "the refusal in the sheet's place" and the wait for "the refusal under round 1's line"; the press of "Show the record" stands on the sheet drawn, shown reached by the wait for "the sheet once the folder is back"; the count of the asks stands on the second refusal given, shown reached by the wait for "the record refused again, as the folder is gone"; the look at the record that stood stands on the lists of both moves, shown reached by `moves`; none in `apps/desktop/test/daemon-gone-reads.test.ts`: a daemon in the case's own process, whose answers and lists each read waits for
location: `apps/desktop/src/daemon/daemon-wiring-changes.ts`, `apps/desktop/src/daemon/held-told.ts`
```

### 3. A folder above the worktree that goes and comes back within one read leaves the answer git's failure, and tells no list

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/diff-reads.ts:96`, `apps/desktop/src/daemon/diff-reads.ts:102`, `apps/desktop/src/daemon/diff-reads.ts:111`, `apps/desktop/src/daemon/diff-reads.ts:131`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_above.test.ts` (P3); executed `git grep -n -F "within one read" -- apps/desktop/src docs agentory/threads/1798317026-a-refused-read-tells-the-folder-went`
```

Why it matters: *Scope* item 2 promises that a read whose folder went under it "is never answered with what a git without a folder said", and the second *Done when* item says the same of every read. With the folder that holds the worktree, or the one above that, renamed away and back within the read, `whileStanding` made the read once and gave "read-only: spawn git ENOENT" as its answer. The file is then read-only with no list to take it back, which is the state the issue reports.

`gaps.md` *Not done* and `changelog.md` name it, and the frame has no row for it. The reason `gaps.md` gives does not hold: that some folders above change with every file made in them. A move of a folder changes that folder's own time and its parent's, so asking for a neighbouring pair that both changed leaves a new file anywhere above without effect, as it does for the worktree now. The cost is one `stat` for each folder up to the disk's top, twice a read.

The fix below was run in a clone: the read was made again for the worktree, for its folder and for the one above, and the cases of `while-standing.test.ts` and `daemon-gone-reads.test.ts` passed. The case "is made once where … a folder beside it" would read `os.tmpdir()`'s time too, which another file of the suite can change meanwhile, so its worktree goes one folder deeper (`join(base, "stands", "worktree")`, and the folder beside it in `join(base, "stands")`). The fix owes a case with a folder above. It takes out the last sentence of the head comment of `whileStanding`, the third bullet of `gaps.md` *Not done* and the last sentence of the last-but-one paragraph of `changelog.md`.

```ts
/** When the worktree's own entry on the disk last changed, and that of each folder above it up to the disk's top, in that order, none where the disk gives no times of one that stands, or null where no worktree stands. */
type Placed = readonly bigint[];

/** Reads when a worktree was last placed (`Placed`). Whether it stands is asked as `standing` and the lists ask it (`existsSync`), so a refusal and what the lists say of the folder answer alike. */
function placedAt(worktree: string): Placed | null {
  const times: bigint[] = [];
  try {
    for (let at = worktree; ; at = dirname(at)) {
      times.push(statSync(at, { bigint: true }).ctimeNs);
      if (dirname(at) === at) return times;
    }
  } catch {
    return existsSync(worktree) ? [] : null;
  }
}

/** Whether the worktree, or a folder above it, may have moved between two readings of its place. A move of a folder changes its own time and that of the folder it stands in. A new entry at the worktree's top, as a build makes, changes its own alone, and a worktree made or removed beside it changes the folder's above alone, so neither has a read made again. */
function placedAnew(before: Placed | null, after: Placed): boolean {
  if (before === null) return true;
  return after.some((time, at) => at + 1 < after.length && time !== before[at] && after[at + 1] !== before[at + 1]);
}
```

```aicd
verdict: fixed 38f4c1e44
answer: `placedAt` reads the times of the worktree and of each folder above it up to the disk's top, from the folder a link stands for, and `placedAnew` sees a move where two neighbours both changed, as the round gave it. The case "is made again where %s went and stands again before the answer" in `while-standing.test.ts` holds it for the folder it stands in, for a folder further above and for the folder a link stands for, whose read does the rename itself, so nothing else runs in the window; the folder of each case stands one deeper, so another file's temporary folder moves neither time. All five mutants of `diff-reads.ts` are red. The evidence's `git grep` prints `trail/phases/phase-1.md` and this round record. The sentence of `trail/phases/phase-1.md` that opens "What the sign does not see is a folder further above the worktree" and the one after it are true of that phase's commit and false of HEAD, where such a move is seen and the read is made again. The last sentence of the head comment of `whileStanding`, the bullet of `gaps.md` and the sentence of `changelog.md` are taken out. Cases that drive another program: none in `apps/desktop/test/while-standing.test.ts`: a unit called in the case's own process
```

### 4. A read of a worktree whose attributes the disk refuses is never answered, and sends every client a list at each turn

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/diff-reads.ts:102`, `apps/desktop/src/daemon/diff-reads.ts:138`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts` (P4)
```

Why it matters: `whileStanding` calls a folder gone where `statSync` fails, and the lists call it gone where `existsSync` says no. The two can differ: with a permission entry on the worktree that denies its attributes, `existsSync` says that it stands and `statSync` throws `EACCES`. The lists then never say that the folder is gone, `tellGone` answers no each time, and the `continue` under it has no bound. One `readFolder` had no answer after 4 seconds, and the daemon had sent 194 lists by then, each after the read was made once more with its gits. It goes on until the permission changes or the daemon closes. Before the change such a read was made once. I know no ordinary way a person comes to this, which is why it is a `should`.

This is the one state found in which the loop has no end. The others end: a folder that stays gone ends at the first list, as do a work item the store no longer holds, an archived one, one being archived or deleted, a daemon that closed, and clients told differently, since `toEvery` puts one reason in place of all.

Finding 3's `placedAt` closes it, since both sides then ask `existsSync`: the read was answered in the same run, with no list sent. Where finding 3 is not taken, this alone does it. The fix owes a case at `whileStanding`, whose `tellGone` answers no and whose folder gives no times.

```ts
  } catch {
    // Whether it stands is asked as the lists ask it, so the two cannot differ for good.
    return existsSync(worktree) ? { own: -1n, above: -1n } : null;
  }
```

```aicd
verdict: fixed 38f4c1e44
answer: `placedAt` answers whether the worktree stands as the lists ask it, by `existsSync`, where the disk refuses the times of it or of a folder above, so the read is made once and no list is sent. The case "is made once, and tells no list, where the folder stands and the disk refuses its times" in `while-standing.test.ts` holds it, with `statSync` refusing both looks at the folder; `chmod` with a permission entry starts a process, which a case of the layer `logic` may not. The mutant that calls such a folder gone is red. Where the times are refused, a move of the folder within one read is not seen, and the read answers as it did before this work.
```

## Confirmations

What matched: whether the change does what the issue asks, for the tree, the open file, the list of the Changes tab and the reading of a workflow file, in these cases: the folder gone at the ask; gone between two gits of a read; gone and back within a read; gone at the ask and back at its end; back as the lists are composed; two clients; many reads at once; and the daemon closing meanwhile. Read at `apps/desktop/src/daemon/diff-reads.ts:133`, `apps/desktop/src/daemon/held-told.ts:47` and `apps/desktop/src/daemon/daemon-wiring-changes.ts:19`, and run as the probes say. Findings 1 to 3 hold the cases it does not.

What matched: whether what worked before still works. A read of a folder that stands starts no process more, a refusal for another reason is given as it was, and no read made again has an effect of its own: the reads write a copy of the index in the temporary folder, and a read of a running turn writes a tree that git already holds or cleans. A list sent at a refusal is composed from the disk at that moment, so it says that the folder is gone only where it was; it stands for at most one interval of the daemon's own read after the return, as before the change. Sixty reads at once of one gone folder sent one list.

What matched: whether the tests protect the change. The build's breaks of `diff-reads.ts`, `held-told.ts` and the seams of the wiring were read as claims and hold. The one whose verdict line `trail/phases/phase-1.md` does not print, the guard of a closed daemon, was run again and is red. With the stand-in git of the case S3 slowed by 4 seconds and each other git by half a second, the cases of `daemon-gone-reads.test.ts` passed.

S12 and S16 with the change of `apps/desktop/src/` taken out: as they stand they passed in 6 rounds of 6, since S12 now ends after its list and S16 meets the order only by chance. With a commit in S16 and the rename 8 to 112 ms after its list came, S16 stood still in the second round, at 16 ms, and never recovered: the head did not say the refusal of the text again, and the tree listed nothing in the rounds after it. That is the state of the hosted run. The same 14 rounds at the target all passed. So the two cases hold the change where the order of the issue's comment comes, and a pass of them alone does not show that it came. The third *Done when* item is held by `daemon-gone-reads.test.ts` and `while-standing.test.ts`, whose daemon looks by itself only after ten minutes, and not by these two.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line, so no case is a candidate to judge.

Both editions of `docs/product.md` say the same of the change, and the row of `## Rule changes` stands there as the design gives it.

Cases that drive another program:

- `apps/desktop/test/workflow-edit.test.ts` "marks the line in a file that takes no typing": the read of the refusal and of the mark stands on the first reading of the file, shown reached by the `until` for "the module refused" and by `marks`; the press of "Refresh" stands on the file drawn, shown reached by `open`; the release of the held ask stands on the ask sent, shown reached by the `until` for "the reading asked again"; the commit stands on that ask answered, shown reached by the `until` for "the reading asked again answered"; the read of the last sentence and of the marks stands on the list of the commit and on the reading asked at it, shown reached by the `until` for "the list of the commit" and by `says`
- none in `apps/desktop/test/daemon-gone-reads.test.ts`, `apps/desktop/test/daemon-workflow-drafts.test.ts`: a daemon or its subject in the case's own process, whose answers and lists each read waits for; `apps/desktop/test/while-standing.test.ts`, `apps/desktop/test/held-told.test.ts`: units called in the case's own process

One subject: `apps/desktop/test/workflow-edit.test.ts` the lines added are two waits of one case, and the file still holds the loaders' reading of a workflow file in the Files tab alone.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint of the repository and the typecheck at the target, labelled open in `gaps.md` | `gaps.md` *Not verified* | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| P1: `node scripts/test-in-electron.mjs test/test_tmp_changes.test.ts`, the built app with 24 changed files, the folder moved away, the Changes tab scrolled to its end, the folder put back, and 10 s after the list that says so | at the target 13 files refused before the return and 13 after; with finding 1's fix in `diff-view.ts` 15 before and 0 after |
| P2: `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts`, a git in the repository's folder that moves the worktree away once it answered, then `readRecordFile` and `readBackRecords` | "The head `b8dc466` holds no file at `trail/gate.md` in the work item's directory." and "spawn git ENOENT"; the sheet's key had not moved once the folder was back; with finding 2's fix both answered that the worktree is gone |
| P3: `node scripts/test-in-electron.mjs test/test_tmp_above.test.ts`, `whileStanding` over a read that renames the folder two above, the folder above and the worktree away and back | the turns of the read were 1, 1 and 2; with finding 3's fix 2, 2 and 2, and `while-standing.test.ts` passed beside it |
| P4: in `test_tmp_round1.test.ts`, `chmod +a "everyone deny readattr"` on the worktree and one `readFolder`, looked at after 4 s | no answer and 194 lists; with finding 3's fix answered and no list |
| P5: in `test_tmp_round1.test.ts`, 60 `readFolder` at once of one gone folder | 60 refusals and 1 list |
| `agentic mutate apps/desktop/src/daemon/daemon-wiring-changes.ts --replace "if (root.isClosed() \|\| parts" "if (parts" --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/daemon-gone-reads.test.ts --bail 1'"` | red: "tells no list once the daemon closed" failed |
| `node scripts/test-in-electron.mjs test/daemon-gone-reads.test.ts` with the moving git of S3 slowed by 2 s before the move and 2 s after it, and each other git by 0.5 s | 7 passed |
| S12 and S16 in the built app, looped in their steps with the sources of the base | 6 rounds, none failed |
| S12 and S16 looped, with a commit and the rename set at one another in S16: the rename at once after the commit, 6 rounds, and at the moment its list came, 8 rounds | with the sources of the base none failed; at the target none failed |
| the same, with the rename 8 ms further from the list in each round, 14 rounds | with the sources of the base the second round's S16 failed at "the head saying" the refusal of the text, 30 s after the folder was back, and each case after it failed on the state it left; at the target 28 cases of 28 passed |
