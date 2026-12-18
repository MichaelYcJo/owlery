# Phase 2: 1797573809-a-checks-wait-ends-at-a-job-no-runner-took

## What this phase found

The frame holds for this phase as built, read against HEAD after the merge of the release branch that brought #1475. #1475 gave each check a `startedAt` and left `newestRuns`, `readCheckEvents` and `checksOf`'s two arguments as the frame read them, so H1 is laid over its change with no statement of the frame moved. H1 and *Scope* items 4 to 8 were kept as stated, and `## Rule changes` was written into `docs/architecture.md` and `docs/architecture.ko.md` with each `to` as the design states it. Judged against `frame/design.md` H1, S1 to S7 and `## Rule changes`, and `docs/architecture.md` *Overall layout*.

A statement HEAD contradicts, in a frame line the builder does not write: the *Verified by* cell of phase 2 in `frame/plan.md` *Phases* says the head of #1076 has a newest run of `records` that GitHub cancelled with another annotation, and that the daemon reads `records` failed there. `gh pr view 1076 --json headRefOid,statusCheckRollup` at head `da94a88a3` lists two runs of `records` of the workflow `inspection`: one cancelled, started 2026-12-09T00:10:15Z, with the annotation `Canceling since a higher priority waiting request for inspection-1076 exists`, and one that succeeded, started 00:10:19Z. The newest is the one that succeeded, so the daemon's read gives `records` passed, as `pull-request-checks.ts#newestRuns` gives it at HEAD and gave it at `d0c815568`. The run on the real path below therefore holds S4 through the cancelled run read on its own, with the read's clock set within its ten minutes.

Choices taken from `left to the build` rows of `frame/plan.md` *Alternatives considered*:

- **The read of the annotations makes one `gh api` call of the REST path `repos/<owner>/<name>/check-runs/<id>/annotations` for each cancelled check run, and does not share the `gh api graphql` call of the events.** That call runs only where two check runs share a name (`readCheckEvents`), so sharing it would add a call to reads that make none at `d0c815568`, which S5 forbids. The calls are bounded by the cancelled jobs of the head's runs that may still wait for a rerun. Read by the proofer, in `apps/desktop/src/daemon/unplaced-checks.ts#readUnplaced`.
- **The read passes over the annotations of a cancelled check run whose workflow run may no longer wait for a rerun** (`annotationsOwed`), so a head whose cancellation is older than ten minutes costs no call at any later read. Read by the proofer, in the case that opens "owes a read of the annotations" of `apps/desktop/test/unplaced-checks.test.ts`.

Gaps of the frame filled, each read by the proofer and the inspector:

- **Which checks are "that run's checks" in H1.** The build takes the kept checks, the newest runs `newestRuns` keeps, whose address is an Actions job's of that workflow run. A rerun's jobs are newer runs of the same checks under the same run's id, so once a rerun begins the job no runner took is no longer kept, and each check reads as GitHub lists it (S2).
- **"while some check of that run is not completed, and while the read's time is less than ten minutes past" in H1** is taken as either of the two, as the `to` of the operation on `docs/architecture.md` words it: "while a check of that run still runs and for ten minutes after the last of them ended".
- **A run whose completed checks give no `completedAt` that reads as a time** waits for no rerun, so its checks read as GitHub concluded them, as at `d0c815568`. A check of the run that gives no end leaves the others' ends to bound the run.
- **A cancelled check run is told by its conclusion `CANCELLED` alone**, which only a completed check run gives.
- **The daemon keeps no copy of the annotations between reads**, so each read within the ten minutes calls `gh api` again for each cancelled job. A copy would be state kept beside GitHub's, and `gaps.md` `## Not done` names the cost.
- **`scripts/suite-reads.mjs` names `apps/desktop/test/unplaced-checks.test.ts` among the readers of `.github/scripts/rerun-unstarted.mjs`**, since the case of *Scope* item 7 opens the command's file by its path, and `apps/desktop/test/own-repository.ts#ownPath` refuses a reader the map does not name.

The new case of `apps/desktop/test/pull-request.test.ts` holds the read of a pull request, code that stood before the change, and was seen red against the code before it:

```
agentic red --from 3387aa780 --timeout 3600 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/pull-request.test.ts -t \"reads a job GitHub cancelled for want of a runner\"'" apps/desktop/src/daemon/github.ts apps/desktop/src/daemon/pull-request-checks.ts
agentic red: red (exit 1 with the paths as 3387aa780 holds them, exit 0 at HEAD 6ddb27f3b; 0 of 2 paths did not stand at 3387aa780, and 0 files of HEAD's were taken out; 185.4s)
```

The units of the new module were broken one by one in one call, each condition of the window, of a cancelled job, of the annotations' read and of the runs held running among them, with GitHub's message and the ten minutes. Each mutant was red, and the failing line of each read was an assertion of the case its break names:

```
agentic mutate apps/desktop/src/daemon/unplaced-checks.ts --replace 'at < end + RERUN_WAIT_MS ? [run] : []' 'at <= end + RERUN_WAIT_MS ? [run] : []' --replace 'if (entry.status !== "COMPLETED") running.add(of.run);' 'if (false) running.add(of.run);' --replace 'Math.max(ended.get(of.run) ?? end, end)' 'Math.min(ended.get(of.run) ?? end, end)' --replace 'if (!Number.isNaN(end))' 'if (true)' --replace 'isRecord(entry) && entry.conclusion === "CANCELLED"' 'isRecord(entry) && entry.conclusion !== "SUCCESS"' --replace 'annotation.message === NOT_ACQUIRED' 'typeof annotation.message === "string"' --replace 'isRecord(annotation) && annotation.message' 'annotation.message' --replace 'Array.isArray(annotations) && annotations.some' '(annotations as unknown[]).some' --replace '.then(json, () => undefined)' '.then(json)' --replace 'return of !== null && cancelled(entry) && waiting.has(of.run) ? [of.job] : [];' 'return of !== null && cancelled(entry) ? [of.job] : [];' --replace 'of !== null && cancelled(entry) && unplaced.jobs.has(of.job) && waiting.has(of.run) ? [of.run]' 'of !== null && unplaced.jobs.has(of.job) && waiting.has(of.run) ? [of.run]' --replace 'cancelled(entry) && unplaced.jobs.has(of.job) && waiting.has(of.run)' 'cancelled(entry) && waiting.has(of.run)' --replace 'unplaced.jobs.has(of.job) && waiting.has(of.run) ? [of.run]' 'unplaced.jobs.has(of.job) ? [of.run]' --replace 'run: match[1] ?? "", job: match[2] ?? ""' 'run: match[2] ?? "", job: match[1] ?? ""' --replace 'kept.filter((entry) => runs.has(jobOf(entry)?.run ?? ""))' 'kept.filter(() => runs.size > 0)' --replace '<the return of readUnplaced for an address that names no pull request>' 'return { jobs: new Set(["12"]), at };' --replace 'export const RERUN_WAIT_MS = 10 * 60_000;' 'export const RERUN_WAIT_MS = 10 * 60_001;' --replace 'NOT_ACQUIRED = "The job was not acquired' 'NOT_ACQUIRED = "The job was not  acquired' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/unplaced-checks.test.ts --bail 1'" --timeout 3600 --out "<scratch>/mutants-unplaced-2"
agentic mutate: 18 mutants, 18 red, 0 SURVIVED, 0 with no verdict (16.4s)
```

`<scratch>` is the crafter's scratch directory of this phase, and the sixteenth pair's first string, written above by what it names, is the three lines `return { jobs, at };`, `}` and `const { host` of `readUnplaced` as the file holds them.

The seams the change touches were broken in two calls. The first breaks the call of `apps/desktop/src/daemon/pull-request-checks.ts#checksOf` into `unplaced-checks.ts#waitingForRerun`: the jobs it hands, the test that only a failed check reads pending, and the state it gives. The cases of `apps/desktop/test/unplaced-checks.test.ts` that open "reads a job no runner took" and "reads them failed" failed on each:

```
agentic mutate apps/desktop/src/daemon/pull-request-checks.ts --replace 'check.state === "failed" && waiting.has(entry)' 'waiting.has(entry)' --replace 'waitingForRerun(kept.map(({ entry }) => entry), unplaced)' 'waitingForRerun(kept.map(({ entry }) => entry), NONE_UNPLACED)' --replace '{ ...check, state: "pending" }' 'check' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/unplaced-checks.test.ts test/pull-request-checks.test.ts --bail 1'" --timeout 3600 --out "<scratch>/mutants-checks"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (3.4s)
```

The second breaks the wiring in `apps/desktop/src/daemon/github.ts#viewPullRequestUpdated`: the jobs handed to `checksOf`, the daemon's clock, and the call of `gh api`. In its first run the clock taken as 0 survived, so the case of `apps/desktop/test/pull-request.test.ts` that opens "reads a job GitHub cancelled for want of a runner" gained a run that ended eleven minutes before the read, whose annotations are not read and whose checks read failed. Under the same break it fails on `expected { number: 3, …(9) } to match object { checks: 'failed' }`:

```
agentic mutate apps/desktop/src/daemon/github.ts --replace '...checksOf(rollup, events, unplaced),' '...checksOf(rollup, events),' --replace 'newestRuns(rollup, events).map(({ entry }) => entry), Date.now());' 'newestRuns(rollup, events).map(({ entry }) => entry), 0);' --replace 'await readUnplaced((path, args) => ghCall(cli, "api", path, args), url,' 'await readUnplaced(() => Promise.reject(new Error("no call")), url,' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/pull-request.test.ts -t \"reads a job GitHub cancelled for want of a runner\" --bail 1'" --timeout 3600 --out "<scratch>/mutants-github-2"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (6.0s)
```

The run on the real path, through the person's `gh` with no stand-in, in Electron's Node: a probe in the crafter's scratch directory, bundled with the repository's `esbuild`, called `github.ts#viewPullRequest` on #1076, then `unplaced-checks.ts#readUnplaced` and `pull-request-checks.ts#checksOf` on the cancelled run of `records` at #1076's head with the read's clock set 60 seconds after that run's end, and `readUnplaced` on jobs 152663064031 and 152681240318 of run 49578268084, which GitHub annotated as not acquired on 2026-12-15 (`frame/design.md` G1), with the clock set 60 seconds after their end. Its last three lines:

```
NODE_PATH=<root>/apps/desktop/node_modules ELECTRON_RUN_AS_NODE=1 <electron> <scratch>/test_tmp_real_path.cjs
at end+60s of records: owed ["147927309046"], unplaced [], records reads failed checks failed
not acquired jobs read as unplaced: ["152663064031","152681240318"]
```

`<electron>` is the Electron binary the repository's install placed under `apps/desktop/node_modules`. The first line it printed, the daemon's read of #1076 as it runs, read every check passed, `records` among them, as the contradiction above states. The run reached no cancellation the daemon followed as it happened (S8), which `gaps.md` `## Not verified` names.

Suites, from `apps/desktop`: `node scripts/test-in-electron.mjs test/unplaced-checks.test.ts test/pull-request-checks.test.ts test/pull-request.test.ts` passed 57 tests in 3 files at `4f336e4c8`, and `pnpm run typecheck` exited 0. At the top, `node scripts/documents-check.mjs` passed. This is the plan's last phase, so the files `node apps/desktop/scripts/tests-reading.mjs` prints for the paths the phase changed go to the broad run, which `scripts/gate.mjs` runs over the desktop suite, as `skills/verify/SKILL.md` *Scope: cheap and often, broad and once* gives them for the last phase. `agentory/config.json` holds no `Fast checks` key, so no run over the tree followed. The broad gate is the orchestrator's.

The phase's Status cell in `frame/plan.md` is not written: the spawn prompt forbade an edit of `frame/`, so the cell stays for the orchestrator, with the commit that holds the phase's last code or test.
