# Inspection: 1798580923-the-wait-on-checks-knows-every-check

`<scratch>` is the inspector's scratch directory. The tables are of the second part, phases 3 and 4, audited as a first run: the branch does not descend from the commit the first part's blocks name. The breaks ran in a clone at `0a525caa7`, whose code is that of the audited commit. `<runner>` is `env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs --bail 1`, in `apps/desktop`.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| Breaks of what a merge waits for are red: the runs' own hold, the changed base, a run with no time, the minute after a reopening on both sides and its end, a fork's newer run, the question for the pull requests of the commit, a closed one counted, a full page | `agentory/threads/1798580923-the-wait-on-checks-knows-every-check/trail/phases/phase-4.md`, *Seen red*; `agentory/threads/1798580923-the-wait-on-checks-knows-every-check/trail/rounds/round-7.md`, *Probes* | `agentic mutate src/daemon/merge-runs.ts <9 pairs> --timeout 0 --out <scratch>/m-merge-runs --tests "<runner> test/merge-runs.test.ts"` | holds: 9 mutants, 9 red |
| Breaks of which runs count, and as what, are red: a run GitHub leaves out counted, a push's run left out, an older run that runs let go or left out of the checks, an older failed run counted, an answer that is not whole, a push's run counted for the base, a run of GitHub's own with no path left out | `trail/phases/phase-3.md` and `phase-4.md`, *Seen red*; `trail/rounds/round-5.md`, the answer of finding 1 | the same over `src/daemon/head-runs.ts` with `test/head-runs.test.ts test/merge-runs.test.ts test/run-checks.test.ts` | holds: 8 red. A ninth, which took a path of `null` alone for no path, survived: GitHub gives a text or no field |
| Breaks of where the runs are asked for and what is kept of them are red: an empty list, a call that fails, another head's answer, an answer that does not read kept as none, a failed run asked for again | `trail/phases/phase-3.md`; `trail/rounds/round-6.md`, the answer of finding 3 | the same over `src/daemon/run-checks.ts` with `test/run-checks.test.ts` | holds: 5 mutants, 5 red |
| Breaks of the reviews' read, the judge's word on who ends the hold, the failed run's event and the key of a merge GitHub took are red | `trail/phases/phase-3.md` and `phase-4.md`, *Seen red*; `trail/rounds/round-5.md`, the answer of finding 2 | the same over `merge-reviews.ts`, `chain/pull-request.ts`, `check-failures.ts` and `merge-end.ts` of `src/daemon/`, with `merge-reviews`, `pull-request-owed`, `check-failures` and `run-checks` of `test/` | holds: 3, 1, 3 and 2 mutants, each red |
| The daemon's merge of a work item's pull request, and a release's, take that judgment | `trail/phases/phase-4.md`, the table over the running daemon | `agentic mutate` that puts `runs: read.runs` in place of the judgment, in `src/daemon/merge-reads.ts` with `test/watch-merge-runs.test.ts`, and in `src/daemon/release-merge.ts` with `test/release-merge.test.ts test/daemon-release-close.test.ts test/daemon-release-settle.test.ts -t #2128` | holds: both red, the first at the case of an older failed run beside another open pull request |
| The watch's read and its adoption store the runs among the checks | `trail/phases/phase-3.md`, the table over the running daemon | `agentic mutate src/daemon/daemon-pull-request.ts`, the call left out of the read and of the adoption, with `test/watch-run-checks.test.ts` | holds: both red, at the case of a run that goes on and at the one of the look that finds a pull request |
| Over GitHub's own answers the ordinary merge goes in, with one call more only where an older run did not pass | `trail/phases/phase-4.md`, "The reads of H3 through the real `gh`" | a script that calls the code's `readRuns`, `readMergeReviews` and `runsForMerge` through the person's `gh`, read only, over the 18 newest pull requests of this repository and 54 open ones of four public repositories | holds: the 18 go in, #2184 with the one call more. Of the public ones, each held one names a workflow that failed, was cancelled or waits for an approval. Three whose base was changed and whose runs were all created after it go in, and one whose run was created before it is held by that run's failure first |
| GitHub leaves a run started by hand out of a pull request's checks | `trail/rounds/round-5.md`, finding 1 | the runs of the event `workflow_dispatch` of public repositories, by `gh api`, against `gh pr view <number> --json statusCheckRollup` of the pull request at the same commit | holds: on the three found, a run started by hand stands in none of the lists |
| GitHub makes a job that needs another only once that one has ended | `agentory/threads/1798580923-the-wait-on-checks-knows-every-check/frame/grounding.md`, F1 | `gh api repos/MichaelYcJo/owlery/actions/runs/<id>/jobs` over the four newest runs of `check` | holds: each dependent job was created in the second `changes` ended or the next one |
| Nothing of the row of *Removes* stands | `agentory/threads/1798580923-the-wait-on-checks-knows-every-check/frame/design.md`, *Removes* | `git grep -nE "in one batch\|한 번에 돌\|end of (a\|the\|its) (phase\|pass)\|(phase\|pass)'s end\|runs at its end" -- . ':!agentory/threads' ':!apps/desktop/test' ':!apps/desktop/src'`, a sample | holds: what is left is history, the count that grounds the rule, and the product's own rule on heavy commands |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #2128: it is known, from a run on GitHub, whether a job that waits on another stands in the list from the start | `scripts/checks-wait.mjs`, the header, merged with the first part; `docs/architecture.md`, "A workflow run of an open pull request's head that has not ended counts as a check that runs" | holds: it does not |
| #2128: where it does not, the wait passes only once the list holds `check` and `inspection`, or the names a repository gives it | `scripts/checks-wait.mjs`, which this part leaves as it merged; for Owlery's own merges, which name no check, `apps/desktop/src/daemon/head-runs.ts#headRunsOf` and `apps/desktop/src/daemon/merge-runs.ts#runsForMerge` | holds: the script takes the names. Owlery's merges ask besides the passed `inspection` that every workflow run that counts has ended and the newest passed |
| #2128: a case holds a list that is complete and green but for a check that is still to come | `apps/desktop/test/checks-wait.test.ts`, "a wait whose list is green while a workflow run is still to end"; for the daemon `apps/desktop/test/watch-run-checks.test.ts`, "is never said to have passed between a job that ended and the one GitHub lists only then" | holds |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `agentory/threads/1798580923-the-wait-on-checks-knows-every-check/gaps.md` `## Not verified` 4, "after which only records of the work item changed" | The merge `ce6578b93` brought the app's code of #2156 after that run. It shares no source file with this work, and the broad gate ran every test file over the merged tree |
| The same row, "from its opening at 22:11:13" | GitHub gives the opening of #2195 at 22:11:09 and the creation of its workflow runs at 22:11:13 |

```aicd
target: c9172da0888e9bce4db621a7d2b7879d6f423d57 against 2be3e510097694919998ef542ad2549b9350a649
Verdict: cleared
```

```aicd
target: ea92262e804846270f103436881bcd957ce831fc against b6afd097b238af3d070658fae7bae348f9d98d2a
Verdict: cleared
```

```aicd
target: dfb4e2c23daa26b606881cdfbbe6b09c629ef0a0 against 1f18931a454676140691e5585b28b65f157a66dc
Verdict: cleared
```
