# Review round 3: 1798312220-a-stopped-merge-says-why

```aicd
target: 0b32feed6, fixes e92af2079..b87082197
```

## Findings

### 1. Each start of the daemon tells the person again of a renamed branch whose new name a hook refuses to have committed

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/daemon-word.ts:569`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_r3d.test.ts`, its case R2, a probe of the clone
regression: round-2
```

Why it matters: the unit is `WordSubject.nameWaits`, which commit 651864652 of the fix pass added. S3 says that a hold told once is not told again where the daemon starts again. The fix has the hold `record` stand only where the commit of the new name was refused, and it takes that from `wordTries`, which lives in memory alone. The defect comes from there: a daemon that starts has refused nothing yet, so its first read of the pull request takes the stored hold away, its first try is refused three seconds later, and the read after that sets the hold again as a new one.

In the probe a branch was renamed with git and a hook refused each commit. One daemon told the person "The merge waits for you to put the work item's records right" once. Two further daemons told it once more each, for the same head and the same words. Between the two the pull request said "No inspection is cleared at the pull request's head, so Owlery does not merge it until one is.", beside an inspection the lists gave as cleared. The change of the route had this same course in finding 4 of round 2, and there the store now keeps the refusal.

The hold's own sentence is the record that a try was refused, since nothing else sets it for a name Owlery commits itself. So the read keeps it while it still says what is so, and the commit ends it, since the head then holds the name. The fix below was tried in the clone: three daemons raise one notification, and "follows a branch renamed with git" and the seven cases of `daemon-branch-follow.test.ts` that follow a rename pass.

```ts
// daemon-pull-request.ts#mergeRead, in place of the line `const unplaced = …`; `heldBefore` comes from ../shared/merge-left.
const lost = recorded === null ? headUnplacedSays(item.branch, await directoriesAtHead(asked, head)) : null;
// A hold the store keeps of these words was set once the commit of the name was refused, which a daemon that started since has not tried yet.
const stands = lost !== null && stored?.url === read.url && stored.personHold === "record" && heldBefore(stored.held ?? "") === lost;
const unplaced = lost !== null && (stands || !(await this.word.nameWaits({ repository, item }))) && !(await sentUncleared({ repository, item }, item.branch, read, (commit, at) => this.inspectionRead(item, commit, at))) ? { unplaced: lost } : {};
```

```aicd
verdict: fixed e1c4bad44
answer: not the record's fix, which keeps the one hold `record` through a read, but the class. What the person was told of last is stored with the work item (`StoredWorkItem.mergeTold`, `RepositoryStore#toldMerge`), a daemon's notices start from it, and the key of `HOLDS` tells the hold apart from it. So a hold that a daemon loses at its start, whatever it is judged by, and finds again is known. Each value stands in that one place: `call`, `base`, `read`, `record`, `step`, `into`, `draft`, `local`, `method`, `folder`, `branch`, `head`, `several`, `check`, `queue`, `commit` and `unread`. `apps/desktop/test/daemon-notices.test.ts` "tells nobody again of the hold" has a row for each, and its table does not build where a value is added without one. `nameWaits` no longer reads the refusal in memory: a name owed is never the hold `record`, and its refusal is the hold `commit` of finding 2. The way out of the mechanism that was replaced is kept: a new name that waits says no inspection is cleared, and a head that lost its directory is still `record`, held by the cases of S8. Commit 5dd8f62ec keeps a write the disk refuses from stopping the lists. Units the frame did not name and now does: `mergeTold`, `toldMerge` and `keepTold`. A mutant that stores nothing told is red with a second notification in the case of the renamed branch, and ten more, on the store, the notices, the key and `nameWaits`, are red, none surviving. No sentence of a phase record is made false. Cases that drive another program: `apps/desktop/test/watch-merge-waits.test.ts` "is told by the daemon once where the commit of" (four cases): the closed window stands on a whole read, shown reached by the answer at line 202; the notice stands on the program's run, shown reached by the wait at line 205; each further word stands on two runs of the hook, shown reached by the wait at line 210, and the absence at line 211 measures time on purpose; the second daemon's window stands on its lists, shown reached by the wait at line 220, with the hook held until it has left; the refusal of that daemon stands on the wait at line 228; none in `apps/desktop/test/daemon-notices.test.ts`, `apps/desktop/test/repositories.test.ts`, `apps/desktop/test/merge-left.test.ts`: values and a store in a folder of the case's own
location: `apps/desktop/src/daemon/daemon-notices.ts`, `apps/desktop/src/daemon/repositories.ts`, `apps/desktop/src/daemon/daemon-word.ts`, `apps/desktop/src/shared/merge-left.ts`
```

### 2. A merge stands still with nobody told where a hook refuses the commit of a step the person marked taken

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/chain/says.ts:286`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_r3e.test.ts`, its case R6 "a step marked taken", a probe of the clone; read `apps/desktop/src/daemon/chain/says.ts:281` for a reversal
```

Why it matters: #2016 asks that a delegated merge held for a reason only the person can end says so on its line and raises one notification. The merge waits for the commit of the person's mark, and Owlery makes that commit. Where a hook refuses it, each later try is refused too, and only the person can put right what refuses it. This is the reason the frame gives for the hold `route` (*Scope* item 1). Its list of holds that end without the person names "a reversal or a step's mark that waits for Owlery's commit", and says nothing of one that was refused.

In the probe the person marked the step taken, and the hook refused the commit. The line went from "Needs you" to "Cleared", and nothing was told. The pull request said "Owlery holds the merge, since you have not taken 1 step of the work item.", to a person who had marked it. The probe wrote the step into the worktree's record alone, since a commit of it would have lapsed the inspection. The count of marks without a commit is the same for a step the head holds. A reversal goes the same way by the code: its sentence says "Owlery makes that commit itself." after the commit was refused. The work item's own line of the record does say that the word was not committed and why, so a person who opens the view can find it.

The commits a chain now makes of the words (#2026) do not cause this, and they do not end it either. While the chain runs the merge's sentence is the chain's, which is true. Once the chain rests, this state stands.

A value of its own fits better than `record`. The reason of a hook can differ at each try, and `record` tells two holds apart by the sentence where the record holds no line that was not read, so it would be told at each try, as in finding 3 of round 2. The text below was not run.

```ts
// shared/protocol-github.ts: PersonHold gains "word"; RecordHold gains
//   /** Why the last try of the commit those marks and reversals wait for was refused. */
//   unmade?: string;
// shared/merge-left.ts#HOLDS, told once for each such wait, whatever the head and the reason's words:
word: { says: "A word of yours was not committed", standing: true },

// daemon-pull-request.ts#mergeStands, beside `counted`:
const owed = this.word.wordOwedOf(item);
const waits = (counted.marked ?? 0) + (counted.reversed ?? 0) > 0;
// A daemon that started since has tried nothing yet, so the refusal the store holds stands until a commit ends the wait (finding 1).
const unmade = !waits ? undefined : owed?.waits === "retry" && owed.of === undefined ? owed.why : item.pullRequest?.recordHold?.unmade;

// chain/says.ts#recordHoldOf: a step marked taken is no step the person has not taken, and a refused commit is theirs to put right.
const marked = left.marked ?? 0;
// heavyUnreadSays({ heavy: left.heavy, steps: left.steps - marked }) where either is above 0
// marked > 0: `Owlery holds the merge until a commit holds your mark of ${marked} step${marked === 1 ? "" : "s"}. Owlery makes that commit itself.`
// unmade !== undefined, after those two: `That commit was not made: ${unmade}. Put that right and Owlery, which tries the commit again by itself, judges the merge once it stands.`
// personHold, after `read` and `record` and before `step`: unmade === undefined ? … : { personHold: "word", heldForPerson: true }

// frame/design.md, *Scope*, the list of what ends without the person:
//   "a reversal or a step's mark that waits for Owlery's commit, while no try of that commit was refused"
// frame/design.md H1, a row `word`: "the last try of the commit of the person's mark of a step or of a reversal was refused" | yes | yes | "A word of yours was not committed"
// changelog.md, the list of reasons: "- a word of yours, such as a step you marked as taken, was not committed, as where a hook of the repository refuses the commit"
```

```aicd
verdict: fixed e1c4bad44
answer: the value `word` is not added. A refused change of the route, a refused name and a refused mark or reversal are one thing, a commit Owlery owes that the merge waits for and git refuses, so the value `route` becomes `commit`, `waitShown` alone says it from one `RefusedCommit`, and which commit it is tells two apart. So `RecordHold` gains no field and the watch reads no refusal. The line and the notification say "A commit the merge waits for was refused", and the pull request names the commit and git's reason. For a mark or a reversal it says what the commit costs, and offers no merge on GitHub, which would go out without the word. A hold of the person's that the store holds goes before a refused mark, reversal or name, and the pull request then says nothing of the refusal, which the work item's line of the record still says. `recordHoldOf` counts a marked step apart from those not taken. The reversal's way was run on a daemon too. Units the frame did not name and now does: `RefusedCommit`; beside it `wordsRefused`, `routeCommit`, `commitRefusedSays`, `waitingWords`, `refusedOf` and `refusedCommit`. Sixteen mutants of these are red, none surviving, one of them a daemon that says no refusal of a mark, a reversal or a name. The record's lines for `frame/design.md` and the changelog stand in the words of the one value. Cases that drive another program: `apps/desktop/test/heavy-merge-mended.test.ts` "is held where the head holds the decision and the worktree's record holds it reversed": the refusal stands on the hook's run, shown reached by the wait at line 154 of `apps/desktop/test/heavy-merge-cases.ts`, and the hold's end stands on two whole reads, shown reached by the answers at line 162 there; `apps/desktop/test/watch-merge-waits.test.ts` "is told by the daemon once where the commit of" (four cases): the hold before the mark or the reversal stands on whole reads, shown reached by the loop at line 159, and the word stands on the lists, shown reached by the waits at lines 169 and 180; the rest as finding 1 says; `apps/desktop/test/watch-merge-waits.test.ts` "follows a branch renamed with git": the refusal stands on the lists, shown reached by the wait at line 289, and the sentence on the wait at line 291; none in `apps/desktop/test/merge-waits.test.ts`, `apps/desktop/test/chain-store.test.ts`, `apps/desktop/test/heavy-reads.test.ts`: judgments of values
location: `apps/desktop/src/daemon/merge-waits.ts`, `apps/desktop/src/daemon/chain/says.ts`, `apps/desktop/src/daemon/daemon-word.ts`, `apps/desktop/src/daemon/daemon-work-items.ts`, `apps/desktop/src/shared/protocol-github.ts`, `apps/desktop/src/shared/merge-left.ts`
```

### 3. After an hour of failed reads the view says that Owlery does not merge a pull request whose merge GitHub took

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/pull-request-watch.ts:438`, `agentory/threads/1798312220-a-stopped-merge-says-why/changelog.md:21`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_r3f.test.ts`, its case D7, a probe of the clone
reopens: round-2#5
recurs: round-2#5
```

Why it matters: the close of finding 5 names "a merge GitHub took" among the paths its cases hold, and leaves one path that `gaps.md` calls "where another read failed first". On a daemon that path is the usual one. The hour needs thirteen failed reads. The first of them that has words of its own, as where `gh repo view` fails, stores its sentence over the one that says GitHub took the merge. So the hour finds nothing of the merge in the stored hold. The case `pull-request-watch.test.ts` "says after the hour that the pull request Owlery asked GitHub to merge was found open" passes the sentence GitHub took the merge with straight into the hour, which happens only where the hour had begun before the call.

In the probe GitHub had the pull request in its merge queue. After the hour the view said "For an hour Owlery could not read what the merge needs, so it does not merge the pull request. … put that right, or merge the pull request on GitHub yourself." Owlery had asked for the merge and GitHub was about to make it. S21 promises the other sentence, and so does the changelog: "After an hour of failed reads that followed a merge Owlery asked for, it says that Owlery does not know whether GitHub made that merge, or that the last read found the pull request still open." Finding 4 of round 1 gave this same sentence for this same merge in its last line.

The function shared with finding 5 of round 2, and through it with finding 4 of round 1, is `withFailedRead`. This is the third finding of that chain.

The daemon still knows of the call in memory (`mergeAsks`), so the hour can ask that. The fix below was tried in the clone, and D7 then says that Owlery asked GitHub to merge the pull request, which its last read found still open. A daemon that starts within the hour still has the stored sentence alone, as the second row of `gaps.md` on this says.

```ts
// daemon-pull-request.ts#failuresCounted, before the return, with `asked` in the hour it passes:
const ask = this.mergeAsks.get(item.id);
// … { since, now, asked: ask?.took === true || ask?.unread !== undefined, cleared: … }

// pull-request-watch.ts#withFailedRead: the hour's type gains `asked: boolean`, and the call of unreadHourSays takes
// hour.asked || askedBefore(before.held ?? "") || askedBefore(why ?? "")

// gaps.md:63, where the fix is made: - **An hour of failed reads after GitHub took a merge can say nothing of it where the daemon started again in that hour.** What the daemon asked is kept in memory, and another failed read's sentence can stand in the store in place of the one that GitHub took the merge.
// changelog.md:21, where the fix is put off, in place of its last sentence:
//   "After an hour of failed reads that followed a merge Owlery asked for, it says that Owlery does not know whether GitHub made that merge, or that the last read found the pull request still open. Where GitHub had taken the merge and something other than the pull request could not be read, it says only that Owlery could not read what the merge needs."
```

```aicd
verdict: deferred #2146
answer: the third finding of its chain, so its fix is put off, as the repository's rule for a chain's third finding has a `should`. The harm is a sentence that says less than Owlery knows, after an hour of failed reads that follows a merge GitHub took: the line still calls the person, once, and no second merge is asked. The changelog takes the record's sentence that says so, and the row of `gaps.md` "An hour of failed reads after GitHub took a merge can say nothing of it" stays as it was, since it is true while the fix is put off
```

### 4. Why a change of the route was refused is not kept where the store's file holds that change with a field of a later build

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/repositories.ts:632`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_r3e.test.ts`, its case R7, a probe of the clone; read `apps/desktop/src/daemon/unknown-fields.ts:88`
regression: round-2#4
```

Why it matters: the unit is `RepositoryStore#routeRefused`, which the fix pass added. The frame has the store keep the reason with the change, so that a daemon that starts holds it from its first lists. The fix writes the reason into the change that stands, and the defect comes from that. `UnknownFields#keepValue` writes a value back as the file held it for as long as the store holds the same object, and says "The store changes no inner value in place." That sentence is false since this fix.

In the probe the file held a change with one field this build does not know. The refusal stood in memory, and the next store read the change without it. The person is then told again at each start, as in finding 4 of round 2. It takes a store that a later build wrote, which gave the change one more field, and this build started on it after that one.

What else was asked of the field holds. A store of an earlier build reads as a change with no refusal. An earlier build keeps the field with the change and drops both once the change is committed or replaced. A refusal of an earlier change is not written onto a later one.

```ts
routeRefused(id: number, at: number, why: string): void {
  const item = this.workItem(id)?.item;
  if (item?.routeChange?.at !== at || item.routeChange.refused === why) return;
  // Another object, since a value the file held is written back as it was (`unknown-fields.ts#UnknownFields.keepValue`).
  item.routeChange = { ...item.routeChange, refused: why };
  this.write();
}
```

```aicd
verdict: deferred #2006
answer: a `should` of the round that holds a chain's third finding, so its fix is put off. Since finding 1 what the person was told of stands in `mergeTold`, so the lost reason tells nobody a second time: the line says after a start that the commit waits, and why again at its next try. It takes a store a later build wrote with one more field in the change. The comment in `apps/desktop/src/daemon/unknown-fields.ts` says what stands
```

## Confirmations

```aicd
confirms: round-2#1
```
What holds: `PullRequestCheck.approval` is gone from the type, the read, the store and `mergeOwed`, and nothing in the tree names it. L1 run again gives "The check DCO failed on the pull request's head" for `ACTION_REQUIRED` as for `FAILURE`. D2 waited for the hold `check` and found none.

```aicd
confirms: round-2#2
```
What holds: D1 run again keeps the hold over a read of the runs that says nothing. The departure is right: a check that is not listed asks for the runs at each read, so its hold would leave and come back in the same way. Only a stored hold that names an approval is kept, and the case with another hold on a check gives none. An approval that is found forgets the checks that had none, which a list that returns to them needs. The two mutants of the kept hold are red.

```aicd
confirms: round-2#3
```
What holds: L2 raises one notification for four refusals, and D3 raises none past the first for three tries with three first lines. Two refusals are told apart by the route the person chose. The lists carry that route while the change waits, so the first list that holds the refusal has it.

```aicd
confirms: round-2#4
```
What holds: D6 run again raises no notification in two further daemons. `routeOwed` reads the store alone. A new choice, a commit and a merge each end the refusal, and a try that ended after a later choice writes nothing (mutant red). Finding 4 stands on how the store writes it.

What matched: both resolutions by hand. `mergeRead` asks `headOf`, so a rename is followed before the merge is judged. `earlier` reaches `sendHead` in `daemon-pull-request-stage.ts` with the same arguments the base gave it in the old file. `owedWaits` holds the base's first line and this work's narrower type. `commitWords` stands in `ChainRunUses` beside `stage`.

What matched: the departure in finding 5's fix, that a failed read after the merge call itself keeps "Owlery does not know", is right. That read is the one that leaves the end unknown.

What matched: a rename that Owlery commits itself is not sent to the person (R1), nor is one made while a session works, which is followed once the session ended (R3). Where the worktree stands on no branch the name cannot be taken, and the hold `branch` is the person's with the work item's own sentence beside it (R4). After the commit of the name the line reads "Inspection lapsed", which calls the person as each lapsed inspection does.

What matched: a merge's wait while a chain commits words. `mergeWait` gives the chain first, and its sentence is true whether or not a try of the words failed. `wordOwed` says the failed try beside it.

What matched: `docs/product.md`, `docs/architecture.md` and their Korean editions. The fix pass changed none of them, and what they say of these holds stands at the target, but for the sentence on a hold that no act of Owlery ends, which finding 2 breaks for a refused mark.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` holds the watch over a work item's pull request, and the fix pass changed how it reads the head and the stored hold.

One subject: `apps/desktop/src/daemon/daemon-word.ts` holds the commits of what the person said and of a branch's new name, and the method the fix pass added answers whether that name still waits.

One subject: `apps/desktop/src/daemon/github.ts` holds the calls of the person's `gh` and the shape of a stored pull request, and the fix pass took a field out of it.

One subject: `apps/desktop/src/daemon/repositories.ts` holds the store of repositories and work items, and the fix pass added a field of the change of the route and the method that writes it.

One subject: `apps/desktop/test/repositories.test.ts` holds the cases of that store.

The lines of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, each judged:

- `agent-state.test.ts` "is waiting after a permission request" beside two cases of `chain-store.test.ts` and one of `merge-method.test.ts` stands: they share a shape of expected values and hold four units.
- `base-again.test.ts` "holds the merge, with gh's own words" beside `base-tip.test.ts` stands: two reads of GitHub, each with a sentence of its own.
- The same case beside `head-runs.test.ts` stands for the same reason.

Cases that drive another program:

- `apps/desktop/test/watch-merge-waits.test.ts` "is told by the daemon once": the closed window stands on a whole read, shown reached by the answer at line 140; the notice stands on the program's run, shown reached by the wait at line 143; each further word stands on two runs of the hook, shown reached by the wait at line 148, and the absence at line 149 measures time on purpose; the second daemon's window stands on its lists, shown reached by the wait at line 158, with the hook held until it has left
- `apps/desktop/test/watch-merge-waits.test.ts` "names the branch that is gone": the sentence stands on a read, shown reached by the wait at line 195; the end of the session stands on its message, shown reached by the wait at line 198; the hold stands on a read, shown reached by the wait at line 200; the merge stands on the wait at line 205
- `apps/desktop/test/watch-merge-waits.test.ts` "follows a branch renamed with git": the sentence stands on a read while the hook holds the commit, shown reached by the wait at line 220; the refusal stands on the lists, shown reached by the wait at line 223; the records' sentence stands on a read after it, shown reached by the wait at line 225
- `apps/desktop/test/watch-merge-persons.test.ts` "is the person's where the check inspection" (two cases): each hold stands on a whole read, shown reached by the answers at lines 133 and 136; the merge stands on the wait at line 140
- `apps/desktop/test/watch-merge-unread.test.ts` "follows a branch renamed while the reads fail": the failing `gh` stands on the stored hold, shown reached by the wait at line 193; each rename stands on a read that waits at GitHub, shown reached by the wait at line 203; the hold gone stands on a read before the hour, shown reached by the wait at line 213; each hour stands on its reads, shown reached by the wait at line 221
- `apps/desktop/test/daemon-branch-follow.test.ts` "is followed by the watch of a merge given to Owlery": the changed sentence stands on the wait at line 299
- none in `apps/desktop/test/merge-end.test.ts`, `apps/desktop/test/merge-holds.test.ts`, `apps/desktop/test/merge-left.test.ts`, `apps/desktop/test/merge-waits.test.ts`, `apps/desktop/test/pull-request-checks.test.ts`, `apps/desktop/test/pull-request-owed.test.ts`, `apps/desktop/test/pull-request-watch.test.ts`: judgments of values; `apps/desktop/test/repositories.test.ts`, `apps/desktop/test/route-change.test.ts`: a store in a folder of the case's own and values

## Nits

| What differs | Location |
|---|---|
| "The pull request says that no inspection is cleared, as #1937 left it." holds only until Owlery has committed the name. GitHub then still stands at the commit before it, and the pull request says that its head is not the branch's (R5b). In its place: "Until that commit stands the pull request says that no inspection is cleared, and after it that its head is not the branch's head." | `gaps.md`, the row "A work item whose branch was renamed owes an inspection again" |
| The row `record` of H1 says that the hold stands where "the head holds no one directory that names the branch, on a pull request Owlery has sent a cleared inspection with". S8 and the build leave out a head whose new name Owlery still commits. To add there: ", unless what it lacks is a new name of the branch that Owlery commits itself and no try of that commit was refused" | `frame/design.md`, *The person's holds* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| What GitHub itself gives for a workflow run that waits for an approval, whose status and conclusion the cases take from a stand-in | `apps/desktop/src/daemon/head-runs.ts` | the orchestrator, at a repository that asks for such an approval |

## Probes

Each command runs in `apps/desktop` of a clone at the target. A file `test_tmp_*` is this round's own or round 2's, prints what it read and stays in the clone.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_r2l.test.ts test/test_tmp_r2d.test.ts test/test_tmp_r2e.test.ts` | Round 2's probes again. L1: `DCO` reads as failed with either conclusion. L2: one notification for four refusals. L3 and D5: the hour says that the pull request was found open. D1: the approval's hold stands over the failed read. D2 waited 30 s for a hold that is no longer set, and failed there as it should. D3 and D6: no notification past the first. D4: the runs asked for as before. |
| `node scripts/test-in-electron.mjs test/test_tmp_r3d.test.ts` | R1: a rename is followed and committed at the first read, and the line then reads "Inspection lapsed" with no hold of the person's. R2: one notification in the first daemon and one more in each of two further ones. R3: at work the sentence says the branch is gone and calls nobody, and at rest the rename is followed. R4: on no branch the hold `branch` is the person's. |
| `node scripts/test-in-electron.mjs test/test_tmp_r3e.test.ts` | R5b: with GitHub at the commit before the rename, the pull request says that the two heads differ. R6: a refused mark of a step gives the line "Cleared", the sentence that the step was not taken, and no notification. R7: `refused` is lost from a change that holds a field this build does not know, and kept from one that holds none. |
| `node scripts/test-in-electron.mjs test/test_tmp_r3f.test.ts` | D7: GitHub holds the pull request in its queue. The first failed read stores its own sentence over the one that GitHub took the merge, and the hour says that Owlery does not merge the pull request. One merge was asked. |
| `agentic mutate src/daemon/daemon-word.ts --replace "&& this.wordTries.get(held.item.id) === undefined;" ";"` over the case "follows a branch renamed" | red |
| `agentic mutate src/daemon/daemon-pull-request.ts --replace <the hold branch whatever runs>` over the case "names the branch that is gone" | red |
| `agentic mutate src/daemon/merge-holds.ts <2 --replace pairs>` over `merge-holds` | 2 mutants, 2 red: a failed read that ends an approval's hold, and one that keeps any hold on a check |
| `agentic mutate src/daemon/pull-request-watch.ts <2 --replace pairs>` over `pull-request-watch` | 2 mutants, 2 red: the read after the call said as one that found the pull request open, and an hour that began before the call |
| `agentic mutate src/daemon/repositories.ts --replace <a refusal written onto any change>` over `repositories`, and `agentic mutate src/shared/merge-left.ts --replace <route told apart by nothing>` over `merge-left` | red, red |
| the fixes of findings 1, 3 and 4 written into the clone, then `npx --no-install tsc --noEmit -p .`, R2, R7, D7, and `merge-end`, `pull-request-watch`, `repositories`, `watch-merge-end`, `watch-merge-unread` whole, with the cases of `watch-merge-waits` and `daemon-branch-follow` that follow a rename | the typecheck names no file but the probes', each case passes, R2 raises one notification over three daemons, R7 keeps the refusal, and D7 says that the pull request was found open |
