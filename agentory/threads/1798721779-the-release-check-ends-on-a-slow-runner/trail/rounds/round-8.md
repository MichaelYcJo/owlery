# Review round 8: 1798721779-the-release-check-ends-on-a-slow-runner

```aicd
target: e73cb7d9c against origin/release/next
```

The round reads phase 4, the one phase of this branch, against its base e95ec13dc. Rounds 1 to 7 read phases 1 to 3, which are in the base. The round took each figure again from the jobs of the four runs and from the artifacts `test-times-unit-*`, those of run 53024113339 among them. It carried from `frame/grounding.md` no figure it did not take again. `<scratch>` is the round's scratch directory.

## Findings

### 1. The 995 s that the 21 files fell are told as the saving of the shorter chains, and 492 s of them were gone before a chain was shortened

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/measurements/suite-times.md:356`, `apps/desktop/measurements/suite-times.md:350`, `apps/desktop/measurements/suite-times.md:3`, `agentory/threads/1798721779-the-release-check-ends-on-a-slow-runner/changelog.md:6`, `agentory/threads/1798721779-the-release-check-ends-on-a-slow-runner/changelog.md:7`, `agentory/threads/1798721779-the-release-check-ends-on-a-slow-runner/gaps.md:65`, `agentory/threads/1798721779-the-release-check-ends-on-a-slow-runner/gaps.md:67`
evidence: executed `python3 <scratch>/fig3.py`, which sums each file's `ms` of the artifacts `test-times-unit-*` by the groups of the section's table, for runs 52478716764, 53024113339 and 53175482826; `git grep -n -E "821 s|879 s|1,699 s|995 s|10,964 s" -- docs apps/desktop/measurements agentory/threads/1798721779-the-release-check-ends-on-a-slow-runner`
```

Why it matters: run 53024113339, release 0.23.0's check, holds #2238 and no shorter chain. The section has it in its table of runs and leaves it out of the table of files. The same groups in all three runs:

| Files | Count | 52478716764 | 53024113339 | 53175482826 |
|---|---|---|---|---|
| the 21 files | 21 | 2,694 s | 2,202 s (0.82) | 1,699 s (0.63) |
| of them the seven of phase 2 | 7 | 1,264 s | 977 s | 821 s |
| of them the fourteen of phase 3 | 14 | 1,430 s | 1,225 s | 879 s |
| the other `chain`, `daemon` and `watch` files | 223 | 6,093 s | 5,589 s (0.92) | 5,977 s (0.98) |
| the files of other names | 604 | 3,493 s | 3,066 s (0.88) | 3,288 s (0.94) |
| the files the runs share | 848 | 12,281 s | 10,857 s | 10,964 s |
| the files added since run 52478716764 | 56 and 81 | none | 734 s | 1,048 s |

- *The saving stands in the files whose chains are shorter: 995 s of the 1,317 s.* The 21 files had fallen by 492 s before #2252 and #2264. Other work changed some of these files between the two releases as well. On the Mac the 14 files of phase 3 took 15 to 21 percent less, and here they read 39 percent less, which already says that the figure holds more than the shorter chains.
- *The daemon that reads each commit's records once shows no saving of its own here, since the other files fell no further.* The ground looks at the files with the fewest long chains. In run 53024113339, the one run that parts #2238 from the shorter chains, the 21 files fell to 0.82 and the files of other names to 0.88. That is too little to call a saving on runners of unlike speed, and it is the reading a reader needs to judge the sentence.
- The files the runs share took 10,857 s in release 0.23.0's check and 10,964 s after the shorter chains. All files took 11,591 s there and 12,013 s now. The introduction and the changelog compare with release 0.22.0's check alone. A reader of the release's note takes 995 s and 268 s for what the work saved, while the sum as run rose since the release before. Against that, the 21 files went from 0.82 to 0.63 while the other files went up, so the direction of the shorter chains holds. Their size is what the runs do not give.

The `git grep` prints the statements the fix has to reach. The same attribution stands in `trail/phases/phase-4.md:7`, which no later step acts on. The search goes by figures, so a statement in other words escapes it.

```
suite-times.md, the table of "What the files took": add a column "53024113339" between the two runs,
with 2,202 s | 5,589 s | 3,066 s | 10,857 s | 734 s, in 56 files

suite-times.md:356, in place of the paragraph
The 21 files fell furthest, by 995 s of the 1,317 s, and the shorter chains account for a part of that which these runs do not measure. In run 53024113339, with #2238 and before any chain was shorter, the 21 files had already taken 2,202 s, 0.82 of their time in run 52478716764, where the files of other names took 0.88. From that run to the last one the 21 files fell to 0.77, while the other files took 1.07 times as long. What of the first step is the runner's speed, what is #2238 and what is other work on the same files is not told apart, so no saving of #2238 is stated. The files added since run 52478716764 took 1,048 s, so the four shards together hold 268 s less than in that run, and 422 s more than in run 53024113339, whose runners were faster for the files that no phase changed.

suite-times.md:3, after "for the files that had taken 12,281 s in release 0.22.0's check"
and 10,857 s in release 0.23.0's

changelog.md:6, in place of the last sentence
On GitHub's runners the 21 files took 2,694 s in the check of release 0.22.0, 2,202 s in that of release 0.23.0, before a chain was shorter, and 1,699 s in one run after. Each figure is one run, and the runners differ in speed, so how much of it the shorter chains save there is not known.

changelog.md:7, in place of "They held 12,013 s ... most of what was saved."
They held 12,013 s of test files, against 12,281 s in the check of release 0.22.0 and 11,591 s in that of release 0.23.0, on runners of unlike speed. 81 files that were added since release 0.22.0 took 1,048 s of it.

gaps.md:65, after "1,264 s in release 0.22.0's run"
and 977 s in release 0.23.0's, before a chain was shorter

gaps.md:67, after "1,430 s in release 0.22.0's run"
and 1,225 s in release 0.23.0's, before a chain was shorter
```

```aicd
verdict: fixed 624a23582
answer: Each group was summed again from the artifacts of the three runs, and every figure came out as the round has it. The table holds run 53024113339, and the text says that 492 s of the 995 s had gone before any chain was shorter and that the runs do not give what the shorter chains save. The ready text was taken in other words at two places. It put the runners' speed, #2238 and other work in the first step alone, and git log shows other commits on the 21 files in both steps, #2242 and #2262 in the second. It called run 53024113339's runners faster, which the times do not show by themselves. The sentence of phase-4.md that gave the saving was false of its own commit and is corrected. Its sentence on `app` is true and stays, and suite-times.md now says that the same case failed in each attempt. The `git grep` of the finding still prints suite-times.md lines 3, 352, 355 and 358, changelog.md line 6, gaps.md lines 65 and 67 and phase-4.md line 7, which hold the earlier figures beside it, phase-4.md line 16, which gives 10,964 s as the sum that ran and claims no saving, and this record.
location: `apps/desktop/measurements/suite-times.md`, `agentory/threads/1798721779-the-release-check-ends-on-a-slow-runner/changelog.md`, `agentory/threads/1798721779-the-release-check-ends-on-a-slow-runner/gaps.md`, `agentory/threads/1798721779-the-release-check-ends-on-a-slow-runner/trail/phases/phase-4.md`
```

### 2. `docs/testing.md` gives about 12,100 s as what the tree takes, and the measurements call that figure no more than a direction

```aicd
severity: should
kind: unforeseen defect
location: `docs/testing.md:267`, `docs/testing.ko.md:267`, `apps/desktop/measurements/suite-times.md:373`, `apps/desktop/measurements/suite-times.md:386`
evidence: executed `python3 <scratch>/fig2.py`, which divides the sum of all files by each reading of the speed; `git grep -n -E "12,100|12,129|1,740" -- docs apps/desktop/measurements agentory/threads/1798721779-the-release-check-ends-on-a-slow-runner`
```

Why it matters: the sum of all files at the speed of release 0.22.0's run is 12,129 s by each shard's `pr-check*` files. It is 11,904 s by one `pr-check*` ratio for the run, and 12,697 s by the 474 unchanged files. `suite-times.md:373` gives that spread for the files both runs hold alone, where the figure compared with the 10,390 s and the 13,920 s is the one for all files. `trail/phases/phase-4.md:5` has the spread for all files, and no document has it. So two sentences stand on one reading of one run:

- both editions of `docs/testing.md` state 12,100 s with no range. Every reading is above 10,390 s, so their conclusion holds;
- `suite-times.md:386` says that the room against run 52478716764 "is the same", 1.15, and sets the tree beside runners of 1.06, 1.15, 1.16 and 1.34 by it. By the three readings the room is 1.10 to 1.17. The verdicts on the first and the last runner hold in each. The agreement with 1.15 is that of one reading.

"This tree's" in a policy document also names a tree that is no longer HEAD's: #2266, which this branch merged, added three test files after the run.

The `git grep` prints these places, and the records that name the reading they use, which stay. Its words are a sample of the fact's statements.

```
docs/testing.md:267, in place of "and this tree's take about 12,100 s"
and that tree's take 11,900 to 12,700 s, by how the runners' speed is read

docs/testing.ko.md:267, in place of "이 트리는 12,100초쯤입니다"
그 트리는 러너 속도를 어떻게 읽느냐에 따라 11,900초에서 12,700초입니다

suite-times.md:373, after "taken by shard, give 11,584 s."
For all the files the same two readings give 11,904 s and 12,697 s.

suite-times.md:386, in place of "Against run 52478716764 the room is the same: 13,920 s over 12,129 s is 1.15."
Against run 52478716764 the room is 1.10 to 1.17, 13,920 s over the 12,697 s to 11,904 s that the readings above give.

suite-times.md:386, in place of "about 1,740 s less than they do"
1,500 to 2,300 s less than they do by the same readings
```

```aicd
verdict: fixed 624a23582
answer: The three readings of all files were worked out again, 11,904, 12,129 and 12,697 s, with a room of 1.17, 1.15 and 1.10 and a shortfall of 1,514, 1,739 and 2,307 s. Both editions give 11,900 to 12,700 s, a shortfall of 1,500 to 2,300 s and the room against release 0.22.0's run, 10 to 17 percent, and suite-times.md gives the two further sums. The paragraph that set the tree beside the four cancelled attempts stood on one reading as well, and now says that the readings do not agree on the runners of 1.15 and 1.16. "This tree" in both editions and the changelog is now that tree, the one the run read. The `git grep` of the finding still prints suite-times.md line 375, phase-4.md line 5 and plan.md line 57. Each names 12,129 s in the measure of the `pr-check*` files, the first two with the other readings beside it, and it prints this record.
```

### 3. The judgment against a longer limit says that a cancelled shard costs no more than its run, and release 0.23.0 could not pass its check by running shards again

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798721779-the-release-check-ends-on-a-slow-runner/frame/plan.md:58`
evidence: executed `gh api "repos/MichaelYcJo/owlery/actions/runs/<run>/jobs?filter=all&per_page=100"` for runs 52954191084, 52996508655 and 53024113339; `grep -n "longest" agentory/threads/1798721779-the-release-check-ends-on-a-slow-runner/trail/phases/phase-4.md`, which printed nothing; read `docs/testing.md:267`, `docs/roadmap.md:106`, `frame/questions.md:12`
```

Why it matters: the decision holds by its first ground, since `docs/testing.md:267` answers a shard near its limit "by no fifth shard and no longer limit", and four shards with `app` fill the five jobs. "Four of four shards ended in 24 to 28 minutes" is right too. Three other grounds are not borne out, and the next orchestrator weighs a cancelled release check by this row:

- *A cancelled shard is run again and loses a release no more than that run.* In run 52954191084 `unit (2)` ran to its limit three times and never passed. In run 52996508655 `unit (1)` and `unit (4)` each did so three times and never passed. The release's check passed on the third run, at 20:19 UTC, where the first had started at 11:12, after #2234 and #2238 had joined the release for it. Each attempt also took 30 minutes of macOS jobs that other pull requests share.
- *The files that grow by about 1,000 s in a release would take its room in about two.* Ten minutes more let four shards end about 4,700 s more, at 1.97 files at once. At 1,000 s a release that is more than four releases. "About two" holds on the slowest runner seen alone, where four shards would end about 13,900 s by release 0.22.0's speed and the tree takes about 12,100 s. The 1,000 s is also the deal's estimate, which the row above this one corrects. The 56 files that release 0.23.0's check held beyond 0.22.0's took 734 s there.
- *Its next cut starts at the longest files that `trail/phases/phase-4.md` names.* That record names none. `frame/questions.md` Q1 names another next cut for **Short**, the first of `frame/grounding.md` *Alternatives dropped*, and `phase-4.md:7` says that one is not likely to answer. So the person who takes up #2073 finds no list, and two directions.

```
frame/plan.md:58, the Judgment cell, in place of the sentences from "A cancelled shard is run again" on
A cancelled shard can cost a release more than its rerun: in release 0.23.0's check three shards ran to the limit three times each, and the check passed after nine hours, once #2234 and #2238 had joined the release. Where a shard is cancelled twice with no case failed, a third rerun is not the answer. In this run four of four shards ended, in 24 to 28 minutes, so the next release may pass. A longer limit answers the symptom: ten minutes more are about 4,700 s of files for the four shards, and on a runner as slow as the slowest seen the files that come with about two releases use it up. #2073 stays open. Its next cut starts at the longest files of run 53175482826, and not at the cut Q1 names, which phase 4's record finds not likely to answer: `watch-marks` 282 s, `chain-judgments` 195 s, `daemon-bring-up` 192 s, `daemon-prerequisites` 188 s, `daemon-stage-turn` 169 s, `chain-pull-request` 163 s and `chain-judgment-cut` 162 s.
```

```aicd
verdict: fixed 43e27addf
answer: The row gives what the three shards cost release 0.23.0, read again from the jobs of both runs, what ten minutes more hold, and the longest files by name. It adds that the judgment is taken again where a shard is cancelled twice with no case failed.
```

### 4. The frame still says that the files hold 13,355 s, which a row of the same frame says is not so

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798721779-the-release-check-ends-on-a-slow-runner/frame/plan.md:57`, `agentory/threads/1798721779-the-release-check-ends-on-a-slow-runner/frame/design.md:25`, `agentory/threads/1798721779-the-release-check-ends-on-a-slow-runner/frame/design.md:27`, `agentory/threads/1798721779-the-release-check-ends-on-a-slow-runner/frame/design.md:30`
evidence: executed `git grep -n -o -E ".{50}13,355.{40}"`; `gh api --allow-escape-sequences repos/MichaelYcJo/owlery/actions/jobs/163950928339/logs`, which deals 3,337.8, 3,338.1, 3,341.4 and 3,337.8 s
```

Why it matters: the row of 2027-01-02 is right. The 13,355 s is the deal's sum, run 52478716764 holds 12,281 s, and S8 compares a part of the files with a bound for all of them. The frame is what HEAD holds, and HEAD states both. *What the sum has to fall to* says "In that measure the files hold 13,355 s today", and its table asks for a fall of 10 and 22 percent of that. S8 still sums the files the two trees share. The one who takes the next cut reads the aim there, and by 12,281 s it is 2 and 15 percent. The `git grep` prints two more statements, in `frame/grounding.md:20` and `:41`. The first says that the deal counted it so and stays. The second is an estimate made before the build, and stays as such.

```
frame/design.md, What the sum has to fall to
"In that measure the files hold 13,355 s today, and the new deal's own sum, about 11,790 s, is the same files at partly faster runners."
becomes
"In that measure the files of release 0.22.0 hold 12,281 s. The deal of run 52954191084 counted 13,355 s, with 54 files that had no time yet at their layers' means."
The table's last column becomes "Against 12,281 s": the sum may grow by 13 %, has to fall by 2 %, has to fall by 15 %.

frame/design.md, S8: "and the files the two trees share sum to at most 10,390 s" becomes "and all the files the four shards hold sum to at most 10,390 s".
frame/plan.md:57 then says that the frame was corrected so, as the rows of 2027-01-01 do.
```

```aicd
verdict: fixed 43e27addf
answer: The section, its table and S8 read as the round wrote them, and the row of `plan.md` says that they were corrected so.
```

## Confirmations

```aicd
confirms: round-7#1
```
What holds: `changelog.md:6` still says "Each file with a stated saving ran as it was and as it is now side by side", and no longer that each of the 21 files did. This phase replaced the sentence after it and left this one. Finding 1 is on the sentence it added.

What matched: whether the change does what the issue asks of this part, the figures of a release's run before and after. The issue's *Done when* also asks that a shard on a slow runner ends within 30 minutes. The change says that it does not yet, Q1 reads **Short**, and the body says `Part of #2073`, so the issue stays open.

What matched: every figure of the new section but those of findings 1 and 2 came out the same from the sources: each shard's files, minutes and cores, the sums, the counts 848, 904, 929, 81, 636, 474 and 54, the four shards' `pr-check*` ratios and their single files' spread, 11,066, 12,129, 10,865, 11,584 and 10,946 s, and the deals of both `changes` logs. The logs of the cancelled attempts of run 52954191084 give 1.06, 1.15, 1.16 and 1.34. The six cancelled attempts of run 52996508655, which the section does not read, give 1.05 to 1.23, so 1.34 stays the slowest seen.

What matched: the room of a shard. The step of the files took 1,389, 1,629, 1,629 and 1,458 s, the rest of the job 37, 41, 49 and 44 s, and the install 16, 19, 17 and 21 s of it. So 1,800 s less the rest, over the step, is 1.27, 1.08, 1.07 and 1.20. An even shard of 3,003 s takes 1,524 s and about 43 s, 26 minutes, and its room is 1.15. The rest is taken as fixed. Made slower with the files it lowers none of these by more than 0.01. The jobs GitHub cancelled ended at 1,821 and 1,822 s, and their step had run 1,771 to 1,785 s, so the room errs on the side of too little.

What matched: whether what worked before still works, and whether tests protect the change. The diff holds two editions of a policy document, a record of measurements and the work item's records, and touches no seam, so no break was owed.

What matched: both editions of `docs/testing.md` say the same in the sentences the diff adds, figure by figure, and the past tense of "dealt about 2,320 s" stands in both.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line, and `node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file. The choices that `trail/phases/phase-4.md` *Gaps of the frame filled* names stand: a second way to read the speed, the fourth run and the room of a shard. Findings 1 and 2 ask that the fourth run and the spread reach the sentences that conclude.

Cases that drive another program: none

## Nits

| What differs | Location |
|---|---|
| "The saving there is stands in the 21 lightened files, 995 s of 1,317 s" leaves out that run 53024113339, which the sentence before names, had them at 2,202 s (finding 1) | `agentory/threads/1798721779-the-release-check-ends-on-a-slow-runner/trail/phases/phase-4.md:7` |
| The record says that `app` failed in one case, and not that the same case failed in both attempts | `agentory/threads/1798721779-the-release-check-ends-on-a-slow-runner/trail/phases/phase-4.md:20` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the test files that read the documents, and the whole suite, pass at this commit | `apps/desktop/test` | the broad run of the orchestrator, open as row 7 of `gaps.md` |
| How much of the 21 files' fall on GitHub's runners is the shorter chains' | `apps/desktop/measurements/suite-times.md` | no run read here can say it; two trees on one runner would |

## Probes

| Command | Result |
|---|---|
| `python3 <scratch>/jobs.py` over the jobs of runs 52478716764, 52954191084, 53024113339 and 53175482826 | each job's end, its steps and the attempts that got no runner, as *Confirmations* gives them |
| `python3 <scratch>/fig2.py` over the four runs' `test-times-unit-*` artifacts | the section's figures, and for all files 12,129, 11,904 and 12,697 s by the three readings |
| `python3 <scratch>/fig3.py`, the same groups in run 53024113339 | the table of finding 1 |
| `python3 <scratch>/fig4.py` over the logs of the cancelled attempts | 1.344, 1.156, 1.061 and 1.147 in run 52954191084; 1.053 to 1.226 in run 52996508655 |
| `node scripts/documents-check.mjs`; `node scripts/file-sizes.mjs` | exit 0 each |
