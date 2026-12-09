# Review round 1: 1796721120-the-suites-wall-time-and-the-gate-and-load-after-the-cases-moved

```iadd
target: a777c821 against release/v0.6.0
```

The round read the diff `ad19e63f..a777c821`, the branch's own commits after its merge of the release branch at `174d592f`. It read `routing.md`, the frame, the three phase records, `gaps.md` and `changelog.md` whole at `a777c821`, and the draft pull request #1066's two runs of `check` with `gh`. This is the first round, so no earlier record carries a coordinate. The figures of H5 and H13 are carried from `trail/phases/phase-2.md` and `apps/desktop/measurements/suite-times.md` and not re-established: their records stood in the orchestrator's scratch folder, and the round re-derived only the arithmetic read on them. Every figure of the draft's runs below was re-read from GitHub by this round.

## Findings

### 1. `check` keeps 3 shards where the draft's runs show no shard of 3 under the `app` job, which A9 asks the count to reach

```iadd
severity: must
kind: promise not shown
location: `.github/workflows/check.yml:108`, `.github/workflows/check.yml:90`, `.github/workflows/check.yml:92`, `.github/workflows/check.yml:136`, `.github/workflows/check.yml:142`, `agentory/threads/1796721120-the-suites-wall-time-and-the-gate-and-load-after-the-cases-moved/gaps.md:12`
evidence: executed `gh api repos/{owner}/{repo}/actions/runs/48069375180/jobs?filter=all`; `gh run download 48069375180` of its four records; `node <scratchpad>/1796721120-the-suites-wall-time-and-the-gate-and-load-after-the-cases-moved/round-1/test_tmp_records.mjs`; `node <scratchpad>/1796721120-the-suites-wall-time-and-the-gate-and-load-after-the-cases-moved/round-1/test_tmp_counts.mjs`; read `agentory/threads/1796721120-the-suites-wall-time-and-the-gate-and-load-after-the-cases-moved/frame/design.md:109`, `docs/testing.md` *`check` on GitHub*
```

Why it matters: A9 promises that "the matrix of `check.yml` holds the smallest count whose largest shard stands under the `app` job, as *`check` on GitHub* states" (`frame/design.md:109`). The policy sentence it cites says the count "was set as the smallest that keeps every shard under the built-app job". The closed row at `gaps.md:12` claims A9 is met with "2 shards would run each past it by far and the count stays 3 (A9)". That reads only whether a count under 3 qualifies. In the dealt run 48069375180 the three `unit` jobs took 9 min 39 s, 8 min 56 s and 9 min 43 s, and the `app` job took 6 min 43 s. The records the round downloaded give the shards' spans as 503.2 s, 496.2 s and 535.1 s, and the `app` group's as 352.3 s. So at 3 every shard stands above the `app` job, by job time and by span. The deal over those records (`test_tmp_counts.mjs`, which calls `shards.mjs#deal` on the tree's files) gives the largest shard 749.4 s of files at 4, about 375 s across at 2 at once and still above 352.3 s. At 5 it gives 599.5 s, about 300 s across. By the draft's own figures, the smallest count A9 names is 5. The phase's plan for the draft (`trail/phases/phase-3.md:74`) looked only for a smaller count, and the deal prints sums only for the matrix's count and one either side (H8), so no run printed the sums at 5.

The orchestrator chooses between two repairs. One keeps A9: raise the count where all five statements of it stand, take a run of the draft at that count, and close the row from that run's `changes` log and job times. The other is a fold of A9 and of the policy sentence it cites. The frame's own `rejected` row on raising the count (`frame/plan.md:36`) weighs "each push takes one more macOS job". The `app` job's time is the owner's target for `check` (`frame/questions.md` Q1), so the fold is a row for a person. The settle would otherwise write the shard rule of `## Rule changes` beside a sentence the tree's count contradicts. The paste-ready fix below is the first repair. Each of the five places it changes was listed by `git grep -n -E "three shards|--count=3|shard: \[1, 2, 3\]"` and a read of the step at `check.yml:136-142`, a sample by those words. `check-workflow.test.ts:244` holds the matrix, `--count=` and the fallback's `--shard=` equal, and needs no edit.

```yaml
# .github/workflows/check.yml, line 90
        run: node apps/desktop/scripts/shards.mjs --deal --count=5 --records="$RUNNER_TEMP/times-records" --out="$GITHUB_OUTPUT" --root=apps/desktop --repo="$REPO" --run="$RUN"

# line 92
  # The layers before the built app, in five shards. Each shard runs the

# line 108
        shard: [1, 2, 3, 4, 5]

# line 136
      - name: the layers before the built app, shard ${{ matrix.shard }} of 5

# line 142
            pnpm --filter @owlery/desktop run test:unit --shard=${{ matrix.shard }}/5
```

The closing cell of `gaps.md:12` then names the run of the draft at 5 and its sums for 4, 5 and 6, in place of "the count stays 3 (A9)".

```iadd
verdict: fixed a26c5f9b
answer: The framer's fold at `eb799a86` rewrote A9 and the rule of *`check` on GitHub* by `## Rule changes`: the count is the smallest whose largest shard runs under the `app` job among the counts whose shards and the `app` job stay within GitHub's five macOS jobs at once, and the matrix's count where none does, so the matrix keeps 3 by the owner's answer of 2026-12-09, and the paste-ready raise to 5 was not applied, since the fold rejects it (`frame/plan.md`, the `rejected` row on dealing into 5 shards). `a26c5f9b` adds to the case of `apps/desktop/test/check-workflow.test.ts` that holds the matrix, `--count=` and the fallback's count equal an assert that one run's macOS jobs, each `unit` shard and the `app` job, make at most 5; with the matrix set to `[1, 2, 3, 4, 5]` by hand it failed at its own line, "the macOS jobs of one run of check: expected 6 to be less than or equal to 5", and with the matrix set back it passes. `git grep -n -E "three shards|--count=3|shard: \[1, 2, 3\]"`, run again after the last fix, prints `.github/workflows/check.yml:95`, `:97` and `:113`, which hold the 3 the fold keeps; `frame/design.md:27` and `frame/plan.md:35`, G2's probe at `58eb4eb0`; `trail/phases/phase-3.md:54` and `trail/rounds/round-1.md:22`, records of their own commits; `apps/desktop/test/shards.test.ts:169`, a case's own count; and `docs/roadmap.md:65`, release 0.2.2's row. The closed row at `gaps.md:12` now ends with the count kept at 3 by the owner's answer (`15bf13a2`), which stands under the folded A9. The narrow set, `check-workflow.test.ts`, `citations.test.ts`, `file-sizes.test.ts` and `tests-reading.test.ts`, passed 40 of 40 at `282182cd`, and `pnpm run typecheck` exited 0.
```

### 2. The closed row for A14 lacks each shard's sum and span of the first run, both runs' `check` wall time, and the first run's failed `app` job

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796721120-the-suites-wall-time-and-the-gate-and-load-after-the-cases-moved/gaps.md:12`
evidence: executed `gh api repos/{owner}/{repo}/actions/runs/48066899725` and `.../48069375180/attempts/1` for each run's start and end; `gh api .../jobs?filter=all` of both runs; `gh api repos/{owner}/{repo}/actions/jobs/147479531529/logs` (run 48066899725's `app`); `node <scratchpad>/1796721120-the-suites-wall-time-and-the-gate-and-load-after-the-cases-moved/round-1/test_tmp_records.mjs` over both runs' records; read `agentory/threads/1796721120-the-suites-wall-time-and-the-gate-and-load-after-the-cases-moved/frame/design.md:114`
```

Why it matters: A14 states that "each shard's sum and span and the `check` run's wall time stand in the closed rows of `gaps.md` that name them" (`frame/design.md:114`). The inspector reads A14 there, and #1045's H9 copies the hosted runs from those rows. The row at `gaps.md:12` gives the first run's jobs by time alone, the second run's sums as the deal predicted them (995.0 s each) with one shard's span, and no `check` wall time for either run. Read from GitHub and the runs' records:

- Run 48066899725, vitest's slices: the shards held 1,301.3 s, 938.3 s and 745.3 s of files, across 663.7 s, 480.9 s and 382.9 s. `check` ran from 13:08:22 to 13:21:33, 13 min 11 s. Its `app` job failed two cases of `pane-links.test.ts` ("the window never showed no link under the pointer, and no card"), the hosted failure of issues #879 and #636. The row is silent on that failure while it names the second run's.
- Run 48069375180, dealt: the shards held 984.2 s, 966.6 s and 1,046.8 s of files, across 503.2 s, 496.2 s and 535.1 s. Its first attempt's `check` ran from 13:22:07 to 13:43:42, 21 min 35 s, because `unit (1)` and `unit (3)` started about 11 minutes after `changes` ended and `unit (2)` got no runner. The second attempt ended at 13:53:05.

A reader who compares `check`'s wall time as A14 asks finds the dealt run 8 minutes longer. The cause is the wait for macOS runners, which no change of the work makes. The row has to say so, or the comparison reads as the deal's cost. The snippet below leaves the row's sentence on A9 out, since finding 1 decides it.

```markdown
| closed Phase 3, A7, A8, A9 and A14 on GitHub's runner. ... (the Item cell as it stands) | two runs of `check` on the draft #1066 at `afc0db43`, read by the orchestrator with `gh api` of each run, each job and its log, and with `gh run download` of each record. Run 48066899725 found no earlier record, fell back to vitest's slices and kept a times record for each job (`test-times-unit-1-1` to `-3-1`, `test-times-app-1`). Its shards held 1,301.3 s, 938.3 s and 745.3 s of files across 663.7 s, 480.9 s and 382.9 s, its `unit` jobs took 12 min 23 s, 8 min 44 s and 7 min 0 s, and `check` took 13 min 11 s. Its `app` job, 6 min 29 s, failed two cases of `pane-links.test.ts`, the hosted failure of #879 and #636, which no change of this work touches. Run 48069375180's `changes` dealt by run 48066899725's records into 995.0 s, 994.9 s and 995.0 s of files (2 shards 1492.4 s each, 4 shards 746.2 s each). Its shards held 984.2 s, 966.6 s and 1,046.8 s across 503.2 s, 496.2 s and 535.1 s, and their records together hold each of the 346 files of those layers once. Its `unit` jobs took 9 min 39 s, 8 min 56 s and 9 min 43 s, and its `app` job 6 min 43 s. Its first attempt's `check` took 21 min 35 s, since `unit (1)` and `unit (3)` waited about 11 minutes for a macOS runner and `unit (2)` got none. Run 48069375180's `unit (3)` failed one case, `suite-turn.test.ts` R11, #1062's race, which no change of this work touches |
```

```iadd
verdict: fixed 15bf13a2
answer: This pass read the row at `gaps.md:12` at HEAD against the finding, and changed none of it; the orchestrator's `15bf13a2` rewrote it. It holds run 48066899725's shards at 1,301.3 s, 938.3 s and 745.3 s of files across 663.7 s, 480.9 s and 382.9 s, its `check` time of 13 min 11 s and its `app` job's two failed cases of `pane-links.test.ts`; run 48069375180's shards at 984.2 s, 966.6 s and 1,046.8 s across 503.2 s, 496.2 s and 535.1 s with each of the 346 files held once; and its first attempt's `check` time of 21 min 35 s with the wait of `unit (1)` and `unit (3)` for a macOS runner, and `unit (2)` getting none, named as its cause. Each figure is the finding's own. The sentence on A9 that the finding's snippet left out now names the count kept at 3 by the owner's answer of 2026-12-09, as the folded A9 gives it.
```

### 3. Phase 2's Status cell says H6 as written gives 10, where H6 as folded at `43f86efe` gives 8

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796721120-the-suites-wall-time-and-the-gate-and-load-after-the-cases-moved/frame/plan.md:63`
evidence: executed `git log --oneline -S "8 kept where H6 as written gives 10" -- <plan.md>` (`9efdf424`, before the fold `43f86efe`); read `agentory/threads/1796721120-the-suites-wall-time-and-the-gate-and-load-after-the-cases-moved/frame/design.md:125`, `agentory/threads/1796721120-the-suites-wall-time-and-the-gate-and-load-after-the-cases-moved/trail/phases/phase-2.md:26-33`
```

Why it matters: the cell reads "built, `a15e9c18`; 8 kept where H6 as written gives 10". It was written at `9efdf424`, and the fold `43f86efe` then rewrote H6 with tests (c) and (d). Against the figures at `phase-2.md:26-33`, H6 as folded now gives 8 for the first group: the run at 10 fails (c), a load of 14.62 on 12 cores, and (d), 18.5% over the sum against 5.0% shorter with five files newly past their budget, and the run at 6 fails (a). The cell is a sentence of *Phases* that says what the work concludes, and at HEAD it states that the build departs from the handover. An inspector reading it as written is sent to withhold on a departure that the folded H6 no longer holds. The cell's other statements still stand: the commit, and the pointer to `trail/phases/phase-2.md`, whose account dated before the fold the round does not ask to change.

```markdown
| 2 | H4, H5 | ... (the Delivers and Verified by cells as they stand) | built, `a15e9c18`; H6 as folded at `43f86efe` gives 8 and 6 on the owner's Mac (`trail/phases/phase-2.md`) |
```

```iadd
verdict: fixed 282182cd
answer: Phase 2's Status cell in `frame/plan.md` now reads "built, `a15e9c18`; H6 as folded at `43f86efe` gives 8 and 6 on the owner's Mac (`trail/phases/phase-2.md`)", the finding's snippet, read against H6 at HEAD. The run at 10 fails tests (c), a load of 14.62 on 12 cores, and (d), 18.5% over the sum against 5.0% shorter with five files newly past their budget. The run at 6 fails (a). The built-app run at 6 meets all four tests and spans the shortest. So the folded rule gives 8 and 6. `trail/phases/phase-2.md` still holds its paragraph "The layers before the built app: 8, the tree's count, where H6 as written gives 10" and its sentence "This is a departure from H6 as stated". They state phase 2 at `a15e9c18`, before the fold, and stand as they read. At HEAD, H6 holds tests (c) and (d) and gives 8.
```

### 4. A deal that stalls or throws outside its catch fails `changes`, and with it `check`, where H8 has it fall back to vitest's slices

```iadd
severity: should
kind: unforeseen defect
location: `.github/workflows/check.yml:83-90`, `apps/desktop/scripts/shards.mjs:178`, `apps/desktop/test/check-workflow.test.ts:244`
evidence: read `.github/workflows/check.yml:38`, `.github/workflows/check.yml:83-90`, `apps/desktop/scripts/shards.mjs:155-178`, `agentory/threads/1796721120-the-suites-wall-time-and-the-gate-and-load-after-the-cases-moved/trail/phases/phase-3.md:26`
```

Why it matters: the phase record claims "the step never fails the job, since a time only weighs the deal". The code keeps that for every failure `main`'s `try` catches (`shards.mjs:158-170`). It does not keep it in two cases. First, each call of `gh` is an `execFileSync` with no `timeout` (`shards.mjs:178`), and the step has no `timeout-minutes` of its own. A call that stalls holds the step until the job's 5 minutes run out (`check.yml:38`), and `changes` then fails. Second, a throw outside the `try` fails the step. The write of the output (`shards.mjs:172`) and the module's import are the two places that can throw there. Either way `changes` fails, so `unit` and `app` are skipped and `check` fails. A person reruns it by hand, since `rerun-unstarted.yml` reruns only a job whose `install` failed or that no runner took. H8 has a deal that reads no records fall back to the slices. A fault in this step reaches every work item's pull request. This repository has already met a download that stalled with its connection open (`docs/testing.md` *`check` on GitHub*, issue #719). `continue-on-error` and a step timeout keep the fallback whole. A step that ends in failure or past its timeout writes no `shards=` line, because the line is appended only at the end of `main`. The output is then empty, and each `unit` job runs `--shard=<n>/<count>`. The case that holds the deal step's keys is the place to pin both.

```yaml
# .github/workflows/check.yml, the deal step
      - name: deal the shards by the times of an earlier run
        id: deal
        if: steps.decide.outputs.decision == 'suite'
        # A deal that fails or stalls writes no list, so each shard runs vitest's slice.
        continue-on-error: true
        timeout-minutes: 2
        env:
```

```ts
// apps/desktop/test/check-workflow.test.ts, in the case at line 244, beside the deal step's other keys
expect([deal?.values["continue-on-error"], deal?.values["timeout-minutes"]]).toEqual(["true", "2"]);
```

The job's timeout of 5 minutes stays above the step's 2, as the install step's own timeout stands under its job's.

```iadd
verdict: fixed a26c5f9b
answer: The deal step of `.github/workflows/check.yml` now carries `continue-on-error: true` and `timeout-minutes: 2`, the finding's snippet, under its job's 5 minutes, with a comment that the output `shards` is written at the deal's end alone. The case of `apps/desktop/test/check-workflow.test.ts` that holds the deal step's keys pins both and the job's 5. Against the workflow before the fix it failed at its own line with "expected [ undefined, undefined, 5 ] to deeply equal [ 'true', '2', 5 ]". What a `unit` job does after a deal that fails or times out was read: `apps/desktop/scripts/shards.mjs#main` appends `shards=` as its last act, so a step killed at its timeout, or thrown out of before that line, writes none; the job's output `shards: ${{ steps.deal.outputs.shards }}` is then empty, the unit step's `if [ -z "$SHARDS" ]` runs `test:unit --shard=<n>/3`, and `continue-on-error` keeps the failed step from failing `changes`, so `unit` and `app` run. A case shows how far: the keys, the fallback's command, and `main` writing an empty `shards=` on a throw it catches (`shards.test.ts`, the case of the empty `shards`). How GitHub treats a timed-out step under `continue-on-error`, and an output no step wrote, is read and not run, and the new row of `gaps.md` "Fix pass of round 1, A8 on GitHub's runner" gives that run to the orchestrator. The changelog's bullet on the deal now says a deal that fails or runs past its 2 minutes fails no job. `trail/phases/phase-3.md` holds "The step never fails the job", which stated phase 3 at `f5a1df98`, where a stall or a throw outside the catch did fail it; at HEAD it holds. The fix adds workflow keys and asserts and no unit of code, and each assert was seen red without its key, so no mutation run was owed.
```

## Confirmations

What matched: H6 as folded at `43f86efe` gives 8 for the layers before the built app and 6 for the built-app files on 12 cores, read against the figures at `trail/phases/phase-2.md:26-33`. The arithmetic was re-derived by this round. For the run at 6 built-app files, (a) holds at 93.9 s, 80.9 s under 174.8 s against a spread of 15.5 s; (b) holds; (c) holds at a load of 5.62; and (d) holds at 5.9% over the mean sum against 46.3% shorter, with no file past its budget. `apps/desktop/scripts/layers.mjs:64` gives `Math.max(3, Math.round(cores / 2))`, which is 6 on 12 cores and 3 on 3. `apps/desktop/scripts/layers.mjs:44` keeps 8 and 2. Read.

What matched: H5 against H13 as `apps/desktop/measurements/suite-times.md` and `gaps.md:10` copy them. `real` fell from 395.98 s and 389.20 s to 296.05 s and 306.91 s, a mean change of 91.1 s. The account's wall time fell by a mean of 92.1 s. The files' summed time rose from 2,118.5 s and 2,136.3 s to 2,131.1 s and 2,149.6 s, a mean of 13.0 s. The load after H13's runs, 6.78 and 8.26, stands at or under the 12 cores, as A6 asks. Read; the arithmetic was re-derived and the records themselves are not in the tree.

What matched: the deal in the draft's runs. Run 48069375180's `changes` log printed "dealt by their times in run 48066899725" and "into 3 shards, the matrix's count: 995.0 s, 994.9 s, 995.0 s". The longest `unit` job fell from 12 min 23 s to 9 min 43 s, and the longest shard's span from 663.7 s to 535.1 s. In each run the shards' records together hold each of the 346 test files of the layers before the built app at `afc0db43` once, with none missing and none run twice. Executed: `test_tmp_records.mjs` over both runs' records.

What matched: the rerun of one `unit` job ran its dealt list. Job 147501729273, `unit (2)` attempt 2, printed `SHARDS` with the lists of `changes` and ran `--pick=2`. Its record `test-times-unit-2-2` holds exactly the 114 files of list 2, and the records of shards 1 and 3 hold exactly lists 1 and 3. Executed: its log and the records, compared in Python.

What matched: the fallbacks that `main` catches. Run 48066899725's `changes` printed "No completed run of check among the newest 20 kept a times record for each of its shards", and its shards ran vitest's slices. A record of built-app files alone and an error from `gh` each write an empty `shards` (`apps/desktop/scripts/shards.mjs:158-170`, the case at `apps/desktop/test/shards.test.ts:162`). An empty `SHARDS` runs `--shard=<n>/3`, and a shard dealt no file passes with a line (`.github/workflows/check.yml:141-148`). Executed (the log) and read.

What matched: H1 to H4 against `apps/desktop/scripts/test-times.mjs:116`, `apps/desktop/scripts/wall-time.mjs`, `apps/desktop/scripts/suite-turn.mjs:410-411` and `apps/desktop/scripts/test-in-electron.mjs:191` and `:219`. The six changed test files passed 65 of 65 in one launcher run. Executed.

What matched: each `from` of `frame/design.md` `## Rule changes` stands in `docs/testing.md` or `docs/testing.ko.md` at HEAD, or in #1020's `to`, for the two SHA-1 sentences. Executed by a Python read of the section against both files.

The phase-3 record's ground for absolute paths in `--pick` does not hold. It says that "a path written from the root is part of no other file's path, so no file runs in two shards". vitest 4.1.12 matches an absolute filter by `startsWith`, and it also matches the filter's path from the root by substring (`node_modules/vitest/dist/chunks/cli-api.B0Pz1_R7.js:10933-10935`). So an absolute path leaves the question to the names, as a relative one does. The outcome holds today: none of the 390 test files' paths holds another's (executed). The record is the build's account, and no later step acts on it.

One subject: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.0` named no file. Its line: "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.6.0."

Nothing is open beyond the findings above. What comes due after the fix pass and its round is the orchestrator's runs on the real path, then its broad run, in the order of the plugin's `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*, then the inspector.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite as a whole, the repository-wide lint and the typecheck: `unverified`. Contract rule 2 keeps them from this round, and the spawn prompt barred the broad gate. | `node scripts/gate.mjs` | the orchestrator, in its broad run |
| The records of H5 and H13 themselves. Their figures were read as `trail/phases/phase-2.md` and `apps/desktop/measurements/suite-times.md` copy them, since the records stood in the orchestrator's scratch folder | `agentory/threads/1796721120-the-suites-wall-time-and-the-gate-and-load-after-the-cases-moved/gaps.md:10` | the orchestrator, and the inspector for A6 |
| The account in a hosted job's step summary (A2 on GitHub). The draft's job logs print the account, and the summary is not readable through `gh api` | `agentory/threads/1796721120-the-suites-wall-time-and-the-gate-and-load-after-the-cases-moved/gaps.md:7` | the orchestrator, as the open row names |
| What the release branch's merge of #1044, which this branch has not merged at the target, changes against this work | `apps/desktop/scripts/`, `.github/workflows/check.yml` | the orchestrator, at the merge of the base and its round |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/shards.test.ts test/check-workflow.test.ts test/wall-time.test.ts test/test-times.test.ts test/layers.test.ts test/suite-turn.test.ts` in `apps/desktop` | exit 0, 6 files and 65 cases passed |
| `node <scratchpad>/1796721120-the-suites-wall-time-and-the-gate-and-load-after-the-cases-moved/round-1/test_tmp_records.mjs <worktree> afc0db43 <dir> <the four records>`, once for each draft run | each run: 346 unit files at `afc0db43`, 346 in the records, 0 twice, 0 missing. Run 48066899725: 1,301.3 s, 938.3 s and 745.3 s of files across 663.7 s, 480.9 s and 382.9 s. Run 48069375180: 984.2 s, 966.6 s and 1,046.8 s across 503.2 s, 496.2 s and 535.1 s. `app` 347.5 s and 352.3 s across. Every record holds `cores` 3 and `atOnce` 2 and 3 |
| `node <scratchpad>/1796721120-the-suites-wall-time-and-the-gate-and-load-after-the-cases-moved/round-1/test_tmp_counts.mjs <app> <dir> <run 48069375180's unit records>` | the largest shard dealt over the tree's files: 1,498.8 s at 2, 999.2 s at 3, 749.4 s at 4, 599.5 s at 5 and 499.6 s at 6 |
| A node read of `filesByLayer` over the tree, for any test file's path that holds another's | 390 files, 346 of the layers before the built app, 0 paths holding another |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.0` | exit 0, no file named |
