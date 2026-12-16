# Design: 1797381850-macos-suite-on-the-release-pull-request (#1334)

## Grounding

The tree as read at `a02a28b3a`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/testing.md` *`check` on GitHub* | The jobs `check` runs and when, the deal of the shards, the reruns, and how a case that fails on the hosted runner is read. *Scope* items 1, 2 and 4 change what this section states, by the operations of `## Rule changes`. |
| `docs/testing.md` *The runs of a work item* | The broad gate runs every test file at a work item's first gate, which is what makes it the run of the suite for a pull request into a release branch (*Scope* item 1). Its sentences that say `check` runs the suite at each push change (`## Rule changes`). |
| `docs/testing.md` *The budget* and *How a run is measured* | The target for `check` of a code change, and the hosted runs that measure the spread, which a pull request into a release branch no longer gives (`## Rule changes`). |
| `docs/roadmap.md` *Releases and the tracker*, the bullets that open **The orchestrator merges a release's pull request into `main` with `gh pr merge --merge`, only after it has read every check of the pull request's head as passed**, **A job of the `check` or the `package` workflow that GitHub cancelled because no hosted runner took it is run again by the repository** and **A case that fails under load or on the hosted runner and passes alone gets an issue that finds its cause** | What the release's pull request owes when its hosted run fails (*Scope* item 4, the paragraph `## Rule changes` adds) stands on these three bullets and restates none of them. Each holds as it stands: G13 and G18. |
| `CLAUDE.md` *Framing and research*, the rule that opens **Each framer's spawn prompt asks it to name, before it frames a fix of a symptom, what produces that symptom** | G1 names the producer. It stands outside the repository, and the issue asks to change what the repository decides, the count of macOS jobs a pull request asks for. |
| `CLAUDE.md` *Work items across sessions and machines*, the rule that opens **A unit of work stays small enough to finish, check and merge before what it stands on moves** | The two phases, and the cut between them that `frame/plan.md` *Phases* states. |

| G | Fact | Label | Command or file |
|---|---|---|---|
| G1 | What produces the symptom is GitHub's hosted macOS arm64 capacity, which the repository does not run. In the first attempt of run 49645970958 (PR #1331), `app`, `unit (1)`, `unit (2)` and `unit (3)` concluded `cancelled` with no runner and no step, and `app`'s annotations read "The job was not acquired by Runner of type hosted even after multiple attempts" and "Due to capacity constraints, jobs targeting macOS arm64 runners may experience longer queue times." | executed | `gh api repos/{owner}/{repo}/actions/runs/49645970958/attempts/1/jobs`, then `gh api repos/{owner}/{repo}/check-runs/152905633221/annotations` |
| G2 | `.github/workflows/check.yml` runs `unit` (three shards) and `app` on `macos-latest` where `changes` printed `suite`, `slowdowns` after them on `ubuntu-latest`, and the step `deal the shards by the times of an earlier run` of `changes` where the decision is `suite`. The job `check` needs `changes`, `unit` and `app`, and succeeds on `success suite success success` and `success documents skipped skipped` alone. The workflow already reads the pull request's base as `github.base_ref`. | read | `.github/workflows/check.yml` |
| G3 | No ruleset of the repository requires a status check: the ruleset of `main` and the ruleset of `release/*` each hold one rule, `pull_request`, and `main` has no branch protection. So what reads `check`'s result is `agentic pr-wait`, the daemon's read of a pull request's checks, and a person. | executed | `gh api repos/{owner}/{repo}/rulesets/<id>` for each id that `gh api repos/{owner}/{repo}/rulesets` lists, and `gh api repos/{owner}/{repo}/branches/main/protection`, which answered 404 |
| G4 | A run of `check` whose `unit`, `app` and `slowdowns` were skipped concludes `success`: run 48891265971, a documents-only change, listed `changes=success check=success app=skipped unit=skipped slowdowns=skipped` and concluded `success`. | executed | `gh api repos/{owner}/{repo}/actions/runs/48891265971/jobs` and `gh api repos/{owner}/{repo}/actions/runs/48891265971` |
| G5 | `agentic pr-wait` exits 0 where its deciding read holds checks that passed or were skipped, and holds a check cancelled with no runner as pending only where `Rerun wait` is declared in `agentory/config.json`. This repository's `agentory/config.json` declares no `Rerun wait`. | read | the plugin's `skills/code-review/scripts/pr_wait.py` docstring and `lib/rerun_wait.py`; `agentory/config.json` |
| G6 | #918's branch reads a check as passed for the conclusions `SUCCESS`, `NEUTRAL` and `SKIPPED`, as it stood on 2026-12-16. | read | `git show origin/feat/918-merge-delegated-cleared-pull-request:apps/desktop/src/daemon/pull-request-checks.ts` |
| G7 | The finder of an earlier run reads a window of runs. `apps/desktop/scripts/shards.mjs` reads the newest 20 completed runs of `check` (`RUNS_READ`) for one whose jobs `unit (<n>)` each kept `test-times-unit-<n>-<attempt>`. `apps/desktop/scripts/slowdowns.mjs` reads the same 20 for up to `EARLIER_RUNS` (8) runs that kept any record, and compares a member only where `LEAST_EARLIER` (3) such records hold it. | read | `apps/desktop/scripts/shards.mjs`, `apps/desktop/scripts/slowdowns.mjs` |
| G8 | Of the 400 newest runs of `check` as listed on 2026-12-16, the runs of seven releases' pull requests into `main` (from `release/v0.3.3` to `release/v0.8.0`) stood 11, 59, 59, 143, 8, 17 and 28 runs apart, oldest first. Once only a pull request into `main` keeps records, a window of 20 runs holds the earlier release's run in three of those seven gaps, so the deal falls back to vitest's slices and `slowdowns` lists nothing on most release pull requests. This is the structural assumption phase 2 stands on. | executed | `gh run list --workflow=check.yml --limit 400 --json databaseId,headBranch,createdAt,status,conclusion,attempt`, read for the index of each run whose `headBranch` opens with `release/v` |
| G9 | A run of a merged pull request no longer names its pull request: runs 49617068492 (`release/v0.8.0`), 47987448349 and 47045726803 each list an empty `pull_requests`. So a finder cannot select the runs of pull requests into `main` by their base. | executed | `gh api repos/{owner}/{repo}/actions/runs/<id> --jq .pull_requests` |
| G10 | The repository's artifact list gives each artifact newest first with its `workflow_run.id` and `expired`, and filters by an exact `name`. On 2026-12-16 it held 701 artifacts, 84 of them named `test-times-unit-1-1`, the newest from runs 49670076318, 49665396962 and 49617068492 (`release/v0.8.0`). An artifact created 2026-12-15T23:22:28Z expires 2027-03-15T23:05:16Z, a retention of 90 days. | executed | `gh api 'repos/{owner}/{repo}/actions/artifacts?per_page=100'` and `gh api 'repos/{owner}/{repo}/actions/artifacts?name=test-times-unit-1-1&per_page=100'` |
| G11 | The check `inspection`'s job `records` runs `chain_check.py`, whose broad gate arm fails a declared work item whose newest run of the broad gate in `trail/gate.md` is not at HEAD, or after which a path of the gate's input changed. A pull request that declares no work item is not judged. | read | `.github/workflows/owlery-inspection.yml`; `pr-check/skills/code-review/scripts/chain_check.py`, the docstring's arm `broad gate` |
| G12 | Every pull request into `main` since #360 is a release's pull request from `release/v<version>`, except #557, a fix of a release's pin on 2026-12-01. | executed | `gh pr list --base main --state all --limit 30 --json number,headRefName,createdAt,mergedAt` |
| G13 | `rerun-unstarted.yml` reads each completed run of `check` and of `package`, and `package.yml` runs on `macos-latest`. So after this work it still has the release's pull request's macOS jobs, a draft's into `main`, and `package`'s to rerun. | read | `.github/workflows/rerun-unstarted.yml`, `.github/workflows/package.yml` |
| G14 | The daemon's code names no job of `check.yml`: the search finds no `unit`, `app`, `slowdowns` or `macos` as a job's name under `apps/desktop/src` or `apps/desktop/role-bundle`. | executed | `git grep -n -E` for `"(unit` or `app` or `slowdowns)"`, `unit \(` and `macos`, over `apps/desktop/src` and `apps/desktop/role-bundle` |
| G15 | The way `docs/testing.md` names to read a case on the hosted runner, a draft pull request into the branch the work item merges into, is how probe #1073 ran: a draft into `release/v0.6.0`. After this work such a draft runs no macOS job. | executed | `gh pr view 1073 --json baseRefName,isDraft,state,title` |
| G16 | The places that state which runs `check` makes, or lean on `check` running the suite on every pull request, are those the two searches printed in `docs/testing.md`, `docs/roadmap.md`, `CLAUDE.md`, `.github/` and the scripts. Each is named in a *Scope* item or an operation of `## Rule changes`, or holds as it stands for the reason G17 and G18 give. The searches are a sample (`frame/plan.md`, the `left to the build` row of further places). | executed | `git grep -n -i` for `hosted`, `macos job`, `macos-latest`, `on the runner`, `rerun-unstarted`, `each push`, `every push` and `every pull request` over `docs/*.md`, `CLAUDE.md`, `apps/desktop/role-bundle`, `scripts`, `apps/desktop/scripts`, `apps/desktop/src` and `.github`, the `.ko.md` editions left out; and `git grep -n` for `workflow=check` and `check.yml` |
| G17 | These places hold as they stand. `docs/testing.md` *The budget*, "or the file's shard in `check`": a shard exists only where `check` runs the suite. *The budget*, on the list of what ran slower than usual, "On the hosted runner the earlier records are the times artifacts of the newest earlier runs of `check`": phase 2 keeps it true. *The runs of a work item*, "so that a reader the listing misses fails before the inspection and not first on `check`": the release's pull request's `check` is still where such a reader fails first. *A document the suite reads*: the gate and `check` still skip the suite for documents alone. `CLAUDE.md` *Work items across sessions and machines* and *Review*: `check.yml` still starts from a pull request's events, and `changes` still prints the notice of the files a change grew on every pull request. | read | the files named |
| G18 | `docs/roadmap.md` *Releases and the tracker* holds as it stands. Its bullet on reruns names `check`'s `unit` and `app` jobs, which still run on a pull request into `main`. Its bullet on a case that fails on the hosted runner keeps each count of passes on the case's issue from hosted `app` jobs, which now come from the release's pull request and from drafts into `main` alone, so a count grows by about one job a release; this work changes no count. | read | `docs/roadmap.md` *Releases and the tracker* |
| G19 | `scripts/file-sizes.mjs` bounds the files under `apps/desktop/src` and `apps/desktop/test` at a guide of 800 lines and a limit of 1000. At `a02a28b3a` the files the work grows stand far under both: `apps/desktop/test/check-workflow.test.ts` 301, `apps/desktop/test/shards.test.ts` 189, `apps/desktop/test/slowdowns.test.ts` 351. `apps/desktop/scripts/` stands under no folder the bound reads. | executed | `wc -l` of each file; `GUIDE`, `LIMIT` and `FOLDERS` of `scripts/file-sizes.mjs` |
| G20 | The limits outside the repository that bound this work: GitHub runs at most five macOS jobs at once for the repository's plan, shared by every run that asks for one; an artifact is kept 90 days (G10); and the rate of calls GitHub allows the workflow's token bounds how many pages of the artifact list a finder may read. | read for the five jobs (`docs/testing.md` *`check` on GitHub*, and the case of `check-workflow.test.ts` that holds the count); executed for the retention (G10); `unverified` for the rate, which no read of this frame shows and which the builder of phase 2 reads from GitHub's documentation and states in its phase record | the files and commands named |

No policy index stands at `docs/README.md`, so each `file:` of `## Rule changes` is a document of `docs/` read directly.

## Scope

In:

1. **A pull request into a release branch runs no macOS job.** `.github/workflows/check.yml` runs the jobs `unit` and `app`, the job `slowdowns`, and the step `deal the shards by the times of an earlier run` of `changes`, only on a pull request whose base is `main` (H1). The header comment of `check.yml` says so, and says that the broad gate is the run of the suite for a pull request into a release branch. Rows A1, A2, A3 and A5.
2. **The job `check` passes a pull request into a release branch on the documents' leg alone.** Its one step succeeds and fails as H2 states. Row A4.
3. **The cases that read the workflow hold H1 and H2 from the tree's `check.yml`.** The case of `apps/desktop/test/check-workflow.test.ts` that holds `slowdowns` asserts its `if` as it reads at `a02a28b3a`, and changes with it, and holds H1 through the reader `apps/desktop/test/check-workflow-reader.ts`. The case of H2 stands in `apps/desktop/test/check-workflow-result.test.ts`, which runs the step of the job `check` under a shell through the same reader, because the layer `logic` refuses a process start in `check-workflow.test.ts`.
4. **The policy states the new runs.** The operations of `## Rule changes` that phase 1 writes: what `check` runs on each base, why, and the owner's words; that a draft into `main` is how a case is read on the runner; what the release's pull request owes when a job of its hosted run fails (row A6); and each sentence that said `check` runs the suite at each push.
5. **The deal and `slowdowns` find the earlier runs that kept records: cut to issue #1338 on 2026-12-16**, with rows A7, A8 and A9, the operation of `## Rule changes` on the deal's paragraph in both editions and the two rows of `## Removes`, so that this work's change of where the suite runs merges first. Until #1338 merges, the deal falls back to vitest's slices and `slowdowns` lists nothing where the earlier run stands past the window, and neither blocks a run.

Unchanged, and why:

- `.github/workflows/rerun-unstarted.yml` and `.github/scripts/rerun-unstarted.mjs`: the release's pull request, a draft into `main` and `package` still ask for macOS runners (G13). Row A10.
- `.github/workflows/owlery-inspection.yml`: its job `records` is what holds a work item's gate record at the head (G11), on every pull request.
- The count of shards, 3, and the case that holds the macOS jobs of one run at five or fewer: the release's pull request still asks for four macOS jobs against GitHub's five (G20).
- `docs/roadmap.md` (G18) and `CLAUDE.md` (G17).

Out, and why:

- **A Windows job.** Owlery is a macOS app, so a Windows job runs nothing of worth, and the owner left it out (`routing.md` *Why this way*).
- **Declaring `Rerun wait` in `agentory/config.json`**, so that `agentic pr-wait` holds a release pull request's job that no runner took for its rerun (G5). Its value is a number of seconds set from runs of `rerun-unstarted.yml`, which this work does not measure, and after this work only the release's pull request and a draft into `main` meet such a job. #1079 stays open for the daemon's wait.
- **A pull request into a release branch that declares no work item.** It owes no gate record (G11), and after this work no hosted run reads it either until the release's pull request. The owner's decision reads by the base alone, and the pull requests of this repository's releases declare a work item, the settle's aside, which changes documents and records.
- **The daemon's read of a pull request's checks** (#918): it reads a skipped job as passed (G6), so it needs no change here.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| A1. A code change into a release branch | Given a pull request into a branch other than `main` whose change holds a path that is no document. When `check` runs. Then `changes` runs the documents' leg and the notice of the files the change grew, its step that deals the shards is skipped, `unit`, `app` and `slowdowns` are skipped, and the job `check` succeeds where `changes` succeeded. No job of the run asks for a macOS runner. | A case reading the tree's `check.yml` (H1, H2); the orchestrator's draft of this branch into the release branch (`frame/plan.md` *Phases*, phase 1) |
| A2. A code change into `main` | Given a pull request into `main`, the release's or a draft's. When `check` runs. Then `changes` deals the shards, `unit` (three shards) and `app` run on `macos-latest`, `slowdowns` runs after them, and `check` succeeds only where `changes`, every shard of `unit` and `app` succeeded. | A case reading the tree's `check.yml` (H1, H2); the orchestrator's draft of this branch into `main` |
| A3. A change of documents alone, into either base | Given a pull request whose change `node scripts/gate.mjs --decide` reads as `documents`. Then `unit`, `app`, `slowdowns` and the deal are skipped and `check` succeeds where `changes` succeeded, as before this work. | A case reading the tree's `check.yml` (H2) |
| A4. The job `check` refuses what it should refuse | Given `changes` failed or was cancelled; or a pull request into `main` under `suite` whose shard of `unit` or whose `app` failed, was cancelled, or was skipped; or a pull request into a release branch under `suite` whose `unit` or `app` concluded other than `skipped`. Then the job `check` fails, and its line names `changes`'s result, the decision, the base, and `unit`'s and `app`'s results. | A case in `apps/desktop/test/check-workflow-result.test.ts` that runs the step of the job `check`, as the tree's `check.yml` holds it and `apps/desktop/test/check-workflow-reader.ts` reads it, under a shell with each combination of H2 |
| A5. A pull request opened before this work merged | Given a pull request into the release branch opened before this work merged. When an event of the pull request starts `check` after the merge, a push or a merge of the base among them. Then it runs no macOS job, since GitHub runs the workflow as the pull request's merge with its base holds it. A rerun of an attempt started before the merge runs that attempt's workflow, with its macOS jobs. | `unverified` until the first run of `check` on another pull request into the release branch after the merge, a later act the orchestrator reads (`frame/plan.md` *Phases*, phase 1) |
| A6. A job of the release's hosted run fails | Given the release's pull request into `main`, and a job of its `check` that failed. Then the release does not merge. A job no runner took is run again by `rerun-unstarted.yml`. A case that fails and passes when its job runs again gets an issue that keeps the case, and the release merges. A case that fails again takes a work item of its own into the release branch, which names what produces the failure, reads its fix on the hosted runner through a draft into `main`, and merges before the release; the release's pull request runs `check` again at that merge. | Review reads the rule (`## Rule changes`, the paragraph added to *`check` on GitHub*); the release's pull request after this work merges is the later act that first applies it, which the orchestrator takes |
| A10. A macOS job of the release's pull request that no runner took | Given a job of the release's `check` cancelled with no runner and no step. Then `rerun-unstarted.yml` reruns it as before this work. | The cases of `apps/desktop/test/rerun-unstarted.test.ts`, which this work does not change |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | In `.github/workflows/check.yml`, the jobs `unit` (each shard), `app` and `slowdowns`, and the step `deal the shards by the times of an earlier run` of `changes`, run exactly where `changes`'s output `decision` is `suite` and the pull request's base branch is `main`, and are skipped on every other pull request; `slowdowns` still runs whatever `unit` and `app` gave. The names of the jobs, of the step, and of the artifacts the jobs keep (`test-times-unit-<shard>-<attempt>`, `case-times-unit-<shard>-<attempt>`, `test-times-app-<attempt>`, `case-times-app-<attempt>`) stay as they are. | GitHub's runs; a person on the pull request; phase 2's finders, which match the artifacts by those names; the daemon's read of checks (G6) |
| H2 | The job `check` still needs `changes`, `unit` and `app`, does not wait for `slowdowns`, and concludes `success` exactly where `changes` succeeded and one of these holds: the decision is `documents` and `unit` and `app` were skipped; the decision is `suite`, the base is `main`, and `unit` and `app` succeeded; the decision is `suite`, the base is not `main`, and `unit` and `app` were skipped. Every other combination fails the job, and its line names `changes`'s result, the decision, the base, and `unit`'s and `app`'s results. | `agentic pr-wait`; the daemon's read of checks (#918); a person (G3) |

## Rule changes

- change
  file: docs/testing.md
  section: `check` on GitHub
  from: **`check` runs the documents' leg for every pull request, the suite in shards beside the built-app files for a code change, and reports one result.** `.github/workflows/check.yml` holds these jobs:
  to: **`check` runs the documents' leg for every pull request and reports one result, and it runs the suite, in shards beside the built-app files, for a code change into `main` alone; for a pull request into a release branch the run of the suite is its work item's broad gate on the owner's Mac.** A work item's first broad gate runs every test file (*The runs of a work item*), and the job `records` of the check `inspection` fails a work item whose gate record does not stand at its head, so a hosted run on a pull request into a release branch repeated a run the owner's Mac had made, and waited on GitHub's macOS capacity to make it: on 2026-12-15 the first attempt of `check` on #1331 lost all four of its macOS jobs, each cancelled with no runner after about 15 minutes (issue #1334). The release's pull request into `main` keeps the hosted run, the run of the suite on the slower machine with all of the release's work items merged together. The owner set this on 2026-12-16: "맥os가문제라면 어차피 브로드게이트로 로컬에서전체테스트하니까 리눅스 윈도우만 둘까?", then, on keeping the hosted run for the release's pull request alone, "그렇게하자". `.github/workflows/check.yml` holds these jobs:
- change
  file: docs/testing.ko.md
  section: GitHub의 `check`
  from: **`check`는 모든 PR에 문서 검사를 돌리고, 코드를 바꾼 변경에는 테스트 묶음을 샤드로 나눠 빌드한 앱 파일과 나란히 돌리며, 결과는 하나로 알립니다.** `.github/workflows/check.yml`에는 다음 작업이 있습니다.
  to: **`check`는 모든 PR에 문서 검사를 돌리고 결과를 하나로 알리며, 테스트 묶음은 `main`으로 향하는 코드 변경에만 샤드로 나눠 빌드한 앱 파일과 나란히 돌립니다. 릴리스 브랜치로 향하는 PR에서 테스트 묶음을 돌리는 실행은 그 작업이 소유자의 Mac에서 돌린 전체 검사입니다.** 작업의 첫 전체 검사는 테스트 파일을 모두 돌리고(*작업 하나가 거치는 실행*), `inspection` 검사의 `records` 작업은 전체 검사 기록이 머리 커밋에 서 있지 않은 작업을 실패시킵니다. 그래서 릴리스 브랜치로 향하는 PR의 호스팅 실행은 소유자의 Mac이 이미 한 실행을 되풀이했고, 그러려고 GitHub의 macOS 여력을 기다렸습니다. 2026-12-15에 #1331의 `check` 첫 시도는 macOS 작업 넷을 모두 잃었고, 각 작업은 러너 없이 15분쯤 뒤에 취소되었습니다(이슈 #1334). `main`으로 향하는 릴리스의 PR은 호스팅 실행을 그대로 둡니다. 릴리스의 작업이 모두 합쳐진 채로 더 느린 컴퓨터에서 테스트 묶음을 돌리는 실행이 그것입니다. 소유자가 2026-12-16에 이렇게 정했습니다. "맥os가문제라면 어차피 브로드게이트로 로컬에서전체테스트하니까 리눅스 윈도우만 둘까?" 그리고 호스팅 실행을 릴리스의 PR에만 두자는 제안에 "그렇게하자". `.github/workflows/check.yml`에는 다음 작업이 있습니다.
- change
  file: docs/testing.md
  section: `check` on GitHub
  from: | `unit`, one job for each shard | `macos-latest` | the install, Python 3.12 for the pull request check's cases, and the files `changes` dealt to the shard through `pnpm --filter @owlery/desktop run test:unit`, or `--shard=<n>/<count>` where `changes` read no records, with the typecheck before it in the first shard; each `unit` job and `app` keep their times record as an artifact | `changes` printed `suite` |
    | `app` | `macos-latest` | the install and `pnpm --filter @owlery/desktop run test:app` | `changes` printed `suite` |
    | `check` | `ubuntu-latest` | one step that succeeds where `changes` succeeded, and `unit` and `app` either both succeeded under `suite` or were both skipped under `documents` | always, after the others |
    | `slowdowns` | `ubuntu-latest` | `node apps/desktop/scripts/slowdowns.mjs`, which reads the times records of this run's `unit` shards and `app` and of the newest earlier runs, and writes to the job's summary each file and case that ran slower than its usual time by more than the hosted runner's share (*The budget*); its steps fail nothing, so the job fails only where checking out or setting up Node fails | `changes` printed `suite`, after `unit` and `app`, whatever they gave |
  to: | `unit`, one job for each shard | `macos-latest` | the install, Python 3.12 for the pull request check's cases, and the files `changes` dealt to the shard through `pnpm --filter @owlery/desktop run test:unit`, or `--shard=<n>/<count>` where `changes` read no records, with the typecheck before it in the first shard; each `unit` job and `app` keep their times record as an artifact | `changes` printed `suite` and the pull request's base is `main` |
    check: apps/desktop/test/check-workflow.test.ts apps/desktop/test/check-workflow-result.test.ts
    | `app` | `macos-latest` | the install and `pnpm --filter @owlery/desktop run test:app` | `changes` printed `suite` and the pull request's base is `main` |
    | `check` | `ubuntu-latest` | one step that succeeds where `changes` succeeded, and `unit` and `app` either both succeeded under `suite` into `main`, or were both skipped under `documents` or under `suite` into a release branch | always, after the others |
    | `slowdowns` | `ubuntu-latest` | `node apps/desktop/scripts/slowdowns.mjs`, which reads the times records of this run's `unit` shards and `app` and of the newest earlier runs, and writes to the job's summary each file and case that ran slower than its usual time by more than the hosted runner's share (*The budget*); its steps fail nothing, so the job fails only where checking out or setting up Node fails | `changes` printed `suite` and the pull request's base is `main`, after `unit` and `app`, whatever they gave |
- change
  file: docs/testing.ko.md
  section: GitHub의 `check`
  from: | `unit`, 샤드마다 작업 하나 | `macos-latest` | 설치, PR 검사의 테스트를 위한 Python 3.12, `changes`가 그 샤드에 나눈 파일을 `pnpm --filter @owlery/desktop run test:unit`으로, 또는 `changes`가 기록을 읽지 못했을 때 `--shard=<n>/<count>`로 돌리는 것, 그리고 첫 샤드에서는 그 앞의 타입 검사. `unit` 작업과 `app`은 저마다 시간 기록을 아티팩트로 남깁니다 | `changes`가 `suite`를 찍었을 때 |
    | `app` | `macos-latest` | 설치와 `pnpm --filter @owlery/desktop run test:app` | `changes`가 `suite`를 찍었을 때 |
    | `check` | `ubuntu-latest` | `changes`가 성공했고, `unit`과 `app`이 `suite` 아래에서 둘 다 성공했거나 `documents` 아래에서 둘 다 건너뛰었을 때 성공하는 단계 하나 | 늘, 다른 작업들 뒤에 |
    | `slowdowns` | `ubuntu-latest` | 이 실행의 `unit` 샤드와 `app`, 그리고 가장 새로운 앞선 실행들의 시간 기록을 읽어 평소 시간보다 호스팅 러너의 몫 이상 느려진 파일과 테스트를 작업 요약에 적는 `node apps/desktop/scripts/slowdowns.mjs`(*예산*). 그 단계들은 아무것도 실패시키지 않으므로, 체크아웃이나 Node 설정이 실패할 때에만 이 작업이 실패합니다 | `changes`가 `suite`를 찍었을 때, `unit`과 `app`이 무엇을 냈든 그 뒤에 |
  to: | `unit`, 샤드마다 작업 하나 | `macos-latest` | 설치, PR 검사의 테스트를 위한 Python 3.12, `changes`가 그 샤드에 나눈 파일을 `pnpm --filter @owlery/desktop run test:unit`으로, 또는 `changes`가 기록을 읽지 못했을 때 `--shard=<n>/<count>`로 돌리는 것, 그리고 첫 샤드에서는 그 앞의 타입 검사. `unit` 작업과 `app`은 저마다 시간 기록을 아티팩트로 남깁니다 | `changes`가 `suite`를 찍었고 PR의 기준 브랜치가 `main`일 때 |
    check: apps/desktop/test/check-workflow.test.ts apps/desktop/test/check-workflow-result.test.ts
    | `app` | `macos-latest` | 설치와 `pnpm --filter @owlery/desktop run test:app` | `changes`가 `suite`를 찍었고 PR의 기준 브랜치가 `main`일 때 |
    | `check` | `ubuntu-latest` | `changes`가 성공했고, `unit`과 `app`이 `main`으로 향하는 `suite` 아래에서 둘 다 성공했거나, `documents` 아래에서 또는 릴리스 브랜치로 향하는 `suite` 아래에서 둘 다 건너뛰었을 때 성공하는 단계 하나 | 늘, 다른 작업들 뒤에 |
    | `slowdowns` | `ubuntu-latest` | 이 실행의 `unit` 샤드와 `app`, 그리고 가장 새로운 앞선 실행들의 시간 기록을 읽어 평소 시간보다 호스팅 러너의 몫 이상 느려진 파일과 테스트를 작업 요약에 적는 `node apps/desktop/scripts/slowdowns.mjs`(*예산*). 그 단계들은 아무것도 실패시키지 않으므로, 체크아웃이나 Node 설정이 실패할 때에만 이 작업이 실패합니다 | `changes`가 `suite`를 찍었고 PR의 기준 브랜치가 `main`일 때, `unit`과 `app`이 무엇을 냈든 그 뒤에 |
- change
  file: docs/testing.md
  section: `check` on GitHub
  from: The shards share those five jobs with every other pull request's run of `check`, so a count that fills them makes the next run wait for a runner.
  to: The shards share those five jobs with every other run that asks for a macOS runner, a run of `check` on another pull request into `main` and a run of `package` among them, so a count that fills them makes the next such run wait for a runner.
- change
  file: docs/testing.ko.md
  section: GitHub의 `check`
  from: 샤드는 그 다섯 자리를 다른 PR의 `check` 실행과 함께 쓰므로, 자리를 다 채우는 수는 다음 실행이 러너를 기다리게 합니다.
  to: 샤드는 그 다섯 자리를 macOS 러너를 쓰는 다른 실행과 함께 씁니다. `main`으로 향하는 다른 PR의 `check` 실행과 `package` 실행이 그런 실행입니다. 그래서 자리를 다 채우는 수는 다음 실행이 러너를 기다리게 합니다.
- change
  file: docs/testing.md
  section: `check` on GitHub
  from: **Each macOS job is a job of its own, so `rerun-unstarted.yml` reruns a shard or `app` that no runner took, as it reruns any job.** A documents-only pull request needs no macOS runner, and its `check` still reports, so a pull request that waits on `check` never waits on a job that does not run. The suite's jobs run on macOS, the one platform the app is built for.
  to: **A pull request into a release branch, and a pull request of documents alone, asks for no macOS runner and still has its `check` report, and each macOS job of a pull request into `main` is a job of its own, so `rerun-unstarted.yml` reruns a shard or `app` that no runner took, as it reruns any job.** A pull request that waits on `check` never waits on a job that does not run. The suite's jobs run on macOS, the one platform the app is built for.
    check: apps/desktop/test/check-workflow.test.ts apps/desktop/test/check-workflow-result.test.ts
- change
  file: docs/testing.ko.md
  section: GitHub의 `check`
  from: **macOS 작업은 저마다 따로 된 작업이므로, `rerun-unstarted.yml`은 러너가 맡지 않은 샤드나 `app`을 다른 작업처럼 다시 돌립니다.** 문서만 바꾼 PR은 macOS 러너가 필요 없고, 그래도 `check`는 결과를 알리므로, `check`를 기다리는 PR이 돌지 않는 작업을 기다리는 일은 없습니다. 테스트 묶음의 작업은 앱을 빌드하는 유일한 플랫폼인 macOS에서 돕니다.
  to: **릴리스 브랜치로 향하는 PR과 문서만 바꾼 PR은 macOS 러너를 쓰지 않고도 `check`가 결과를 알리며, `main`으로 향하는 PR의 macOS 작업은 저마다 따로 된 작업이므로, `rerun-unstarted.yml`은 러너가 맡지 않은 샤드나 `app`을 다른 작업처럼 다시 돌립니다.** `check`를 기다리는 PR이 돌지 않는 작업을 기다리는 일은 없습니다. 테스트 묶음의 작업은 앱을 빌드하는 유일한 플랫폼인 macOS에서 돕니다.
    check: apps/desktop/test/check-workflow.test.ts apps/desktop/test/check-workflow-result.test.ts
- change
  file: docs/testing.md
  section: `check` on GitHub
  from: `check` is the one run on the runner, and it starts once the pull request opens, after the inspection, so a case that holds on the Mac alone sends its work item back to a review round, the broad gate and the inspector.
  to: The suite runs on the runner only in `check` of a pull request into `main`, and the release's pull request runs it after every work item of the release has merged, so a case that holds on the Mac alone holds the whole release, as the paragraph that opens **A job that fails in the hosted run of the release's pull request into `main` holds the release** states.
- change
  file: docs/testing.ko.md
  section: GitHub의 `check`
  from: 러너에서 도는 실행은 `check` 하나이고, 그것은 PR이 열린 뒤, 곧 검수 뒤에 시작합니다. 그래서 Mac에서만 성립하는 테스트는 그 작업을 리뷰 회차와 전체 검사와 검수자에게 되돌려 보냅니다.
  to: 테스트 묶음이 러너에서 도는 것은 `main`으로 향하는 PR의 `check`뿐이고, 릴리스의 PR은 릴리스의 작업이 모두 합쳐진 뒤에 그것을 돌립니다. 그래서 Mac에서만 성립하는 테스트는 릴리스 전체를 붙잡습니다. **`main`으로 향하는 릴리스의 PR의 호스팅 실행에서 작업이 실패하면**으로 시작하는 문단이 그 경우를 밝힙니다.
- change
  file: docs/testing.md
  section: `check` on GitHub
  from: **A case that fails on GitHub's runner and passes on the owner's Mac is read on the runner before the inspection, through a draft pull request into the branch its work item merges into, which the orchestrator opens and whose `app` job it runs again.** `check.yml` starts from a pull request's events alone, and a draft starts it, so a draft is how a work item's head runs on the runner before its pull request is ready.
  to: **A case that fails on GitHub's runner and passes on the owner's Mac is read on the runner before the inspection, through a draft pull request into `main` from the branch of the work item that takes the case, which the orchestrator opens, whose `app` job it runs again, and which it closes unmerged.** `check.yml` starts from a pull request's events alone, a draft starts it, and only a pull request into `main` runs the suite there, so a draft into `main` is how a work item's head runs on the runner before its pull request is ready.
- change
  file: docs/testing.ko.md
  section: GitHub의 `check`
  from: **GitHub의 러너에서 실패하고 소유자의 Mac에서는 통과하는 테스트는 검수 전에 러너에서 읽습니다. 작업이 합쳐질 브랜치로 향하는 초안 PR을 orchestrator가 열고, 그 PR의 `app` 작업을 다시 돌립니다.** `check.yml`은 PR의 이벤트로만 시작하고 초안도 그것을 시작하므로, 작업의 머리 커밋이 PR이 준비되기 전에 러너에서 도는 길은 초안입니다.
  to: **GitHub의 러너에서 실패하고 소유자의 Mac에서는 통과하는 테스트는 검수 전에 러너에서 읽습니다. 그 테스트를 맡은 작업의 브랜치에서 `main`으로 향하는 초안 PR을 orchestrator가 열고, 그 PR의 `app` 작업을 다시 돌리며, 병합하지 않고 닫습니다.** `check.yml`은 PR의 이벤트로만 시작하고, 초안도 그것을 시작하며, 테스트 묶음은 `main`으로 향하는 PR에서만 러너에서 돕니다. 그래서 작업의 머리 커밋이 PR이 준비되기 전에 러너에서 도는 길은 `main`으로 향하는 초안입니다.
- change
  file: docs/testing.md
  section: `check` on GitHub
  from: The draft becomes the work item's pull request at the inspection.
  to: At the inspection the orchestrator closes the draft unmerged, and the work item's pull request opens into the release branch.
- change
  file: docs/testing.ko.md
  section: GitHub의 `check`
  from: 초안은 검수 때 그 작업의 PR이 됩니다.
  to: 검수 때 orchestrator는 초안을 병합하지 않고 닫고, 작업의 PR은 릴리스 브랜치로 향해 열립니다.
- add
  file: docs/testing.md
  section: `check` on GitHub
  to: **A job that fails in the hosted run of the release's pull request into `main` holds the release until the release branch answers the failure.** Each work item's broad gate ran the suite on the owner's Mac, so a case that fails there holds on the Mac alone, or fails on work items that no gate ran together. A job no runner took is run again by `rerun-unstarted.yml`, as [docs/roadmap.md *Releases and the tracker*](roadmap.md#releases-and-the-tracker) states. A case that fails and then passes when its job runs again gets an issue that keeps the case, as the same section states, and the release merges. A case that fails again in its job's next run takes a work item of its own into the release branch, whose frame names what produces the failure, whose fix is read on the runner through a draft into `main` (the paragraph that opens **A case that fails on GitHub's runner and passes on the owner's Mac is read on the runner before the inspection**), and which merges before the release does. The release's pull request runs `check` again at that merge. Until issue #1334 every pull request ran the suite on the hosted runner, and a work item's own pull request, not the release's, was where such a case first failed.
- add
  file: docs/testing.ko.md
  section: GitHub의 `check`
  to: **`main`으로 향하는 릴리스의 PR의 호스팅 실행에서 작업이 실패하면, 릴리스 브랜치가 그 실패에 답할 때까지 릴리스는 멈춥니다.** 작업마다 전체 검사가 소유자의 Mac에서 테스트 묶음을 돌렸으므로, 거기서 실패하는 테스트는 Mac에서만 성립하거나, 어느 전체 검사도 함께 돌리지 않은 작업들 위에서 실패하는 것입니다. 러너가 맡지 않은 작업은 [docs/roadmap.ko.md *릴리스와 트래커*](roadmap.ko.md#릴리스와-트래커)가 밝히는 대로 `rerun-unstarted.yml`이 다시 돌립니다. 실패했다가 그 작업을 다시 돌려 통과한 테스트는 같은 절이 밝히는 대로 테스트를 남겨 두는 이슈를 받고, 릴리스는 병합됩니다. 그 작업의 다음 실행에서도 실패한 테스트는 릴리스 브랜치로 향하는 따로 된 작업을 받습니다. 그 작업의 frame은 실패를 낳는 것을 밝히고, 그 고침은 `main`으로 향하는 초안으로 러너에서 읽으며(**GitHub의 러너에서 실패하고 소유자의 Mac에서는 통과하는 테스트는 검수 전에 러너에서 읽습니다**로 시작하는 문단), 그 작업은 릴리스보다 먼저 병합됩니다. 릴리스의 PR은 그 병합에서 `check`를 다시 돌립니다. 이슈 #1334 전에는 모든 PR이 호스팅 러너에서 테스트 묶음을 돌렸고, 그런 테스트가 처음 실패한 곳은 릴리스의 PR이 아니라 작업 자신의 PR이었습니다.
- change
  file: docs/testing.md
  section: The budget
  from: | `check` for a code change, from its first job's start to its last job's end | 6 min 30 s |
    | `check` for a documents-only change | 1 min |
  to: | `check` for a code change into `main`, from its first job's start to its last job's end | 6 min 30 s |
    | `check` for a documents-only change, and for any change into a release branch | 1 min |
- change
  file: docs/testing.ko.md
  section: 예산
  from: | 코드를 바꾼 변경의 `check`, 첫 작업(job)의 시작부터 마지막 작업의 끝까지 | 6분 30초 |
    | 문서만 바꾼 변경의 `check` | 1분 |
  to: | `main`으로 향하는 코드 변경의 `check`, 첫 작업(job)의 시작부터 마지막 작업의 끝까지 | 6분 30초 |
    | 문서만 바꾼 변경의 `check`, 그리고 릴리스 브랜치로 향하는 모든 변경의 `check` | 1분 |
- change
  file: docs/testing.md
  section: How a run is measured
  from: and at least three attempts of `check` on the hosted runner at the same commit, whose records join the records the release's earlier hosted runs kept (*`check` on GitHub*).
  to: and at least three attempts of `check` on the hosted runner at the same commit, through a draft pull request into `main`, whose records join the records earlier hosted runs kept (*`check` on GitHub*).
- change
  file: docs/testing.ko.md
  section: 실행을 재는 법
  from: 같은 커밋에서 호스팅 러너의 `check`를 적어도 세 번 시도하여, 그 기록을 릴리스의 앞선 호스팅 실행들이 남긴 기록에 더합니다(*GitHub의 `check`*).
  to: 같은 커밋에서 `main`으로 향하는 초안 PR로 호스팅 러너의 `check`를 적어도 세 번 시도하여, 그 기록을 앞선 호스팅 실행들이 남긴 기록에 더합니다(*GitHub의 `check`*).
- change
  file: docs/testing.md
  section: The runs of a work item
  from: **A work item runs the whole suite in two places: its first broad gate, after the review rounds settle, and `check`, at each push to its pull request. Each later broad gate runs the test files that read the change since the gate before it.**
  to: **A work item's whole suite runs in two places: its first broad gate, after the review rounds settle, and `check` of the release's pull request into `main`, on the hosted runner. Each later broad gate runs the test files that read the change since the gate before it.**
- change
  file: docs/testing.ko.md
  section: 작업 하나가 거치는 실행
  from: **작업 하나는 테스트 묶음 전체를 두 자리에서 돌립니다. 리뷰 회차가 가라앉은 뒤 첫 전체 검사로 한 번, 그리고 PR에 올릴 때마다 `check`로 돌립니다. 그 뒤의 전체 검사는 앞선 전체 검사 뒤의 변경을 읽는 테스트 파일을 돌립니다.**
  to: **작업 하나의 테스트 묶음 전체는 두 자리에서 돕니다. 리뷰 회차가 가라앉은 뒤 첫 전체 검사에서 한 번, 그리고 `main`으로 향하는 릴리스의 PR의 `check`에서 호스팅 러너로 돕니다. 그 뒤의 전체 검사는 앞선 전체 검사 뒤의 변경을 읽는 테스트 파일을 돌립니다.**
- change
  file: docs/testing.md
  section: The runs of a work item
  from: `check` runs every file at each push, and `node scripts/gate.mjs --decide --base <ref>` still prints for it whether a change holds documents alone.
  to: `check` runs every file at each push of a pull request into `main`, and `node scripts/gate.mjs --decide --base <ref>` still prints for it whether a change holds documents alone.
- change
  file: docs/testing.ko.md
  section: 작업 하나가 거치는 실행
  from: `check`는 PR에 푸시할 때마다 모든 파일을 돌리고, `node scripts/gate.mjs --decide --base <ref>`는 지금처럼 변경이 문서뿐인지를 `check`에 알려 줍니다.
  to: `check`는 `main`으로 향하는 PR에 푸시할 때마다 모든 파일을 돌리고, `node scripts/gate.mjs --decide --base <ref>`는 지금처럼 변경이 문서뿐인지를 `check`에 알려 줍니다.
- change
  file: docs/testing.md
  section: The runs of a work item
  from: `check` runs every file on the hosted runner at each push of a pull request, which is the slower machine those runs stood in for.
  to: `check` runs every file on the hosted runner at each push of a pull request into `main`, the release's among them, which is the slower machine those runs stood in for.
- change
  file: docs/testing.ko.md
  section: 작업 하나가 거치는 실행
  from: `check`는 PR에 푸시할 때마다 호스팅 러너에서 모든 파일을 돌리고, 그 러너가 바로 느린 실행이 흉내 내던 더 느린 컴퓨터입니다.
  to: `check`는 릴리스의 PR을 비롯해 `main`으로 향하는 PR에 푸시할 때마다 호스팅 러너에서 모든 파일을 돌리고, 그 러너가 바로 느린 실행이 흉내 내던 더 느린 컴퓨터입니다.

## Removes

This work removes nothing; the two windows it would have removed are #1338's.

The work adds no mechanism, no gate, check, hook, rule grammar, label or mark: it narrows where `check` runs the suite, so nothing is owed in return.

## What the daemon could do beyond the issue

The daemon sees every work item's gate record, every check result and every hosted run of the machine's repositories. Past this issue it could:

- **Name the work item a failure of the release's hosted run points at.** For the case that failed, it could list the release's merged work items whose change the test file reads (`Tests reading paths`), so the work item that row A6 asks for starts from a named suspect.
- **Keep the hosted times records itself.** It already sees each run of `check` end, so it could keep the records of the runs into `main` and hand the deal and `slowdowns` a list that no window of runs and no artifact retention bounds.
- **Hold its wait on the release's pull request across a job no runner took**, as #1079 asks of it, now that only that pull request and a draft into `main` meet one.
- **Open and close the draft into `main`** that reads a case on the hosted runner, and count the case's passes on its issue, which the orchestrator does by hand today (G18).

Framed 2026-12-16 by framer, before the build.
