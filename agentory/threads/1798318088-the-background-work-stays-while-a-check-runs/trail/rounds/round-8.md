# Review round 8: 1798318088-the-background-work-stays-while-a-check-runs

```aicd
target: f45646d0e5813f1500eb581b3e4fbefd807b136b, fixes 9e7ae8bdcfb8dedd169a3e95084f3e9a296204d3..f45646d0e5813f1500eb581b3e4fbefd807b136b
```

This round answers the two findings of round 7 and reads what their fix changed beyond them. The merge of `release/next` in the range brought the suite's launcher alone and touched no file of this work, so nothing of it is judged here.

What it carried from rounds 6 and 7 is where the waits, the notices and the holds of a merge live. Every verdict was reached again.

The probes ran real daemons from a clone at the target, over real git and the suite's stand-in for `gh`. `test_tmp_round7.test.ts` and `test_tmp_round7h.test.ts` are round 7's, and `test_tmp_round8.test.ts` is new. They stand in that clone and not in the branch.

## Findings

### 1. The background process stays six hours for a merge whose inspection the base lapsed, though GitHub answers, and then says that the merge goes on once Owlery is open

```aicd
severity: must
kind: promise not shown
regression: round-7#1
recurs: round-7#1
location: `apps/desktop/src/daemon/watch-waits.ts:154`, `apps/desktop/src/daemon/watch-waits.ts:173`, `apps/desktop/src/daemon/daemon-pull-request.ts:680`, `apps/desktop/src/daemon/daemon-wiring-pull-request.ts:67`, `apps/desktop/test/daemon-stay-persons.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round8.test.ts` at the target, at `9e7ae8bdc`, and at the target with the lines below; read `apps/desktop/src/daemon/chain/pull-request.ts:267`, `apps/desktop/src/daemon/base-gained.ts:134`, `apps/desktop/src/daemon/daemon-reads.ts:219`
```

Why it matters: `WatchWaits.mergeWait` and `comesUnjudged` are the units. A work item stands on another one's branch and took back some of that one's work. Its inspection is cleared, the person gave Owlery the merge, and they quit. The base then gains the other work item's commit, and the clone's base moves with it, by a fetch of Owlery's for another merge or by one the person makes. That lapses the inspection at the same head. Only the person can move the merge now, with "New inspection". The background process stays for six hours all the same. It then says: "Owlery stopped waiting for the merge in the background after six hours. The merge goes on once Owlery is open". The person opens Owlery, and the merge does not go on.

S4 of `frame/design.md` says that a merge with "no cleared inspection at its head" keeps no daemon. The fix took away the memory that a read had judged the merge, on the ground that such a read leaves its hold in the store or in the branch. This read does neither, and that is where the defect comes from.

The read that judges the merge asks git for the inspection at the head, finds none cleared, and leaves a sentence with no mark of the person's (`mergeOwed`, "No inspection is cleared at the pull request's head"). The daemon's own reading of the branch is older. With no client nobody makes it again, so it still says cleared at that head. `comesUnjudged` then finds the head equal, the inspection cleared and no hold, at every read, though GitHub answers each one.

In the probe the store held that sentence with no failure, the wait stood as `merge`, `unsettled`, and the daemon asked for no exit over 48 idle waits. Past the six hours it ended with `wait limit` and the notice. A window that connected then showed the inspection as lapsed. At `9e7ae8bdc`, the target of round 7, the same probe ended with `idle` and told nothing, so the fix pass brought the defect.

It is the one such hold the round found. The answers of `mergeOwed` and the other ends of `mergeRead` were read one by one for a judged read that leaves no mark in the lists. A choice, a base, a draft, another head, a missing folder, a routing that names another party and a record each leave one. A head with no cleared inspection leaves none. A branch that is gone leaves none while something runs in the work item, and the daemon is at work then. At another head than the stored one the head itself ends the wait, so the case needs an inspection that lapses at the same head, which is what a base does.

It is rare. The severity is `must` all the same, since *Done when* says of the stay that it "ends once neither is left", and the rule of `docs/architecture.md` says that a merge "whose inspection lapsed since" keeps no daemon.

The design holds: one text of the lists, and one reading of the branch, that the wait reads. It lacks no further condition in `mergeWait`. It lacks that the read which judges the merge brings the reading of the branch up to date where the two disagree. `mergeRead` has the inspection in its hand at that place, and the daemon already has a way to read one branch now, which the fix pass used after a reversal:

```ts
// apps/desktop/src/daemon/daemon-pull-request.ts, `mergeRead`, after the line that sets `learnt.given`
    // The daemon's own reading of the branch can be older than this one, as where the base gained what lapses the inspection at the same head while no window was open. The wait for the merge and the lists read that one, so it is read again.
    if (found.given && !found.cleared && this.branches.get(item.id)?.inspection?.state === "cleared") this.readBranchNow(item.id);

// the same file, in `PullRequestUses`, with a private field of that type the constructor sets
  /** Has the work item's branch read again (`daemon-reads.ts#ReadsSubject.readBranchNow`). */
  readBranchNow: (workItemId: number) => void;

// apps/desktop/src/daemon/daemon-wiring-pull-request.ts, beside `holdEnds`
    readBranchNow: (workItemId) => parts.reads.readBranchNow(workItemId),
```

With these lines the daemon ended with `idle` in the probe, and told the person "Inspection lapsed", which is what they have to act on. The round also tried a second memory in `WatchWaits` of the merges a read found not given. It ended the daemon too, but told nothing, so it is the worse of the two. The fix owes the probe's first case as a case of the daemon, in `daemon-stay-persons.test.ts` or a file beside it. The sentence of `comesUnjudged` and the one at the end of the row `merge` of H1 then need one word more each:

```md
<!-- the docstring of `comesUnjudged` -->
A read that judged the merge and found it not on its way leaves the hold in the store, or the branch, read again where that read found no cleared inspection, does not give the merge.

<!-- frame/design.md, H1, the last sentence of the row `merge` -->
A read that judges the merge and finds it held leaves that hold, or has the branch read again where it finds no cleared inspection at the head, which ends it
```

```aicd
verdict: fixed d132f7de9
answer: Choice 1, begun in d34e273c1, in the pass's own words, since the round's lines leave one way open. `mergeRead` has the branch read again where it finds no cleared inspection at the head and the daemon's own reading of the branch says cleared, and it has the facts of a head that stayed read `anew` (`readBranchNow`, `readBranch`). `readBranch` alone reads an inspection again at the same head only where the count of the head's commits the base lacks changed, and an inspection can lapse with that count as it was: where the base stops naming the check that runs the suite, the broad gate is owed again. There the round's lines would have asked for a read of the branch at every read of the watch, and the process would have stayed the six hours. The question whether it can loop: a read of the branch makes no pull request due, so it starts no read of the watch, and each read of the watch asks for one at most and for none once the two agree, which the case holds by three more reads after the wait ended. Where git fails at that read, the reading holds no inspection or no branch, which ends the wait and asks for nothing more. By reading, what lets them go on disagreeing is a worktree that names, in no commit, another directory for the branch than the head does, or none, and then each read of the watch asks for one read of the branch. The condition stands on the inspection alone and not on `found.given`, which would only have kept a stale reading in the lists. The paths of `mergeRead` that judge a merge and leave no mark in the lists were read again, as the round lists them: no cleared inspection is the one, closed here. The paths of `mergeWait` and `comesUnjudged`, which this pass changes in no line of code: the close of `round-7#1` names each with its case, and the one it lacks is `daemon-stay-persons.test.ts` "ends where the base gained work the inspected head had taken back" (the count falls) and "ends where the base names the check that runs the suite no more" (the count stays). Five mutants, each red by those two cases: no such read; the read asked for whatever the daemon's reading says, and whatever the watch's read found, both red at the count of the reads; and `anew` dropped in `readBranch` and in the wiring, which is what the round's lines give, both red where the count stays. After the merge of `release/next` the case "stays where they marked the step taken" of `daemon-stay-answered.test.ts` starts from the step #2048 leaves beside a reversal that was not carried out: it is a step left like any other, so the lists and the wait read its hold from one text. The docstring of `comesUnjudged`, H1's row, and the two sentences of `docs/architecture.md`, in both editions, on when an inspection is read again say so. Cases that drive another program: `apps/desktop/test/daemon-stay-persons.test.ts` "a merge whose inspection the base alone lapsed", both: the leave stands on the wait for the merge alone, shown reached by `leaves`; the base's move stands on the client gone, shown reached by the wait for `clients.size` in `leaves`; the read of the store and of the notices stands on the exit, shown reached by `exit`; the count of the reads of the branch stands on three more calls of the stand-in for `gh`, shown reached by the wait for them; `apps/desktop/test/daemon-stay-answered.test.ts` "stays where they marked the step taken that stands beside": as the close of `round-7#1` states for "stays where they"
location: `apps/desktop/src/daemon/daemon-pull-request.ts`, `apps/desktop/src/daemon/daemon-reads.ts`, `apps/desktop/src/daemon/daemon-wiring-pull-request.ts`, `apps/desktop/src/daemon/watch-waits.ts`, `apps/desktop/src/daemon/inspection-state.ts`, `apps/desktop/test/daemon-stay-persons.test.ts`, `apps/desktop/test/daemon-stay-answered.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798318088-the-background-work-stays-while-a-check-runs/frame/design.md`
```

### 2. Owlery says that the merge waits for the commit of a mark that holds no merge, and the background process ends over it

```aicd
severity: should
kind: unforeseen defect
regression: round-7#1
location: `apps/desktop/src/daemon/daemon-word.ts:595`, `apps/desktop/test/daemon-stay-answered.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round8.test.ts` at the target and with the lines below; read `apps/desktop/src/daemon/pull-request-watch.ts:236`
```

Why it matters: `WordSubject.refusedOf` is the unit. A merge waits for the person to read a heavy decision, and the record also holds a step that files an issue for a finding outside the work. GitHub cannot be reached. The person reads the decision and marks that step as taken, and a hook refuses the commit of the mark. The view says: "Owlery's merge of the pull request waits for the commit of your mark of 1 step as taken, which was not made". That is not so. Once GitHub answered, Owlery merged the pull request in the probe while the hook still refused. The process also ends after a minute, so the merge is not made until Owlery is opened.

The frame says nothing of such a mark. The fix counts each mark that waits for a commit, where it counted what the last read of GitHub had counted, and the defect comes from that count. `unreadBeforeMerge` leaves a finding's step out on purpose: "a mark that held the merge would have the person wait for what the step left alone does not hold". With GitHub answering, the sentence stands until the next read, which is due at once. The same count is too high where a mark of a step that does hold the merge waits beside it: it says 2 steps, where the read says 1.

```ts
// apps/desktop/src/daemon/daemon-word.ts, `refusedOf`; `isFindingStep` comes from "../shared/finding-step"
    const owed = this.wordOwedOf(item);
    const { words, text } = this.owed.get(item.id) ?? { words: NO_WORDS, text: "" };
    // A mark of a finding's step holds no merge (`pull-request-watch.ts#unreadBeforeMerge`).
    const findings = new Set(readDecisionRecord(text).steps.filter(isFindingStep).map(({ id }) => id));
    return owed?.waits === "retry" ? wordsRefused(owed.why, this.owesName(item.id) ? item.branch : null, words, item.pullRequest?.recordHold === undefined ? undefined : { reversed: words.reversed.length, marked: words.taken.filter((id) => !findings.has(id)).length }) : null;
```

With these lines the lists showed no hold in the probe, the daemon stayed, and the merge was made once GitHub answered. In the docstring, "the merge waits for every mark and reversal that waits for a commit now" becomes "the merge waits for every reversal, and every mark but one of a finding's step, that waits for a commit now".

```aicd
verdict: deferred #2180
answer: `round-8#1` is the third finding of the chain in the wait for a merge, which stops the fixes, so this pass takes that `must` alone, and #2128's third phase takes this one in the same release. No code changed for it.
```

## Confirmations

```aicd
confirms: round-7#1
```

What holds: a hold that the person ended while GitHub does not answer keeps nothing back (`apps/desktop/src/daemon/daemon-work-items.ts:663`). Round 7's two probes were run again. The daemon stayed in both, the one that had judged the merge and the one opened with no network, and the first made the merge once GitHub answered. The lists and the wait read one text now, so neither can hold a mark the other lacks. The table of the close was held against the code: a step, a heavy decision, a reversal, a refused mark or reversal, a mended record, a question, the choice of the merge, the route and the chain each do what it says, but for the two findings above. Its list of the paths of `mergeWait` lacks the one of finding 1.

```aicd
confirms: round-7#2
```

What holds: the `check:` line of the rule names the two files of the stop again and the files of this work, in both editions (`docs/architecture.md:35`, `docs/architecture.ko.md:35`).

What matched: what the issue asks. The daemon stays for the merge the person freed offline, and makes it. A decision they reversed ends the wait once Owlery has committed the reversal and read the branch (`apps/desktop/src/daemon/daemon-word.ts:823`), also where they left before that commit. Finding 1 is where it does not end.

What matched: what worked before still does, but for finding 1. The files that read the change and were not run over it passed: `daemon-word`, `daemon-stay-release`, `daemon-stay-acts` and `daemon-stay-calls`. `tests-reading.mjs` does not list `heavy-reads.test.ts`, so the round ran `heavy-reads-merge.test.ts`, which it lists.

What matched: the cases protect it, but for the state of finding 1. The seams are the lists' text into `WatchWaits`, the reading of the branch into it, and the read of the branch after a reversal. The close claims a break of each that a named case failed on, and those cases were read.

What a person sees of a refused commit, in each order: a hold the store names and that still stands goes before it, so a second step left or a decision not read is said first. The refusal is said once that hold is gone. It goes with the commit, since the failed tries are dropped as the commit is made. After a reversal's commit the inspection reads as lapsed.

What is left once finding 1 is fixed stands only while GitHub does not answer: the reads that judge the merge set the wait right at the first answer. In that time the process can stay for a merge a later look finds held, or end before one it could make. The limits of `gaps.md` and `changelog.md` say so, and a sentence holds it. None of them is a harm the issue names.

What `case-candidates.mjs` printed, line by line:

- `paired bodies` of `release-left-out.test.ts:59` and `release-left-out.test.ts:67`: both stand. One holds the changes after which the close may leave the work out, the other the ones after which it may not.
- `paired bodies` of `memory-measurement.test.ts:173` and `package.test.ts:43`: both stand. One refuses a scenario, the other a signing key that stands alone.
- `unreached export` `STAY_SECONDS` of `test/memory-stay.ts:19`: stands. The launch takes its samples at those seconds.
- `unreached export` `StaySample` of `test/memory-stay.ts:27`: stands. It is the type of the samples the case of the table builds.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` still holds the watch's read of a pull request and Owlery's merge of it. It lost lines in this range.

One subject: `apps/desktop/src/daemon/daemon-word.ts` still holds the commits of the person's words. It gained the read of the branch that follows one of them.

One subject: `apps/desktop/src/daemon/daemon-work-items.ts` still holds the work items as a client is sent them. `pullRequestShown` is a part of that text, given a name.

Cases that drive another program:

- `apps/desktop/test/daemon-stay-answered.test.ts`, each case, through `held`: GitHub's silence stands on the hold in the lists, shown reached by the wait for `personHold`; the person's word stands on a read GitHub did not answer, shown reached by the wait for `failure`
- `apps/desktop/test/daemon-stay-answered.test.ts` "stays where they": the leave stands on the lists without the hold, and for a step on the committed mark, shown reached by `lifted` and the wait for `marksUnsent`; GitHub's answers stand on the stay with the client gone, shown reached by the wait for `clients.size` and the pause; the read of the store stands on the exit, shown reached by `exit`
- `apps/desktop/test/daemon-stay-answered.test.ts` "ends where they reversed the heavy decision": the leave stands on the daemon's answer to the reversal, shown reached by it; the read of the worktree stands on the exit, shown reached by `exit`
- `apps/desktop/test/daemon-stay-answered.test.ts` "ends where git refused the commit": the mark stands on the hook, which the case writes before it; the leave stands on the hold `commit`, shown reached by the wait for it
- none in `apps/desktop/test/stay.test.ts`: values alone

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
| `node scripts/test-in-electron.mjs test/test_tmp_round8.test.ts`, its first case: a head that took back another branch's text, cleared; the client leaves; the base's ref moves to that branch; GitHub answers throughout | the store held "No inspection is cleared at the pull request's head" with no hold and no failure; the wait `merge` stood; no exit over 48 idle waits; `wait limit` and "The merge goes on once Owlery is open"; a new window showed the inspection lapsed |
| the same case at `9e7ae8bdc` | `idle` after a minute, no notice |
| the second case below at `9e7ae8bdc` | the lists held no hold, so the sentence of finding 2 is new; the daemon ended with `idle` there too |
| the same file, its second case: a heavy decision read and a finding's step marked, with a hook that refuses the commit, while GitHub does not answer | the lists held `personHold: "commit"` and the sentence of finding 2; `idle`; once GitHub answered, the merge was made with the mark still in no commit |
| both cases with the lines of the two findings in the clone | the first ended with `idle` and told "Inspection lapsed"; in the second the lists held no hold, the daemon stayed, and the merge was made once GitHub answered |
| both cases with a second memory in `watch-waits.ts` in place of the lines of finding 1 | the first ended with `idle` and told nothing |
| `node scripts/test-in-electron.mjs test/stay.test.ts test/daemon-stay-answered.test.ts test/daemon-stay-offline.test.ts test/daemon-stay-persons.test.ts test/daemon-stay-merge.test.ts test/heavy-reads-merge.test.ts test/watch-merge-waits.test.ts test/daemon-word.test.ts`, with the lines of the two findings | 8 files, 135 cases passed |
| the first case, before its record of the broad gate named the new head, and the second, with the step's id wrong | neither reached its state: faults of the probes |
| `node scripts/test-in-electron.mjs test/test_tmp_round7.test.ts test/test_tmp_round7h.test.ts` | the daemon stayed in each state, `unsettled` where GitHub did not answer, and made the merge of the first once it did |
| `node scripts/test-in-electron.mjs test/daemon-word.test.ts test/daemon-stay-release.test.ts test/daemon-stay-acts.test.ts test/daemon-stay-calls.test.ts test/heavy-reads-merge.test.ts test/merge-waits.test.ts test/watch-merge-waits.test.ts test/daemon-stay-answered.test.ts test/stay.test.ts` | 9 files, 149 cases passed |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | three files: `daemon-pull-request.ts`, 977 lines, 968 at the merge base; `daemon-word.ts`, 939, 932 there; `daemon-work-items.ts`, 807, 796 there |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | the four lines judged above |
