# Inspection: 1798721779-the-release-check-ends-on-a-slow-runner

## Claims re-run

The rows are of phase 4, whose change is one record of measurements, both editions of one policy document and the work item's records. Each figure was worked out again at aa922a709, which the gate's record and the close of row 7 of `gaps.md` alone follow, from the sources and not from a script of a round: `<jobs>` is a script over `gh api "repos/MichaelYcJo/owlery/actions/runs/<run>/jobs?filter=all&per_page=100"`, `<sums>` one over the `test-times-unit-*` artifacts of the runs, and `<logs>` the jobs' logs by `gh api`. The phase claims no case seen red and no mutation.

| Claim | Source | Command | Result |
|---|---|---|---|
| Each shard's minutes, its cancelled attempts, the typecheck of 72 s and 26 s, and the move of the typecheck to `app` | `apps/desktop/measurements/suite-times.md`, *The runs of the check* | `<jobs>` over runs 52478716764, 52954191084, 52996508655, 53024113339 and 53175482826 | holds: every cell. In run 53175482826 `unit (3)` and `unit (4)` got no runner in the first attempt |
| The files, sums and cores of each run: 848, 904 and 929 files, 12,281, 11,591 and 12,013 s, 3 cores but `unit (1)` of run 52954191084 | the same table | `<sums>` | holds |
| `app` failed in both attempts of run 53175482826 in the same case | the same section; `trail/phases/phase-4.md` | `<logs>` of both `app` jobs | holds: one case of `heavy-decision-view`, the same one |
| The 21 files took 2,694, 2,202 and 1,699 s, the 223 others 6,093, 5,589 and 5,977 s, the 604 of other names 3,493, 3,066 and 3,288 s, the added ones 734 and 1,048 s | `suite-times.md`, *What the files took*; `changelog.md` | `<sums>`, the 21 files taken from the commits of #2252 and #2264 | holds, with the ratios 0.77 and 1.07 of the last step, and 821 and 879 s for the two parts of the 21, as `gaps.md` has them |
| Other work changed some of the 21 files in each step | the same section; `changelog.md` | `git log 55d84ef6..d5be11cad` and `git log d5be11cad..317cb60c3` over the 21 files | holds: #2242 and #2262 stand in the second step, and nine commits in the first |
| The 13,355 s is the sum of a deal, with 54 files at their layers' means, which took 776 s later | the same section; `frame/design.md`, *What the sum has to fall to* | `<logs>` of `changes` in run 52954191084; `<sums>` | holds: 3337.8, 3338.1, 3341.4 and 3337.8 s, 1,074 s past the 12,281 s |
| The files both runs hold sum to 11,066, 10,865 or 11,584 s by three readings of the speed, and all files to 12,129, 11,904 or 12,697 s | `suite-times.md`, *What the runners' speed does to the figure*; both editions of `docs/testing.md` | `<sums>`, the 474 files by their blobs in both trees | holds: a room of 1.15, 1.17 and 1.10, and 1,739, 1,514 and 2,307 s past 10,390 s |
| The cancelled attempts of run 52954191084 ran at 1.06, 1.15, 1.16 and 1.34 of release 0.22.0's times | `suite-times.md`, *How slow a runner may be*; both editions of `docs/testing.md` | `<logs>` of the four attempts, the files they ended against the artifacts | holds: 1.061, 1.147, 1.156 and 1.344 |
| A shard has 1.27, 1.08, 1.07 and 1.20 left, and 1.15 dealt evenly, at about 26 minutes | the same section | `<jobs>` and `<sums>`, 1,800 s less the job's rest over the step | holds. The deal gave 2,964 to 2,976 s, as the log of `changes` prints it |
| In release 0.23.0's check three shards ran to the limit three times each, and the check passed about nine hours after its first start | `frame/plan.md`, *Judgments of the run* | `<jobs>` | holds: `unit (2)` of run 52954191084, and `unit (1)` and `unit (4)` of run 52996508655; 11:12 to 20:19 UTC |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| The figures of a release's run before and after | `apps/desktop/measurements/suite-times.md`, *The release's check, before and after issue #2073* | holds: releases 0.22.0 and 0.23.0 before, one run on a draft pull request into `main` after |
| The files of the layers before the built app take less time in all | the same section | holds for the files the runs hold, 12,281 to 10,964 s as run, on runners of unlike speed. All the files take 268 s less than in release 0.22.0's run and 422 s more than in release 0.23.0's, and the section, the changelog and both editions say what the figure is worth |
| A shard on a slow runner ends within the 30 minutes | `docs/testing.md`, *`check` on GitHub*; `frame/questions.md`, Q1 | not delivered, and not claimed: the documents and the changelog say that a shard can still be cancelled, Q1 reads **Short**, the part is `Part of #2073`, and the issue stays open |
| The matrix, the deal's `--count` and the fallback's `--shard` read 4, and no fifth shard and no longer limit answers the time | `.github/workflows/check.yml`; `docs/testing.md`; `frame/plan.md`, *Judgments of the run* | holds: the diff leaves the first as it is, and the judgment keeps the rule |
| Both editions of `docs/testing.md` say when the count grows, and that a suite five macOS jobs no longer hold needs less work | both editions, *`check` on GitHub* | holds at the base. The sentences the diff adds say the same in both editions, figure by figure |
| The release note | `changelog.md` | holds against HEAD, the sources and the issue |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `trail/phases/phase-4.md`, *What this phase found*: S8 asks 10,390 s at most of the files two trees share, and `frame/design.md` states that the files hold 13,355 s | `frame/design.md` has asked it of all the files the four shards hold, and has given 12,281 s, since 43e27addf. Neither sum is under 10,390 s, so the answer **Short** stands either way |

```aicd
target: 97ce4871eb0644df8044c8ee38142eb61d746fa0 against b900a071a4f358978d6c0f5caba7fbaec6aa044a
Verdict: cleared
```

```aicd
target: 878eed38ebd20550a8f8e4f7b204f682b4ca3e09 against 3be446e8ee7124181d544bbf73133ddf621df424
confirms: round-6#1
confirms: round-6#2
Verdict: cleared
```

```aicd
target: e90da066b92471214dfee542d6ee552dfb2df4a8 against 921685c462d47dcffbf81b57bafdca3f8a6b388a
confirms: round-7#1
Verdict: cleared
```

```aicd
target: f83c8bb6fe3a419ee30a855c156ccc052cbe6ae8 against e95ec13dc8da0d4e972ee825cf560e2409b7bd75
Verdict: cleared
```
