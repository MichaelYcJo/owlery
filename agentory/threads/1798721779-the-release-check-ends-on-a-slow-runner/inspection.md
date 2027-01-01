# Inspection: 1798721779-the-release-check-ends-on-a-slow-runner

## Claims re-run

The rows are of phase 3, run in a clone at c4c8e4444, which the work item's records alone follow. Each break is one call of `agentic mutate` over `node scripts/test-in-electron.mjs --project daemon`, run from `apps/desktop`, with `-t` over the cases named and `--timeout 0`. The broken files stand under `apps/desktop/src/daemon`. The first seven rows take breaks of the phase's record and of round 7 again, the next two read the seconds and round 7's close, and the last four break a fact whose assertion was taken out in a way neither record had.

| Claim | Source | Command | Result |
|---|---|---|---|
| The first case of `chain-start` holds the gate, the inspection and round 1 that the lightened cases no longer list | `trail/phases/phase-3.md`, *The breaks*, breaks 1, 2 and 5 | the three breaks of `chain/step.ts`, over "runs two rounds, one fix pass, the broad gate" | holds: 3 of 3 red |
| The five cases of `chain-no-request` that answer "Review only" fail on their own fact | the same record, the table of the lightened cases | `request-hold.ts#takesRequest` always false | holds: the five failed |
| `chain-handover-cut` "keeps the request of a hand-over cut while it framed" fails on its own fact | the same table | `request-hold.ts#leavesAtStart` with no look at a chain the daemon's end cut | holds: it failed |
| The three cases of `chain-branch-name` that lost an assertion fail on their own facts | the same table | `word-commit.ts#nameTurn` going on where the name is owed | holds: the three failed |
| `chain-handover-cut` "ends the cut build stage's process" and "signals nothing where ps" fail on their own facts | the same table | `chain-restart.ts#cutEntry` giving no entry | holds: both failed |
| `chain-route-change` "commits the change at once where the chain rests at `reviewed`" fails on its own fact | the same table | `chain-restart.ts#restartsFrom` false for a chain at its route's end | holds: it failed |
| `chain-left-steps` "opens the pull request with the inspection cleared at its head" holds the pull request stage at a head that moved | `trail/rounds/round-7.md`, *Nits* and break S; `trail/phases/phase-3.md`, the first row of `chain-gate` | in `daemon-pull-request-stage.ts#runPullRequest`, no stage where the pull request is open and the newest stage is `pull-request` | holds: it failed |
| The 14 files took 674.5 s where they had taken 848.6 s by the newest pairs, and 760.5 s where they had taken 899.5 s by the first | `trail/phases/phase-3.md`, *What the lighter chains take off*; `changelog.md`, "15 to 21 percent" | the rows of the table added up; the runs were not taken again | holds: 20.5 and 15.5 percent |
| round-7#1: the changelog says "Each file with a stated saving", and no longer that each of the 21 files was read before and after | `trail/rounds/round-7.md`, finding 1; 490dfe785 | the finding's command; the tables of `trail/phases/phase-2.md` and `trail/phases/phase-3.md` | holds: five files of phase 2 and the 14 of phase 3 have a pair in one run of the launcher, 15 of these 19 one pair alone, and the two files with none have no saving stated. The other sentence the command prints, in `docs/testing.md`, speaks of the five |
| The pull request stage of a route with no review round, which `chain-route-change` listed as round 0, is held elsewhere | `trail/phases/phase-3.md`, rows of `chain-route-change` | the stage naming round 1 where its step names 0, over `test/chain-judgments-route.test.ts` | holds: the file fails |
| The pull request stage after a second inspection in one chain, which `chain-inspection` listed, is held elsewhere | the same record, rows of `chain-inspection` | no stage where the chain holds more than one inspection, over `chain-pull-request-merge` "commits at once the person's change" | holds: it failed |
| A chain goes on past a stage's commit that was cut and then finished, where `chain-stage-cut` and `chain-stage-recorded` no longer wait for the inspector | the same record, rows of both files | in `daemon-chain-run.ts`, a rest once `cut-commit.ts#finishCut` finished a commit, over the two cases of `chain-stage-recorded` with a name's commit after it | holds: the cases fail |
| A change of the route in the view from the branch to the pull request writes that destination, which `chain-route-change` read through the stage it led to | the same record, rows of `chain-route-change` | `routing-declaration.ts#withRoute` leaving the `Destination` row, over `test/routing-declaration.test.ts` and `test/route-change.test.ts` | holds: `routing-declaration` fails |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| The matrix, the deal's `--count` and the fallback's `--shard` read 4 | `.github/workflows/check.yml` | holds at the base, and the diff leaves it so |
| Both editions of `docs/testing.md` say when the count grows for the job's limit, and that a suite five macOS jobs no longer hold needs less work and not another shard | `docs/testing.md` and `docs/testing.ko.md`, *`check` on GitHub* | holds at the base. The diff gives the suite less work, and adds no shard and lengthens no limit |
| The release's pull request passes its `unit` jobs with that count | `frame/plan.md`, *Judgments of the run*; `changelog.md` | not delivered by this part and not claimed by it: a release's own run answers it, and the issue stays open |
| The files of the layers before the built app take less time in all, with the figures of a release's run before and after (the comment of 2026-12-31) | the 14 test files of `apps/desktop/test`; `trail/phases/phase-3.md` | delivered in part: the cases that could be made lighter end or start where their facts stand, or share one chain. The figures of a release's run are phase 4's, and the issue stays open |
| The rule the cases follow | `docs/testing.md`, *One world per file*, which the diff leaves as it is | holds: the worlds `chained` and `handedWork` are built by the daemon's own chain at the point their cases share, and round 7 read both files alone as faster with them |
| The release note | `changelog.md` | holds against HEAD and the issue |

## Notes

- No case run here reads a chain that opens its pull request after the person changed the route and kept the merge. With no stage after such a change, in `daemon-pull-request-stage.ts#runPullRequest`, three cases of `chain-route-change` as it was at 921685c46 fail, and none of `chain-route-change`, `chain-branch-name`, `chain-pane` and `chain-pull-request-merge` at HEAD. The fact stands in two parts that are held: `routing-declaration` holds the destination the change writes, and `chain-pull-request-merge` "commits at once the person's change" the stage after a change, as round 7's break showed. The stage reads the destination at the head and nothing of the change, so no case is owed.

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
