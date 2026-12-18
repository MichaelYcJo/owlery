# Phase 1: 1797573818-a-real-path-run-waits-on-checks-that-cannot-pass

## What this phase found

The frame held against the tree at the base. The build kept each `chosen` row of `frame/plan.md` *Alternatives considered* and each handover of `frame/design.md` *Data & interfaces*, and filled the gaps listed below.

**Departures and gaps filled**

- Gap of H1, filled. H1 says every end but 2 adds one indented line per check of the last read. At exit 4 the read's checks may be those of another head, and W6 says no check of the newer head is read as a check of the commit named, so exit 4 prints its one line and no check lines. Taken from W6 over H1's general sentence. Read by the orchestrator, who acts on the exit code.
- Gap of H1, filled. H1 gives exit 1 a first line naming the check and also says the first line opens `checks-wait:` with the pull request, the commit and the end. One line holds both: `checks-wait: <pull request> at <commit>, until <end>: <what ended it>.` Read by the orchestrator and by the cases.
- Gap of W8, filled. A bound already past at the start would end every call of the first read at once, and the wait could not read once. The first read's calls get 20 s from the start where the bound is already past at the start, and no longer where it is not. Held by the case that starts with a bound a minute past.
- Gap of H1, filled. The head is read before and after the checks, so a head that moves between the calls of one read ends at 4 (three calls a read).
- A `--repo` option is passed to `gh` as `--repo`, which both `gh pr view` and `gh pr checks` take.
- Choice from row L1, taken: 15 s between reads, 12 calls a minute at three calls a read, well under the token's 5000 requests an hour (G11) beside other sessions. The environment variable `CHECKS_WAIT_EVERY_MS` sets it, and the cases set 40 ms. Read by the cases, which would otherwise wait 15 s a read.
- Choice from row L2, taken: the bullet stands in *Work items across sessions and machines*, after the bullet of the screenshot run, since it is a rule of how the orchestrator runs a work item. No reader breaks on the section.
- `scripts/suite-reads.mjs` gained one entry of `PATH_READERS`, `scripts/checks-wait.mjs` read by its test file, so `ownPath` answers for the command's path. The frame did not name the entry. A change of that file reaches nearly every test file in the listing of `tests-reading.mjs`, so the cell's set was run for the paths other than that file and for the files that read the map itself (below). The broad gate runs every file at its first run.
- `gh pr checks` lists the check of `inspection` under the workflow `check` and the check of `records` under the workflow `inspection` on #1367, so a line reads `check / inspection` and `inspection / records`. The command prints what gh lists. The frame's G1 reads `records` as the check that failed first at 11:11:46Z, 13 s after it started. gh lists the newest run of each check, and the newest run of `records` concluded at 11:12:34Z, so the real run names `check / inspection`, which concluded at 11:12:32Z. The frame's expectation that the first line names `records` or `inspection` holds.

**Decisions and their grounds**

- A bucket outside gh's five ends the wait at 2 and names the value, as A1's failure scenario says. Judged against `frame/plan.md` A1.
- The cases run the command with a bound of an hour away where it must end at a read, and every spawn of the cases is ended at 30 s. Without it a break that stops a wait from ending made the case wait the hour: the first mutation run of the cancel bucket ran 16 min before it was stopped, since `spawnSync` blocks Vitest's own limit. Judged against `docs/testing.md` *Waits*.
- The wait's first check of the bound after a read was redundant with the one after the pause, which a mutation showed (mutant 12 survived as an equivalent mutant), so the first was removed.

**Runs**

The cell's command ran over the paths the listing names, except `scripts/suite-reads.mjs`, as `node scripts/test-in-electron.mjs` in `apps/desktop` over `test/checks-wait.test.ts`, `test/case-candidates.test.ts`, `test/case-candidates-new.test.ts`, `test/citations.test.ts`, `test/file-sizes.test.ts` (the five files the listing prints for the other paths) and the readers of `scripts/suite-reads.mjs`'s map, `test/reach-guard.test.ts`, `test/tests-reading.test.ts`, `test/gate-course.test.ts`, `test/repository-gate.test.ts` and `test/records-place-config.test.ts`: 10 files, 132 cases, all passed (executed, at the commit before the last). `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/checks-wait.test.ts` ran once more: 31 cases passed. `pnpm run typecheck` in `apps/desktop` passed. The `Fast checks` key stands in no `agentory/config.json` of this repository, so no command ran for it.

On the real path, read-only, from a copy of the committed command in the scratch folder (the file was under a mutation run): `node checks-wait.mjs 1367 <head> --until <ten minutes on>` ended at exit 1 in 3 s, naming `check / inspection`; the same on #1381 with its head ended at exit 0; the same on #329 with a bound 40 s on ended at exit 3 with `no check was listed on the commit`.

**seen red, by mutation.** `agentic mutate scripts/checks-wait.mjs` with 14 replacements, run as `node scripts/test-in-electron.mjs test/checks-wait.test.ts --bail 1` in `apps/desktop`: the order of failed checks by conclusion time, the `cancel` bucket as an end, the need of at least one listed check for exit 0, `skipping` as a pass, the head check after the checks, the head check before the checks, the bucket check, the reading of gh's no-check answer, the commit's lower-casing, the first read's grace, the `--repo` option, the check of the bound before the pause, the count of positional arguments and the sentence of the missing `--until`.

```
agentic mutate scripts/checks-wait.mjs --replace <14 pairs> --tests "node scripts/test-in-electron.mjs test/checks-wait.test.ts --bail 1" --cwd apps/desktop
agentic mutate: 14 mutants, 13 red, 1 SURVIVED, 0 with no verdict (1423.7s)
```

The survivor was the check of the bound before the pause, which the check after the pause repeats, so the build removed it (equivalent mutant, one read more past the bound that the output does not show).

The seam of the command is the call of `gh`, which the stand-in answers: the mutations of the arguments of its calls (`--repo`) and of its reading of gh's answers are among the 14, and each stood red.
