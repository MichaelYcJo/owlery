# Phase 2: 1796814304-the-suites-limits-bounds-and-speed-assertions-are-numbers-that-looked-right

## What this phase found

### Where the frame holds, and where it does not

I read the fold at `d71898a2` against the tree before the build: G12, G13, *Scope* items 4 to 8, A6, A15 to A17, H8, H9 and the phase 2 row. `git diff --stat e5322c0b..HEAD -- apps/desktop/scripts/state-bound.mjs apps/desktop/vitest.config.mts` printed nothing at `41947500`, so no limit changed (executed). G13 holds at `d71898a2`: `shards.mjs` reads earlier runs with `gh` under `actions: read` in the job `changes`, and `scripts/gate-course.mjs` named no record of times for its runs (read). H4's Mac records are the three whole runs at `c289c621` the orchestrator handed over, `case-times-1.json` to `case-times-3.json` of the H4 folder `mac/`. The hosted half had not come when this record was written.

The build made these statements of the frame untrue, or found that the frame leaves a choice open that a reader depends on:

1. **The Mac's share is 786 %, not 49 %.** *Scope* item 5 and the plan's row on the share give 49 % on the Mac, from G3's records. Over H4's three Mac records, `derive-limits.mjs` prints `ROOM 8.86`. The member is `running-case.test.ts`'s `beforeAll` of A21, which took 33938 ms in the first run against 3831 ms and 3705 ms in the others. The rule takes the share as the room less one, as `derive-limits.mjs` prints it. That room is read over cases, hooks and waits, so a hook's spread sets the share that the list then holds files and cases to. The build holds to the rule, and `SHARES.mac` is 786 %. Over the cases alone, the H4 room would be 2.94 (`inspection-sheet-view.test.ts`, 3836 ms against a median of 1304 ms), a share of 194 %. What each share names is under *The real path* below. This goes to the framer and the owner. The rule may want the room over the members the list compares, or more Mac runs, since a room over three runs is the whole spread one cold run gives.
2. **A gap of H8: a machine whose share is not measured.** The hosted half of H4 had not come, so `SHARES.hosted` is `null`, with words that say so. The list then prints one line, `slower than usual on hosted: no share is measured for this machine, so nothing is compared`, and the job still succeeds. H8 names two forms of the first line, and this is a third. Its readers are a person on the pull request, and the daemon (#1040). It stands until the hosted share is set from H4's hosted records, which needs one commit of `SHARES.hosted` and its case. That is a row of `gaps.md`.
3. **A gap of H8: what the list says beside its lines.**
   - At the gate and in the local command, a record it cannot read gets one line: `<path> could not be read, so the list passes over it.` A run none of whose records can be read is no earlier run.
   - In the job, the summary carries one line in place of the list where this run kept no record: `This run kept no record of its times, so nothing is compared.`
   - Where `gh` fails, the summary's line is `The earlier runs' records could not be read (<why>), so nothing is compared.`
   - The summary leaves out the lines of a record passed over.

   Readers: a person and the daemon (#1040).
4. **A choice the frame names nowhere: where and when the gate prints the list, and when it prints none.**
   - The gate names the two records only for its first run of test files, the one that runs the change's files. A second run, of the files that failed, keeps no record.
   - It prints the list right after that run ends, before the run's line.
   - Where that run wrote no record, as a run a signal ends writes none, it prints no list.
   - Where `git rev-parse --git-common-dir` fails, or the folder cannot be made, it says so in one line, names no record to the run, and runs as before.

   A17 states the gate's lines for no earlier record and for a folder it cannot write, and these choices keep every earlier output of the gate's cases as it was. Reader: the orchestrator's broad gate (A17).
5. **The frame's 49 % does not come from the rule it states.** G5 reads 1.49 on the Mac over cases alone. `derive-limits.mjs`, whose `ROOM` the rule names, reads over cases, hooks and waits. Over the same four Mac records of G3 it prints `ROOM 1.54`, from a `beforeAll` of `merge-pull-request-way-back-view.test.ts`, 1960 ms against a median of 1278.5 ms. That is a share of 54 % (executed at `8db3904f`, whose code is `41947500`'s). The rule's paragraph for *The budget* in `## Rule changes` states the 49 %, and so do *Scope* item 5 and the plan's row. This goes to the framer, with item 1.
6. **The job `slowdowns` does not fail where its command fails.** The operation on `docs/testing.md` *`check` on GitHub* says of the job that "it fails only where the command itself fails". A15 says that given an artifact it cannot download, the summary says so and the job still succeeds. The build keeps A15: both steps carry `continue-on-error: true`, so the job fails only where checking out or setting up Node fails. This goes to the framer, for the row's words.
7. **H4's Mac records hold no file's time.** H4 takes the Mac runs with `OWLERY_CASE_TIMES` alone, so they hold no `test-times` record. The real path over them compares cases only. The gate's own runs name both records from now on (H9). This is no statement of the frame made untrue, and it bounds what the Mac's real path below shows.

G13's sentence that the gate sets no `OWLERY_TEST_TIMES` and no `OWLERY_CASE_TIMES` stands of `e5322c0b`. Since `549f1161` the gate's first run names both.

### The units, and the choices left to the build

The plan leaves `slowdowns.mjs`'s reading of earlier runs and its units to the build, and no reader reads them but through H8.

- `apps/desktop/scripts/slowdowns.mjs` reads earlier runs itself, the way `shards.mjs` reads them, with `gh run list`, the run's artifacts and `gh run download`. It does not import `shards.mjs`, because that module's reader takes `test-times-unit-*` alone, and the module imports nothing outside Node's own (*Scope* item 5).
- A run is the records it wrote. On the hosted runner that is each job's and shard's of the run's latest attempt, `latestOf`, which compares the attempt as a number, so `-10` passes `-9`. At the gate it is its one pair.
- `slower` gives the lines.
- `summaryOf` gives the job's summary as a table.
- `keptNames` and `gateLines` are the gate's (H9).

`gateLines` reads the newest eight earlier pairs, then removes all pairs but the newest eight, the run's own among them. So a gate compares against up to eight earlier runs, as the job does.

The plan also leaves to the build where each share names its runs. Each share stands in `SHARES` of `slowdowns.mjs` with the runs that gave it, in the record's `runs`, and in the comment above it.

The job `slowdowns` of `.github/workflows/check.yml` stands after `unit` and `app` with `if: always() && needs.changes.outputs.decision == 'suite'`, on `ubuntu-latest`, with `actions: read`. `actions/download-artifact@v4` takes this run's `*-times-*` artifacts into one folder each. The step `what ran slower than usual` runs `slowdowns.mjs --hosted` into `$GITHUB_STEP_SUMMARY`. Both steps carry `continue-on-error: true`. The job `check` does not wait for it. Ruby's YAML reader parsed the file and gave the job's needs, its `if`, its four steps and `pattern: "*-times-*"` (executed: `ruby -ryaml`).

### A6: the longest times beside each limit

`node apps/desktop/scripts/derive-limits.mjs mac=<h4>/mac/case-times-1.json mac=<h4>/mac/case-times-2.json mac=<h4>/mac/case-times-3.json`, from the top at `41947500`, exited 0 (executed). The limits are as at `e5322c0b`: 60 s for each layer's case, Vitest's own 10 s for a hook that names none, and 30 s for a state.

| Limit | Its value | The longest time under it on the Mac, in H4's runs |
|---|---|---|
| `logic` case limit | 60 000 ms | 1566 ms |
| `process` case limit | 60 000 ms | 10 552 ms |
| `daemon` case limit | 60 000 ms | 10 539 ms |
| `pty` case limit | 60 000 ms | 3378 ms |
| `app` case limit | 60 000 ms | 21 280 ms |
| a hook that names no limit, every layer | 10 000 ms | 3077 ms (`app`), 2040 ms (`daemon`), 1593 ms (`pty`), 878 ms (`process`), 152 ms (`logic`) |
| the bound for a state | 30 000 ms | 13 375 ms, `test/built-app.ts:604` |

The cases that name a limit of their own are 18, and none came within three quarters of it: the nearest took 32724 ms under 120000 ms. The wait sites that name a bound of their own are 35, and the longest time each took for its state stayed under its bound: the nearest took 10082 ms of 15000 ms, at `test/built-app.ts:604`. No case was cut and no hook failed in the three runs, each `446 passed` (the H4 folder's `runs.txt`). The hosted half of A6 waits for H4's hosted records, a row of `gaps.md`.

### The real path of the list (A16)

These runs are from the top at `41947500` (executed).

- **H4's three Mac records, each as the current run against the other two**: `node apps/desktop/scripts/slowdowns.mjs --machine=mac --current=<run i> --earlier=<run j> --earlier=<run k>`. Each printed `slower than usual on mac, past a share of 786 %, against 2 earlier runs` and nothing more, and exited 0. Two earlier runs are fewer than three, so no member is compared.
- **The same three, each against the other two and G3's four Mac records** of #1045's runs: each printed `… against 6 earlier runs`, named nothing, and exited 0. The commands are in `test_tmp_slowdowns-mac.sh` in the builder's scratch folder.
- **G4's failing hosted record, `48263925065/case-times-app-9`, against G3's fifteen other `app` records**: `--machine=hosted` printed `slower than usual on hosted: no share is measured for this machine, so nothing is compared`, and exited 0.

Two probes called `slower` with a share given, run once each (`test_tmp_share49.mjs`, `test_tmp_failed370.mjs`):

- **At G3's 49 %**, the lists of H4's runs against six earlier runs name 1, 3 and 4 members. Among them is `slowed-page.test.ts`'s reload case, at about twice its usual time in each run, since #1160 changed that file after G3's records.
- **At 194 %**, they name 0, 1 and 0 members.
- **At G3's 370 %**, G4's failing hosted record named nothing of `pane-links.test.ts`, whose file failed in that run.

The probes measure the share's choice for the framer, and decide nothing of the build.

### Seen red, and what mutation took out

Each case was seen red before its code stood (executed):

- **`slowdowns.test.ts`'s twelve cases**, against a stub of the module that returned nothing: all twelve were red.
- **`check-workflow.test.ts`'s case of the job `slowdowns`**, against `check.yml` without the job: red with `check.yml holds no job slowdowns.`
- **`gate-reruns.test.ts`'s two cases of the kept records**, against `gate-course.mjs` before `549f1161`: both red, while the twelve cases before them passed with the extended stand-in `pnpm`.

`agentic mutate`, each call after a commit (executed):

- **`apps/desktop/scripts/slowdowns.mjs`, over `test/slowdowns.test.ts`**: 28 mutants, `25 red, 3 SURVIVED`. The three were:
  - the share's comparison at its edge, `<` for `<=`;
  - a failed hook not failing its file;
  - each job's latest attempt taken in the order of the names.

  A case now holds each: a time at its usual time times the share, a cut hook, and attempts 9 and 10, whose names sort the other way. The pick of the latest attempt, written twice, became one function, `latestOf`. Then `4 mutants, 4 red`, the fourth on `latestOf`'s skip of a name that is no artifact. Each other mutant went red:
  - the share's comparison dropped;
  - the least usual time dropped;
  - the least count of earlier runs dropped;
  - a failed file in the current run compared;
  - an earlier run in which the file failed giving time;
  - the median of an even count taken as its upper middle;
  - the order reversed;
  - files not compared;
  - each of the two `nothing is compared` lines dropped;
  - a failed case not failing its file;
  - `|` of a name kept bare;
  - the table always written;
  - the earlier pairs not cut at eight;
  - the pruning keeping nine;
  - a run with no record listed;
  - an unreadable earlier run counted;
  - this run read as an earlier one;
  - more than eight earlier runs read;
  - a run with no artifacts counted;
  - the job's line where this run kept no record dropped;
  - the summary not written;
  - a call with no machine taken;
  - an empty earlier run counted;
  - the stamp keeping its dashes.
- **`scripts/gate-course.mjs`, over `apps/desktop/test/gate-reruns.test.ts`**: 5 mutants, `4 red, 1 SURVIVED`. Each of these went red:
  - the run given no record names;
  - the list not printed;
  - the line of a folder that cannot be made dropped;
  - the folder's name changed.
- **`.github/workflows/check.yml`, over `apps/desktop/test/check-workflow.test.ts`**: 6 mutants, `6 red`:
  - `always()` dropped;
  - each `continue-on-error` dropped;
  - the pattern narrowed to `case-times-*`;
  - the job's needs cut to `changes`;
  - the summary not named.

The guards no mutant took out:

- **`keeping`'s check that `git rev-parse --git-common-dir` ran.** Its mutant survived, and no case reaches it: the gate runs other calls of git before it, and a failing git ends the gate there.
- **Three guards on which no mutant was run**, which stand as read only:
  - `gateLines`'s `try`/`catch` in `gate-course.mjs`, for a list that throws;
  - `slowdowns.mjs`'s check that the record named `--current` stood, where it filters the run's own records;
  - the `--hosted` mode's `catch` of a failing `gh`, which the case where `gh` fails holds.

### The runs of the phase

- `node apps/desktop/scripts/tests-reading.mjs <the six paths git diff --name-only d71898a2..41947500 printed>`, from the top, named eight test files: `check-workflow`, `citations`, `file-sizes`, `gate-course`, `gate-reruns`, `repository-gate`, `slowdowns` and `tests-reading`, four of `logic` and four of `process` (executed). None is a built-app file.
- Their run in `apps/desktop` at `41947500` passed: `Test Files 8 passed (8)`, `Tests 101 passed (101)` (executed).
- `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/gate-reruns.test.ts`, the one changed file of `process`, passed: `Tests 14 passed (14)` (executed).
- One case alone, `node scripts/test-in-electron.mjs test/slowdowns.test.ts '--testNamePattern=names none whose usual time is under a second'`: `Tests 1 passed | 11 skipped (12)` (executed).
- `pnpm run typecheck` in `apps/desktop`, before each commit of code: exit 0 (executed).
- `bf3714ce` corrected what the read of the range found in two test files: the stand-in's comment, a time past any share, and a comment's place. Their run passed: `Test Files 2 passed (2)`, `Tests 26 passed (26)` (executed).
- **Not run by me**:
  - A15 needs GitHub's runner;
  - A17 and A8 need the broad gate, which no agent runs (contract rule 2);
  - the whole suite and the lint.

  These are `unverified`, the orchestrator's, as the phase 2 row gives them.
