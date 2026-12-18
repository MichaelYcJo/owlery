# Design: a wait on a pull request's checks ends at a job no runner took (#1079)

## Grounding

The tree as read at `d0c815568`.

| Policy clause | What it fixes for this work |
|---|---|
| `CLAUDE.md` *Framing and research*, the bullet that opens **Each framer's spawn prompt asks it to name, before it frames a fix of a symptom, what produces that symptom** | G1 and G3 name what produces the symptom before *Scope* frames a fix. G1 places the cancellation outside the repository, so the daemon's reading of it is framed (*Scope* items 4 to 7). G3 places the missing rerun inside the repository, so the command's change is framed too (*Scope* items 1 to 3). |
| `CLAUDE.md` *Framing and research*, the bullet that opens **A framer that sets a number in a frame from runs names the limits outside the repository that bound it** | The ten minutes of *Scope* item 5 stand on G6, and G6 names the limits outside the repository that bound them. |
| `CLAUDE.md` *Framing and research*, the bullet that opens **A defect or cost that a work item's run shows in the method is filed as an Owlery issue for its daemon** | The plugin's own wait command is out of scope (*Scope*, out), and its lesson goes to a follow-up draft for the orchestrator to file. |
| `docs/roadmap.md` *Releases and the tracker*, the bullet that opens **A job of the `check` or the `package` workflow that GitHub cancelled because no hosted runner took it is run again by the repository** | It says the workflow reruns no job that ran. *Scope* item 1 runs one again where two or more jobs to rerun stand in one attempt, so the rule changes (`## Rule changes`, items 1 to 4). |
| `docs/roadmap.md` *Releases and the tracker*, the bullet that opens **The orchestrator merges a release's pull request into `main` with `gh pr merge --merge`** | The orchestrator's own merge still reads every check as passed. The work changes the daemon's reading and not that rule. |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the paragraph that opens **After a cleared inspection the daemon pushes the commit it read as the branch's head** | It lists what the daemon reads through `gh` and says what the work item's line shows of the checks. *Scope* items 4 and 5 add a read and a reading, so the paragraph changes (`## Rule changes`, items 5 to 10). |
| `docs/architecture.md` *Overall layout* | The reading of a job no runner took is a new subject, so it stands in a module of its own (*Scope* item 4). A file passes 1,000 lines only where `scripts/file-sizes.mjs` lists it (G7). |
| `docs/testing.md` *The layers* | The new module's case is of the `logic` layer, a call on values. The wiring through `gh` is held where the existing cases of the pull request's read hold it. |
| `docs/testing.md` *`check` on GitHub* | Only a pull request into `main` asks for a macOS runner (G8), so the symptom arises at a release's pull request into `main` and at a run of `package`. |

**G1. What produces the cancellation: GitHub's hosted macOS capacity, outside the repository** (executed). Each job no runner took that was read carries two annotations, `The job was not acquired by Runner of type hosted even after multiple attempts` and `Due to capacity constraints, jobs targeting macOS arm64 runners may experience longer queue times.` The command was `gh api repos/MichaelYcJo/owlery/check-runs/<id>/annotations` for jobs 152663064031 and 152681240318 of run 49578268084, on 2026-12-18. A count of this repository's macOS jobs that held a runner while those jobs waited on 2026-12-15, from every attempt of the nine runs of `check` created from 13:00 to 17:00 UTC, gave 0 at 15:40 and 15:45 and 1 at 15:50. The jobs app, unit (1) and unit (3) of that run waited from 15:38:14 and were cancelled at 15:53:16. So this repository's own runs held at most one of the five macOS jobs an account runs at once, and no run of the repository's adds to the cancellation. The issue's sentence that the chance rises with several pull requests at once is not borne out by these runs. Whether jobs of the owner's other repositories held runners then was not read, and nobody answers it, since no change of this repository's would follow from it.

**G2. What produces the wait's end in the daemon: its reading of a check run** (read). `apps/desktop/src/daemon/pull-request-checks.ts` reads a completed check run as passed, neutral or skipped for `SUCCESS`, `NEUTRAL` and `SKIPPED`, and as failed for every other conclusion, `CANCELLED` among them. A failed check makes the pull request's one state `failed`, which outranks `pending`. On that state the work item's line reads "waiting" on a check (`apps/desktop/src/shared/line-state.ts`), the daemon stores a failed-check event that the window notifies and offers to hand to the crafter (`apps/desktop/src/daemon/check-failures.ts`), the watch's merge and the release's close each hold on the sentence that the check failed (`apps/desktop/src/daemon/chain/pull-request.ts`, `apps/desktop/src/daemon/release-close.ts`), and the watch reads the pull request again only after 5 minutes in place of 30 seconds (`apps/desktop/src/daemon/github.ts`, `apps/desktop/src/daemon/daemon-pull-request.ts`). Every read of a pull request's checks goes through one function of `apps/desktop/src/daemon/github.ts`, which the watch, the merge press, the sending of a head and the release's close call (executed: `grep -rln` of its name under `apps/desktop/src` at `d0c815568`). This is what the issue asks to change for the daemon.

**G3. What produces the missing rerun: the command reruns one job at a time, and a job carried into a later attempt is never owed** (executed). `.github/scripts/rerun-unstarted.mjs` asks GitHub to rerun each owed job with a call of its own. GitHub refused the second call with `The workflow run containing this job is already running (HTTP 403)`, and the command ended at 1, in runs 49564258767, 49583481973, 49608923666, 49621463868 and 49649101492 of 2026-12-15 and run 50118695559 of 2026-12-17 (read with `gh run view <run> --log`). The jobs left unrun are carried into the next attempt with conclusion `cancelled`, no step, `runner_id` null where the command asks for 0, and no annotation (`gh api .../actions/runs/<run>/attempts/<n>/jobs` and `gh api .../check-runs/152681245005/annotations`). So the command never reruns them. In release 0.10.1's pull request, run 50115435693, the jobs unit (1) and unit (2) of attempt 1 stood unrun through attempts 2 to 5 while the command reran app alone, and attempts 5 to 7 reached the command's ceiling. The issue's comment of 2026-12-15 reports the same: the command did not take them, and a hand rerun with `--failed` passed.

**G4. A rerun of a run's failed jobs runs again every job of the attempt that failed or was cancelled, with the jobs that need them** (executed, and read). Attempt 4 of run 49578268084 created fresh jobs for unit (1), unit (3) and app, where attempt 3 held the first two cancelled and app concluded `failure` after it ran. Attempt 6 of run 50115435693 created fresh jobs for app, unit (1) and unit (2), all cancelled in attempt 5. The issue's comment says such reruns were made by hand with `gh run rerun <id> --failed`, which `gh run rerun --help` describes as "Rerun only failed jobs, including dependencies" (executed). Who started those two attempts was not read; it is `unverified`, and nobody answers it, since the jobs each attempt created are what the design stands on.

**G5. What the daemon can read of a cancelled check run** (executed). `gh pr view <n> --json statusCheckRollup` lists, of each check of a commit, the newest check run alone, with its `startedAt`, its `completedAt` and its `detailsUrl`, which ends in `/actions/runs/<run>/job/<job>` for a job of GitHub's Actions (read on #1472 and #1328 on 2026-12-18). GitHub's GraphQL schema gives a check run its `annotations` and its `steps` (a query naming both on the commit of #1328's head answered with no error), and the REST path `check-runs/<id>/annotations` gives the same messages (G1). The rollup gives no annotation, so a cancelled check run's annotations take a call of `gh` of their own.

**G6. How soon this repository's rerun begins, and the limits outside the repository that bound it** (executed). For each of the seven reruns the command started that G3 read, the first job of the new attempt was created 16 to 32 seconds after the last job of the attempt before it ended: run 49560659420 attempt 2 (18 s), run 49578268084 attempts 2 and 3 (24 s and 32 s), and run 50115435693 attempts 2 to 5 (17 s, 21 s, 16 s and 17 s), read with `gh api .../attempts/<n>/jobs` on 2026-12-18. Outside the repository, the delay is bounded by GitHub's delivery of the `workflow_run` event, by the wait of the command's job for a hosted `ubuntu-latest` runner, and by that job's own `timeout-minutes: 5` in `.github/workflows/rerun-unstarted.yml`. The daemon measures the time against the clock of the person's Mac, which can stand apart from GitHub's. None of these was measured beyond the seven reruns, and nobody answers them before a release's pull request meets them.

**G7. The files the work grows, against the bound of `scripts/file-sizes.mjs`** (executed: `wc -l` at `d0c815568`). The guide is 800 lines and the limit 1,000. `apps/desktop/src/daemon/github.ts` stands at 790 and `apps/desktop/src/daemon/pull-request-checks.ts` at 173. `.github/scripts/rerun-unstarted.mjs` stands at 175 and `apps/desktop/test/rerun-unstarted.test.ts` at 420; the first is outside the folders the bound holds for.

**G8. Where a macOS job runs** (read). `.github/workflows/check.yml` runs the jobs `unit` and `app` on `macos-latest` only for a pull request into `main` (issue #1334), and `rerun-unstarted.yml` starts from its copy on the default branch. A pull request into a release branch asks for no macOS runner.

**G9. The places that state what the command reruns** (executed: `git grep -n -i -E 'not acquired by Runner|reruns no (other )?job|no job that ran|rerun-failed-jobs|runs again by the repository|job no runner took|no runner took' d0c815568 -- ':!agentory/threads'`). Each line it printed is accounted for. The header of `.github/scripts/rerun-unstarted.mjs` and the header of `.github/workflows/rerun-unstarted.yml` say the command reruns no other job that ran, and *Scope* item 2 rewrites them. `docs/roadmap.md` and `docs/roadmap.ko.md` *Releases and the tracker* change by `## Rule changes`. The lines of `.github/workflows/check.yml`, `docs/testing.md`, `apps/desktop/test/head-runs.test.ts` and the fixture of `apps/desktop/test/fixtures/rerun-unstarted/` say that a job no runner took is run again, which still holds. The lines of `apps/desktop/test/rerun-unstarted.test.ts` are the command's cases, which *Scope* item 3 names.

## Scope

In:

1. `.github/scripts/rerun-unstarted.mjs`, which decides which jobs of an attempt to rerun, keeps that decision, its ceiling, its read of the branch and its refusal of another repository's pull request. Where the jobs it owes in one attempt number one, it asks GitHub to rerun that job, as it does at `d0c815568`. Where they number two or more, it asks GitHub once to rerun the run's failed jobs, so that every job owed runs in the next attempt (S9). Its output names each job owed, and each other job of the attempt that failed or was cancelled and that the call runs again beside them (S10).
2. The header of `.github/scripts/rerun-unstarted.mjs` and the header of `.github/workflows/rerun-unstarted.yml` say what item 1 decides, in place of "no other job" (G9).
3. `apps/desktop/test/rerun-unstarted.test.ts` holds S9, S10 and S11. Its case that opens "is rerun beside a job no runner took in the same attempt" asserts two calls that GitHub refuses the second of (G3), and it is rewritten to the one call of S9.
4. A new module, `apps/desktop/src/daemon/unplaced-checks.ts`, answers for one subject: which checks of a pull request's head read as running because GitHub cancelled a job for want of a runner, and until when (S1 to S6, H1). Its case, `apps/desktop/test/unplaced-checks.test.ts`, is of the `logic` layer.
5. A job no runner took, and each check of its workflow run that failed, read as running for the time H1 states, and as GitHub concluded them after it (S1, S2). The time stands on G6, and `plan.md` *Alternatives considered* weighs it.
6. The daemon's read of a pull request, in `apps/desktop/src/daemon/github.ts`, reads the annotations of each cancelled check run it keeps, and hands the module of item 4 what the module decides from (S5, S8). Every reader of the pull request's checks then reads them as item 5 says, with no change of its own: the work item's line, the failed-check events, the watch's merge, the release's close and the watch's wait between two reads (S3, S6, S7).
7. The module of item 4 holds GitHub's message of a job no runner took as a value of its own, and its case holds that value equal to the one `.github/scripts/rerun-unstarted.mjs` matches, so the two copies cannot drift apart.
8. `docs/roadmap.md`, `docs/architecture.md` and their Korean editions change as `## Rule changes` states.

Out:

- The plugin's command that waits on a pull request's checks, `agentic pr-wait`. It is AgenticSeal's to change, as the issue says, and a follow-up draft names its lesson for the orchestrator to file there.
- Owlery's daemon running a job no runner took again by itself, for a repository with no workflow that does. It is an act on GitHub that the daemon does not take today, and the milestone adds no capability (*What the daemon could do beyond the issue*, part 1).
- A state of its own for such a job in the window, such as "Waits for a runner". The job reads as running, which is what the issue asks, and a new state crosses the protocol to the window and `docs/design.md` (*What the daemon could do beyond the issue*, part 2).
- A job carried into a later attempt after a person reran some jobs by hand. The command owes it no rerun (G3), so the daemon reads it failed, as GitHub concluded it (S4).
- GitHub's capacity, which stands outside the repository (G1), and the command's ceiling of five attempts, which bounds how long a capacity outage is waited on and which no run read here asks to move.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 | Given a pull request whose head's newest run of a check is a job GitHub cancelled with the annotation `The job was not acquired by Runner of type hosted even after multiple attempts`, when the daemon reads it within the time H1 states, then the job reads as running, and so does each check of that workflow run that failed, as the job `check` does that needs it. | `apps/desktop/test/unplaced-checks.test.ts` |
| S2 | Given S1, when a rerun of that workflow run begins, then each check reads as GitHub now lists it; and when that time passes and no rerun began, then the job and each failed check of its run read failed, as at `d0c815568`. | `apps/desktop/test/unplaced-checks.test.ts` |
| S3 | Given S1, while the checks read as running, the pull request's one state is `pending`, the daemon stores no failed-check event for them, so the window notifies none and offers none to hand to the crafter, the work item's line says the checks run, and the watch reads the pull request again after 30 seconds. | `apps/desktop/test/unplaced-checks.test.ts` for the state; the existing readers of `pending` hold the rest unchanged |
| S4 | Given a check run that GitHub concluded `CANCELLED` with no such annotation, such as a job a person or a newer push cancelled, a job that ran past its time, or a job carried into a later attempt, then it reads failed, as at `d0c815568`. A check of another workflow run, such as `inspection` or `records`, reads as GitHub concluded it whatever stands in the run of the job no runner took. | `apps/desktop/test/unplaced-checks.test.ts` |
| S5 | Given a cancelled check run whose annotations the daemon cannot read, because the call of `gh` fails or its answer does not read, then that check reads failed, as at `d0c815568`, and the read of the pull request still succeeds. A read with no cancelled check run makes no call beyond those it makes at `d0c815568`. | the cases of the read of a pull request |
| S6 | Given S1 on a pull request whose merge the person gave Owlery, or on a release's pull request into the default branch, then the watch's merge and the release's close hold on the sentence that a check still runs, and merge once the rerun passes. | `apps/desktop/test/chain-pull-request.test.ts` and the cases of the release's close, unchanged, read `pending` |
| S7 | Given a store a daemon of this build wrote, when a daemon of an earlier build reads it, then it reads the stored checks as stored and reads the pull request again at its next read; the store gains no field. | no new field (H1) |
| S8 | Given the run of the daemon on the real path, with the person's `gh`, when GitHub cancels a job of a pull request the daemon follows for want of a runner, then the work item's line says the checks run until the rerun's result, and no failed-check notification appears. | the run on the real path that `plan.md` *Phases* phase 2 names |
| S9 | Given an attempt of a run of `check` or `package` that holds two or more jobs the command owes a rerun, of jobs no runner took and jobs of a first attempt of `check` whose step `install` failed or ran out its time, when the command runs, then it makes one call that asks GitHub to rerun the run's failed jobs, prints a line naming each job owed, and exits 0. | `apps/desktop/test/rerun-unstarted.test.ts` |
| S10 | Given S9 where the attempt also holds a job that failed or was cancelled and is not owed, such as a job that ran and failed, then the line names that job as one the call runs again beside those owed. | `apps/desktop/test/rerun-unstarted.test.ts` |
| S11 | Given an attempt that holds one job owed, then the command asks GitHub to rerun that job alone, as at `d0c815568`; and given the ceiling, a branch that moved, or another repository's pull request, then it reruns nothing and says why, as at `d0c815568`. | `apps/desktop/test/rerun-unstarted.test.ts`, its existing cases |

## User flow

The work changes no flow a user follows: the line, the view and the merge read a check as running for a while where they read it failed, and no step of the person's changes.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The meaning of the checks the daemon's read of a pull request gives, with no new field in the protocol or the store. A kept check whose newest run is a job GitHub concluded `CANCELLED`, and which carries an annotation whose message is exactly `The job was not acquired by Runner of type hosted even after multiple attempts`, is unplaced. Each check whose `detailsUrl` ends in `/actions/runs/<run>/job/<job>` belongs to the workflow run `<run>`; a check with no such address belongs to none. Where a workflow run holds an unplaced check, the unplaced check and each check of that run that reads failed carry the state `pending` while some check of that run is not completed, and while the read's time is less than ten minutes past the latest `completedAt` of that run's checks. Past that, each carries the state it carries at `d0c815568`. The pull request's one state follows from the states as it does at `d0c815568`. | the window's line and view, the failed-check events, the watch's merge, the release's close and the watch's wait, all in the daemon of this build |

## What the daemon could do beyond the issue

1. **Run again a job no runner took, for a followed repository that has no workflow doing it**, through the person's `gh`, with a ceiling like the command's. The daemon sees each such job on every pull request it follows, so the wait of S1 would end at a rerun in any repository and not only in this one. It is an act on GitHub the daemon does not take today. Beyond the scope.
2. **Name such a job in the window as one that waits for a runner**, and, past the ten minutes, as one no runner took, so the person reruns it on GitHub and does not hand it to the crafter, who would find no log. It adds a state to the protocol and to `docs/design.md` *Components and their states*. Beyond the scope.
3. **Count the jobs no runner took across every repository the daemon follows**, and tell the person when GitHub's macOS runners are short, before more pull requests queue behind them. The daemon holds every check result on the machine. Beyond the scope.
4. **Hold the release's close on the same reading**, so the daemon's merge of a release's pull request into the default branch waits through a job no runner took. It falls out of *Scope* item 6, since the close reads the pull request through the same read. Inside the scope, cheap.

## Rule changes

- change
  file: docs/roadmap.md
  section: Releases and the tracker
  from: A job of the `check` or the `package` workflow that GitHub cancelled because no hosted runner took it is run again by the repository, and so is a job of the first attempt of a run of `check` whose step `install` failed or ran out the step's own timeout; no other job is.
  to: A job of the `check` or the `package` workflow that GitHub cancelled because no hosted runner took it is run again by the repository, and so is a job of the first attempt of a run of `check` whose step `install` failed or ran out the step's own timeout; no other job is, except one GitHub runs again with them: each job that needs a job the rerun runs, and, in an attempt that holds two or more such jobs, each other job of the attempt that failed or was cancelled.
- change
  file: docs/roadmap.md
  section: Releases and the tracker
  from: It reruns no job that ran, none that a newer push or a person cancelled, none of a pull request whose branch has moved, and none of an attempt numbered 5 or more, so a fifth such cancellation stays for whoever waits on the run.
  to: Where an attempt holds one job to run again, the workflow reruns that job, with the jobs that need it. Where it holds two or more, it asks GitHub once to rerun the run's failed jobs, since GitHub refuses a second job's rerun while the first runs, and that call runs again every other job of the attempt that failed or was cancelled, which the workflow's line names, and each job that needs one of them, whatever it concluded. Run job by job, the second job of an attempt never ran again: release 0.10.1's pull request reached its fifth attempt on 2026-12-17 with two jobs of its first attempt never run (#1079). Outside that, it reruns no job that ran, none that a newer push or a person cancelled, none of a pull request whose branch has moved, and none of an attempt numbered 5 or more, so a fifth such cancellation stays for whoever waits on the run.
- change
  file: docs/roadmap.ko.md
  section: 릴리스와 트래커
  from: `check`와 `package` 워크플로의 job 가운데 GitHub이 호스팅 러너를 배정하지 못해 취소한 것과, `check` 실행의 첫 시도에서 `install` 단계가 실패했거나 그 단계의 제한 시간을 다 쓴 job은 저장소가 다시 실행하고, 그 밖의 job은 다시 실행하지 않습니다.
  to: `check`와 `package` 워크플로의 job 가운데 GitHub이 호스팅 러너를 배정하지 못해 취소한 것과, `check` 실행의 첫 시도에서 `install` 단계가 실패했거나 그 단계의 제한 시간을 다 쓴 job은 저장소가 다시 실행하고, 그 밖의 job은 다시 실행하지 않습니다. 다만 GitHub이 그 job과 함께 다시 실행하는 job은 예외입니다. 다시 실행되는 job을 기다리는 job이 그렇고, 그런 job이 둘 이상인 시도에서는 그 시도에서 실패했거나 취소된 다른 job도 그렇습니다.
- change
  file: docs/roadmap.ko.md
  section: 릴리스와 트래커
  from: 실제로 실행된 job, 새 푸시나 사람이 취소한 job, 브랜치가 다른 커밋으로 옮겨 간 PR의 job, 5번째 이후 시도의 job은 다시 실행하지 않습니다. 그래서 다섯 번째로 그렇게 취소되면 그 실행을 기다리는 쪽이 처리할 몫으로 남습니다.
  to: 한 시도에서 다시 실행할 job이 하나이면 워크플로는 그 job을, 그것을 기다리는 job과 함께 다시 실행합니다. 둘 이상이면 GitHub이 첫 job이 도는 동안 둘째 job의 재실행을 거절하므로, 워크플로는 그 실행의 실패한 job을 다시 실행해 달라고 GitHub에 한 번 요청합니다. 그 요청은 그 시도에서 실패했거나 취소된 다른 job도 모두 다시 실행하고, 워크플로의 줄이 그 job을 하나씩 밝힙니다. 그 job들을 기다리는 job도 결과와 상관없이 함께 다시 실행됩니다. job을 하나씩 다시 실행하던 때는 한 시도의 둘째 job이 다시 실행되지 않았습니다. 2026-12-17에 릴리스 0.10.1의 PR은 첫 시도의 job 둘을 한 번도 돌리지 못한 채 다섯 번째 시도에 이르렀습니다(#1079). 그 밖에는 실제로 실행된 job, 새 푸시나 사람이 취소한 job, 브랜치가 다른 커밋으로 옮겨 간 PR의 job, 5번째 이후 시도의 job은 다시 실행하지 않습니다. 그래서 다섯 번째로 그렇게 취소되면 그 실행을 기다리는 쪽이 처리할 몫으로 남습니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: the event of the workflow run of each check run of a commit and how a commit compares with a branch
  to: the event of the workflow run of each check run of a commit, the annotations GitHub gave a check run it cancelled, and how a commit compares with a branch
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: The view says "Neutral" or "Skipped" on the row of each, never "Passed", since a check that concluded neutral judged neither way, as the check `inspection` of a draft or of a hotfix branch without a cleared inspection does, and a job a workflow's condition left out ran nothing (#1375, #1383).
  to: The view says "Neutral" or "Skipped" on the row of each, never "Passed", since a check that concluded neutral judged neither way, as the check `inspection` of a draft or of a hotfix branch without a cleared inspection does, and a job a workflow's condition left out ran nothing (#1375, #1383). A job GitHub cancelled because no hosted runner took it, which GitHub annotates `The job was not acquired by Runner of type hosted even after multiple attempts`, reads as running, and so does each check of its workflow run that failed, while a check of that run still runs and for ten minutes after the last of them ended. A repository may run such a job again, as this one does ([docs/roadmap.md *Releases and the tracker*](roadmap.md#releases-and-the-tracker)), and its rerun began within 32 seconds of the run's end in the seven reruns read on 2026-12-18, so a rerun that begins in that time makes them the runs it starts, and past it they read as GitHub concluded them. A cancelled job without that annotation, and one whose annotations Owlery could not read, reads failed (#1079).
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: apps/desktop/test/pull-request-find.test.ts apps/desktop/test/pull-request-checks.test.ts
  to: apps/desktop/test/pull-request-find.test.ts apps/desktop/test/pull-request-checks.test.ts apps/desktop/test/unplaced-checks.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 커밋의 검사 실행마다 그것이 속한 워크플로 실행의 이벤트와, 커밋을 브랜치와 비교한 결과를 읽는 데와
  to: 커밋의 검사 실행마다 그것이 속한 워크플로 실행의 이벤트와, GitHub이 취소한 검사 실행에 단 주석과, 커밋을 브랜치와 비교한 결과를 읽는 데와
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 중립으로 끝난 검사는 draft PR이나 합격한 검수가 없는 hotfix 브랜치의 검사 `inspection`처럼 어느 쪽으로도 판정하지 않았고, 워크플로의 조건이 뺀 잡은 아무것도 돌리지 않았기 때문입니다(#1375, #1383).
  to: 중립으로 끝난 검사는 draft PR이나 합격한 검수가 없는 hotfix 브랜치의 검사 `inspection`처럼 어느 쪽으로도 판정하지 않았고, 워크플로의 조건이 뺀 잡은 아무것도 돌리지 않았기 때문입니다(#1375, #1383). GitHub이 호스팅 러너를 배정하지 못해 취소하고 `The job was not acquired by Runner of type hosted even after multiple attempts`라는 주석을 단 job은 도는 것으로 읽고, 같은 워크플로 실행에서 실패한 검사도 그렇게 읽습니다. 그 실행의 검사가 아직 도는 동안과, 그 검사들이 모두 끝난 뒤 10분 동안입니다. 저장소는 그런 job을 다시 실행할 수 있고 이 저장소도 그렇게 합니다([docs/roadmap.ko.md *릴리스와 트래커*](roadmap.ko.md#릴리스와-트래커)). 2026-12-18에 읽은 일곱 번의 재실행은 실행이 끝나고 32초 안에 시작했습니다. 그래서 그 사이에 재실행이 시작되면 그 검사들은 재실행이 시작한 실행으로 읽고, 그 시간이 지나면 GitHub이 끝맺은 대로 읽습니다. 그 주석이 없는 취소된 job과, Owlery가 주석을 읽지 못한 취소된 job은 실패로 읽습니다(#1079).
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: apps/desktop/test/pull-request-find.test.ts apps/desktop/test/pull-request-checks.test.ts
  to: apps/desktop/test/pull-request-find.test.ts apps/desktop/test/pull-request-checks.test.ts apps/desktop/test/unplaced-checks.test.ts

## Removes

- nothing
  why: The work removes no file, unit, case or rule. The command's one call per job owed is rewritten for attempts with two or more such jobs (*Scope* item 1), its case is rewritten to that call (*Scope* item 3), and the roadmap's sentence that no job that ran is rerun is changed by `## Rule changes`.

Framed 2026-12-18 by framer, before the build.
