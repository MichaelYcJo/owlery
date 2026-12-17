# Design: the view reads a check that concluded neutral as passed (#1383)

## Grounding

The tree as read at `59a1f079e`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/roadmap.md` *Releases and the tracker*, the bullet opening **Each release is built on a release branch of its own** | "The first of those pull requests moves the version." The milestone `release: 0.10.1`, read on 2026-12-17, names the move for the release's first pull request, and the spawn gives the move to this work item, so its phase's closing commit carries it (*Scope* item 1, H1). |
| `docs/iadd.md` *What holds for every workflow*, item 7 | Owlery merges only where "the newest run of every check GitHub lists on that head has passed or was skipped, the check `inspection` having concluded `SUCCESS`", and "an `inspection` concluded `NEUTRAL` or `SKIPPED` judged nothing and does not pass". A check other than `inspection` that concluded `NEUTRAL` lets the merge through today (G1, G3), and the issue keeps that. Once the daemon names the state `neutral` apart from `passed`, "has passed" no longer reads as holding it, so `## Rule changes` writes "concluded neutral" into the clause. |
| `docs/iadd.md` *The inspection and its check*, the rule opening **On a branch whose name starts with the repository's hotfix prefix** | The check concludes `NEUTRAL` titled "Skipped for a hotfix branch: no cleared inspection at the head commit", and Owlery's own merge does not pass it. This is the run the issue names. |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the rules opening **After a cleared inspection the daemon pushes the commit it read** and **Once every work item of a release that is not archived has merged** | The first states what the line and the view say of the checks, "Skipped" never "Passed" (#1375). It gains the neutral state (*Scope* items 4 and 5). The second states the release's merge on "has passed or was skipped", and gains "concluded neutral" for the reason of item 7 above. |
| `docs/architecture.md` *State lives in three places*, the rule opening **A daemon that cannot read `repositories.json` keeps the file aside** | A daemon of an earlier build keeps aside a store that holds a state it does not read, and starts with no repositories (S10). #1375 stood on the same rule for `skipped`, and this work does not reshape the store to spare that daemon. |
| `docs/testing.md` *The runs of a work item* | The runs the phase's *Verified by* cell names: the listing of `node apps/desktop/scripts/tests-reading.mjs`, the launcher, the typecheck, and the slowed run of a `process`, `daemon`, `pty` or `app` file whose cases the phase adds or changes. |

**G1. What produces the symptom.** Read: in `apps/desktop/src/daemon/pull-request-checks.ts` the set of the conclusions that pass a completed check run holds `SUCCESS` and `NEUTRAL`, and the reading of one rollup entry gives every member of that set the state `passed`. The case of `apps/desktop/test/pull-request-checks.test.ts` opening "reads a check run as pending until it completes, then passed for success and neutral" asserts it. The producer stands in the repository and is what the issue asks to change, so the frame changes it.

**G2. What GitHub gives for a run that concluded neutral.** Executed on 2026-12-17: `gh pr view 1394 --json number,state,isDraft,headRefName,baseRefName,statusCheckRollup` on #1394, a closed draft pull request into `release/v0.10.0`. Its rollup lists `inspection` as a `CheckRun` with `status` `COMPLETED` and `conclusion` `NEUTRAL` (the check's draft verdict), `unit`, `app` and `slowdowns` as `COMPLETED` and `SKIPPED`, and `changes`, `records` and `check` as `COMPLETED` and `SUCCESS`. A run that concluded neutral is a completed run, so the reading reaches its conclusion. Executed the same day: `gh pr view 1394 --json statusCheckRollup --jq '.statusCheckRollup[-1] | keys'` printed `__typename`, `completedAt`, `conclusion`, `detailsUrl`, `name`, `startedAt`, `status` and `workflowName`, so the rollup gives no title of a run, and the view cannot say the run's own title without another read of GitHub (*What the daemon could do beyond the issue*). A search of the 60 newest pull requests' rollups (`gh pr list --state all --limit 60`, then `gh pr view <n> --json statusCheckRollup` on each) found `NEUTRAL` on `inspection` alone, on #1394 and #1340.

**G3. Who reads the pull request's one result and whether the head is inspected.** Read: `apps/desktop/src/daemon/chain/pull-request.ts`, for the merge the person delegated, and `apps/desktop/src/daemon/release-close.ts`, for the release's merge, hold the merge unless the result reads `passed`, and the first holds it unless `inspectedIn` of `apps/desktop/src/daemon/pull-request-checks.ts` reads the newest run of `inspection` as `SUCCESS`. `inspectedIn` reads the rollup, not the stored states, so a run that concluded `NEUTRAL` leaves the head not inspected whatever state the work stores. `apps/desktop/src/shared/line-state.ts` gives the line its state from the result alone, and `apps/desktop/src/renderer/view/notifications.ts` compares that state. A structural assumption of *Scope* item 3: while the result keeps its four values and its rule, no merge, no line state and no notification changes. `apps/desktop/test/pull-request.test.ts`, the case opening "says whether the check inspection concluded SUCCESS on the head", already asserts the result `passed` and `inspected` false for an `inspection` that concluded `NEUTRAL`.

**G4. Who reads a check's own state.** Executed: `git grep -n -E '"skipped"|skipped:|PASSING_CONCLUSIONS|NEUTRAL|neutral' 59a1f079e -- apps/desktop/src apps/desktop/test docs scripts .github`, then `git grep -n -E 'PullRequestCheck\b|state === "(passed|skipped|failed|pending)"' 59a1f079e -- apps/desktop/src` and `git grep -n -E 'passed or (was )?skipped|skipped check|counting with the passed|one of four' 59a1f079e -- apps/desktop/src apps/desktop/test docs ':!*.ko.md'`, and a read of each place they printed that reads a pull request's check. The places, and what each does with the new state:

- `apps/desktop/src/daemon/pull-request-checks.ts`: the reading, the order of the kept checks, and the docstring of the one result (*Scope* items 2, 3 and 4).
- `apps/desktop/src/shared/protocol-github.ts`: the type of a check, whose comment says its state is "read into one of four" (*Scope* item 2).
- `apps/desktop/src/daemon/github.ts`: the reader of a stored check, which refuses a state outside `pending`, `passed`, `failed` and `skipped` (*Scope* item 2). Its docstring of `Viewed` says a `NEUTRAL` `inspection` "passes the line's mark and judged nothing", which holds, since the result still counts it with the passed ones.
- `apps/desktop/src/renderer/view/facts.ts`: the words and the mark of each check's row, and the view's result (*Scope* items 4 and 5).
- `apps/desktop/src/renderer/view/line.ts`: the words of the line's second row, which the view's result shares (*Scope* item 5).
- `apps/desktop/src/renderer/view/route.ts`: the hint under the destination choice, "every check has passed or was skipped" (*Scope* item 6).
- `apps/desktop/src/daemon/chain/pull-request.ts`: the docstring of the merge's rule, "every newest run of every check GitHub lists passed or was skipped" (*Scope* item 6). Its code reads `checks` and `inspected` alone and holds as it stands.
- `apps/desktop/src/daemon/check-failures.ts` and `apps/desktop/src/daemon/release-close.ts`: each reads only the checks whose state is `failed`, so a neutral check is no event and no named failure. They hold as they stand.
- `apps/desktop/src/daemon/pull-request-watch.ts`: keys the merge it asks again on the list, so the first read after the update asks a held merge once more, which the delegated merge answers as before. It holds as it stands.
- `apps/desktop/src/daemon/head-runs.ts` and `apps/desktop/src/daemon/tag-runs.ts`: each reads GitHub's conclusions of workflow runs or check suites for a merge or a failed tag, and stores and shows no check's state. They are out of scope.
- `apps/desktop/test/pull-request-checks.test.ts` asserts the old state (`## Removes`). `apps/desktop/test/repositories.test.ts`, the case opening "keeps a work item's pull request", gives `neutral` as a stored state the reader refuses (*Scope* item 2). `apps/desktop/test/view-route.test.ts` and `apps/desktop/test/work-item-form.test.ts` assert the hint's words (*Scope* item 6). `apps/desktop/test/pull-request-owed.test.ts` and `apps/desktop/test/pull-request.test.ts` hold the merge's and the result's reading of a `NEUTRAL` `inspection`, which does not change.
- In `docs/`, the sentences this work changes are the ones the clauses above quote. `docs/iadd.md` *The inspection and its check* and the hotfix sentences of `apps/desktop/src/daemon/pull-request-send.ts` and `apps/desktop/src/renderer/view/open-pull-request.ts` say the check "concludes neutral", which holds.

**G5. The store reads a check through one reader.** Read: `apps/desktop/src/daemon/repositories.ts` and `apps/desktop/src/daemon/last-look.ts` take a stored pull request only where the reader in `apps/desktop/src/daemon/github.ts` takes it, and a refused work item refuses the whole `repositories.json`. A structural assumption of *Scope* item 2 and of S10.

**G6. The mark a neutral row takes exists.** Read: `apps/desktop/src/renderer/view/facts.ts` types a check row's mark as a headless session's mark, which holds `working`, `finished`, `failed`, `no-agent` and `waiting`. #1375 drew a skipped row with `no-agent`, and `apps/desktop/src/renderer/view/approval-line.ts` draws a place "Not started" with it. `waiting` is the mark of what waits on the person or a reset, as "Needs you", a lapsed inspection and "Usage limit" in the same file.

**G7. The words a person reads are stated in no design document.** Executed: `git grep -n -E '"Skipped"|"Passed"|Checks passed' 59a1f079e -- docs` printed the architecture sentence of #1375 alone, and `docs/design.md` names no word of a check's row. So the word a neutral row says is this frame's choice, made in `frame/plan.md` *Alternatives considered*, the rows on the mark and the words.

**G8. What the version move changes.** Read: `apps/desktop/test/records-place-workflow-text.test.ts`, the case opening "holds Owlery's own workflow to the one a setup writes for the app's version", reads the `version` of `apps/desktop/package.json` in the tree and expects `.github/workflows/owlery-inspection.yml` to equal, whole, the text `apps/desktop/src/daemon/records-place.ts` writes for that version. Executed: `git show ee5aeacb0 -- apps/desktop/package.json .github/workflows/owlery-inspection.yml`, the squash merge of #1375's pull request (#1398), which carried release 0.10.0's move, changed in the two files the version, the step's name `the check, at Owlery <version>` and the two clone lines `--branch v<version>` and `--branch release/v<version>`, and no other line. A structural assumption of phase 1.

**G9. The pin's fallback.** Executed on 2026-12-17: `git ls-remote origin refs/tags/v0.10.0 refs/tags/v0.10.1 refs/heads/release/v0.10.1` listed the tag `v0.10.0` and the branch `release/v0.10.1`, and no tag `v0.10.1`. The workflow clones the tag and, where that fails, the release branch, so the pin serves from the branch until the tag exists.

**G10. The sizes a check holds.** Executed: `wc -l` at `59a1f079e` gives `pull-request-checks.ts` 171, `facts.ts` 502, `line.ts` 356, `route.ts` 110, `protocol-github.ts` 163, `github.ts` 787, `chain/pull-request.ts` 145, `pull-request-checks.test.ts` 175, `pull-request-comments-view.test.ts` 297, `repositories.test.ts` 727, `view-route.test.ts` 126, `view-line.test.ts` 879 and `work-item-form.test.ts` 806. `scripts/file-sizes.mjs` sets the guide at 800 lines and the limit at 1000 for `apps/desktop/src` and `apps/desktop/test`. The work adds a few lines to each source file, and the one source file near the guide, `github.ts`, takes a word in a list and no line. `view-line.test.ts` and `work-item-form.test.ts` stand past the guide already, so a case added to either is named by `node scripts/file-sizes-notice.mjs --grew`, and the proofer judges it.

**G11. The screenshot run owes no new shot.** Executed: `grep -rn -i neutral apps/desktop/test/fixtures/sample-gh/` printed nothing, so no answer of the stand-in for `gh` lists a check concluded `NEUTRAL`, no view of the run draws a neutral row, and no shot changes. The `screenshots` entry of `Check inputs` in `agentory/config.json` selects `apps/desktop/src/renderer/`, so the phase owes the run.

**G12. The policy root has no index.** Read: `docs/` holds no `README.md`, so each `file:` of `## Rule changes` is the document whose section states the rule, with its `.ko.md` edition.

## Scope

In:

1. **The version moves to the release's version**, which the milestone `release: 0.10.1` names as 0.10.1 (read 2026-12-17), in the places release 0.10.0's move changed (G8). H1 states both files. S1.
2. **A check run GitHub concluded `NEUTRAL` is stored and sent as `neutral`.** The reading in `apps/desktop/src/daemon/pull-request-checks.ts` gives it the new state, the type of a check in `apps/desktop/src/shared/protocol-github.ts` holds it, and the reader of a stored check in `apps/desktop/src/daemon/github.ts` takes it. The case of `apps/desktop/test/repositories.test.ts` opening "keeps a work item's pull request" gives the reader another state it refuses in place of `neutral`. H2. S2, S9 and S10.
3. **The pull request's one result counts a neutral check with the passed ones**, as it does today, so no merge Owlery makes or holds changes, and the head of a pull request whose `inspection` concluded `NEUTRAL` stays not inspected (G3). H2. S3.
4. **The kept checks are listed failed first, then pending, then neutral, then skipped, then passed**, each kind in GitHub's order, and the view draws a neutral check's row with the words "Neutral" and the mark `no-agent` (G6). H2. S4 and S5.
5. **The line's second row and the view's result say how many checks concluded neutral**, in `apps/desktop/src/renderer/view/line.ts`, whose words `apps/desktop/src/renderer/view/facts.ts` shows as the view's result. S6.
6. **The texts that state what lets Owlery's merge through name a check that concluded neutral**: the hint under the destination choice in `apps/desktop/src/renderer/view/route.ts`, with the cases of `apps/desktop/test/view-route.test.ts` and `apps/desktop/test/work-item-form.test.ts` that pin it, and the docstring of the merge's rule in `apps/desktop/src/daemon/chain/pull-request.ts`. S7.
7. **The operations of `## Rule changes`** are written into `docs/` and their Korean editions.

Out:

- **The rules of Owlery's merges.** A neutral check other than `inspection` holds no merge, and a neutral `inspection` holds the delegated merge, as today (G3). The issue's second *Done when* item keeps them.
- **The answer a person gives when a release opens**, "Owlery merges and tags it", in `apps/desktop/src/shared/protocol-release.ts`. Its words are #1395's subject, and *Overlap with the release* names what #1395 reads of this work.
- **The run's own title on a neutral row**, such as "Skipped for a hotfix branch: no cleared inspection at the head commit". The rollup gives no title (G2), and a read of each neutral run's title is a new call to GitHub (*What the daemon could do beyond the issue*).
- **The workflow runs of a head and the runs at a tag** (`apps/desktop/src/daemon/head-runs.ts`, `apps/desktop/src/daemon/tag-runs.ts`). They decide a merge or name a failed tag, and store and show no state of a check (G4).
- **A pull request an earlier build stored and the daemon no longer reads**, a merged or a closed one. Its store holds no conclusion to read again, so it keeps the states that build stored (S9).
- **A view of the screenshot run with a neutral row** (G11). The phase's `app` case shows the row in the built app, and a shot would add a view, a switch of the stand-in for `gh` and a paragraph of `docs/design.md` for the same fact.
- **The sentences that hold a merge while a check runs**, such as "Owlery merges once every check has passed", in `apps/desktop/src/daemon/chain/pull-request.ts` and `apps/desktop/src/daemon/release-close.ts`. They are said only while a check runs, where no neutral check is in question, as #1375 left them for a skipped one.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 The version | Given the tree after the phase, the `version` of `apps/desktop/package.json` and `.github/workflows/owlery-inspection.yml` are as H1 states. | `apps/desktop/test/records-place-workflow-text.test.ts`, which reads both files in the tree. |
| S2 A neutral run reads neutral | Given a `CheckRun` entry whose `status` is `COMPLETED`, when its `conclusion` is `NEUTRAL`, then its check's state is `neutral`. For `SUCCESS` it is `passed`, for `SKIPPED` `skipped`, for every other conclusion and for none `failed`, and before `COMPLETED` it is `pending`, as before. A `StatusContext` reads as before. | A `logic` case of the reading in `apps/desktop/test/pull-request-checks.test.ts`: the issue's third *Done when* item. |
| S3 The result and the merge | Given checks that are passed and neutral, the result is `passed`. Every check neutral gives `passed`. A neutral check beside a pending one gives `pending`, and beside a failed one `failed`. A pull request whose `inspection` concluded `NEUTRAL` reads `passed` and not inspected, and the delegated merge holds it with today's sentence. A pull request whose `inspection` concluded `SUCCESS` and another check `NEUTRAL` is owed its delegated merge wherever the other conditions owe it, as before. | A `logic` case of the result, and one of the delegated merge with a neutral check other than `inspection` in the list. The case of `apps/desktop/test/pull-request.test.ts` named in G3 holds the read of a neutral `inspection`. |
| S4 The order kept | Given more than 50 checks, the 50 kept are the failed ones first, then the pending, the neutral, the skipped and the passed ones, each kind in the order GitHub lists them, and the count of them all is the count GitHub listed. | A `logic` case of the order. |
| S5 The view's row | Given an open pull request with a check that concluded neutral, its view lists the check with the words "Neutral" and the mark `no-agent`, and opens its address as any row does. No row of a neutral check says "Passed", offers "Show output" or holds a pick. | A `logic` case of the view's facts, and the phase's `app` case. |
| S6 The words of the result | Given an open pull request whose result reads `passed`, N being the count of the kept checks that are neutral and M of those that are skipped. Where N is 0, the line's second row and the view's result say what #1375 made them say, unchanged. Where N is above 0 and a kept check passed, both say "Checks passed, N neutral", followed by ", M skipped" where M is above 0, as "Checks passed, 1 neutral, 3 skipped". Where N is above 0 and no kept check passed, and the daemon kept every check GitHub listed, both say "N checks neutral", "check" for one, followed by ", M skipped" where M is above 0, as "1 check neutral, 2 skipped". Where N is above 0, no kept check passed and GitHub listed more than the daemon kept, the count of the kind listed last among the kept takes "or more", since a check left out may be of that kind or have passed: "N or more checks neutral" where M is 0, and "N checks neutral, M or more skipped" otherwise. No words of a result `passed` say "Checks passed" where no kept check passed. The words of a running, a failed and an absent result are as today. | `logic` cases of the line's words in `apps/desktop/test/view-line.test.ts`, and the phase's `app` case for the view's result. |
| S7 The merge's hint | Given the destination choice where the work item's merge is Owlery's, the hint says "Owlery merges the pull request into <base> once its inspection is cleared at its head and every check has passed, concluded neutral or was skipped.", followed by today's sentence on the branches Owlery never merges into. | The cases of `apps/desktop/test/view-route.test.ts` and `apps/desktop/test/work-item-form.test.ts` that pin the hint. |
| S8 GitHub's own answer | Given #1394 on GitHub (G2), when the daemon's read of a pull request in `apps/desktop/src/daemon/github.ts` reads it through the person's `gh`, then `inspection` reads `neutral`, `unit`, `app` and `slowdowns` read `skipped`, the other checks `passed`, the result `passed`, and `inspected` false. | The phase's run on the real path. |
| S9 A store of an earlier build | Given a `repositories.json` an earlier build wrote, whose stored pull request holds `passed` for a check that concluded neutral, the daemon reads it as written, and the next read of the open pull request stores `neutral`. A stored `neutral` is read back as `neutral`. | A case of the store's reader with a stored `neutral`. |
| S10 An earlier build reads this build's store | Given a `repositories.json` this build wrote that holds a `neutral` check, a daemon of an earlier build keeps the file aside and starts with no repositories, as `docs/architecture.md` *State lives in three places* states for a file a later build wrote. | Read: that rule. This work adds no case, since it cannot change an earlier build's code. |
| S11 A window of this build on an earlier daemon | Given a window of this build attached to a daemon of an earlier build, the daemon sends no `neutral`, and the window draws the states it sends, as before. | The `logic` cases of S5 and S6, whose lists without a neutral check give today's words. |

## User flow

The work changes no flow a user follows: the work item's view and line say other words for a check that concluded neutral, and no step a person takes is added, removed or reordered.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | After the phase, `apps/desktop/package.json` holds `"version": "0.10.1"`, and `.github/workflows/owlery-inspection.yml` is the text `apps/desktop/src/daemon/records-place.ts` writes for `0.10.1`: the step `the check, at Owlery 0.10.1` clones `--branch v0.10.1`, and where that fails, `--branch release/v0.10.1`. | The running app's version, which the update compares and "About Owlery" names; the package workflow's check of a tag against the version; the check `inspection` of each pull request into the release branch; every other work item of the release, which takes both lines when it merges the release branch; the settle of the release. |
| H2 | A check of a pull request, as the daemon stores it in `repositories.json` and in the look and sends it to a window, has the `state` `pending`, `passed`, `failed`, `skipped` or `neutral`, spelt so. `neutral` is a `CheckRun` that completed with the conclusion `NEUTRAL`. The pull request's `checks` keeps its values `none`, `pending`, `passed` and `failed` and its rule, a neutral or a skipped check counting as a passed one. Its `list` holds at most 50 checks, in the order of *Scope* item 4. | The window of the same build: the view's rows and result, and the line's words. The daemon's reader of its own store, of this build and of a later one. A daemon of an earlier build, which refuses the store (S10). The delegated merge and the release's close, which read `checks` alone. |

## What the daemon could do beyond the issue

The daemon reads every pull request of every work item, each check's rollup at its head, and the records of each work item's inspection. Three things it could do with them lie beyond this issue's scope, so each is a follow-up draft for the orchestrator to file or drop:

- **Say on a neutral row why the check judged nothing.** The rollup gives no title (G2). One read of the check run by its id would give the title, "Skipped for a hotfix branch: no cleared inspection at the head commit" or "Draft: judged when it is ready", and the row could show it under its words. Beyond the scope: a new call to GitHub for each neutral run at each read.
- **Join a neutral `inspection` to the count of hotfix pull requests.** Owlery records each pull request it opens on a hotfix branch without a cleared inspection and shows how many there have been (`docs/iadd.md` *What holds for every workflow*, item 7). A neutral `inspection` on a ready pull request is the same fact read from GitHub, so the daemon could count a hotfix pull request a person opened outside Owlery too. Beyond the scope.
- **Count the neutral checks in the line's words.** Inside the scope, cheap: *Scope* item 5 holds it, since a line that says "Checks passed" over a neutral `inspection` is the issue's own symptom in the inbox.

## Rule changes

- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: The work item's line shows whether the checks run, passed or failed, names the first that failed, and says how many checks GitHub skipped, and the view says "Skipped" on the row of each, never "Passed", since a job a workflow's condition left out ran nothing (#1375).
  to: The work item's line shows whether the checks run, passed or failed, names the first that failed, and says how many checks concluded neutral and how many GitHub skipped. The view says "Neutral" or "Skipped" on the row of each, never "Passed", since a check that concluded neutral judged neither way, as the check `inspection` of a draft or of a hotfix branch without a cleared inspection does, and a job a workflow's condition left out ran nothing (#1375, #1383).
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: the newest run of every check and of every workflow at the pull request's own head has passed or was skipped, the check `inspection` having concluded `SUCCESS` among them
  to: the newest run of every check and of every workflow at the pull request's own head has passed, concluded neutral or was skipped, the check `inspection` having concluded `SUCCESS` among them
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 작업의 줄은 검사가 도는지, 통과했는지, 실패했는지를 보이고, 처음 실패한 검사의 이름을 말하고, GitHub가 건너뛴 검사가 몇 개인지 말합니다. 작업 화면은 건너뛴 검사의 행마다 "Passed"가 아니라 "Skipped"라고 씁니다. 워크플로의 조건이 뺀 잡은 아무것도 돌리지 않았기 때문입니다(#1375).
  to: 작업의 줄은 검사가 도는지, 통과했는지, 실패했는지를 보이고, 처음 실패한 검사의 이름을 말하고, 중립으로 끝난 검사와 GitHub가 건너뛴 검사가 각각 몇 개인지 말합니다. 작업 화면은 그런 검사의 행마다 "Passed"가 아니라 "Neutral"이나 "Skipped"라고 씁니다. 중립으로 끝난 검사는 draft PR이나 합격한 검수가 없는 hotfix 브랜치의 검사 `inspection`처럼 어느 쪽으로도 판정하지 않았고, 워크플로의 조건이 뺀 잡은 아무것도 돌리지 않았기 때문입니다(#1375, #1383).
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: PR 자신의 head에서 모든 검사와 모든 워크플로의 가장 새 실행이 통과했거나 GitHub가 건너뛰었고,
  to: PR 자신의 head에서 모든 검사와 모든 워크플로의 가장 새 실행이 통과했거나, 중립으로 끝났거나, GitHub가 건너뛰었고,
- change
  file: docs/aicd.md
  section: What holds for every workflow
  from: the newest run of every check GitHub lists on that head has passed or was skipped, the check `inspection` having concluded `SUCCESS`, and the newest run of each workflow of GitHub's Actions on that head has ended and passed or was skipped:
  to: the newest run of every check GitHub lists on that head has passed, concluded neutral or was skipped, the check `inspection` having concluded `SUCCESS`, and the newest run of each workflow of GitHub's Actions on that head has ended and passed, concluded neutral or was skipped:
- change
  file: docs/aicd.ko.md
  section: 모든 워크플로에 성립하는 것
  from: GitHub가 그 head에 늘어놓는 검사마다 가장 새 실행이 통과했거나 GitHub가 건너뛰었으며 그중 검사 `inspection`이 `SUCCESS`로 끝났고, 그 head에서 GitHub Actions의 워크플로마다 가장 새 실행이 끝나 통과했거나 GitHub가 건너뛴 동안뿐입니다
  to: GitHub가 그 head에 늘어놓는 검사마다 가장 새 실행이 통과했거나, 중립으로 끝났거나, GitHub가 건너뛰었으며 그중 검사 `inspection`이 `SUCCESS`로 끝났고, 그 head에서 GitHub Actions의 워크플로마다 가장 새 실행이 끝나 통과했거나, 중립으로 끝났거나, GitHub가 건너뛴 동안뿐입니다

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The conclusion `NEUTRAL` among the conclusions that pass a check run | `apps/desktop/src/daemon/pull-request-checks.ts#PASSING_CONCLUSIONS` | The reading gives `NEUTRAL` its own state (*Scope* item 2), and the result counts it as before (*Scope* item 3). |
| The assertion that a check run concluded `NEUTRAL` reads `passed` | `apps/desktop/test/pull-request-checks.test.ts#reads a check run as pending until it completes, then passed for success and neutral, skipped for skipped (#1375, S2), and failed for every other conclusion` | It held the defect itself. S2's case holds `NEUTRAL` as `neutral` beside `SUCCESS` as `passed` and `SKIPPED` as `skipped`, and S3's cases hold that the result and the merge do not change. |

Framed 2026-12-17 by framer, before the build.
