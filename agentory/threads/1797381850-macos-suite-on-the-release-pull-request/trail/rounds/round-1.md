# Review round 1: 1797381850-macos-suite-on-the-release-pull-request

```iadd
target: aa48b75eb against origin/release/v0.9.0
```

This is the work item's first round, so no fact is carried from an earlier round: each statement below was read or run at `aa48b75eb`. The two commands `CLAUDE.md` *Review* asks of every proofer ran from the worktree's top, and their lines are judged under `## Confirmations`.

## Findings

### 1. Once only a pull request into `main` keeps times records, the deal of the shards and the list of slowdowns stop finding the earlier release's records

```iadd
severity: should
kind: unforeseen defect
location: `.github/workflows/check.yml:114`, `apps/desktop/scripts/shards.mjs:105`, `apps/desktop/scripts/slowdowns.mjs:274`
evidence: executed `gh run list --workflow=check.yml --status=completed --limit=200 --json=databaseId,headBranch,event,createdAt,conclusion`, read for each run whose head branch opens with `release/`, and for the runs among the 20 completed runs before it that would keep records under the new condition; read `apps/desktop/scripts/shards.mjs:25`, `apps/desktop/scripts/slowdowns.mjs:82-88`, `apps/desktop/scripts/slowdowns.mjs:144`
```

Why it matters: after this change only the jobs `unit` and `app` of a pull request into `main` keep the artifacts `test-times-*` and `case-times-*` (`.github/workflows/check.yml:114`, `.github/workflows/check.yml:188`). Both finders look for those artifacts only among the newest 20 completed runs of `check` (`RUNS_READ` at `apps/desktop/scripts/shards.mjs:25` and `apps/desktop/scripts/slowdowns.mjs:88`), and every run of a pull request into the release branch now fills that window with a run that kept nothing. The probe read the 200 newest completed runs of `check` and took the runs of `release/v0.6.0`, `release/v0.7.0`, `release/v0.6.1` and `release/v0.8.0` as the runs that would keep records under the new condition. Among the 20 runs before each of them, 0, 1, 1 and 0 such runs stood. So the deal would have fallen back to vitest's slices on two of the four releases' pull requests, which `docs/testing.md` *`check` on GitHub* measures at 1,291 s of files in the largest slice against 938 s dealt. `slowdowns` compares a member only where 3 earlier runs hold it (`LEAST_EARLIER`, `apps/desktop/scripts/slowdowns.mjs:82`, applied at `apps/desktop/scripts/slowdowns.mjs:144`), so on each of the four it would have listed nothing. Neither fails a run. The probe does not see a draft into `main` from a work item's branch, which also keeps records, so it is a sample of the releases' runs and not a measure of every run that keeps records.

The frame names this defect. Its first correction row in `frame/plan.md` *Judgments of the run* cut it to issue #1338, which stands open in the milestone `release: 0.9.0`, and *Scope* item 5 of `frame/design.md` says what holds until #1338 merges. This round opens it as a finding because stage 1 found that what worked before no longer works. The fix stands in #1338's frame, which `skills/code-review/SKILL.md` *Earlier rounds* lets a later round carry as deferred.

```text
Close this finding `deferred #1338`. The fix is #1338's Scope item 5: shards.mjs#newestRecords and
slowdowns.mjs#earlierRuns find the runs that kept records through the repository's artifact list,
newest first, in place of the window of RUNS_READ runs, with rows A7, A8 and A9 and the operation
on the deal's paragraph of docs/testing.md and docs/testing.ko.md that #1338's body quotes.
No change of this branch is owed beyond the close.
```

```iadd
verdict: deferred #1338
answer: The finders' part was cut from this work to #1338 before the build, as the correction row of `frame/plan.md` *Judgments of the run* records; #1338 is in release 0.9.0, so the release's pull request is dealt by records once it merges, and until then the deal falls back to vitest's slices and the list of slowdowns is empty, neither of which blocks a run.
location: `frame/plan.md`
```

### 2. The rule on what `check` runs on each base has no `check:` line, though the new file `check-workflow-result.test.ts` holds its table's row for the job `check`

```iadd
severity: should
kind: unforeseen defect
location: `docs/testing.md:202-216`, `docs/testing.ko.md:202-216`
evidence: executed `git grep -n -F 'check-workflow-result' -- docs`, which printed nothing and exited 1; read `docs/testing.md:3`, `docs/testing.md:202-216`, `docs/testing.ko.md:202-216`, `apps/desktop/test/check-workflow-result.test.ts:11-44`
```

Why it matters: `docs/testing.md:3` says that a rule of the document ends with a `check:` line where a case holds it. The paragraph at `docs/testing.md:202` and its table now say that `check` runs the suite for a code change into `main` alone, and the table's row for the job `check` (`docs/testing.md:209`) states H2. Two cases hold that rule. The H1 case of `apps/desktop/test/check-workflow.test.ts` reads the conditions, and the case of `apps/desktop/test/check-workflow-result.test.ts` runs the step of the job `check` for each combination. No `check:` line follows the table, and the `check:` line at `docs/testing.md:216`, under the paragraph that says a pull request into a release branch still has its `check` report, names only `check-workflow.test.ts`. The search printed no `check:` line or other sentence of `docs/` that names the new file. The frame's operations wrote the `check:` line at `docs/testing.md:216` before the build moved the H2 case into a file of its own (`trail/phases/phase-1.md` *Departures from the frame*), so the build owed the pointer. A person or an agent who changes the rule runs the case the `check:` line names, and misses the one case that runs the step. The search is on the file's name, which is a sample: a sentence that names the case in other words would escape it, and none was found by reading the section.

```text
docs/testing.md and docs/testing.ko.md, each edition the same:

After the table's last row (line 210, the row of `slowdowns`), on the next line:
check: apps/desktop/test/check-workflow.test.ts apps/desktop/test/check-workflow-result.test.ts

At line 216, under the paragraph that opens "A pull request into a release branch, and a pull
request of documents alone" (in the Korean edition, "릴리스 브랜치로 향하는 PR과 문서만 바꾼 PR은"):
check: apps/desktop/test/check-workflow.test.ts apps/desktop/test/check-workflow-result.test.ts
```

```iadd
verdict: fixed 23e89548d
answer: Both editions of the testing policy now carry the `check:` line the round pasted. A new line after the table of *`check` on GitHub* names `check-workflow.test.ts` and `check-workflow-result.test.ts`, and the `check:` line under the paragraph on a pull request into a release branch names both files in place of the first alone.
location: `docs/testing.md`, `docs/testing.ko.md`
```

## Confirmations

What matched: whether the change does what issue #1334 asks. `.github/workflows/check.yml:95`, `.github/workflows/check.yml:114`, `.github/workflows/check.yml:188` and `.github/workflows/check.yml:243` run the deal step, `unit`, `app` and `slowdowns` only where the decision is `suite` and `github.base_ref` is `main`. The job `check` at `.github/workflows/check.yml:277-297` passes a pull request into a release branch on `changes` alone. The probe of the 26 operations of `frame/design.md` `## Rule changes` found each `to` standing in `docs/testing.md` or `docs/testing.ko.md` and no `from` of a change left. The run on the real path shows row A1: run 49690560212 of the draft into `release/v0.9.0`, whose `changes` log reads `BASE: release/v0.9.0`, concluded `success`. Its `unit`, `app` and `slowdowns` were skipped with no runner, its `changes` ran no deal step, and its `check` printed "The change into a release branch runs no suite here, its work item's broad gate ran it, and the documents' leg passed." Executed.

What matched: whether what worked before still works, for a pull request into `main`, apart from finding 1. Run 49690567292 of the draft into `main`, whose `changes` log reads `BASE: main`, ran the deal ("dealt by their times in run 49670076318 of check"), and its `app`, `unit (1)`, `unit (2)` and `unit (3)` had taken runners and stood `in_progress` at 2026-12-16T01:16:55Z. The read does not show row A2's end, which `## Not judged` leaves to the orchestrator. A documents change into either base still passes: the case at `apps/desktop/test/check-workflow-result.test.ts:20-25` lists both bases as passing for `documents`. Executed for the run, read for the case.

What matched: whether the tests protect the change. The H1 case at `apps/desktop/test/check-workflow.test.ts:182-198` asserts each of the four conditions word for word, and asserts that no other job reads `base_ref`. The H2 case at `apps/desktop/test/check-workflow-result.test.ts:12-44` runs the step as the tree holds it for all 384 combinations and takes exactly the four of H2 as passing. Read.

What matched: the seams the diff touches, listed from the diff, are the `if` of each job and of the deal step read against the H1 case, the step of `check` read against the H2 case, and the entry of `.github/workflows/check.yml` in `PATH_READERS` (`scripts/suite-reads.mjs:108`) read against the reach guard. The build's breaks in `trail/phases/phase-1.md` *Seen red* hold the first two for `unit`, the deal step and three patterns of the step. Reading settles the ones it did not run. The breaks of `app` and `slowdowns` fail the H1 case's `toEqual` on exact strings. An entry dropped from `PATH_READERS` makes `ownPath` throw in `apps/desktop/test/check-workflow-reader.ts:13`, which both files import. So the round ran no break of its own. Read.

What matched: the workflow reader moved unchanged. Each line the diff removes from `apps/desktop/test/check-workflow.test.ts`, apart from comments and two edited assertions, stands in `apps/desktop/test/check-workflow-reader.ts`, which adds only `export`. Executed.

What matched: the suite's label is honest. `gaps.md` `## Not verified` and `trail/phases/phase-1.md` *Not done* name the 516 files that read `scripts/suite-reads.mjs` as the orchestrator's broad gate. The phase claims only the five files the listing named for `check.yml`, with the typecheck and `node scripts/documents-check.mjs`. Read.

The command `node scripts/file-sizes-notice.mjs --grew origin/release/v0.9.0` printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines, so it names no file to judge. Executed.

The command `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0` printed one line, `unreached export apps/desktop/test/check-workflow-reader.ts:16 Step`. The type `Step` stands: it is the type of `Job.steps` and of what `stepOf` returns, which both test files call. Only its `export` keyword reaches no importer, and no case stands or falls on it, so it calls for no removal or merge. Executed.

## Nits

| What differs | Location |
|---|---|
| The row for #74 says no line of `scripts/suite-reads.mjs` changes and the two work items meet in no file. The build changed `scripts/suite-reads.mjs:108`, and #74's branch changes line 113 of the same file. A `git merge-tree` of the two heads in the round's clone lists no conflict in that file, so the orchestrator acting on the row merges cleanly. | `agentory/threads/1797381850-macos-suite-on-the-release-pull-request/frame/plan.md` *Overlap with the release* |
| *Scope* item 3, row A4's *Verifiable how* cell and the phase's *Verified by* cell place the cases in `apps/desktop/test/check-workflow.test.ts`. The H2 case stands in `apps/desktop/test/check-workflow-result.test.ts`, with the reader in `apps/desktop/test/check-workflow-reader.ts`, since the layer `logic` refuses a process start. No behaviour changes, and the listing for `check.yml` names both files. | `agentory/threads/1797381850-macos-suite-on-the-release-pull-request/frame/design.md` *Scope* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Row A2's end on GitHub's runner: whether run 49690567292 of the draft into `main` ends with `unit (1)`, `unit (2)`, `unit (3)` and `app` succeeded, `slowdowns` run after them, and `check` succeeded with the line "The change runs the suite into main". The run was in progress when the round read it. | `agentory/threads/1797381850-macos-suite-on-the-release-pull-request/gaps.md` `## Not verified` | the orchestrator |
| Whether #1338 merges into the release branch before the release's pull request into `main` runs `check`, so that finding 1 does not reach the release's hosted run. | `agentory/threads/1797381850-macos-suite-on-the-release-pull-request/frame/plan.md` *Judgments of the run* | the orchestrator |
| Rows A5 and A6, which later acts first apply, as `gaps.md` names them. | `agentory/threads/1797381850-macos-suite-on-the-release-pull-request/gaps.md` `## Not verified` | the orchestrator |
| The whole suite at the target: the 516 files that read `scripts/suite-reads.mjs`. | `agentory/threads/1797381850-macos-suite-on-the-release-pull-request/gaps.md` `## Not verified` | the orchestrator's broad gate |

An issue whose *Done when* counts passes in hosted `app` jobs, such as #654's ten in a row, now gains about one such job a release, as `frame/design.md` G18 states. This work changes no count. Whether such an issue should count its passes on drafts into `main` instead is the orchestrator's to weigh.

## Probes

| Command | Result |
|---|---|
| `gh run list --workflow=check.yml --status=completed --limit=200 --json=databaseId,headBranch,event,createdAt,conclusion`, then a count, for each run whose head branch opens with `release/`, of such runs among the 20 completed runs before it | 200 runs; the runs of `release/v0.8.0`, `release/v0.7.0`, `release/v0.6.1` and `release/v0.6.0` stood at 5, 34, 52 and 61; their windows held 0, 1, 1 and 0 such runs (finding 1) |
| `gh api repos/<owner>/<repo>/actions/runs/49690560212` and `.../runs/49690567292`, each with `/jobs`, and `gh api .../actions/jobs/<id>/logs` for each run's `changes` and for the first run's `check` | run 49690560212, `BASE: release/v0.9.0`: `changes` and `check` succeeded, `unit`, `app` and `slowdowns` skipped, no deal step; run 49690567292, `BASE: main`: deal by run 49670076318, `app` and three `unit` shards `in_progress` |
| `gh pr list --state all --head chore/1334-macos-suite-on-the-release-pull-request` | draft #1339 into `release/v0.9.0` and draft #1340 into `main`, both at `aa48b75eb`; `gh pr checks` lists both runs on the shared head |
| `python3 <scratch>/test_tmp_ops.py <root>`, where `<scratch>` is the round's scratch directory: each `to` line of `frame/design.md` `## Rule changes` looked for in its file, and each `from` line of a change looked for as still standing | 26 operations read, 0 problems |
| `git merge-tree --write-tree --name-only HEAD probe/74` in the round's clone, with `probe/74` fetched from `origin/feat/74-run-near-the-usage-limit` | exit 1; conflicts in `apps/desktop/test/screenshots-app.ts`, `docs/design.md` and `docs/design.ko.md`, which come from #74's older base; none in `scripts/suite-reads.mjs` |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.9.0` | exit 0; no file grew past the guide |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0` | exit 0; one line, `unreached export apps/desktop/test/check-workflow-reader.ts:16 Step` |
| `git grep -n -F 'check-workflow-result' -- docs` | exit 1, nothing printed (finding 2) |
