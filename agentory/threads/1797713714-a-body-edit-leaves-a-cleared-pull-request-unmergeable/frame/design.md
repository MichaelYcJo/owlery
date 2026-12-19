# Design: an edit of a pull request's body leaves a cleared pull request unmergeable (#1640)

## Grounding

The tree as read at `0c0d897c9`, the tip of the release branch on 2026-12-20, which holds #1650 and #1652 and which the work item's branch at `32f1516bc` does not hold yet. The code files this frame names are the same at both commits; the documents differ, and each `from` of `## Rule changes` is read at `0c0d897c9`.

| Policy clause | What it fixes for this work |
|---|---|
| `CLAUDE.md` *Framing and research*, the bullet that asks a framer to name what produces a symptom before it frames a fix | G1 to G5 name what produces the refusal, and it stands in the repository: the check files its verdict where the workflow's own cancel can hide it. *Scope* items 1 and 2 change that, and the fixes of the symptom alone are `rejected` rows of `frame/plan.md` *Alternatives considered*. |
| `docs/architecture.md` *Records are committed to the repository*, the sentence "A posted check may end as neutral, which a job cannot, and one function of the check decides the result." | The reason the check posts a check run is that a check run can be neutral. *Scope* item 1 keeps a neutral result through the title (H1), and `## Rule changes` rewrites the sentence. |
| `docs/aicd.md` *What holds for every workflow*, item 7 | Owlery's merge does not pass an `inspection` that judged nothing. H3 keeps that reading for a status, so a draft's or a hotfix branch's status never reads as inspected. |
| `docs/architecture.md` *Records are committed to the repository*, the sentence "Owlery changes no setting of the repository on GitHub." | The work changes no rule on GitHub. The release ruleset keeps requiring `inspection`, which a status satisfies (G6), and `README.md` tells an administrator what the rule takes (*Scope* item 4). |
| `CLAUDE.md` *Work items across sessions and machines*, the bullet *A run on the real path has a bound written before it starts* | Phase 1's run on the real path states its bound, its stages and the limits outside the repository, and every wait in it is `node scripts/checks-wait.mjs`. |
| `docs/architecture.md` *Overall layout*, with `scripts/file-sizes.mjs` | G15 measures the files the build grows against the guide of 800 lines and the limit of 1000. |

| # | Fact | Label | The read or the run |
|---|---|---|---|
| G1 | **GitHub's own record names the unmet rule: the required check `inspection` counted as missing while a passed `inspection` stood at the head under a cancelled check suite.** Pull request #1339 merged into `release/v0.9.0` as `91f689363` on 2026-12-16 at 02:03 UTC through the owner's bypass. The rule suite of that merge records `required_status_checks` as `fail` with "Required status check \"inspection\" is expected." and `pull_request` as `pass`. At the head it merged, the only check run named `inspection` concluded `success`, and the check suite it stands in concluded `cancelled`. | executed | `gh api repos/{owner}/{repo}/rulesets/rule-suites/5855341838`; `gh api repos/{owner}/{repo}/commits/<head>/check-runs?filter=all` and `.../check-suites` for the head `gh pr view 1339 --json headRefOid` gives |
| G2 | **The check's posted `inspection` always stands in the head's first check suite of GitHub Actions, not in the suite of the run that posted it.** At the head each of the 60 newest merged pull requests merged at, every check run named `inspection` stands in the suite of GitHub Actions with the lowest id at that head. | executed | the probe `test_tmp_first_suite.py` in the framer's scratch folder, over `gh api .../check-suites` and `.../check-runs?check_name=inspection` for each head of `gh pr list --state merged --limit 200` |
| G3 | **At the head of #1630 that the issue names, the edit's run posted into the suite of the push's run it had cancelled.** Two runs of the workflow `inspection` for `pull_request` started three seconds apart. Run 50512940016's first attempt ended `cancelled` four seconds after it started, its job `records` cancelled. Run 50512944101 passed, and the check `inspection` it posted at 16:46:04 UTC, `success` titled "Cleared at 4293fbd", stands in the check suite of run 50512940016. That run's second attempt, started at 16:48 UTC, passed and posted `inspection` again into the same suite, which now reads `success`. | executed | `gh run view` of both runs; `gh api .../actions/runs/50512940016/attempts/1/jobs` and `/attempts/2/jobs`; `gh api .../commits/<head>/check-suites` and `.../check-runs?filter=all` |
| G4 | **The same refusal met #1337 on 2026-12-16, and later posts did not lift it.** At a head of #1337 the first suite's run was cancelled at 03:36 UTC, and two posts of `inspection`, at 03:36:46 and at 03:39:48, both `success`, both stand in that cancelled suite. The next commit, `1f307c029`, says the required check read as unmet for that reason, and #1337 merged at that new head. | executed | `git show 1f307c029`; `gh api .../check-suites` and `.../check-runs?filter=all` at the head before it |
| G5 | **The release ruleset has required `inspection` since 2026-12-16, so earlier merges at such heads say nothing.** The ruleset was last updated on 2026-12-16 at 01:43 UTC. The rule suite of the merge at 00:37 UTC that day evaluates `pull_request` alone, and the one at 03:28 UTC evaluates `required_status_checks` too. Of the merges into a release branch since then, the ones at a head whose `inspection` stood in a cancelled suite are #1339 (bypassed, G1) and #1630's attempt (refused); every merge whose rule suite reads `pass` had its `inspection` in a suite that did not end cancelled. | executed | `gh api repos/{owner}/{repo}/rulesets/27686857`; `gh api .../rulesets/rule-suites?time_period=month` and each suite's detail; the probe `test_tmp_suites.py` in the framer's scratch folder |
| G6 | **The release ruleset requires the status check `inspection` from any source, allows a squash alone and lets the admin role bypass.** It names no app for `inspection`, so a commit status of that name satisfies it. Its `require_extra_approval_for_unattributed_changes` is `true` on the main branch's ruleset too, and the rule suites of both read `pull_request: pass` at every merge read, so it is not what refused. | executed | `gh api repos/{owner}/{repo}/rulesets/27686857` and `/27686858`; the rule suites of G5 |
| G7 | **The words of the refusal are gh's own sentence for a merge GitHub reports blocked.** gh 2.100.0 holds "the base branch policy prohibits the merge" beside "%s Pull request %s#%d is not mergeable: %s.". That gh says it for `mergeStateStatus` `BLOCKED` and refuses before it asks GitHub to merge is not shown here, so no rule suite records the refused ask; phase 1's run reads `mergeStateStatus` beside it. | executed for the text; unverified for when gh says it, answered by the orchestrator in phase 1's run | `strings` of the `gh` binary |
| G8 | **What cancels the push's run stands in the repository, and the cancel is what makes the newest event's run the verdict.** `.github/workflows/owlery-inspection.yml` runs for `opened`, `synchronize`, `reopened`, `edited`, `ready_for_review` and `converted_to_draft`, in one concurrency group for each pull request, with `cancel-in-progress: true`. The check reads the body from the event's payload, so the run of a push reads the body as it stood at the push, before the edit that follows it. | read | `.github/workflows/owlery-inspection.yml`; `pr-check/skills/code-review/scripts/chain_check.py`, the reading of the body and of the draft state |
| G9 | **Structural assumption: the check sends its verdict in one request, after the judgment, from one place.** `pr-check/skills/code-review/scripts/chain_check.py` posts to `/repos/<repository>/check-runs` with the run's token, once a run, the result's conclusion `success`, `failure` or `neutral` with its title and summary. The three neutral titles are "Draft: judged when it is ready", "Skipped for a hotfix branch: no cleared inspection at the head commit" and "Skipped for a hotfix branch: cleared at the head commit, with other refusals". | read | `pr-check/skills/code-review/scripts/chain_check.py`; `apps/desktop/test/pr-check-post.test.ts` |
| G10 | **Structural assumption: the workflow Owlery writes is one text in `apps/desktop/src/daemon/records-place.ts`, and this repository's own workflow is held equal to it for the app's version.** A case of `apps/desktop/test/records-place-workflow-text.test.ts` compares `.github/workflows/owlery-inspection.yml` with that text for the version in `apps/desktop/package.json`. At `0c0d897c9` both name 0.13.0, and the workflow clones the check from the tag `v0.13.0`, or from the branch `release/v0.13.0` while the tag does not exist. | read; the tag's absence executed | `apps/desktop/src/daemon/records-place.ts`; `apps/desktop/test/records-place-workflow-text.test.ts`; `git show 0c0d897c9:.github/workflows/owlery-inspection.yml`; `git ls-remote --tags origin v0.13.0` printed nothing on 2026-12-20 |
| G11 | **This work's own pull request runs the check the release branch holds before this work merges.** Its workflow clones the check from the release branch (G10), and that branch posts a check run until this work merges. A workflow that lets the job write a status alone gives that check no right to post, so the pull request would get no `inspection`. | read | G10; `pr-check/skills/code-review/scripts/chain_check.py`, which posts with the workflow's token |
| G12 | **Structural assumption: the daemon already reads a status named `inspection`.** `apps/desktop/src/daemon/pull-request-checks.ts` reads a status of that name in the rollup `gh pr view` gives, a `SUCCESS` one before every check run of that name, and reads a status's state as a check's row. `apps/desktop/src/daemon/check-output.ts` reads a commit status's description where no check run of the failed check's name matches, and gives no title for it. | read | both files; `apps/desktop/test/pull-request-checks.test.ts`; `apps/desktop/test/check-output.test.ts` |
| G13 | **gh's rollup gives no status's description.** `gh pr view --json statusCheckRollup` of gh 2.100.0 prints a `StatusContext` with `__typename`, `context`, `startedAt`, `state` and `targetUrl` alone, as read at #1660's head on 2026-12-20 and at three public pull requests in round 1. The description stands in `gh api repos/{owner}/{repo}/commits/<head>/statuses`. | executed | `gh pr view 1660 --json statusCheckRollup`; round 1, finding 1 |
| G14 | **The readers of the checks outside the daemon read a status.** `agentic pr-wait` reads `gh pr checks`, and so does `scripts/checks-wait.mjs`; `gh pr checks` lists commit statuses beside check runs. The start of `agentic pr-wait` counts checks of the event `pull_request`, which the job `records` stays. | read | the plugin's `skills/code-review/scripts/pr_wait.py`, AgenticSeal 0.63.3; `scripts/checks-wait.mjs` |
| G15 | **The files the build grows stand under the guide.** `apps/desktop/src/daemon/records-place.ts` holds 792 lines, `apps/desktop/src/daemon/pull-request-checks.ts` 212, `apps/desktop/src/daemon/check-output.ts` 280, `apps/desktop/test/pr-check-post.test.ts` 419. `scripts/file-sizes.mjs` names a file past 800 lines and refuses one past 1000 under `apps/desktop/src` and `apps/desktop/test`; `pr-check/` is outside those folders. | executed | `wc -l`; `scripts/file-sizes.mjs` |
| G16 | **Other places that speak of the check hold as they stand.** The dialog "Records and check" says the workflow posts its verdict "as the check `inspection`" and that an administrator requires it under the rule that requires status checks to pass, which a status is (`apps/desktop/src/renderer/view/records.ts`). `docs/design.md` says a hotfix branch's check `inspection` concludes neutral, which is Owlery's reading of it under H3. `docs/architecture.md` *Code runs the order, the orchestrator judges* says the view reads a neutral `inspection` as "Neutral", which H3 keeps. | read | `git grep` at `0c0d897c9` for `posts its verdict`, `check-runs`, `checks: write`, `check run`, `neutral` and `NEUTRAL` outside `agentory/threads/` |
| G17 | **The policy root holds no index and the records root no `follow-up.md`.** Each `file:` of `## Rule changes` is the document read. | executed | `ls docs/README.md agentory/follow-up.md` |
| G18 | **Each `from` of `## Rule changes` stands in its file at `0c0d897c9`.** | executed | `grep -c -F` of each `from` in `git show 0c0d897c9:<file>` |

## Scope

In:

1. **The check posts its verdict as a commit status named `inspection`, as H1 states, in place of a check run.** A status stands under no workflow run, so the cancel of G8 hides no verdict, and the newest status of the context is the verdict. It stands in `pr-check/skills/code-review/scripts/chain_check.py`. The summary the check run carried goes to the run's step summary. Rows A1 to A3, A5 and A8.
2. **The workflow Owlery writes lets the job write a commit status, as H2 states**, in `apps/desktop/src/daemon/records-place.ts`, and this repository's own `.github/workflows/owlery-inspection.yml` takes the same text for the app's version. Rows A1 and A9.
3. **The daemon reads the status as H3 states**: a draft's or a hotfix branch's status as neutral, a failed status's description as the title the view quotes, and a status before any check run of that name. It stands in `apps/desktop/src/daemon/pull-request-checks.ts` and `apps/desktop/src/daemon/check-output.ts`. Rows A4, A6 and A7.
4. **The texts the work makes untrue.** The operations of `## Rule changes`. In `README.md` and `README.ko.md`, *The inspection check on GitHub* (and its Korean edition): the sentence that the check posts "a GitHub check named `inspection`", the result column of the three neutral rows of the table, which become passed on GitHub and neutral in Owlery, and the paragraph on making the check required, which says the rule takes `inspection` from any source. The paragraph of `pr-check/README.md` that says the check posts the check `inspection`. The comments of the workflow text and the docstrings of the three files of items 1 to 3 that say the verdict is a check run filed under a check suite.

Out, with why:

- **Dropping `checks: write` from the workflow.** It can go only once the release branch's check posts a status, which is after this work merges (G11). The orchestrator files it as a follow-up issue.
- **The cancel of a run in progress.** It stays on every event, since it is what makes the newest event's run, which read the newest body, the verdict (G8).
- **A repository whose workflow pins an earlier release.** Its check posts a check run and can meet the refusal until the person takes the move of the workflow that the dialog "Records and check" already offers. The workflow pins one release's check by design.
- **A rerun, a push to start the checks again, a wait before the edit, and an administrator's bypass.** Each answers the symptom; `frame/plan.md` *Alternatives considered* holds them.
- **Reading GitHub's merge state, or the rules on the base, to say why GitHub blocks a merge.** It is the first part of *What the daemon could do beyond the issue*.

## What the daemon could do beyond the issue

The daemon outlives the window and reads every pull request, check and merge of the machine. Past this issue it could do the following, none inside this work's scope.

- **Say which required check GitHub counts as missing.** The daemon stores GitHub's merge state already. Where every check it reads passed, the inspection is cleared and GitHub reads `BLOCKED`, it could read the rules on the base and the head's check suites and name the required check GitHub does not count, such as an `inspection` filed under a cancelled suite in a repository whose workflow pins an earlier release.
- **Say why to move a workflow pinned before this release.** The dialog "Records and check" offers the move; it could add that an edit of a body there can leave a cleared pull request unmergeable.
- **Hold its own rewrite of a body until the push's run of `inspection` ends**, in a repository whose workflow pins an earlier release, where its push followed by its rewrite is what cancels the run.
- **Keep GitHub's own reason with the work item after a merge it refused or a person bypassed**, read from the rule insights GitHub records for each merge, which is the record this frame had to search for.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| A1. A body edit while the push's run judges | Given a ready pull request into a branch whose rules require `inspection`, and a workflow that runs this release's check. When a push is followed by an edit of the body while the push's run of `inspection` is in progress, so that the edit's run cancels it. Then the edit's run posts the status `inspection` on the head, and GitHub does not hold the merge for want of `inspection`: its merge state is not `BLOCKED` where the status is `success`. | Phase 1's run on the real path, its arm B |
| A2. The status for each result | Given each result of the check. Then the status's state is `success` for a cleared or a not-judged result and for each neutral result, and `failure` for each failed result and for "The inspection check could not run", with the result's title as its description, as H1 states. | Cases of the check's post |
| A3. A post GitHub refuses or that cannot be sent | Given no token, no repository, no head in the payload, a request that fails, or GitHub refusing the request, as for a pull request from a fork. Then the job prints the notice it prints today, posts nothing, and exits with the check's own code. | Cases of the check's post |
| A4. A draft and a hotfix branch | Given a head whose status `inspection` reads `SUCCESS` with one of the three neutral titles. Then the daemon reads that check `neutral`, the head is not inspected, the line counts it with the neutral checks, and the view says "Neutral" on its row, never "Passed". Where the read of the head's statuses fails, does not parse or lists no status `inspection`, the row says "Passed", as GitHub lists it, the head is not inspected, and the delegated merge and the close of a release hold with the sentence that Owlery could not read whether the check judged the work (H3). | Cases of the daemon's reading of the checks |
| A5. Two runs at one head | Given a run that a later event cancels before its judgment ends. Then it posts nothing, and the later run's status is the newest of the context. A run cancelled after its post is followed by the later run's post, which is newer. | Phase 1's run on the real path, its arm B, by the statuses of the head |
| A6. A failed status in the view | Given the newest `inspection` at the head is a status `failure` with a description such as "Inspection lapsed: a commit landed after 4293fbd". When the daemon reads that failure. Then the view's sentence of #1387 quotes that description as the title. | Cases of the reading of a failed check's output and of the view's sentence |
| A7. A head that carries both kinds | Given a pull request open across the move of the workflow, whose head carries a check run `inspection` from the earlier check and a status `inspection` from the later. Then the daemon reads the status as the verdict, whatever the check run reads. | Cases of the daemon's reading of the checks |
| A8. Older builds | A repository whose workflow pins an earlier release posts a check run, which a daemon of this build reads as today. A daemon of an earlier build reads a status `SUCCESS` as passed, a neutral title among them, so until the person runs this build its view says "Passed" for a draft's or a hotfix branch's status; its merge still requires a cleared inspection in the records and a ready pull request. | The existing cases of the reading of check runs; this row, for the earlier build |
| A9. This work's own pull request | The workflow keeps `checks: write` (H2), so the check of the release branch, which posts a check run until this work merges, still posts `inspection` on this work's pull request (G11). | The case that holds the workflow text's permissions |

## User flow

The work changes no flow a user follows.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The status the check posts.** One request a run, after the judgment, and none at the run's start: `POST <GITHUB_API_URL>/repos/<GITHUB_REPOSITORY>/statuses/<the payload's pull_request.head.sha>` with `Authorization: Bearer <GITHUB_TOKEN>`, `<GITHUB_API_URL>` being `https://api.github.com` where the variable is unset. Its JSON body holds `context`: `inspection`; `state`: `success` where the result concludes `success` or `neutral` today, and `failure` where it concludes `failure`; `description`: the result's title as `chain_check.py` spells it, cut to its first 140 characters; and `target_url`: `<GITHUB_SERVER_URL>/<GITHUB_REPOSITORY>/actions/runs/<GITHUB_RUN_ID>` where the three variables are set, and no `target_url` otherwise. The three neutral titles are spelt as G9 gives them, each shorter than 140 characters. The text the check run's summary held today is written to the file `GITHUB_STEP_SUMMARY` names, where it is set. Where the token, the repository or the head is missing, or the request fails or GitHub refuses it, the job prints a notice that names why `inspection` was not posted and exits with the check's own code, as today. | GitHub's rules on the base, as the required check `inspection`; phase 2's reading (H3); `agentic pr-wait` and `scripts/checks-wait.mjs` through `gh pr checks`; a person on GitHub, who reads the description and follows `target_url` to the summary |
| H2 | **The workflow Owlery writes, `.github/workflows/owlery-inspection.yml`.** Its `permissions` are `contents: read`, `checks: write` and `statuses: write`, in that order. Its events, its concurrency group with `cancel-in-progress: true`, its job `records`, its checkout and its two clone lines stay as they are. Its opening comment says the check posts its verdict as the commit status `inspection` on the pull request's head commit, which an administrator can make required. | Every repository a setup writes the workflow into or moves, whose person reads the commit; this repository's own workflow, held equal to the text for the app's version; the reading of the pinned version, which reads the clone lines alone; the follow-up that drops `checks: write` |
| H3 | **The daemon's reading of a status named `inspection`** in the rollup `gh pr view` gives. A status of that name is the verdict at the head wherever one stands, read before any check run of that name. Its state reads as a status's state reads today, except that a `SUCCESS` whose description equals one of the three neutral titles of H1 reads `neutral`, and so leaves the head not inspected. The rollup gives no description (G13), so where the rollup holds the status in the state `SUCCESS`, the only state a neutral title takes, the daemon reads its description from the head's statuses through the REST API, and a read that fails leaves the head not inspected. A failed status's description is the title its failed-check event holds, which the view's sentence of #1387 quotes. A case of the reading takes the three titles from `pr-check/skills/code-review/scripts/chain_check.py` in the tree, so the daemon's spelling and the check's cannot part. No stored field changes, and no message but two: where the delegated merge waits on an `inspection` that reads `neutral`, its sentence says the check judged nothing at the head, not that GitHub lists no `inspection` that concluded SUCCESS; and where the head is left not inspected because the read of its statuses failed, the delegated merge and the close of a release say Owlery could not read whether the check judged the work, and merge nothing until a later read does. | Owlery's delegated merge and the close of a release, through whether the head is inspected; the window's check rows and the sentence of a failed inspection; a window of an earlier build, which shows the stored values as today |

## Rule changes

- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: **The check posts its verdict on the pull request's head commit as a check run the job writes, and a pull request's body shows the inspection as its record holds it.** The job runs `chain_check.py` with `--post`, and the workflow gives the job the right to write a check.
  to: **The check posts its verdict on the pull request's head commit as a commit status the job writes, and a pull request's body shows the inspection as its record holds it.** The job runs `chain_check.py` with `--post`, and the workflow gives the job the right to write a commit status.
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: A posted check may end as neutral, which a job cannot, and one function of the check decides the result.
  to: A commit status stands under no workflow run, so a run that a later event of the pull request cancels hides no verdict. A check run the job posted stood under the check suite GitHub chose for it, the head's first of GitHub's Actions, and where an edit of the body cancelled that suite's run, GitHub counted the required check as missing while the check run read passed (#1640). A status has no neutral state, so the check posts a neutral result as `success` with the result's title, and Owlery reads such a status as neutral by that title. One function of the check decides the result.
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: **검사는 잡이 쓰는 check run으로 판정을 PR의 head 커밋에 올리고, PR의 본문은 기록에 있는 그대로 검수를 보입니다.** 잡은 `chain_check.py`를 `--post`와 함께 돌리고, 워크플로는 잡에 검사를 쓸 권한을 줍니다.
  to: **검사는 잡이 쓰는 커밋 상태로 판정을 PR의 head 커밋에 올리고, PR의 본문은 기록에 있는 그대로 검수를 보입니다.** 잡은 `chain_check.py`를 `--post`와 함께 돌리고, 워크플로는 잡에 커밋 상태를 쓸 권한을 줍니다.
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: 올린 검사는 잡과 달리 중립으로 끝날 수 있고, 결과는 검사의 함수 하나가 정합니다.
  to: 커밋 상태는 어느 워크플로 실행에도 속하지 않으므로, PR의 뒤 이벤트가 취소한 실행이 판정을 가리지 않습니다. 잡이 올리던 check run은 GitHub이 고른 체크 스위트, 곧 그 head에서 GitHub Actions의 첫 스위트 아래에 놓였고, 본문 수정이 그 스위트의 실행을 취소한 곳에서는 check run이 통과로 읽혀도 GitHub이 필수 검사를 없는 것으로 셌습니다(#1640). 커밋 상태에는 중립이 없으므로, 검사는 중립인 결과를 그 결과의 제목을 단 `success`로 올리고, Owlery는 그런 상태를 그 제목으로 중립이라고 읽습니다. 결과는 검사의 함수 하나가 정합니다.
- change
  file: docs/aicd.md
  section: The inspection and its check
  from: GitHub lets a required check that concluded `NEUTRAL` through, and Owlery's own merge does not, since an `inspection` that concluded `NEUTRAL` judged nothing ([What holds for every workflow](#what-holds-for-every-workflow) 7).
  to: The check posts a neutral result as the commit status `inspection` in the state `success` with the result's title, which GitHub lets through as a required check, and Owlery's own merge does not, since an `inspection` with a neutral result judged nothing ([What holds for every workflow](#what-holds-for-every-workflow) 7).
- change
  file: docs/aicd.ko.md
  section: 검수와 그 검사
  from: GitHub은 `NEUTRAL`로 끝난 필수 검사를 통과시키지만 Owlery의 머지는 그러지 않습니다. `NEUTRAL`로 끝난 `inspection`은 아무것도 판정하지 않았기 때문입니다([모든 워크플로에 성립하는 것](#모든-워크플로에-성립하는-것) 7).
  to: 검사는 중립인 결과를 그 결과의 제목을 단 `success` 상태의 커밋 상태 `inspection`으로 올립니다. GitHub은 이것을 필수 검사로 통과시키지만 Owlery의 머지는 그러지 않습니다. 결과가 중립인 `inspection`은 아무것도 판정하지 않았기 때문입니다([모든 워크플로에 성립하는 것](#모든-워크플로에-성립하는-것) 7).
- change
  file: docs/aicd.md
  section: What holds for every workflow
  from: an `inspection` concluded `NEUTRAL` or `SKIPPED` judged nothing and does not pass
  to: an `inspection` concluded `NEUTRAL` or `SKIPPED`, and a commit status `inspection` whose description is the title of a neutral result of the check, judged nothing and do not pass
- change
  file: docs/aicd.md
  section: What holds for every workflow
  from: Owlery reads the check `inspection` by its newest run under that name alone, whatever workflow and event GitHub files the run under.
  to: Owlery reads the check `inspection` by the commit status of that name where one stands at the head, since the check posts its verdict as one, and otherwise by its newest run under that name alone, whatever workflow and event GitHub files the run under.
- change
  file: docs/aicd.ko.md
  section: 모든 워크플로에 성립하는 것
  from: `NEUTRAL`이나 `SKIPPED`로 끝난 `inspection`은 아무것도 판정하지 않았으므로 통과가 아닙니다.
  to: `NEUTRAL`이나 `SKIPPED`로 끝난 `inspection`과, 설명이 검사의 중립 결과의 제목인 커밋 상태 `inspection`은 아무것도 판정하지 않았으므로 통과가 아닙니다.
- change
  file: docs/aicd.ko.md
  section: 모든 워크플로에 성립하는 것
  from: 검사 `inspection`은 GitHub가 그 실행을 어느 워크플로와 이벤트 아래에 두든 이름만으로 가장 새 실행을 읽습니다.
  to: 검사 `inspection`은 head에 그 이름의 커밋 상태가 있으면 그 상태로 읽습니다. 검사가 판정을 커밋 상태로 올리기 때문입니다. 그런 상태가 없으면 GitHub가 그 실행을 어느 워크플로와 이벤트 아래에 두든 이름만으로 가장 새 실행을 읽습니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: A check run a workflow posts through GitHub's API, as Owlery's check `inspection` is posted, is no job and has no log, so the daemon asks for none.
  to: A check run a workflow posts through GitHub's API, as the check of an Owlery release that posted `inspection` as a check run did, is no job and has no log, so the daemon asks for none.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: The daemon stores the title GitHub gives the check run's output with the event once that read has given it
  to: The daemon stores the title GitHub gives the check run's output, or a commit status's description, with the event once that read has given it
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: Owlery의 `inspection` 검사처럼 워크플로가 GitHub의 API로 올린 체크 런은 job이 아니어서 로그가 없으므로, 데몬은 로그를 묻지 않습니다.
  to: `inspection`을 체크 런으로 올리던 Owlery 릴리스의 검사처럼 워크플로가 GitHub의 API로 올린 체크 런은 job이 아니어서 로그가 없으므로, 데몬은 로그를 묻지 않습니다.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 데몬은 그 읽기가 준 체크 런 출력의 제목을 사건과 함께 저장하고
  to: 데몬은 그 읽기가 준 체크 런 출력의 제목이나 커밋 상태의 설명을 사건과 함께 저장하고
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: and a job a workflow's condition left out ran nothing (#1375, #1383).
  to: and a job a workflow's condition left out ran nothing (#1375, #1383). Where Owlery could not read the description of a commit status `inspection` that GitHub lists as `success`, the row says "Passed", as GitHub lists it, and Owlery's merge and the close of a release hold until a later read gives the description (#1640).
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 워크플로의 조건이 뺀 잡은 아무것도 돌리지 않았기 때문입니다(#1375, #1383).
  to: 워크플로의 조건이 뺀 잡은 아무것도 돌리지 않았기 때문입니다(#1375, #1383). GitHub이 `success`로 보이는 커밋 상태 `inspection`의 설명을 Owlery가 읽지 못한 곳에서는 행이 GitHub이 보이는 대로 "Passed"라고 쓰고, Owlery의 머지와 릴리스의 마감은 다음 읽기가 설명을 줄 때까지 머지하지 않습니다(#1640).

## Removes

- nothing
  why: the work changes where the check posts its verdict and how the daemon reads it; the request it replaces is the same post's, the sentences it rewrites are operations of `## Rule changes` and *Scope* item 4, and no unit, case or rule leaves the tree.

Framed 2026-12-20 by framer, before the build.
