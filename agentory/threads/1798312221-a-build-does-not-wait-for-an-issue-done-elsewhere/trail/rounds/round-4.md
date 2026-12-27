# Review round 4: 1798312221-a-build-does-not-wait-for-an-issue-done-elsewhere

```aicd
target: 00b42d0aa, fixes 5741a8d13..00b42d0aa
```

The range holds the fix pass of round 3, `75733df00..4201aefa8`, the two commits that wrote H4 of the frame, and a merge of the base with no conflict. `clone` below is a clone of the target in the round's scratch directory, and each command ran in its `apps/desktop`.

## Findings

### 1. A build stands under "Working" while a workflow run of the other pull request waits for a person's approval on GitHub

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/head-runs.ts:69`, `apps/desktop/src/daemon/chain/pull-request.ts:233`, `apps/desktop/src/daemon/release-close.ts:265`, `apps/desktop/src/daemon/release-settle.ts:270`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round4.test.ts`, its case "R: a workflow run that waits for an approval on GitHub"; read `apps/desktop/src/daemon/pull-request-checks.ts:64`
reopens: round-3#1
recurs: round-3#1
```

Why it matters: the close of round 3 names "a check or a workflow run that has not ended" among the holds that end by themselves. One state of such a run does not. Where a job names an environment on GitHub that asks for reviewers, the run stays `waiting` until a person approves it. `head-runs.ts` gives each state but `completed` the reason `running`, and the three judges, `mergeOwed`, `closeMergeOwed` and `settleMergeOwed`, read that reason as "itself". After 4 reads of such a pull request the other work item's line read "Cleared", the build's line "Working", and the hold "The workflow deploy is waiting on the pull request's head, and Owlery merges once every run has ended and none has failed, so a run GitHub skipped lets the merge go." No mark was stored. The finding shares the function `mergeOwed` with round 3's.

What a person loses: the build is not counted under "Needs you" until somebody approves the run. The page of the other work item does name the workflow and the word "waiting". Nothing is merged, lost or stopped, and the build goes on after the approval.

Why `should` with an issue is enough: the holds the issue, the frame and the documents name stand right, so the promise is met for each of them. This state needs an environment with reviewers on a workflow that runs for pull requests. No workflow of this repository names an environment (`grep -rn "environment:" .github/workflows` finds none). GitHub also gives the approval its own page and notice.

The fix has two readers, and either alone leaves the hold where it is. `readHeadRuns` gives a run whose status is `waiting` a reason of its own, and the three judges take that reason with `failed`:

```ts
// head-runs.ts: HeadRuns, its `reason`, gains "approval", and line 69 gives it:
reason: run.status === "waiting" ? "approval" : "running"
// chain/pull-request.ts:233, release-close.ts:265 and release-settle.ts:270, the last argument of `held`:
reads.runs.reason === "failed" || reads.runs.reason === "approval" ? "person" : "itself"
```

The job of the same run also stands among the checks, where `pull-request-checks.ts:64` reads each status but `COMPLETED` as pending, and the judges hold on a pending check before they read the runs. So the check has to keep whether its status is `WAITING`. That GitHub lists the job so was not read from GitHub in this round. This text was not run.

```aicd
verdict: deferred #2098
answer: The finding holds, and it is a `should` past the third finding of its chain, which `CLAUDE.md` *Review* puts off. #2098 is the issue on a line that reads "Working" while only a person can end the wait, and its comment of 2026-12-27 holds this state, both of its readers and what was not read.
```

## Confirmations

What matched: both rows of round 3's finding are mended. In the daemon, with GitHub's head a commit made elsewhere, the build read "Needs you" and the hold carried the mark. With a closing release whose merge the person kept, it read the same. Finding 1 stands as `reopens:` since the class of round 3's finding is each hold on the wrong side, and not since one of its two rows came back.

What matched: the table of the close, read hold by hold against the code. The holds were listed in four ways: each return and each `held(` of `mergeOwed`, `closeOwed`, `closeMergeOwed` and `settleMergeOwed`; each place of the watch, the bring-up, the press and the calls of the merge that writes `held` or `rewriteFailure`; each of the 18 calls of `keep` in `daemon-release-close.ts`; and each return of `startSettle`, `judgeSettle`, `openSettle`, `mergeSettle` and `settleStep`. Each stands on the side the table names, and on the side of the party that ends it, but the run of finding 1. The bring-up, which the table leaves to its own judge, is unchanged since round 3.

What matched: the waits inside a release's close. A sentence and its side are stored in one write, a sentence with no side drops the one before it, and a read that throws keeps the last side. `mergeHold` reads the first holding release alone, whose sentence is the one shown. The side is read at the watch's next read of the pull request, as the close says.

What matched: a body that refuses Owlery's rewrite. The two errors that carry the mark are the ones only an edit of the body ends: markers that do not stand once each, and a screenshot with no link. The mark is stored with its sentence, stays through the reads within the rest wait, and is not set for a failed call of `gh`.

What matched: #2100 and this work together. A step a failed stage left, signed as the daemon signs it and committed, held the merge: the other line read "Cleared", the build "Needs you", with no merge asked. A finding met outside the work, left by the same kind of stage and signed the same way, held nothing: the merge was made and the build went on. The sign goes to `grounds:` alone, and what tells a finding's step from another is its `does:`. While the failed chain itself stands stopped, the other work item's own line reads "Needs you" and the build "Working", by the rule of `docs/product.md:79`.

What matched: the merge of the base and H4. No path of the merged range changes what this work's documents, frame or changelog say, and H4 says what `mergeHold` and `ReleaseClose` do.

Limits, each read and none a finding, since a later read may answer otherwise or the person is told elsewhere:

- A call that GitHub or git refuses at each read, as a tag push a rule forbids, a pull request that may not be opened, an edit of the body the account may not make, or `gh` signed out, stays on the side that ends by itself. The row of the release or the section of the pull request gives the words of the refusal, and the build reads "Working" meanwhile.
- `startSettle` keeps a sentence with no side where its own reads fail, so a settle's pull request that waits for the person reads "Working" until the next read that answers. The close's words on a failed read hold for the read that throws alone.
- A merge that GitHub took into a merge queue and then dropped stays on the side that ends by itself.

`apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints two `paired` lines, one `unasserted` and three `unreached`. New to this round is the pair of `release-close.test.ts:208` and `release-settle.test.ts:165`: both stand, since they call two judges, `closeMergeOwed` and `settleMergeOwed`, with sentences and sides of their own. The other five are those the earlier rounds judged, and they stand.

Cases that drive another program:

- `apps/desktop/test/wait-merge.test.ts` "waits for the person while a step they have not taken": its acts are those round 3 read, under a world that moved into the helper `waiting`; each stands on the wait before it
- `apps/desktop/test/wait-merge.test.ts` "is at work while GitHub has still to take the head Owlery pushed": the lines at line 103 stand on the hold stored, the line cleared and the wait listed, shown reached by the wait at line 102; the second head at line 106 stands on that hold; the lines at line 109 stand on the hold that names the second head, shown reached by the wait at line 108
- `apps/desktop/test/wait-merge.test.ts` the three rows on a release that holds the merge: the read of the lists stands on the close's first read ended, shown reached by the wait on its sentence at line 121; the lines at line 124 stand on the release's hold, the line cleared and the wait listed, shown reached by the wait at line 123
- `apps/desktop/test/daemon-open-pull-request.test.ts` "marks a rewrite the body itself refuses": the push at line 670 stands on the inspection read at the later commit, shown reached by the wait at line 669; the mark at line 675 is read with the sentence stored beside it, shown reached by the wait at line 674; the mark at line 677 stands on two later reads, shown reached by `twoReads`
- `apps/desktop/test/daemon-release-hold.test.ts` "holds from the release's own pull request on": the check let go at line 256 stands on the hold stored with no mark while the close names the running check, shown reached by the wait at line 255
- `apps/desktop/test/daemon-release-hold.test.ts` "marks the merge it holds back as a person's": the hold and the release's sentence stand on the mark stored, shown reached by the wait at line 266
- `apps/desktop/test/daemon-release-close.test.ts` "leaves a check inspection GitHub does not list to the next read": the absent mark is read from the first list with the sentence, shown reached by the wait at line 402; the later mark is the wait at line 404
- `apps/desktop/test/daemon-release-close.test.ts` the four cases whose expected close gains the mark: each is read from the list its wait on the sentence gives
- `apps/desktop/test/daemon-release-number.test.ts` "keeps the planned number with its sentence and goes on with the close": the mark is read from the list its wait on the sentence gives
- `apps/desktop/test/daemon-release-settle.test.ts` "asks no merge while a check runs at the head": each change of the stand-in stands on the hold before it, shown reached by the wait inside `says`; the other changed cases read each side from the list their wait on the sentence gives
- `apps/desktop/test/daemon-release-settle-judgment.test.ts` the three changed cases: each side is read from the list the wait on its sentence gives
- none in `apps/desktop/test/release-merge.test.ts`, `apps/desktop/test/release-close-github.test.ts`: the changed lines read what a call returned, once its promise ended; none in `apps/desktop/test/pull-request-owed.test.ts`, `apps/desktop/test/release-hold.test.ts`, `apps/desktop/test/release-close.test.ts`, `apps/desktop/test/release-settle.test.ts`, `apps/desktop/test/releases.test.ts`: functions over given values and a file the case writes; none in `apps/desktop/test/heavy-merge-cases.ts`, which holds no case

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` its new lines read whether the branch holds GitHub's head and hand on the side of a refused rewrite, both within the watch's read of a pull request, which the file is.

One subject: `apps/desktop/src/daemon/repositories.ts` unchanged since round 3, whose one line names a field of the stored pull request.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` this work's two lines are unchanged since round 1, and they end the run of a chain whose daemon closed.

One subject: `apps/desktop/src/daemon/github.ts` unchanged since round 3, whose lines name a caller of `gh` and read one field of a stored pull request.

One subject: `apps/desktop/test/repositories.test.ts` unchanged since round 3, whose lines write and read that field.

One subject: `apps/desktop/test/view-line.test.ts` unchanged since round 1, whose line adds one row to a table of words.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The runs on the real path: a build named after #1248 starts, and one named after #2006 rests under "Needs you" | rows 1 and 4 of `gaps.md` | the orchestrator |
| The whole suite and the repository-wide lint | row 3 of `gaps.md` | the broad run |
| How GitHub lists the job of a run that waits for an approval among a pull request's checks | `apps/desktop/src/daemon/pull-request-checks.ts:64` | whoever takes the issue of finding 1 |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_round4.test.ts`: the world of `wait-merge.test.ts` in a daemon, four reads of the lists each; exit 0, 5 cases | the five rows below |
| Its case "A", round 3's: GitHub's head is a commit made elsewhere | other line "Cleared", build "Needs you", the hold marked, no merge |
| Its case "B", round 3's: a closing release whose merge the person kept | other line "Cleared", waits for the release; build "Needs you", no merge |
| Its case "K1": a step a failed stage left, signed (#2100) | other line "Cleared", build "Needs you", the hold marked, no merge |
| Its case "K2": a finding a failed stage met outside the work, signed (#2100) | one merge, other line "Finished, merged", build "Working" |
| Its case "R": a workflow run of the head with the status `waiting` | finding 1 |
| `daemon-release-settle.test.ts` with `keep` no longer dropping the side of the sentence before | not run: the machine's test slots stayed taken for 18 minutes, so the run was ended while it waited. By reading, `says` at line 642 holds it, since a sentence with no side follows one with the mark |
