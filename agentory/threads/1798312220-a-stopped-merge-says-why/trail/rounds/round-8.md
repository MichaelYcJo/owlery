# Review round 8: 1798312220-a-stopped-merge-says-why

```aicd
target: 6897cda40534346ef9f0b9be08f2663e2845595d against 635f750b05d690e4adb4774ba6bf14b5dedb311d
```

## Findings

### 1. A release that Owlery has begun to close stops for the person with nobody told, where its last work item was archived or a pull request is open into its branch

```aicd
severity: must
kind: frame gap
location: `apps/desktop/src/daemon/release-close.ts:98`, `apps/desktop/src/daemon/release-close.ts:101`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_r8.test.ts`, its cases P1, P2 and P3, a probe of the clone
```

Why it matters: #2016 asks that a release whose merge stops tells the person once, and leaves out only a close that has opened no pull request yet. In these three the person gave Owlery the merge, a pull request of the close is open, the close says `heldForPerson`, and no stop is kept and no notification comes. The row in the dialog alone says it.

- P1: the release's pull request waits for its checks, and the person archives the merged work item, as one does with finished work. The close then says "No work item of this release is left that is not archived, so there is nothing to close." It stands so after the checks have passed, until the person restores the work item or merges the pull request.
- P2: a pull request of nobody's work item opens into the release's branch while the release's own is open.
- P3: a commit lands on the branch while the settle's pull request is open. The settle of the new tip waits until somebody closes the settle's earlier pull request, which Owlery opened and does not close.

The frame gives none of them a stop, on the ground that "each work item says its own hold". No work item says any of these. Before the close has opened a pull request the exception holds, and so it does for work still to merge.

The fix below was tried in the clone. P1 to P3 then tell once, "The pull request waits for you", and the seven test files of the close, its settle and its number that the last table names pass. The place of a stop over open pull requests is their numbers. The tip would make it one stop with a settle's pull request that is held at the same tip.

```ts
// release-close.ts, CloseFacts, with `begun` in the comment above it: whether the close has begun, so its settle's or its own pull request may be open
begun: boolean;

// release-close.ts#closeOwed, which takes `begun` too
const waits = (says: string, ends: WaitEnds, at = tip): CloseOwed => ({ owed: false, ...closeWait(says, ends, at) });
// the line of no work item left
…so there is nothing to close.", begun ? "held" : "person");
// the line of the open pull requests
…}.`, begun ? "held" : "person", openPullRequests.map((pull) => `#${String(pull.number)}`).join(" "));

// daemon-release-close.ts#openClose, in the call of closeOwed
begun: asRead.state === "closing" || holds(holding),
// release-number.ts#numberOwed
begun: false,
```

```md
<!-- frame/design.md, H3: in place of "The mark stands without a stop where the close waits for work to merge, for an open pull request into the branch, or for the person's word on its number." -->
The mark stands without a stop where the close waits for work to merge or for the person's word on its number, and, before the close has begun, for an open pull request into the branch or where no work item is left.
<!-- frame/design.md, the row `held`, at the end of its reasons -->
, or, once the close has begun, another pull request is open into the branch, whose number is then the stop's `at`, or no work item is left that is not archived
<!-- changelog.md, "the pull request waits for you" -->
  - the pull request waits for you, as where it is a draft or was closed without a merge, where another pull request is open into the release's branch, or where you archived the last work item of the release before it closed
```

The sentence of `closeOwed`'s comment, the comments of `ReleaseStopKind` and `ReleaseStop.at`, and S12's cases take the two with it.

```aicd
verdict: fixed 56706e89b0b80d18503682c5d0ab03a9b248a66d
answer: By the record's text, with four changes, given in a row of `frame/plan.md` *Judgments of the run*. (1) `begun` is read from the hold that ever began and was not lifted by the person's close of the settle's pull request, and not from the hold that stands. A read of P1 lifts the hold of a release that reads `open` in the same read, so by the record's text the next read dropped the stop it had just told. (2) It is false while the hold keeps back work and no other work is left, since the lift lets that work go on by itself. By the record's text the case A6d of `daemon-release-hold.test.ts` was told of a stop for one read. (3) A pull request that a work item stores merged stands in a list read before its merge, and calls nobody. The same case met it. (4) The place is the number of the pull request opened first and not all numbers, so one that comes or goes beside it tells nobody again. A release whose close never began, or that the person stopped by closing the settle's pull request, carries no stop, and work still to merge carries none throughout. P1 to P3 are the cases of `daemon-release-close-stops.test.ts` "carries one stop at the tip while", "carries none for a pull request open into the branch before the close has begun" and "carries the stop at the number of the settle's pull request". A fifth, in 2bd9ec569: the settle's pull request that the person closed after the list was read is told as closed, and not first as another's (`release-settle.ts#settleStep`), which a run of the last of those cases met. Each mutant of the change turns a case red: either line of `closeOwed` with `begun` left out, `others` left out, the highest number in place of the first, each part of what `began` and `begun` read, and the settle's closed pull request read as another's. One of them, `asRead.state === "closing"` left out, survived the first cases, and "carries the stop of a pull request open into the branch on a release an earlier build left closing" turns it red. The sentence of `trail/phases/phase-5.md` and of earlier records stands as of its commit. Cases that drive another program: `apps/desktop/test/daemon-release-close-stops.test.ts` "carries one stop at the tip while": the archive stands on the sentence that #91's check runs, shown reached by the wait in `close`, the restore on two more reads after the lift, shown reached by the waits in `close` and `readsMore`; the same file "carries none for a pull request open into the branch before the close has begun": each new list of pull requests stands on the sentence or the stop of the list before, shown reached by the wait in `close`; the same file "carries the stop at the number of the settle's pull request": the new tip stands on the sentence that #91's check runs and the close of #91 on the stop, each shown reached by the wait in `close`; the same file "carries the stop of a pull request open into the branch on a release an earlier build left closing": the read stands on the stop, shown reached by the wait in `stopped`; the same file "carries none for a pull request open into the branch once the person stopped the close": the close of #91 stands on its check that runs and the list with #77 on the lifted hold, each shown reached by the wait in `close`; the same file "waits for the read of a release's close under way": the window's leave stands on the held read, shown reached by the wait on the file `held`, and the last read on the request to exit, shown reached by the wait on `exits`; `apps/desktop/test/daemon-release-hold.test.ts` "lifts the hold once": the added read stands on the sentence that names #91, shown reached by the wait before it; `apps/desktop/test/daemon-release-signature.test.ts` "pushes nothing where the settler's commit was signed" and "makes and pushes no tag where the signature fails": each added read stands on the sentence of the signature, shown reached by the wait in `release`; none in `apps/desktop/test/release-close.test.ts`, `apps/desktop/test/release-settle.test.ts`: judgments of values.
location: `apps/desktop/src/daemon/release-close.ts`, `apps/desktop/src/daemon/daemon-release-close.ts`, `apps/desktop/src/daemon/release-number.ts`, `apps/desktop/src/daemon/release-settle.ts`, `apps/desktop/test/release-settle.test.ts`, `apps/desktop/test/daemon-release-signature.test.ts`, `apps/desktop/src/shared/protocol-release.ts`, `apps/desktop/test/daemon-release-close-stops.test.ts`, `apps/desktop/test/release-close.test.ts`, `apps/desktop/test/daemon-release-hold.test.ts`, `agentory/threads/1798312220-a-stopped-merge-says-why/frame/design.md`
```

### 2. After an hour of refused writes the notification says that Owlery could not read the release's close

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/shared/release-stops.ts:19`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_r8.test.ts`, its case P5, a probe of the clone
```

Why it matters: in the probe the release's pull request merged, and the remote refused the tag by a rule of the repository. After the hour the person reads "For an hour Owlery could not read the release's close". Owlery read all of it. The person looks for a network or a login that failed, and a tag they have to allow is what waits. `gaps.md` names the limit that the close cannot tell the two apart. The words need not claim one of them.

```ts
unread: "For an hour Owlery could not go on with the release's close",
```

```md
<!-- changelog.md, the last reason of the list -->
  - for an hour Owlery could not go on with the release's close, since each read or write of it failed
<!-- frame/design.md, the row `unread` of the release's stops, its words -->
For an hour Owlery could not go on with the release's close
```

```aicd
verdict: deferred #2016
answer: Nothing is left to do: the text was put right in 56706e89b, in this pull request, and `agentic close` takes no `fixed` for a `should` past the stop of round 3. By the record's words, in the notification, the changelog and the row `unread` of `frame/design.md`. The changelog says that each try ended at a read or a write that failed, since not every read of a try fails. The same claim stood in the rule of `## Rule changes`, in both editions of `docs/architecture.md` and in `user-flow.md`, and each now says that the close could not go on. The `unread` of a work item's merge keeps its words, since only reads judge that merge. Taken though the stop of round 3 puts off a `should`: a row of *Judgments of the run* says why. Cases that drive another program: none in `apps/desktop/test/release-close-stops.test.ts`: a table of words.
location: `apps/desktop/src/shared/release-stops.ts`, `apps/desktop/test/release-close-stops.test.ts`
```

### 3. The changelog says that no sentence sends the person to GitHub while a word of theirs is in no commit, and some do

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798312220-a-stopped-merge-says-why/changelog.md:24`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_r8w.test.ts`, a probe of the clone; read `apps/desktop/src/daemon/merge-waits.ts`, its unit `waitShown`, `apps/desktop/src/daemon/pull-request-watch.ts:411`
```

Why it matters: a hold of the person's that the store keeps stands before a refused commit. In the probe a reversal's commit was refused beside a pull request the queue let go, and the sentence was "Put it back in the queue or merge it on GitHub." The one after an hour of failed reads offers that merge too. A person who trusts the bold sentence merges the work they reversed. The second sentence of the row is true, and the first says more than it.

```md
- **A refused commit no longer sends you to GitHub to merge while a word of yours waits too.** Where Owlery could not commit the branch's new name or your change of the route, and your reversal of a decision or your mark of a step waits as well, the pull request does not offer the merge on GitHub, which would go out without it. Another reason the pull request gives, such as a merge queue that let it go or an hour of failed reads, can still offer that merge. The work item says beside it that your word is not committed.
```

```aicd
verdict: deferred #2016
answer: Nothing is left to do: the text was put right in 56706e89b, in this pull request, and `agentic close` takes no `fixed` for a `should` past the stop of round 3. By the record's text, but for its last sentence, which says of the line no more than the row before it. The whole fragment was read once more for the same fault. The reasons of a stopped check were a closed list with the approval of a workflow left out, and are now examples. What the notifications of a release leave out is named: a close that has not begun, a wait that ends by itself, a stop that comes back over a start of the daemon, and a stop that comes after the daemon ended.
```

## Confirmations

```aicd
confirms: round-4#2
```

What holds: a refused commit of the branch's new name, and one of a changed route, offer no merge on GitHub while a reversal or a mark waits. `lapses: false` in place of the finding's `true` is right. The value decides only whether the sentence adds that the commit lapses the inspection, and `COMMIT_LAPSES` keeps that from a name and a route.

```aicd
confirms: round-4#3
```

What holds: the store takes a hold as told as its notice goes, or as a window is sent it. Keeping each work item apart is better than the finding's text, which would have marked a hold as told when the notice of another work item went. A muted work item's hold raises no notice, and is stored as it is found.

What matched: round 6's second finding, which round 7 confirmed as put off. The comment of `RefusalEnds` stands by its text.

What matched: the merge b126e2569. Both sides stand in its three files. A message GitHub did not give is a read that failed, as the read of the base beside it is. The merge at the target is git's own.

What matched: the three places no case holds. Each was run over a release Owlery merges. A branch of the settle's name at another commit gave `settle` at the tip. So did a settler's session that could not begin, one that left a memo unread, and a version file that refuses at the judgment's commit. The read that opens a pull request a settler wrote into gave `held` at the tip, the place the later reads give. The person is told rightly, and once.

What matched: who is told. `keep` drops a stop unless the person gave Owlery the release's merge, whatever judged it. A stop that goes and comes back at one place is told once, in the window and in the daemon, by one function. What is told by none is in `gaps.md`.

What matched: the click. It names the release by its id and opens the dialog of that release's repository, whose rows show the same lists. Over another dialog it opens nothing, as `changelog.md` says.

What matched: which failed read ends a stop (`stopOver`). A stop goes only by what the read had learnt, and the tag's stands over the merge.

What matched: #2065 beside this work. Its two stops need no kind of their own. `closeWait(says, "settle", tip)` and `closeWait(says, "tag", mergeCommit)` give the right words, and `stopOver` keeps the second. A settle that fails at another step while it signs has no `heldForPerson` there, and is `read` here, as each other failed step of the settle.

What matched: both editions of `docs/architecture.md` say one thing, and say it of the release and of the click as `## Rule changes` gives it, but for finding 1.

One subject: `apps/desktop/src/daemon/daemon-word.ts` holds the commits of the person's words, and the method added says whether one waits.

One subject: `apps/desktop/src/renderer/renderer.ts` holds the window's messages and what a click opens.

One subject: `apps/desktop/test/daemon-bring-up.test.ts` holds the cases of the bring-up, and gained one assertion.

One subject: `apps/desktop/test/daemon-release-close.test.ts` holds the cases of a release's close, and the changed ones ask for its stops.

The one line of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` pairs `release-close.test.ts:212` with `release-settle.test.ts:167`. Both stand: one judges the merge of the release's pull request and the other that of the settle's, by two functions whose holds differ at the tip.

Cases that drive another program:

- `apps/desktop/test/daemon-release-close-stops.test.ts`, each of its cases: each stop stands on a read of the close, shown reached by the wait on the lists in `close`, and each count of reads by the wait in `readsMore`
- `apps/desktop/test/daemon-release-close.test.ts` "leaves a check inspection GitHub does not list": each stop stands on the lists, shown reached by the wait in `release`
- `apps/desktop/test/release-stop-app.test.ts` "is told by the window once": the click stands on the notification, shown reached by the wait on `window.__notifications.length`
- `apps/desktop/test/release-stop-app.test.ts` "is told by the daemon once while the app is quit": the quit stands on the held read, shown reached by the wait on the file `held`, and its release on the app's end, shown reached by `untilGone`
- `apps/desktop/test/notices-with-no-window.test.ts` "raises each notice the daemon hands it": the third lists stand on the open dialog, shown reached by the wait on `open`
- `apps/desktop/test/watch-merge-waits.test.ts` "is told by the daemon once where the commit of": the added row stands on the reversal in the lists, shown reached by the wait in `reverses`
- `apps/desktop/test/daemon-bring-up.test.ts` and `apps/desktop/test/daemon-merge-pass-left.test.ts`: each added assertion reads the lists that carry the sentence, shown reached by the wait on it before
- none in `apps/desktop/test/base-adds-nothing.test.ts`, `apps/desktop/test/release-close-github.test.ts`, `apps/desktop/test/release-merge.test.ts`, `apps/desktop/test/version-files-git.test.ts`, `apps/desktop/test/worktree-stands.test.ts`: each reads what a call returned; none in the other changed test files: values, or a subject on a clock of the case's own

## Nits

None.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether macOS shows a release's notification | `apps/desktop/src/daemon/notifier.ts` | the person, in a signed app |
| The merge with #2065, once it is made | `apps/desktop/src/daemon/daemon-release-settle.ts`, `apps/desktop/src/daemon/release-close-github.ts` | the round that reads that merge |

## Probes

Each command runs in `apps/desktop` of a clone at the target.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_r8.test.ts` | P1 to P3: `heldForPerson`, no stop and no notification, as finding 1 says. P4, a branch of the settle's name at another commit: `settle`, told once. P5, a tag the remote refuses: `unread` after the hour, told once |
| `node scripts/test-in-electron.mjs test/test_tmp_r8j.test.ts -t <five cases>`, a copy of `daemon-release-settle-judgment.test.ts` whose release is Owlery's to merge | the stops of the settler's judgment, as the confirmations say |
| the fix of finding 1 written into the clone, then both probes with `release-close`, `release-settle`, `release-number`, `daemon-release-close-stops`, `daemon-release-settle`, `daemon-release-left-out` and `daemon-release-close` | 200 passed. P1 to P3 tell once |
| `node scripts/test-in-electron.mjs test/test_tmp_r8w.test.ts` | a refused reversal alone offers no merge on GitHub, and beside the hold `queue` the sentence offers it |
