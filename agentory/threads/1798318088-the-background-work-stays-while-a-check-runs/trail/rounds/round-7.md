# Review round 7: 1798318088-the-background-work-stays-while-a-check-runs

```aicd
target: 9e7ae8bdcfb8dedd169a3e95084f3e9a296204d3, fixes 2c8516c074e92705bff3ba3795715d4a8cc2ebd4..9e7ae8bdcfb8dedd169a3e95084f3e9a296204d3
```

This round answers the five findings of round 6. It reads as new code the wait for a merge that no read of the daemon has judged. It also reads how the merge of `release/next` was resolved. Of the text that merge brought, it judged only what this work's files say beside it.

What it carried from round 6 is where the waits, the notices and the close of a release live. Every verdict was reached again.

The probes ran real daemons from a clone at the target, over real git and the suite's stand-in for `gh`. The probe files `test_tmp_round6.test.ts`, `test_tmp_round6c.test.ts` and `test_tmp_round6e.test.ts` are round 6's. `test_tmp_round7.test.ts` and `test_tmp_round7h.test.ts` are new. All stand in that clone and not in the branch.

## Findings

### 1. The person takes the last step a merge waited for while GitHub cannot be reached, quits, and the background process ends with the merge not made and nothing told

```aicd
severity: should
kind: frame gap
recurs: round-6#1
location: `apps/desktop/src/daemon/watch-waits.ts:165`, `apps/desktop/src/daemon/daemon-pull-request.ts:255`, `apps/desktop/src/daemon/daemon-work-items.ts:703`, `agentory/threads/1798318088-the-background-work-stays-while-a-check-runs/changelog.md`, `agentory/threads/1798318088-the-background-work-stays-while-a-check-runs/gaps.md`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round7.test.ts` and `node scripts/test-in-electron.mjs test/test_tmp_round7h.test.ts` at the target, and both again with the lines below; executed `git grep -n -E 'the lists show|What Owlery shows as waiting|nothing Owlery showed before' -- docs apps/desktop/src agentory/threads/1798318088-the-background-work-stays-while-a-check-runs ':!*/trail/*'`; read `apps/desktop/src/daemon/heavy-reads.ts:122`, `apps/desktop/src/daemon/pull-request-watch.ts:446`
```

Why it matters: a merge the person gave Owlery waits for one step of theirs. The network is gone. The person marks the step as taken, and Owlery commits the mark. The view no longer shows the merge as waiting for them. They quit. The network comes back within the hour. The background process ended a minute after the quit, so the merge is not made. Nobody is told, until the person opens Owlery.

The finding shares `WatchWaits.mergeWait` with round 6's finding 1. There the lists held a hold that the store did not. Here the store holds one that the lists have dropped. `heavy-reads.ts#holdShown` says a hold on the record anew at each send, from the record as it stands, so a step taken takes the hold away. `mergeWait` reads the stored `personHold`, which only a read that GitHub answers changes. In the probe the store still said `step` and the lists said no hold. The daemon stood with no wait and asked to exit with `idle`. With GitHub answering, the same daemon stayed for the merge.

It came the same way in a daemon opened with no network. By reading, it comes the same way for a heavy decision that the person reads and for a decision they reverse, since the store keeps those holds in the same way.

The severity is `should`. S5 of `frame/design.md` lets the wait stand "as the last read that judged it left it", and that read left the hold. The row of *Judgments of the run* about a merge no read has judged counts a network that comes back as something that comes without the person, and no record names this state. It needs GitHub to be out of reach from the act until the daemon's last read, about a minute after the quit. Nothing is lost but the time.

`changelog.md` and the rule in `docs/architecture.md` both speak of what Owlery shows, so they become true with choice 1.

```md
The frame says that a hold only the person ends keeps no daemon. It does not say what holds once the person has ended it and no read of GitHub has said so. Two choices stay open.

1. The process stays, since only GitHub's answer is missing. The wait then reads the hold as the lists say it. The code below was tried.
2. The process ends as it does now, and `changelog.md` and `gaps.md` say so.
```

Choice 1, as it ran in the clone:

```ts
// apps/desktop/src/daemon/daemon-work-items.ts, beside `refusedCommitOf`. `workItemOf` calls it in place of its own call of `holdShown`.
  /** The work item's stored pull request with its hold on the record as that record stands now (`heavy-reads.ts#holdShown`), as the lists carry it. */
  holdShownOf(item: Held["item"]): Held["item"]["pullRequest"] {
    const record = this.recordsRead.get(item.id) ?? NO_RECORD;
    return holdShown(item.pullRequest, { decisions: this.heavyReads.marked(item.id, record.decisions), steps: record.steps, unread: record.unread });
  }

// apps/desktop/src/daemon/daemon-pull-request.ts: `workItems` of `PullRequestUses` picks `holdShownOf` too
    this.waits = new WatchWaits(() => this.watched().map((held) => ({ ...held, item: { ...held.item, pullRequest: this.workItems.holdShownOf(held.item) } })), uses.holdEnds, (id) => {
      const item = this.store.workItem(id)?.item;
      return item !== undefined && this.workItems.refusedCommitOf(item) !== null;
    }, (id, head) => {
      // Marks that Owlery has still to push part the branch from the stored head, and nothing else does (`PullRequest.marksUnsent`).
      const reading = this.branches.get(id);
      return (reading?.head === head || this.store.workItem(id)?.item.pullRequest?.marksUnsent === true) && reading?.inspection?.state === "cleared" && reading.route?.destination === "merge";
    });
```

The first two pieces repair the daemon that had judged the merge before. The part on `marksUnsent` is needed only in a daemon opened with no network, and takes the marks out of the limit that `gaps.md` names. With all of it, both probes stayed and the merge of the first was made once GitHub answered. The five files of the stay's cases passed. The fix owes a case of each daemon. The docstring of the constructor of `WatchWaits` says "as the store holds them", and that changes with it. So do these words:

```md
<!-- changelog.md, "What to know", in the bullet that opens "Where you open Owlery with no network" -->
The work item's inspection has to be cleared at the last commit Owlery knows of the pull request, and nothing Owlery shows may wait for you. Where the merge waited for a check that GitHub had not listed yet when Owlery last looked, or the branch holds a commit that is not on the pull request yet and is no mark of a step you took, the process ends after a minute, no notification says so, and the merge waits until you open Owlery again.

<!-- gaps.md, "Not done", in place of the sentence that opens "The same comes where the branch's head is past the one the store holds" -->
The same comes where the branch's head is past the one the store holds of the pull request by more than marks Owlery has still to push.
```

```aicd
verdict: fixed be1d56530
answer: Choice 1, made one text. The wait reads the pull request as the lists carry it (`daemon-work-items.ts#pullRequestShown`, which the lists call too), so the reading of a refused commit beside it is gone, and marks still to be pushed (`marksUnsent`) keep a head past the stored one on its way. Beyond the round's text: the memory that a read had judged the merge is gone, since a read that finds the merge held leaves that in the store or in the branch, and such a memory held back a merge whose hold ended here (the folder stands again, the merge was taken back and given again); a branch read since, with the inspection lapsed or the routing keeping the merge, ends a wait an earlier read left; Owlery reads the branch once a reversal is committed, since nobody reads it with no client; and the lists say a refused commit of a mark or a reversal at once (`daemon-word.ts#refusedOf`), where they waited for a read of GitHub to count it. Each fact a stored hold rests on that the person can change with no answer of GitHub, with what the lists show at once, what the wait gives, and the case: a step marked taken, no hold, the wait stands, `daemon-stay-answered.test.ts` "stays where they marked the step taken" and the same "in a daemon GitHub has answered no read"; a heavy decision read, no hold, it stands, the same file "stays where they read the heavy decision"; a decision reversed, no hold and once committed the inspection lapsed, it ends, the same file "ends where they reversed the heavy decision" and `stay.test.ts` "is no merge a read found on its way once the branch was read since"; that mark or reversal refused by git, the hold `commit`, it ends, `daemon-stay-answered.test.ts` "ends where git refused the commit of the step"; a file of the record mended, the hold said from the record as it stands, the same text as the lists, which `heavy-reads.test.ts` holds; a question answered, no hold of a merge rests on one, and a chain that waits for the answer ends the wait until it runs, `stay.test.ts` "a chain that waits for the person's answers"; the merge taken back, theirs, it ends, "a choice that no longer gives Owlery the merge"; the merge given again, no hold, it stands by the branch, "is a merge whose last read found a hold of the person's", and none where the new routing's commit is one that only they push, "a head past the store's by more than marks"; the route changed, the wait for its commit or its refusal, `daemon-stay-persons.test.ts` "ends where a hook refused the commit", and the commit itself is an act that keeps the daemon; the chain continued, no wait while it runs, since the daemon is then at work, "a chain that was stopped" before that; the folder, the branch, its head, the remote's name or a loose file put right, the stored hold until the next read that fails drops it (`merge-holds.ts#endedHere`), and the wait the same, "is a merge whose last read found a hold of the person's". A draft, a review, a check, the base, a merge method, a second pull request and the queue change on GitHub alone. A release's hold is asked of its close at each question, as before. The paths of `mergeWait`: no pull request, "is each followed pull request"; the choice, the chain, a failed check, each named hold, `unread`, a hold with no name, a draft, a review, the head, the inspection and the routing, the rows of "is no merge that no read has judged beside" and "is no merge that waits for the person"; a kept wait beside a branch read since, not read since or not read by git, "is no merge a read found on its way once the branch was read since"; the release that goes, stops or let go, "is a merge held by a release that goes on without the person"; settled and unsettled, "is a merge as the last read that judged it left it". Thirteen mutants, each red: ten of `watch-waits.ts` by `stay.test.ts`, and by `daemon-stay-answered.test.ts` the stored pull request in place of the shown one, no read of the branch after a reversal, and the count of the last read in place of the words that wait. The finding's search prints the three rules that say what the lists show, in `changelog.md`, H1's row and the two editions, with the docstrings of `watch-waits.ts`; each is true of HEAD. False of HEAD since this fix: the close of round 6's finding 1, that the wait asks `refusedCommitOf`. Cases that drive another program: `apps/desktop/test/daemon-stay-answered.test.ts`, each case, through `held`: the person's word stands on the hold in the lists and on a read GitHub did not answer, shown reached by the waits for `personHold` and `failure`; the same file "stays where they": the leave stands on the lists without the hold, and for a step on the committed mark, shown reached by the waits for `marksUnsent` and in `lifted`; GitHub's answers stand on the stay with the client gone, shown reached by the wait for `clients.size` and the pause; the same file "ends where they reversed the heavy decision": the leave stands on the daemon's answer to the reversal, shown reached by it; the same file "ends where git refused the commit": the mark stands on the hook in place, and the leave on the hold `commit`, shown reached by the wait for it; none in `apps/desktop/test/stay.test.ts`: values alone
location: `apps/desktop/src/daemon/watch-waits.ts`, `apps/desktop/src/daemon/daemon-pull-request.ts`, `apps/desktop/src/daemon/daemon-work-items.ts`, `apps/desktop/src/daemon/daemon-word.ts`, `apps/desktop/src/daemon/daemon-wiring-word.ts`, `apps/desktop/src/daemon/merge-waits.ts`, `apps/desktop/test/daemon-stay-answered.test.ts`, `apps/desktop/test/stay.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798318088-the-background-work-stays-while-a-check-runs/changelog.md`, `agentory/threads/1798318088-the-background-work-stays-while-a-check-runs/gaps.md`, `agentory/threads/1798318088-the-background-work-stays-while-a-check-runs/frame/design.md`
```

### 2. The rule on what keeps the daemon lost the two test files that hold its sentences on how a stop ends

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:35`, `docs/architecture.ko.md:35`
evidence: executed a comparison of each sentence of both editions at `5ae846156`, `8be89fd8c` and the target; read `docs/architecture.md:34`
```

Why it matters: the merge took #2156's sentences into this rule, "ends the process within ten seconds of its beginning" among them. It left out the two files that the base's `check:` line named for them. Whoever changes the stop next and reads this rule is sent to eight files, and none of them holds that sentence. No person who uses Owlery meets it.

The comparison printed one sentence of the base that the target lacks in each edition, this line. `stop-limit.test.ts` stands on two other rules, and `daemon-stop-hangs.test.ts` on one. The two files that hold the new sentences of this work, `daemon-stay-offline.test.ts` and `daemon-stay-persons.test.ts`, are not on the line either.

```md
check: apps/desktop/test/stay.test.ts apps/desktop/test/acts.test.ts apps/desktop/test/daemon-stay.test.ts apps/desktop/test/daemon-stay-acts.test.ts apps/desktop/test/daemon-stay-merge.test.ts apps/desktop/test/daemon-stay-persons.test.ts apps/desktop/test/daemon-stay-offline.test.ts apps/desktop/test/daemon-stay-release.test.ts apps/desktop/test/daemon-stay-limit.test.ts apps/desktop/test/daemon-prerequisites.test.ts apps/desktop/test/stop-limit.test.ts apps/desktop/test/daemon-stop-hangs.test.ts
```

```aicd
verdict: fixed be1d56530
answer: Both editions' `check:` line names the files the round lists, the two of the stop among them, with `daemon-stay-answered.test.ts`, which holds the sentence this pass adds to the rule.
location: `docs/architecture.md`, `docs/architecture.ko.md`
```

## Confirmations

```aicd
confirms: round-6#1
```

What holds: a hold with `heldForPerson` and no `personHold` ends the wait at the read that judges it (`apps/desktop/src/daemon/watch-waits.ts:64`), and a commit git refused ends it as the lists show it (`apps/desktop/src/daemon/watch-waits.ts:172`). Round 6's probes were run again. Beside the refused mark and beside the files of a cut stage the daemon now ends with `idle` and tells nothing. A check that GitHub does not list yet keeps the wait. The mutant the close names is red by `stay.test.ts`. Finding 1 is the other direction, which round 6 did not name, and the close does not claim it.

```aicd
confirms: round-6#2
```

What holds: the notice of a release that waits for a pull request Owlery does not merge says so (`apps/desktop/src/daemon/stay.ts:58`). In the probe the wait carried `othersOpen`, and the person was told "The close still waits for a pull request into its branch to merge or close". The mark goes when another sentence takes that one's place (`apps/desktop/src/daemon/daemon-release-close.ts:399`).

```aicd
confirms: round-6#3
```

What holds: one failed `git rev-parse` of a held branch leaves the release's wait, `unsettled` (`apps/desktop/src/daemon/daemon-release-close.ts:560`). In the probe the daemon asked for no exit in the 12 seconds after it. The list of what the replaced lines handled is whole. A branch that is gone still answers that the work may not be left out (`apps/desktop/src/daemon/release-left-out.ts:122`), and `release-left-out.test.ts` holds each answer.

```aicd
confirms: round-6#4
```

What holds: more than three go as one notice that says that Owlery stopped waiting and counts the merges and the releases (`apps/desktop/src/daemon/stay.ts:62`, `apps/desktop/src/daemon/daemon-notices.ts:110`). Of up to three work items, what Owlery stopped waiting for is said first. The cases of `daemon-notices.test.ts` and `daemon-stay-limit.test.ts` hold the words.

```aicd
confirms: round-6#5
```

What holds: the page says that the time counts from the end of a read for a pull request alone (`apps/desktop/measurements/daemon-stay.md:44`), and the docstring of the case's helper says the same (`apps/desktop/test/daemon-stay-calls.test.ts:123`). `ReleaseCloseSubject.arm` sets its timer as it fires, as it says.

What matched: what the issue asks, of the new wait. A daemon that GitHub never answered stays for a merge that the stored choice, the routing and a cleared inspection at the stored head give Owlery, and makes it once GitHub answers (`apps/desktop/src/daemon/watch-waits.ts:148`). At the limit it tells the person. A draft, a failed check, a review that requests changes, each named hold but `unread`, a hold with no name, a refused commit, and a stopped or parked chain each end it. The only stored state found that keeps it beside a merge the person has to move is `unread`, which the limits below judge. Finding 1 is the merge it should make and does not.

What matched: what worked before still does. A read that judges the merge ends the new wait for good, whatever it finds, so a daemon with a network behaves as before. A work item whose id is given to a new one begins anew.

What matched: the cases protect it. The seams of the diff are the reading of the branch into `WatchWaits`, the end of a read into `judged`, the refused commit, `othersOpen` on its way to the notice, and the mark of a notice of the limit. No record claims a break of the first, so this round broke it: the head, the inspection, the routing, the draft, the mark that a read has judged, and its removal with a dropped work item. One break at a time, a named case failed on each. The close of round 6's findings claims a break of the others, and the cases that hold them were read.

What matched: the merge of the base, but for finding 2. Both editions hold every other sentence of the base, and every sentence of this work but the ones #2156 took out. The two editions say the same in each changed sentence. The line taken out of `changelog.md` is no longer true, and the paragraph of `gaps.md` agrees with `docs/architecture.md:34`. The notice at the limit is handed on before the stop begins, so the ten seconds of the stop do not cut it.

The four limits the builder names, judged:

- A check that GitHub had not listed when the last daemon stored it: no finding. The store cannot tell it from a hold of the person's, and to stay for both brings back round 6's finding 1. `changelog.md` says it.
- A branch head past the stored one: no finding for a commit that is no mark, since nobody sends it without the person's push or a stage. For marks Owlery pushes itself it is part of finding 1.
- An hour of failed reads that turns a hold with no name into `unread`: no finding. The stay ends at six hours, and the lists show the same `unread` by then, so the notice says no more than the window does.
- A client that leaves before the daemon has read the branch: no finding. The waits are read again at the end of the idle wait, about a minute later, so it needs a branch that was not read in that minute.

What `case-candidates.mjs` printed, line by line:

- `paired bodies` of `release-left-out.test.ts:59` and `release-left-out.test.ts:67`: both stand. One holds the changes after which the close may leave the work out, the other the ones after which it may not.
- `paired bodies` of `memory-measurement.test.ts:173` and `package.test.ts:43`: both stand, as round 6 gives it. One refuses a scenario, the other a signing key that stands alone.
- `unreached export` `STAY_SECONDS` of `test/memory-stay.ts:19`: stands. The launch takes its samples at those seconds, and the case of the table reads them through its header.
- `unreached export` `StaySample` of `test/memory-stay.ts:27`: stands. It is the type of the samples that case builds.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` still holds the watch's read of a pull request and Owlery's merge of it. The lines it gained hand what that read learnt, and the reading of the branch, to `watch-waits.ts`, where the wait is judged.

One subject: `apps/desktop/src/daemon/daemon-work-items.ts` still holds the work items as a client is sent them. It gained `refusedCommitOf`, which it already computed for the lists and now gives the wait too.

Cases that drive another program:

- `apps/desktop/test/daemon-stay-offline.test.ts`, each case, through `offline`: the leave stands on both branches read and both pull requests tried, shown reached by the wait for `branchHead` and `failure` of each
- `apps/desktop/test/daemon-stay-offline.test.ts` "stays for the merges given to Owlery": GitHub's answers stand on the stay, shown reached by the pause and the waits read after it; the read of the store stands on the exit, shown reached by `exit`
- `apps/desktop/test/daemon-stay-offline.test.ts` "tells the person of each at the limit": the move of the clock stands on the client having left, shown reached by the wait for `clients.size`; what was told stands on the exit, shown reached by `exit`
- `apps/desktop/test/daemon-stay-offline.test.ts` "ends with nothing to wait for beside two merges": the change of the store stands before the daemon's start; what the store holds stands on the exit, shown reached by `exit`
- `apps/desktop/test/daemon-stay-offline.test.ts` "stays for no merge whose branch's head is past": the change of the second reading stands on the wait for that merge, shown reached by the waits read before the leave
- `apps/desktop/test/daemon-stay-persons.test.ts` "ends where a hook refused the commit": the change of the route stands on the merge's wait, shown reached by the wait for it; the leave stands on the hold in the lists, shown reached by the wait for `personHold`
- `apps/desktop/test/daemon-stay-persons.test.ts` "ends where a cut stage's files hold the merge" and "stays while GitHub does not list a check": the change of what holds the merge stands on both waits with the client gone, shown reached by `leaves`
- `apps/desktop/test/daemon-stay-release.test.ts` "stays to the limit for a release into whose branch": the leave stands on the sentence of the close, shown reached by the wait for it; the move of the clock stands on the client having left, shown reached by `leaves`; the close of the pull request stands on the exit, shown reached by `ended`
- `apps/desktop/test/daemon-stay-release.test.ts` "stays while git does not say whose merge": the failure of git stands on the close's wait for its settle, shown reached by the wait for `#91`; the leave stands on a read that git failed, shown reached by the wait for the sentence of the work
- `apps/desktop/test/daemon-stay-merge.test.ts` "holds no wait for a work item": the drop stands on both merges judged, shown reached by the wait for two waits that are settled
- `apps/desktop/test/daemon-stay-limit.test.ts` "tells two merges and the two releases": changed in the words it expects alone
- none in `apps/desktop/test/stay.test.ts`, `apps/desktop/test/daemon-notices.test.ts`, `apps/desktop/test/release-close.test.ts`: values and the suite's stand-in for the program; `apps/desktop/test/release-left-out.test.ts`: git and the function alone; `apps/desktop/test/daemon-stay-calls.test.ts`: a docstring alone changed

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether macOS shows the notification of the limit under Owlery's name, which needs a signed app with the person's permission | `agentory/threads/1798318088-the-background-work-stays-while-a-check-runs/gaps.md` *Not done* | a person with the release's signed app |
| Whether the whole suite, the lint and the typecheck pass at this tree | `agentory/threads/1798318088-the-background-work-stays-while-a-check-runs/gaps.md` *Not verified* | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_round6.test.ts`, its first case: a step marked taken whose commit a hook refuses | the lists held `personHold: "commit"`; no wait stood; `idle`, and nothing told |
| the same file, its second case: a release with a pull request that is no work item's open into its branch | the wait carried `othersOpen`; `wait limit`, and the notice says that the close still waits for a pull request into its branch |
| the same file, its third case: a daemon GitHub never answered | no exit within 30 seconds, where round 6 saw `idle`; the case waits for that exit and so timed out, as the new wait has it |
| `node scripts/test-in-electron.mjs test/test_tmp_round6c.test.ts`: the files of a cut stage; a daemon cut in its stay | `idle` with nothing told; the next daemon counted its own stay and ended at the limit |
| `node scripts/test-in-electron.mjs test/test_tmp_round6e.test.ts`: a release that holds delegated work back, with no failure, one failed `git rev-parse`, one failed `git fetch` | stayed in all three, `unsettled` after each failure |
| `node scripts/test-in-electron.mjs test/test_tmp_round7.test.ts`: a merge held for a step; GitHub stops answering; the step is marked taken; the client leaves | the lists held no hold, the store `step`; no wait; `idle`; the merge open; nothing told. With GitHub answering, the wait `merge` stood |
| the same, before the case waited for the checks' wait to end | the wait `checks` kept the daemon, and it made the merge: a fault of the probe |
| `node scripts/test-in-electron.mjs test/test_tmp_round7h.test.ts`: the same step taken in a daemon opened with no network | the lists held no hold, `marksUnsent`, and the inspection cleared at the head; no wait; `idle`; the merge open |
| both files again, with the lines of finding 1's choice 1 in the clone | the daemon stayed in both, with the wait `merge`, `unsettled`; the merge of the first was made once GitHub answered |
| `node scripts/test-in-electron.mjs test/stay.test.ts test/daemon-stay-offline.test.ts test/daemon-stay-persons.test.ts test/daemon-stay-merge.test.ts test/daemon-stay-limit.test.ts`, with those lines | 5 files, 86 cases passed, and `tsc --noEmit` ended with 0 |
| six breaks of the new wait, one at a time, over `daemon-stay-offline.test.ts` or `stay.test.ts`: the head, the inspection, the routing, the draft, the mark that a read has judged, its removal | one named case failed on each |
| `node scripts/test-in-electron.mjs test/citations.test.ts test/file-sizes.test.ts test/release-left-out.test.ts test/daemon-notices.test.ts` | 4 files, 88 cases passed |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | two files: `daemon-pull-request.ts`, 983 lines, 968 at the merge base; `daemon-work-items.ts`, 801 lines, 796 there |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | the four lines judged above |
