# Closing memo: a run on the real path waits on checks that can no longer all pass

## Not verified

| Item | Who must answer |
|---|---|
| closed The issue's first *Done when*, a run on the real path that starts with a bound written in its record and ends its wait at the bound, taken under the `CLAUDE.md` this work changes: a wait on #1367's head that ends at its first read, and a wait on #329's head that runs to the 5-minute bound and ends at exit 3, with the run's end set from the cell's bound. The build ran the command alone on #1367, #1381 and #329 (executed, read-only), which is no run of the orchestrator's rule. | Answered by the orchestrator's run on 2026-12-18 under the bullet this work writes, its bound of 5 minutes set before it started (end 08:12:26Z), with `scripts/checks-wait.mjs` as `e6f675b78` holds it and real `gh`: the wait on #1367's head `426c4038f` ended at its first read in 3 s with exit 1, naming `check / inspection` as failed; the wait on #329's head `b08cf8385`, which lists no check, ended at the bound with exit 3 and "no check was listed on the commit". |
| closed The broad gate over the whole suite. The build ran the files its cell names for the paths other than `scripts/suite-reads.mjs`, and the files that read that file's map, 10 files in all. A change of `scripts/suite-reads.mjs` reaches nearly every test file of the listing `tests-reading.mjs` prints, and the rest of them ran in no build run. | Answered by the orchestrator's broad gate, recorded in `trail/gate.md` at `132a057fe`: the typecheck and every test file passed, the built-app files among them. |

## Not done

- A run on the real path of the command where the head moves while the wait runs. The cases hold it with a stand-in `gh`, and no pull request of the repository gave a head to move on the build's machine without a write to GitHub, which the build's prompt withheld.
- A hold on a `cancel` whose job no runner took, left to #1079 as `frame/plan.md` *Alternatives considered* A8 and *Overlap with the release* say. Until #1079 merges, such a cancel ends the wait at exit 1, and the orchestrator reads the job and starts the wait again.
- The `Fast checks` key stands in no `agentory/config.json` of this repository, so no such command ran over the tree.
