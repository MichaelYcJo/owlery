# Design: the deal of the shards and `slowdowns` find earlier records through the artifact list (#1338)

## Grounding

The tree as read at `91f689363`, the release branch after #1334's pull request (#1339) merged.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/testing.md` *`check` on GitHub*, the paragraph that opens **The `changes` job deals the shards' files by each file's time in the newest earlier run of `check` that kept its records** | How the deal finds the earlier run. *Scope* item 4 changes its sentence that opens "Where no run's records can be read" and its `check:` line, by the operations of `## Rule changes`. |
| `docs/testing.md` *The budget*, the paragraph that opens **Each run names each test file and each case that ran slower than its usual time** | Its sentence "On the hosted runner the earlier records are the times artifacts of the newest earlier runs of `check`, read as the deal of the shards reads them" holds as it stands: after this work `slowdowns` still reads them as the deal does, through the module of *Scope* item 1. |
| `docs/architecture.md` *Overall layout*, the rule that opens **No file under `apps/desktop/src` or `apps/desktop/test` holds more than 1,000 lines** | The test files the work grows stand far under the guide (G12). |
| `CLAUDE.md` *Framing and research*, the rule that opens **Each framer's spawn prompt asks it to name, before it frames a fix of a symptom, what produces that symptom** | G3 names the producer. It stands in the repository, and it is what the issue asks to change. |
| `CLAUDE.md` *Framing and research*, the rule that opens **A framer that sets a number in a frame from runs names the limits outside the repository that bound it** | G9 names the limits that bound the count of pages a finder reads (`frame/plan.md` *Alternatives considered*, the `chosen` row of the pages). |
| `CLAUDE.md` *Work items across sessions and machines*, the rule that opens **A unit of work stays small enough to finish, check and merge before what it stands on moves** | One phase, which one crafter spawn closes (`frame/plan.md` *Phases*). |

No policy index stands at `docs/README.md`, so each `file:` of `## Rule changes` is a document of `docs/` read directly (executed: `ls docs/README.md` answered that no such file stands).

| G | Fact | Label | Command or file |
|---|---|---|---|
| G1 | Each finder reads a window of runs. `apps/desktop/scripts/shards.mjs` lists the newest 20 completed runs of `check` (`RUNS_READ`) and takes the first, other than the current run, whose jobs `unit (<n>)` each kept an artifact `test-times-unit-<n>-<attempt>` that is not expired. `apps/desktop/scripts/slowdowns.mjs` lists the same 20 and downloads up to `EARLIER_RUNS` (8) runs that kept any record artifact, each call of `gh` under the reading's deadline of 120 s. Neither script changed in #1339. | read; executed for the last sentence | the two files; `git log --oneline -3 -- apps/desktop/scripts/shards.mjs apps/desktop/scripts/slowdowns.mjs`, whose newest commit is #1167's |
| G2 | Of the 400 newest runs of `check` listed on 2026-12-16, the newest run of each release's pull request into `main` stood at index 21 (`release/v0.8.0`), 50, 68, 77, 221, 281, 341 and 353 (`release/v0.3.3`), so the gaps between two releases' runs were 29, 18, 9, 144, 60, 60 and 12 runs. The run of `release/v0.8.0` already stands past a window of 20, so the next release's pull request deals by vitest's slices unless this work merges first. This is the structural assumption the work stands on. #1334's frame read the same list as its G8 earlier that day. | executed | `gh run list --workflow=check.yml --limit 400 --json databaseId,headBranch,createdAt`, read for the index of each run whose `headBranch` opens with `release/v` |
| G3 | What produces the symptom stands in the repository. The window of G1 bounds where an earlier run may stand, and `.github/workflows/check.yml` since #1339 keeps records only on a pull request into `main` (G4), so the runs between two releases' runs keep none and push the earlier release's run out of the window (G2). The issue asks to change the finders. | read | `apps/desktop/scripts/shards.mjs`, `apps/desktop/scripts/slowdowns.mjs`, `.github/workflows/check.yml` |
| G4 | `.github/workflows/check.yml` runs the jobs `unit` and `app`, the job `slowdowns` and the step `deal the shards by the times of an earlier run` of `changes` only where the decision is `suite` and the base is `main`. The step has `timeout-minutes: 2` and `continue-on-error: true`, and its `GH_TOKEN` is `github.token` with `actions: read`. The jobs keep the artifacts `test-times-unit-<shard>-<attempt>`, `case-times-unit-<shard>-<attempt>`, `test-times-app-<attempt>` and `case-times-app-<attempt>`, and no other workflow of the repository uploads an artifact. The job `slowdowns` installs nothing and runs `slowdowns.mjs` on Node alone. | read; executed for the uploads | `.github/workflows/check.yml`; `grep -rn upload-artifact -A3 .github/workflows/` |
| G5 | The repository's artifact list (`GET /repos/{owner}/{repo}/actions/artifacts`) gives each artifact with its `name`, `expired`, `created_at` and `workflow_run.id`, and takes `per_page` (100 at most), `page` and an exact `name`. GitHub documents no order for it. On 2026-12-16 its pages came in the order of the artifact's id, highest first, which is neither the order of `created_at` (288 of the 720 neighbouring pairs inverted) nor that of the runs (102 pairs inverted). One run's artifacts are not contiguous: those of run 49617068492 (`release/v0.8.0`) stood at indexes 48 to 56 with another run's artifact among them, and the artifacts of 8 runs straddled two pages. | read for the parameters and the order; executed for the rest | GitHub's REST documentation, *List artifacts for a repository*, read 2026-12-16; `gh api 'repos/{owner}/{repo}/actions/artifacts?per_page=100&page=<n>'` for pages 1 to 9, read by a probe for the order |
| G6 | On 2026-12-16 the list held 721 artifacts in 8 pages of 100, and page 9 was empty. None was expired, the oldest was created 2026-12-08, and every name was one of the four kinds of G4. A run keeps the artifacts of several attempts: run 49645970958 holds `test-times-unit-2-3` and `test-times-unit-2-5`. 87 artifacts were named `test-times-unit-1-1` exactly, so a filter by `name` misses each later attempt. | executed | the pages of G5; `gh api 'repos/{owner}/{repo}/actions/artifacts?per_page=100&name=test-times-unit-1-1' --jq .total_count` |
| G7 | An artifact is kept 90 days: one created 2026-12-16T01:33:51Z expires 2027-03-16T01:21:56Z. Since #1339 only a run into `main` adds artifacts, so the list shrinks as the artifacts of the runs into release branches expire, by 2027-03-16. | executed | page 1 of G5, its first artifact's `created_at` and `expires_at` |
| G8 | Each call of a page took 0.42 s to 0.59 s, measured with `gh api` outside GitHub's runner. On the runner the time is `unverified`; the orchestrator reads it in the log of `changes` on the release's pull request (`frame/plan.md` *Phases*). | executed | `/usr/bin/time -p gh api 'repos/{owner}/{repo}/actions/artifacts?per_page=100&page=<n>'` for pages 1, 5, 8 and 9 |
| G9 | The limits outside the repository that bound the pages a finder reads. GitHub allows the workflow's token `GITHUB_TOKEN` 1,000 requests an hour for each repository, 15,000 for a repository of an Enterprise Cloud account, and that count is shared by every job of every workflow of the repository in the hour. GitHub's secondary limits allow 900 points a minute on REST endpoints and 100 requests at once. An artifact is kept 90 days (G7). Inside the repository, the deal's step has two minutes (G4), and `slowdowns` 120 s for its reading (G1). A person's own token allows 5,000 an hour, which binds only the build's runs on the real path. | read for the rates of GitHub's documentation; executed for a person's token | GitHub's REST documentation, *Rate limits for the REST API*, read 2026-12-16; `gh api rate_limit --jq .resources.core` |
| G10 | The window's spellings stand in the four files the work changes and in no other file outside the work items' records: `RUNS_READ` and the call `run list` with its `--limit` in both scripts, the line that names "the newest 20" in `shards.mjs`, and the stand-in's `--limit=20` and that line in `apps/desktop/test/shards.test.ts`. | executed | `git grep -n -i -E` for `RUNS_READ`, `newest 20`, `window of 20`, `20 (completed )?runs` and `--limit=20` over `.` with `agentory/threads/` left out, and the search of phase 1's *Verified by* cell in `frame/plan.md`, each at `91f689363` |
| G11 | Outside the two finders' own cases, `scripts/gate-course.mjs` imports `gateLines` and `keptNames` from `slowdowns.mjs`, `apps/desktop/test/gate-reruns.test.ts` imports `SHARES` from it, and `apps/desktop/test/check-workflow.test.ts` asserts both scripts' command words in the workflow. No other file under the three folders searched names `shards.mjs` or `slowdowns.mjs`. | executed | `grep -rn` for `slowdowns.mjs` and `shards.mjs` over `scripts`, `apps/desktop/scripts` and `apps/desktop/test` |
| G12 | `scripts/file-sizes.mjs` bounds the files under `apps/desktop/src` and `apps/desktop/test` at a guide of 800 lines and a limit of 1000. `apps/desktop/test/shards.test.ts` holds 189 lines and `apps/desktop/test/slowdowns.test.ts` 351. `apps/desktop/scripts/` stands under no folder the bound reads. | executed | `wc -l` of each file; `GUIDE`, `LIMIT` and `FOLDERS` of `scripts/file-sizes.mjs` |

What moved since #1334's frame, whose text the issue carries: its G10 called the list "newest first", and G5 shows the order is the artifact's id, which no document promises; its G8 counted gaps of 8 to 143 runs, and G2 reads 9 to 144 later the same day; its G20 left the rate `unverified`, and G9 reads it; its *Scope* item 5 placed each finder's reading of the list in its own file, and *Scope* item 1 here places that reading in a module of its own (`frame/plan.md` *Alternatives considered*). Rows A7, A8 and A9 and the two rows of `## Removes` hold as the issue carries them, with A7's and A8's "newest" made exact as the run of the highest id.

## Scope

In:

1. **The reading of the repository's artifact list is a module of its own, `apps/desktop/scripts/artifact-runs.mjs`, with its cases in `apps/desktop/test/artifact-runs.test.ts`.** It reads the pages as the `chosen` row of the pages in `frame/plan.md` *Alternatives considered* states, and gives the runs the list names, the current run left out, each with the names of its artifacts of the four kinds of G4 that are not expired, ordered by run id, highest first. It imports Node's own modules alone (H2). Rows A10 and A11.
2. **The deal finds the earlier run through that module.** `apps/desktop/scripts/shards.mjs` takes the first run, in the module's order, that holds a times record of the latest attempt for each of its shards, and calls no `gh run list`. Its header comment says so. Its cases in `apps/desktop/test/shards.test.ts` keep holding what they hold at `91f689363`: the current run passed over, a run that kept no record of a shard passed over, and each shard's latest attempt taken. Rows A7, A9 and A12.
3. **`slowdowns` finds the earlier runs through the same module.** `apps/desktop/scripts/slowdowns.mjs` takes the first `EARLIER_RUNS` runs, in the module's order, that kept a record. Each call of `gh` its reading makes, a page's among them, stands under the reading's deadline and its 60 s, as each call does at `91f689363`. Its header comment says so. Its cases in `apps/desktop/test/slowdowns.test.ts` keep holding eight runs at most, the current run and a run with no record passed over, and the deadline's lines. Rows A8 and A9.
4. **The policy says how the deal finds the run.** The operations of `## Rule changes`, in both editions of `docs/testing.md`.

Unchanged, and why:

- `.github/workflows/check.yml` and its cases: the command words of both scripts stay (H1), and its comments, "the newest earlier run of `check` that kept a times record for each of its shards" and "found as the deal finds an earlier run", still state what the scripts do (G4).
- `docs/testing.md` *The budget*: its sentence on the hosted runner's earlier records holds (the policy clause of *The budget* above).
- What is done with the records found: the deal of the files, `EARLIER_RUNS`, `LEAST_EARLIER` and the share. The work changes which runs are found, and nothing else.

Out, and why:

- **Keeping the hosted records anywhere but GitHub's artifacts.** After 90 days with no run into `main` the deal falls back to vitest's slices, as it does today where no record is read, and fails nothing (G7). A store of the daemon's is named in *What the daemon could do beyond the issue*.
- **A filter of the list by `name`.** It misses each later attempt (G6); `frame/plan.md` *Alternatives considered* holds its row.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| A7. The deal finds the earlier release's records | Given earlier runs of `check` of which only some kept a times record for each of their shards, and more than 20 newer runs that kept none, as G2 shows between two releases. When the deal runs on a pull request into `main`. Then it deals by the run of the highest id, other than the current run, whose artifacts that are not expired hold a times record of the latest attempt for each of its shards, and its log names that run. | Cases of `apps/desktop/test/shards.test.ts` with GitHub's command line stood in; one run of `node apps/desktop/scripts/shards.mjs --deal` against the repository with GitHub's own `gh` (`frame/plan.md` *Phases*) |
| A8. `slowdowns` finds the earlier runs | Given the same runs. When `slowdowns` runs. Then it reads the runs of the highest ids that kept records, `EARLIER_RUNS` at most, the current run left out, however many runs without records stand after them, within its reading's deadline of 120 s. | Cases of `apps/desktop/test/slowdowns.test.ts` with `gh` stood in; one run of `node apps/desktop/scripts/slowdowns.mjs --hosted` against the repository with GitHub's own `gh` |
| A9. The artifact list fails, stalls or holds nothing | Given a call of `gh` that exits non-zero, a call that runs past its time, or a list that names no artifact of the four kinds that is not expired. Then the deal writes no list and each shard runs vitest's slice, as `changes` says; `slowdowns` lists against the runs it read and says why its reading ended, or says it read none. Neither fails its job. | Cases of `apps/desktop/test/shards.test.ts` and `apps/desktop/test/slowdowns.test.ts` |
| A10. The list in pages and in no order | Given a list whose pages give one run's artifacts apart, on two pages or with another run's artifact between them, or in an order that is not the runs' order. Then each finder reads the runs by run id, highest first, wherever their artifacts stood. Given a list of more than 10 pages. Then each finder reads the first 10 pages and the runs they name, and its log, or the list's summary for `slowdowns`, says that it read 10 pages and stopped. | Cases of `apps/desktop/test/artifact-runs.test.ts` |
| A11. What a finder passes over | Given artifacts that are expired, artifacts of the current run, and artifacts whose name is outside the four kinds of G4. Then no finder reads a run by them. | Cases of `apps/desktop/test/artifact-runs.test.ts` |
| A12. Older builds and concurrent runs | Given artifacts that runs into release branches kept before #1339, and a run of `check` on another pull request into `main` still in progress. Then each is read as any run the list names: the deal passes over a run in progress where one of its shards has kept no record yet, and `slowdowns` compares by the records such a run has kept. | The case of `apps/desktop/test/shards.test.ts` that passes over a run lacking a shard's record; A7 and A8 read no run's status, so no other case is owed |

## What the daemon could do beyond the issue

- **Keep the hosted records past GitHub's 90 days.** The daemon sees each check result on the machine, so it could download each run's times artifacts when a run into `main` ends and keep them beside the broad gate's records. The deal would then not fall back after a long pause between releases. A run of `check` on GitHub cannot reach that store, so it is an issue of its own and not this work's.
- **Say when the deal fell back.** The daemon could read the line of `changes` that says the shards ran vitest's slices and show it on the release's pull request beside the checks. Today that line stands in a step's log that nobody opens.
- **File what `slowdowns` names.** Issue #1040 already holds it.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The command words of `node apps/desktop/scripts/shards.mjs --deal --count=<n> --records=<dir> --out=<file> --root=<app> --repo=<owner/name> --run=<id>` and `--pick=<shard> --root=<app>`, the line `shards=<lists by shard as JSON>` or `shards=` it appends to `<file>`, its exit 0, and the command words of `node apps/desktop/scripts/slowdowns.mjs --hosted --current=<folder> --records=<folder> --repo=<owner/name> --run=<id> [--summary=<file>]` with its exit 0, stay as they are at `91f689363`. So do the exports `gateLines`, `keptNames` and `SHARES` of `slowdowns.mjs`. | `.github/workflows/check.yml`; `apps/desktop/test/check-workflow.test.ts`; `scripts/gate-course.mjs` and `apps/desktop/test/gate-reruns.test.ts` (G11) |
| H2 | `apps/desktop/scripts/artifact-runs.mjs` imports Node's own modules alone, as `slowdowns.mjs` does. | the job `slowdowns` of `.github/workflows/check.yml`, which installs nothing (G4); the broad gate, through `scripts/gate-course.mjs` (G11) |

## Rule changes

- change
  file: docs/testing.md
  section: `check` on GitHub
  from: Where no run's records can be read, vitest sorts those files by the SHA-1 of each file's path and gives each shard one slice, and `changes` says so.
  to: The deal finds that run among the runs the repository's list of artifacts names, the run of the highest id first, and not among a count of the newest runs of `check`, since only a run on a pull request into `main` keeps records: on 2026-12-16 the runs of seven releases' pull requests stood 9 to 144 runs of `check` apart (issues #1334 and #1338). Where no run's records can be read, vitest sorts those files by the SHA-1 of each file's path and gives each shard one slice, and `changes` says so.
- change
  file: docs/testing.md
  section: `check` on GitHub
  from: check: apps/desktop/test/shards.test.ts apps/desktop/test/check-workflow.test.ts
  to: check: apps/desktop/test/shards.test.ts apps/desktop/test/artifact-runs.test.ts apps/desktop/test/check-workflow.test.ts
- change
  file: docs/testing.ko.md
  section: GitHub의 `check`
  from: 어떤 실행의 기록도 읽지 못하면 vitest가 그 파일들을 경로의 SHA-1 순서로 늘어놓고 샤드마다 한 조각을 주며, `changes`가 그렇다고 말합니다.
  to: 나누는 쪽은 그 실행을 `check`의 가장 새로운 실행 몇 개 가운데서가 아니라, 저장소의 아티팩트 목록이 가리키는 실행 가운데서 id가 가장 큰 실행부터 찾습니다. 기록을 남기는 실행은 `main`으로 향하는 PR의 실행뿐이기 때문입니다. 2026-12-16에 릴리스 일곱의 PR 실행은 서로 `check` 실행 9개에서 144개만큼 떨어져 있었습니다(이슈 #1334, #1338). 어떤 실행의 기록도 읽지 못하면 vitest가 그 파일들을 경로의 SHA-1 순서로 늘어놓고 샤드마다 한 조각을 주며, `changes`가 그렇다고 말합니다.
- change
  file: docs/testing.ko.md
  section: GitHub의 `check`
  from: check: apps/desktop/test/shards.test.ts apps/desktop/test/check-workflow.test.ts
  to: check: apps/desktop/test/shards.test.ts apps/desktop/test/artifact-runs.test.ts apps/desktop/test/check-workflow.test.ts

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The window of the newest 20 completed runs of `check` that the deal reads for an earlier run | `apps/desktop/scripts/shards.mjs#RUNS_READ` | The deal finds the earlier run through the module of *Scope* item 1, so no count of runs bounds where that run may stand. |
| The window of the newest 20 completed runs of `check` that `slowdowns` reads for earlier runs | `apps/desktop/scripts/slowdowns.mjs#RUNS_READ` | The same, for `slowdowns`; `EARLIER_RUNS` and the reading's deadline still bound what it reads. |

Framed 2026-12-16 by framer, before the build.
