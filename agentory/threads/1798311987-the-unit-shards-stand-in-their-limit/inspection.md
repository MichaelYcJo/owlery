# Inspection: 1798311987-the-unit-shards-stand-in-their-limit

## Claims re-run

`<scratch>` is the inspection's scratch directory, and `<clone>` a clone of the audited commit there with the dependencies copied in. Each break was written and restored in the clone, whose `git status --porcelain` printed nothing before the runs and after them.

| Claim | Source | Command | Result |
|---|---|---|---|
| `check-workflow.test.ts` fails where the deal's `--count` stays at 3 beside a matrix of 4 | `agentory/threads/1798311987-the-unit-shards-stand-in-their-limit/frame/plan.md:35` | `agentic mutate <clone>/.github/workflows/check.yml --replace "--deal --count=4" "--deal --count=3" --replace "shard: [1, 2, 3, 4]" "shard: [1, 2, 3]" --replace 'shard=${{ matrix.shard }}/4' 'shard=${{ matrix.shard }}/3' --tests "node scripts/test-in-electron.mjs --project logic test/check-workflow.test.ts --bail=1" --out <scratch>/mutants --timeout 1500`, in `<clone>/apps/desktop` | holds: the cases pass without a break, and each of the three figures left at 3 alone is red, on the case that holds the figures equal |
| No case of that file fails with every figure at 3 | `agentory/threads/1798311987-the-unit-shards-stand-in-their-limit/routing.md`, *Why this way*, the *Review* item | the base's `check.yml` written into `<clone>`, then `node scripts/test-in-electron.mjs --project logic test/check-workflow.test.ts` | holds: exit 0 |
| Dealt into four, each shard holds about 2,320 s of files | `docs/testing.md:236` | `node apps/desktop/scripts/shards.mjs --deal --count=4 --records=<scratch>/rec --out=<scratch>/deal.txt --root=apps/desktop --repo=MichaelYcJo/owlery --run=99999999999`, then `--pick=<1 to 5>` with that output as `SHARDS`, in `<clone>` | holds: 2,323.1 s, 2,323.1 s, 2,330.0 s and 2,320.0 s, from run 51793841100; the four picks hold 188, 189, 188 and 204 files and no file twice, and a fifth holds none |
| Release 0.20.0's three shards ran 27 min 43 s, 24 min 8 s and 24 min 45 s, and in release 0.21.0's run the first was cancelled at 30 minutes and the others ended after 20 and 21 | `docs/testing.md:236`, `docs/testing.ko.md:236` | `gh api repos/MichaelYcJo/owlery/actions/runs/<run>/attempts/<n>/jobs` for each attempt of runs 51793841100 and 51985530521 | holds: 1,663 s, 1,448 s and 1,485 s; 1,822 s and cancelled, 1,203 s and 1,277 s |
| The cancelled shard had run 3,324 s of files where 3,099 s had been dealt to it | `docs/testing.md:236` | `gh run view 51985530521 --attempt 1 --log`, the lines of the deal, and a sum of the time each file's line gives in `unit (1)` | holds: dealt 3,098.7 s; 3,324.7 s in 247 files |
| The documents' check passes | `agentory/threads/1798311987-the-unit-shards-stand-in-their-limit/frame/plan.md:18` | `node scripts/documents-check.mjs` in `<clone>` | holds: exit 0 |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| Done when 1: the matrix, the deal's `--count` and the fallback's `--shard` read 4 | `.github/workflows/check.yml`, the step `deal the shards by the times of an earlier run`, `unit`'s `matrix` and its test step | holds |
| Done when 2: `docs/testing.md` and its Korean twin say when the count grows for the job's limit, and that a suite five macOS jobs no longer hold needs less work and not another shard | `docs/testing.md:236`, `docs/testing.ko.md:236` | holds: a shard past 25 of the job's 30 minutes on a release's pull request moves the count to the next one the five jobs hold, and once they are full the suite does less, with no fifth shard and no longer limit; the two editions say the same |
| Done when 3: the release's pull request passes its `unit` jobs with that count | `.github/workflows/check.yml`, `unit`'s `if`, and row 1 of `gaps.md` | not a thing this branch can show: the jobs run only on a pull request into `main`. The diff delivers what the item needs, and `gaps.md` keeps the run's result open for the orchestrator, before the release merges |
| Four shards and `app` make the five macOS jobs GitHub runs at once | `.github/workflows/check.yml`, the jobs on `macos-latest`, and `apps/desktop/test/check-workflow.test.ts` | holds: `unit` is four jobs and `app` one, and the case refuses more than five |
| The release note | `agentory/threads/1798311987-the-unit-shards-stand-in-their-limit/changelog.md` | holds: three parts became four, one part ran out its 30 minutes, and no file of the app changes |

## Notes

No note.

```aicd
target: 8cd0e7244486be925d240050f43f45af23b67196 against 060c452a292298ba4b5d8ab9c90d1ad7c67f0264
Verdict: cleared
```
