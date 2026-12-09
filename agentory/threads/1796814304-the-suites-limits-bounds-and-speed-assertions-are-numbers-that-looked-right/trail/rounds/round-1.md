# Review round 1: 1796814304-the-suites-limits-bounds-and-speed-assertions-are-numbers-that-looked-right

```iadd
target: e9fb4817 against origin/release/v0.6.0
```

This is the first round, so no earlier round's coordinate or verdict is carried: every fact below was read or run at `e9fb4817`. The base `origin/release/v0.6.0` stands at `57e7f676`, and `git merge-base HEAD origin/release/v0.6.0` printed the same commit, so the branch holds the base whole and the range holds no merge of the base to review apart. The records were read whole at the target: `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, `trail/phases/phase-1.md` and `trail/phases/phase-2.md`. The repository declares no `agentory/parity.json`, and it has no contribution guide and no pull request template.

## Findings

### 1. The broad gate reads a whole run against runs of a few files, so its list names cases that only ran beside more files

```iadd
severity: should
kind: unforeseen defect
location: `scripts/gate-course.mjs:497-505`, `apps/desktop/scripts/slowdowns.mjs:198-219`
evidence: executed `node <the round's scratch folder>/test_tmp_composition.mjs`; read `scripts/gate-course.mjs:494-509`, `apps/desktop/scripts/slowdowns.mjs:129-148`, `apps/desktop/scripts/slowdowns.mjs:198-219`
```

Why it matters: the owner asked for a list of what ran slower than its usual time. On the Mac, the list also names a case because the run that read it ran more files at once than the runs its usual time came from. A person or the daemon of #1040 then files a slowdown that the code did not cause.

The grounds:

- The gate names the kept records for its first run of test files whatever that run holds (`scripts/gate-course.mjs:497-499`). That run is every file at a work item's first gate. At a later gate it is the files that read the change and the files that failed (`scripts/gate-course.mjs:494-496`).
- `gateLines` reads the newest eight kept runs, whatever files each ran (`apps/desktop/scripts/slowdowns.mjs:204-216`). `slower` takes a member's usual time as the median over those that hold it (`apps/desktop/scripts/slowdowns.mjs:136-142`). A run of a few files and a run of every file therefore share one usual time.
- The two kinds of run do not give one time. The probe read the phase's own run of 26 files (`phase-1/case-times-phase.json` of the build's scratch folder) against H4's three whole runs, all on the owner's Mac. The loads were comparable: 2.47 at the start and 7.65 at the end, against 2.24/7.19, 7.19/11.27 and 11.27/7.61. Of the 57 cases of a second or more in either, 26 took more than 28 % longer in the whole runs, and none took more than 28 % longer in the run of 26 files. The median ratio of the whole runs' time to the run of 26 files' time was 1.24. The cases of `chain-gate.test.ts` read 1.66 to 2.02.
- So, where a work item's first two gates after its whole run each run `chain-gate.test.ts`, the next whole gate on the clone reads that file's cases against the median of two short times and one long one. That median is a short time. The list then names those cases at 66 % to 102 % past their usual time, against the share of 28 %. The reverse also holds: a run of a few files read against whole runs reads about 24 % faster at the median, so a real slowdown of up to about 59 % passes unnamed there.
- The share of 28 % was measured over three whole runs (H4), so it holds no spread between the two kinds of run.
- The plan's chosen row on the gate's records names as its failure scenario only that "a gate that runs a few files gives few times". No sentence of the frame weighs what a run of a few files does to the times it gives.
- The probe is a sample: one run of 26 files, at a commit of phase 1 before `c289c621`, whose code differs from H4's by phase 1's later commits.

The fix keeps as an earlier run only a run of every file, and reads a run of a few files against the kept runs without keeping it. Before it is built, the framer folds the choice. The frame states the kept runs in *Scope* item 5 (the bullet on the owner's Mac), H9 and A17. `## Rule changes` states them in the operation on *The budget* and its Korean edition, and `frame/plan.md` in its chosen row on the gate's records and in *Operational impact*. The changelog states them in its bullet on the owner's Mac. The fix pass then reaches each of those, the comment at `scripts/gate-course.mjs:58-68`, the comment at `apps/desktop/scripts/slowdowns.mjs:43-45`, and the cases of `apps/desktop/test/gate-reruns.test.ts` from line 308, whose first run may be one of a few files. `git grep -n -i -E 'newest eight|newest earlier runs|first run of test files|EARLIER_RUNS' -- apps scripts .github agentory/threads/1796814304-*/frame agentory/threads/1796814304-*/changelog.md` listed those places. A search on words is a sample, and a statement in other words escapes it.

```js
    const kept = keeping(say);
    // A run of a few files runs fewer files at once than a run of every file, so its times read shorter: only a run of
    // every file is kept as an earlier run, and a run of a few files is listed against the kept runs from the gate's own
    // folder, which the gate removes at its end.
    const names = kept === null ? null : plan.files === "every" ? kept.names : { testTimes: join(folder, "test-times.json"), caseTimes: join(folder, "case-times.json") };
    const timesOf = names === null ? {} : { OWLERY_TEST_TIMES: names.testTimes, OWLERY_CASE_TIMES: names.caseTimes };
    const ran = await runs.run("pnpm", ["--filter", APP_PACKAGE, "run", "test", ...files], { ...process.env, ...timesOf, [FAILURES_VARIABLE]: first });
    const after = loadNow();
    if (ran.error !== null) throw new Refusal(`pnpm --filter ${APP_PACKAGE} run test could not start: ${ran.error.message}`);
    if (kept !== null && names !== null) {
      try {
        for (const listed of gateLines(kept.folder, names)) say(listed);
      } catch (error) {
        say(`The list of what ran slower than usual could not be made: ${error instanceof Error ? error.message : String(error)}.`);
      }
    }
```

`folder` here is the gate's own folder of `scripts/gate-course.mjs`, which already holds `first.json`. `gateLines` reads a pair named outside the kept folder as no kept run. `KEPT` matches none of its names, so `ownRun` is undefined, no earlier run is skipped as the run's own, and the pruning keeps the newest eight. The precondition is that `folder` exists and is writable for the run, as it already is for `first.json`.

### 2. The hosted list can run out its step's three minutes, and then the summary holds no line

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/scripts/slowdowns.mjs:249-263`, `apps/desktop/scripts/slowdowns.mjs:344-361`, `.github/workflows/check.yml:258-265`
evidence: executed `node apps/desktop/scripts/slowdowns.mjs --hosted --current=<one H4 app record> --records=<scratch> --repo=<owner/name> --run=48317695725 --summary=<scratch>` (159 s, exit 0), `gh run download 48306255526 --pattern='*-times-*'` (11 s) and `gh run download 48306255526 --name=case-times-app-4` (2 s); read `apps/desktop/scripts/slowdowns.mjs:249-263`, `:358-360`
```

Why it matters: A15 says that where the job cannot download an artifact, the summary says so. A step that runs out its `timeout-minutes: 3` is ended before `main` reaches `appendFileSync` (`apps/desktop/scripts/slowdowns.mjs:360`). So the summary then holds no list and no line saying why. With `continue-on-error` the job still succeeds, and the person on the pull request reads nothing.

The grounds:

- `earlierRuns` makes one `gh run list`, one `gh api` call for each run it reads among the newest twenty, and one `gh run download` for each artifact of each run that kept records (`apps/desktop/scripts/slowdowns.mjs:249-263`). That is eight artifacts a run today, four jobs of two kinds. Each `gh` call runs through `execFileSync` with no timeout of its own (`apps/desktop/scripts/slowdowns.mjs:377`).
- Run on the owner's Mac against the repository's own runs, the hosted mode read eight earlier runs in 159 s, against the step's 180 s. One download took 2 s, and the same run's eight artifacts by one call with `--pattern='*-times-*'` took 11 s.
- The hosted runner's time was not measured by the build or by this round. It is likely shorter than the Mac's. But each shard the deal adds adds two downloads for each run read, and one `gh` call that hangs takes the whole step.

The fix reads each run's records with one download and stops reading earlier runs at a deadline under the step's timeout, listing against what it has read. The first line already says how many earlier runs it read. The paste-ready snippet keeps every kind of input `earlierRuns` decides on: this run skipped, a run with no unexpired artifact of records skipped, eight runs at most, and each job's latest attempt, which `latestRecords` picks from the folder names that `--pattern` leaves, one folder for each artifact. The case at `apps/desktop/test/slowdowns.test.ts:236`, whose stand-in `gh` answers `run download --name=…`, is owed the new call. The comment at `apps/desktop/scripts/slowdowns.mjs:35-42` and H8's wording are unchanged by it.

```js
/** How long the hosted list reads earlier runs before it lists against those it has read: under the step's three minutes. */
const READ_FOR_MS = 120_000;

function earlierRuns({ gh, repo, runId, dir, now = Date.now }) {
  const until = now() + READ_FOR_MS;
  const runs = /** @type {{ databaseId: number }[]} */ (JSON.parse(gh(["run", "list", `--repo=${repo}`, "--workflow=check.yml", "--status=completed", `--limit=${String(RUNS_READ)}`, "--json=databaseId"])));
  /** @type {string[][]} */
  const found = [];
  for (const { databaseId: run } of runs) {
    if (run === runId) continue;
    if (found.length === EARLIER_RUNS || now() > until) break;
    const names = latestOf(gh(["api", `repos/${repo}/actions/runs/${String(run)}/artifacts`, "--paginate", "--jq=.artifacts[] | select(.expired | not) | .name"]).split("\n"));
    if (names.length === 0) continue;
    const into = join(dir, String(run));
    // One download for the run: each artifact lands in a folder of its name, and latestRecords takes each job's latest attempt.
    gh(["run", "download", String(run), `--repo=${repo}`, "--pattern=*-times-*", `--dir=${into}`]);
    found.push(latestRecords(into));
  }
  return found;
}
```

At `apps/desktop/scripts/slowdowns.mjs:377`, `execFileSync` takes `timeout: 60_000` beside its other options, so one hung `gh` call throws into the `catch` at `:354` and the summary says why. The snippet assumes the runner's `gh` takes `--pattern` for `gh run download`, which the owner's `gh` did in the probe above.

## Confirmations

No earlier round exists, so this record holds no `confirms:` line.

What matched: the list's rule. `slower` (`apps/desktop/scripts/slowdowns.mjs:129-148`) compares a member only where three earlier runs or more hold it, its file failed in none of them and not in the current run, and its usual time is a second or more. It names the member past `usual * (1 + share / 100)`, longest past first, in H8's spelling. The narrow run of `slowdowns.test.ts` passed (executed, *Probes*). Read against G4's failing hosted record, `48263925065/case-times-app-9`, and the fifteen other `app` records of G3, the command named two cases of other files and nothing of `pane-links.test.ts`, whose file failed in that run (executed).

What matched: whether the list stays quiet on spread alone. The fold's share is the 99th hundredth of the ratios, so by construction about one member in a hundred is named by spread. The probe `test_tmp_sequence.sh` read the four Mac records of G3 and the three of H4 in the order they were taken, each run against the runs before it (executed). Runs 4 to 7 named 1, 3, 5 and 5 cases. `slowed-page.test.ts`'s reload case, which #1160 changed between G3 and H4, was named in each of runs 5, 6 and 7 at 99 % to 104 % past. No other case was named in two runs in a row. So in this sample the member a change slowed repeats and the spread does not, which is what the plan's chosen row on the share says the daemon of #1040 files by. Until the daemon files, a person reads three to five lines in each whole run. The plan chose this with its failure scenario stated, and this round makes no finding of it. Finding 1 adds lines that do repeat: a run of every file after runs of a few files names the same cases each time.

What matched: a hook's slowdown. The list compares no hook (*Scope*, Out). A hook reaches the list only through its file's time. A file's `ms` holds the hooks, since `test-times.mjs` adds the module's `duration` (`apps/desktop/scripts/test-times.mjs:51-53`, read). On the Mac, A21's `beforeAll` of 33938 ms against 3831 ms would pass the share of 28 % through `running-case.test.ts`'s file time, at the gate, where both records are kept. H4's Mac records hold no file's time, so this was not run. On the hosted runner, the file's time has to pass 116 %. The frame's claim that files and cases take one share was measured on the Mac. The probe over the eight earlier hosted runs the hosted probe downloaded gave a share of 124 % over their files' times and 117 % over their cases' times (executed). That is 0.07 apart, not the 0.02 G14 read on the Mac, and it changes nothing a reader does.

What matched: the job `slowdowns` of `.github/workflows/check.yml:236-265`, read. It needs `[changes, unit, app]` under `always() && needs.changes.outputs.decision == 'suite'`, holds `contents: read` and `actions: read`, and installs nothing. Both of its steps carry `continue-on-error: true`, the job `check` needs only `[changes, unit, app]`, and the job's `timeout-minutes: 5` stands above its steps. So it fails only where checking out, setting up Node or that timeout fails. The earlier runs it reads are the newest completed runs of `check` on every branch, among the newest twenty, eight at most, other than this run, each taken as the latest attempt of each job (`apps/desktop/scripts/slowdowns.mjs:221-263`). The artifact names the upload steps give (`.github/workflows/check.yml:167`, `:178`, `:215`, `:225`) match `ARTIFACT`. The hosted probe ran the command's `--hosted` mode against the repository's own runs with `gh`, and read eight earlier runs: 64 records, exit 0 (executed). Its time is finding 2's.

What matched: the gate's records in the clone's shared git folder, read. Two gates of two worktrees at once each name their pair by their start and process (`apps/desktop/scripts/slowdowns.mjs:182-186`). The reporters write a record whole at a run's end (`apps/desktop/scripts/case-times.mjs:1-4`, `apps/desktop/scripts/test-times.mjs:114-121`). So a gate reads another gate's pair only once that gate has ended. A read that meets a pair mid-write, or one a third gate's pruning removes, is passed over with its line by `readable`. The pruning keeps the run's own pair (`apps/desktop/scripts/slowdowns.mjs:217`). A failure of `git rev-parse --git-common-dir`, of `mkdirSync` or of `gateLines` prints one line and the gate runs on (`scripts/gate-course.mjs:439-452`, `:500-506`). A folder that stands but cannot be written gives no line of the gate's own: the reporters print that they could not write, and the gate then lists nothing, since no record of its run stands. A fixture run a case starts inherits `OWLERY_TEST_TIMES`, which `test-times.mjs` does not take out of the environment. The fixture's configuration names no reporter of the suite (`apps/desktop/test/fixture-projects.ts:60`), so it writes nothing to the gate's record.

What matched: `derive-limits.mjs`'s hook reader. Over H4's three Mac records the command printed `HOOK_MS app 119079` from `role-bundle-app.test.ts`'s `afterEach` at 65 ms, and the longest hook that names no limit at 2040 ms. A21's `beforeAll` printed as `own`, and the command printed no `unplaced` line (executed). Over G3's 44 hosted records with H4's attempt 4 it printed `ROOM 4.80`, `STATE_MS 84000` from 17500 ms, and `HOOK_MS app 87682` from 767 ms. It printed the longest hook that names no limit at 5919 ms, the longest cases by layer at 2346, 42119, 28510, 9148 and 30713 ms, and no `unplaced` line (executed). These are the times `gaps.md` *Not done* and the changelog give. Over G3's 48 records it printed `STATE_MS 82250` and the `app` layer's `CASE_MS 226602`, as G12 and the operation on *Waits* state (executed). The crafter claimed that the mutant removing `running.pop()` is equivalent. `registeredBy` (`apps/desktop/scripts/derive-limits.mjs:187-229`) returns a finished body from `found` before it reads `running`. A finished body left in `running` is only ever added to `recursive` when a later cycle's slice reaches it, and `recursive` is read for a body only as that body finishes. So the claim holds, read. The reader misplaces a hook that a re-export or a method call registers. `waits.ts:29` is the tree's one re-export under `test/` (`git grep -n -E '^export (\*|\{[^}]*\}) from' -- apps/desktop/test`, executed), and it re-exports figures, not functions. The plan's chosen row names that residue.

What matched: the speed class (*Scope* item 2). The lister at HEAD printed 227 `clock` lines (executed). Of those in files the whole runs reach, 64 have an upper bound within the 12 lines after them, G2's search. A `recordReading` call stands near all but 6 (executed: `test_tmp_speed.mjs`). The 6 are `daemon-restart.test.ts:355`, `:364`, `:371`, `:378` and `worktree-bases.test.ts:124`, `:131`, each a stamp held no later than now, not a bound on a time taken. The search is a sample, as G2 says. The edits of the 22 files each hold the reading in a name, record it, and assert on the name. Where a case read the clock twice before, it now reads it once, a difference under a millisecond (read in the diff).

What matched: every frame sentence that says what the work does or concludes, read against the target. The shares of 28 % and 116 %, H8's lines, H9's names, the job's needs, permissions and steps, and A6's and G12's figures each hold at HEAD, executed where a figure is named above and read elsewhere. The phase records' stale figures stand in records no later step acts on: `trail/phases/phase-2.md`'s 786 %, its null hosted share and its 3077 ms Mac hook row. `gaps.md` names them as left, so they are no finding.

The run of `node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.0` printed `No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.6.0.`, so no file is owed a line of one subject.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the job `slowdowns` runs in a run of `check` that a newer push cancelled. GitHub documents that `always()` holds even where a run is cancelled. Such a run would read eight earlier runs for a superseded head, where a shard ended before the cancel. Whether it also holds the concurrency group's next run was not run | `.github/workflows/check.yml:238` | the orchestrator, on the pull request's `check` |
| A15 on GitHub's runner: the summary, its time, and success | `.github/workflows/check.yml:236-265` | the orchestrator, as `gaps.md` *Not verified* gives it |
| A17 and A8 at the broad gate, and the whole suite, the lint and the typecheck at HEAD, which stay `unverified` (contract rule 2): this round ran five test files alone | `scripts/gate.mjs` | the orchestrator, at the broad gate |
| Whether the list of three to five lines a whole Mac run gives by spread is read until the daemon files from it | `apps/desktop/scripts/slowdowns.mjs:68-71` | a person, the owner, when the daemon of #1040 is framed |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/slowdowns.test.ts test/derive-limits.test.ts test/check-workflow.test.ts test/limits.test.ts test/gate-reruns.test.ts`, in `apps/desktop` | `Test Files 5 passed (5)`, `Tests 60 passed (60)`, exit 0 |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.0` | named no file, exit 0 |
| `node apps/desktop/scripts/slowdowns.mjs --hosted --current=<a folder holding H4's attempt 4 app record as case-times-app-1> --records=<scratch> --repo=<owner/name> --run=48317695725 --summary=<scratch>` | 159 s, exit 0; read runs 48263925065 to 48306255526, 64 records; `slower than usual on hosted, past a share of 116 %, against 8 earlier runs`, nothing named |
| `gh run download 48306255526 --pattern='*-times-*'`, and `--name=case-times-app-4` | 11 s for 8 artifacts, and 2 s for one |
| `slowdowns.mjs --share --machine=hosted` over the eight downloaded runs, the files' records alone, then the cases' alone | `share 124 hosted 1752 ratios`; `share 117 hosted 5669 ratios` |
| `test_tmp_sequence.sh`: G3's four Mac records and H4's three, each run against the runs before it | runs 4 to 7 name 1, 3, 5 and 5 cases; only `slowed-page.test.ts`'s reload case is named in two runs in a row, in runs 5 to 7 |
| `test_tmp_composition.mjs`: the phase's run of 26 files against H4's three whole runs, the same Mac | 57 cases of a second or more; 26 took more than 28 % longer in the whole runs, none the other way; median ratio 1.24; `chain-gate.test.ts` 1.66 to 2.02 |
| `slowdowns.mjs --machine=hosted --current=<48263925065 case-times-app-9>` against G3's fifteen other `app` records | named a case of `work-item-form.test.ts` and one of `approval-line.test.ts`, nothing of `pane-links.test.ts`, exit 0 |
| `derive-limits.mjs` over H4's three Mac records; over G3's 44 hosted records with H4's attempt 4; over G3's 48 records | exit 0 each, no `unplaced` line; the figures under *Confirmations* |
| `node apps/desktop/scripts/limits.mjs`, then `test_tmp_speed.mjs` over its `clock` lines | 227 `clock` and 317 `option` lines, exit 0; 64 bounded `clock` lines, 6 with no reading, none a bound on a time taken |
