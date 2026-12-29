# Closing memo: 1797830000-the-number-cases-run-out-their-waits-on-the-hosted-runner

## Not verified

```aicd
unverified: 1
item: The whole suite, the repository-wide lint and the typecheck over the tree after the build and the rounds, which no agent runs (contract rule 2)
answerer: before the preflight: the orchestrator
state: closed
closure: recorded in `trail/gate.md`: answered by the work item's broad gate, the run at ba10865c3 against 6de507e1c, which ran the typecheck and every test file and passed, and its run at 98ff27741, which ran no test file for the change since
```

```aicd
unverified: 2
item: `apps/desktop/test/daemon-release-number.test.ts` and `apps/desktop/test/daemon-release-settle-judgment.test.ts` on GitHub's hosted macOS runner at this branch's head, the symptom of #1751, through a draft pull request into `main` from this branch whose `unit` jobs the orchestrator reads and runs again, as `frame/plan.md` *Phases* row 1 gives it
answerer: before the preflight: the orchestrator
state: closed
closure: ran `gh run view 50739390406 --log` at `f85a3bda51b2937a8c0d2667438d3a1e02fa6fba`: the run of `check` on the draft pull request #1754 into `main`, opened from this branch, read in each of its attempts 1 to 3 with `--attempt`; in each attempt the job `unit (3)` ran `apps/desktop/test/daemon-release-number.test.ts` (17 tests, 31.5 s, 31.5 s and 20.1 s) and `apps/desktop/test/daemon-release-settle-judgment.test.ts` (11 tests, 42.2 s, 42.3 s and 28.5 s), and both passed in all three, where release 0.15.0's run 50728804689 had failed the first in both its attempts. Attempts 1 and 2 of `unit (3)` failed in `apps/desktop/test/release-merge.test.ts` alone, at its cleanup (`ENOTEMPTY`), a case this change does not touch, filed as #1755; attempt 3 passed every job. The draft was closed unmerged
```

```aicd
unverified: 3
item: The issue's last *Done when* item: the file passes in the `unit` jobs of release 0.15.0's pull request #1750, at the head that holds this work item's merge
answerer: before the preflight: the orchestrator
state: closed
closure: ran `gh run view 50746572785` at `d82f36d48`: answered by the run of check on release 0.15.0's pull request #1750 at its head d82f36d48, this work item's squash merge: the jobs unit (1), unit (2) and unit (3) of run 50746572785 passed, and #1750 merged into main at ae1ae0603 on 2026-12-21
```

## Not done

nothing
