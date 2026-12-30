# Review round 6: 1798318088-the-background-work-stays-while-a-check-runs

```aicd
target: 2c8516c074e92705bff3ba3795715d4a8cc2ebd4 against origin/release/next
```

This is the finding round of the second part of #2049: phases 2, 4 and 5. Phases 1 and 3 merged with release 0.22.0, and rounds 1 to 5 are theirs. Round 5 left no finding, so none is answered here. What this round carried from them is where the exit, the acts and the reads of a check live. Every verdict was reached again.

The probes ran real daemons from a clone at the target, over real git and the suite's stand-in for `gh`. `<scratch>` is this round's scratch folder. The probe files `test_tmp_round6.test.ts`, `test_tmp_round6c.test.ts` and `test_tmp_round6e.test.ts` stand in that clone and not in the branch.

The sentences on a git that hangs on a read are left to #2156, whose merge corrects them, and are judged by no finding here.

## Findings

### 1. The background process stays six hours for a merge that Owlery shows as waiting for the person, and then says that the merge goes on once Owlery is open

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/watch-waits.ts:124`, `apps/desktop/src/daemon/daemon-pull-request.ts:492`, `apps/desktop/src/daemon/daemon-work-items.ts:676`, `apps/desktop/test/daemon-stay-merge.test.ts`, `docs/architecture.md:34`, `docs/architecture.ko.md:34`, `agentory/threads/1798318088-the-background-work-stays-while-a-check-runs/changelog.md`, `agentory/threads/1798318088-the-background-work-stays-while-a-check-runs/gaps.md`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round6.test.ts` and `node scripts/test-in-electron.mjs test/test_tmp_round6c.test.ts`, both at the target; executed `git grep -n -E 'the lists show as held for them|no mark the wait reads|that only you can move on|목록이 사람을 기다린다고' -- docs apps agentory/threads/1798318088-the-background-work-stays-while-a-check-runs`; read `apps/desktop/src/daemon/merge-waits.ts:117`, `apps/desktop/src/daemon/daemon-bring-up.ts:203`, `apps/desktop/src/daemon/daemon-pull-request.ts:752`
```

Why it matters: a person marks a step as taken and quits. The commit of that mark is refused, for example by a hook. Owlery shows "Put that right", so nothing goes on without the person. The background process stays for six hours all the same. It then says: "Owlery stopped waiting for the merge in the background after six hours. The merge goes on once Owlery is open". The person opens Owlery, and the merge does not go on.

`docs/architecture.md:34` says the opposite: "A merge that waits for the person keeps no daemon: one the lists show as held for them, such as a draft, but where they show it so because Owlery could not read it for an hour". The issue's *Done when* asks that the daemon ends once no merge waits "on something that comes without them".

The lists and the wait read two different things.

- **The commit that was refused.** `merge-waits.ts#waitShown` puts `personHold: "commit"` into the lists alone. `WatchWaits.mergeWait` reads the store, which never holds that value. In the probe the lists said `personHold: "commit"` and `heldForPerson: true`, and the wait stood as `merge`. The daemon asked for no exit over 60 idle waits, and ended with `wait limit` and the notice above. No record names this case. The same holds for a refused commit of a change of the route, of a reversal and of the branch's new name.
- **A hold with `heldForPerson` and no `personHold`.** `gaps.md` *Not done* and `changelog.md` *What to know* name these: the base was merged in once at the same commits without success, and a cut stage's files hold the merge. In the probe, with the answer of the cut stage's unit put in its place, the lists said `heldForPerson: true`, the wait stood, and the same notice came. That a record names the case is no ground for it, since the policy says otherwise in the same change, and since the notice is false there too.

The wait cannot read `heldForPerson` alone. The first minutes of a check that GitHub does not list yet carry it too, and phase 2 kept the wait for them with reason. So the read has to say that this one hold ends by itself.

The search printed four places: the rule in each edition of `docs/architecture.md`, a bullet of `changelog.md` *What to know*, and a bullet of `gaps.md` *Not done*. The rule becomes true with the fix and stands. The other sentences are below, and the row `merge` of H1 in `frame/design.md`, which names `personHold` alone, is the orchestrator's to correct. A search on words is a sample. `trail/phases/phase-2.md` *Limits* says it too and is a record of its phase.

```ts
// apps/desktop/src/daemon/daemon-work-items.ts: the refused commit, taken out of `workItemOf`, which calls it for `refused`
  /** The commit the merge of the work item waits for whose last try was refused, as the lists say it (`merge-waits.ts#waitShown`), or null. The merge waits for the change of the route before it is judged by anything the words commit. */
  refusedCommitOf(item: Held["item"]): RefusedCommit | null {
    if (item.routeChange === null) return this.word.refusedOf(item);
    const owed = this.route.routeOwedOf(item);
    return owed?.waits === "retry" && item.route !== null ? routeCommit(item.route.route, owed.why, this.word.markWaits(item.id)) : null;
  }

// apps/desktop/src/daemon/watch-waits.ts: a third argument of the constructor, and a line of `mergeWait` after the one that reads `personHold`
    /** Whether git refused a commit the work item's merge waits for, which the lists say as the person's hold and the store does not hold (`daemon-work-items.ts#WorkItemsSubject.refusedCommitOf`). */
    private readonly commitRefused: (workItemId: number) => boolean,

    if (this.commitRefused(item.id)) return [];

// apps/desktop/src/daemon/daemon-pull-request.ts: `workItems` of `PullRequestUses` picks `refusedCommitOf` too
    this.waits = new WatchWaits(() => this.watched(), uses.holdEnds, (id) => {
      const item = this.store.workItem(id)?.item;
      return item !== undefined && this.workItems.refusedCommitOf(item) !== null;
    });

// the same file, `MergeLearnt`
  /** The merge is held for a check GitHub does not list yet, which the hold calls the person's before anybody knows it (`merge-holds.ts#UnlistedChecks`). */
  unlisted?: true;

// the same file, the first line of `heldBy` in the read of the merge
      if (unlisted !== undefined) learnt.unlisted = true;

// the same file, where the read's end is told to the waits
    // A hold only the person ends that carries no `personHold`, such as what a cut stage left, but not a check GitHub lists a moment later, nor a release's hold, whose end `holdEnds` says.
    const persons = read.heldForPerson === true && read.personHold === undefined && read.releaseHold === undefined && learnt.unlisted !== true;
    this.waits.judged(item.id, { judged: came.is === "judged", given: learnt.given === true && read.changesHold === undefined && !persons, asked: this.mergeAsks.get(item.id)?.unread !== undefined });
```

The fix owes a case for a refused commit, one for a hold with `heldForPerson` alone, and one that keeps the wait while GitHub does not list a check yet, in `apps/desktop/test/daemon-stay-merge.test.ts`. `daemon-pull-request.ts` stands at 981 lines and the limit is 1,000, so the lines above need their room. The words that change with it:

```md
<!-- changelog.md, "What to know", the third bullet, with finding 2 left as it is -->
- One kind of release that only you can move on keeps the process for the six hours too, and is told at their end like the others: one that waits for a pull request into its branch that is no work item's.

<!-- gaps.md, "Not done", in place of "Some merges and releases that only the person ends keep the daemon to the six hours:" and its two bullets -->
A release whose close has not begun, and that waits for a pull request into its branch that is no work item's of its own, keeps the daemon to the six hours, though the person ends that wait. Its close carries no mark the wait reads.
```

```aicd
verdict: fixed aa73b2479
answer: The wait for a merge ends where a read that judged the merge left `heldForPerson` with no `personHold` (`watch-waits.ts#onItsWay`), and where git refused a commit the merge waits for, which the lists alone hold and the wait now asks of `daemon-work-items.ts#refusedCommitOf`, the reading the lists are built from. It stands at a check GitHub does not list yet, which the read now names (`MergeLearnt.unlisted`), and at a release's hold, whose end `holdEnds` gives. Three cases of a running daemon were added, a refused commit, a cut stage's files and a check GitHub does not list yet, and each was red with its line taken out. A mutant of `onItsWay` survived, the read of `personHold`; `stay.test.ts` "is no merge a read found held for the person by a hold with no name of its own" turns it red since `560fb03ae`. `daemon-pull-request.ts` stands at 980 lines, since the type `MergeLearnt` moved to `watch-waits.ts`; no exception was added. The finding's search prints the rule of the two editions alone, which names the holds that end a wait and the ones that end none. False of HEAD since this fix: the choice on `heldForPerson` in `trail/phases/phase-2.md`, and the bullet of its limits on a merge held with no `personHold`; such a hold now ends the wait. Cases that drive another program: `apps/desktop/test/daemon-stay-persons.test.ts` "ends where a hook refused the commit": the change of the route stands on the merge's wait, shown reached by the wait for it, and the client's leave stands on the hold in the lists, shown reached by the wait for `personHold`; `apps/desktop/test/daemon-stay-persons.test.ts` "ends where a cut stage's files hold the merge" and "stays while GitHub does not list a check": the change of what holds the merge and of GitHub's answers stands on both waits with the client gone, shown reached by the wait in `leaves`; none in `apps/desktop/test/stay.test.ts`: values alone
location: `apps/desktop/src/daemon/watch-waits.ts`, `apps/desktop/src/daemon/daemon-pull-request.ts`, `apps/desktop/src/daemon/daemon-work-items.ts`, `apps/desktop/test/daemon-stay-persons.test.ts`, `apps/desktop/test/stay.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798318088-the-background-work-stays-while-a-check-runs/changelog.md`, `agentory/threads/1798318088-the-background-work-stays-while-a-check-runs/gaps.md`, `agentory/threads/1798318088-the-background-work-stays-while-a-check-runs/frame/design.md`
```

### 2. A release that waits for somebody's pull request into its branch is said, at the six hours, to go on once Owlery is open

```aicd
severity: should
kind: frame gap
location: `apps/desktop/src/daemon/daemon-release-close.ts:280`, `apps/desktop/src/daemon/stay.ts:55`, `agentory/threads/1798318088-the-background-work-stays-while-a-check-runs/changelog.md`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round6.test.ts` at the target; read `apps/desktop/src/daemon/release-close.ts:100`
```

Why it matters: a release has all its work merged, and a pull request that is no work item's stands open into its branch. Owlery shows that the release waits for the person, `heldForPerson: true`, with "Waits for the pull requests open into `release/next` to merge or close: #1002". The person quits. The process stays for six hours and then says: "Owlery stopped waiting for the release's close in the background after six hours. The close goes on once Owlery is open". Opening Owlery changes nothing, since the pull request has to merge or close first. The person is told the wrong thing to do.

`ReleaseCloseSubject.goesOn` reads `close.stops`, and `release-close.ts#closeOwed` gives this hold no `stops` before the close has begun. `gaps.md` *Not done* and `changelog.md` *What to know* say that the process stays there. Neither says that the notice is then false.

The severity is not `must`: *Done when* names a merge, and the rule in `docs/architecture.md` keeps the daemon for a release whose work has all merged. Another person or another machine can also merge that pull request while this one is away, and the timed read would then go on with the close. So whether the process should stay there is a choice.

```md
The frame gives a release's wait an end where its close carries a stop for the person, and names no release whose close waits for the person before it has begun. Two choices stay open.

1. The process stays, since somebody else can merge the pull request, and the notice says what the release waits for. `noticesAtLimit` then reads `close.heldForPerson` of the release in the lists and says for it: "Owlery stopped waiting for the release's close in the background after six hours. The close waits for you". It costs one sentence and one case of `stay.test.ts`.
2. The process ends, as beside work still to merge. The close's read then keeps that it waits for such a pull request, as it keeps `unmerged`, and `goesOn` reads it. `close.heldForPerson` alone does not say so, since the first minutes of a check that GitHub does not list yet carry it too.
```

```aicd
verdict: fixed aa73b2479
answer: Choice 1, in own words: "The close still waits for a pull request into its branch to merge or close" in place of "The close waits for you", since somebody else can merge it. The lists hold the same marks for a check GitHub does not list yet, `heldForPerson` with no `stops`, so the notice does not read them: the wait of the release carries `othersOpen`, which `closeOwed` gives with its sentence and which goes when another sentence takes that one's place (`560fb03ae`). A check that is not listed yet keeps "The close goes on once Owlery is open". The bullet of `trail/phases/phase-2.md` *Limits* on such a release stays true, and `trail/phases/phase-4.md` names the words of a release that goes on alone. Each break of the way from `closeOwed` to the notice was red. Cases that drive another program: `apps/desktop/test/daemon-stay-release.test.ts` "stays to the limit for a release into whose branch": the client's leave stands on the close's wait for the pull request, shown reached by the wait for that sentence, the move of the clock on the stay, shown reached by the pause and the wait read after it, and the close of the pull request on the daemon's end asked, shown reached by the wait in `ended`; none in `apps/desktop/test/stay.test.ts`, `apps/desktop/test/release-close.test.ts`: values alone
location: `apps/desktop/src/daemon/stay.ts`, `apps/desktop/src/daemon/release-close.ts`, `apps/desktop/src/daemon/release-close-stops.ts`, `apps/desktop/src/daemon/daemon-release-close.ts`, `apps/desktop/test/stay.test.ts`, `apps/desktop/test/release-close.test.ts`, `apps/desktop/test/daemon-stay-release.test.ts`, `agentory/threads/1798318088-the-background-work-stays-while-a-check-runs/changelog.md`, `agentory/threads/1798318088-the-background-work-stays-while-a-check-runs/gaps.md`, `agentory/threads/1798318088-the-background-work-stays-while-a-check-runs/user-flow.md`
```

### 3. One local git read that fails while a release holds delegated work back ends the background process, and nobody is told

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-release-close.ts:532`, `apps/desktop/src/daemon/daemon-release-close.ts:549`, `apps/desktop/src/daemon/release-left-out.ts:97`, `apps/desktop/test/release-left-out.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round6e.test.ts` at the target; read `apps/desktop/src/daemon/release-left-out.ts:112`
```

Why it matters: a release closes and holds back a merge the person also gave Owlery. One git read of that work item's branch fails once. The process ends a minute later. The release is not closed, the held merge is not made, and no notification comes, until the person opens Owlery again. It is rare, since it needs a local git that fails at that read, and nothing is lost.

`mayLeaveOut` answers `false` both where the routing keeps the merge with the person and where a read failed. `openClose` takes that as work the close waits for and adds the release to `unmerged`, so `goesOn` is false. `holdEnds` then says `stops`, which ends the held merge's wait too. The read at the daemon's end does not repair it, since `readAll` reads only the releases that still keep the daemon. In the probe the wait stood as `release` before the read and was gone after one failed `git rev-parse` of `refs/heads/feat/work-2`. The daemon ended with `idle` and no notice. The same daemon stayed after a failed `git fetch` of the release's tip, which marks the wait `unsettled`. S5 of `frame/design.md` asks that of a merge where git fails as it is judged.

What the replaced lines handle: a routing that leaves Owlery the merge, a routing that keeps it with the person, no branch yet, and a read that failed, a branch that is gone among them. The fix keeps the first three. For the fourth, the close still waits for the work item and names it, and the wait keeps what the last read that could tell gave, as `unsettled`. A branch that somebody deleted by hand fails at each read, so a daemon that knew nothing of it before then stays to the limit.

```ts
// apps/desktop/src/daemon/release-left-out.ts: the end of `mayLeaveOut`, whose answer becomes `Promise<boolean | null>`, null where a read failed
  } catch {
    return null;
  }

// apps/desktop/src/daemon/daemon-release-close.ts, `openClose`
    // Whether git could not say of one of them. The close waits for it at this read, and the next one asks again.
    let untold = false;
    for (const { item } of this.uses.store.workItems()) {
      if (!delegated.has(item.id)) continue;
      const may = await mayLeaveOut({ folder, git, tip }, item);
      if (may === true) owlerys.add(item.id);
      else if (may === null) untold = true;
    }

    // the same method, in place of the two lines that keep `unmerged`
    if (untold) learnt.unjudged = true;
    else if (workItems.some(({ archived, pullRequest }) => !archived && pullRequest?.state !== "merged")) this.unmerged.add(asRead.id);
    else this.unmerged.delete(asRead.id);
```

The docstring of `mayLeaveOut` says "it may not" of a read that fails, and the cases of `release-left-out.test.ts` whose git fails expect `false`. Both change with it.

```aicd
verdict: fixed aa73b2479
answer: `mayLeaveOut` answers null where a call of git failed, and the close then waits for the work at that read, while the release's wait keeps the last word that stood, as `unsettled`. Two departures from the round's text. A branch that is gone and a routing of the worktree that does not read still answer false, since only the person ends them and a daemon would otherwise stay six hours for them; which it is, one `git for-each-ref` says. And where work that is known to wait stands beside work git could not say, `unmerged` is set as before. What the replaced lines handled, each in `release-left-out.test.ts`: a routing that leaves Owlery the merge, one that keeps it with the person, no branch yet, a branch that is gone and a worktree's routing that does not read, each kept with its answer; dropped: false for any other call of git that fails, a head and a tip that share no commit among them, which is null now, since git's failure there reads as any other (`gaps.md` says what that costs). Cases that drive another program: `apps/desktop/test/daemon-stay-release.test.ts` "stays while git does not say whose merge": the failure of git stands on a close that has judged the work, shown reached by the wait for the settle's sentence, the client's leave on a read that git failed, shown reached by the wait for the sentence of the work, and git's answer on the stay, shown reached by the pause; none in `apps/desktop/test/release-left-out.test.ts`: git and the function alone
location: `apps/desktop/src/daemon/release-left-out.ts`, `apps/desktop/src/daemon/daemon-release-close.ts`, `apps/desktop/test/release-left-out.test.ts`, `apps/desktop/test/daemon-stay-release.test.ts`, `agentory/threads/1798318088-the-background-work-stays-while-a-check-runs/gaps.md`
```

### 4. Where more than three merges and releases still wait at the six hours, the notification does not say that Owlery stopped waiting

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/daemon-notices.ts:105`, `apps/desktop/test/daemon-notices.test.ts:440`, `apps/desktop/test/daemon-stay-limit.test.ts:101`, `agentory/threads/1798318088-the-background-work-stays-while-a-check-runs/gaps.md`
evidence: executed `git grep -n 'things happened' -- apps docs agentory/threads/1798318088-the-background-work-stays-while-a-check-runs`; read `apps/desktop/test/daemon-stay-limit.test.ts:101`, `apps/desktop/src/daemon/daemon-notices.ts:80`
```

Why it matters: a release waits at its check with three merges held behind it, which a day of several work items gives. The six hours end, and the person reads "4 things happened in 3 work items". Nothing happened. Owlery stopped, and four things wait until it is opened. The issue asks that "the person is told where the bound ended a merge's wait", and this sentence reads as good news, so the person has no reason to open Owlery.

S20 of `frame/design.md` asks that they are told together and counted as other notices are. The issue leaves the grouping open, and not whether the sentence says what it is about. `gaps.md` *Not done* and `changelog.md` disclose the count.

The search printed the one sentence in `daemon-notices.ts`, the cases that hold it, those of other notices in `daemon-notices.test.ts` and `notices-with-no-window.test.ts`, which stay, `gaps.md`, and `trail/phases/phase-4.md`, which records its run. `changelog.md` and `user-flow.md` say that one notification counts them, which stays true. A search on words is a sample. The fix leaves one place: more than three notices in up to three work items go as the first one's words "and 1 more", which can also name something else first.

```ts
// apps/desktop/src/daemon/daemon-notices.ts, `Gathered`
  /** Whether it tells of something the daemon stops waiting for as it ends (`NoticesSubject.stopsWaiting`), whose notices set it. */
  stopped?: true;

// `stopsWaiting`
    this.gathered.push(...notices.map((notice) => ({ ...notice, of: workItemsOf(notice, { workItems: [] }), holds: [], stopped: true as const })));

// `toTell`, in place of its last line
  const counted = `${String(gathered.length)} things happened${items === 0 ? "" : ` in ${String(items)} work item${items === 1 ? "" : "s"}`}`;
  const stopped = gathered.filter((each) => each.stopped === true).length;
  // What the daemon stopped waiting for did not happen, so the words say that it waits.
  const body = stopped === 0 ? counted : `Owlery stopped waiting in the background after six hours. ${String(stopped)} ${stopped === 1 ? "merge or release waits" : "merges and releases wait"} until Owlery is open${stopped === gathered.length ? "" : `, and ${String(gathered.length - stopped)} more happened`}`;
  return [{ title: "Owlery", body, opens: "window" }];
```

```md
<!-- gaps.md, "Not done", in place of the paragraph that opens "Where the six hours end the wait of more than three merges and releases" -->
Where the six hours end the wait of more than three merges and releases, the person gets one notification that says that Owlery stopped waiting and counts them. It names none of them, and the window it opens shows what still waits.
```

```aicd
verdict: fixed aa73b2479
answer: In own words, which count merges and releases apart: "Owlery stopped waiting for 3 merges and 1 release in the background after six hours. Open Owlery to go on", with ", and 1 other thing happened" before the period where other notices go with them. The round's words said "merge or release waits until Owlery is open", which is not so of a release that waits for somebody's pull request. Where more than three go in up to three work items, the one of what Owlery stopped waiting for goes first, so "and 1 more" follows it. What the replaced last line of `toTell` handled, the count of notices with nothing the daemon stopped waiting for, is kept, held by the cases of `daemon-notices.test.ts` that the finding's search prints, with `notices-with-no-window.test.ts`; those stay, and so does the line of `trail/phases/phase-4.md`, the record of its run, whose words are false of HEAD. The run on the real path was taken again and handed the new words. Cases that drive another program: `apps/desktop/test/daemon-stay-limit.test.ts`, the case of S20, changed in the words it expects alone: its limit stands on the four waits, shown reached by the wait for them; none in `apps/desktop/test/daemon-notices.test.ts`: values and the suite's stand-in for the program
location: `apps/desktop/src/daemon/daemon-notices.ts`, `apps/desktop/src/daemon/stay.ts`, `apps/desktop/test/daemon-notices.test.ts`, `apps/desktop/test/daemon-stay-limit.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798318088-the-background-work-stays-while-a-check-runs/changelog.md`, `agentory/threads/1798318088-the-background-work-stays-while-a-check-runs/gaps.md`, `agentory/threads/1798318088-the-background-work-stays-while-a-check-runs/user-flow.md`, `agentory/threads/1798318088-the-background-work-stays-while-a-check-runs/frame/design.md`
```

### 5. The page of what a stay costs says that the time between two reads counts from the end of a read, which is not so of a release

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/measurements/daemon-stay.md:44`, `apps/desktop/test/daemon-stay-calls.test.ts:123`
evidence: executed `git grep -n -F 'counts from the end of' -- apps docs`; read `apps/desktop/src/daemon/daemon-release-close.ts:309`, `apps/desktop/src/daemon/daemon-release-close.ts:241`
```

Why it matters: `docs/architecture.md` *Memory design* sends a reader to this page for the calls. The page says "That time counts from the end of a read, so an hour holds fewer". It holds for the reads of a pull request. The timer of the closes sets itself again as it fires (`ReleaseCloseSubject.arm`), so an hour holds all 30 reads of a release, and one more at each merge of its work the store takes (`storeChanged`). The figures 90 and 60 are then what an hour takes and not a most. They stay far below the limit of 5,000, so nobody is harmed by the difference.

The search printed the two places below.

```md
<!-- apps/desktop/measurements/daemon-stay.md:44, in place of its last sentence -->
For a pull request that time counts from the end of a read, so an hour holds fewer. A release's reads begin that far apart, and one more follows where one of its work items has just merged.
```

```ts
// apps/desktop/test/daemon-stay-calls.test.ts:123
/** How many reads an hour holds that stand the time given apart: at most, for a pull request, whose time counts from the end of the read before, and for a release's timed reads, which begin that far apart, as many. */
```

```aicd
verdict: fixed aa73b2479
answer: The page says that the time counts from the end of a read for a pull request alone, and that a release's reads begin that far apart with one more where one of its work items has just merged. The docstring of the case's helper says the same. The search `counts from the end of` prints these two places alone. The nit is taken too: the row of *Rule changes* names the releases. Cases that drive another program: none in `apps/desktop/test/daemon-stay-calls.test.ts`: a docstring alone changed
location: `apps/desktop/measurements/daemon-stay.md`, `apps/desktop/test/daemon-stay-calls.test.ts`, `agentory/threads/1798318088-the-background-work-stays-while-a-check-runs/frame/design.md`
```

## Confirmations

What matched: what the issue asks. The daemon stays for a merge while a check, a workflow run, a tip of the base or a release that goes on holds it, makes the merge, and ends (`apps/desktop/src/daemon/watch-waits.ts:124`, `apps/desktop/src/daemon/daemon-clients.ts:589`). It ends for a draft, a review that requests changes, a head with no cleared inspection, a failed check and a stopped or parked chain. The limit ends the rest, and each merge and release that still waits is told. Findings 1 to 4 are where that does not hold.

What matched: what worked before still does. A daemon with nothing to wait for ends after its idle wait. "Quit Owlery Completely…" and a signal ask none of the waits, and no notice of the limit is gathered on that way, since `idled` alone gathers it. A daemon of another build that only waits is replaced (`apps/desktop/src/main/daemon-client.ts:33`), and the next one counted its own stay in the probe.

What matched: the cases protect it. The seams the diff touches are the watch's end of a read into `WatchWaits.judged` and `drop`, the clients' subject into `ReleaseCloseSubject.stays` and `readAll`, the wiring into `holdEnds`, and the end at the limit into `NoticesSubject.stopsWaiting`. Each has a break in `trail/phases/phase-2.md` or `trail/phases/phase-4.md` that a named case failed on, with the tests command over both sides. So this round broke no seam again. The cases of S3 to S7, S10, S13 and S18 to S21 were read whole.

What matched: the act decides by what the step after decides by, but for findings 1 and 2. A held merge and its release ask one function, `apps/desktop/src/daemon/release-hold.ts` `holdingRelease`. The waits are read again after each wait of `idled`. The notices are made of the waits just judged and of the lists of the same moment. A muted work item loses its own notice alone, and is not in the count of the others.

What matched: the Mac asleep across the limit. The six hours go by the system's clock, the last read comes before the limit is judged, and a merge that came to be owed meanwhile is made at that read. Six reads in a row follow where GitHub does not answer, and the count begins again after another sleep.

What matched: the figures. The table of `apps/desktop/measurements/daemon-stay.md` agrees with `daemon-stay-calls.test.ts` in the calls of each read, and with the constants in the reads an hour. The memory in `changelog.md`, about 28 MB, is the page's. The two editions of `docs/architecture.md` say the same in each changed sentence.

What `case-candidates.mjs` printed, line by line:

- `paired bodies` of `memory-measurement.test.ts:173` and `package.test.ts:43`: both stand. One refuses a scenario the memory measurement does not have, the other a signing key that stands alone. They share the form of a refusal and no fact.
- `unreached export` `STAY_SECONDS` of `test/memory-stay.ts:19`: stands. The case of `stayTable` reads its three seconds through the header of the table, and the launch takes its samples at them.
- `unreached export` `StaySample` of `test/memory-stay.ts:27`: stands. It is the type of `StayRun.samples`, which the case of the table builds.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` still holds the watch's read of a pull request and Owlery's merge of it, and the lines it gained only hand what that read learnt to `watch-waits.ts`, where the wait is judged.

Cases that drive another program:

- `apps/desktop/test/daemon-stay-merge.test.ts` "stays while a workflow run": the client's leave stands on the merge having been judged, shown reached by the wait in `leaves`; the end of the workflow run stands on a read that saw the check, shown reached by the wait for the `checks` wait; the reads of the store and the remote stand on the exit, shown reached by `exit`
- `apps/desktop/test/daemon-stay-merge.test.ts` "brings the branch up": the end of the workflow run stands on a read begun after the base moved, shown reached by the wait for two more views; the read of the remote stands on the exit, shown reached by `exit`
- `apps/desktop/test/daemon-stay-merge.test.ts` "goes on through reads": each answer given back stands on a failed read, shown reached by the wait for both waits unsettled; the end of the runs stands on a read that judged again, shown reached by the wait for none unsettled
- `apps/desktop/test/daemon-stay-merge.test.ts` "ends once each merge waits for the person": the span with no exit stands on the first draft having been read, shown reached by the wait for one wait
- `apps/desktop/test/daemon-stay-merge.test.ts` "ends once each merge waits for %s": the change that hands the merge over stands on the client having left, shown reached by the wait in `leaves`; the reads of the store stand on the exit, shown reached by `exit`
- `apps/desktop/test/daemon-stay-merge.test.ts` "stays for a merge its first read asked": the leave stands on the merge asked with its end unread, shown reached by the wait for that wait
- `apps/desktop/test/daemon-stay-merge.test.ts` "holds no wait for a work item": the drop stands on both merges judged, shown reached by the wait for two waits
- `apps/desktop/test/daemon-stay-limit.test.ts` "makes at the last read a merge": the change of GitHub's answers stands on no read under way, shown reached by the wait for `watching`; the read of the store stands on the notices' program running, shown reached by the wait for its run
- `apps/desktop/test/daemon-stay-limit.test.ts` "ends at the limit with nothing told", "ends at the limit in a daemon that was given no program" and "tells two merges and the two releases": the move of the clock stands on the client having left, shown reached by the wait for `clients.size` in `leaves`; what was told stands on the exit, shown reached by `exit`
- `apps/desktop/test/daemon-stay-release.test.ts` "stays through the settle", "reads the close once more at the limit" and "ends beside delegated work": the leave stands on the sentence of the close, shown reached by the wait for it; the move of the clock and the checks let go stand on the client having left, shown reached by the wait in `leaves`; the reads of the merges stand on the exit, shown reached by `ended`
- `apps/desktop/test/daemon-release-hold.test.ts` "keeps no daemon with no client" and "keeps a daemon with no client until the release is tagged": the leave stands on the held sentences, shown reached by the wait for them; the reads of the merges stand on the exit, shown reached by the wait for it
- `apps/desktop/test/daemon-stay-calls.test.ts`, each case, through `oneRead`: the first read stands on the client having left, shown reached by the wait for `clients.size`; the count stands on the read's end, shown reached by awaiting it and the read of the comments
- `apps/desktop/test/memory-stay.ts`, which `memory.test.ts` runs for a measurement alone: the reading with the window stands on the first read of the pull request, shown reached by the wait for it; the readings after the quit stand on the app being gone, shown reached by `untilGone`
- none in `apps/desktop/test/stay.test.ts`, `apps/desktop/test/release-close-stays.test.ts`, `apps/desktop/test/daemon-notices.test.ts`, `apps/desktop/test/memory-measurement.test.ts`: values alone; `apps/desktop/test/stay-merges.ts`, `apps/desktop/test/memory.ts`, `apps/desktop/test/memory.test.ts`: the helpers and the launch the cases above read through

## Nits

| What differs | Location |
|---|---|
| The rule row says that the daemon at the bound "tells the merges it stops waiting for", and the build and the document tell the releases too | `agentory/threads/1798318088-the-background-work-stays-while-a-check-runs/frame/design.md` *Rule changes* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether macOS shows the notification of the limit under Owlery's name, which needs a signed app with the person's permission | `agentory/threads/1798318088-the-background-work-stays-while-a-check-runs/gaps.md` *Not done* | a person with the release's signed app |
| Whether the whole suite, the lint and the typecheck pass at this tree | `agentory/threads/1798318088-the-background-work-stays-while-a-check-runs/gaps.md` *Not verified* | the orchestrator's broad run |
| Whether the memory a stay takes stays level over hours, which the page itself says nobody has read | `apps/desktop/measurements/daemon-stay.md` *What this did not read* | whoever measures it next |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_round6.test.ts`, its first case: a step marked taken whose commit a hook refuses, the client gone, the clock moved six hours | the lists held `personHold: "commit"` and `heldForPerson: true`; the wait stood as `merge`; no exit over 60 idle waits; then `wait limit` and "The merge goes on once Owlery is open" |
| the same file, its second case: a release with a pull request that is no work item's open into its branch | the close held `heldForPerson: true` and no `stops`; the wait stood as `release`; then `wait limit` and "The close goes on once Owlery is open", with the pull request still open |
| the same file, its third case: a daemon whose reads GitHub never answered since its start, the client gone | it ended with `idle` and no wait, and both merges stayed open. No read had judged them, as S5 of `frame/design.md` has it |
| `node scripts/test-in-electron.mjs test/test_tmp_round6c.test.ts`, its first case: the unit that tells what a cut stage left answers that it could not | the lists held `heldForPerson: true` and no `personHold`; the wait stood; `wait limit` and the merge's notice |
| `node scripts/test-in-electron.mjs test/test_tmp_round6c.test.ts -t 'L:'`: two rows of *Cases left out*, a daemon ended during its stay and one given no program for notifications | the first told nothing and left both pull requests open, the next daemon read both and stayed for them, and ended at its own limit with "notifications not shown, the daemon was given no program that shows them" in its log |
| the same, before the case waited for the client to have left | the probe moved the clock before the stay began, and no exit came: a fault of the probe |
| `node scripts/test-in-electron.mjs test/test_tmp_round6e.test.ts`: a release that holds a delegated merge back, with no failure, with one failed `git rev-parse` of the held branch, and with one failed `git fetch` | stayed with no failure; ended with `idle` and no notice after the failed `rev-parse`; stayed, `unsettled`, after the failed fetch |
| `node scripts/test-in-electron.mjs test/stay.test.ts test/release-close-stays.test.ts test/daemon-notices.test.ts test/citations.test.ts test/file-sizes.test.ts test/memory-measurement.test.ts` | 6 files, 148 cases passed |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | one file: `daemon-pull-request.ts`, 981 lines, 968 at the merge base |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | the three lines judged above |
