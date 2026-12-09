# Review round 2: 1796814304-the-suites-limits-bounds-and-speed-assertions-are-numbers-that-looked-right

```iadd
target: b98d820c, fixes afcdd5df..3a44491c
```

This is a verifying round. It reads the fix pass `f390dd5d..3a44491c` and the records at `b98d820c`. That commit is the framer's fold after the fix pass, which landed in the worktree while this round started. The commits after round 1 are the fold `afcdd5df`, the fix pass, the close `042e46b1` and the fold `b98d820c`. The code at `b98d820c` is the code at `3a44491c`. The base `origin/release/v0.6.0` stands at `57e7f676`, and `git merge-base HEAD origin/release/v0.6.0` printed the same commit, so the range holds no merge of the base. The repository declares no `agentory/parity.json`, and it has no contribution guide and no pull request template.

The records were read whole at the target: `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, both phase records and `trail/rounds/round-1.md`. This round carried from round 1 where the units stand: `earlierRuns`, `summaryOf` and `gateLines` of `apps/desktop/scripts/slowdowns.mjs`, `course` of `scripts/gate-course.mjs`, and the job `slowdowns` of `.github/workflows/check.yml`. It carried no verdict. Each verdict below was reached at the target.

## Findings

### 1. The hosted list can still run past its step's three minutes, since the deadline is checked once for each run and each run makes two calls of up to 60 s

```iadd
severity: should
kind: acted-on record
location: `apps/desktop/scripts/slowdowns.mjs:260-282`, `apps/desktop/scripts/slowdowns.mjs:397-399`, `apps/desktop/test/slowdowns.test.ts:271-308`, `agentory/threads/1796814304-the-suites-limits-bounds-and-speed-assertions-are-numbers-that-looked-right/frame/design.md:94`
evidence: executed `<the round's scratch folder>/test_tmp_slow_gh.sh <the worktree>`, and `git grep -n -F -e '60 s' -e '120 s' -e 'three minutes' -e 'two minutes' -e '60_000' -e '120_000' -- apps/desktop/scripts/slowdowns.mjs apps/desktop/test/slowdowns.test.ts .github 'agentory/threads/1796814304-*/frame/*' 'agentory/threads/1796814304-*/changelog.md'`; read `apps/desktop/scripts/slowdowns.mjs:260-282`, `:397-399`, `.github/workflows/check.yml:258-265`
reopens: round-1#2
recurs: round-1#2
```

Why it matters: round 1's finding 2 was that the step `what ran slower than usual` can run out its `timeout-minutes: 3`. GitHub then ends the step before `main` appends to the summary, and the person on the pull request reads no list and no line saying why. The fix narrowed that window and did not close it. The fold at `b98d820c` writes in *Scope* item 5 that the job stops reading at 120 s or at a call of `gh` past 60 s, "so the summary is written within the step's three minutes". The code does not give that bound, so the frame sentence is contradicted at the target. The inspector withholds on such a sentence, and a reader who trusts it does not look for an empty summary.

The grounds:

- The close's claim: "A residue: a call that starts just before 120 s may run its 60 s and end near the step's 180 s." The code makes two calls of `gh` for each run it reads, and checks the deadline only before the first. `earlierRuns` checks `now() > until` at `apps/desktop/scripts/slowdowns.mjs:269`. Then it calls `gh api …/artifacts` at `:270` and `gh run download` at `:274`, each with its own `timeout: 60_000` (`:399`). A run whose check passes at 120 s can therefore end at 240 s.
- The probe ran the script itself over a stand-in `gh` on `PATH`. `run list` answered at once with three runs. Each `api` call took 50 s. Run 2's download took 50 s, and run 3's download hung. The deadline check passed for run 3 at about 100 s. Its `api` call ended at about 150 s, and its download was cut at its 60 s. The script printed the timeout's line, wrote the summary and exited 0 after 210 s, 30 s past the step's limit (executed). On GitHub the step would have been ended at 180 s, with nothing in the summary.
- The cases at `apps/desktop/test/slowdowns.test.ts:290` and `:300` hold the deadline and a timed-out call. The stand-in of `read` (`:275-287`) moves the clock only at a download, so no case reads the time an `api` call takes, and no case holds the total under the step's limit.
- `.github/workflows/check.yml:260` gives the step `timeout-minutes: 3`, and `--summary` is written once, after the reading (`apps/desktop/scripts/slowdowns.mjs:381`).

The fix bounds every call of `gh` by the time left before an end under the step's limit, so that no call runs past it. The 120 s deadline for reaching a further run stays. The snippet below keeps what the replaced lines handle: the deadline checked before each run, the 60 s limit of one call, an `ETIMEDOUT` read as the end of the reading, and any other error of `gh` thrown to `main`'s catch. It adds one end, the step's, which H8 names no line for. The framer words that line in H8, A15 and *Scope* item 5 (`frame/design.md:94`, `:129`, `:144`); the snippet marks the place. The search above prints the statements of the bounds. The fix pass owes these too: the module's opening comment (`apps/desktop/scripts/slowdowns.mjs:42-44`), the docstring of `earlierRuns` (`:254-256`), the comment of the script's `gh` (`:398`), and the changelog's GitHub item (`changelog.md:10`), which says each call of `gh` gets a minute. The search is a sample, since a statement in other words escapes it.

```js
function earlierRuns({ gh, repo, runId, dir, now }) {
  const start = now();
  const until = start + 120_000;
  // The step has 180 s, and the summary is written after the reading: no call of gh runs past 170 s from the start.
  const end = start + 170_000;
  const call = (/** @type {string[]} */ args) => {
    const left = end - now();
    if (left <= 0) throw Object.assign(new Error("the step's end"), { code: "ETIMEDOUT" });
    return gh(args, Math.min(60_000, left));
  };
  /** @type {string[][]} */
  const found = [];
  try {
    const runs = /** @type {{ databaseId: number }[]} */ (JSON.parse(call(["run", "list", `--repo=${repo}`, "--workflow=check.yml", "--status=completed", `--limit=${String(RUNS_READ)}`, "--json=databaseId"])));
    for (const { databaseId: run } of runs) {
      if (run === runId) continue;
      if (found.length === EARLIER_RUNS) break;
      if (now() > until) return { found, ended: "it reached its deadline of 120 s" };
      const names = latestOf(call(["api", `repos/${repo}/actions/runs/${String(run)}/artifacts`, "--paginate", "--jq=.artifacts[] | select(.expired | not) | .name"]).split("\n"));
      if (names.length === 0) continue;
      const into = join(dir, String(run));
      call(["run", "download", String(run), `--repo=${repo}`, "--pattern=*-times-*", `--dir=${into}`]);
      found.push(latestRecords(into));
    }
  } catch (error) {
    if (/** @type {{ code?: unknown }} */ (error)?.code !== "ETIMEDOUT") throw error;
    // LINE NOT IN H8: the end below is the step's, and the fold words its line.
    return { found, ended: now() >= end ? "it reached the step's end" : "a call of gh ran past its 60 s" };
  }
  return { found, ended: null };
}
```

The script's `gh` at `apps/desktop/scripts/slowdowns.mjs:399` takes the limit, and the type of `gh` in the docstrings of `earlierRuns` and `main` gains the second argument:

```js
  const gh = (/** @type {string[]} */ args, /** @type {number} */ timeout = 60_000) => execFileSync("gh", args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], maxBuffer: 64 * 1024 * 1024, timeout });
```

The precondition is that `execFileSync` ends `gh` at its `timeout` and throws an error whose `code` is `ETIMEDOUT`, as the probe's call at 60 s did. The case owed stands beside the case at `apps/desktop/test/slowdowns.test.ts:290`. Its stand-in moves the clock at an `api` call as well as at a download, and records the limit each call is given. It holds that no call is given a limit past 170 s from the start.

### 2. A case of the gate's records fails inside every whole run of the broad gate, since its gate inherits the outer run's `OWLERY_TEST_TIMES`

```iadd
severity: must
kind: unforeseen defect
location: `apps/desktop/test/gate-reruns.test.ts:135`, `apps/desktop/test/gate-reruns.test.ts:386-396`
evidence: executed `OWLERY_TEST_TIMES=<scratch>/outer-test-times.json node scripts/test-in-electron.mjs test/gate-reruns.test.ts '--testNamePattern=says that it compared nothing'` in `apps/desktop`; read `apps/desktop/test/gate-reruns.test.ts:66-75`, `:123-140`, `:386-396`, `scripts/gate-course.mjs:501-505`, and the orchestrator's broad gate output it quoted at `b98d820c`
```

Why it matters: the orchestrator's broad gate at `b98d820c` failed this one case, and 446 other files passed. The broad gate sets `OWLERY_TEST_TIMES` for its own run of every test file, so every whole run of this branch's suite under the gate fails the case. No inspection can start while the broad gate fails. The case also writes into the outer gate's record: the stand-in `pnpm` copies its test-times record to `$OWLERY_TEST_TIMES` (`apps/desktop/test/gate-reruns.test.ts:74`). That path is the outer gate's kept record in the main checkout's shared git folder.

The grounds:

- The case's second gate cannot make its folder, so `keeping` gives null. `course` then names no record (`scripts/gate-course.mjs:503-504`) and passes `process.env` on to `pnpm`. The case asks that the stand-in be given neither variable (`["unset unset"]`, `apps/desktop/test/gate-reruns.test.ts:394`).
- The helper `gate` builds the child's environment from `process.env`, less the names at `:135`. That list leaves out `VITEST*`, `OWLERY_TEST_LAYER`, `NODE_ENV`, `TEST` and `OWLERY_GATE_NOTES`, and keeps `OWLERY_TEST_TIMES` and `OWLERY_CASE_TIMES`. So the stand-in reads the variable of the run that runs the case.
- The orchestrator's output: `+ "unset /Users/x/…/.git/owlery-run-times/20261209T145216Z-2442-test-times.json"` for `- "unset unset"`. This round's narrow run with the variable set to a scratch path failed the same way, on the same line, `Tests 1 failed | 15 skipped (16)`. The file at the scratch path afterwards held the narrow run's own record (`"wallMs": 587`), so the outer reporter wrote its record over the stand-in's copy at the run's end. Whether that order holds in every whole run was not run.
- The narrow runs of the build, of round 1 and of this round before this probe set neither variable, which is why the case passed there.

The fix belongs to the case, not to `course`. *Scope* item 5 and the comment at `scripts/gate-course.mjs:70-71` say that where the folder cannot be made, the gate names no record to the run and runs as before. Before #1142 the gate passed its environment on as it was. Only this file's cases run a gate under a run that sets the variables. A person who exports `OWLERY_CASE_TIMES` for a gate whose folder cannot be made gets the record they asked for. Clearing an inherited value in `course` would change that, which the frame does not ask for. The helper is the one place every case's environment passes through, so the fix there covers each case of the file. `apps/desktop/test/gate-course.test.ts:106` builds its environment the same way. Its stand-in reads neither variable (`:57`), so no case of it depends on them, and leaving them out there is the same line and owed nothing.

```ts
  const own = Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith("VITEST") && !["OWLERY_TEST_LAYER", "NODE_ENV", "TEST", "OWLERY_GATE_NOTES", "OWLERY_TEST_TIMES", "OWLERY_CASE_TIMES"].includes(name)));
```

The fix is seen red as this round's probe ran it: the case with `OWLERY_TEST_TIMES` set fails before the change and passes after it.

## Confirmations

```iadd
confirms: round-1#1
```
What holds: the broad gate keeps only a run of every test file, and lists a run of the files that read a change against the kept runs without keeping it. `course` names the records by `listing` (`scripts/gate-course.mjs:501-516`). A run whose plan is `every` names the kept folder's pair, as before. Any other run names `test-times.json` and `case-times.json` in the gate's own folder, which the `finally` at `:549` removes. `gateLines` (`apps/desktop/scripts/slowdowns.mjs:206-227`) reads such a pair as no kept run. `KEPT` is anchored on a stamp and a process, and the character before `test-times.json` in the gate's folder is `/`, so the run's own name is undefined. No kept run is skipped, and the pruning keeps the newest eight. This round ran the gate's cases: the case at `apps/desktop/test/gate-reruns.test.ts:365` ran a partial run against nine kept whole runs. It found the run's records outside the kept folder and gone at the end, the list against 8 earlier runs, and the newest eight kept (executed, *Probes*). The case at `:378` holds that two kept whole runs name nothing and say so. The class of the fix: it adds a branch and replaces no mechanism, so the list of what a replaced unit handled is owed nothing. The paths into `course`'s branch are a plan of `every`, a plan of files, and no kept folder (`keeping` gives null). The first two have a case each, and the third is the case at `:386`, which passes in a narrow run and fails under the broad gate for the reason finding 2 gives, a defect of its environment and not of `course`. The close's claim that the partial case was red against the code before `f390dd5d` holds, read: at `afcdd5df` the records always went to `kept.names`, which gives `[true, true, true]` where the case asks `[true, false, false]`.

What matched: the close of round 1's finding 2 holds in part, and finding 1 above reopens the rest. The one download for each run, the 60 s limit of a call and the line that ends the reading are built as H8 states them at `b98d820c`. The line's text in `apps/desktop/scripts/slowdowns.mjs:373` is H8's, word for word, for both ends. `summaryOf` (`:156-166`) writes each line that names no member as a paragraph of its own, the first with no blank line above it, and the `slower` lines as the table, as H8 states. The cases at `apps/desktop/test/slowdowns.test.ts:290` and `:300` passed alone under `--testNamePattern=` (executed). The probe of finding 1 also shows the timeout's line written to the summary on the real path, with exit 0.

What matched: the crafter's `unverified`, whether `--pattern` skips an expired artifact in a run that still keeps others. It does. `gh run download` at v2.92.0, the owner's version, passes over each artifact whose `Expired` is true before it matches the names and the patterns (`pkg/cmd/run/download/download.go:165-168` of the `cli/cli` repository, read). It fails with `no artifact matches any of the names or patterns provided` only where nothing is downloaded. `earlierRuns` downloads only where the `api` call listed an unexpired artifact of records, so that failure needs an artifact to expire between the two calls. The runner's `gh` version was not read. The repository holds no expired artifact today, so no run of it was possible (executed: `gh api repos/<owner>/<repo>/actions/artifacts --paginate` with `select(.expired)` printed nothing).

What matched: the replaced download kept each item the close lists. Only each job's latest attempt is read, now by `latestRecords` over the folders the pattern leaves (`apps/desktop/scripts/slowdowns.mjs:244-247`). gh puts each artifact in a folder of its name where a pattern is given (`isolateArtifacts`, read in the same file). The stand-in of the case at `apps/desktop/test/slowdowns.test.ts:240` holds both. One statement of the old reading stands: the job's comment at `.github/workflows/check.yml:231` still says the earlier runs are "read as the deal reads an earlier run", where the deal downloads one artifact by name in each call. No step acts on that comment, so it is no finding.

What matched: every frame sentence the fold `b98d820c` wrote, read against the target, other than the one finding 1 names. H8's two new sentences, A15's sentence on the deadline, *Scope* item 5's one download for each run and the plan's chosen row on the hosted job each hold at the code above. The fold `afcdd5df`'s sentences on whole and partial runs hold at `course` and `gateLines`: *Scope* item 5's Mac bullet, A17, H9, the operations on *The budget*, the plan's rows on the gate's records and *Operational impact*. `gaps.md`'s A17 row names the orchestrator. The changelog's two items hold, apart from the minute of `gh` that finding 1 names.

What matched: the new tests against their groups. The two cases of `gate-reruns.test.ts` hold A17's partial run and A17's count under three at the gate, which the other cases of the gate's group do not. The two cases of `slowdowns.test.ts` and the assertion added to the summary case hold H8's ended line and its paragraph, which no earlier case held. No test file declares `TARGET`.

The run of `node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.0` printed `No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.6.0.`, so no file is owed a line of one subject.

## Not judged

| What | Location | Who answers |
|---|---|---|
| A15 on GitHub's runner: the summary, its time, and success, now with one download for each run | `.github/workflows/check.yml:236-265` | the orchestrator, as `gaps.md` *Not verified* gives it |
| A17 and A8 at the broad gate, and the whole suite, the lint and the typecheck at the target, which stay `unverified` (contract rule 2): this round ran two test files alone. The orchestrator's broad gate at `b98d820c` failed finding 2's case, and its run after the fix is owed | `scripts/gate.mjs` | the orchestrator, at the broad gate |
| The `gh` version on `ubuntu-latest`, against the reading of v2.92.0 above | `.github/workflows/check.yml:265` | the orchestrator, on the pull request's `check` |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/slowdowns.test.ts test/gate-reruns.test.ts`, in `apps/desktop` | `Test Files 2 passed (2)`, `Tests 33 passed (33)`, exit 0 |
| `node scripts/test-in-electron.mjs test/slowdowns.test.ts '--testNamePattern=stops reading earlier runs'`, in `apps/desktop` | `Tests 2 passed \| 15 skipped (17)`, exit 0 |
| `<the round's scratch folder>/test_tmp_slow_gh.sh <the worktree>`: the script's `--hosted` mode with a stand-in `gh` on `PATH`, `api` 50 s, run 2's download 50 s, run 3's download hung | exit 0 after 210 s; stdout and the summary hold `The reading of earlier runs ended after 1 run that kept records, since a call of gh ran past its 60 s, so the list compares against those.`; no `sleep` was left running. The stand-in's copy of a record into run 2's folder failed, since it named its folder from the link's place, so the list read that run as holding no record; that changes nothing of the time |
| `OWLERY_TEST_TIMES=<scratch>/outer-test-times.json node scripts/test-in-electron.mjs test/gate-reruns.test.ts '--testNamePattern=says that it compared nothing'`, in `apps/desktop` | exit 1, `Tests 1 failed \| 15 skipped (16)`: `expected [ +0, …(1) ] to deeply equal [ +0, [ 'unset unset' ] ]`, the stand-in given `unset <scratch>/outer-test-times.json` |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.0` | named no file, exit 0 |
| `gh api repos/<owner>/<repo>/actions/artifacts --paginate --jq '.artifacts[] \| select(.expired) \| …'` | printed nothing: no artifact of the repository has expired |
