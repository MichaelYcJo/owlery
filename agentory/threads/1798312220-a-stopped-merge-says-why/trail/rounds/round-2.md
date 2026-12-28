# Review round 2: 1798312220-a-stopped-merge-says-why

```aicd
target: faee2d12b, fixes 15e0d0994..6665400c6
```

## Findings

### 1. A check that asks for something other than an approval, such as a sign-off, sends the person to an approval that does not exist, and is told twice

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/chain/pull-request.ts:251`, `apps/desktop/src/daemon/pull-request-checks.ts:65`, `apps/desktop/src/shared/protocol-github.ts:5`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_r2d.test.ts`, its case D2, and `node scripts/test-in-electron.mjs test/test_tmp_r2l.test.ts`, its lines L1 and L5, probes of the clone; read GitHub's documentation page "About status checks", its table of conclusions, and the source of the app that posts the check `DCO`
regression: round-1#7
recurs: round-1#7
```

Why it matters: the unit is the rule on `PullRequestCheck.approval`, which `mergeOwed` reads. The fix pass added both. H1's row `check` says that GitHub gives `action_required` to a check run that waits for a person's approval. The fix built that sentence, and the defect comes from it. The sentence holds of a workflow run and not of a check run.

GitHub's documentation says of the conclusion: "The check run provided required actions upon its completion." The app that posted the check has judged the head and asks for an act of its own choosing. The widely used app that posts the check `DCO` gives that conclusion where a commit lacks its sign-off.

For that check the pull request now says: "The check DCO has not judged the pull request's head, since GitHub waits for an approval of it, so Owlery does not merge the pull request until it has passed there. Give that approval on GitHub, and Owlery judges the merge again." The check has judged it, GitHub waits for no approval, and there is none to give. At `15e0d0994` the same check read "The check DCO failed on the pull request's head, so Owlery does not merge it until that check passes.", which is true.

The person's wait stood before the fix too. A check run with this conclusion reads as failed, so the line waits as `check`, and the notification says "Check failed: DCO". Now the same read raises a second notification, "A check the merge needs waits for you" (L5).

The mark on the check run gives nothing that the failed check did not. Taking it out leaves the workflow run of `head-runs.ts`, which is the case round 1 named. The frame, `gaps.md` and the changelog then lose the check run as well, in the texts below.

```ts
// chain/pull-request.ts#mergeOwed: these three lines go, with the clause "and a workflow or a check GitHub waits for an approval of, which comes before what the other checks say" of its docstring.
// Before what the checks say, since a check that waits for an approval fails or holds each of them.
const asked = pullRequest.list.find(({ approval }) => approval !== undefined);
if (asked !== undefined) return held(approvalSays(asked.approval === "" ? `The check ${asked.name}` : `The workflow ${asked.approval ?? ""}`), "check");

// pull-request-checks.ts#checkOf, as before the fix:
return { name: entry.name, state: entry.status !== "COMPLETED" ? "pending" : (CONCLUDED[String(entry.conclusion)] ?? "failed"), link: textOr(entry.detailsUrl), ...startOf(entry) };

// PullRequestCheck.approval goes with its sentence in protocol-github.ts, and from isCheck and pullRequestOf in github.ts and PULL_REQUEST_FIELDS in repositories.ts.
// The case of pull-request-checks.test.ts:33 and that of pull-request-owed.test.ts:221 go.
// PersonHold's docstring: "GitHub waits for a person's approval of a workflow run of the head"

// changelog.md:16:   - GitHub waits for an approval of a workflow
// gaps.md:51, in place of the row: - **A check that asks the person for an act on GitHub, such as a sign-off, reads as a failed check, as before this work.** GitHub gives it the conclusion `action_required`, and does not say what it asks.
// frame/design.md H1: the sentence on `PullRequestCheck.approval` goes. Its row `check`: "GitHub waits for a person's approval of a workflow run of the head, which it gives as `action_required`"
```

```aicd
verdict: fixed b1945ee6f
answer: as the paste-ready fix has it: `PullRequestCheck.approval` is gone from the type, the read of the checks, the store and `mergeOwed`, and `approvalSays` takes the workflow's name alone. The class is the approval's paths. Into it: the status or the conclusion `action_required` of a workflow run, held by `apps/desktop/test/head-runs.test.ts` "holds as the person's a run that waits for an approval"; the asks while a check runs or is not listed, by `apps/desktop/test/merge-holds.test.ts` and `apps/desktop/test/watch-merge-persons.test.ts` "is the person's where the check inspection" (two cases); and the read of the runs once every check passed, by the first of those files. Out of it, a check run with that conclusion reads as the failed check it is and names no approval, held by the new case of `apps/desktop/test/pull-request-owed.test.ts` "says of a check that asks for an act on GitHub", red on the code before the fix. H1, *Scope* item 1, the changelog and `gaps.md` lose the check run, and *Judgments of the run* says so. No phase record speaks of a check run that waits for an approval. Cases that drive another program: none in `apps/desktop/test/pull-request-owed.test.ts`, `apps/desktop/test/pull-request-checks.test.ts`: judgments of values
location: `apps/desktop/src/daemon/chain/pull-request.ts`, `apps/desktop/src/daemon/pull-request-checks.ts`, `apps/desktop/src/shared/protocol-github.ts`
```

### 2. A merge that waits for an approval leaves "Needs you" at a read that could not read the runs, though the approval is still owed

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/merge-holds.ts:111`, `apps/desktop/src/daemon/daemon-pull-request.ts:724`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_r2d.test.ts`, its case D1, a probe of the clone
regression: round-1#7
recurs: round-1#3
```

Why it matters: the unit is `Approvals.waits`, which `mergeRead` asks while a check runs. The fix pass added it. S9 says that a hold the last read to come through set stays set, but for one that ended since. The fix gives null both where no run waits for an approval and where the runs did not read, so the hold is dropped at the second.

The probe let `action_required` stand on the first read, and the line waited for the person. Then the read of the runs gave no answer that reads. The line went to "Working" with "A check on the pull request's head still runs", and the next read that came through put the hold back. No second notification comes, since the key is the same. Where the runs fail for good, as with a login that may not read them, the line stays "Working" for as long as a check runs, and that check may be the one the approval holds. `UnlistedChecks.waits` treats the same failure the other way: a wait that stood stands on.

The fix below was tried in the clone. The probe then keeps the hold through the failed read, and the typecheck names only the two calls of `merge-holds.test.ts`, which need the new argument.

```ts
// head-runs.ts
/** What the sentence of a run that waits for an approval holds, by which a later read that failed tells that hold from another on a check. */
export const APPROVAL_SAYS = "since GitHub waits for an approval of it";
// and approvalSays reads `... has not judged the pull request's head, ${APPROVAL_SAYS}, so Owlery ...`

// merge-holds.ts, Approvals. `stood` is the sentence of the hold `check` the store keeps at this head, or null.
async waits(workItemId: number, read: GhRead, head: string, at: string | null, stood: string | null): Promise<string | null> {
  if (at !== null && this.none.get(workItemId) === at) return null;
  const runs = await readHeadRuns(read, head);
  if (!runs.ended && runs.approval === true) return runs.why;
  // A read that did not say ends no wait that stood.
  if (!runs.ended && runs.reason === "unread") return stood?.includes(APPROVAL_SAYS) === true ? heldBefore(stood) : null;
  if (at !== null) this.none.set(workItemId, at);
  return null;
}

// daemon-pull-request.ts#mergeRead, heldBy
const before = stored?.url === read.url && stored.personHold === "check" && stored.head === viewed.head ? (stored.held ?? null) : null;
const approval = running === true || unlisted !== undefined ? await this.approvals.waits(item.id, ghRead, viewed.head, unlisted === undefined ? asksAt(viewed.head, viewed) : null, running === true ? before : null) : null;
if (approval !== null) return judgedAs(withHold(read, { why: approval, personHold: "check", heldForPerson: true }));
const stood = before?.startsWith(why) === true;
```

```aicd
verdict: fixed b1945ee6f
answer: the fix of the record, with one difference and one addition. `mergeRead` gives the stored hold for a check that is not listed too, where the record's fix gave null, since the hold would else leave and come back within the rest wait there as well. An approval found forgets the checks that had none, since the list can come back to them. The class is each way out of `Approvals.waits`: a run found, none found, the read not asked at checks that had none, and a read that did not say with an approval stored, with another hold on a check stored and with nothing stored, each held in `apps/desktop/test/merge-holds.test.ts` "whether a workflow of the head waits for an approval", and the read that did not say on a daemon by the two cases below. Four mutants of `waits` and the one on the daemon are red. Cases that drive another program: `apps/desktop/test/watch-merge-persons.test.ts` "is the person's where the check inspection" (two cases): the hold stands on the first read, shown reached by the wait at line 129; the hold through the failed read stands on a whole read, shown reached by the answer at line 133; the hold gone stands on another, shown reached by the answer at line 136; the merge stands on the wait at line 140; none in `apps/desktop/test/merge-holds.test.ts`: answers of a read from values
location: `apps/desktop/src/daemon/merge-holds.ts`, `apps/desktop/src/daemon/daemon-pull-request.ts`, `apps/desktop/src/daemon/head-runs.ts`
```

### 3. A hook whose first line holds a time tells the person of the same refused commit at every try

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/shared/merge-left.ts:62`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_r2d.test.ts`, its case D3, and `node scripts/test-in-electron.mjs test/test_tmp_r2l.test.ts`, its line L2, probes of the clone
regression: round-1#2
```

Why it matters: the unit is the row `route` of `HOLDS`, which the fix pass added with `each`. S7 says that the person is told once, and again only for another reason. The fix takes the whole sentence for the reason, and the sentence carries the first line of what the hook printed. The defect comes from that line: it can hold a time, a count or a duration that differs at each try though the reason does not.

A secret scanner run as a hook prints "1:22PM INF 1 commits scanned" as its first line. The probe gave a hook such a line. Three tries raised three notifications of "Your change of the route was not committed". Owlery tries again after 1, 2, 4, 8 minutes and so on to an hour, so the person is told each hour for as long as the change stands. No other hold uses `each`, so no other is told while it only goes on.

The fix below was tried in the clone: four lists with four times raise one notification, and the cases of `merge-left.test.ts` pass. A line whose words change is still another reason.

```ts
// merge-left.ts, HOLDS. The case to add: two refusals whose first lines differ in digits alone raise one notification.
// The digits are left out, since a hook's line can hold a time or a count that each try gives anew.
route: { says: "Your change of the route was not committed", standing: true, each: true, apart: (_, held) => held?.replace(/\d+/gu, "0") ?? null },
```

```aicd
verdict: fixed 68ed61f88
answer: what tells two refusals apart is the route the person chose, which the lists hold, and no word of the hook's. So `each` of `HOLDS` goes, with what stood for it alone. A try refused for another reason under the same choice is told no second time, and the line and the pull request say the newest reason. `gaps.md`, the changelog, S7 and H1 say so. The case of `merge-left.test.ts` that held another reason told again is replaced by one with three times and another reason under one choice, and another choice told again. Taking the hold's words back as the key, or no key at all, is red. Cases that drive another program: `apps/desktop/test/watch-merge-waits.test.ts` "is told by the daemon once": the closed window stands on a whole read, shown reached by the answer at line 140 and the end of the connection at line 141; the notice stands on the program's run, shown reached by the wait at line 143; each further word stands on two runs of the hook, shown reached by the wait at line 148, and the absence at line 149 measures time on purpose; the second daemon's window stands on its lists, shown reached by the wait at line 158, and its end on a whole read, shown reached by the answer at line 160 and the end of the connection at line 161; the further words after it stand on two runs of the hook, shown reached by the wait at line 148; none in `apps/desktop/test/merge-left.test.ts`: lists from values
location: `apps/desktop/src/shared/merge-left.ts`
```

### 4. Each start of the daemon tells the person again of a change of the route it told them of before

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/merge-waits.ts:85`, `apps/desktop/src/daemon/route-change.ts:296`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_r2e.test.ts`, its case D6, a probe of the clone
regression: round-1#2
recurs: round-1#2
```

Why it matters: the unit is `waitShown`, where the fix pass added the hold `route`. S3 says that a person told of a hold is not told again where the daemon starts again. The fix keeps `route` out of the store, since a try gives it, and the frame's H2 says so too. The defect comes from there: the failed tries stand in memory alone (`RouteUses.routeTries`), so the first lists of a daemon that starts say "Owlery makes that commit itself", and the first pass over the words three seconds later finds the hold anew.

The probe refused a change with one hook of one constant line, and then started two daemons after each other with the daemon's own pass of three seconds. Each raised "Your change of the route was not committed". Every other hold of H1 stands in the store, so the first lists hold it and nothing is told. The daemon ends about a minute after the last agent where no window is connected, so this comes at each start of Owlery until the change is committed.

`gaps.md` *What was told is not written to disk* does not cover it: that row takes the holds a daemon finds stored as told, and this one is not stored.

The fix keeps the last refusal beside the change it refused, so the first lists carry `route` with its reason, and it ends with the change. It was not run.

```ts
// repositories.ts
export interface RouteChange {
  grounds: string;
  at: number;
  /** Why the last try of its commit was refused, as the lists carry it, so a daemon that starts again says it before its own first try. */
  refused?: string;
}
const ROUTE_CHANGE_FIELDS: Known<RouteChange> = { grounds: true, at: true, refused: true };
// isRouteChange: && (value.refused === undefined || typeof value.refused === "string")

/** Keeps why the last try to commit the change made at `at` was refused, and writes the store where it is another reason than the one kept. */
routeRefused(id: number, at: number, why: string): void {
  const change = this.workItem(id)?.item.routeChange;
  if (change?.at !== at || change.refused === why) return;
  change.refused = why;
  this.write();
}

// daemon-route.ts#routeCommitted, `failed`, after this.routeTries.set(...):
this.store.routeRefused(id, change.at, this.routeTries.get(id)?.why ?? said);

// route-change.ts#routeOwed, its last line:
return owedWaits("route", runs(), tried) ?? (item.routeChange.refused === undefined ? null : { waits: "retry", why: item.routeChange.refused });

// The case to add, in watch-merge-waits.test.ts beside "is told by the daemon again": a daemon that starts again over the same hook tells nothing.
```

```aicd
verdict: fixed 68ed61f88
answer: every other hold stands in the store, so the first lists of a daemon carry it and its notices take it as told. `route` goes the same way: the store keeps why the last try was refused with the change it refused (`RouteChange.refused`, `RepositoryStore#routeRefused`), and `routeOwed` reads the reason there and no more from the tries in memory, so it has one source. No store of what was told arises. The sentence of round 1's close of its finding 2 that the hold is told again for another reason is no longer true, and that close stays as it was written. The tries keep the time of the next one alone. The class is each path into and out of the hold: a refused try, held by "is the person's while a hook refuses the commit" and by `apps/desktop/test/route-change.test.ts`; the start of a daemon, by "is told by the daemon once"; the wait of a chain or a session before it, by `route-change.test.ts` and `apps/desktop/test/merge-waits.test.ts`; `folder` and `branch` before it, by "is the folder's where that is gone" and `merge-waits.test.ts`; a commit that ends it, by the first case; a new choice that ends it, a try that ended after a later choice and a store of an earlier build, by `apps/desktop/test/repositories.test.ts` "keeps the person's change in the work item's view as its route". A mutant that wrote the store at the same words again survived and is closed by a count of the writes there. Beside the findings, commit 651864652 brings the holds in line with #1937, which *Judgments of the run* states, so the case that `trail/phases/phase-2.md` calls "names the branch that was renamed with git" is no longer there. Cases that drive another program: `apps/desktop/test/watch-merge-waits.test.ts` "is told by the daemon once", as under finding 3; the same file, "names the branch that is gone": the branch goes on the first read, shown reached by the wait at line 189; the sentence stands on a read, shown reached by the wait at line 195; the end of the session stands on its message, shown reached by the wait at line 198; the hold stands on a read, shown reached by the wait at line 200; the merge stands on the wait at line 205; the same file, "follows a branch renamed with git": the rename stands on the first read, shown reached by the wait at line 211; the sentence stands on a read while the hook holds the commit, shown reached by the wait at line 220; the refusal stands on the lists, shown reached by the wait at line 223, and the records' sentence on a read after it, shown reached by the wait at line 225; `apps/desktop/test/watch-merge-unread.test.ts` "follows a branch renamed while the reads fail": the failing `gh` stands on the stored hold, shown reached by the wait at line 193; the closed window stands on two further reads, shown reached by the waits of `reads` at line 195; each rename stands on a read that waits at GitHub, shown reached by the wait at line 203; the hold gone stands on a read before the hour, shown reached by the wait at line 213; each hour stands on its reads, shown reached by the wait at line 221; `apps/desktop/test/daemon-branch-follow.test.ts` "is followed by the watch of a merge given to Owlery": its one changed line is the sentence it awaits at line 299; none in `apps/desktop/test/repositories.test.ts`, `apps/desktop/test/route-change.test.ts`: a store in a folder of the case's own and values
location: `apps/desktop/src/daemon/route-change.ts`, `apps/desktop/src/daemon/daemon-route.ts`, `apps/desktop/src/daemon/repositories.ts`
```

### 5. After an hour of failed reads the pull request says Owlery does not know whether GitHub merged it, where the last read found it open

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/pull-request-watch.ts:408`, `apps/desktop/src/daemon/pull-request-watch.ts:437`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_r2d.test.ts`, its case D5, and `node scripts/test-in-electron.mjs test/test_tmp_r2l.test.ts`, its line L3, probes of the clone
regression: round-1#4
recurs: round-1#4
```

Why it matters: the unit is the second sentence of `unreadHourSays`, which the fix pass added. S21 says that where the reads fail after Owlery asked GitHub for the merge, the view says it does not know whether GitHub made it. The fix gives that sentence for each failed read of the hour. The defect comes from the reads that fail for something else after the pull request itself was read.

A failed read with a reason of its own (`why`) is one whose `gh pr view` came through. The probe let a merge's end stay unread for an hour, and then let `gh pr view` give the pull request open while `gh repo view` failed. The view said "Owlery could not read the pull request, whose merge it asked GitHub for. Owlery does not know whether GitHub merged the pull request.", beside a pull request it had just read open. Both sentences are false there.

The fix below was tried in the clone. The probe then says that the pull request was found open, and the one case that fails is `pull-request-watch.test.ts:515`, which holds the false sentence for a reason of its own.

```ts
// merge-end.ts
/** What the hour says of such a merge where the pull request was read, and open, and another read failed. */
export const ASKED_OPEN_SAYS = "Owlery asked GitHub to merge the pull request, which its last read found still open";
export const askedBefore = (held: string): boolean => held.startsWith(TOOK_SAYS) || held.includes(UNKNOWN_SAYS) || held.includes(ASKED_OPEN_SAYS);

// pull-request-watch.ts#unreadHourSays, before `if (asked) return`:
if (asked && why !== null) return `For ${span} Owlery could not read what the merge needs. ${ASKED_OPEN_SAYS}.${words} Owlery goes on reading. Look at the pull request on GitHub, and where the reads fail for something on this Mac, such as GitHub's CLI being signed out, put that right.`;

// pull-request-watch.test.ts:515
expect(unreadHourSays(5, 5 + 3_600_000, WHY, true)).toBe(`For an hour Owlery could not read what the merge needs. ${ASKED_OPEN_SAYS}. ${WHY} Owlery goes on reading. Look at the pull request on GitHub, and where the reads fail for something on this Mac, such as GitHub's CLI being signed out, put that right.`);
```

```aicd
verdict: fixed 40ddad175
answer: the sentence of the record, but for a failed read with words of its own that is the read after the call itself. That one leaves the end unknown, so the hour says its words and not that the pull request was found open, also where the hour began before the call and the stored hold says nothing of it. The class is each path into the hour after an asked merge: a merge GitHub took, one whose end no read gave, a later hour of either, a pull request read open while another read failed, and the read after the call. They are held by the two cases of `apps/desktop/test/pull-request-watch.test.ts` that open "says after the hour" and by `apps/desktop/test/merge-end.test.ts` "tells the holds that follow a merge Owlery asked for", and on a daemon by `apps/desktop/test/watch-merge-unread.test.ts` "says after the hour that Owlery asked for a merge", which this pass did not change. Four mutants are red. One path stays as it was, and `gaps.md` names it: where another read failed first, its sentence stands in place of the one that GitHub took the merge. Cases that drive another program: none in `apps/desktop/test/pull-request-watch.test.ts`, `apps/desktop/test/merge-end.test.ts`: judgments of values
location: `apps/desktop/src/daemon/pull-request-watch.ts`, `apps/desktop/src/daemon/merge-end.ts`
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: P1 run again gives `unread` in the store and in the lists after the decision was read, with `gh pr view` failing and with `gh repo view` failing, and the line waits. The departure is right. The lists judge the worktree's record and the merge judges the record at the branch's head (`merge-holds.ts:87`), so the lists' judgment would have ended a hold the head alone holds. `endedHere` ends `folder`, `branch`, `head`, the unnamed base and the three holds on the record, and none that GitHub alone ends. A heavy decision that comes after the read one keeps the hold, since `record` asks for any of them. A read here that fails leaves the hold.

```aicd
confirms: round-1#2
```
What holds: P3 run again gives `route` with the hook's words over a draft, and `folder` once the folder is gone, with the line waiting in both. The chain's wait comes before it, a session that holds the commit gives the wait that ends by itself, and a route that no longer gives Owlery the merge leaves the stored hold (`merge-waits.ts:78`). A build that does not know `route` leaves it out of the line's words and of the notification, as it does each unknown value (`merge-left.ts#mergeLeftSays`). Findings 3 and 4 stand on how it is told.

```aicd
confirms: round-1#3
```
What holds: P2 run again ends the request for changes that dana took back while the runs do not read, and the hour follows. The two further places are of the same root and right. `into`, `draft`, `head` and `several` each come after `facts` and before the checks in `mergeOwed`, so a read that had the facts and failed at a check has passed them. `check` ends only where every run ended and passed and no check is unlisted, which is what the hold waits for.

```aicd
confirms: round-1#4
```
What holds: P4 run again says after the hour that Owlery asked GitHub for the merge and does not know whether it was made, and Owlery asked once. Finding 5 stands on a read that did come through for the pull request.

```aicd
confirms: round-1#5
```
What holds: `NEXT_READ_SAYS` reads "Owlery judges the merge of the pull request at its next read.", and the lists carry it both before a first read and after a hold on the record ended.

```aicd
confirms: round-1#6
```
What holds: the changelog's sentences stand as round 1 gave them, extended to the change of the route and the hour. The holds they name as told once, whatever the commit, are the ones `HOLDS` marks standing. Finding 1 changes one of its lines, and finding 4 breaks "You are told of a reason once" for the change of the route alone.

```aicd
confirms: round-1#7
```
What holds: a workflow run whose status or conclusion is `action_required` is the person's, before one that runs and one that failed, while a check runs, while a check is not listed and once every check passed. `waiting` stays a run that ends by itself, with its row of *Cases left out*. Findings 1 and 2 stand on what the fix added beside it.

```aicd
confirms: round-1#8
```
What holds: with the branch's read slowed by 4 s, as round 1 slowed it, the case passes.

What matched: each sentence that either side of the merge `faee2d12b` added to `docs/product.md`, `docs/architecture.md`, `docs/testing.md` and their Korean editions stands in the merged file, none that either side removed came back, and the merge wrote none of its own. In `notices.ts` and `daemon-work-items.ts` each line of both sides stands.

What matched: `paneAtWork` meets this work's lines without a contradiction. A pane whose session ended its turn beside an agent that still works gives row 14, so the line works and the hold of row 17 waits below it, as beside a session that works. The notification of the hold does not read the line, so it is still told once. `standsStill` and the wait for the route's commit read the same agent through `works`, so neither calls the person while it runs.

What matched: the runs of a head are asked for once while a check runs and the checks stand unchanged, and at each read where a check is not listed, which is the rest wait of five minutes (D4). A run that begins to wait for an approval while the listed checks stand is met at the next change of a check, or once every check has passed. The person waits that long, and `gaps.md` says so.

What matched: the breaks of the units the fix added were each seen, as *Probes* lists.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` holds the watch over a work item's pull request, and the lines the fix pass added wire the two new units of `merge-holds.ts` into its reads.

One subject: `apps/desktop/src/daemon/github.ts` holds the calls of the person's `gh` and the shape of a stored pull request, and the fix pass added one field to that shape.

One subject: `apps/desktop/src/daemon/repositories.ts` holds the store of repositories and work items, and the fix pass added that field's name.

The lines of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, each judged:

- `agent-state.test.ts` "is waiting after a permission request" beside two cases of `chain-store.test.ts` stands: the three share the shape of two expected values and hold other units, and this work changed one line of another case of `chain-store.test.ts` alone.
- `base-again.test.ts` "holds the merge, with gh's own words" beside `base-tip.test.ts` and beside `head-runs.test.ts` stands: the three hold three reads of GitHub, as round 1 found.

Cases that drive another program:

- `apps/desktop/test/watch-merge-unread.test.ts` "makes the hour of a merge the person ended the hold of" (two cases): the record's file stands on the first read, shown reached by the wait at line 162; the failing `gh` stands on the lists' hold, shown reached by the wait at line 166; the act stands on two failed reads, shown reached by the waits of `reads` at line 168; the closed window stands on the lists without the hold, shown reached by the wait at line 171; the hour stands on its reads, shown reached by the waits of `unread` at line 173; the notice stands on the program's run, shown reached by the wait at line 175; the hour gone stands on a read, shown reached by the wait at line 180
- `apps/desktop/test/watch-merge-unread.test.ts` "lets a request for changes go": the failing runs stand on the stored request, shown reached by the wait at line 187; the kept request stands on two further reads, shown reached by the waits of `reads` at line 190; the hour stands on its reads, shown reached by the waits of `unread` at line 193; the merge stands on the wait at line 196
- `apps/desktop/test/watch-merge-unread.test.ts` "says after the hour that Owlery asked for a merge": the hour stands on the read after the call, shown reached by the wait at line 201, and on its reads, shown reached by the waits at line 202; the merged pull request stands on a read, shown reached by the wait at line 206
- `apps/desktop/test/watch-merge-unread.test.ts` "leaves a draft's hold in its place": the second work item's hour stands on its reads, shown reached by the waits of `reads` and the wait on the hour after them; "tells of each work item whose reads failed" and "makes the hour of a git that fails" changed their limit alone
- `apps/desktop/test/watch-merge-waits.test.ts` "is the person's while a hook refuses the commit": the change stands on the first read, shown reached by the wait at line 84; the hold stands on a refused try, shown reached by the wait at line 101; the stored sentence stands on a read that met the change at rest, shown reached by the waits at lines 108 and 109; the commit's subject stands on the commit, shown reached by the wait at line 115
- `apps/desktop/test/watch-merge-waits.test.ts` "is told by the daemon again": the closed window stands on the first refusal and a whole read, shown reached by the waits at lines 124 and 126; the notice stands on the program's run, shown reached by the wait at line 131; the further try stands on the hook's run, shown reached by the wait at line 133; the absence at line 134 measures time on purpose
- `apps/desktop/test/watch-merge-waits.test.ts` "is the folder's where that is gone": the moved folder stands on the first refusal, shown reached by the wait at line 140; the hold `folder` stands on a read, shown reached by the wait at line 144; the hold `route` stands on a further try, shown reached by the wait at line 148
- `apps/desktop/test/watch-merge-persons.test.ts` "is the person's where the check inspection" (two cases): the hold stands on the first read, shown reached by the wait at line 129; the hold gone stands on a whole read, shown reached by the answer at line 133; the merge stands on the wait at line 137
- `apps/desktop/test/watch-merge-persons.test.ts` "is the person's where GitHub does not list it": its changed lines name the helper of the runs' answer, and its values stand on whole reads, shown reached by the answers to `readLists`
- `apps/desktop/test/daemon-bring-up.test.ts` "frees the turn at the read that finds no name on GitHub for the holder's base": the freed turn stands on the other's merge, shown reached by the wait at line 751; the hold and the state `lapsed` stand on two reads beside each other, shown reached by the wait at line 760 that names both
- none in `apps/desktop/test/head-runs.test.ts`, `apps/desktop/test/merge-end.test.ts`, `apps/desktop/test/merge-holds.test.ts`, `apps/desktop/test/merge-left.test.ts`, `apps/desktop/test/merge-waits.test.ts`, `apps/desktop/test/pull-request-checks.test.ts`, `apps/desktop/test/pull-request-owed.test.ts`, `apps/desktop/test/pull-request-watch.test.ts`: judgments of values; `apps/desktop/test/watch-merge.test.ts`: an import; `apps/desktop/test/watch-merge-cases.ts`: an answer of the reviews that moved here; `apps/desktop/test/notices.test.ts`, `apps/desktop/test/line-state.test.ts`: lists from values, whose imports the merge joined

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| What GitHub itself gives for a workflow run that waits for an approval, whose status and conclusion the cases take from a stand-in | `apps/desktop/src/daemon/head-runs.ts` | the orchestrator, at a repository that asks for such an approval |

## Probes

Each command runs in `apps/desktop` of a clone at the target. A file `test_tmp_*` is this round's own or round 1's, prints what it read and stays in the clone.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_merge.test.ts` | Round 1's probes again. P1: the store and the lists hold `unread` after the decision was read, with either call failing. P2: the request for changes is gone and the hour stands in its place. P3: `route` with the hook's words, then `folder` once the folder is gone. P4: the hour says that Owlery asked for the merge and does not know its end. P5: a commit of code over a draft reads lapsed with no hold of the line. |
| `node scripts/test-in-electron.mjs test/test_tmp_runs.test.ts` | a run of the status `action_required` reads as one that waits for an approval, and one of the status `waiting` as one that runs |
| `node scripts/test-in-electron.mjs test/test_tmp_r2l.test.ts` | L1: a check `DCO` with `ACTION_REQUIRED` and no workflow reads as one GitHub waits for an approval of, and with `FAILURE` as failed. L2: four refusals whose first lines hold four times, two of them the same, raise three notifications. L3: the hour after an asked merge says that the pull request was not read, over a read that gave it open. L4: a refused change of the route beside a request for changes gives the line `changes` and the notification of `route`. L5: a check with that conclusion raises "Check failed: DCO" and "A check the merge needs waits for you", and without the hold the first alone. |
| `node scripts/test-in-electron.mjs test/test_tmp_r2d.test.ts` | 5 cases ran. D1: a hold on an approval goes at a read whose runs give no JSON, the line reads "Working", and the next read puts it back. D2: L1's sentence on a daemon. D3: a hook whose first line holds a changing time raises one notification for each of three tries. D4: the runs asked for once over four reads while a check runs, and once at each read while a check is not listed. D5: L3's sentence on a daemon, with the pull request open and `failure` null. |
| `node scripts/test-in-electron.mjs test/test_tmp_r2e.test.ts` | D6: after one daemon found a change of the route refused, each of two further daemons raised "Your change of the route was not committed" once, for the same hook and the same words |
| `agentic mutate src/daemon/merge-holds.ts <3 --replace pairs>` over `merge-holds` | 3 mutants, 3 red: the runs asked for at each read, a failed read kept as one with no such run, and a hold on the record that always ended |
| `agentic mutate src/daemon/pull-request-watch.ts <4 --replace pairs>` over `pull-request-watch` | 4 mutants, 4 red: `check` ended beside an unlisted check, the repository's facts that end nothing, a hold on the record taken out within the hour, and an hour that forgets the merge asked for |
| `agentic mutate src/shared/merge-left.ts --replace "each === true ? key" "false ? key"` over `merge-left` | 1 mutant, red |
| `agentic mutate src/daemon/daemon-reads.ts --replace <the first line of readBranch, followed by a wait of 4 s for the first work item> --tests "node scripts/test-in-electron.mjs test/daemon-bring-up.test.ts -t 'finds no name on GitHub for the holder'"` | The case passes with the branch's read slowed, which is what round 1's finding 8 asked for |
| the fixes of findings 2, 3 and 5 written into the clone, then `npx --no-install tsc --noEmit`, `test_tmp_r2l`, `merge-left`, `merge-end`, `pull-request-watch`, `citations` and the cases D1 and D5 | the typecheck names the two calls of `merge-holds.test.ts` that lack the new argument; 130 cases pass and one fails, the sentence of `pull-request-watch.test.ts:515`; D1 keeps its hold, L2 raises one notification, and L3 and D5 say that the pull request was found open |
