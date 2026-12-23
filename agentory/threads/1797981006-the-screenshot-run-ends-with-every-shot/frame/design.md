# Design: the screenshot run ends with every shot (#1209)

The tree as read at `4c779c3ec`.

What still stands of the issue at that commit:

- The wait can still fail, and `frame/grounding.md` F1 to F4 name what makes it fail. Two appearances of the dialog that come about 60 s apart meet it. No run reported since 2026-12-15 met it, because the views added since then put the appearances about 90 s apart. This work makes the shots cheaper, which brings them back near 60 s.
- The limit stands as reported. One case draws every theme under 300 s, and three themes need about 590 s (F6).
- The collision of two builds in `apps/desktop/dist/`, which one comment names, is not this issue's and no longer stands. Issue #1607 held it, and pull request #1630 gave each run of the suite a build folder of its own.

## Scope

In:

1. **The adoptions views ask a second time only after an answer GitHub gave just now** (S1, S2). The two views are `adoptions-search` and `adoptions-counted` of `apps/desktop/test/screenshots-adoptions.ts`. Each asks once. Where the dialog says that the answer is one the daemon kept, the view has what its shot shows. Where the answer is a new one, the view asks once more, and the daemon's minute then runs from that new answer. The decision stands in a module of its own, `apps/desktop/test/screenshots-kept.ts`, which starts no app, so a case of the layer `logic` holds it.
2. **Each theme of the run is a case of its own, and each case's limit follows the shots it draws** (S3 to S7). The cases stand in `apps/desktop/test/screenshots.test.ts`, in this order: one case for each theme asked for, which draws that theme's views but those of `LAST_VIEWS`; one case that draws the views of `LAST_VIEWS` in every theme asked for; and one case that holds what the run asserts of all its shots and of the calls of `gh`. H1 states the limits.
3. **A shot is taken once its view stands at rest, and no fixed time is waited for** (S8). At rest means that the view's own wait has come, that each motion of the page that ends has ended, a terminal's scrollbar that a scroll put up among them, and that the page has drawn since. A motion that never ends, such as the turning mark of a work item at work, is not waited for. The judgment stands in a module of its own, `apps/desktop/test/screenshots-rest.ts`.
4. **Each view waits for what its shot shows, where the fixed time hid that it did not** (S8). The probe of F7 found these: `pick-asks` and `pick-remembered` (the plan of the picked issue's name), `rewrite-failed` (the sheet's records), `merge-lapsed` (the sheet's lapsed inspection), `came-back-sheet` (the commit in the sheet's head), `adoptions-listed` (the count of commits the inbox draws behind the dialog) and `pull-request-hotfix` (a strip 14 pixels wide at the terminal's right edge: the terminal's own scrollbar, which stands for half a second after a scroll and then fades). `merge-hotfix` joins them, since issue #1363 names it with `merge-lapsed`. Each view that shows a terminal waits for the lines its pane prints: `view`, `parked`, `reviewed`, `inspection-only`, `inspection-alone`, `direct`, `judged-direct`, `frame`, `build`, `took`, `setup-failed`, `tabs`, `usage`, `tabs-more` and `pull-request-hotfix`. One run finds only the arrivals that came late in that run, so phase 2 takes the probe again, at full speed and slowed, and each further view it finds is in this item. Phase 2's fix pass found three more under late lists: `settings` (the repository that keeps a worktree ready), `machine-hold` (the ready worktree's row gone before the scroll) and `release-proposal-asked` (the count of agents in the status line). The run hides the scrollbars the system draws, since no read of the page tells when they fade.
5. **A view that changes git and waits for the change in the lists the daemon sends presses the refresh a person presses** (S9), through `apps/desktop/test/refresh-press.ts`. The places are the way to the front and the way back of `check-move`, `way-back` and `came-back-sheet`, and the way back of `merge-lapsed`. So are the views that commit to the repository's branch and show the inbox behind a dialog, `adoptions`, `adoptions-plan`, `adoptions-search`, `adoptions-counted`, `adoptions-mark`, `records`, `settle` and `carry`, with the ways back of `adoptions-mark`, `settle` and `carry`. The two direct clicks of the refresh button in `merge-hotfix` go through the same helper, as issue #1540 asks. The way to the front of `merge-lapsed` keeps its wait for the watch: a refresh there also has the daemon read the pull request again, and the stand-in for `gh` then gives another head than the one the view's sentence is about.
6. **The two new modules join the `screenshots` entry of `Check inputs` in `agentory/config.json`**, which names each file of the run by its path.
7. **`docs/design.md` and `docs/testing.md` state the rules**, in both editions (`## Rule changes`).

Out:

- The daemon and the window. The daemon keeps an answer for one minute and says so, as `docs/aicd.md` states, and the runs of F1 to F3 show it doing that. The defect of the kept answers is in the views' code. Phase 1's run met a second cause, which is the window's: the dialog "Open a release" draws the daemon's answers to its own requests while the mouse's button is down, and a press one of them meets gets no click. The view `release-proposal-asked` waits for both answers before it picks, and the window's repair is issue #1645's.
- The interval at which every built-app case reads the page, 100 ms, in `apps/desktop/test/waits.ts`. It is the whole suite's, and it was not measured apart.
- A run that draws only the views named to it. Views depend on the ones before them (F9), so it is a work item of its own (*What the daemon could do beyond the issue*).
- The times and hashes of the scene's commits, which issue #1478 holds, and the blinking caret of a field (F7).

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 The kept answer runs out between two requests | Given the daemon's answer to the view's request is almost a minute old. When the view asks, is answered from the kept answer, and the minute ends. Then the view takes that first answer and asks no more, and its wait has come. | A case in `apps/desktop/test/screenshot-command.test.ts` that calls the module of *Scope* item 1 over the daemon's own `GitHubAnswers` with a clock the case moves. It is red where the module always asks twice. |
| S2 No kept answer | Given the daemon keeps no answer, or one older than a minute. When the view asks. Then it asks a second time after the new answer, and the second answer is the kept one. A refusal, or an answer that is still not a kept one after the second request, fails the view with a sentence that names what the dialog said. | Cases in the same file. |
| S3 All three themes | Given nothing else runs on the machine. When a person runs `OWLERY_SCREENSHOT_THEMES=all pnpm --filter @owlery/desktop run screenshots`. Then the run ends with 0, and the folder holds one file for each view in each appearance of each theme. | The run itself, by phase 1's crafter under whatever load stands, and by the orchestrator alone on the machine (`frame/questions.md` Q1). |
| S4 The slowed run | Given `OWLERY_TEST_SLOW=1` and no theme named. When the run is taken. Then it ends with 0 and every shot of Night watch. | The run itself, by each phase's crafter. |
| S5 A view fails | Given a view of one theme fails. When its case ends. Then that case fails and names the view's wait as today, the files written before it stay, every later case of the run is skipped, and the run ends with 1. The failed view's way back did not run, so the page and the repository stand in a state no later view expects. | A case in `apps/desktop/test/screenshot-command.test.ts` where the skipping is decided by a function, and otherwise the run with a view broken by hand, once, by phase 1's crafter. |
| S6 A theme that does not exist, and a run that is no screenshot run | Given `OWLERY_SCREENSHOT_THEMES` names no theme. When the screenshot run starts. Then it fails with today's sentence before the app starts. Given the same variable and no `OWLERY_SCREENSHOTS`. When the suite runs. Then the file is skipped and does not fail. | The case of `themesAsked` in `apps/desktop/test/screenshot-command.test.ts`, and one run of the file with each environment by phase 1's crafter. |
| S7 One run, one folder | Given a run of more than one theme. When it writes its shots. Then all of them stand in the one folder the run names at its end, under the file names of today, and no two of them hold the same bytes. | The run's last case. |
| S8 A shot shows its view whole | Given a view whose answer from the daemon comes after the view's screen has opened. When its shot is taken. Then the shot shows the answer. | Phase 2's probe: each view captured at rest and again 300 ms later, as F7 took it. The two differ in nothing but a blinking caret or cursor. |
| S9 A view waits for the daemon's read of git | Given a view that commits, or takes a commit back. When it waits for the window to show that. Then the wait ends with the daemon's answer to the refresh. | The run, with the times of these views read beside F8. |
| S10 Two runs at once | Given another screenshot run holds the scene's folder. When a run starts. Then it waits, as today, and the wait counts toward no case's limit. | `apps/desktop/test/screenshots-folder.test.ts`, unchanged. |

## User flow

The work changes no flow a user follows. It changes test code, two documents and one entry of a configuration file.

## What the daemon could do beyond the issue

- **Name only the shots that changed after a merge of the base.** The daemon could compare each shot taken again with the committed one. Issue #1487 holds it, and issue #1478 has to come first.
- **Start the screenshot run beside the broad gate.** Issue #1619 holds it.
- **Name a run whose files no commit took.** Issue #616 holds it.
- **Take only the views a change can reach.** A work item that changes one dialog today draws every view of every theme it asks for. The daemon knows the paths the change touched and could ask for the views that draw them. No open issue holds it. The run would first need views that each stand without the ones before them (F9).

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The limit of a case that draws shots is the suite's case limit, `CASE_MS` of `apps/desktop/scripts/state-bound.mjs`, plus 5,000 ms for each shot the case draws. The 5,000 ms is one constant. Its comment names the runs it was set from (F6), says that a measured run is no more than half the limit, and says what else bounds it (F10). At 97 views that is 1,000 s for a theme's case (188 shots) and 90 s, 120 s or 150 s for the case of `LAST_VIEWS` in one, two or three themes. | Phase 2, which reads its run against it; a person who adds a view, who changes no limit; `node apps/desktop/scripts/limits.mjs`, which prints each limit |
| H2 | The title of a theme's case holds the theme's name as `THEMES` of `apps/desktop/src/shared/appearance.ts` spells it, and no other case's title holds it. | A person or an agent that names one theme's case to the launcher with `-t` |
| H3 | The modules are `apps/desktop/test/screenshots-kept.ts` (phase 1) and `apps/desktop/test/screenshots-rest.ts` (phase 2), and each phase adds its own to the `screenshots` entry of `Check inputs`. | The program that reads `agentory/config.json` to say which runs a change owes |

The command, its three variables, the names of the files and the line that names the folder at the run's end stay as they are. That line is also printed after a case failed, and for a run of one case.

## Rule changes

- add
  file: docs/testing.md
  section: Waits
  to: **A case that shows an answer a program keeps for a time reads from the first answer whether it was the kept one, and asks again only where it was not.** A case that asks twice and expects the second answer to be the kept one fails where the time runs out between the two, since the first may be answered from an answer kept long before. The screenshot run's views of GitHub's search and of a source's count asked twice at each appearance. The daemon keeps such an answer for a minute, and a run whose appearances came a minute apart failed there (issue #1209).
    check: apps/desktop/test/screenshot-command.test.ts
- add
  file: docs/testing.ko.md
  section: 기다림
  to: **프로그램이 얼마 동안 보관하는 답을 보이는 테스트는 첫 답이 보관해 둔 답인지를 읽고, 아닐 때에만 다시 묻습니다.** 두 번 묻고 둘째 답이 보관해 둔 답이기를 기대하는 테스트는, 두 물음 사이에 보관하는 시간이 끝나면 실패합니다. 첫 답이 오래전에 보관해 둔 답일 수 있기 때문입니다. 스크린샷 실행에서 GitHub 검색과 출처의 사본 수를 보이는 화면은 나올 때마다 두 번 물었습니다. 데몬은 그런 답을 1분 동안 보관하므로, 같은 화면이 1분 간격으로 나온 실행이 거기서 실패했습니다(이슈 #1209).
    check: apps/desktop/test/screenshot-command.test.ts
- add
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  to: **Each theme of the screenshot run is a case of its own, and a case's limit follows the shots it draws.** The limit is the suite's case limit and 5 s for each shot, so a view added to the run changes no limit, and a theme that fails names itself. A run measured on 2026-12-23 took 1.0 s a shot, and 2.5 s a shot slowed. The views of a release's proposal are drawn in one case after every theme's. Once a case fails, the later ones are skipped, since the failed view left the page and the repository as no other view expects them.
    check: apps/desktop/test/screenshots.test.ts apps/desktop/test/screenshot-command.test.ts
- add
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  to: **스크린샷 실행은 테마마다 테스트 하나를 두고, 테스트의 제한 시간은 그 테스트가 찍는 장수를 따릅니다.** 제한 시간은 테스트 묶음의 제한 시간에 한 장마다 5초를 더한 값입니다. 그래서 화면을 더해도 제한 시간을 고치지 않고, 실패한 테마는 자기 이름을 댑니다. 2026-12-23에 잰 실행은 한 장에 1.0초, 느리게 돌린 실행은 한 장에 2.5초가 걸렸습니다. 릴리스 제안의 화면은 모든 테마 다음에 테스트 하나에서 찍습니다. 테스트 하나가 실패하면 그 뒤의 테스트는 건너뜁니다. 실패한 화면이 페이지와 저장소를 다른 화면이 예상하지 않는 상태로 남기기 때문입니다.
    check: apps/desktop/test/screenshots.test.ts apps/desktop/test/screenshot-command.test.ts
- add
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  to: **The screenshot run takes a shot once its view stands at rest, and waits for no fixed time.** Each view waits until the window shows what its shot is for, the daemon's answers among it. The run then waits until each motion of the page that ends has ended and the page has drawn again. The page cannot read when a scrollbar the system draws fades, or whether it fades at all, which follows the machine's pointing device, so a shot shows none. A fixed pause of 300 ms stood there before, took a third of the run, and hid that seven views were not yet whole when their own wait had ended. A view that changes git and waits for the change in the lists the daemon sends presses the refresh button and waits for its answer, and does not wait for the daemon's next look at git, except where the refresh would change what the view shows.
    check: apps/desktop/test/screenshots.test.ts
- add
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  to: **스크린샷 실행은 화면이 멈춘 뒤에 찍고, 정해진 시간을 기다리지 않습니다.** 화면마다 그 스크린샷이 보이려는 것이 창에 나올 때까지 기다리며, 데몬의 답도 거기에 듭니다. 그다음 실행은 끝이 있는 움직임이 모두 끝나고 페이지가 다시 그려질 때까지 기다립니다. 시스템이 그리는 스크롤 막대가 언제 사라지는지, 사라지기는 하는지는 컴퓨터에 연결된 마우스나 트랙패드에 따라 다르고 페이지가 읽을 수 없으므로, 스크린샷에는 나오지 않습니다. 전에는 그 자리에 300밀리초의 고정된 기다림이 있었는데, 실행 시간의 3분의 1을 썼고, 화면 일곱 개가 자기 기다림이 끝났을 때 아직 다 그려지지 않았다는 것을 가렸습니다. git을 바꾸고 그 바뀜이 데몬이 보내는 목록에 나오기를 기다리는 화면은 새로 고침 단추를 누르고 그 답을 기다리며, 데몬이 다음에 git을 볼 때를 기다리지 않습니다. 새로 고침이 화면이 보이려는 것을 바꾸는 자리는 예외입니다.
    check: apps/desktop/test/screenshots.test.ts

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The second request each appearance of the two views makes whatever the first answer said | `apps/desktop/test/screenshots-adoptions.ts#adoptionViews` | `apps/desktop/test/screenshots-kept.ts` decides whether a second request is owed. |
| The one case that draws every shot, with its limit of 300 s and the comment that sets it from runs of 2026-12-07 | `apps/desktop/test/screenshots.test.ts`, the case that opens "writes a PNG file of the window's size for each view" | The cases of *Scope* item 2 draw the same shots. The run's last case keeps every assertion the case made of all the shots and of the calls of `gh`. H1 replaces the limit. |
| The fixed pause of 300 ms before each shot | `apps/desktop/test/screenshots.test.ts#rest` | `apps/desktop/test/screenshots-rest.ts` and the waits of *Scope* item 4. |

Framed 2026-12-23 by framer, before the build.
