# Review round 4: 1798312220-a-stopped-merge-says-why

```aicd
target: 72f6412cc, fixes 47f2cb77a..72f6412cc
```

## Findings

### 1. The pull request says that the commit of a step marked taken lapses the inspection and asks for a new one, and Owlery merges at that commit

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/chain/says.ts:290`, `apps/desktop/src/daemon/merge-waits.ts:81`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_r4.test.ts`, its case E4, a probe of the clone; read `apps/desktop/src/daemon/left-steps.ts:1`
regression: round-3#2
recurs: round-3#2
```

Why it matters: the units are `recordHoldOf`, which finding 2 of round 3 named too, and `wordsRefused`, which commit e1c4bad44 added. The fix gave a mark of a step the sentence that stood for a reversal alone, "That commit lapses the inspection, so press "New inspection" after it.", in the wait and in the refusal. The defect comes from there. `left-steps.ts` keeps an inspection over a commit that does nothing to `decisions.md` but mark steps taken, and a merge follows by itself.

In the probe a step was marked taken and a hook refused the commit. The pull request carried that sentence. Once the hook let the commit through, the inspection still read cleared, and the pull request was merged at the next read with nothing pressed. A person who does what the sentence says pays for an inspection nobody needs. The comment of `RefusedCommit.lapses` says the same false thing of "one of the person's words".

Beside a reversal the sentence is true, so it follows the reversals alone. A refused mark still offers no merge on GitHub. The text below was tried in the clone. It turns three cases red, each of which asserts the false sentence: `chain-store.test.ts:155`, `merge-waits.test.ts:73`, and the row "a step marked taken" at `watch-merge-waits.test.ts:173`.

```ts
// chain/says.ts#recordHoldOf, with `reversed = 0` in its parameters
...(words === null ? [] : [`Owlery holds the merge until a commit holds ${words}. Owlery makes that commit itself.${reversed > 0 ? ` ${COMMIT_LAPSES}` : ""}`]),

// merge-waits.ts#RefusedCommit
//   ... and `lapses` stands on a commit that holds a word of the person's, which a merge on GitHub would go out without: true where that commit takes a cleared inspection from the head, as a reversal does, and false for marks of steps alone, which leave it standing (`left-steps.ts`).
lapses?: boolean;

// merge-waits.ts#wordsRefused, its last line
return what === null ? null : { of: reversed > 0 ? `decision ${String(words.reversed[0])}` : `step ${String(words.taken[0])}`, what, why, lapses: reversed > 0 };

// merge-waits.ts#commitRefusedSays, its end
${lapses === undefined ? ", or merge the pull request on GitHub yourself." : lapses ? `. ${COMMIT_LAPSES}` : "."}
```

```aicd
verdict: fixed df82c8a28
answer: the record's fix holds and is taken, with one change: `lapses` is decided once, in `waitingWords` of `apps/desktop/src/daemon/chain/says.ts`, and both the wait (`recordHoldOf`) and the refusal (`wordsRefused`, `commitRefusedSays`) read it there. The comment of `COMMIT_LAPSES` in the same file says which commits take a cleared inspection from the head: the person's own as `headEndsSays` asks for them, Owlery's of a reversal or an answer, of a change of the route and of a branch's new name do, and Owlery's of marks of steps alone does not. Every sentence that names such a commit was read against it. These say nothing of an inspection and stand: `ROUTE_WAIT_SAYS`, the refusal of a route and of a name, `routedElsewhereSays`, `headUnplacedSays`, the line's and the notification's words of `commit` in `apps/desktop/src/shared/merge-left.ts`, `wordOwedSays`, `routeOwedSays` and `wordOwedMark` of the window, `docs/product.md`, `docs/architecture.md` and `changelog.md`. These say that the commit lapses the inspection and are true: `headEndsSays`, since the file it has committed differs from the head's by more than a mark, and `pressPlan` for a branch's new name. `docs/aicd.md` states the rule for a mark. The class of the two units, each path with its case: `recordHoldOf` with an unread decision or a step left, with a reversal, with marks alone, with both beside a step left, with lines not read, and with nothing, in `apps/desktop/test/chain-store.test.ts` "says that Owlery holds the merge for the heavy decisions", and with what the head alone holds in `apps/desktop/test/heavy-reads.test.ts` "says the counts of the record as it stands at the send". `wordsRefused` with a new name, with reversals and marks, with marks alone, and with nothing the merge waits for, in `apps/desktop/test/merge-waits.test.ts` "names the refused commit by", and with a reversal alone in `apps/desktop/test/watch-merge-waits.test.ts` "is told by the daemon once where the commit of". The new row "a step left", "holds it taken, in a repository whose hook refuses the commit" of `apps/desktop/test/heavy-merge-mended.test.ts` follows the refusal of a mark over a daemon until its commit stands, and finds the inspection still cleared. It is red with a mark said to lapse, as are the three cases that held the false sentence. Seven more mutants of the two sentences and of `lapses` are red, and none survived. The new row passes with a hook that takes 2 s too. Run: executed `node scripts/test-in-electron.mjs` over `test/chain-judgment-cut.test.ts`, `test/chain-left-steps.test.ts`, `test/chain-pull-request-merge.test.ts`, `test/chain-stage-cut-worktree.test.ts`, `test/chain-stage-refused.test.ts`, `test/chain-start-beside.test.ts`, `test/chain-store.test.ts`, `test/chain-word-during-build.test.ts`, `test/cut-files-merge.test.ts`, `test/daemon-bring-up.test.ts`, `test/daemon-notices.test.ts`, `test/daemon-reads-build-commits.test.ts`, `test/daemon-stage-turn.test.ts`, `test/daemon-word.test.ts`, `test/finding-step-merge.test.ts`, `test/heavy-merge-head.test.ts`, `test/heavy-merge-mended.test.ts`, `test/heavy-merge-walks.test.ts`, `test/heavy-reads-merge.test.ts`, `test/heavy-reads.test.ts`, `test/merge-ask.test.ts`, `test/merge-left.test.ts`, `test/merge-waits.test.ts`, `test/pull-request-owed.test.ts`, `test/pull-request-watch.test.ts`, `test/repositories.test.ts`, `test/wait-merge.test.ts`, `test/watch-merge-end.test.ts`, `test/watch-merge-persons.test.ts`, `test/watch-merge-unread.test.ts`, `test/watch-merge-waits.test.ts`, `test/watch-merge.test.ts`, `test/citations.test.ts`, `test/left-steps.test.ts`, 34 files and 642 cases passed, with the typecheck and `node scripts/documents-check.mjs`. Cases that drive another program: `apps/desktop/test/heavy-merge-mended.test.ts` "is held where the head holds $head": the refusal stands on the hook's run, shown reached by the wait at line 154 of `apps/desktop/test/heavy-merge-cases.ts`, and the hold's end on two whole reads, shown reached by the answers at line 162 there; `apps/desktop/test/watch-merge-waits.test.ts` "is told by the daemon once where the commit of": the word on the lists, shown reached by the waits at lines 169 and 180, the notice on the program's run, shown reached by the wait at line 205, and the last refusal on the wait at line 228; none in `apps/desktop/test/chain-store.test.ts`, `apps/desktop/test/merge-waits.test.ts`: judgments of values; `apps/desktop/test/repositories.test.ts`: a store in a folder of the case's own, its title alone changed
```

### 2. The pull request offers the merge on GitHub while the person's own reversal is in no commit, where the branch's new name waits beside it

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/merge-waits.ts:78`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_r4.test.ts`, its case E1, a probe of the clone
regression: round-3#2
```

Why it matters: the unit is `wordsRefused`, which commit e1c4bad44 added. Its comment and the frame's reason are that a merge on GitHub would go out without the person's word. It gives the branch's new name first and then looks at no word, so the sentence it leads to offers that merge. The defect comes from there.

In the probe a heavy decision was reversed and a hook refused its commit. The pull request then offered no merge on GitHub, which is right. The branch was then renamed with git, and the same refusal said "or merge the pull request on GitHub yourself." The one commit that waits holds both, and the reversal was still in no commit. The person who follows it merges the work they reversed. The work item's own line says that the word is not committed. It takes a rename and a word in the same wait.

`routeCommit` offers the merge beside a word that waits too, as it did before this fix pass. The text below was tried in the clone.

```ts
// merge-waits.ts#wordsRefused
if (renamed !== null) return { of: `branch ${renamed}`, what: `the branch's new name ${renamed} in its routing.md`, why, ...(words.reversed.length + words.taken.length > 0 ? { lapses: true } : {}) };
```

```aicd
verdict: deferred #2016
answer: a `should` after the chain's third finding, so not fixed here. Phase 5 of `frame/plan.md` takes it, begun from this finding's text, with `routeCommit`, which offers the same merge. `gaps.md` *Not done* and *What to know* of `changelog.md` say the limit
```

### 3. The store keeps a hold as told that nobody was told of, and no later daemon tells it

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/daemon-notices.ts:134`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_r3d.test.ts`, its case R2, `test/test_tmp_r4.test.ts`, its case E2, and `test/test_tmp_r4l.test.ts`, its case N6, probes of the clone
regression: round-3#1
```

Why it matters: the unit is `NoticesSubject.take`, where commit e1c4bad44 writes each hold it finds into `mergeTold`. S3 and #2016 ask for one notification. The write comes before anything is told, and also where nothing will be. The defect comes from there. Two ways lead to it:

- No window is connected and the daemon's first whole read has not ended. What is found then is gathered for nobody. R2 renamed a branch right after the start, and a hook refused the commit. The hold stood in three daemons, and none of them told it. E2 renamed it while no daemon ran, and two daemons told nothing. At round 3's target R2 told it in each daemon.
- The daemon is closed while the notice waits to go, 5 s after it is found and up to a minute after the notices before it. In N6 the next daemon says nothing.

It bites the holds a daemon finds by its own tries: a refused name, mark or reversal. A hold of the pull request that the store holds was taken as told at a start before this fix too, and `gaps.md` states that. A window that is connected tells by itself, so the first way takes one that leaves within the first whole read, or none. The line stands under "Needs you" throughout.

The text below was tried in the clone. R2 then raises one notification in the second daemon and none after it, N6 tells in the next daemon, and `daemon-notices.test.ts`, `daemon-notices-run.test.ts` and the cases over daemons that start again pass, but for the mark's row of finding 1.

```ts
// daemon-notices.ts, a field
/** The work items whose hold of a merge was found and has not been told yet: the store does not hold it as told. */
private readonly untold = new Set<number>();

// take(), around `const found = …`
const known = new Map(this.mergesLeftTold);
const found = …;
// before this.keepTold()
for (const id of this.uses.windowStands() ? [] : found.flatMap((notice) => workItemsOf(notice, lists))) if (known.get(id) !== this.mergesLeftTold.get(id)) this.untold.add(id);

// keepTold(), its loop
for (const [id, hold] of this.mergesLeftTold) if (!this.untold.has(id)) this.uses.keepTold(id, hold);

// taken(), before its return: the notices go now, but for a daemon that closes
if (!this.closed) {
  this.untold.clear();
  this.keepTold();
}
```

```aicd
verdict: deferred #2016
answer: a `should` after the chain's third finding, so not fixed here. Phase 5 of `frame/plan.md` takes it, begun from this finding's text. `gaps.md` *Not done* and *What to know* of `changelog.md` say the limit, and the comments of `StoredWorkItem.mergeTold`, `RepositoryStore.toldMerge` and `apps/desktop/src/daemon/daemon-notices.ts` say that the store keeps the last hold found, told or not
```

## Confirmations

```aicd
confirms: round-3#1
```
What holds: R2 run again raises no second notification over three daemons, and the four cases "is told by the daemon once where the commit of" raise one. The cause is answered as a class, since the store holds what was told whatever a hold is judged by. N1 to N5 hold it over a real store: one key for each hold, archived and restored, removed, beside a window, and after a write the disk refused. A daemon that starts from the store and one that keeps nothing are both red as mutants. That the store is written too early is finding 3.

```aicd
confirms: round-3#2
```
What holds: E1 and E4 put the line under "Needs you" with the reason for a refused reversal and a refused mark, and the count of steps not taken leaves the marked one out. Each hold ended when its commit went through. What the sentence says of a mark's commit is finding 1.

What matched: the deferred findings. `round-3#3` stands deferred at #2146, whose text says what D7 showed. The sentence of `changelog.md` on it is true. `round-3#4` stands deferred at #2006, which holds its line. Nothing of e7604a9d9 is left in the code or its cases. R7 gives what the comment in `unknown-fields.ts` now says, and `docs/architecture.md`, "The daemon writes a field of `repositories.json`", is true beside it.

What matched: the first start after the update. A hold the store holds is told to nobody again. A refused commit, and a hold `record` the daemon finds only after its first lists, is told once more, and not after that (N1).

What matched: a store of another build. A build before this one keeps `mergeTold` as an unknown field of the work item, and a later build's key is another text, so at worst a hold is told once more. A `mergeTold` that is no text has the file read as each other field of a wrong type does.

What matched: a hold that ends while no daemon runs and another that takes its place. What the first whole read finds is told to nobody, as `gaps.md` says and as each other notification does (N2). The key of the one before is then gone, so that one would be told again.

What matched: two clients. A daemon beside a window tells nothing and keeps the hold as told, and hands it to the next window in `mergesLeftTold` (N4). A notification the program or macOS refuses is not tried again, as before and as for each other notice.

What matched: which hold `commit` is said where two stand. The chain's wait goes first, then a change of the route, then the branch's new name, then reversals before marks. A hold of the person's that the store holds goes before a word or a name, and the refusal comes after it.

What matched: merges Owlery makes by itself. After a mark's commit the pull request merged with nothing pressed (E4). After a reversal's commit, with or without the name, none was asked (E1). While any of the four commits was refused none was asked. `nameWaits` now answers yes over a refused try too, and the merge then waits for an inspection, as no head without the name holds one. A step whose mark no commit holds ends the hold `step` in `merge-holds.ts` too.

What matched: the merge of the base, 47f2cb77a. Each sentence either side changed in the two editions of `docs/architecture.md` stands in the merge, and none stands there that neither side wrote. No code of the merged work calls what this work changed.

What matched: `changelog.md`, `user-flow.md` and both editions of `docs/product.md`, read whole for this work's sentences at the target. None says something false. The false sentences stand in the code: those of finding 1, and the comment of `StoredWorkItem.mergeTold`, "the person was told of last", which finding 3 breaks.

What matched: the case "frees the turn at the read that finds no name on GitHub" of `daemon-bring-up.test.ts` passes alone in 8 s, with the read of the first pull request held for 4 s, and, in round 2, with the read of the branch held for 4 s. So the order of those two reads does not break it. What its wait read last in the full run stands in no record, so this round names no cause, and not load either.

One subject: `apps/desktop/src/daemon/daemon-word.ts` holds the commits of what the person said and of a branch's new name, and the method the fix pass added answers which of them was refused.

One subject: `apps/desktop/src/daemon/repositories.ts` holds the store of repositories and work items, and the fix pass added a field of a work item and the method that writes it.

One subject: `apps/desktop/test/repositories.test.ts` holds the cases of that store.

The lines of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, each judged:

- `agent-state.test.ts` "is waiting after a permission request" beside two cases of `chain-store.test.ts` and one each of `merge-method.test.ts` and `merge-waits.test.ts` stands: they share a shape of expected values and hold units of their own.
- `base-again.test.ts` "holds the merge, with gh's own words" beside `base-tip.test.ts` stands: two reads of GitHub, each with a sentence of its own.
- The same case beside `head-runs.test.ts` stands for the same reason.

Cases that drive another program:

- `apps/desktop/test/watch-merge-waits.test.ts` "is told by the daemon once where the commit of" (four cases): the hold before the mark or the reversal stands on whole reads, shown reached by the loop at line 159, and the word on the lists, shown reached by the waits at lines 169 and 180; the closed window stands on a whole read, shown reached by the answer at line 202; the notice stands on the program's run, shown reached by the wait at line 205; each further word stands on two runs of the hook, shown reached by the wait at line 210, and the absence at line 211 measures time on purpose; the second daemon's window stands on its lists, shown reached by the wait at line 220, with the hook held until it has left; the last refusal stands on the wait at line 228
- `apps/desktop/test/watch-merge-waits.test.ts` "follows a branch renamed with git": the sentence stands on a read while the hook holds the commit, shown reached by the wait at line 286; the refusal stands on the lists, shown reached by the wait at line 289; its sentence stands on the wait at line 291
- `apps/desktop/test/heavy-merge-mended.test.ts` "is held where the head holds the decision and the worktree's record holds it reversed": the refusal stands on the hook's run, shown reached by the wait at line 154 of `apps/desktop/test/heavy-merge-cases.ts`, and the hold's end on two whole reads, shown reached by the answers at line 162 there
- none in `apps/desktop/test/chain-store.test.ts`, `apps/desktop/test/daemon-notices.test.ts`, `apps/desktop/test/heavy-reads.test.ts`, `apps/desktop/test/merge-left.test.ts`, `apps/desktop/test/merge-waits.test.ts`: judgments of values; `apps/desktop/test/repositories.test.ts`: a store in a folder of the case's own

## Nits

| What differs | Location |
|---|---|
| "(`mergeTold` of the same file)" follows a sentence that names `merge-waits.ts`, and the field stands in `repositories.ts`. In its place: "(`StoredWorkItem.mergeTold` of `apps/desktop/src/daemon/repositories.ts`)" | `frame/design.md`, H2 |

## Not judged

| What | Location | Who answers |
|---|---|---|
| What GitHub itself gives for a workflow run that waits for an approval, whose status and conclusion the cases take from a stand-in | `apps/desktop/src/daemon/head-runs.ts` | the orchestrator, at a repository that asks for such an approval |
| Why the case of `daemon-bring-up.test.ts` timed out in the full run | `apps/desktop/test/daemon-bring-up.test.ts:739` | the orchestrator, from the message of that run's wait, or the broad run, where it comes again |

## Probes

Each command runs in `apps/desktop` of a clone at the target. A file `test_tmp_*` is this round's own or an earlier round's, prints what it read and stays in the clone.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_r3d.test.ts test/test_tmp_r3e.test.ts test/test_tmp_r2e.test.ts test/test_tmp_r2d.test.ts` | The earlier probes again. R2: the hold `commit` in three daemons, and no notification in any. R1, R3, R4, R5b: as in round 3. R6: its record is committed first here, which lapses the inspection, so the merge waits for the inspection and not for the word, and E4 takes its place. R7: the refusal is lost beside an unknown field, as deferred. D3 and D6: nothing told a second time. D2 waited 30 s for a hold that is no longer set, and failed there as it should. |
| R2 again with a line printed at each `take` | The refusal was found 0.6 s after the daemon's start, before its first whole read had ended, and was stored as told. |
| `node scripts/test-in-electron.mjs test/test_tmp_r4l.test.ts` | N1 to N7, over `NoticesSubject` and a real `RepositoryStore`: what the confirmations and finding 3 say of them |
| `node scripts/test-in-electron.mjs test/test_tmp_r4.test.ts` | E1: a refused reversal offers no merge on GitHub, and offers it once the branch was renamed beside it. E2: a name refused at a daemon's start is told in neither of two daemons. E3: a draft told once is not told again after a restart. E4: a refused mark says that its commit lapses the inspection, and once the commit went through the pull request merged with the inspection cleared. |
| the fixes of findings 1 to 3 written into the clone, then R2, N1 to N7, and `daemon-notices`, `daemon-notices-run`, `merge-waits`, `watch-merge-waits`, `chain-store`, `heavy-reads` and `heavy-merge-mended` whole | 131 passed and 3 failed, the three that assert the sentence of finding 1. R2 raises one notification, in the second daemon. |
| `node scripts/test-in-electron.mjs test/daemon-bring-up.test.ts -t 'finds no name on GitHub for the holder'`, as it stands and with a wait of 4 s at the first line of `mergeRead` for the first work item | passed both times |
| `agentic mutate src/daemon/daemon-notices.ts <2 --replace pairs>` over `daemon-notices` | 2 mutants, 2 red: notices that start from no store, and a hold that is never stored |
| `agentic mutate src/daemon/merge-waits.ts <3 --replace pairs>` over `merge-waits` | 3 mutants, 3 red: a refused word before the person's own hold, a hold that does not say which commit it is, and marks counted that no longer wait |
| `agentic mutate src/daemon/chain/says.ts --replace "const steps = counted - marked;" "const steps = counted;"` over `chain-store`, and `agentic mutate src/daemon/daemon-word.ts --replace <a refusal never said>` over the case "follows a branch renamed with git" | red, red |
