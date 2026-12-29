# Phase 5: 1798318088-the-background-work-stays-while-a-check-runs

## What this phase found

**Choices, from the row of `frame/plan.md` *Alternatives considered* that leaves two names to the build.**

- The memory scenario is `stay`. It stands in `apps/desktop/test/memory-stay.ts`, apart from the scenarios of the window: they sum the app's processes, and this one reads the daemon after the app has gone, so its runs have a table of their own. `memory.ts#planOf` takes it among the others, so a run that names no scenario measures it too, about 2.5 minutes a launch.
- The calls are counted in `apps/desktop/test/daemon-stay-calls.test.ts`. One read of each wait is the daemon's own `ClientsSubject.readsLast`, which reads the pull requests, then the builds and the closes, as their timed reads do. The case asks for it until two reads in a row ask the same, so nothing that only a first read asks is counted.
- A merge has two rows and so has a release, since what one read asks changes with what it waits for: a check that runs, or a workflow run of the head after the checks passed; a check of the settle's pull request, or of the release's own. Judged against H4, which asks for each wait how many calls one read makes.
- The page also gives what a call costs of GitHub's limits, read from GitHub on 2026-12-30 with reads alone, since H4 sets a count of calls beside a limit counted in requests and points.
- The `check:` line of the rule on the stay in `docs/architecture.md` *Overall layout* named none of the files phases 2 and 4 wrote for it. It names `daemon-stay-merge.test.ts`, `daemon-stay-release.test.ts` and `daemon-stay-limit.test.ts` now, in both editions.

The fourth row of `## Rule changes` stands in *Memory design* in both editions in the words of the frame.

**The real path, the memory.** The built app at `7973bfc7c`, on a MacBook Pro with an Apple M1 Pro, 16 GB and 10 cores, on macOS 26.6. The load over one minute was 11.63 at the start and 3.53 at the end. The run took 456 seconds of its bound of 15 minutes, counted from when the launcher had the machine's slots, for which it had waited 540 seconds. It exited 0:

```
OWLERY_BACKGROUND=1 OWLERY_TEST_ALONE=1 OWLERY_MEMORY_SCENARIOS=stay pnpm run measure:memory
| stay | 1 | agent | 31.1 | 28.0 / 27.7 / 28.2 | 28.2 | 0.0 / 0.0 / 0.0 | 3 / 4 / 5 | 6.39 / 5.73 / 4.30 |
| stay | 2 | agent | 31.1 | 27.9 / 27.5 / 28.0 | 28.0 | 0.0 / 0.0 / 0.0 | 3 / 4 / 5 | 3.61 / 3.56 / 3.20 |
| stay | 3 | agent | 31.2 | 27.8 / 27.4 / 27.9 | 27.9 | 0.0 / 0.0 / 0.0 | 3 / 4 / 5 | 2.60 / 2.31 / 2.88 |
      Tests  3 passed (3)
```

**The breaks.** Every case of the calls was seen red in one run, in a scratch clone at `7973bfc7c` whose daemon had four breaks: `PR_POLL_MS` at 20 seconds, and a second call beside each of `gh repo view` in `github.ts#repositoryFacts`, the issue's page in `issue-done-reads.ts` and the pull requests into a branch in `release-close-github.ts#readPullRequestsInto`. The first case failed on the reads an hour, and each other one on the call it does not name:

```
node scripts/test-in-electron.mjs test/daemon-stay-calls.test.ts
      Tests  6 failed (6)
```

The table and the plan of the scenarios, by `memory-measurement.test.ts`, in another such clone:

```
agentic mutate test/memory-stay.ts --replace 'mb(Math.max(...samples.map(({ daemon }) => daemon)))' 'mb(withWindow)' --replace '/ 1_048_576' '/ 1_000_000' --replace 'each(samples, ({ reads }) => reads)' 'each(samples, ({ at }) => at)' --replace 'each(samples, ({ below }) => mb(below))' 'each(samples, ({ daemon }) => mb(daemon))' --tests "node scripts/test-in-electron.mjs test/memory-measurement.test.ts --bail 1" --out <scratch>/m-stay
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (11.5s)
```

```
agentic mutate test/memory.ts --replace 'const MEASURED = [...SCENARIOS, STAY] as const;' 'const MEASURED = [...SCENARIOS] as const;' --tests "node scripts/test-in-electron.mjs test/memory-measurement.test.ts --bail 1" --out <scratch>/m-mem
red: the cases failed against the mutation (exit 1) (5.9s)
```

**The runs.** The case of the calls slowed, and then the changed files with those that read them of the layers `logic` and `process`:

```
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-stay-calls.test.ts
      Tests  6 passed (6)
```

```
node scripts/test-in-electron.mjs test/daemon-stay-calls.test.ts test/memory-measurement.test.ts test/memory.test.ts test/citations.test.ts test/file-sizes.test.ts test/editor-measurement-plan.test.ts test/editor-measurement.test.ts test/launch-measurement.test.ts test/memory-printer.test.ts
      Tests  86 passed (86)
```

`memory.test.ts` and `editor-measurement.test.ts` hold no case without their variable, so that run says of them that they load. The typecheck and `node scripts/documents-check.mjs` exited 0.

The other files `tests-reading.mjs` prints for the changed paths are the broad run's. `user-flow.md` was read against `stay.ts`, `daemon-clients.ts` and `watch-waits.ts` and stands as phase 4 drew it.

**The search for the facts this phase changed.** They are the scenarios `measure:memory` runs, and what the first part of this work left to a second:

```
git grep -n -E 'OWLERY_MEMORY_SCENARIOS|measure:memory'
git grep -n '2049' -- docs apps README* scripts CLAUDE.md
git grep -n -i -E 'daemon that stays|the stay\b|stays while' -- docs apps/desktop/src README*
```

- `apps/desktop/measurements/memory.md` and `apps/desktop/measurements/diff-view.md` name the scenarios of their own dates, and the sentence that a run alone makes three launches of every scenario still holds.
- `docs/roadmap.md` and `docs/roadmap.ko.md`, the row of release 0.22.0, state what that release shipped.

**Limits.** The page's *What this did not read* gives them: a stay of hours, a stay for another wait than a check, and a daemon with many work items.

Cases that drive another program:

- `apps/desktop/test/daemon-stay-calls.test.ts`, all its cases, through `oneRead`: the first read stands on the client having left, shown reached by the wait for `clients.size`; the count of the calls stands on the read having ended, shown reached by awaiting `readsLast` and the comments' read; the count that is judged stands on what only a first read asks being over, shown reached by two reads in a row that ask the same with the wait standing
- `apps/desktop/test/memory-stay.ts`, which `memory.test.ts` runs under `OWLERY_MEASURE_MEMORY=1` alone: the reading with the window stands on the daemon following the pull request, shown reached by the wait for its first `pr view`; the readings after the quit stand on the app being gone, shown reached by `untilGone`, and are then taken at their seconds, a wait that measures time on purpose
- none in `apps/desktop/test/memory-measurement.test.ts`, values alone, nor in `apps/desktop/test/memory.ts`, whose launch takes the options of the app's start
