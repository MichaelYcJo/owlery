# Review round 1: 1798312220-a-stopped-merge-says-why

```aicd
target: 15e0d0994 against origin/release/next
```

## Findings

### 1. A merge stands still with nothing asked of the person where they end a hold on the record while the reads fail

```aicd
severity: must
kind: handover mismatch
location: `apps/desktop/src/daemon/daemon-pull-request.ts:470`, `apps/desktop/src/daemon/pull-request-watch.ts:369`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_merge.test.ts`, its case P1, and `node scripts/test-in-electron.mjs test/test_tmp_hour.test.ts`, its line H1, both probes of the clone
```

Why it matters: the store holds `read`, `step` or `record`, and the lists judge that hold anew from the record at each send (`heavy-reads.ts:122`, `holdShown`). The count of failed reads does not. `failuresCounted` gives `withFailedRead` the stored pull request, and `holdKept` answers that the stored hold still stands, so the hour of H7 never becomes the hold `unread`.

The probe set an unread heavy decision, let the reads fail, reported the decision as read, and then let thirty further reads fail. That is more than twice the thirteen reads that make the hour. The store still held `personHold: "read"`. The lists carried no `personHold`, the line read "Cleared", and no notification is raised from such lists. With `gh repo view` failing, the view said "Owlery has not judged the merge of the pull request yet, and judges it at its next read.", and `failure` was null, so the failing call was named nowhere. With `gh pr view` failing, `failure` named the call and the line still read "Cleared". A step marked taken comes to the same state.

H1's row `unread` keeps such a hold "since the line then waits already", and here the line does not wait. S21 asks for "Needs you", the words of `unread` and one notification after the hour. #2016's first *Done when* item is unmet in this state.

The fix below adds the ended hold to what the failed read found past. `holdKept` then lets it go, the failure's own sentence is stored within the hour, and the hour sets `unread`. A failed `gh pr view` leaves the stored hold in place within the hour, which `holdShown` already leaves out of the lists. The case to add is the probe's: the decision read while `repo-fails` stands, then the hour, with `unread` in the store and one notification.

```ts
// daemon-pull-request.ts, failuresCounted, in place of its last line.
// A hold on the record that the record holds no more has ended, whatever the read of GitHub came to: the lists leave it out already (heavy-reads.ts#holdShown).
const { personHold } = before;
const ended = personHold !== undefined && before.recordHold !== undefined && holdShown(before, this.recordShown(item.id))?.personHold === undefined;
// NAME NOT IN TREE: recordShown(id) gives { decisions, steps, unread } as daemon-work-items.ts#workItemOf builds them for holdShown.
const failed = !ended || came.past === "all" ? came : { ...came, past: [...came.past, personHold] };
return withFailedRead(before, read, failed, since === null ? null : { since, now, cleared: stood !== undefined || (await this.clearedNow(held, before)) });
```

```aicd
verdict: fixed 1145f6fce
answer: a failed read now counts a stored hold as ended where it ended on this Mac (`merge-holds.ts#endedHere`, `#hereReads`), so the hour of H7 begins to be said. The paste-ready fix read the lists' judgment, which would have ended a hold the head alone holds, so the fix takes the merge's own judgment of the record at the branch's head instead: a mark whose commit still waits is no hold of the person's, and a routing or a directory put right only in the worktree still is one. The class is each hold that ends with no read of GitHub: `read`, `step`, `record`, `folder`, `branch`, `head`, and `local` where git names no remote. The other places that judge a stored hold were looked at and stand: `withNoJudgment` keeps `unread` alone, `daemon-merge-pull-request.ts#withoutHeld` and `merged-meanwhile.ts` drop every hold, `archived-pull-request.ts` judges none, and the line, the notices and the build that waits read the lists. `gaps.md` names what GitHub alone ends. Each new case is red with the fix taken out. Cases that drive another program: `apps/desktop/test/watch-merge-unread.test.ts` "makes the hour of a merge the person ended the hold of" (two cases): the record's file stands on the first read, shown reached by the wait at line 162; the failing `gh` and the hook stand on the lists' hold, shown reached by the wait at line 166; the stored hold stands on two further reads, shown reached by the waits of `reads` at line 168; the closed window stands on the lists without the hold, shown reached by the wait at line 171; the hour stands on its reads, shown reached by the waits of `unread` at line 173; the notice stands on the program's run, shown reached by the wait at line 175; the hour gone stands on a read, shown reached by the wait at line 180; `apps/desktop/test/watch-merge-unread.test.ts` "tells of each work item whose reads failed", "makes the hour of a git that fails" and "leaves a draft's hold in its place": the first two changed their limit alone (commit 6665400c6 computes it from the bounds of the waits), and the third's second hour stands on its reads, shown reached by the waits at lines 218 and 219; none in `apps/desktop/test/merge-holds.test.ts`, `apps/desktop/test/pull-request-watch.test.ts`: judgments of values
location: `apps/desktop/src/daemon/daemon-pull-request.ts:470`, `apps/desktop/src/daemon/merge-holds.ts`, `apps/desktop/src/daemon/pull-request-watch.ts`
```

### 2. While a change of the route waits for a commit that cannot be made, the lists hide the person's hold and say that Owlery makes the commit

```aicd
severity: must
kind: frame gap
location: `apps/desktop/src/daemon/merge-waits.ts:68`, `agentory/threads/1798312220-a-stopped-merge-says-why/frame/design.md`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_merge.test.ts`, its case P3, a probe of the clone; read `apps/desktop/src/daemon/route-change.ts:180`
```

Why it matters: `waitShown` takes `personHold` out of the lists for as long as a change of the route has no commit, and says "Owlery makes that commit itself, and then judges the merge." Two states make that sentence false, and only the person ends either.

- The worktree's folder is gone. `commitTurn` answers `left` there and tries no commit. The probe stored a change, moved the folder away and waited for ten reads. The store held `personHold: "folder"` with its sentence, the lists carried the route's sentence and no `personHold`, and the line read "Cleared".
- The commit is refused at each try, as by a hook, or by `whyNoCommit` where a merge is under way or another branch is checked out. The probe had a hook refuse it over a draft. The line read "Cleared" while the store held `draft`. The person's change of the route is named as not committed in the view alone, and nothing calls them there.

The frame decides both ways. H2 leaves `personHold` out while the change waits. H1 gives `folder` to the person, and *Scope* item 1 makes a hold the person's where no act of Owlery ends it. #2016's first *Done when* item asks for the line and one notification, so H2's sentence does not settle these two states. S7's own case keeps a hook refusing and reads the sentence alone.

```
The choice the frame leaves open: what the lists carry while the change of the route waits and Owlery cannot commit it.

- The folder or the branch is gone: the lists carry the stored hold, since the watch has judged it with the change already waiting. In `waitShown`, `routeChange` counts only where the stored `personHold` is neither `folder` nor `branch`. This part needs no new word.
- A try of the commit failed (`routeOwed.waits` is `retry`): either the stored hold stays in the lists beside a sentence that the commit was refused and why, or the refused commit becomes a hold of the person's with words of its own, told once. A change that waits for a session or the chain keeps today's sentence, since that wait ends by itself.
- `ROUTE_WAIT_SAYS`, its comment, the comment of `PullRequest.personHold` in `protocol-github.ts` and the sentence in both editions of `docs/architecture.md` on a change of the route that waits then say which of the two holds.
```

```aicd
verdict: fixed 1145f6fce
answer: under a waiting change of the route the lists carry the stored `folder` or `branch`. Where the last try of the commit was refused they carry a new hold, `route`, with the reason, told once and again only for another reason, also where that one follows at once, and ended by the commit. A change that waits for a session or the chain keeps its sentence. The store never holds `route`, and no other value of `HOLDS` changed its name. *Scope* item 1, S7, H1 and H2 of the frame, *Judgments of the run* and the documents in both editions state it in commit 7b3c3a727 and in this one. Cases that drive another program: `apps/desktop/test/watch-merge-waits.test.ts` "is the person's while a hook refuses the commit": the change stands on the first read, shown reached by the wait at line 84; the hold stands on a try the hook refused, shown reached by the wait of `refused` at line 101; the stored sentence stands on a read that met the change at rest, shown reached by the repeated reads at line 108 and the wait at line 109; the commit's subject stands on the commit, shown reached by the wait at line 115; `apps/desktop/test/watch-merge-waits.test.ts` "is told by the daemon again": the closed window stands on the first refusal and a whole read, shown reached by the waits at lines 124 and 126; the notice stands on the program's run, shown reached by the wait at line 131; the further try stands on the hook's run, shown reached by the wait at line 133; the absence at line 134 measures time on purpose; `apps/desktop/test/watch-merge-waits.test.ts` "is the folder's where that is gone": the moved folder stands on the first refusal, shown reached by the wait at line 140; the hold `folder` stands on a read, shown reached by the wait at line 144; the hold `route` stands on a further try, shown reached by the wait at line 148; none in `apps/desktop/test/merge-waits.test.ts`, `apps/desktop/test/merge-left.test.ts`: judgments of values
location: `apps/desktop/src/daemon/merge-waits.ts:68`, `apps/desktop/src/shared/merge-left.ts`, `agentory/threads/1798312220-a-stopped-merge-says-why/frame/design.md`
```

### 3. A request for changes that was approved goes on holding the line where a later read of the same turn fails

```aicd
severity: should
kind: handover mismatch
location: `apps/desktop/src/daemon/pull-request-watch.ts:371`, `apps/desktop/src/daemon/daemon-pull-request.ts:715`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_merge.test.ts`, its case P2, and `node scripts/test-in-electron.mjs test/test_tmp_hour.test.ts`, its line H2, both probes of the clone
```

Why it matters: the reads of the reviews, the method, the runs and the tip go out together (`merge-reads.ts:14`). `past` is computed before them, so it can never say that one of them came through and found its hold gone. `holdKept` then keeps `changesHold` always, and keeps `method`, `local` and `base` at the same head and base.

The probe had dana request changes and then approve, with the workflow runs unreadable from then on. After thirty further reads the line still read as waiting for the changes dana requested, though each of those reads had read the approval. Where the failing read never comes through, as with a token that may not read Actions, the false reason stands for good. It also keeps the hour of H7 from being said, since a kept hold takes its place. S4 has the next read take the line out of "Needs you". The comment of `PullRequest.personHold` says that a failed read keeps the hold "but for a hold that read showed to have ended", and `phase-3.md` claims the same; `pull-request-watch.ts:371` does otherwise for a request for changes.

```ts
// pull-request-watch.ts: `Past` gains "changes", for a request for changes, which is no PersonHold.
type Past = readonly (PersonHold | "changes")[] | "all";

/** The holds the reads of GitHub found gone, each only where its own read came through: the reviews hold nothing, a method is allowed, and the head holds the base's tip. */
export function readsEnded({ reviews, method, tip }: MergeReads): readonly (PersonHold | "changes")[] {
  return [...(reviews.holds ? [] : ["changes" as const]), ...(method.method === null ? [] : ["method" as const]), ...(tip.holds ? [] : ["local" as const, "base" as const])];
}

// holdKept, in place of its second line:
if ((before.changesHold ?? []).length > 0) return !past.includes("changes");

// daemon-pull-request.ts: heldBy takes the holds past as a second parameter, `past` where none is given,
// and the call after the reads passes both.
if (owing.owed === false) return heldBy(owing, [...past, ...readsEnded(reads)]);
```

`ReadCame` and `failedAs` take the wider `Past`. The cases to add are P2's, and one of `withFailedRead` for `method` and for `base`. The case at `pull-request-watch.test.ts:462` that keeps `local`, `method` and `base` reads `endedBefore` alone and still holds.

```aicd
verdict: fixed 1145f6fce
answer: each read of GitHub that came through ends the hold it found gone, whatever became of the others (`pull-request-watch.ts#readsEnded`): a request for changes, `method`, `local`, `base`. The paste-ready fix left out two places of the same root, which are fixed too: a hold `check` ends once every run ended and passed with no check unlisted, and a turn that read the repository's facts ends `into`, `draft`, `head` and `several` where it fails later at a check (`endedBefore`'s `facts`). The sentence of `trail/phases/phase-3.md` that a read which found a hold ended no longer keeps it was false of a request for changes at its commit, and holds at this one. Cases that drive another program: `apps/desktop/test/watch-merge-unread.test.ts` "lets a request for changes go": the failing read of the runs stands on the stored request, shown reached by the wait at line 187; the kept request stands on two further reads, shown reached by the waits of `reads` at line 190; the hour stands on its reads, shown reached by the waits of `unread` at line 193; the merge stands on the wait at line 196; none in `apps/desktop/test/pull-request-watch.test.ts`: judgments of values; `apps/desktop/test/watch-merge.test.ts`: its one changed line moved to `apps/desktop/test/watch-merge-cases.ts`, a helper that gives an answer of the reviews
location: `apps/desktop/src/daemon/pull-request-watch.ts:371`, `apps/desktop/src/daemon/daemon-pull-request.ts:715`
```

### 4. After an hour of failed reads the view says that Owlery does not merge a pull request whose merge it asked for

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/pull-request-watch.ts:384`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_merge.test.ts`, its case P4, a probe of the clone
```

Why it matters: where the read after Owlery's merge fails, the view says "Owlery does not know whether GitHub merged the pull request" (`merge-end.ts:91`). Once the hour is full, `withFailedRead` puts the hour's sentence in its place: "For an hour Owlery could not read what the merge needs, so it does not merge the pull request." In the probe GitHub's stand-in had merged the pull request at Owlery's one call. The view then said the opposite of what Owlery had done, lost the fact that a merge was asked, and told the person to merge it themselves. Before this work the first sentence stood for as long as the reads failed. A merge that GitHub took into its queue loses its sentence the same way.

```ts
// merge-end.ts: the words both sentences share, and which stored sentences follow a merge Owlery asked for.
export const UNKNOWN_SAYS = "Owlery does not know whether GitHub merged the pull request";
export const askedBefore = (held: string): boolean => held.startsWith(TOOK_SAYS) || held.includes(UNKNOWN_SAYS);
// and in mergeBecame: held: `${UNKNOWN_SAYS}, since its read after the merge failed, and reads it again: ${failedLine(error)}.`

// pull-request-watch.ts
export function unreadHourSays(since: number, now: number, why: string | null, asked: boolean): string {
  const hours = Math.floor((now - since) / 3_600_000);
  const span = hours > 1 ? `${String(hours)} hours` : "an hour";
  const words = why === null ? "" : ` ${why}`;
  if (asked) return `For ${span} Owlery could not read the pull request, whose merge it asked GitHub for. ${UNKNOWN_SAYS}.${words} Owlery goes on reading. Look at the pull request on GitHub, and where the reads fail for something on this Mac, such as GitHub's CLI being signed out, put that right.`;
  return `For ${span} Owlery could not read what the merge needs, so it does not merge the pull request.${words} Owlery goes on reading, and judges the merge at the first read that comes through. Where the reads fail for something on this Mac, such as GitHub's CLI being signed out, put that right, or merge the pull request on GitHub yourself.`;
}
// withFailedRead passes askedBefore(before.held ?? ""), which holds over the later reads of the hour, since the sentence it gives holds UNKNOWN_SAYS.
```

```aicd
verdict: fixed 1145f6fce
answer: as the paste-ready fix has it. After an hour the sentence says that Owlery asked GitHub for the merge and does not know whether it was made, also at each later read of that hour and for a merge GitHub took. `changelog.md` and S21 of the frame say it. Cases that drive another program: `apps/desktop/test/watch-merge-unread.test.ts` "says after the hour that Owlery asked for a merge": the hour stands on the read after the call, shown reached by the wait at line 201, and on its reads, shown reached by the waits of `unread` at line 202; the merged pull request stands on a read, shown reached by the wait at line 206; none in `apps/desktop/test/merge-end.test.ts`, `apps/desktop/test/pull-request-watch.test.ts`: judgments of values
location: `apps/desktop/src/daemon/pull-request-watch.ts:384`, `apps/desktop/src/daemon/merge-end.ts`
```

### 5. The lists say that Owlery has not judged a merge that it judged and held

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/merge-waits.ts:56`
evidence: executed `git grep -n -F 'has not judged the merge of the pull request yet'`, which prints that line alone; read `apps/desktop/test/heavy-reads-merge.test.ts:85`, `apps/desktop/test/watch-merge-end.test.ts:93`
```

Why it matters: `NEXT_READ_SAYS` reads "Owlery has not judged the merge of the pull request yet, and judges it at its next read." The lists carry it wherever the store or the record leaves no sentence. That includes the moment after the person read the heavy decision that held the merge, after they marked the step taken, and after their press found another head. Owlery had judged the merge in each, and the person has just ended the hold it gave. Both cases named above pin the sentence in such a state. The cases read the constant, so the change below needs no other edit.

```ts
export const NEXT_READ_SAYS = "Owlery judges the merge of the pull request at its next read.";
```

```aicd
verdict: fixed 1145f6fce
answer: the sentence reads "Owlery judges the merge of the pull request at its next read." The finding's `git grep` prints no line now. The new sentence is `apps/desktop/src/daemon/merge-waits.ts`'s, and the case that holds it is `apps/desktop/test/merge-waits.test.ts`'s. Cases that drive another program: none in `apps/desktop/test/merge-waits.test.ts`: judgments of values
```

### 6. The changelog says three things of the holds that the build does not do

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798312220-a-stopped-merge-says-why/changelog.md:18`, `agentory/threads/1798312220-a-stopped-merge-says-why/changelog.md:20`, `agentory/threads/1798312220-a-stopped-merge-says-why/changelog.md:22`, `agentory/threads/1798312220-a-stopped-merge-says-why/changelog.md:26`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_values.test.ts`, a probe of the clone; executed `git grep -n -F -e 'you are told again only' -e 'such as a step you have not marked taken' -e 'only a worktree or a branch that is gone' -- . ':!apps/desktop/test'`, which prints the changelog's lines alone; read `apps/desktop/src/daemon/chain/pull-request.ts:238`, `apps/desktop/src/shared/line-state.ts:175`
```

Why it matters: these lines become the notes of the release, and a person settles by them what "Needs you" and a notification mean.

- Line 18 says "At a new commit you are told again only where" the head, a check or the queue holds it. The probe told `call`, `base`, `read` and `record` again at a new head too. `step`, `draft` and `into` were not told again.
- Line 22 gives a step not marked taken as something that keeps the line from reading "Merged". The probe's merged pull request with a step left gives `finished`, `merged` and the text "Merged". A question that waits for an answer does stand before it (row 1 of `lineState`).
- Line 26 says that before the inspection is cleared only a worktree or a branch that is gone asks for the person. `mergeOwed` gives `record` there too, where the last commit holds no one directory of the work item's records and Owlery sent the pull request before. `watch-merge-waits.test.ts:130` pins it.
- Line 20 ends "with no notification yet". The word "yet" promises the second pull request, which this one does not hold.

The replacements, sentence by sentence:

```
line 18: At a new commit you are told again of a reason that still holds, except where it does not turn on the commit: a draft, another base, a step left for you, a second open pull request, or a worktree or a branch that is gone.
line 20: The dialog "Open a release" says this of a release's pull request too, with no notification.
line 22: The line then says "Merged", unless something else of the work item asks for you, such as a question you have not answered.
line 26: Before the inspection is cleared, only a worktree or a branch that is gone, or a last commit in which Owlery no longer finds the work item's records, puts the line under "Needs you". The pull request says the other reasons without it.
```

```aicd
verdict: fixed 7b3c3a727
answer: the four sentences stand as the round gives them, extended by what this pass changed: a base Owlery does not merge into, a change of the route that was not committed and an hour of failed reads do not turn on the commit either, and such a change asks for the person before the inspection too. The finding's `git grep` prints one line, the corrected one on the state before the inspection, whose list now holds all four. The nit of *Cases left out* is corrected in the same commit.
```

### 7. A workflow run that waits for a person's approval holds the merge as one that still runs

```aicd
severity: should
kind: frame gap
location: `apps/desktop/src/daemon/head-runs.ts:70`, `apps/desktop/src/daemon/chain/pull-request.ts:276`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_runs.test.ts`, a probe of the clone; read `apps/desktop/src/daemon/chain/pull-request.ts:253`
```

Why it matters: H1's row `check` lists a check that ended without judging and one GitHub does not list. It does not name a run that has not started because a person has to approve it, as a job of an environment with required reviewers does. The probe gave a run with the status `waiting`, and one with `action_required`. `headRunsOf` answers `running` for both, and `mergeOwed` takes that as a hold that ends itself. The line does not ask for the person, nobody is told, and the sentence says that Owlery merges once every run has ended. #2016 asks for the line and a notification wherever only the person ends a hold. It is no `must`, because GitHub should give the same status `waiting` to a run that waits out a timer, which ends by itself, and this round read neither from GitHub.

```
The choice the frame leaves open: whether a run of the head with the status `action_required` or `waiting` is a hold of the person's.

- As `check`, with a sentence that names the workflow and says that GitHub waits for an approval of it. A timer then calls the person for a wait that ends itself, unless the read of the run's pending deployments tells the two apart, which is one more call for each read while such a run stands.
- As today, with the case named in *Cases left out* with its ground.
- A pending check run of such a workflow holds the merge earlier, at `mergeOwed`'s line on `checks` that are `pending`, so the answer has to reach that line too.
```

```aicd
verdict: fixed 1145f6fce
answer: a run or a check run with `action_required` is the person's, as `check`, with a sentence that names the workflow and the approval it waits for, before what the other checks say. A merge that waits for a check that runs, or that GitHub does not list, asks for the runs of the head, and for a running one only where the checks changed since an answer with no such run (`merge-holds.ts#Approvals`, commit dfc26a38d). `waiting` stays as it was: a row of *Cases left out*, deferred to #2006, and a line of `gaps.md`. GitHub's own answer for such a run was not read, since this repository has none, which `gaps.md` says. Cases that drive another program: `apps/desktop/test/watch-merge-persons.test.ts` "is the person's where the check inspection" (two cases): the hold stands on the first read, shown reached by the wait of `firstRead` at line 129; the hold gone stands on a whole read, shown reached by the answer to `readLists` at line 133; the merge stands on the wait at line 137; `apps/desktop/test/watch-merge-persons.test.ts` "is the person's where GitHub does not list it": its changed lines name the helper of the runs' answer, and its waits stand as the round read them; none in `apps/desktop/test/head-runs.test.ts`, `apps/desktop/test/pull-request-checks.test.ts`, `apps/desktop/test/pull-request-owed.test.ts`, `apps/desktop/test/merge-holds.test.ts`, `apps/desktop/test/pull-request-watch.test.ts`: judgments of values
location: `apps/desktop/src/daemon/head-runs.ts:70`, `apps/desktop/src/daemon/chain/pull-request.ts:276`, `apps/desktop/src/daemon/pull-request-checks.ts`, `apps/desktop/src/daemon/merge-holds.ts`
```

### 8. A case of the bring-up reads the inspection's state before the daemon's read that lapses it

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/daemon-bring-up.test.ts:756`
evidence: executed `agentic mutate src/daemon/daemon-reads.ts` with a wait of 4 s in `readBranch` for the first work item, over that case alone, which passes without the wait and fails with it
```

Why it matters: the case waits at line 755 until the lists carry the hold of a clone that names no remote, and line 756 then reads `inspection.state` as `lapsed`. The hold comes from the watch's read of the pull request and the state from the read of the branch, and a `readLists` starts the two beside each other. With the second slowed the case fails, as it can on a loaded runner, and it would read as a defect of the bring-up. The wait has to name both.

```ts
const lapsed = () => {
  const item = w.c.workItem(w.first.id);
  return item?.pullRequest?.held?.includes(holds) === true && item.inspection?.state === "lapsed" ? item : undefined;
};
const read = await w.c.until(lapsed);
expect([read.pullRequest?.heldForPerson, read.pullRequest?.personHold]).toEqual([true, undefined]);
```

```aicd
verdict: fixed 1145f6fce
answer: the case waits for the hold and for the state `lapsed` together. With the first work item's read of the branch slowed by 4 s, the case as the round read it fails with the round's message and the changed one passes. The files this pass ran in place of the suite, at commit 6665400c6 or at one whose later commits change comments and other files alone: the five changed files of the layer `daemon` (`watch-merge-unread.test.ts`, `watch-merge-waits.test.ts`, `watch-merge-persons.test.ts`, `watch-merge.test.ts` and `daemon-bring-up.test.ts`: 88 cases passed), slowed with `OWLERY_TEST_SLOW=1` and `gh pr view` 2 s later too, but for `watch-merge.test.ts`, and all 155 files of the layer `logic` that read a changed path, `citations.test.ts` among them. The other files that read a changed path are the broad run's. Cases that drive another program: `apps/desktop/test/daemon-bring-up.test.ts` "frees the turn at the read that finds no name on GitHub for the holder's base": the freed turn stands on the other's merge, shown reached by the wait at line 751; the hold and the state `lapsed` stand on the reads of the pull request and of the branch, shown reached by the wait at line 760 that names both
```

## Confirmations

What matched: the diff does what #996 asks. A held read, a failed read, a base that changed, a branch or records that are gone, a busy worktree and the wait on the chain each leave a sentence on the pull request (`apps/desktop/src/daemon/daemon-pull-request.ts:660`, `apps/desktop/src/daemon/merge-waits.ts:27`), read arm by arm, with the breaks of `merge-waits.ts` and the case L1 of *Probes*; findings 1, 2, 4 and 5 are where the sentence is wrong. Of #2016 it does the work item's side, and phases 4 and 5 stay for the second pull request as `routing.md` and `frame/plan.md` cut them.

What matched: each value of H1 has its case and its words, and findings 1 to 3 name where a value does not reach the line or outlives its reason. A merge is asked only after the head, the base, the person's choice, the release's hold and the record are read once more behind the last wait (`apps/desktop/src/daemon/daemon-pull-request.ts:758`), so this round found no merge the person did not give and none at another head or base.

What matched: the diff touches seams the build had not broken, and each break of them was seen: `finding-step.ts#holdingStep`, `renderer/view/line.ts` and what `waitShown` leaves alone, as *Probes* lists.

The conflict with #2127 in both editions of `docs/architecture.md` and `docs/product.md` keeps every sentence that change added and restores none it removed, compared sentence by sentence. The rewritten rule, that Owlery asks none again until the head or the checks change, matches `asksAt` and `mergeTurn`.

A start of the bring-up that is refused, as by a chain that runs already, sets `heldForPerson` with no `personHold` (`apps/desktop/src/daemon/daemon-bring-up.ts:192`), as it did before this work. The line does not go under "Needs you" by it and no notification is told: the row of the line and the notification read `personHold` and `changesHold` alone, which M1 of *Probes* shows. The mark reaches one place, the line of another work item's build that waits for this merge. That line reads as the person's only while this work item stands at rest, and not while its chain or a pane's stage runs. A read that ends while the chain runs stores nothing, so the mark is not stored there either.

One subject: `apps/desktop/src/daemon/github.ts` holds the calls of the person's `gh` for a pull request and the shape of a stored one, and the ten lines added give the stored shape its new values and name the clone with no remote.

One subject: `apps/desktop/src/daemon/repositories.ts` holds the store of repositories and work items, and the one line added is a field of the stored pull request.

One subject: `apps/desktop/test/repositories.test.ts` holds the cases of that store, and the lines added are the new values it keeps.

The lines of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, each judged:

- `merge-waits.test.ts` "names the branch the clone does not hold" stands: the ten bodies it is paired with share the shape of two expected strings and hold other units.
- `pull-request-watch.test.ts` "says of a hold that is a read that failed" and "names the check GitHub does not list" stand: each holds another field that `mergeTurn` hands on, `readFailed` and `unlisted`, and each field left out fails its own case alone.
- `base-again.test.ts` "holds the merge, with gh's own words" beside `base-tip.test.ts` and beside `head-runs.test.ts` stands: the three hold three reads of GitHub, and the title was there before this work.

Cases that drive another program:

- `apps/desktop/test/watch-merge-persons.test.ts` "waits for nobody while GitHub still names an older commit": each value stands on a whole read, shown reached by the answer to `readLists`, whose bound the file sets to 60 s, at lines 75, 79 and 82; the end stands on the merge, shown reached by the wait at line 87
- `apps/desktop/test/watch-merge-persons.test.ts` "is the person's, through a list that fails": the values stand on whole reads, shown reached by the answers at lines 100 and 102; the end stands on the merge, shown reached by the wait at line 106
- `apps/desktop/test/watch-merge-persons.test.ts` "is the person's at the read that finds it judged nothing": the value stands on the first read, shown reached by the wait at line 113; the end stands on the merge, shown reached by the wait at line 117
- `apps/desktop/test/watch-merge-persons.test.ts` "is the person's where GitHub does not list it": the second read stands on a rest wait, which line 128 measures on purpose; the values stand on whole reads, shown reached by the answers at lines 130 and 133 and at the second daemon; the end stands on the merge, shown reached by the wait at line 142
- `apps/desktop/test/watch-merge-persons.test.ts` "stays as it was taken while a queue holds it": the values stand on whole reads, shown reached by the answers at lines 160 to 179; the notice stands on the program's run, shown reached by the wait at line 171; the queue that takes it back stands on a read, shown reached by the wait at line 182
- `apps/desktop/test/watch-merge-persons.test.ts` "ends as the person's once they merged" and "asks again by itself after GitHub let it go": the values stand on whole reads, shown reached by the answers at lines 191 to 202; the second merge stands on the merge, shown reached by the wait at line 207
- `apps/desktop/test/watch-merge-persons.test.ts` "says that git failed where it fails at the inspection" and "waits for an inspection, and asks for no records": the values stand on whole reads, shown reached by the answers to `readLists`; the merge stands on the wait at line 226, and each commit of the second stands on a daemon closed before it
- `apps/desktop/test/watch-merge-unread.test.ts` "tells of each work item whose reads failed": the hour stands on its reads, each shown reached by the wait at line 45, and the hold by the one at line 52; the notices stand on the program's runs, shown reached by the waits at lines 76 and 108; the absence at line 89 measures time on purpose; the hold gone stands on the store, shown reached by the wait at line 101
- `apps/desktop/test/watch-merge-unread.test.ts` "makes the hour of a git that fails" and "leaves a draft's hold in its place": the failing git and `gh` stand on first reads, shown reached by the waits at lines 115, 135 and 138; the hours stand on the store, shown reached at lines 125 and 140; the merge stands on the wait at line 130
- `apps/desktop/test/watch-merge-waits.test.ts` "is said from the lists that carry the chain as running": the wait's sentence stands on the chain's start, shown reached by the wait at line 67; the reading of the lists stands on the chain's end, shown reached by the wait at line 71
- `apps/desktop/test/watch-merge-waits.test.ts` "is said while a hook refuses the commit": the stored sentence stands on a read that met the change, shown reached by the wait at line 93; the commit's subject stands on the commit, shown reached by the wait at line 97
- `apps/desktop/test/watch-merge-waits.test.ts` "names the branch that was renamed", "says that the head holds no one directory", "says that the routing at the head" and "says that git failed": the change stands on the first read, shown reached by the waits at lines 106, 125, 137 and 161; the sentences stand on later reads, shown reached by the waits at lines 110, 130, 147, 151 and 165; the merges stand on the waits at lines 115 and 170
- `apps/desktop/test/watch-merge-waits.test.ts` "says that something was under way": the route's change stands on the read held at the comparison, shown reached by the wait at line 182; the released comparison stands on the commit under way, shown reached by the wait at line 185; the stored sentence stands on the wait at line 187
- `apps/desktop/test/watch-merge-waits.test.ts` "keeps a hold of the person's": the sentences stand on reads, shown reached by the waits at lines 196, 200 and 207; the merge stands on the wait at line 211
- `apps/desktop/test/watch-merge.test.ts` "waits for the person at a draft and at another base": both lines stand on reads, shown reached by the wait on each line's `merge`; each merge stands on the wait for `merged`
- `apps/desktop/test/watch-merge.test.ts` the changed sentences of a base, of rules and of a workflow: each stands on the read that gives it, shown reached by the wait on that sentence
- `apps/desktop/test/watch-merge-end.test.ts` "drops the hold at a person's press" and "says GitHub took the merge": the sentence stands on the press's own read, shown reached by the wait on the other head; the second stands on the first read's hold, shown reached by the wait on it
- `apps/desktop/test/daemon-notices-merge.test.ts` "is handed to the program once": each act stands on the stored hold or the program's run, shown reached by the waits at lines 121, 124 and 132; the count after the restart measures time on purpose
- `apps/desktop/test/heavy-reads-merge.test.ts` "waits for the person on a step left for them": the line stands on a whole read, shown reached by the answer to `readLists`, whose bound the file raises; the end stands on the lists after the mark, shown reached by the wait at line 180
- `apps/desktop/test/heavy-merge-head.test.ts` its changed cases: each hold stands on a whole read, shown reached by the answer to `readLists`, whose bound `heavy-merge-cases.ts` raises
- `apps/desktop/test/wait-merge.test.ts` its two changed cases: the lines stand on the first work item's hold, shown reached by the waits on it before each reading
- `apps/desktop/test/merge-ask.test.ts` its changed cases: the merge stands on the wait for its call, and the sentence on the read the case released
- `apps/desktop/test/daemon-bring-up.test.ts` its changed cases of a daemon: each hold stands on a read that judged the merge, shown reached by the wait of `judged`; the freed turn stands on the other's merge, shown reached by the wait at line 751; the state `lapsed` at line 756 stands on the daemon's read of the branch, shown reached by nothing: finding 8
- `apps/desktop/test/daemon-stage-turn.test.ts` "is said lost no more": the stored hold stands on the read before the chain's start, shown reached by the wait on the chain's sentence
- `apps/desktop/test/daemon-release-settle.test.ts` the merge the queue let go: the sentence stands on a read of the close, shown reached by the wait `says`
- `apps/desktop/test/cut-files-merge.test.ts` `said`: it leaves one sentence out of what the case reads, and the waits stand as before
- none in `apps/desktop/test/chain-pull-request-merge.test.ts`: cases moved out of `apps/desktop/test/chain-pull-request.test.ts`, whose changed lines name another sentence after waits that stood; `apps/desktop/test/chain-pull-request.test.ts`: cases that moved away; `apps/desktop/test/daemon-merge-pass.test.ts`: a sentence after a wait that stood; `apps/desktop/test/chain-left-steps.test.ts`, `apps/desktop/test/changes-named.test.ts`: a comment; `apps/desktop/test/watch-merge-cases.ts`, `apps/desktop/test/heavy-merge-cases.ts`, `apps/desktop/test/release-settle-world.ts`: stand-ins and helpers read with the cases above; `apps/desktop/test/base-turn-reads.test.ts`, `apps/desktop/test/daemon-merge-leaves.test.ts`, `apps/desktop/test/pull-request.test.ts`, `apps/desktop/test/release-merge.test.ts`, `apps/desktop/test/test-runner.test.ts`: `gh` or git run to its end in the case's own process; `apps/desktop/test/base-again.test.ts`, `apps/desktop/test/base-bring-up.test.ts`, `apps/desktop/test/chain-store.test.ts`, `apps/desktop/test/head-runs.test.ts`, `apps/desktop/test/heavy-reads.test.ts`, `apps/desktop/test/line-state.test.ts`, `apps/desktop/test/merge-end.test.ts`, `apps/desktop/test/merge-holds.test.ts`, `apps/desktop/test/merge-left.test.ts`, `apps/desktop/test/merge-queue.test.ts`, `apps/desktop/test/merge-waits.test.ts`, `apps/desktop/test/notices.test.ts`, `apps/desktop/test/pull-request-owed.test.ts`, `apps/desktop/test/pull-request-watch.test.ts`, `apps/desktop/test/read-failures.test.ts`, `apps/desktop/test/repositories.test.ts`, `apps/desktop/test/view-line-state.test.ts`: judgments of values

## Nits

| What differs | Location |
|---|---|
| The third row says of a hold that begins after the daemon ended that the next daemon "then tells the hold at its first read of it". L3 of *Probes* shows that nobody is told, which `gaps.md` says rightly and #2006 keeps. | `agentory/threads/1798312220-a-stopped-merge-says-why/frame/design.md` *Cases left out* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The answer of a merge queue that holds a pull request, and of one that let it go, as GitHub itself gives them. The stand-in gives both, and this repository has no queue. | `apps/desktop/src/daemon/merge-queue.ts` | the orchestrator, at a repository with a queue, or a person's first use of one |
| Which statuses GitHub gives a run that waits for an approval, and one that waits out a timer, on which finding 7 stands | `apps/desktop/src/daemon/head-runs.ts` | the orchestrator, before the choice of finding 7 is made |

## Probes

Each command runs in `apps/desktop` of a clone at the target. A file `test_tmp_*` is this round's own, prints what it read and stays in the clone.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_merge.test.ts` | 6 cases ran. P1: a heavy decision read while the reads fail leaves the line "Cleared" and the store at `read` after thirty further failed reads, with `gh pr view` and with `gh repo view` failing. P2: the line waits for dana's changes thirty reads after her approval, while the runs do not read. P3: the lists carry the route's sentence and no hold, over a draft with a hook that refuses the commit and over a folder that is gone. P4: a merge GitHub made at Owlery's call reads after the hour as one Owlery does not make. P5: a commit of code over a draft, with no hold of the line. |
| `node scripts/test-in-electron.mjs test/test_tmp_hour.test.ts` | H1 and H2: the same two holds kept through `withFailedRead` with the hour full, and what `holdShown` and `waitShown` then show |
| `node scripts/test-in-electron.mjs test/test_tmp_values.test.ts` | a merged pull request with a step left reads "Merged"; a draft that goes and comes back is told once; at a new head `call`, `base`, `record`, `read`, `head`, `check` and `queue` are told again, and `step`, `draft` and `into` are not |
| `node scripts/test-in-electron.mjs test/test_tmp_runs.test.ts` | runs of the status `waiting` and `action_required` read as `running` |
| `node scripts/test-in-electron.mjs test/test_tmp_mark.test.ts` | M1: a hold with `heldForPerson` and no `personHold` leaves the work item's own line `working` or `cleared` and raises no notification. The build that waits for its merge reads `working` while the chain or a pane's stage runs, and `waiting` once the work item stands at rest. |
| `node scripts/test-in-electron.mjs test/test_tmp_left.test.ts test/daemon-release-close.test.ts -t "cases left out\|waits for its settle and opens nothing"` | The three rows of *Cases left out*. L1: a head that never held a cleared inspection says that none is cleared and the line reads finished, as the row says. The close with no pull request yet says its sentence, and its case passes. L3: the hold that began while no daemon ran is stored at the next start and told to nobody. |
| `agentic mutate src/shared/finding-step.ts <2 --replace pairs>` over `merge-left`, `heavy-reads`, `pull-request-watch` and `finding-step` | 2 mutants, 2 red: a finding's step that holds the merge, and a taken step that does |
| `agentic mutate src/renderer/view/line.ts <2 --replace pairs>` over `view-line-state` and `view-line` | 2 mutants, 2 red: the line without the hold's words, and without the requester's |
| `agentic mutate src/daemon/merge-waits.ts <4 --replace pairs>` over `merge-waits` | 4 mutants, 4 red: a wait said over a pull request that is not open, over an archived work item and over a rewrite that failed, and the hour's time left in the lists |
| `agentic mutate src/daemon/daemon-reads.ts --replace <the first line of readBranch, followed by a wait of 4 s for the first work item> --tests "node scripts/test-in-electron.mjs test/daemon-bring-up.test.ts -t 'finds no name on GitHub for the holder'"` | The case passes at the target and fails with the branch's read slowed: `expected [ true, undefined, 'cleared' ] to deeply equal [ true, undefined, 'lapsed' ]` at line 756 (finding 8). |
