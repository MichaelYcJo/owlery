# Review round 6: 1798580923-the-wait-on-checks-knows-every-check

```aicd
target: 55c2f499431c63ab5be3725735d3cdacecf7851b against origin/release/next
```

A finding round over phase 4, which no round had read, that also answers round 5. The range is `d9505aaa8..55c2f4994`, less what the merge `55c2f4994` brought in from the base; `git show --remerge-diff` prints no resolution of it. From rounds 1 to 5 it carried where the modules and their cases stand, and no verdict.

## Findings

### 1. A merge can go in seconds after a pull request was opened again, before GitHub lists the workflows the reopening starts

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/merge-reviews.ts:54`, `apps/desktop/src/daemon/merge-runs.ts:94`, `agentory/threads/1798580923-the-wait-on-checks-knows-every-check/frame/design.md:62`, `agentory/threads/1798580923-the-wait-on-checks-knows-every-check/gaps.md:89`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round6.test.ts` (Q1), `node test_tmp_lag.mjs`
```

Why it matters: a reopening as the last event drops the change of base before it (`rebasedIn` gives null), so the runs from before the change stand alone, all passed, and the merge goes in with no run for the new base. That is what the hold is there to prevent.

- **How a person comes to it.** The hold's sentence asks them to close the pull request and open it again, and its other way is a new commit. So everyone held here who has no commit to push takes this way.
- **How likely it is.** GitHub created the first run 3 or 4 seconds after five of the reopenings read, and in the second before a sixth. The watch reads a pull request at rest every five minutes, so one read in about sixty falls into that gap. A press of the sidebar's refresh, or the window opened, right after the reopening makes a read at that moment.
- **What it costs.** One merge into the chosen base on checks that never ran for it, with nothing in the line to say so.

**A hold that waits for a state alone does not work.** Two mergeable pull requests of a public repository, reopened by a person, hold the runs from before and none after it, since a workflow whose `types` leave `reopened` out starts none. A merge that waited for a run created since would stand there for good. So the state ends the wait, and a minute bounds it: the merge waits while the reopening is less than a minute old and GitHub lists no run of a pull request's event created since. The reopening's own time is in the answer already, so the wait needs no call and no memory, and a daemon that starts again judges the same. A head with no run of a pull request's event waits for nothing. The three merges share it. The next read, five minutes later at the latest, makes the merge.

The change ran in a clone, but for the last line of the text below: the type check passes, the case below passes, and *Probes* gives the rest.

```diff
diff --git a/apps/desktop/src/daemon/merge-reviews.ts b/apps/desktop/src/daemon/merge-reviews.ts
index 6c62dab0..bcb384c4 100644
--- a/apps/desktop/src/daemon/merge-reviews.ts
+++ b/apps/desktop/src/daemon/merge-reviews.ts
@@ -34,6 +34,6 @@ export function reviewsArgs(url: string, number: number, cursor: string | null):
 
-/** Whether no request for changes holds the merge, with `rebasedAt`, when the pull request's base was last changed, as milliseconds, only where it was and the pull request was not opened again since; or that one does, with the authors whose request stands, oldest first, and the sentence of the hold; or that the read did not give the reviews, with `changes` empty and the sentence naming why. */
-export type MergeReviews = { holds: false; why: null; rebasedAt?: number } | { holds: true; changes: (string | null)[]; why: string };
+/** Whether no request for changes holds the merge, with `rebasedAt`, when the pull request's base was last changed, as milliseconds, only where it was and the pull request was not opened again since, and `reopenedAt`, when it was last opened again, as milliseconds, only where its base was not changed since; or that one does, with the authors whose request stands, oldest first, and the sentence of the hold; or that the read did not give the reviews, with `changes` empty and the sentence naming why. */
+export type MergeReviews = { holds: false; why: null; rebasedAt?: number; reopenedAt?: number } | { holds: true; changes: (string | null)[]; why: string };
 
-/** One page of the answer: the reviews that count on it (`changesRequested`), the cursor of the page after it, or null where none follows, and `MergeReviews`' `rebasedAt`, or null where it has none. */
+/** One page of the answer: the reviews that count on it (`changesRequested`), the cursor of the page after it, or null where none follows, and `MergeReviews`' `rebasedAt` and `reopenedAt`, each null where it has none. */
 export interface ReviewsPage {
@@ -42,2 +42,3 @@ export interface ReviewsPage {
   rebasedAt: number | null;
+  reopenedAt: number | null;
 }
@@ -52,4 +53,4 @@ const REBASES: ReadonlySet<unknown> = new Set(["BaseRefChangedEvent", "Automatic
 
-/** When the pull request's base was last changed, or null where it was not since the pull request was opened or opened again; undefined where the answer does not say. */
-function rebasedIn(pullRequest: Record<string, unknown>): number | null | undefined {
+/** When the pull request's base was last changed, where that is later than its last reopening, or when it was last opened again, where that is the later; undefined where the answer does not say. */
+function baseIn(pullRequest: Record<string, unknown>): Pick<ReviewsPage, "rebasedAt" | "reopenedAt"> | undefined {
   const events = isRecord(pullRequest.timelineItems) ? pullRequest.timelineItems.nodes : undefined;
@@ -57,5 +58,7 @@ function rebasedIn(pullRequest: Record<string, unknown>): number | null | undefi
   const event = events.at(-1) as unknown;
-  if (event === undefined) return null;
-  if (!isRecord(event)) return undefined;
-  return REBASES.has(event.__typename) ? (timeOf(event.createdAt) ?? undefined) : event.__typename === "ReopenedEvent" ? null : undefined;
+  if (event === undefined) return { rebasedAt: null, reopenedAt: null };
+  const at = isRecord(event) ? timeOf(event.createdAt) : null;
+  if (!isRecord(event) || at === null) return undefined;
+  if (REBASES.has(event.__typename)) return { rebasedAt: at, reopenedAt: null };
+  return event.__typename === "ReopenedEvent" ? { rebasedAt: null, reopenedAt: at } : undefined;
 }
@@ -83,4 +86,4 @@ export function mergeReviewsOf(value: unknown): ReviewsPage | { unread: string }
   if (info.hasNextPage && typeof info.endCursor !== "string") return { unread: "gh api graphql printed a page of reviews that says another follows and gives no cursor" };
-  const rebasedAt = isRecord(pullRequest) ? rebasedIn(pullRequest) : undefined;
-  if (rebasedAt === undefined) return { unread: "the answer does not say whether the pull request's base was changed" };
+  const base = isRecord(pullRequest) ? baseIn(pullRequest) : undefined;
+  if (base === undefined) return { unread: "the answer does not say whether the pull request's base was changed" };
   const read: ReviewRead[] = [];
@@ -93,3 +96,3 @@ export function mergeReviewsOf(value: unknown): ReviewsPage | { unread: string }
   }
-  return { reviews: read, next: info.hasNextPage ? (info.endCursor as string) : null, rebasedAt };
+  return { reviews: read, next: info.hasNextPage ? (info.endCursor as string) : null, ...base };
 }
@@ -124,3 +127,3 @@ export async function readMergeReviews(read: GhRead, url: string, number: number
   let cursor: string | null = null;
-  let rebasedAt: number | null = null;
+  let base: Pick<ReviewsPage, "rebasedAt" | "reopenedAt"> = { rebasedAt: null, reopenedAt: null };
   do {
@@ -141,3 +144,3 @@ export async function readMergeReviews(read: GhRead, url: string, number: number
     reviews.push(...page.reviews);
-    rebasedAt = page.rebasedAt;
+    base = page;
     if (cursor !== null) asked.add(cursor);
@@ -147,3 +150,3 @@ export async function readMergeReviews(read: GhRead, url: string, number: number
   const changes = changesRequested(reviews);
-  return changes.length === 0 ? { holds: false, why: null, ...(rebasedAt === null ? {} : { rebasedAt }) } : { holds: true, changes, why: changesHeldSays(changes) };
+  return changes.length === 0 ? { holds: false, why: null, ...(base.rebasedAt === null ? {} : { rebasedAt: base.rebasedAt }), ...(base.reopenedAt === null ? {} : { reopenedAt: base.reopenedAt }) } : { holds: true, changes, why: changesHeldSays(changes) };
 }
diff --git a/apps/desktop/src/daemon/merge-runs.ts b/apps/desktop/src/daemon/merge-runs.ts
index 0d3edd20..06d4e122 100644
--- a/apps/desktop/src/daemon/merge-runs.ts
+++ b/apps/desktop/src/daemon/merge-runs.ts
@@ -26,2 +26,8 @@ const REBASED_SAYS = "The base of the pull request was changed after GitHub had
 
+/** How long after a reopening a merge waits for the first workflow run GitHub creates for it, as milliseconds: GitHub created one 3 to 6 seconds after the reopening of public pull requests read on 2026-12-30, and none where no workflow answers a reopening, so the wait has an end. */
+export const REOPENED_WAIT_MS = 60_000;
+
+/** The hold of a merge whose pull request was just opened again, while GitHub lists no run it created since. */
+const REOPENED_SAYS = "The pull request was opened again less than a minute ago, and GitHub lists no workflow run it started since, so Owlery judges the merge again at a later read.";
+
 /** The hold of a read that did not say what the merge is judged by, with why. */
@@ -84,3 +90,5 @@ async function sharedHold(ask: GhRead, replaced: ReplacedRun, { number, head }:
  * `headRunsOf` holds; a base changed later than GitHub created a run that a
- * pull request's event started; and an older run that did not pass, where the
+ * pull request's event started; a reopening less than `REOPENED_WAIT_MS` ago
+ * that GitHub lists no run since, where the head has runs of a pull request's
+ * event; and an older run that did not pass, where the
  * newer is of a fork's branch, or where GitHub names another open pull request
@@ -89,3 +97,3 @@ async function sharedHold(ask: GhRead, replaced: ReplacedRun, { number, head }:
  */
-export async function runsForMerge(ask: GhRead, { runs, replaced, begun }: RunsRead, reviews: MergeReviews, at: { number: number; head: string }): Promise<HeadRuns> {
+export async function runsForMerge(ask: GhRead, { runs, replaced, begun }: RunsRead, reviews: MergeReviews, at: { number: number; head: string }, now: number = Date.now()): Promise<HeadRuns> {
   if (!runs.ended) return runs;
@@ -96,2 +104,4 @@ export async function runsForMerge(ask: GhRead, { runs, replaced, begun }: RunsR
   }
+  const reopenedAt = reviews.holds ? undefined : reviews.reopenedAt;
+  if (reopenedAt !== undefined && now < reopenedAt + REOPENED_WAIT_MS && begun.length > 0 && !begun.some((created) => created !== null && created >= reopenedAt)) return { ended: false, reason: "running", why: REOPENED_SAYS };
   const byFork = replaced.find((run) => run.byFork);
```

```text
test/merge-runs.test.ts, `held` takes `now` and hands it to runsForMerge, and a case beside the one of A27:
  it("waits by itself for the first run GitHub creates after a reopening, for a minute at most, and for none where no pull request's event started a run of the head", async () => {
    const [reviews, at] = [{ holds: false, why: null, reopenedAt: CHANGED } as const, (seconds: number) => CHANGED + seconds * 1000];
    expect((await held([run(1)], { reviews, now: at(2) })).says).toMatchObject({ ended: false, reason: "running" });
    for (const [runs, now] of [[[run(1)], at(60)], [[run(1), run(2, { created_at: "2026-12-30T12:00:03Z" })], at(20)], [[run(1, { event: "push" })], at(2)]] as const) expect(await held([...runs], { reviews, now })).toEqual(GOES);
  });
test/merge-reviews.test.ts: each answer of a page a case compares whole gains `reopenedAt: null`, and the row of "ReopenedEvent" expects `{ rebasedAt: null, reopenedAt: Date.parse(at) }`.

frame/design.md A27, in place of "Given it was opened again after the change, or": Given it was opened again after the change and GitHub lists a run created since, or a minute has passed, or
H3, after "is no change of base later than the creation of a run of the head for a pull request's event.": A reopening less than a minute old holds the merge too, as a wait that ends by itself, until GitHub lists such a run created since.
docs/aicd.md item 7, after "since GitHub may start none of the new base's workflows at the change.": After a reopening the merge waits up to a minute for the first run GitHub starts for it.
docs/aicd.ko.md item 7, after "시작하지 않을 수 있기 때문입니다.": PR이 다시 열린 뒤에는 GitHub이 그때 시작하는 첫 실행을 1분까지 기다립니다.
gaps.md:89, in place of the bullet: After a reopening a merge waits a minute at most for the first run GitHub starts for it. Where GitHub lists that run and not yet another of the same reopening, or starts the first later than a minute, the merge can go in before the other judged.
merge-runs.ts, the end of REBASED_SAYS, which says what the person does and not what follows: ", and GitHub starts them. Owlery then judges the merge again."
```

```aicd
verdict: fixed d43df71a9a6237314047037046879ab2822e787d
answer: The merge waits by itself while a reopening is less than a minute old and GitHub lists no run of a pull request's event created since, judged in `runsForMerge`, which all three merges share. One thing differs from the record's change: the minute counts either side of the reopening, `Math.abs(now - reopenedAt)`, since a Mac whose clock stands hours behind GitHub's would otherwise hold the merge for those hours. Such a clock now makes no merge wait, and `gaps.md` says so. The clock is a parameter the cases of `merge-runs.test.ts` give, and the comment of `REOPENED_WAIT_MS` names the delay as GitHub's own with the reopenings this round measured. The replaced code handled no event, a change of base, a reopening and an answer that does not say: the first two stand, the third gains its time, and a reopening with no time is now an answer that does not say. The sentence of the changed base ends with "Owlery then judges the merge again." Item 7 of `docs/aicd.md` and its Korean edition, the changelog and `gaps.md` say it, and `gaps.md` has a line for the release's stop that a closed pull request takes off. Eleven breaks by hand of the added code and of the reads beside it are red, and so is the daemon's case with the clock taken out of the merge's read. `frame/design.md` A27 and H3 are the orchestrator's. Cases that drive another program: `watch-merge-runs.test.ts` "is the person's where the base was changed": the read at 114 and the answer at 115 stand on a judged read shown at 112, the reads at 116 and 117 and the answer at 120 on an answered `readLists` shown at 116, the reads at 121 and 122 and the answer at 123 on one shown at 121, and the read at 126 on the merge shown at 125; none in `merge-runs.test.ts` and `merge-reviews.test.ts`, functions called with values.
```

### 2. No case holds a base's change against a head where one workflow ran before it and another since

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/test/merge-runs.test.ts:113`, `apps/desktop/src/daemon/merge-runs.ts:94`
evidence: executed a break of `runsForMerge` that holds only where every run with a time was created before the change, over `node scripts/test-in-electron.mjs test/merge-runs.test.ts test/head-runs.test.ts`
```

Why it matters: this is the ordinary shape of the hold, and the one this repository gives. `owlery-inspection.yml` names `edited` among its `types` and starts at a change of base, and `check.yml` does not, so the head holds a `check` from before the change and an `inspection` from after it. The cases give heads whose runs are all older or all newer. With the break the 35 cases pass, and the merge goes in on the `check` of the old base. The code is right. The case below passes at the target and fails with the break.

```ts
  it("holds a base's change for the workflow that did not start again at it, where another did, as this repository's inspection does and its check does not (A27)", async () => {
    const since = { workflow_id: 11, name: "inspection", created_at: "2026-12-30T12:00:03Z", run_started_at: "2026-12-30T12:00:03Z" };
    expect(await held([run(2, since), run(1)], { rebasedAt: CHANGED })).toEqual({ says: { ended: false, reason: "base", why: REBASED }, asked: [] });
  });
```

```aicd
verdict: fixed 70ae6146f97c9268825d7bb23ec7e22e041476c4
answer: The case stands in `merge-runs.test.ts` as the record gives it. With the hold broken to ask that every run was created before the change, that case alone of the file is the first to fail.
```

### 3. A workflow that failed to start and passed when run again is still offered for a fix while another check stands failed

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/run-checks.ts:99`, `apps/desktop/src/daemon/check-failures.ts:90`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round6.test.ts` (Q2)
recurs: round-5#2
```

Why it matters: `failuresAfter` keeps a failed run's event while the last answer at that head has it, and `among` asks for no new answer while a listed check runs or failed. So where `package` could not start and `unit` fails beside it, and the person has GitHub run `package` again, the kept answer never learns that it passed. The pull request's part of the work item's view goes on listing `package` among the failed checks to hand to the crafter, until `unit` passes or a new commit comes. The line and the notifications are right. The person may hand on a failure that is gone, at the cost of what one fix pass reads to find that out. A merge is not touched.

A read then asks once more, and only where the kept answer holds a failed run at that head. That state is rare, so the calls page needs no new row, and `frame/design.md` A16 gains the exception. The change ran in the same clone.

```diff
diff --git a/apps/desktop/src/daemon/run-checks.ts b/apps/desktop/src/daemon/run-checks.ts
index e90e8a98..a183a6da 100644
--- a/apps/desktop/src/daemon/run-checks.ts
+++ b/apps/desktop/src/daemon/run-checks.ts
@@ -97,5 +97,9 @@ export class RunChecks {
    */
   async among<P extends Listed>(read: P): Promise<AmongRuns<P>> {
-    if (!owed(read)) return { read, ofRuns: [] };
+    if (!owed(read)) {
+      // A run that failed by the last answer may have been run again since, which no list of checks says.
+      if (read.state === "open" && this.last?.head !== read.head && this.kept.at(this.workItemId, read.head)?.some(({ state }) => state === "failed") === true) await this.asked(read.head);
+      return { read, ofRuns: [] };
+    }
     if (this.last?.head !== read.head) await this.asked(read.head);
     const ofRuns = this.last?.checks ?? [];
```

```text
frame/design.md A16, after "or one of which GitHub lists a check that runs or failed,": but for one whose last answer holds a run that failed at that head,
test/run-checks.test.ts: a failed run, then a listed check that failed and an answer that has the run passed: `kept.at(1, HEAD)` is `[]` and the calls are 2; and with no failed run kept, a listed check that failed asks nothing.
```

Where the orchestrator would rather not spend a call on it, the finding closes `deferred #2006` with a line in `gaps.md`.

```aicd
verdict: fixed edad4dabfce1c934467dbb8a7b0e55301fd6cfbf
answer: A read of an open pull request that lists a check that runs or failed asks for the runs once where the last answer at that head holds a run that failed, and a run that passed since then ends its event. The replaced line handled each list that owes no run by asking nothing: that stands for a merged or closed pull request, for another head and for an answer with no failed run. `daemon-stay.md` names the added call, and the counts of its table stand, as `daemon-stay-calls.test.ts` shows. `run-checks.test.ts` holds the calls, and `watch-run-checks.test.ts` the events the daemon stores, red with the added call taken out. One break survived, a read that asks twice while the run goes on failing, and got its case at `3fa9e2ee2`. `daemon-pull-request.ts` has no line more. `frame/design.md` A16 is the orchestrator's. Cases that drive another program: `watch-run-checks.test.ts` "has its event end": the list set at 255 stands on the stored failure shown at 254, the answer at 257 on both events shown at 256, the read at 259 on the one event left, shown at 258; none in `run-checks.test.ts`, functions called with values.
```

## Confirmations

```aicd
confirms: round-5#1
```
What holds: `head-runs.ts#counts` leaves out the runs GitHub leaves out, and `runsIn` applies it once the answer was judged whole, so the word, the three merges, the turn of a base and the wait for an unlisted check all share it (`apps/desktop/src/daemon/head-runs.ts:90`). Over GitHub's answers for the 235 public pull requests of round 5, 32 words change where 34 did, and each answer is the one the proposed change gave.

```aicd
confirms: round-5#2
```
What holds: `daemon-check-output.ts:59` hands the last answer of that head to `failuresAfter`, so the event, its `since` and its `taken` stand while a listed check runs or a call fails. With the answer left out of that call, "keeps its event while a check GitHub lists runs beside it" fails.

```aicd
confirms: round-5#3
```
What holds: `RunChecks.asked` takes the last answer of the same head where a call gives none, so the run that goes on reads as running and "Finished" is told once. `RunsKept` keys an answer by the work item and compares its head, so no other head's answer stands: with that comparison left out, two cases of `run-checks.test.ts` fail. A merge never takes a kept answer. The cases "is not said to have passed by one call" and "keeps its event while GitHub does not give the runs" passed in the run of finding 1's change, over the same code of that part. With `keepOpen` not called, the case that has an answer forgotten once the pull request merged fails.

What matched: whether the change does what the issue asks, for the merges. A merge of the three waits for an older run that still runs, is the person's where an older one failed beside another open pull request, and is the person's where the base changed after a run of the head was created.

What matched: whether what worked before still works. The ordinary merge makes the calls it made: the change of base comes with the reviews' answer, and the pull requests of a commit are asked only where an older run did not pass and nothing else holds. Of the 235 public heads, 21 hold such a run.

What matched: a merge held for good. Each hold of the person's names an act that ends it: a run made again, the other pull request closed, a new commit or a reopening. A hung older run is ended by its cancel, which its sentence names, and where another pull request stands there the cancelled run is then run again or the other closed. A head with no run for a pull request's event is not held by a change of base. The person's own "Merge" goes past each of them. The states that only a person's merge ends, more than 100 runs or 100 pull requests, and those a reopening ends, a base changed away and back, stand in `gaps.md`.

What matched: the order. A run that still runs comes before what asks the person, so nobody is called for a state that may end by itself, and the question to GitHub comes last. The base's tip is judged before the runs, so Owlery's own merge of the base into the branch, a new commit, ends a change of base with no hold.

What matched: the first look in the morning. The notification and the line say "A check the merge needs waits for you", and the view says the sentence: the workflow and what it concluded, the other pull request's number, and what to do.

What matched: the stored hold. The hold has the shape an older window draws, a read that fails keeps it, and a read whose runs let the merge go ends it. No part of the judgment stands in memory, so a daemon that starts again reaches the same one.

What matched: the release's merges. Both take `runsForMerge` through `delegatedMerge`, and a `base` hold stops the close at its head as a failed check does. A release's pull request that is closed stops the close with a sentence that asks to reopen it, and the close goes on once it is open.

What matched: the documents. Item 7 of `docs/aicd.md`, the rules it is linked from in `docs/architecture.md`, and the Korean editions say one thing and match the code, but for the sentence finding 1 adds. The changelog's entry on the merges does too.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line.

Cases that drive another program:
- `apps/desktop/test/watch-merge-runs.test.ts` "waits for an older run that still runs": the reads at 56 and 57 and the run's end at 58 stand on a judged read, shown reached by `firstRead` at 55; the read at 61 stands on the merge, shown reached at 60
- the same file, "is the person's while a pull request of another branch": the answers set at 70 and 71 stand on a judged read, shown reached at 69; the reads at 73 to 75 and the way on at 76 stand on answered `readLists`, shown reached by `readAgain`; the end stands on the merge, shown reached at 78
- the same file, "goes in at its first read, with one call more": the read at 84 stands on the merge, shown reached at 83
- the same file, "goes in nowhere while GitHub does not say": the read at 93 and the acts at 94 to 96 stand on the stored sentence, shown reached at 92; the socket's close at 99 stands on the wait for the merge, shown reached at 98; the read at 104 stands on two reads that asked, shown reached at 102, and the span at 103 is one an exit must not come in; the end stands on the store, shown reached at 106
- the same file, "is the person's where the base was changed": the read at 114 and the answer at 115 stand on a judged read, shown reached at 112; the reads at 116 and 117 and the answer at 118 stand on an answered `readLists`, shown reached at 116; the read at 121 stands on the merge, shown reached at 120
- `apps/desktop/test/watch-run-checks.test.ts` "is not said to have passed by one call": the leaving at 113 and the failed answer at 114 stand on the stored run, shown reached at 112; the read at 116 stands on further reads, shown reached at 115; the read at 119 stands on the exit, shown reached at 118
- the same file, "has what GitHub gave of its runs kept": the read at 126 and the answer at 127 stand on the stored run, shown reached at 124; the read at 129 stands on the kept answer gone, shown reached at 128
- the same file, "keeps its event while %s": the failed run at 237 stands on the stored run, shown reached at 235; the clock's step at 239 stands on the stored failure, shown reached at 238; the read at 243 stands on further reads and the word, shown reached at 241 and 242; the reads at 248 and 249 stand on further reads, the stored failure and the notice, shown reached at 245 to 247
- `apps/desktop/test/daemon-release-close.test.ts` "holds the release's merge as a stop at its head while another pull request": the answers at 455 and 456 stand on the sentence of a running check, shown reached at 452; the reads at 458 and 459 and the answer at 460 stand on the hold's sentence, shown reached at 457; the end stands on the closed release, shown reached at 461
- `apps/desktop/test/daemon-release-settle.test.ts` "holds the settle's merge as a stop at its head": the drop at 727 stands on the sentence of a running check, shown reached at 726; the reads at 729 and 730 and the answer at 731 stand on the hold's sentence, shown reached at 728; the end stands on the merge's sentence, shown reached at 732
- `apps/desktop/test/release-merge.test.ts` "judges the workflow runs as a work item's merge does": the read of the calls stands on the end of the awaited merge
- `apps/desktop/test/chain-pull-request-merge.test.ts` "merges, with no client connected, the cleared pull request": the read of every call stands on the merge's call, shown reached by the `until` on `merges`
- none in `apps/desktop/test/check-failures.test.ts`, `apps/desktop/test/head-runs.test.ts`, `apps/desktop/test/merge-reviews.test.ts`, `apps/desktop/test/merge-runs.test.ts`, `apps/desktop/test/pull-request-owed.test.ts`, `apps/desktop/test/release-close.test.ts`, `apps/desktop/test/release-settle.test.ts`, `apps/desktop/test/run-checks.test.ts`: functions called with values; `apps/desktop/test/chain-run.ts`, `apps/desktop/test/fixtures/sample-gh/gh`, `apps/desktop/test/release-settle-world.ts`, `apps/desktop/test/reviews-answer.ts`, `apps/desktop/test/watch-merge-cases.ts`: what a stand-in for `gh` answers

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` its added lines hand the reads this file holds to the runs' own modules, and no judgment of a run stands in it.

One subject: `apps/desktop/test/daemon-bring-up.test.ts` the changed case is one of the turn of a base, which is what the file's cases are about.

One subject: `apps/desktop/test/daemon-release-close.test.ts` the added case is a stop of a release's close at its head, beside the file's others.

One subject: `apps/desktop/test/daemon-release-settle.test.ts` the added case is a stop of the settle's merge at its head, beside the file's others.

## Nits

| What differs | Location |
|---|---|
| H3 names two holds of the person's and "the sentence of A25 or A27". The build has a third, for a failed run of the repository's own branch behind a newer one of a fork's, and holds an older run that waits for an approval as one that did not pass. `trail/phases/phase-4.md` says both | `agentory/threads/1798580923-the-wait-on-checks-knows-every-check/frame/design.md:80` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Phase 3 on the real path | `gaps.md` `## Not verified` 4 | the orchestrator, by the agent it gave the run to |
| The full suite, the repository-wide lint and the typecheck of the gate | `gaps.md` `## Not verified` 5 to 7 | the orchestrator's broad gate |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_round6.test.ts`, Q1: `readMergeReviews`, `readRuns` and `runsForMerge` over one run from before a change of base, then the reopening | at the target: held as `base` before the reopening; two seconds after it, with no new run listed, the merge goes. With the change of finding 1: it waits then, and goes where a run created since is listed, a minute after the reopening, and where the head has a push's run alone |
| the same run, Q2: a run `package` that could not start, then a listed check `unit` that failed while `package` passed when run again | at the target: the events `unit` and `package`, one call. With the change of finding 3: `unit` alone, two calls |
| `node test_tmp_lag.mjs`: the time from the last reopening of a pull request to GitHub's first run for a pull request's event, over recent pull requests of six repositories | 31 reopened heads. Five had their first run 3 or 4 seconds after it, a sixth in the second before it, and the last of each reopening came 6 seconds after it at the latest. Five of nine heads with runs from before had none within five minutes after: two in conflict with their base, two mergeable ones whose workflows did not answer, one not looked up |
| `node test_tmp_world6.mjs`: `runChecksOf` and `readRuns` of the target over the answers of round 5 for 235 public pull requests | 32 changed words, no difference from round 5's proposed change; 21 heads with an older run that did not pass |
| break: a base's change held only where every run was created before it; `node scripts/test-in-electron.mjs test/merge-runs.test.ts test/head-runs.test.ts` | green: `Tests 35 passed (35)`, finding 2 |
| break: an older run that still runs let go on to the questions after it; `node scripts/test-in-electron.mjs test/merge-runs.test.ts` | red: `Tests 1 failed \| 11 passed (12)`, the case of A24 |
| break: a kept answer given for any head; `node scripts/test-in-electron.mjs test/run-checks.test.ts` | red: `Tests 2 failed \| 8 passed (10)` |
| break: no kept answer is forgotten, and none is handed to the events; `node scripts/test-in-electron.mjs test/watch-run-checks.test.ts` | red: `Tests 2 failed \| 17 passed (19)`, the case of the answer forgotten at a merge and the one of the event kept while a listed check runs |
| the changes of findings 1 and 3 in a clone, `node scripts/test-in-electron.mjs test/watch-merge-runs.test.ts test/daemon-release-settle.test.ts test/daemon-release-close.test.ts test/watch-run-checks.test.ts test/merge-runs.test.ts test/merge-reviews.test.ts test/run-checks.test.ts test/release-merge.test.ts -t "#2128\|gives\|keeps\|holds"` | exit 1, `Tests 1 failed \| 93 passed \| 49 skipped (143)`: the case that compares a page of the reviews whole, which now has `reopenedAt` |
| `node scripts/documents-check.mjs`; `node scripts/file-sizes-notice.mjs --grew origin/release/next` | exit 0; exit 0, the four files of the `One subject:` lines |
