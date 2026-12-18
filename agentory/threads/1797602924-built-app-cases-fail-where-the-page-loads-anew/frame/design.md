# Design: 1797602924-built-app-cases-fail-where-the-page-loads-anew

## Grounding

The tree as read at `180d4abe6`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/testing.md` *Waits*, the rule opening **A case that reloads the window's page from the page itself does it through `apps/desktop/test/built-app.ts#BuiltApp`'s reload** | A reload the case asks for already returns only once the new page has loaded and marks it in the same read. *Scope* item 1 gives the harness's start the same footing, and the rule of `## Rule changes` stands beside this one. |
| `docs/testing.md` *The layers*, the rule opening **A behaviour is tested at the lightest layer that can show it** | The wait and the mark are held by a case of the layer `logic` over a stand-in debugging session (*Scope* item 3), and the built-app files keep what needs the window. |
| `docs/testing.md` *The runs of a work item* | The phase's *Verified by* cell: the files the listing names for the phase's paths, the built-app files among them in one batch through `test:app`, and the typecheck. |
| `docs/architecture.md` *Overall layout*, with `scripts/file-sizes.mjs` | The telling of the window's documents apart is placed in a module of its own (*Scope* item 2), since `apps/desktop/test/built-app.ts` already stands past the guide (G10). |
| `CLAUDE.md` *Framing and research*, the rule opening **Each framer's spawn prompt asks it to name, before it frames a fix of a symptom, what produces that symptom** | G5 names what produces the symptom, and the frame changes it rather than each file's wait (`frame/plan.md` *Alternatives considered*). |

**G1** (read) `apps/desktop/test/built-app.ts`: the start of the built app polls the window's debugging port for the first target of type `page`, whatever address the port lists for it, opens a session on it, reads `document.hasFocus()`, writes the mark that tells a later document from this one into the window's global `__builtAppDocument`, slows the page where `OWLERY_TEST_SLOW` asks, reads the page's size and returns. No read of it waits for the page the app's main process loads. A failed wait or a failed evaluate adds a clause that opens `; the page loaded anew under the case` wherever the mark it reads differs from the one it set.

**G2** (read) `apps/desktop/src/main/main.ts`: the window is made, and its page is loaded with `loadFile` from `index.html` beside the built main script. The window refuses every other navigation but a reload of the page it shows.

**G3** (executed, `grep -rn "location.reload\|\.reload(\|loadFile\|loadURL" apps/desktop/src` at `180d4abe6`) The window's page loads anew from three places of the app, and no other: the main process's first `loadFile`; `apps/desktop/src/renderer/renderer.ts`, which reloads one second after its socket to the daemon closes; and `apps/desktop/src/renderer/removal.ts`, which reloads after the person's "Restart Daemon…".

**G4** (executed) Probe runs of the built app through the suite's own harness, in a clone under the framer's scratch directory at `180d4abe6`. The clone's renderer kept each close of its socket to the daemon in `sessionStorage`, and the clone's daemon logged each close its hello timer made; neither edit changes what the window or the daemon does. Each start read, at once after the start returned and then every 500 ms for 8 s, whether the harness's mark stood, the page's address, and the navigation type of the page's document (`performance.getEntriesByType("navigation")`). The command, in `<clone>/apps/desktop`, was `PROBE_OUT=<file> PROBE_STARTS=10 PROBE_AT=<1 or 2> OWLERY_TEST_ALONE=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_reload.test.ts`, run on 2026-12-18:

| Run | Starts, at once | 1-minute load at the starts | Starts that returned with the mark in a document that was not the window's own page |
|---|---|---|---|
| 1 | 10, 5 at once | 11.3 to 11.6 | 0 |
| 2, under `OWLERY_TEST_SLOW=1`, each page reloaded once through the harness's reload after the first read | 20, 10 at once | 11.0 to 14.0 | 8 |
| 3 | 20, 10 at once | 18.6 to 26.1 | 4 |
| 4 | 20, 10 at once | 13.5 to 15.6 | 0 |

In each such start the first read either threw in the document the start had marked or found no mark, and every later read for 8 s found the window's own page, `dist/index.html`, with no mark and the navigation type `navigate`: the window's first load, not a reload. No read of the 70 starts found a document of the navigation type `reload` that no read asked for, none recorded a close of the page's socket to the daemon, and no start left a process standing at its stop.

**G5** (executed) What produces the symptom is the harness's start (G1), in the repository: it reads and marks whichever document the window holds when the port first lists its page, and under load that is the window's empty first document, ahead of the window's own page. The window's own page then loads under the first case. In the clone, with the main process's `loadFile` held by 200 ms, 600 ms and 1,500 ms (`PROBE_LOAD_DELAY_MS=<ms> PROBE_STARTS=3 PROBE_AT=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_reload.test.ts`, 2026-12-18), every start of the 9 failed inside the harness's start, with a message that opens `Runtime.evaluate of "document.hasFocus()": {"code":-32000,"message":"Inspected target navigated or closed"}; the page loaded anew under the case`.

**G6** (executed, `node test_tmp_first_target.mjs <clone>/apps/desktop <Electron binary> <port>` three times, 2026-12-18) With no load, the port first listed the window's page about 360 ms after the app's start, and listed it already at the address `dist/index.html`. The address the port lists is where the page goes, so a choice of target by its address does not tell the empty first document from the window's own page.

**G7** (executed, `node test_tmp_hello.mjs <clone>/apps/desktop <Electron binary> <hold ms> 3`, 2026-12-18) The daemon's 2 s hello timer (`apps/desktop/src/daemon/daemon-clients.ts`) did not close a socket whose hello was sent at once while the daemon was stopped with `SIGSTOP` for 1,500 ms or for 2,500 ms: each of 6 tries was answered with `ready`. A page that sends its hello more than 2 s after the daemon accepted its socket would be closed and would reload (G3), and no run of G4 recorded such a close.

**G8** (read) What G5 accounts for in each part the issue lists, read from each part's report and each file's code, and shown by no run of those files:
- #1041: `apps/desktop/test/archive-earlier-daemon.test.ts` starts the app in its hook and presses in its first case with no wait between, so the press can be out when the window's own page commits, and a call out at that moment fails with an error of the port, of which "Execution context was destroyed" is one.
- #654: a read of `document.getElementById("machine-dialog")` in the window's empty first document reads `null`.
- #305: the clause "the page loaded anew under the case" in scenario 14's failures is what every failure of a case says once its start marked the empty first document. That the fourth, fifth or sixth tab never showed is not accounted for by G5.

**G9** (executed, at `180d4abe6`) `git grep -l "BuiltApp.start(" -- apps/desktop/test | wc -l` printed 49. `git grep -n "loaded anew"` and `git grep -n "__builtAppDocument"` name, outside `apps/desktop/test/built-app.ts`: `apps/desktop/test/built-app-navigation.test.ts`, whose cases match the clause's opening words and read the global `__builtAppDocument`; and `apps/desktop/test/role-bundle-app.test.ts`, whose words "a page loaded anew" are its own message and read nothing of the harness's. `git grep -n "focusedAtStart"` names `apps/desktop/test/korean-input.test.ts`, which asserts it is false, and `apps/desktop/test/keyboard-trail.ts`, which prints it.

**G10** (executed, `wc -l apps/desktop/test/built-app.ts` at `180d4abe6`) 801 lines, past the guide of 800 and under the limit of 1,000 that `scripts/file-sizes.mjs` sets for `apps/desktop/test`.

**G11** (read) `apps/desktop/src/package/package.ts`: the check of a packaged app reads the window's status line through the port and reads again until it holds the sentence it waits for, so a read in the empty first document only reads again. It holds as it stands.

**G12** (executed, `sysctl -n hw.ncpu`) The owner's Mac has 10 cores, so the launcher holds 10 slots and `OWLERY_TEST_ALONE=1` took all of them for runs 1 to 4 of G4. The rate of G4 at 10 apps at once stands within the load other sessions put on the Mac at the time, which the 1-minute loads of G4 record.

## Scope

In:

1. The harness's start of the built app, in `apps/desktop/test/built-app.ts`, returns only once the window shows the page the app's main process loads (G2) and that page has loaded, and sets the mark in that page in the same read that finds it, as the reload's wait does (S1, S2, S4, S5). A read of the port that meets the navigation is the empty first document leaving, and the start reads again. The focus the start reports is read in that page, before anything emulates the focus, so `apps/desktop/test/korean-input.test.ts` and `apps/desktop/test/keyboard-trail.ts` read it as they stand (G9).
2. The telling of the window's documents apart stands in a module of its own, `apps/desktop/test/page-documents.ts`: the start's wait for the window's own page, the mark it sets, and the clause a failure adds where the page loaded anew, which also says how that page came (S3, H2, H3). `apps/desktop/test/built-app.ts` calls it.
3. The module's case of the layer `logic`, with a stand-in for the debugging session, stands in `apps/desktop/test/page-documents.test.ts` (H1).
4. The rule of `## Rule changes`, in `docs/testing.md` and `docs/testing.ko.md`.

Out:

- Each file's own fix. Each part of #1315 keeps its issue and its *Done when*, and merges on its own. This work closes none of them and does not close #1315, which closes when every part has closed. The orchestrator cuts no new issue for them, since each part is an issue already:
  - #1041, `archive-earlier-daemon.test.ts`'s press that met "Execution context was destroyed": G8 names what navigated the window. Its *Done when* asks for a count of consecutive passing `app` runs, which only runs after this work merges can give.
  - #654, `machine-dialog.test.ts`'s null read on the hosted runner: its *Done when* asks for a hosted run that names the cause, or ten hosted `app` jobs that pass, which a draft pull request into `main` gives after this work merges.
  - #305, scenario 14's wait for the shell tabs: after this work a failure of it says that the page loaded anew only where it did (S2), so its next failure tells the tabs' own cause from a new page. Its cause stays its own (G8).
- The window's reload one second after its socket to the daemon closes, and after "Restart Daemon…" (G3). A person relies on both to find the daemon again, and no run of G4 recorded either under a case.
- The daemon's hello timer, which held each hello sent in time (G7).
- The process left standing at the app's stop that the issue's first comment quotes from #73's runs: no start of G4 left one, and nothing of this work reads it.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 The start under load | Given the port lists the window's page before the window's own page is in it, when a case starts the app, then the start returns with the window's own page loaded and marked, and the case's first call runs in that page. | The logic case of *Scope* item 3, with a stand-in session that answers first from another document; the held-load run and the load run of `frame/plan.md` *Phases*. |
| S2 No new page, no clause | Given the window's page did not load anew after the start or the case's last reload, when a wait or an evaluate fails, then its message says nothing of a new page. | `apps/desktop/test/built-app-navigation.test.ts`, its case opening "says nothing of a new page". |
| S3 A new page says how it came | Given the window's page loaded anew under the case, when a wait or an evaluate fails, then its message says that the page loaded anew under the case, and whether the new page came by a reload the page asked for or by a load of the window's page. | The logic case of *Scope* item 3, and `apps/desktop/test/built-app-navigation.test.ts`, its case opening "says in a failed wait and in a failed evaluate that the page loaded anew". |
| S4 The window's own page never comes | Given the window's own page does not load within the bound for a state, when a case starts the app, then the start fails naming the window's page as what it waited for and what it last read, and stops the app as a failed start does. | The logic case of *Scope* item 3. |
| S5 A read meets the navigation | Given a read of the start is out when the window's own page commits, when the port answers it with `Inspected target navigated or closed`, then the start reads again, and does not fail. | The logic case of *Scope* item 3, and the held-load run of `frame/plan.md` *Phases*. |
| S6 Many apps at once | Given ten built-app starts at once on the owner's Mac, when each returns, then each holds the mark in the window's own page. | The load run of `frame/plan.md` *Phases*. |

## User flow

The work changes no flow a user follows: it changes the suite's harness and one rule of the suite's document.

## What the daemon could do beyond the issue

- The daemon could write one line into its log each time a window's connection closes in a way the daemon did not ask for, with how long the connection stood and the code it closed with. The window reloads at each such close (G3), so a reload a person meets would name its cause as this work's clause does in the suite. It is a feature outside this issue, which changes no product code.
- The daemon runs the suite's heavy commands through its runner, so it could keep each failed case's message with the machine's load at the run, across work items and sessions, and count how often each case fails once and passes on its next run. Today the issues of the suite gather those sightings by hand in comments, as #305's thread does, and #1517 asks that a case's message be kept.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The case of the layer `logic` that holds the rule of `## Rule changes` stands in `apps/desktop/test/page-documents.test.ts`, the path the rule's `check:` line names. | `agentic rules --check` and the pull request check, which refuse a `check:` line naming no file of the repository; the settle, which writes the rule. |
| H2 | The clause a failed wait or a failed evaluate adds where the page loaded anew under the case keeps its opening words `the page loaded anew under the case`, after `; `, and adds after them how the new page came. Where the page did not load anew, no clause is added. | `apps/desktop/test/built-app-navigation.test.ts`, whose cases match those words and their absence; a person or an agent who searches a failed run's output for them, as the reports of #305, #654 and #1315 quote them. |
| H3 | The mark stays in the window's global `__builtAppDocument`, which a document the harness did not wait on does not carry. | `apps/desktop/test/built-app-navigation.test.ts`, which waits for a page that holds no mark. |

## Rule changes

- add
  file: docs/testing.md
  section: Waits
  to: **The harness's start of the built app, in `apps/desktop/test/built-app.ts`, returns once the window shows the page the app's main process loads and that page has loaded, and sets the mark that tells a later page from it in that page, so a case's first call runs in the window's own page, and a failure says that the page loaded anew only where it did, and how it came.** The debugging port lists the window's page before the window's first load has put the app's page in it, and a start that read the first page the port listed read and marked the window's empty first document wherever that load came late. On 2026-12-18, of 40 starts of the built app ten at a time on the owner's Mac, at 1-minute loads of 13.5 to 26.1, 4 returned with the mark in that empty document, and the window's own page then loaded under the case. With the window's load held 200 ms to 1.5 s, each start failed at its first read with `Inspected target navigated or closed` (issue #1315). `archive-earlier-daemon.test.ts`, whose first case presses at once after the start, had failed that press with "Execution context was destroyed" (issue #1041).
    check: apps/desktop/test/page-documents.test.ts
- add
  file: docs/testing.ko.md
  section: 기다림
  to: **`apps/desktop/test/built-app.ts`에 있는 빌드한 앱 하네스의 시작은 창이 앱의 메인 프로세스가 불러오는 페이지를 보이고 그 페이지가 다 불러와진 뒤에 돌아오며, 뒤에 온 페이지를 그것과 가르는 표시를 그 페이지 안에 둡니다. 그래서 테스트의 첫 호출은 창 자신의 페이지에서 돌고, 실패는 페이지가 정말 새로 불러와진 경우에만 그렇다고 말하며, 그 페이지가 어떻게 왔는지도 말합니다.** 디버깅 포트는 창의 첫 불러오기가 앱의 페이지를 창에 넣기 전에 창의 페이지를 목록에 올립니다. 그래서 포트가 처음 올린 페이지를 읽던 시작은 그 불러오기가 늦게 온 경우마다 창의 빈 첫 문서를 읽고 거기에 표시를 했습니다. 2026-12-18에 소유자의 Mac에서 빌드한 앱을 열 개씩 한꺼번에 40번 시작했을 때, 1분 부하가 13.5에서 26.1인 동안 4번은 표시를 그 빈 문서에 둔 채 돌아왔고, 그 뒤 창 자신의 페이지가 테스트 도중에 불러와졌습니다. 창의 불러오기를 200 ms에서 1.5 s 붙잡아 두자 시작은 매번 첫 읽기에서 `Inspected target navigated or closed`로 실패했습니다(이슈 #1315). 첫 테스트가 시작 바로 뒤에 누르는 `archive-earlier-daemon.test.ts`는 그 누르기에서 "Execution context was destroyed"로 실패한 적이 있습니다(이슈 #1041).
    check: apps/desktop/test/page-documents.test.ts

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The start's mark written in a read of its own into whichever document answered it | `apps/desktop/test/built-app.ts#BuiltApp.markDocument` | The mark is set in the same read that finds the window's own page, in `apps/desktop/test/page-documents.ts` (*Scope* items 1 and 2). |

Framed 2026-12-18 by framer, before the build.
