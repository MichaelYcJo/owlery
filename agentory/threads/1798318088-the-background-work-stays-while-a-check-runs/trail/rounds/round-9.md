# Review round 9: 1798318088-the-background-work-stays-while-a-check-runs

```aicd
target: d6869b9ec646056e0ed3cc75b68cb68e2f10266a, fixes f45646d0e5813f1500eb581b3e4fbefd807b136b..d6869b9ec646056e0ed3cc75b68cb68e2f10266a
```

This round answers the finding of round 8 that was fixed. It reads the branch's own commits of the range, and the merge of `release/next` that brought #2048, whose resolution changed nothing of its own. Of the text that merge brought, it judged only what this work does beside it. `round-8#2` stands deferred to #2180 and is not written up again.

What it carried from rounds 6 to 8 is where the waits, the notices and the holds of a merge live. Every verdict was reached again.

The probes ran real daemons from a clone at the target, over real git and the suite's stand-in for `gh`. `test_tmp_round9.test.ts` is new and stands in that clone and not in the branch. For the count of the reads, one line in the clone wrote down each re-read the watch asked for.

## Findings

### 1. A case of the suite fails at the target, since a person is now told at once that git refused the commit of their mark

```aicd
severity: must
kind: unforeseen defect
regression: round-7#1
location: `apps/desktop/test/watch-merge-unread.test.ts:145`, `apps/desktop/test/watch-merge-unread.test.ts:177`
evidence: executed `node scripts/test-in-electron.mjs test/watch-merge-unread.test.ts` at the target, twice, at `9e7ae8bdc`, and at the target with the lines below; read `apps/desktop/src/daemon/daemon-word.ts:596`, `apps/desktop/src/shared/merge-left.ts:73`
```

Why it matters: `WordSubject.refusedOf` is the unit. The case "makes the hour of a merge the person ended the hold of, a step they then mark taken, whose commit a hook refuses" fails at every run at the target, and passed at `9e7ae8bdc`. The broad gate stops on it, and with it the merge.

The frame says that the lists show a commit the merge waits for that git refused, and `be1d56530` made them say so before a read of GitHub counts the mark. The notifications read the same lists. So the person is now told "A commit the merge waits for was refused", and later "For an hour Owlery could not read what the merge needs". The case holds that the hour alone is told.

The code is right and the case is out of date. The first notification is true, it names what the person can put right, and it comes at once, where it came after the next answered read. Each of the two comes once. `tests-reading.mjs` names the file for this change. Neither the fix pass nor round 8 ran it.

```ts
// apps/desktop/test/watch-merge-unread.test.ts
/** The records that hold the first work item's merge for the person, each with the act that ends it, sent as a window sends it, what the person is told before the hour once they did it, and the call of `gh` that fails meanwhile, for the second work item too where it is the repository's. */
type Ends = { record: string; acts: (w: Awaited<ReturnType<typeof reading>>) => void; before: string[] };

// the row of the heavy decision, after `acts`
    before: [],

// the row of the step, after `acts`
    // The lists say the refusal at once, before a read of GitHub counts the mark, so the person is told of it too.
    before: ["A commit the merge waits for was refused"],

// the case takes `{ record, acts, before }`, and its wait and its check of the notices read
  await until(() => (told().some(({ body }) => body === SAYS) ? true : undefined), "the notice of the hour");
  await w.reads(3);
  expect(told()).toEqual([...before, SAYS].map((body) => ({ title: "First work", body })));
```

With these lines both rows of the case passed in the clone.

```aicd
verdict: fixed 413f97be1
answer: Choice 1, the record's lines. The unit `refusedOf` stays as it is, since the first notice is right; the paths into and out of it stand in the close of `round-7#1`. The sentence for `gaps.md` is taken in other words: a worktree that names another directory than the head does ends the wait, by reading, since the head holds no inspection at that path, so the sentence names the two that keep it, no directory for the branch and more than one. The close of `round-8#1` says "another directory", which is wrong in the same way. The red of the case against the old text is the record's probe. Cases that drive another program: `apps/desktop/test/watch-merge-unread.test.ts` "makes the hour of a merge the person ended the hold of", both rows: the act stands on the hold in the store and in the lists and on two reads that failed, shown reached by the waits for them; the leave stands on the lists without that hold, shown reached by the wait for it; the read of the notices stands on the hour's notice and three more reads, shown reached by the waits for both
location: `apps/desktop/test/watch-merge-unread.test.ts`, `agentory/threads/1798318088-the-background-work-stays-while-a-check-runs/gaps.md`
```

### 2. Another case of the suite fails at the target, since the commit of a reversal now has the branch read and the lists sent once more

```aicd
severity: must
kind: unforeseen defect
regression: round-7#1
location: `apps/desktop/test/daemon-record-reads.test.ts:138`, `apps/desktop/test/daemon-record-reads.test.ts:159`
evidence: executed `node scripts/test-in-electron.mjs test/daemon-record-reads.test.ts` at the target, five times, at `9e7ae8bdc`, four times, and at the target with the lines below; read `apps/desktop/src/daemon/daemon-word.ts:824`
```

Why it matters: `WordSubject.commitOwed` is the unit. The case "reverses a decision at a `reverseDecision`" fails at every run at the target and passed at each run at `9e7ae8bdc`. It stops the broad gate as finding 1 does.

The frame says that a reading of the branch which finds the inspection lapsed ends the wait. `be1d56530` has the branch read once a reversal is committed, so that the reading is there with no window open. That read tells every client the moved head. The case counts the messages of a client after the first lists with the reversal, and its comment says that the commit "reaches no list among the messages the case counts". That holds no more.

The code is right and the case is out of date. A window learns of the commit at once and not some seconds later. Leaving that read out while a window is open would bring round 7's defect back for a person who quits between the commit and the next read at the interval.

```ts
// apps/desktop/test/daemon-record-reads.test.ts, above the second `c.messages.length = 0;` of the case
    // Owlery commits the reversal and then has the branch read, which tells every client once more, so the count below starts after that.
    await c.message("inbox", (m) => itemOf(m, a.id)?.branchHead !== itemOf(inbox, a.id)?.branchHead);

// the comment at the case's start
    // The daemon reads the branches at the hello, at a `readLists` and once the reversal is committed, and at no interval within the case, as a read at the interval could reach a list among the messages the case counts: the `readLists` of `parkedByHand` leaves the next read of the interval where it stood, so it can come at any step after the helper.
```

With these lines the file passed twice in the clone, and the case once more alone.

```aicd
verdict: fixed 413f97be1
answer: Choice 1, the record's lines, with the comment at the case's start. The unit `commitOwed` stays as it is. The red of the case against the old text is the record's probe. Cases that drive another program: `apps/desktop/test/daemon-record-reads.test.ts` "reverses a decision at a `reverseDecision`": the refusals and the count of the messages stand on the read of the branch after the commit, shown reached by the wait for the list with the moved head
location: `apps/desktop/test/daemon-record-reads.test.ts`
```

## Confirmations

```aicd
confirms: round-8#1
```

What holds: a read that finds no cleared inspection at the head has the branch read anew where the daemon's own reading still says cleared (`apps/desktop/src/daemon/daemon-pull-request.ts:686`, `apps/desktop/src/daemon/daemon-reads.ts:658`). The history of round 8's probe was run again: the daemon ended after its idle wait and told "Inspection lapsed". The builder went past the round's lines rightly. They would have asked for a read that changes nothing where the base stops naming the check that runs the suite, since the count ahead stays as it was there.

Does it loop: no. A read of the branch starts no read of the watch, and each read of the watch asks for one at most.

Does it cost a read at each read of the watch in an ordinary state: no. Over 14 files of the merge and the stay, 243 cases, the watch asked for seven, none twice at one head. Each followed a commit or a move of the base that lapsed an inspection, or a commit that holds none, and the two readings agreed after it. With the window open it does the read the lists would have made within some seconds after a commit. After a move of the base alone it does one they did not make, which puts the lists right.

Can it make the lists say something wrong: only as any read of a moved head can. It is the same read, its result is dropped where a later one was taken, and what a second read of the same head would write twice is written once (`apps/desktop/src/daemon/model-outcomes.ts:146`). Where git fails at it, the lists show no inspection until the head moves or the daemon starts again, as after a failed read at a new head.

The state the close leaves: this round ran it, with the work item's `routing.md` taken out of the worktree and in no commit, and the base's move after it. Each read of the watch then asks for one read of the branch, which reads no fact of the head again, and the process stays to the six hours. That takes an edit nobody committed and a move of the base that lapses the inspection at the same head, both in one stay. It is no harm the issue names and no finding. A sentence of `gaps.md` *Not done* holds it, which has none yet:

> Where the worktree's files, in no commit, name no directory for the work item's branch, or another than the branch's head does, Owlery's own reading of the branch does not follow a move of the base that lapses the inspection at the same head. The background process then stays for the merge to the six hours. The notice says that the merge goes on once Owlery is open, where it waits for a new inspection.

The step #2048 leaves beside a reversal that was not carried out: the wait ends and stands as the lists show it. While the step is left, the lists hold the merge for it, and the daemon ended with GitHub answering and nothing done. Once the person marks it taken the daemon stays, and it made the merge (`apps/desktop/test/daemon-stay-answered.test.ts:65`). Where the person reverses the decision again, the daemon ended, with the commit made and with the commit refused, and in the second the lists said the refusal.

The two findings are cases that hold what the daemon did before, and no defect in what it does now. What is left of the wait for a merge is a narrow loss of time. It stands while GitHub does not answer, or in the state above, and sentences hold it. The round found no harm the issue names.

What matched: what the issue asks. The daemon ends once neither a check nor a merge it can make is left, and the state of round 8 was the one where it did not.

What matched: what worked before still does, but that two cases of the suite do not know of it (findings 1 and 2). Neither file was run by the fix pass that brought them or by round 8. So this round ran every file that marks a step taken or reverses a decision, and no other case failed.

What matched: the cases protect it. The seams are the read the watch asks for, its condition and the word `anew` from the wiring to `readBranch`. The close claims a break of each that the two new cases failed on, and those cases were read.

What `case-candidates.mjs` printed are the four lines of round 8, and each stands for the reason given there: `release-left-out.test.ts:59` and `:67` hold two sets of changes with opposite answers; `memory-measurement.test.ts:173` and `package.test.ts:43` refuse two unlike things; `STAY_SECONDS` and `StaySample` of `test/memory-stay.ts` are read by the launch that measures.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` still holds the watch's read of a pull request and Owlery's merge of it. The read it now asks for is another file's.

One subject: `apps/desktop/src/daemon/daemon-word.ts` still holds the commits of the person's words. This work changed nothing of it in the range.

One subject: `apps/desktop/src/daemon/daemon-work-items.ts` still holds the work items as a client is sent them.

Cases that drive another program:

- `apps/desktop/test/daemon-stay-persons.test.ts` "ends where the base", both: the leave stands on the wait for the merge, shown reached by `leaves`; the base's move stands on the client gone, shown reached by `leaves`; the read of the store and the notices stands on the exit, shown reached by `exit`; the count of the re-reads stands on three more reads of the pull request, shown reached by the wait for them
- `apps/desktop/test/daemon-stay-answered.test.ts` "stays where they marked the step taken that stands beside": the mark stands on the hold in the lists and on a read GitHub did not answer, shown reached by the waits for `personHold` and `failure`; the leave stands on the committed mark, shown reached by the wait for `marksUnsent`; the read of the store stands on the exit, shown reached by `exit`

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
| `node scripts/test-in-electron.mjs test/test_tmp_round9.test.ts`, "P1": a returned decision's step stands, GitHub answers, the client leaves | the lists held the step; `idle`; the hold `step` in the store |
| the same file, "P2": that decision reversed again while GitHub does not answer, with and without a hook that refuses the commit | `idle` in both; with the hook the lists held `personHold: "commit"` |
| the same file, "P3": the base gains work the head took back, once the client left | `idle`; "Inspection lapsed"; one re-read of the branch |
| "P3" with `routing.md` taken out of the worktree and in no commit | the wait stood; one re-read at each read of the watch; `wait limit` and "The merge goes on once Owlery is open" |
| `node scripts/test-in-electron.mjs` over `daemon-stay-persons`, `daemon-stay-answered`, `daemon-stay-merge`, `stay`, `heavy-merge-head`, `heavy-merge-mended`, `heavy-merge-walks`, `watch-merge`, `watch-merge-persons`, `watch-merge-waits`, `watch-merge-unread`, `watch-merge-end`, `watch-marks` and `daemon-merge-leaves` | 242 of 243 cases passed, and the one of finding 1 failed; seven re-reads, none twice at one head |
| the case of finding 1 alone, at the target, twice, and at `9e7ae8bdc` | failed twice at the target with the second notice; passed at `9e7ae8bdc` |
| the same case at the target with the lines of finding 1 | both rows passed |
| `node scripts/test-in-electron.mjs test/daemon-record-reads.test.ts`, at the target and at `9e7ae8bdc` | failed at each of five runs at the target with one more `inbox`; passed at each of four at `9e7ae8bdc` |
| the same file at the target with the lines of finding 2 | passed at each of two runs, and the case alone once more |
| `node scripts/test-in-electron.mjs` over `reversal-merge`, `daemon-notices`, `merge-left`, `chain-pull-request-merge`, `daemon-late-reversals`, `heavy-reads`, `daemon-record-reads`, `daemon-new-inspection`, `daemon-word`, `heavy-reads-merge` and `merge-waits` | 194 of 195 cases passed, and the one of finding 2 failed |
| `node scripts/test-in-electron.mjs` over the 22 other files that send a mark or a reversal, `chain-judgment-cut` to `wait-merge` | 22 files, 297 cases passed |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | three files: `daemon-pull-request.ts`, 983 lines, 968 at the merge base; `daemon-word.ts`, 940, 933 there; `daemon-work-items.ts`, 807, 796 there |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | the four lines judged above |
