# Phase 4: 1798721779-the-release-check-ends-on-a-slow-runner

## What this phase found

**S8 holds in its first half and not in its second, so Q1 of `frame/questions.md` is answered Short.** In run 53175482826 each `unit` job ended within its 30 minutes, and the files that this tree shares with run 52478716764 sum to 11,066 s by each shard's `pr-check*` files, where S8 asks for 10,390 s at most. All the files the four shards hold sum to 12,129 s, which is past the 12,000 s above which `frame/design.md` *What the sum has to fall to* says the work has not answered the issue. That second distance is smaller than what the figure is worth: other readings of the runners' speed give 11,904 s to 12,697 s. Every reading of the shared files stands above 10,390 s. The figures stand in `apps/desktop/measurements/suite-times.md` *The release's check, before and after issue #2073*.

**The next cut that the frame names first is not likely to answer it.** `frame/grounding.md` *Alternatives dropped* names the answers about two whole ids, 3 to 9 % of the git processes that remain. Phase 1 took away about a third of a chain's git processes, and the frame expected 1,500 to 2,100 s of it. This run shows no such saving: the `chain`, `daemon` and `watch` files that no phase lightened took 0.98 of their time in run 52478716764, and the files of other names 0.94. Run 53024113339, which held phase 1 alone, shows the same order, 0.92 and 0.88. The 21 lightened files fell furthest, by 995 s, and run 53024113339 already had 492 s of it before any chain was shorter. How much the shorter chains save on these runners the runs do not give.

**Statements of the frame that were found false of the tree.**

- `frame/design.md` *What the sum has to fall to* says that the files hold 13,355 s in the measure of run 52478716764. They held 12,281 s. The log of `changes` in run 52954191084 shows that the 13,355 s is its deal's sum, 3,337.8, 3,338.1, 3,341.4 and 3,337.8 s. It counts 54 files that had no time at their layers' means, 1,074 s, and those files took 776 s in this run. The bounds 13,920, 12,000 and 10,390 s do not stand on that figure, so they hold. The column "Against 13,355 s" does not.
- S8 compares the files two trees share with 10,390 s, the sum of all that four shards can end. The shards also hold the 81 files added since, 1,048 s as they ran. So the record gives both sums, and the room of a shard is worked from the sum of all.

**Gaps of the frame filled.** The round reads each.

- *What the speed by `pr-check*` is worth.* The frame gives one way to take the runner's speed out. It rests on three to six files a shard, whose own ratios run from 0.52 to 1.49, and run 52478716764's files ran on four runners of unlike speed themselves. So the section also gives the sum as it ran, 10,964 s, and two other readings, and concludes from what all of them agree on. Commit `e0c95e242` changed one of the `pr-check*` files, `pr-check-shared-commits.test.ts`, and without it the sum is 10,946 s. Judged against `docs/testing.md` *How a run is measured*.
- *A fourth run.* Run 53024113339, release 0.23.0's pull request at the commit that passed, holds phase 1 and neither of the later parts, so it stands in the table of runs. The frame names two earlier runs, both without phase 1.
- *How slow a runner may be.* The frame asks for the sum alone. A person who opens a release's pull request needs the room a shard has, so the section and both editions of `docs/testing.md` give it: 1.07 times as the fullest shard was dealt, and 1.15 times where the deal is even.

The run stayed within its bound of 75 minutes: it started at 17:46 UTC on 2027-01-01 and its last shard ended at 18:44. The first attempt gave `unit (3)` and `unit (4)` no runner. `app` failed in one case of `heavy-decision-view.test.ts`, which is no part of this phase.

**The read of the sentences.** The sentences that the work's commits add to the documents, `check.yml`, `commit-files.ts` and `commit-reads.ts`, and those of `changelog.md`, were read against HEAD, and only the fragment's sentence that GitHub's runners were not read yet was false.

**The search for each fact the change changed**, which is what four shards hold and end, and what the suite's measurements reach to.

```
git grep -n -F "a suite that does less" -- docs apps/desktop CLAUDE.md .github
git grep -n -F "2,320" -- . ':!agentory/threads'
git grep -n "13,355\|phase 4 reads\|not read yet\|12,281\|12,280"
git grep -n "to issue #1045\|issue #200 to" -- . ':!agentory/threads'
```

- `frame/design.md` and `frame/grounding.md` of this work item state the 13,355 s, which the builder does not write. The hand-back names them.
- `docs/testing.md`, "no shard holds more than 2,969 s": it is the deal of a dated run.
- The other lines that hold "not read yet" speak of reads of the app.

Cases that drive another program: none
