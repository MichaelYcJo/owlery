# Review round 3: 1796814304-the-suites-limits-bounds-and-speed-assertions-are-numbers-that-looked-right

```iadd
target: a8e3197d, fixes b03a9a95..e671d803
```

This is a verifying round. It reads the fix pass `1db4d2fd..e671d803`, which follows the record of round 2 at `b03a9a95`, and the close `a8e3197d`, which changes `trail/rounds/round-2.md` alone. The base `origin/release/v0.6.0` stands at `57e7f676`, and `git merge-base HEAD origin/release/v0.6.0` printed the same commit, so the range holds no merge of the base. The repository declares no `agentory/parity.json`, and it has no contribution guide and no pull request template.

The records were read whole at the target: `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, both phase records, and `trail/rounds/round-1.md` and `trail/rounds/round-2.md`. `git diff --stat b98d820c a8e3197d` over `routing.md`, the frame and `gaps.md` printed nothing, and it printed one changed line of `changelog.md`. This round carried from round 2 where the units stand: `earlierRuns` and `main` of `apps/desktop/scripts/slowdowns.mjs`, the job `slowdowns` of `.github/workflows/check.yml`, and the helper `gate` of `apps/desktop/test/gate-reruns.test.ts`. It also carried round 2's reading of `gh run download` at v2.92.0. It carried no verdict, and each verdict below was reached at the target.

The chain of round 1's finding 2 and round 2's finding 1 holds two findings. This round adds no finding to it, and it adds no finding at all. So no finding stands at a chain's third, and the rule of this repository's `CLAUDE.md` *Review* that keeps the later fix passes to the open `must` findings does not come into force by this round.

## Findings

This round finds no defect in the fix pass or in the close.

## Confirmations

```iadd
confirms: round-2#1
```
What holds: the hosted list now ends its reading of earlier runs within 120 s of its start, so the step's three minutes hold the summary. `earlierRuns` routes each call of `gh` through `call` (`apps/desktop/scripts/slowdowns.mjs:268-272`). `call` gives each call the smaller of 60 s and the time left before 120 s from the reading's start. Where no time is left, it makes no call and throws `ETIMEDOUT`. The catch at `:285-288` reads a cut call whose limit was under 60 s as the deadline, and a cut call that had its whole 60 s as the call's own. Any other error of `gh` still reaches the catch of `main` (`:383-385`). The script's `gh` hands the limit to `execFileSync` as its `timeout` (`:407`).

This round ran its own probe of a slow `gh` on the real path (executed, *Probes*). The stand-in took 30 s for each `api` call and 50 s for run 2's download. Run 3's download hung in a child `sleep` that kept `gh`'s output pipe open. The calls started at 0, 0, 30, 80 and 110 s. Run 3's download was given the 10 s left and cut at 120 s. The script exited 0 after 120 s, where round 2's probe of the old code ran 210 s. The summary held `The reading of earlier runs ended after 1 run that kept records, since it reached its deadline of 120 s, so the list compares against those.`, which is H8's line word for word. The orphaned child still held the pipe when the script returned, so a cut call does not wait for the children of `gh`. This round stopped that child by its recorded PID.

The close's claim that the real `gh` is ended at the limit it is given also holds. A second probe called the real `gh` v2.92.0 through `execFileSync` with this script's options, over a paged list of every run of `check`. With a limit of 1500 ms it threw after 1507 ms, and with 4000 ms after 4005 ms. Each time the error's `code` was `ETIMEDOUT` and its signal `SIGTERM`, and no `gh` process was left (executed).

The fix replaced a mechanism, the deadline checked once before each run, with a limit on each call. The close lists what the replaced lines handled, and each item stands:
- The deadline before each run is now held before each call, the first call of each run among them.
- The 60 s limit of one call stays.
- An `ETIMEDOUT` still ends the reading.
- Any other error still reaches `main`.

The close's eleven paths through `earlierRuns` were each read against the case it names, in `apps/desktop/test/slowdowns.test.ts`:
1. The call of `run list` given 60 s. The case at `:302` expects `60_000` first in `limits`.
2. This run passed over. The case at `:240` lists run 101 first in its run list, and its expected `api` calls start at run 100.
3. The eighth run read ending the loop. The case at `:240` expects no `api` call of runs 91 and 90.
4. A run whose `api` call lists no record. The case at `:240` returns `""` for run 99, and run 99 has no download.
5. A run downloaded and counted. The cases at `:240` and `:302` hold eight runs and three.
6. A call given the time left where less than 60 s is left. The case at `:302` expects `40_000` and then `30_000`.
7. No time left, so no call is made. In the case at `:302`, run 97's `api` call falls at 120 s exactly. `limits` holds seven entries, so no eighth call was made, and the line reads the deadline.
8. A call that runs out the time left, read as the deadline. The first half of the case at `:313` cuts the call given `20_000`.
9. A call that runs out its own 60 s, read as the call's. The second half of the case at `:313` cuts run 99's download, with the clock held at 0.
10. Any other error of `gh`, thrown to `main`. The case at `:331` throws `gh: HTTP 403` and reads `could not be read`.
11. A run list with no run, which ends with no reason. The case at `:331` gives `[]` and reads `no earlier run's records`.

Two more paths were read, and neither needs a case of its own. A run list that is not JSON throws a `SyntaxError` and takes path 10's way out. A cut call of `run list` ends the reading after no run, and takes path 8's or 9's way out. This round ran the four cases of the hosted runner together (executed, *Probes*).

```iadd
confirms: round-2#2
```
What holds: the gate's cases no longer hand the gate under test the records of times that the run of this file was given. The helper `gate` leaves `OWLERY_TEST_TIMES` and `OWLERY_CASE_TIMES` out of the child's environment (`apps/desktop/test/gate-reruns.test.ts:137`), and its docstring says why (`:121-123`). This round ran round 2's evidence line again, with both variables set to scratch paths: the case at `:388` passed (executed, *Probes*). Round 2 ran the same command red at `b98d820c`. The orchestrator's record of its broad gate at `a8e3197d` says the gate passed every test file (read: `trail/gate.md`, which is not committed). The fix adds two names to a filter and replaces no mechanism, and the finding carries no `recurs:` line, so the close owes no list of paths. Its class is each stand-in that reads either variable under a gate that a case runs. `git grep -n -E 'OWLERY_(TEST|CASE)_TIMES'` over the tree prints one such stand-in, `apps/desktop/test/gate-reruns.test.ts:70-74`. The other gate helpers, at `apps/desktop/test/gate-course.test.ts:106` and `apps/desktop/test/repository-gate.test.ts:83`, pass the variables on, but their stand-in `pnpm` reads neither, so no case of theirs depends on them (executed: that search; read: both helpers).

What matched: the call at the deadline itself. There `until - now()` is 0, and the guard `limit <= 0` makes no call. A probe showed that `execFileSync` with a `timeout` of 0 sets no limit: a two-second `sleep` ran its two seconds and ended by itself (executed). So without the guard, a call at the deadline would run with no limit. The close's mutation of `<=` to `<` went red, and the case at `:302` holds it, since an eighth entry in `limits` fails its `toEqual`.

What matched: what a cut call leaves. `found.push(latestRecords(into))` (`apps/desktop/scripts/slowdowns.mjs:283`) stands after the download returns. So a run whose download is cut part way is not read, whatever its folder under `--records` holds. Nothing else reads that folder: the step's one command is the script (`.github/workflows/check.yml:258-265`, read). The probe's stand-in wrote no folder for the cut run, so a part-written folder was read in the code and not run.

What matched: the statements of the bounds. Round 2's search, run again at the target over the module, the workflow and the changelog, prints the module's opening comment at `apps/desktop/scripts/slowdowns.mjs:42-43`, the docstring at `:254-258`, the code at `:264-287`, the job's comment at `.github/workflows/check.yml:232` and `changelog.md:10` (executed). Each states the 120 s reading and the limit of 60 s or the time left, as the code holds them. `changelog.md:3` and `:15` name the suite's limits, which are other bounds. The frame's sentences on the hosted reading hold at the code: *Scope* item 5 (`frame/design.md:94`), A15 (`:129`) and H8's two lines on the end of the reading (`:144`). The reading reads no further run once 120 s have passed, so the summary is written within the step's three minutes, as *Scope* item 5 says.

What matched: the new tests against their group. The two rewritten cases of `slowdowns.test.ts` hold the limit given to each call and the deadline's line for a call cut short of 60 s. No earlier case of `earlierRuns` held either. The changed helper of `gate-reruns.test.ts` adds no case. No test file declares `TARGET`.

One case path was found in the stand-in alone and has no consequence on the real path. Where a download succeeds and leaves no record, the reading counts that run in its `ended` line, and the list does not, so the summary can read "ended after 1 run that kept records" above "no earlier run's records" (`apps/desktop/scripts/slowdowns.mjs:283`, `:381-382`). Round 2's probe and the fix pass's copy of it showed this because their stand-in failed to copy a record. On GitHub, `earlierRuns` downloads only a run whose `api` call listed an unexpired artifact of records, and the pattern takes that artifact. The line came in round 1's fix pass, outside this range, and is no finding.

The run of `node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.0` printed `No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.6.0.` So no file is owed a line of one subject. `agentory/config.json` has no `File length` key.

This round leaves nothing open. What comes due is the orchestrator's: A15 on the pull request's `check`, A17 and A8 at its broad gate, as `gaps.md` *Not verified* gives them. Its broad gate has already passed at `a8e3197d`, by its own record. The inspector's spawn follows those runs.

## Not judged

| What | Location | Who answers |
|---|---|---|
| A15 on GitHub's runner: the job's summary, its time within the step, and its success, with each call of `gh` given the time left | `.github/workflows/check.yml:236-265` | the orchestrator, as `gaps.md` *Not verified* gives it |
| The whole suite, the lint and the typecheck at the target, which stay `unverified` (contract rule 2). This round ran two test files by case name. The orchestrator's record says its broad gate passed at `a8e3197d` | `scripts/gate.mjs` | the orchestrator, at the broad gate |
| The version of `gh` on `ubuntu-latest`, and whether it is ended at its limit as v2.92.0 was here | `.github/workflows/check.yml:265` | the orchestrator, on the pull request's `check` |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/slowdowns.test.ts '--testNamePattern=on the hosted runner'`, in `apps/desktop` | `Tests 4 passed \| 13 skipped (17)`, exit 0 |
| `OWLERY_TEST_TIMES=<scratch>/outer-test-times.json OWLERY_CASE_TIMES=<scratch>/outer-case-times.json node scripts/test-in-electron.mjs test/gate-reruns.test.ts '--testNamePattern=says that it compared nothing'`, in `apps/desktop` | `Tests 1 passed \| 15 skipped (16)`, exit 0 |
| `PROBE_HOME=<scratch>/probe <scratch>/probe/test_tmp_cut_gh.sh <the worktree>`: the script's `--hosted` mode with a stand-in `gh` on `PATH`, each `api` call 30 s, run 2's download 50 s, run 3's download hung in a child `sleep` that holds the pipe | exit 0 after 120 s; calls at 0, 0, 30, 80 and 110 s; stdout and the summary hold `since it reached its deadline of 120 s`, after 1 run; under `earlier/` only run 2's record stands. One child `sleep 300` was still running, and this round stopped it by its recorded PID |
| `node <scratch>/test_tmp_real_gh.mjs <owner>/<repo>`: the real `gh` v2.92.0 through `execFileSync`, a paged `api` call of every run of `check`, with limits of 1500 ms and 4000 ms | thrown after 1507 ms and 4005 ms, each with `code ETIMEDOUT` and `signal SIGTERM`; no `gh` process left |
| `node <scratch>/test_tmp_zero_timeout.mjs`: `execFileSync` of `/bin/sleep 2` with `timeout: 0` | ended by itself after 2014 ms, no error |
| `git grep -n -F -e '60 s' -e '120 s' -e 'three minutes' -e 'two minutes' -e '60_000' -e '120_000' -- apps/desktop/scripts/slowdowns.mjs .github 'agentory/threads/1796814304-*/changelog.md'` | the lines *What matched* names, each stating the code's bounds |
| `git grep -n -E 'OWLERY_(TEST\|CASE)_TIMES' -- ':!agentory'` | one stand-in reads the variables, `apps/desktop/test/gate-reruns.test.ts:70-74` |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.0` | named no file, exit 0 |
