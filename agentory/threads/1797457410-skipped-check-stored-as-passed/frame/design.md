# Design: the daemon stores a check GitHub skipped as passed (#1375)

## Grounding

The tree as read at `77ade5581`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/roadmap.md` *Releases and the tracker*, the bullet opening **Each release is built on a release branch of its own** | "The first of those pull requests moves the version." The milestone's description, read on 2026-12-17, orders this work first in its track, so it carries the version move as phase 1 (*Scope* item 1, H1). |
| `docs/iadd.md` *What holds for every workflow*, item 7 | Owlery merges only where "the newest run of every check GitHub lists on that head has passed". A check GitHub skipped lets the merge through today (G1), and a pull request into a release branch skips jobs by design (G2). So the pull request's one result keeps counting a skipped check with the passed ones (*Scope* item 3), and `## Rule changes` writes "or was skipped" into the item. |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the rules opening **After a cleared inspection the daemon pushes the commit it read** and **Once every work item of a release that is not archived has merged** | The first says "The work item's line shows whether the checks run, passed or failed, and names the first that failed." The line gains the count of the skipped checks (*Scope* item 5), and `## Rule changes` writes it. The second states the release's merge on "has passed", and gains "or was skipped" for the reason of item 7 above. |
| `docs/architecture.md` *State lives in three places*, the rule opening **A daemon that cannot read `repositories.json` keeps the file aside** | A file a later build wrote, in a shape the reading build does not read, is kept aside, and the daemon starts with no repositories. This is what a daemon of an earlier build does with a store that holds the new state (S9). The rule is why this work does not reshape the store to spare that daemon (`frame/plan.md` *Alternatives considered*). |
| `docs/testing.md` *The runs of a work item* | The runs each phase's *Verified by* cell names: the listing of `node apps/desktop/scripts/tests-reading.mjs`, the launcher, the typecheck, and the slowed run of a `process`, `daemon`, `pty` or `app` file whose cases a phase adds or changes. |

**G1. What produces the symptom.** Read: in `apps/desktop/src/daemon/pull-request-checks.ts` the set of the conclusions that pass a completed check run holds `SUCCESS`, `NEUTRAL` and `SKIPPED`, and the reading of one rollup entry gives every member of that set the state `passed`. The case of `apps/desktop/test/pull-request-checks.test.ts` opening "reads a check run as pending until it completes, then passed for success, neutral and skipped" asserts it. The producer stands in the repository and is what the issue asks to change, so the frame changes it.

**G2. What GitHub gives for a skipped job.** Executed on 2026-12-17: `gh pr view 1378 --json baseRefName,statusCheckRollup` on #1378, #72's pull request into `release/v0.9.0`, which `gh pr view 1378 --json state,headRefName,baseRefName,mergedAt` read as merged on 2026-12-16 from `feat/72-lapsed-inspection-fix-and-new-one-as-one`. Its rollup lists `unit`, `app` and `slowdowns` of the workflow `check` as `CheckRun` entries with `status` `COMPLETED` and `conclusion` `SKIPPED`, each with a `startedAt`. It lists `changes`, `records`, `check` and `inspection` as `COMPLETED` and `SUCCESS`. These are the three jobs the issue names. A skipped job is a completed run, so the reading reaches the conclusion, and no reading by status alone tells it apart.

**G3. Who reads the pull request's one result.** Read: `apps/desktop/src/daemon/chain/pull-request.ts`, for the merge the person delegated, and `apps/desktop/src/daemon/release-close.ts`, for the release's merge, hold the merge unless the result reads `passed`. `apps/desktop/src/shared/line-state.ts` gives the line its state from the result alone, and `apps/desktop/src/renderer/view/notifications.ts` compares that state, not the words. A structural assumption of *Scope* item 3: while the result keeps its four values and its rule, no merge, no line state and no notification changes.

**G4. Who reads a check's own state.** Executed: `git grep -n -E 'PASSING_CONCLUSIONS|PullRequestCheck\b|CHECK_SAYS|LISTED_FIRST|pullRequestSays|"Checks passed"|one of three|isCheck\(' 77ade5581 -- apps/desktop docs`, then a read of each place it printed and of each reader of a pull request's `list`. The places, and what each does with the new state:

- `apps/desktop/src/daemon/pull-request-checks.ts`: the reading and the order of the kept checks (*Scope* items 2 and 4).
- `apps/desktop/src/shared/protocol-github.ts`: the type of a check, whose comment says its state is "read into one of three" (*Scope* item 2).
- `apps/desktop/src/daemon/github.ts`: the reader of a stored pull request, which refuses a check whose state is none of the three, and the copy it makes (*Scope* item 2).
- `apps/desktop/src/renderer/view/facts.ts`: the words and the mark of each check's row, and the result's words in the view (*Scope* items 4 and 5).
- `apps/desktop/src/renderer/view/line.ts`: the words of the line's second row (*Scope* item 5).
- `apps/desktop/src/shared/line-state.ts`: a comment that points at those words. It holds as it stands, since it names the function and not the words.
- `apps/desktop/src/daemon/check-failures.ts`, `apps/desktop/src/daemon/chain/pull-request.ts` and `apps/desktop/src/daemon/release-close.ts`: each reads only the checks whose state is `failed`, so a skipped check is no event, no pick and no named failure. They hold as they stand.
- `apps/desktop/src/daemon/pull-request-watch.ts`: keys the merge it asks again on the list, so the first read after the update asks a held merge once more, which the delegated merge answers as before. It holds as it stands.
- `apps/desktop/test/pull-request-checks.test.ts` asserts the old state (`## Removes`). `apps/desktop/test/view-line.test.ts` and `apps/desktop/test/screenshots-check.ts` assert "Checks passed" on lists with no skipped check, which hold.
- No document of `docs/` printed. The sentences of `docs/` this work changes were found by reading the sections of the clauses above.

**G5. The store reads a check through one reader.** Read: `apps/desktop/src/daemon/repositories.ts` and `apps/desktop/src/daemon/last-look.ts` take a stored pull request only where the reader in `apps/desktop/src/daemon/github.ts` takes it, and a refused work item refuses the whole `repositories.json`. A structural assumption of *Scope* item 2 and of S9.

**G6. The workflow runs of a head are read apart.** Read: `apps/desktop/src/daemon/head-runs.ts` reads the workflow runs of a head for the merge alone. It passes a run that concluded `success`, `neutral` or `skipped`, and stores and shows nothing of it. It is out of scope (*Scope*).

**G7. The mark a skipped row takes exists.** Read: `apps/desktop/src/renderer/view/facts.ts` types a check row's mark as a headless session's mark, which holds `no-agent`, and `apps/desktop/src/renderer/column.ts` draws a check's row with the icon of that mark. `apps/desktop/src/renderer/view/approval-line.ts` draws a place "Not started" with `no-agent`. So the row of a check that ran nothing takes a mark the window already draws, in every theme of `apps/desktop/src/renderer/themes.css`.

**G8. What the version move changes.** Read: `apps/desktop/test/records-place-workflow-text.test.ts`, the case opening "holds Owlery's own workflow to the one a setup writes for the app's version", reads the `version` of `apps/desktop/package.json` in the tree and expects `.github/workflows/owlery-inspection.yml` to equal, whole, the text `apps/desktop/src/daemon/records-place.ts` writes for that version. Executed: `git show 439300dd4`, release 0.9.0's move, changed outside its records the version, the step's name `the check, at Owlery <version>` and the two clone lines `--branch v<version>` and `--branch release/v<version>`, and no other line of the two files. A structural assumption of phase 1.

**G9. The pin's fallback.** Executed on 2026-12-17: `git ls-remote origin refs/heads/release/v0.10.0 refs/tags/v0.10.0 refs/tags/v0.9.0` listed the branch `release/v0.10.0` and the tag `v0.9.0`, and no tag `v0.10.0`. The workflow clones the tag and, where that fails, the release branch, so the pin serves from the branch until the tag exists.

**G10. The sizes a check holds.** Executed: `wc -l` gives `pull-request-checks.ts` 170, `facts.ts` 502, `line.ts` 340, `protocol-github.ts` 154, `github.ts` 785, `pull-request-checks.test.ts` 155, `view-line.test.ts` 858, `pull-request.test.ts` 547 and `repositories.test.ts` 721. `scripts/file-sizes.mjs` sets the guide at 800 lines and the limit at 1000 for `apps/desktop/src` and `apps/desktop/test`. The work adds a few lines to each source file, so none of them passes the guide. `view-line.test.ts` stands past the guide already, so a case added there is named by `node scripts/file-sizes-notice.mjs --grew`, and the proofer judges it.

**G11. The screenshot run owes no new shot.** Read: the `screenshots` entry of `Check inputs` in `agentory/config.json` selects `apps/desktop/src/renderer/`, so phase 2 owes the run. No answer of the stand-in for `gh`, `apps/desktop/test/fixtures/sample-gh/gh`, lists a check concluded `SKIPPED`, so no view of the run draws a skipped row, and no shot changes.

**G12. The policy root has no index.** Read: `docs/` holds no `README.md`, so each `file:` of `## Rule changes` is the document whose section states the rule, with its `.ko.md` edition.

## Scope

In:

1. **The version moves to the release's version**, which the milestone `release: 0.10.0` names as 0.10.0 (read 2026-12-17), in the places release 0.9.0's move changed (G8). H1 states both files.
2. **A check run GitHub concluded `SKIPPED` is stored and sent as `skipped`.** The reading in `apps/desktop/src/daemon/pull-request-checks.ts` gives it the new state, the type of a check in `apps/desktop/src/shared/protocol-github.ts` holds it, and the reader and the copy of a stored pull request in `apps/desktop/src/daemon/github.ts` take it. H2. S2, S8 and S9.
3. **The pull request's one result counts a skipped check with the passed ones**, so no merge Owlery makes or holds changes (G3). H2. S3.
4. **The kept checks are listed failed first, then pending, then skipped, then passed**, each kind in GitHub's order, and the view draws a skipped check's row with the words "Skipped" and the mark `no-agent` (G7). H2. S4 and S5.
5. **The line's second row and the view's result say how many checks GitHub skipped**, in `apps/desktop/src/renderer/view/line.ts` and `apps/desktop/src/renderer/view/facts.ts`. S6.
6. **The operations of `## Rule changes`** are written into `docs/` and their Korean editions.

Out:

- **A check run that concluded `NEUTRAL` stays `passed`.** GitHub concludes `NEUTRAL` for a run that ran and judged neither way, which is not the issue's class of a job that did not run. Its own state is a follow-up the orchestrator files (*What the daemon could do beyond the issue*).
- **The workflow runs of a head** (G6). They decide the merge alone, which stays as it is, and are stored and shown nowhere.
- **The rules of Owlery's merges.** A skipped check holds no merge, as today (G3).
- **A pull request an earlier build stored and the daemon no longer reads**, a merged or a closed one. Its store holds no conclusion to read again, so it keeps the states that build stored (S8).
- **A view of the screenshot run with a skipped row** (G11). Phase 2's `app` case shows the row in the built app. A shot would add a view, a switch of the stand-in for `gh` and a paragraph of `docs/design.md` for the same fact.
- **The sentences that hold a merge while a check runs**, such as "Owlery merges once every check has passed", in `apps/desktop/src/daemon/chain/pull-request.ts` and `apps/desktop/src/daemon/release-close.ts`. They are said only while a check runs, where no skipped check is in question.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 The version | Given the tree after phase 1, the `version` of `apps/desktop/package.json` and `.github/workflows/owlery-inspection.yml` are as H1 states. | `apps/desktop/test/records-place-workflow-text.test.ts`, which reads both files in the tree. |
| S2 A skipped run reads skipped | Given a `CheckRun` entry whose `status` is `COMPLETED`, when its `conclusion` is `SKIPPED`, then its check's state is `skipped`. For `SUCCESS` and `NEUTRAL` it is `passed`, for every other conclusion and for none it is `failed`, and before `COMPLETED` it is `pending`, as before. A `StatusContext` reads as before. | A `logic` case of the reading. |
| S3 The result and the merge | Given checks that are passed and skipped, the result is `passed`. Every check skipped gives `passed`. A skipped check beside a pending one gives `pending`, and beside a failed one `failed`. A pull request whose jobs GitHub skipped and whose `inspection` concluded `SUCCESS` is owed its delegated merge wherever the other conditions owe it, as before. | A `logic` case of the result, and one of the delegated merge with a skipped check in the list. |
| S4 The order kept | Given more than 50 checks, the 50 kept are the failed ones first, then the pending, the skipped and the passed ones, each kind in the order GitHub lists them, and the count of them all is the count GitHub listed. | A `logic` case of the order. |
| S5 The view's row | Given an open pull request with a skipped check, its view lists the check with the words "Skipped" and the mark `no-agent`, and opens its address as any row does. No row of a skipped check says "Passed", offers "Show output" or holds a pick. | A `logic` case of the view's facts, and phase 2's `app` case. |
| S6 The words of the result | Given an open pull request whose result reads `passed`: where no kept check is skipped, the line's second row and the view's result say "Checks passed", as today. Where some kept checks are skipped and one at least passed, both say "Checks passed, N skipped", N being the count of the kept checks that are skipped. Where every kept check is skipped and the daemon kept every check GitHub listed, both say "Checks skipped"; where every kept check is skipped but GitHub listed more than the daemon kept, both say "N or more checks skipped", N being the count kept, since a check left out may have passed. The words of a running, a failed and an absent result are as today. | `logic` cases of the line's words and of the view's facts, and phase 2's `app` case for the view's result. |
| S7 GitHub's own answer | Given #1378 on GitHub (G2), when the daemon's read of a pull request in `apps/desktop/src/daemon/github.ts` reads it through the person's `gh`, then `unit`, `app` and `slowdowns` read `skipped`, the other checks `passed`, and the result `passed`. | Phase 2's run on the real path. |
| S8 A store of an earlier build | Given a `repositories.json` an earlier build wrote, whose stored pull request holds `passed` for a check GitHub skipped, the daemon reads it as written, and the next read of the open pull request stores `skipped`. A stored `skipped` is read back as `skipped`. | A case of the store's reader with a stored `skipped`. |
| S9 An earlier build reads this build's store | Given a `repositories.json` this build wrote that holds a `skipped` check, a daemon of an earlier build keeps the file aside and starts with no repositories, as `docs/architecture.md` *State lives in three places* states for a file a later build wrote. | Read: that rule and its cases in the earlier build. This work adds no case, since it cannot change an earlier build's code. |
| S10 A window of a later build | Given a window of this build attached to a daemon of an earlier build, the daemon sends no `skipped`, and the window draws the states it sends, as before. | The `logic` cases of S5 and S6, whose lists without a skipped check give today's words. |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | After phase 1, `apps/desktop/package.json` holds `"version": "0.10.0"`, and `.github/workflows/owlery-inspection.yml` is the text `apps/desktop/src/daemon/records-place.ts` writes for `0.10.0`: the step `the check, at Owlery 0.10.0` clones `--branch v0.10.0`, and where that fails, `--branch release/v0.10.0`. | The running app's version, which the update compares and "About Owlery" names; the package workflow's check of a tag against the version; the check `inspection` of each pull request into the release branch; every other work item of the release, which takes both lines when it merges the release branch; the settle of the release. |
| H2 | A check of a pull request, as the daemon stores it in `repositories.json` and in the look and sends it to a window, has the `state` `pending`, `passed`, `failed` or `skipped`, spelt so. `skipped` is a `CheckRun` that completed with the conclusion `SKIPPED`. The pull request's `checks` keeps its values `none`, `pending`, `passed` and `failed` and its rule, a skipped check counting as a passed one. Its `list` holds at most 50 checks, in the order of *Scope* item 4. | The window of the same build: the view's rows and result, and the line's words. The daemon's reader of its own store, of this build and of a later one. A daemon of an earlier build, which refuses the store (S9). The delegated merge and the release's close, which read `checks` alone. |

## What the daemon could do beyond the issue

The daemon reads every pull request of every work item, the base's rules on GitHub and each work item's broad gate. Three things it could do with them lie outside this issue's scope, so each is a follow-up draft for the orchestrator to file or drop:

- **Say where a skipped job's work did run.** A pull request into a release branch skips `unit` and `app` because the work item's broad gate ran the suite on the owner's Mac. The daemon already reads the gate's record at the head, so a skipped row could name the commit the broad gate ran the suite at.
- **Say when a check the base requires was skipped.** GitHub lets a required check that concluded `SKIPPED` through. The daemon reads the base's rules for the merge method, so the view could mark a skipped check the rules require.
- **Read `NEUTRAL` as its own state.** A hotfix branch's `inspection` concludes `NEUTRAL` titled "Skipped for a hotfix branch", and the view says "Passed" for it (*Scope*, Out).

## Rule changes

- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: The work item's line shows whether the checks run, passed or failed, and names the first that failed.
  to: The work item's line shows whether the checks run, passed or failed, names the first that failed, and says how many checks GitHub skipped, and the view says "Skipped" on the row of each, never "Passed", since a job a workflow's condition left out ran nothing (#1375).
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: check: apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/daemon-pull-request.test.ts apps/desktop/test/issues.test.ts apps/desktop/test/pull-request-owed.test.ts apps/desktop/test/pull-request-watch.test.ts apps/desktop/test/pull-request-find.test.ts apps/desktop/test/pull-request-checks.test.ts apps/desktop/test/head-runs.test.ts apps/desktop/test/base-tip.test.ts apps/desktop/test/merge-turns.test.ts apps/desktop/test/merge-method.test.ts
  to: check: apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/daemon-pull-request.test.ts apps/desktop/test/issues.test.ts apps/desktop/test/pull-request-owed.test.ts apps/desktop/test/pull-request-watch.test.ts apps/desktop/test/pull-request-find.test.ts apps/desktop/test/pull-request-checks.test.ts apps/desktop/test/head-runs.test.ts apps/desktop/test/base-tip.test.ts apps/desktop/test/merge-turns.test.ts apps/desktop/test/merge-method.test.ts apps/desktop/test/view-line.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: the newest run of every check and of every workflow at the pull request's own head has passed, the check `inspection` having concluded `SUCCESS` among them
  to: the newest run of every check and of every workflow at the pull request's own head has passed or was skipped, the check `inspection` having concluded `SUCCESS` among them
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 작업의 줄은 검사가 도는지, 통과했는지, 실패했는지를 보이고 처음 실패한 검사의 이름을 말합니다.
  to: 작업의 줄은 검사가 도는지, 통과했는지, 실패했는지를 보이고, 처음 실패한 검사의 이름을 말하고, GitHub가 건너뛴 검사가 몇 개인지 말합니다. 작업 화면은 건너뛴 검사의 행마다 "Passed"가 아니라 "Skipped"라고 씁니다. 워크플로의 조건이 뺀 잡은 아무것도 돌리지 않았기 때문입니다(#1375).
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: check: apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/daemon-pull-request.test.ts apps/desktop/test/issues.test.ts apps/desktop/test/pull-request-owed.test.ts apps/desktop/test/pull-request-watch.test.ts apps/desktop/test/pull-request-find.test.ts apps/desktop/test/pull-request-checks.test.ts apps/desktop/test/head-runs.test.ts apps/desktop/test/base-tip.test.ts apps/desktop/test/merge-turns.test.ts apps/desktop/test/merge-method.test.ts
  to: check: apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/daemon-pull-request.test.ts apps/desktop/test/issues.test.ts apps/desktop/test/pull-request-owed.test.ts apps/desktop/test/pull-request-watch.test.ts apps/desktop/test/pull-request-find.test.ts apps/desktop/test/pull-request-checks.test.ts apps/desktop/test/head-runs.test.ts apps/desktop/test/base-tip.test.ts apps/desktop/test/merge-turns.test.ts apps/desktop/test/merge-method.test.ts apps/desktop/test/view-line.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: PR 자신의 head에서 모든 검사와 모든 워크플로의 가장 새 실행이 통과하고,
  to: PR 자신의 head에서 모든 검사와 모든 워크플로의 가장 새 실행이 통과했거나 GitHub가 건너뛰었고,
- change
  file: docs/iadd.md
  section: What holds for every workflow
  from: the newest run of every check GitHub lists on that head has passed, the check `inspection` having concluded `SUCCESS`, and the newest run of each workflow of GitHub's Actions on that head has ended and passed:
  to: the newest run of every check GitHub lists on that head has passed or was skipped, the check `inspection` having concluded `SUCCESS`, and the newest run of each workflow of GitHub's Actions on that head has ended and passed or was skipped:
- change
  file: docs/iadd.ko.md
  section: 모든 워크플로에 성립하는 것
  from: GitHub가 그 head에 늘어놓는 검사마다 가장 새 실행이 통과했으며 그중 검사 `inspection`이 `SUCCESS`로 끝났고, 그 head에서 GitHub Actions의 워크플로마다 가장 새 실행이 끝나 통과한 동안뿐입니다
  to: GitHub가 그 head에 늘어놓는 검사마다 가장 새 실행이 통과했거나 GitHub가 건너뛰었으며 그중 검사 `inspection`이 `SUCCESS`로 끝났고, 그 head에서 GitHub Actions의 워크플로마다 가장 새 실행이 끝나 통과했거나 GitHub가 건너뛴 동안뿐입니다

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The conclusion `SKIPPED` among the conclusions that pass a check run | `apps/desktop/src/daemon/pull-request-checks.ts#PASSING_CONCLUSIONS` | The reading gives `SKIPPED` its own state (*Scope* item 2), and the result counts it as before (*Scope* item 3). |
| The assertion that a check run concluded `SKIPPED` reads `passed` | `apps/desktop/test/pull-request-checks.test.ts#reads a check run as pending until it completes, then passed for success, neutral and skipped` | It held the defect itself. S2's case holds `SKIPPED` as `skipped` beside `SUCCESS` and `NEUTRAL` as `passed`, and S3's cases hold that the result and the merge do not change. |

Framed 2026-12-17 by framer, before the build.
