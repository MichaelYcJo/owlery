# Inspection: 1796794926-suite-turns-case-r11-asserts-which-of-two-runs-starts-first

The audit read HEAD `94290dd8` against the base `origin/release/v0.6.0`, which resolves to `8d402b6f`. Step 1 holds. The newest run in `trail/gate.md` is `bed1787c`, an ancestor of HEAD. `git log --ignore-submodules=none --no-merges --name-only bed1787c..HEAD ^8d402b6f` lists one commit after it, `94290dd8`, and that commit changes only `frame/plan.md` and `trail/gate.md` of this work item. Step 2 holds too: `agentic pr-body <item> --body <file> --base 8d402b6f --check` exited 0. `trail/gate.md` has no line about a file failing in one run of two. The runs were made in a `git clone --no-local` of the branch at `<scratchpad>/<item>/at-base/`, with the worktree's installed `node_modules` linked in. The runs were on 12 cores, so `WHOLE` was 8. Each narrow run used the `--testNamePattern=R11` form.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The unchanged R11 is red with b's start mark delayed (b is the waiting run), with the hosted value | `trail/phases/phase-1.md:22`; `frame/plan.md` *Phases* row 1, *Verified by* | The base's `suite-turn.test.ts` (`git show 8d402b6f:…`) plus the forcing line, checked by a script that asserts one match, then `FORCE_SLOW=b node scripts/test-in-electron.mjs test/suite-turn.test.ts --testNamePattern=R11` in `apps/desktop` | Holds (executed). Exit 1 with `AssertionError: expected [ false, [ …(2) ] ] to deeply equal [ true, [ StringMatching{…}, …(1) ] ]`, the value the hosted runs showed. |
| The unchanged R11 passes with c's start mark delayed (c is the later run) | `trail/phases/phase-1.md:22` | The same file, `FORCE_SLOW=c`, run twice | Holds (executed). Both runs exited 0 with `1 passed | 20 skipped`. The base's case is therefore not red when the later run's start is delayed. |
| The changed R11 passes under both forced orders | `trail/phases/phase-1.md:24`; `frame/design.md` row *Either order of the starts passes*; `changelog.md` | HEAD's `suite-turn.test.ts` plus the forcing line: `FORCE_SLOW=b` twice and `FORCE_SLOW=c` twice | Holds (executed). All four runs exited 0 with R11 passing. |
| The changed R11 passes unforced | `trail/rounds/round-1.md` `## Probes` | HEAD's file restored, run once unforced | Holds (executed). Exit 0. |
| The new read can fail: mutant 2, the later run's count changed from `1` to `0`, is red | `trail/phases/phase-1.md:36` | HEAD's file with the expectation set to `[WHOLE, 0, …]`, run once, then the file restored from HEAD | Holds (executed). Exit 1 with `expected [ 8, 1, [ …(2) ] ] to deeply equal [ 8, +0, … ]`. |
| The `## Removes` row is gone from the tree: `AFTER: "b.started"`, the read of `c.after`, and the old name ending "and starts after it (R11)" | `frame/design.md` `## Removes`; `changelog.md` | `git grep -n -F` for each of the three, over `HEAD -- apps` (and `docs` for the name) | Holds (executed). No match for any of them. `AFTER` itself stays in the stand-in, and only the case at `:519` uses it, as *Scope* item 5 says. |
| The hosted run passed `suite-turn.test.ts` on 3 cores, with R11 run and not skipped | `gaps.md` `## Not verified`, row 3 | `gh run view --job 148091894268 --log` (`unit (3)` of run 48242095365, at `f830d6a8`, image `macos-26-arm64`) | Holds (executed). The log line is `✓ process test/suite-turn.test.ts (21 tests) 15207ms`. The same log prints a skipped case as `(N tests | N skipped)` (`pane-memory`, `pane-first-start`), so none of the 21 was skipped. All three `unit` jobs and `app` succeeded. The run's `inspection` job concluded `neutral`. |
| The gate at `9654abea` passed `suite-turn.test.ts`, failed only `daemon-work-items-archive-panes.test.ts`, and passed that file on its rerun | `trail/gate.md`; `gaps.md` row 1 | The kept output was read: `/var/folders/…/agentic-gate-lg81t3zh/suite.txt` | Holds (executed by the gate, read here). `✓ |process| test/suite-turn.test.ts (21 tests) 19230ms`, and `Test Files 1 failed | 431 passed | 7 skipped (439)`. The 7 skipped files are those the row names. The same output gives its reason for running every file: "the gate has no last run in this work item, so the typecheck and every test file run". |
| The gate at `bed1787c` ran 156 files and passed | `trail/gate.md`; `frame/plan.md` *Judgments of the run*, merge row | The kept output was read: `agentic-gate-qm1t67pw/suite.txt` | Holds (read). `Test Files 151 passed | 5 skipped (156)`. It ran because of `daemon-diffs.ts`, which the merge brought, and `suite-turn.test.ts` was not among the files it ran. |
| The merges change no path by their resolution | the spawn prompt; `frame/plan.md` merge row | `git show --remerge-diff --ignore-submodules=none --format= --name-only bed1787c 2000aafb` | Holds (executed). It printed no path. |
| No commit after round 1's target touches a path outside the work item | `skills/core/SKILL.md` *No fix that no round reads* | `git log --no-merges --name-only b855c6b8..HEAD ^8d402b6f` | Holds (executed). The commits after it are `c6fd53d4`, `9654abea`, `f830d6a8`, `3eaa8473` and `94290dd8`, and each touches only `agentory/threads/<item>/`. |
| The chain check finds nothing owed, in the plugin's copy | `skills/code-review/scripts/chain_check.py` | `python3 <plugin>/skills/code-review/scripts/chain_check.py --baseline 8d402b6f --root <wt> --inspecting` | Holds (executed). Exit 0. Its only line names the missing `inspection.md`, and it names no `CONFIRMATION_OWED` finding. |
| The chain check finds nothing owed, in the repository's copy, the one the `records` job runs | `pr-check/skills/code-review/scripts/chain_check.py` (#1148) | `PYTHONDONTWRITEBYTECODE=1 python3 pr-check/skills/code-review/scripts/chain_check.py --baseline 8d402b6f --root <wt> --inspecting` | Holds (executed). Exit 0, judged as a draft. Its only line names the missing `inspection.md`. |
| Follow-up issues exist | `changelog.md` (#1152); `gaps.md` row 1 (#1155) | `gh issue view 1152`, `gh issue view 1155` | Holds (executed). Both are open, with titles that match. |

## The parties

| Party | Says | Agrees with | Disagrees with |
|---|---|---|---|
| the design | R11 stops asserting which run's vitest starts first. It asserts that the waiting run holds `WHOLE` slots and the later run holds one, and the launcher does not change. It removes `AFTER: "b.started"` and `c.after` from R11. | The issue's two *Done when* items (G1, G2), the diff, the build, the round, and my re-runs. The design's own *Scope*, `## Removes` and the plan's `chosen` rows agree with each other. | None. |
| the build | Phase 1 changes R11 alone. It records red under b's delay, green under both delays, and six mutants. | The diff, the design, and my re-runs of the red run, the forced green runs and mutant 2. | One sentence says the old case passed under `FORCE_SLOW=c` "because b then marks first" (`phase-1.md:22`). Round 1 read that the forcing did not cause that pass. My two runs agree that the old case passes there. No record a later step acts on repeats the causal claim: `changelog.md`, `frame/design.md`, *Phases* and `pr.md` do not. |
| the last round | Round 1 has no finding. The new read cannot race on 12 cores or on 3. | The diff. The hosted 3-core run passed R11 unskipped, and my runs agree. | None. |
| the changelog | R11 asserts the launcher's slot order. It passed with the waiting run's start delayed and with the later run's start delayed. The old case failed with the first delay, "the waiting run's". | My red run and forced green runs, the design, and the build. | None. |
| the orchestrator's part of the pull request body (`pr.md`, quoting the prefix row of `frame/plan.md` *Judgments of the run*) | `test:`, closing #1062. It says each *Done when* item is met at HEAD, with R11 "red before the change with the later run's start delayed and green after with the order forced both ways". | The prefix, and the Closes line for *Done when* item 1. `pr.md` holds every line it owes: the Closes line, the two quote lines and the attribution. It owes no `frame/questions.md` or *Alternatives* quote, and the two language keys agree, so it owes no `pr.<lang>.md`. | "The later run" is run c everywhere else in the records (`frame/design.md` *Scope* item 2 and the acceptance rows, `phase-1.md`, and `changelog.md` in the same body). The old case was red with b's start delayed, b being the waiting run. With c's start delayed it passed (`phase-1.md:22`, and my two runs). It also says each *Done when* item is met. The issue asks that "consecutive whole runs passing are recorded here", and #1062 has no such comment. |
| the orchestrator's closed rows (`gaps.md` `## Not verified`) | Row 1: the gate passed R11. Row 2: two consecutive whole runs passed R11. Row 3: the 3-core hosted run passed R11. | The runs themselves: the gate at `9654abea` and the hosted run 48242095365 passed R11 as stated, and no failing whole run of this branch falls between them. | Row 1 says every test file ran "since this diff holds a test file of the harness's turn". The gate's output gives the reason as "the gate has no last run in this work item". `scripts/gate-course.mjs#HARNESS` does not hold `suite-turn.test.ts`. Row 2's cell says both runs are "each named in the rows above". The hosted run is named in the row below, row 3. Row 2's Item asks for the pull request's hosted `check` runs passing in consecutive runs, and its cell shows only one hosted run. It leaves the third run and the record on #1062 to "the pull request's run once it is ready", which the orchestrator writes later, while the row reads `closed`. Under `skills/implement/SKILL.md` *The second cell of a closed row names exactly what closed the item*, that part stays in an open row of its own. The run at `94290dd8` (48246115693) was still running when this audit read it. Row 3 says the run "passed every job", but its `inspection` job concluded `neutral`. |

The frame was read against the issue and found to follow it. `routing.md`'s `Implementation` row reads `crafter`, and phase 1 has its record. The *Why this way* grounds, one case changed and the launcher kept, describe the diff. The repository has no `agentory/parity.json`. Round 1 holds no `fixed` finding, so no close is owed a confirmation.

```iadd
target: 94290dd8 against 8d402b6f
Verdict: withheld reason: the orchestrator's prefix row in `frame/plan.md` *Judgments of the run* (Grounds cell), quoted as the second line of `pr.md`, says R11 was "red before the change with the later run's start delayed". In these records the later run is run c (`frame/design.md` *Scope* item 2, `changelog.md`). The old case was red with b's (the waiting run's) start delayed, and with c's start delayed it passed (`trail/phases/phase-1.md:22`; re-run here twice with `FORCE_SLOW=c`, exit 0). The same cell says every *Done when* item of #1062 is met, but #1062 holds no record of the consecutive whole runs that its *Done when* asks for. Also in the orchestrator's `gaps.md` `## Not verified`: row 1 gives the reason every file ran as "this diff holds a test file of the harness's turn", where the gate printed "the gate has no last run in this work item". Row 2 is closed while its cell says the hosted run is "named in the rows above", when row 3 below names it, and while it leaves the third run and the record on #1062 to a later act. Row 3 says the run "passed every job", but its `inspection` job concluded `neutral`
```

## Run 2: the audit at `6673500a`

The base `origin/release/v0.6.0` now resolves to `a9e51f27` (#1158). HEAD has not merged it, and the merge base is still `8d402b6f`. Step 1 holds. The newest gate run is `bed1787c`. After it come `94290dd8`, `0f5747f1`, `9a2daaae` and `6673500a`, and `git log --no-merges --name-only bed1787c..HEAD ^a9e51f27` lists only paths under this work item. Step 2 holds: `agentic pr-body <item> --body <file> --base a9e51f27 --check` exited 0. The code is the same as at `94290dd8`: the commits since then touch only records. So this run re-runs no case. It re-reads the records the three commits changed and the runs they name.

### Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The prefix Grounds and the `pr.md` quote now give the red run as "the waiting run's start delayed" | `frame/plan.md` *Judgments of the run*, prefix row; `pr.md` line 4 | `git diff 0f5747f1..HEAD -- <item>/`, then `agentic pr-body --check` | Holds (executed). This matches `phase-1.md:22` and run 1's re-run under `FORCE_SLOW=b`. |
| The record of the consecutive whole runs stands on #1062 | the Grounds cell; `gaps.md` row 2 | `gh api repos/…/issues/comments/7543313231` | Holds (executed). The comment was posted 2026-12-09T07:08:18Z. Its table holds the gate at `9654abea` and runs 48242095365 and 48247153838, each with its R11 line. |
| Run 48247153838 at `9a2daaae` passed `suite-turn.test.ts` unskipped. Its `app` job failed in `slowed-page.test.ts`, which #1142 holds | `gaps.md` row 2 | `gh run view --job` for each `unit` and `app` job of the run | Holds (executed). The `unit (3)` log reads `✓ process test/suite-turn.test.ts (21 tests) 16289ms`, and every `unit` job succeeded. The `app` job reads `Files 1 failed | 38 passed | 5 skipped (44)`, and the failing cases are in `slowed-page.test.ts`. #1142's thread names that file's failures on hosted runs. |
| The two hosted runs are consecutive: no run of the branch in between failed R11 | `gaps.md` row 2 | `gh run list --branch <branch>`, then the logs of the `unit` jobs of runs 48246115693 (`94290dd8`) and 48247093792 (`0f5747f1`) | Holds (executed). Both runs between them were cancelled. The `unit` jobs of 48246115693 end in `The operation was canceled.` with no `suite-turn.test.ts` line. The jobs of 48247093792 were cancelled. |
| Row 1's reason is the gate's own | `gaps.md` row 1 | Read against the kept output `agentic-gate-lg81t3zh/suite.txt` | Holds (read). "the gate has no last run in this work item". |
| Row 3 now says the `inspection` check was `neutral` | `gaps.md` row 3 | `gh run view 48242095365 --json jobs` | Holds (executed). The `inspection` job was `neutral`, and every other job succeeded. |
| No record still holds the four phrasings run 1 named | the records at HEAD | `git grep -n -F` for "later run's start delayed", "rows above", "harness's turn" and "Each *Done when* item" over `HEAD -- <item>/`, leaving out `inspection.md` | Holds (executed). No match. |
| Neither chain check finds a close owed | `skills/code-review/scripts/chain_check.py`; `pr-check/skills/code-review/scripts/chain_check.py` | Both with `--baseline a9e51f27 --root <wt> --inspecting`, the repository's copy with `PYTHONDONTWRITEBYTECODE=1` | Holds (executed). Both exited 0. Their lines name only the inspection behind HEAD and run 1's `withheld` verdict, which this block answers. |

### The parties

| Party | Says | Agrees with | Disagrees with |
|---|---|---|---|
| the design | The same as in run 1 | the diff, the build, the round, the changelog | None |
| the build | The same as in run 1 | the diff, and run 1's re-runs | None in a record a later step acts on |
| the last round | No finding | the diff, and both hosted 3-core runs | None |
| the changelog | The same as in run 1 | the build and run 1's re-runs | None |
| the orchestrator's part of the pull request body | `test:`, closing #1062. *Done when* item 1 is met. Item 2's case asserts only the launcher's order, and its record stands on #1062. R11 was red with the waiting run's start delayed. | `phase-1.md`, run 1's re-runs, the comment on #1062, and the issue's two *Done when* items | None |
| the orchestrator's closed rows | Row 1: the gate, with the gate's own reason. Row 2: two hosted runs in a row, with the record on #1062. Row 3: the 3-core run, with `inspection` `neutral`. | The kept gate output, the logs of runs 48242095365 and 48247153838, the run list, and the comment | None. Each cell names what its run showed, and row 2 names the failing `app` job and its issue. |

```iadd
target: 6673500a against a9e51f27
Verdict: cleared
```

## Run 3: the audit at `ce022c5e`

The base `origin/release/v0.6.0` resolves to `bc67b4d6`. Step 1 holds. The newest gate run is `d4562b93`, the merge of `bc67b4d6`. One commit follows it, `ce022c5e`, which changes only `frame/plan.md` and `trail/gate.md` of this work item (`git log --no-merges --name-only d4562b93..HEAD ^bc67b4d6`). Step 2 holds: `agentic pr-body <item> --body <file> --base bc67b4d6 --check` exited 0. The merge brought #1158, #1159 and #1147 (#1141) into this branch. Of those, #1147 changed `apps/desktop/test/waits.ts`, `running-case.ts`, `vitest.config.mts` and `setup-again.test.ts`, which R11 runs under. This run reads the merge row, re-runs R11 on the merged tree, and reads the parties again. The merge did not change `suite-turn.test.ts`.

### Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| `d4562b93` is the only merge since the inspection at `6673500a` | `frame/plan.md` *Judgments of the run*, merge row of `ce022c5e` | `git log --merges --oneline 6673500a..HEAD` | Holds (executed). It lists `d4562b93` alone, with parents `d50feed2` and `bc67b4d6`. |
| `git show --remerge-diff d4562b93` prints no path | the merge row | `git show --remerge-diff --ignore-submodules=none --format= --name-only d4562b93` | Holds (executed). No path. |
| The broad run passed at `d4562b93` over every test file for the change since `bed1787c` | the merge row; `trail/gate.md` | The kept output `agentic-gate-lra9h6q5/suite.txt` was read. Its `chain.txt` names `--baseline bc67b4d6` and `owlery-wt-1062`. | Holds (read). The output names `.github/workflows/check.yml` and `apps/desktop/scripts/case-times.mjs` as the change, and gives `Test Files 444 passed | 7 skipped (451)`. |
| R11 holds on the merged tree in the gate | the spawn prompt; `trail/gate.md` | The same kept output | Holds (read). `✓ |process| test/suite-turn.test.ts (21 tests) 22005ms`, R11 listed `✓ … (R11) 1329ms`. `suite-turn-slots.test.ts` and `setup-again.test.ts` passed too. |
| R11 still passes under both forced orders on the merged tree | `frame/design.md` row *Either order of the starts passes* | The scratch clone moved to `ce022c5e`, with the same forcing line, checked by a script that asserts one match. `FORCE_SLOW=b`, then `FORCE_SLOW=c`, then the file restored and one unforced run, each `node scripts/test-in-electron.mjs test/suite-turn.test.ts --testNamePattern=R11` | Holds (executed). All three exited 0 with R11 passing. The merge changed no `package.json` and no `pnpm-lock.yaml`, so the linked `node_modules` stand. |
| `until` keeps the shape R11 calls | `frame/plan.md` *Overlap with the release*, the #1141 row | `git grep` of `waits.ts` at HEAD | Holds (executed). `until<T>(find, what: string, options: Wait<T> = {})`. R11 calls it through the file's own `until` wrapper, and the gate's typecheck passed. |
| The merge row says `## Rule changes` leaves nothing to place | the merge row | `test_tmp_rule_parse.py` in the scratch folder: `rule_changes.parse` of `frame/design.md` at HEAD | Holds (executed). `Parsed(ops=[], errors=[], unread=[])`. This design adds no operation, so where it falls among the merged designs moves no section. |
| Neither chain check finds a close owed | `skills/code-review/scripts/chain_check.py`; `pr-check/skills/code-review/scripts/chain_check.py` | Both with `--baseline bc67b4d6 --root <wt> --inspecting`, the repository's copy with `PYTHONDONTWRITEBYTECODE=1` | Holds (executed). Both exited 0. Each names only the inspection lapsed by `ce022c5e`, which this block answers. |

### The parties

| Party | Says | Agrees with | Disagrees with |
|---|---|---|---|
| the design | The same as in run 1 | the diff, now merged over `bc67b4d6`, and the re-runs on the merged tree | None |
| the build | The same as in run 1 | the diff and the re-runs | None in a record a later step acts on |
| the last round | No finding | the merged tree's gate and re-runs | None |
| the changelog | The same as in run 1 | the build and the re-runs | None |
| the orchestrator's part of the pull request body | The same as in run 2, unchanged since | `phase-1.md`, the comment on #1062, and the issue | None |
| the orchestrator's merge row (`ce022c5e`) | It names one merge, no resolved path, and the broad run passed at `d4562b93`. It says `## Rule changes` is nothing, so nothing is placed. | The merge list, the remerge diff, the kept gate output, and the settle parser | None. *Overlap with the release* ordered #1062 before #1147. The order went the other way, and the branch took #1147 by merging the base with no resolved path. The row is dated to its reading of `164a5c46`, and nothing in it states the present. |

```iadd
target: ce022c5e against bc67b4d6
Verdict: cleared
```
