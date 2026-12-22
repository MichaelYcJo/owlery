# Review round 1: 1797934796-a-delegated-merge-waits-while-its-release-closes

```aicd
target: 7e5264861 against origin/release/next
```

## Findings

### 1. A release whose merged work items are all archived while it holds never closes, and never lets a delegated merge go

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/daemon-release-close.ts:362`, `apps/desktop/src/daemon/release-hold.ts:75`, `apps/desktop/src/daemon/release-hold.ts:102`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_hold.test.ts`, the probe P3; read `apps/desktop/src/daemon/release-close.ts:79`, `apps/desktop/src/daemon/daemon-release-settle.ts:106`
```

Why it matters: the hold has no end here. Once a work item has merged, the window offers "Archive", so a person who clears the merged work while the settle's pull request waits for its checks or for their merge reaches this state.

- `closeOwed` (`release-close.ts:79`) owes no close where no work item is left that is not archived. `workMerged` (`release-settle.ts`) is false there too, so `startSettle` returns at `daemon-release-settle.ts:106`, before it looks for the settle's pull request.
- So the close waits for good, and the hold that began at the settle stands for good, over each delegated merge of the repository into that branch, a later release's work among it.
- `heldBack` makes it worse. A late delegated work item of the release is not archived, and before this change it kept the release alive: the close waited for its merge and went on after it. Now it is left out, so the close says "No work item of this release is left that is not archived, so there is nothing to close." while that work item waits for the close.
- The way past that the work item's sentence names (`release-hold.ts:102`) does not work. In the probe the settle's pull request was then closed without a merge. After five more reads `holdsSince` still held its number, because the settle is no longer read. A release that reads `open` has no pull request of its own to close. That breaks A7, whose two ways out work with no act of the close, and A6. What is left is a "Merge" by hand for each work item, or bringing an archived one back.

The fix lifts the hold at a read that finds no work item left to close with. The late work item then counts again, merges, and the close goes on from there, as it did before this change. It leaves the read before the person's merge alone (`personMerges`), since a person can still end that release. `keep` and `holds` stand in the file. `settleStopped` keeps `reopened` from beginning the hold again at the next read; where finding 2's fix is taken, its field does that instead. The probe and the cases of `daemon-release-hold.test.ts`, `daemon-release-settle.test.ts` and `daemon-release-close.test.ts` passed with this condition in place, written on finding 2's field. The fix owes a case in `daemon-release-settle.test.ts` and a clause in the rule "While a release closes" of `docs/architecture.md`, in both editions, and in H1.

Another repair is to let an archived work item whose pull request merged count as work of the release in `closeOwed` and `workMerged`. That closes the release instead of waiting, and changes a rule this work did not set, so it is the orchestrator's to choose.

```ts
    // daemon-release-close.ts#openClose, in the place of `if (settleClosed && liftsHold(...)) {`
    // No work item is left that is not archived, so no read ends this close, and a hold that stands would have no end (#1739's A7).
    const left = workItems.some(({ archived }) => !archived);
    const endless = personMerges === null && !left && holds(release);
    if (endless || (settleClosed && liftsHold({ state: release.state, owed: settle === null && owed.owed, settled: unsettled.length === 0 && !versionSettles(version) }))) {
      this.settleStopped.add(release.id);
      this.hold(release.id, "lifts");
    }
```

```aicd
verdict: fixed 80b59a270
answer: The first repair: a read that finds no work item left that is not archived lifts the hold, unless the release's own pull request waits for the person's merge. It stores no `liftedBy`, since no pull request lifted it, so a closing release does not begin and lift the hold in turn. The end to end case of `daemon-release-hold.test.ts` archives the merged work, lets the late work merge, waits for the old settle's open pull request by name with no hold, and once that one is closed goes on to a new settle, the release's merge and the tag. Two cases of `daemon-release-settle.test.ts` hold the closing release and the release whose merge the person kept.
location: `apps/desktop/src/daemon/daemon-release-close.ts`, `docs/architecture.md`, `docs/architecture.ko.md`
```

### 2. After a restart the hold a person lifted begins again once the branch has moved, and the release is merged and tagged without the work it was stopped for

```aicd
severity: must
kind: handover mismatch
location: `apps/desktop/src/daemon/daemon-release-close.ts:140`, `apps/desktop/src/daemon/daemon-release-close.ts:418`, `apps/desktop/src/daemon/daemon-release-close.ts:501`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_hold.test.ts -t 'P1|P4'`, the probe P1; read `apps/desktop/src/daemon/daemon-release-close.ts:501-511`, `frame/design.md` H1 and A6
```

Why it matters: the outcome is a merge into the default branch and a tag, which nobody can take back.

- A person closes the settle's pull request of a `closing` release, as the held work item's sentence tells them, so that their delegated work goes in first. The hold is lifted. One of the waiting pull requests merges and moves the tip, and another is still open.
- In the same daemon the close then says "Waits for the work to merge: ... has its pull request #1002 open." That is A6: the close waits for each as for any other work.
- The daemon restarts, as an update of the app makes it do. `settleStopped` is gone, and `reopened` looks for the settle's pull request of the new tip, finds none, and begins the hold. `heldBack` then leaves the open work item out.
- The probe's second daemon opened and merged the settle's pull request #91, merged the release's #92, pushed the tag and read `closed`, with #1002 still open.

H1 lists the two reads that write a number: one that owes a settle, and one before the release's pull request is opened or taken. This read is neither, since the release's own work had not merged and no pull request of the close was opened again. `trail/phases/phase-1.md` states the behaviour as a gap and says that a second field in the store would close it. No row of `frame/plan.md` *Judgments of the run* takes the gap up, and the phase record does not say that the release then ships without the work.

The mechanism the fix replaces, the set `settleStopped`, handles these inputs, and the fix keeps each: the settle's closed pull request at a later read of the same daemon, with the tip moved or not; the same after a restart, at the same tip; the release's pull request closed, which forgets the settle's; that one open again while the settle's reads closed, which keeps the hold lifted; and the hold begun again, which forgets both. It adds the restart after the tip moved, and the setting turned off (finding 3). With it the probes P1 and P2 gave what H1 asks, and the cases of the three daemon files of the close passed. The fix owes a case that restarts after the tip moved, one in `releases.test.ts` for the field, and the field in H1 and in *Operational impact*.

```ts
// protocol-release.ts#ReleaseClose, beside holdsSince; NAME NOT IN TREE: liftedBy
/** Which pull request a person closed that lifted the hold last, the settle's for the branch's tip or the release's own, or absent where none did. */
liftedBy?: "settle" | "release";

// releases.ts#closeOf: read `liftedBy` from `value` too, and keep it where it is one of the two words
...(liftedBy === "settle" || liftedBy === "release" ? { liftedBy } : {}),

// daemon-release-close.ts: remove `settleStopped` with its comment and its five uses
// openClose, where the settle's closed pull request lifts the hold, in the place of `settleStopped.add` and `hold(..., "lifts")`
this.keep(release.id, { holdsSince: null, liftedBy: "settle" });

// followClose, the release's pull request read closed
return this.keep(release.id, { says: closeSays.closed(stored.number), holdsSince: null, liftedBy: "release" });

// followClose, the release's pull request read open
if (release.close?.holdsSince === null && (release.close.liftedBy !== "settle" || !reach.settles)) await this.reopened(release, reach);

// reopened, where the settle's pull request for the tip reads closed
this.keep(release.id, { liftedBy: "settle" });
return;

// hold: `lifts` is no longer asked here, so the method begins the hold alone, as it does now
```

```aicd
verdict: fixed 80b59a270
answer: `liftedBy` is stored with the close and takes the place of `settleStopped`, which is gone. What the set handled, and the case of `daemon-release-settle.test.ts` that holds it now: the settle's closed pull request at later reads with the tip moved, the case "keeps the hold lifted once the branch moved past the tip"; the same after a restart, with the tip moved and with the setting turned off under Owlery's merge, the A6c case; the release's pull request closed and open again, beside the settle's closed one and at a tip whose settle has none, the case "opens again", which 712d83170 and 9bca732b5 completed; the hold begun again, which forgets what lifted it, the case that turns the setting off and `releases.test.ts`. The second gap of `trail/phases/phase-1.md` describes its own commit and no longer holds.
location: `apps/desktop/src/daemon/daemon-release-close.ts`, `apps/desktop/src/daemon/releases.ts`, `apps/desktop/src/shared/protocol-release.ts`, `docs/architecture.md`, `docs/architecture.ko.md`
```

### 3. A closing release whose hold the settle's closed pull request lifted stays without a hold once the person turns the settle setting off

```aicd
severity: should
kind: handover mismatch
location: `apps/desktop/src/daemon/daemon-release-close.ts:418`, `apps/desktop/src/daemon/daemon-release-close.ts:422`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_hold.test.ts`, the probe P2
```

Why it matters: a delegated merge goes into the branch while the release's own pull request waits for the person's merge, which is what the issue asks the daemon to stop.

The person kept the release's merge, closes Owlery's settle pull request of the `closing` release, turns "Settle a release once its work has merged" off, and settles by hand. From then on `followClose` skips `reopened`, because `settleStopped` still names the release, and skips `openClose`, because `reach.settles` is false. Nothing is left that begins the hold. In the probe, six reads after the hand-made settle stood on the branch, `holdsSince` was still null and the row said that the release's pull request waits for the merge. The same store read by a new daemon held at once. H1 says that a close that needs nothing more of that settle writes the number, since "the freeze up to the tag is owed whatever became of the settle's pull request". Where Owlery holds the release's merge, `merge` reads `openClose` and begins the hold, so only the person's merge is open to this.

The fix of finding 2 covers it by `!reach.settles` in the same condition. Where finding 2 is repaired another way, this line is the repair alone:

```ts
      if (release.close?.holdsSince === null && (!reach.settles || !this.settleStopped.has(release.id))) await this.reopened(release, reach);
```

```aicd
verdict: fixed 5aaa3b732
answer: `followClose` begins the hold again where a read lifted it, the person kept the release's merge and the setting is off, whichever read that was, one that found no work left among them. The snippet asked the setting alone. With Owlery's merge that would begin the hold while the work the person stopped the close for is still open, leave that work out and ship the release, so there `openClose` begins it once the close is owed. One case of `daemon-release-settle.test.ts` holds each of the two.
location: `apps/desktop/src/daemon/daemon-release-close.ts`, `docs/architecture.md`, `docs/architecture.ko.md`
```

### 4. A work item whose committed routing keeps its merge with the person is left out by the close, and the release ships without it and without a word

```aicd
severity: should
kind: handover mismatch
location: `apps/desktop/src/daemon/release-hold.ts:78`, `apps/desktop/src/daemon/daemon-release-close.ts:329`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_hold.test.ts -t 'P1|P4'`, the probe P4; read `apps/desktop/src/daemon/daemon-pull-request.ts:657-661`, `frame/design.md` *Scope* and H2
```

Why it matters: H2 leaves out a work item with "a delegated merge as *Scope* defines it", and *Scope* defines it by three conditions: the route answers `Merge` with `Owlery`, the person chose that in the window, and the base is none the person merges. `heldBack` reads the last two. The watch reads the first at the branch's head and merges nothing where it reads another answer (`daemon-pull-request.ts:658`), so for such a work item the hold keeps nothing back and only the person can merge.

In the probe a member of the release had the stored route `merge` and a committed `| Merge | the person |`. The release was settled, merged and tagged with that pull request still open. The work item carried neither `held` nor `releaseHold`, so nothing told the person that the release went without it. Before this change the close waited for it and named it. A hand edit of `routing.md` in a pane makes such a state, since a change of the route in the window stores the answer and commits the row, so the case is narrow, and the safe answer is to wait.

The fix has the close read the same committed row the watch reads, and leaves `heldBack` a judgment from values. A work item whose branch holds no routing that reads yet stays left out, as H2 needs. A case belongs beside "leaves out, while the release holds, the delegated work" in `daemon-release-settle.test.ts`, and one in `release-hold.test.ts`. H2 and the docstring of `heldBack` owe the condition by name.

```ts
// release-hold.ts: HeldItem gains the committed answer; NAME NOT IN TREE: committedMerge
export type HeldItem = Pick<WatchedItem, "id" | "archivedAt" | "route"> & { baseBranch: string | null; pullRequest: { number: number; state: string } | null; /** Whether the routing at the branch's head reads and gives the merge to another party than Owlery. */ keepsMerge?: boolean };
// heldBack's filter gains: && item.keepsMerge !== true

// daemon-release-close.ts#openClose, before `heldBack` is called, for each work item of the repository that is not archived and has a branch:
const at = await branchHead(folder, item.branch);
const directory = workItemDirectory(item.worktree, item.branch);
const rows = at === null || directory === null ? null : routeRows((await fileAt(item.worktree, at, join(relative(item.worktree, directory), ROUTING_FILE))) ?? "");
const keepsMerge = rows !== null && rows.merge !== "Owlery";
```

```aicd
verdict: fixed 80b59a270
answer: `openClose` reads the routing at the branch's head of each work item the stored route would leave out, and `heldBack` leaves out none whose committed row gives the merge to another party (`HeldItem.keepsMerge`). The close waits for it and names it. One whose branch commits no routing that reads is left out as before. Cases in `daemon-release-settle.test.ts` and `release-hold.test.ts`. The gap of `trail/phases/phase-2.md` on the committed routing describes its own commit and no longer holds.
location: `apps/desktop/src/daemon/release-hold.ts`, `apps/desktop/src/daemon/daemon-release-close.ts`, `docs/architecture.md`, `docs/architecture.ko.md`
```

### 5. A held work item says the release's tag is still missing where the tag stands on another commit

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/release-hold.ts:101`
evidence: read `apps/desktop/src/daemon/release-hold.ts:97-103`, `apps/desktop/src/daemon/daemon-release-close.ts:434-438`, `apps/desktop/src/daemon/release-close.ts:288`
```

Why it matters: once the release's pull request merged, the close also waits where the tag stands on another commit than the merge (`closeSays.tagElsewhere`), a state only a person ends. The work item then says "its tag v0.8.0 is still missing, so Owlery holds this merge until the tag stands". The person looks at GitHub, finds the tag standing, and reads that the hold should have ended. The release's row, which the sentence points to, says the opposite. The words can hold for both states without naming what the close found:

```ts
  if ((close?.mergeCommit ?? null) !== null) return `Release ${version} is closing: its pull request has merged, and its tag ${tag} does not stand on that merge yet, so Owlery holds this merge until it does; ${waits}. To go ahead sooner, ${merge}.`;
```

The text is pinned in `apps/desktop/test/release-hold.test.ts:91`, and `git grep -n -F 'is still missing' -- apps/desktop docs` lists no other statement of it in the window. The search is a sample: `docs/architecture.md` says "until the release's tag stands on the remote", which stays as it is.

```aicd
verdict: fixed 80b59a270
answer: The sentence says that the tag does not stand on that merge yet, as proposed, which holds where the tag is missing and where it stands on another commit. The case of `release-hold.test.ts` gives it a close that found the tag elsewhere. The words "names the missing tag" of `trail/phases/phase-1.md` describe that phase's commit.
location: `apps/desktop/src/daemon/release-hold.ts`
```

## Confirmations

What matched: whether the change does what the issue asks. A delegated work item that clears while its release closes does not merge and its line names the release, the held merges go on at the tag in their order, a press of "Merge" and a merge on GitHub go through, and both editions of `docs/architecture.md` state the hold. The changed case files ran at the target in three calls of `node scripts/test-in-electron.mjs`: 321, 27 and 60 cases passed. The findings above are the states in which it does not hold.

What matched: whether what worked before still works, outside findings 1 and 4. `daemon-release-settle-judgment.test.ts` passed on `release-settle-world.ts` as this work changes it. `release-merge.ts` as #1755 left it waits for each read it began before it ends its turn, so a held work item's own reads of the turn start after them, and the hold asks nothing of that file.

What matched: whether the tests protect the change. The seams of the diff are the store's field, the watch's three questions, the end of the hold to the watch, the settle's word to the close, the lists the close leaves held work out of, the wiring of the person's branches, the take-on's fact and the line's row. The phase records name a break that failed for each of them but the number's step, which this round broke.

What matched: a hold stored between the watch's last question and GitHub's answer. The close's settle merges in the turn after that merge, and `settleMergeOwed` holds it where its head lacks the base's tip. The read before the release's merge reads the tip again. The late merge is then settled or waited for, and is not shipped unread.

What matched: two releases on one branch. The one opened first is named, its close leaves out the other's delegated work, and the other's close waits for its own, so neither waits for what waits for it.

What matched: the merge of a person. `daemon-merge-pull-request.ts` reads no hold, and drops `releaseHold` where it drops `held`.

What matched: both shots of the view `inbox`, dark and light. The line "Sum the export's rows" stands under "Cleared" and reads "Cleared, the merge waits for release 0.2.0" whole.

What matched: the two things phase 2 names with no case. Neither owes one. The number's step reads the held lists only for an `open` release that took no number, and the daemon's entry has a release take its number before its settle or its pull request can begin a hold, so no release holds there with no number taken. For `settle === null &&` in the lift's condition, each sentence the settle keeps stands beside a directory, a version or an open pull request that also holds the close, so `owed.owed` is false wherever the settle keeps one, and the part changes no result.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` still holds the reads of a work item's pull request, their store and the merge they lead to, and what decides the hold stands in `release-hold.ts`.

One subject: `apps/desktop/test/view-line.test.ts` still holds what a line of the inbox says for each of its rows, and this work gives it one more line.

The pair `apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints, the press under #1739 in `watch-merge.test.ts` with the one of #1342 in `daemon-merge-pull-request.test.ts`, stands. The older one holds that `held` is dropped where the read after the merge fails, and the new one that `releaseHold` is, which phase 1's surviving mutant showed no other case holds.

## Nits

| What differs | Location |
|---|---|
| *Scope* item 4 says that the watch asks for the hold after its first conditions and again in the merge's turn. The code asks a third time right before the merge, as *Rule changes* of the same file says. | `agentory/threads/1797934796-a-delegated-merge-waits-while-its-release-closes/frame/design.md` *Scope* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the files of the layer `app` and the screenshot run, which this round did not run | `agentory/threads/1797934796-a-delegated-merge-waits-while-its-release-closes/gaps.md` | the broad run |

## Probes

Each command ran in `apps/desktop` of a clone at the target. The probe file `test_tmp_hold.test.ts` built each case on `release-settle-world.ts#settling` with a close every 200 ms, and printed the release as the daemon last sent it.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_hold.test.ts`, P3: an `open` release with `holdsSince` a number and Owlery to merge it, its one merged work item archived, a delegated member with #1002 open, the settle's #88 open and then closed | After five reads in each state: state `open`, `says` "No work item of this release is left that is not archived, so there is nothing to close.", `holdsSince` still the number |
| the same command, P2: a `closing` release whose merge the person kept, the settle's pull request of the tip closed, then `settlesReleases` false and `1-a` removed on the branch by hand | The same daemon after six reads: `holdsSince` null. A new daemon on the same store: a number |
| `node scripts/test-in-electron.mjs test/test_tmp_hold.test.ts -t 'P1\|P4'`, P1: a `closing` release with Owlery to merge it, a delegated member with #1002 open, the settle's pull request of the tip closed, then one commit pushed to the branch and the daemon started again | Before the restart: `holdsSince` null and "Waits for the work to merge". After it: `merged 91`, `merged 92`, state `closed`, tagged, #1002 open |
| the same command, P4: a holding `open` release, a delegated member whose branch commits `Merge` as `the person` | `merged 91`, `merged 92`, state `closed`, tagged, #1002 open with no `held` and no `releaseHold` |
| break: `openClose` hands `numbers.step` the open pull requests unfiltered and one unmerged work item more, with `daemon-release-hold.test.ts`, `daemon-release-settle.test.ts` and `daemon-release-close.test.ts` | none failed, 51 passed; `## Confirmations` says why no case is owed |
| break: `owed: owed.owed` in the place of `owed: settle === null && owed.owed`, with the same three files | none failed, 51 passed; `## Confirmations` says why no case is owed |
| the snippets of findings 1 and 2 written into the clone, with the probe file and the same three files | 55 passed, and P1, P2 and P3 gave the state each finding asks for |
