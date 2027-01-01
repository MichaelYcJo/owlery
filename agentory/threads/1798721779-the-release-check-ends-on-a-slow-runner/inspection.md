# Inspection: 1798721779-the-release-check-ends-on-a-slow-runner

## Claims re-run

The rows are of phase 2, run in a clone at 1fa82e854, which the work item's records alone follow. `<launcher>` is `node scripts/test-in-electron.mjs`, run from `apps/desktop`.

| Claim | Source | Command | Result |
|---|---|---|---|
| round-6#1: the hand-over case failed where the second chain's build is listed late, and waits for it now | `trail/rounds/round-6.md`, finding 1 | `<launcher> --project daemon test/chain-handover.test.ts -t "starts the work item that rested on the hold"`, with the build stage of `second-work` held back 12 s in `daemon-chain-run.ts`, over the file before 18ee6b4ab and over the file at HEAD | holds: before, it fails with `[['frame'], 'running']` where `[['frame', 'build'], 'running']` is expected. At HEAD it passes |
| round-6#1, the first judged clause of a small change: a case holds the changed behaviour | the diff of 18ee6b4ab | the run above | holds: the case fails with the wait taken out |
| round-6#1, the second judged clause: no format another program reads is altered | the diff of 18ee6b4ab | read: 8 lines of `apps/desktop/test/chain-handover.test.ts` | holds |
| round-6#2: the records say that phase 2 merges alone and that phases 3 and 4 follow | `trail/rounds/round-6.md`, finding 2 | the finding's command, read at `routing.md` and `frame/plan.md` | holds: the three sentences read as the finding asks, and each other match names a phase's files, run or record |
| Break 3: with no pull request owed, the first case of `chain-start.test.ts` fails | `trail/phases/phase-2.md`, *The breaks* | `agentic mutate` of `if (destination !== OPEN_PULL_REQUEST) return false;` in `chain/pull-request.ts`, over `<launcher> --project daemon test/chain-start.test.ts --bail 1 -t "runs two rounds, one fix pass, the broad gate"`, `--timeout 0` | holds: red, on the chain's end |
| H1's case was seen red with no routing committed, with the trailer taken out and with the refusal of a world with no branch taken out | `trail/phases/phase-2.md`, *The breaks* | `agentic mutate` of the three lines of `chain-run.ts` over `<launcher> --project process test/chain-run.test.ts --bail 1 -t "stands in each work item"`, `--timeout 0` | holds: 3 of 3 red, and the case passes unbroken |
| The cases of five files took 578 s where they had taken 757 s, with 17 percent fewer git processes | `changelog.md`; `docs/testing.md` and `docs/testing.ko.md`, *A chain's case starts from the world of its own stage* | the five rows of `trail/phases/phase-2.md` added up; the runs were not taken again | holds: 757.3 s and 577.9 s, 44,405 and 36,728 processes |
| Nothing goes from the tree but assertions that another case holds | `frame/design.md`, *Removes* | the test diff read whole | holds: each assertion taken out comes after its case's own fact, and no case's title is contradicted by its shorter chain |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| The matrix, the deal's `--count` and the fallback's `--shard` read 4 | `.github/workflows/check.yml` | holds at the base, and the diff leaves it so |
| Both editions of `docs/testing.md` say when the count grows for the job's limit, and that a suite five macOS jobs no longer hold needs less work and not another shard | `docs/testing.md` and `docs/testing.ko.md`, *`check` on GitHub* | holds at the base. The diff gives the suite less work, and adds no shard and lengthens no limit |
| The release's pull request passes its `unit` jobs with that count | `frame/plan.md`, *Judgments of the run*; `changelog.md` | not delivered by this part and not claimed by it: a release's own run answers it, and the issue stays open |
| The files of the layers before the built app take less time in all, with the figures of a release's run before and after (the comment of 2026-12-31) | the seven test files of `apps/desktop/test`; `trail/phases/phase-2.md` | delivered in part: cases of a chain run no stage after their facts. The figures of a release's run are phase 4's, and the issue stays open |
| The rule's text | `docs/testing.md` and `docs/testing.ko.md`, *A chain's case starts from the world of its own stage* | holds against `chain/step.ts#stepOwed`, `chain/should-weighing.ts#weighingSplit` and `chain-run.ts#declareRoute`, and the two editions say the same |
| The release note | `changelog.md` | holds against HEAD and the issue |

## Notes

No note.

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
