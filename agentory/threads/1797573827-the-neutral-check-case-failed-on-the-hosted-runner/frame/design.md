# Design: the neutral check's case of pull-request-comments-view failed once on the hosted runner (#1516)

## Grounding

The tree as read at `d0c815568`.

| Policy clause | What it fixes for this work |
|---|---|
| `CLAUDE.md` *Framing and research*, the bullet on naming what produces a symptom | The frame names what produced the 30 s wait before it frames a fix, and frames the change of what produced it (rows G4 to G7 below; `frame/plan.md` *Alternatives considered*). |
| `docs/testing.md` *Waits*, the rule opening **A case presses the window through `apps/desktop/test/built-app.ts#BuiltApp`** and the rule opening **A case that reads the daemon's record, its store or git after an act it sent** | A press of the window waits for the state that lets it land, and a case reads what an act changed only after the daemon's sign that it answered the act. The refresh's press is held to both by *Scope* items 1 to 4, and the rule of *Rule changes* names the refresh's press as one more such press. |
| `docs/testing.md` *The runs of a work item*, the rule opening **A phase that adds or changes a case of the layers** | A phase that changes a built-app case runs its file slowed once, and a crafter who fixes a case that failed on the hosted runner shows it red that way first. G8 shows the slowed run does not reach this failure, so the red is shown by the case of *Scope* item 5. |
| `docs/architecture.md` *Overall layout*, and `scripts/file-sizes.mjs` | The press of the refresh with its answer awaited is a subject of its own and stands in a module of its own (*Scope* item 1). `apps/desktop/test/built-app.ts` stands at 790 lines against the guide of 800 and the limit of 1000 (G11). |
| `agentory/config.json`, the `screenshots` entry of `Check inputs` | It selects `apps/desktop/test/screenshots-check.ts`, `apps/desktop/test/screenshots-comments.ts` and `apps/desktop/test/screenshots-views.ts`, which *Scope* item 4 changes, so the phase owes the screenshot run (`frame/plan.md` *Phases*). |

- **G1** (executed: `gh run view 50233302332 --job 154928375661 --attempt 1 --log`). The hosted `app` job ran the built-app files three at once. In `apps/desktop/test/pull-request-comments-view.test.ts` the skipped check's case passed in 777 ms, and the neutral check's case failed after 30099 ms with `the window never showed the view's result counting the neutral check`, from its wait on `#pull-request-checks`. The message named no missed press and no page loaded anew. `gh run view 50233302332 --json headSha,attempt,conclusion` gives attempt 2 at `319d1809a` as `success`.
- **G2** (read: `apps/desktop/test/pull-request-comments-view.test.ts`). The skipped check's case presses `#refresh-lists`, waits for "Checks passed, 1 skipped" and reads the rows. The neutral check's case then changes the `gh` stand-in's answer and presses `#refresh-lists` again at once, with nothing between that waits for the earlier press's answer. Every press of the button in the file after its first follows an earlier press in the same way.
- **G3** (read: `apps/desktop/src/renderer/refresh.ts`, header and `refresher`). The window keeps one refresh request at a time, and a press while one is under way sends nothing. The request ends at the daemon's `done` or `error` of its id, or at the window's own wait.
- **G4** (read: `apps/desktop/src/daemon/daemon-clients.ts`, `answerReadLists` and `readOutside`). The daemon sends a `readLists` its `inbox` and `done` only once its read of git has ended and the watch's turn that reads the open pull requests has ended, or 5 s have passed. The watch's turn sends every client its own `inbox` as the turn ends (`apps/desktop/src/daemon/daemon-pull-request.ts`, `scheduleWatch`), so a window can draw the refresh's result before the refresh's `done`.
- **G5** (read: `apps/desktop/src/daemon/daemon-pull-request.ts`, `readPullRequest`, and `apps/desktop/src/daemon/github.ts`, `PR_REST_POLL_MS`). The daemon itself handles a `readLists` that arrives while `gh` is asked: the pull request stays due and the next turn reads it at once. A pull request whose checks completed is otherwise read again only after `PR_REST_POLL_MS`, so after a dropped press nothing reads the stand-in's new answer within the case's 30 s.
- **G6** (executed: probe `test_tmp_refresh_press.test.ts`, run once at `d0c815568` in a clone, with `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs` in `apps/desktop`). In the case's own order, a press, a press of the work item's line and a wait for the result, 12 refreshes at full speed: in 1 of 12 the button still read `aria-busy="true"` when the result showed, and its `done` came 65 ms after the result. In the other 11 the `done` came 1 ms to 11 ms after it. Each refresh's page events read: the watch's `inbox` drew the result first, then the answer's `inbox` and `done`.
- **G7** (executed: the same probe run). The probe held a refresh under way with the stand-in's view answer sleeping 4 s, changed the answer to the neutral check's once both views had started, and pressed the button again. The window sent one `readLists` in all. At the first request's `done`, and 8 s after it, `#pull-request-checks` read "Checks passed, 1 skipped", and the stand-in saw no view call after the two first ones. A press after the button came to rest drew "Checks passed, 1 neutral". This is the hosted failure's path: the case's second press met the first request under way and was dropped, and the view kept the earlier answer for the whole wait.
- **G8** (executed: probe `test_tmp_refresh_slowed.test.ts`, the order of G6 for 20 refreshes, run once with `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1`). In none of the 20 did the button read busy when the result showed. The slowed run slows the window's page, which handles the watch's `inbox` and the `done` in turn, and not the daemon, whose read of git makes the gap of G4.
- **G9** (executed: `git grep -n -e 'click("#refresh-lists")' -e 'getElementById("refresh-lists").click()' d0c815568 -- apps/desktop/test`, then each other line holding `refresh-lists` in `apps/desktop/test` read). The window presses of the button by built-app code stand in `daemon-restart.test.ts`, `draft-releases-view.test.ts`, `notification-click.test.ts`, `pull-request-comments-view.test.ts`, `question-screen.test.ts`, `screenshots-check.ts`, `screenshots-comments.ts` and `screenshots-views.ts`. The files of the layers `daemon` and `logic` that send `readLists` send it to the daemon, which drops none (G5), and no code of `apps/desktop/src` other than the button's click calls the window's refresh (read: `apps/desktop/src/renderer/renderer.ts`, `apps/desktop/src/renderer/sidebar.ts`).
- **G10** (read: the files of G9). The press of `notification-click.test.ts` is the file's one press and its fact is the button's forms while it works. The press of `question-screen.test.ts` is the file's one press, and it is no fact of the case, so it goes through the module like the others (round 1 finding 1). The presses of `daemon-restart.test.ts` press a stand-in daemon that does not answer, which is their fact. The presses of `notification-click.test.ts` and `daemon-restart.test.ts` hold as they stand. The presses of `draft-releases-view.test.ts` go through its own `refresh`, which waits for the answer after the press, and through `refreshBehind`, which waits for none, since the button stands behind a modal dialog there. The presses of the three screenshot helpers each follow an earlier press of the same run with no wait for its answer.
- **G11** (executed: `wc -l apps/desktop/test/built-app.ts`; read: `scripts/file-sizes.mjs`). `apps/desktop/test/built-app.ts` holds 790 lines. The guide is 800 lines and the limit 1000. `BuiltApp`'s `until` names in its failure what it waited for, a missed press and a page loaded anew, and no value of the page.
- **G12** (read: `apps/desktop/test/answered-acts.ts`, header). Its subject is the window's signs that the daemon answered an act pressed in a work item's Changes tab and carried out in git: a stage, an unstage and a commit.
- **G13** (read: `docs/testing.ko.md` *기다림*). The Korean edition holds the section the rule of *Rule changes* is added to, so the rule is added there too.

## Scope

In:

1. `apps/desktop/test/refresh-press.ts`, a new module: a built-app case's press of the sidebar's refresh button that is taken and answered. It presses only once the window holds no refresh request under way, and returns once the request its press sent has ended (S1). It also presses the button by the page's own click, for a case whose button stands behind a modal dialog.
2. Each press of `#refresh-lists` in `apps/desktop/test/pull-request-comments-view.test.ts` goes through the module of item 1 (S1, S4).
3. Each press of `#refresh-lists` in `apps/desktop/test/draft-releases-view.test.ts`, its `refreshBehind` presses among them, goes through the module of item 1 (S1).
4. Each press of `#refresh-lists` in `apps/desktop/test/screenshots-check.ts`, `apps/desktop/test/screenshots-comments.ts` and `apps/desktop/test/screenshots-views.ts` goes through the module of item 1 (S1).
5. A case in `apps/desktop/test/pull-request-comments-view.test.ts` holds S1, and is shown red with the module's wait before its press removed. The file is named here because the check line of *Rule changes* names it.
6. The waits of the skipped and the neutral check's cases on `#pull-request-checks` name in their failure the text the element held at their last read (S3).
7. The rule of *Rule changes*, in `docs/testing.md` and `docs/testing.ko.md`.

Out:

- The window's drop of a press made while a refresh request is under way (G3). It is the product's documented behaviour, and the button shows a read under way. Changing it changes what a person sees, which the issue does not ask (`frame/plan.md` *Alternatives considered*; *What the daemon could do beyond the issue*).
- The presses of `notification-click.test.ts` and `daemon-restart.test.ts`, which hold as they stand (G10).
- The files of the layers `daemon` and `logic` that send `readLists`, which the daemon does not drop (G9).
- A value of the page in the failure of every `BuiltApp` wait. Item 6 gives it to the two waits the issue names, and no other failure asks for it.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 A press after an earlier refresh still under way | Given a refresh request under way whose reads took GitHub's earlier answer, when a case presses the refresh through the module of *Scope* item 1 after GitHub's answer changed, then the module's press is sent only after that request ended, the module returns once its own request ended, and the view shows GitHub's later answer. | The case of *Scope* item 5, shown red with the module's wait before its press removed. |
| S2 The neutral and skipped check's cases | Given the file's cases in their order, when the neutral check's case presses the refresh right after the skipped check's case read its result, then the view counts the neutral check, in the file's runs at full speed, slowed, and on the hosted runner. | The file's runs in the phase (`frame/plan.md` *Phases*), and the hosted `app` job of the release's pull request into `main`. |
| S3 A wait on the checks' result that runs out | Given the skipped or the neutral check's case, when its wait on `#pull-request-checks` runs out, then its failure names the text `#pull-request-checks` held at the wait's last read. | A run of the case with the text it waits for changed to one the view never shows, its message read, and the change taken back. |
| S4 The rest of the file | Given every other case of `apps/desktop/test/pull-request-comments-view.test.ts`, when its presses go through the module, then it passes as before. | The file's runs in the phase. |

## User flow

The work changes no flow a user follows.

## Data & interfaces

The work has no handover: the module of *Scope* item 1 is built and called in one phase, and no program outside the suite reads it.

## Rule changes

- add
  file: docs/testing.md
  section: Waits
  to: **A built-app case presses the sidebar's refresh button through `apps/desktop/test/refresh-press.ts`, which presses only once the window's earlier refresh request has ended, and returns once the request its own press sent has ended.** The window keeps one refresh request at a time and drops a press made while one is under way (`apps/desktop/src/renderer/refresh.ts`). The daemon answers a request only once its read of git has ended, and the watch's own `inbox` can draw the request's result before that, so a case that reads the result and presses again can press into the request still under way. Its press then reaches no daemon, and the pull request it was to read again is read only at the watch's next read of it. On 2026-12-18 the hosted `app` job of release 0.10.2's pull request into `main` failed `apps/desktop/test/pull-request-comments-view.test.ts`'s case of a neutral check so after 30 s, and a probe at full speed saw a refresh's result before its answer in 1 press of 12 (issue #1516). A case whose fact is the press as it stands, such as the button's forms while it works or a press that a daemon of another build does not answer, presses the button itself.
    check: apps/desktop/test/pull-request-comments-view.test.ts
- add
  file: docs/testing.ko.md
  section: 기다림
  to: **빌드한 앱의 테스트는 사이드바의 새로 고침 버튼을 `apps/desktop/test/refresh-press.ts`로 누릅니다. 이 도우미는 창의 앞선 새로 고침 요청이 끝난 뒤에만 누르고, 자기 누름이 보낸 요청이 끝나면 돌아옵니다.** 창은 새로 고침 요청을 한 번에 하나만 두고, 요청이 진행 중일 때 누른 것은 버립니다(`apps/desktop/src/renderer/refresh.ts`). 데몬은 git 읽기가 끝난 뒤에야 요청에 답하는데, 감시가 따로 보내는 `inbox`가 그보다 먼저 요청의 결과를 그릴 수 있습니다. 그래서 결과를 읽고 바로 다시 누르는 테스트는 아직 진행 중인 요청 위에 누를 수 있습니다. 그 누름은 데몬에 닿지 않고, 다시 읽으려던 풀 리퀘스트는 감시가 다음에 읽을 때에야 읽힙니다. 2026-12-18에 릴리스 0.10.2의 `main` 대상 풀 리퀘스트에서 호스팅 러너의 `app` 잡이 이렇게 `apps/desktop/test/pull-request-comments-view.test.ts`의 중립 검사 테스트를 30초 뒤에 실패시켰고, 전속력으로 돌린 프로브는 12번 누른 가운데 1번에서 요청의 답보다 결과를 먼저 보았습니다(이슈 #1516). 누름 그 자체가 사실인 테스트, 예를 들어 버튼이 일하는 동안의 모양이나 다른 빌드의 데몬이 답하지 않는 누름을 보는 테스트는 버튼을 직접 누릅니다.
    check: apps/desktop/test/pull-request-comments-view.test.ts

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| A copy of the wait for the refresh's answer | `apps/desktop/test/draft-releases-view.test.ts#refresh` | `apps/desktop/test/refresh-press.ts` (*Scope* item 1) |

## What the daemon could do beyond the issue

- `beyond the scope`: the window could keep one press made while a refresh request is under way and send it once that request ends, so a person's press after a change on GitHub always gets a read that began after the press. Today the press is dropped (G3, G7), and the button's turning arrows are all that says so. This changes what a person sees, so it waits for its own issue (draft in the follow-ups the framer handed back).
- `beyond the scope`: the daemon reads every check result of a release's pull request. Where its `app` job fails, it could read the job's log, name each case that failed with its message, and list the earlier hosted runs at which the same case failed, so a case that fails once is filed with the runs it failed in before.
- No part of the daemon is inside the scope and cheap: the defect stands in the suite's presses, and the daemon already keeps a pull request due for a request that comes while `gh` is asked (G5).

Framed 2026-12-18 by framer, before the build.
