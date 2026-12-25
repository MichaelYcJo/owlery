# Design: what happens while no window is connected is notified once, by the daemon

The tree as read at `4a369364f`.

Words used below. A **window** is a client that was sent its `ready` and whose `hello` did not say that it is none (H6). **No window** means that no such client is connected: the app was quit, it crashed, or it restarts into an update. A closed window on macOS is hidden and stays connected, so it is a window. A **notice** is one notification as text and a target: a title, a body and what a click opens. The **comparison** is the rule that gives the notices between two lists. The **notice process** is the short-lived process that hands notices to macOS.

## Scope

1. **One comparison gives every notice, for the window and for the daemon** (N1, N2). It moves from `apps/desktop/src/renderer/view/notifications.ts` to the new module `apps/desktop/src/shared/notices.ts` (H1), which answers for one thing: what changed between two lists that a person is told, and what a click on it opens. What it reads of the window's own modules moves under `apps/desktop/src/shared/` too, since the daemon imports nothing of the renderer. The window calls it once for each list in place of its calls for each kind.
2. **The daemon tells what no window can** (N1 to N12, H3 to H6), in the new module `apps/desktop/src/daemon/daemon-notices.ts`, one subject of the daemon: it keeps what the comparison reads of the last lists, gathers the notices, hands them on, and says which ends of a way back were told.
3. **The app's own program raises them** (P1 to P7, H3 to H5), in the new module `apps/desktop/src/main/notice-process.ts`, built as a file of its own, `notices.js`, beside `main.js`. `apps/desktop/src/main/main.ts` gives the way to it before it takes the app's lock or makes a window.
4. **A click opens the app at the work item** (C1 to C5), in the new module `apps/desktop/src/main/notice-click.ts`, which reads what was clicked and has the window open it.
5. **The comments and the documents that say who raises a notification are rewritten in place** (R1, R2, `## Rule changes`).

The kinds the window notifies of today, read from `apps/desktop/src/renderer/view/notifications.ts`, all of which the comparison carries over:

| Kind | What it says | A click opens |
|---|---|---|
| a pane's session begins to wait | the heading of the state | the work item, with that pane in front; the window alone for a session without a work item |
| a pane's session finished | the heading of the state | the same |
| a work item is parked with a question | "Waiting for your answer" | the work item |
| a request's batch is ready | "Waiting for answers" | the question screen at the request |
| a chain stopped, a stop at a budget among them | the heading of the waiting state | the work item |
| an inspection lapsed | "Inspection lapsed" | the work item |
| a check failed at a pull request's head | "Check failed:" and its name | the work item |
| a person wrote on a pull request | who wrote, and how many | the work item |
| a pull request made the line finish: it opened, its checks passed, it merged or it closed | the heading of the state | the work item |
| a way back ended | the inspection cleared again, and what came back | the work item |
| a merge the person gave Owlery is left to them, which #1641 added | "GitHub did not merge the pull request", or "The merge of the base is yours" | the work item |
| a draft of the repository Owlery updates from was published | whether installed apps are offered it | the window |

Out, with why:

- **An event the window notifies of in no state today**: a chain that rests at the usage limit, a run held for its prerequisites that starts. Each is a new kind, and with one comparison it is added once for both.
- **What happens while the daemon does not run.** The daemon ends a minute after it has nothing left to do and no client. It then reads nothing, so it stores no event.
- **A closed window.** It is hidden and connected, and its page notifies as today.
- **The person's phone, and a setting of the notifications beyond "Mute".**

## User scenarios & acceptance *(mandatory)*

In N1 to N12 the notice process is a program that stands in for it (H3) and writes down what it was handed.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| N1 a check fails with no window | Given a daemon with no window, when it stores a failed check of a work item's pull request, then one notice is handed on, titled with the work item's title and naming the check | a daemon case with a stand-in `gh` |
| N2 each other kind | Given two lists between which a kind of the table in *Scope* happens, then the window and the daemon are given the same title and body, by the one comparison. A pane that begins to wait and a chain that stops with no window each hand on one notice | cases of the comparison for each kind, and a daemon case for each of the two |
| N3 a window that connects later | Given N1, when a window connects, then it raises none for that event, at its first list and at each later one that still holds it | a daemon case, and a case in the built app |
| N4 an event told before the window left | Given a window that was sent an event, when it leaves, then the daemon hands on none for it | a daemon case |
| N5 a way back's end, and a merge left to the person | Given a way back whose end one of the two told, when the other sees the line come from the cleared inspection again at the same cleared commit, then neither tells it again. Nor does either tell a merge left to the person again that one of the two told, where a read took its hold away and a later one set the same one again | a daemon case each way |
| N6 muted | Given a muted work item, then none of its events is handed on. A request is told of while one of its work items is not muted, as today. An archived work item is told of by none | cases of the comparison and one daemon case |
| N7 the first lists | Given a daemon that just started, then what its first lists hold is told by none, as a window's first lists are | a daemon case |
| N8 a burst | Given notices that come within 5 s of the first, then they are handed on together. Up to three are each a notification. More are one for each work item, titled by it, that says its first notice's words and how many more came, and opens that work item. A notice that tells of no single work item stays alone. Where more than three are left, one titled "Owlery" goes in their place, which says how many things happened and in how many work items, and opens the window. After notices were handed on, the next go 60 s later at the soonest | daemon cases with a clock of their own |
| N9 a window connects while notices gather | Given gathered notices, when a window connects, then its `ready` carries them and the window raises them, by the rule of N8, and the daemon hands on none of them. A client that is no window (H6) is given none and changes nothing here | daemon cases, and a case in the built app |
| N10 the daemon ends | Given gathered notices, when the daemon ends because it has nothing left to do, then they are handed on before it ends. Where a person or the system ends it, they are dropped | a daemon case for each |
| N11 the notice process fails | Given that it cannot start, does not answer within 15 s, or answers that macOS refused, then the log holds one line with why and no title or body, a process still there is ended, the notices are not tried again, and nothing else of the daemon waits for it | daemon cases |
| N12 a daemon that is given no notice process | Given no `OWLERY_NOTIFIER`, or one that cannot be read, or whose file is gone, then nothing is started. So a daemon a case or an agent starts raises nothing on the person's screen | daemon cases, one row each |
| P1 the notification | Given the installed app and macOS's permission, when notices are handed to the notice process, then macOS shows each under Owlery's name and icon, and each stays in Notification Center after the process ended | the owner's run (`frame/questions.md` Q1); a case for how the process ends |
| P2 what the process does not do | Then it makes no window, takes no place in the Dock and no focus, starts no daemon, does not take the app's lock and writes nothing into the app's user data folder but in a folder of its own in the run folder | a case in the built app that starts it beside a running app |
| P3 a person opens Owlery meanwhile | Given that macOS hands that open to the notice process, as it does while the process runs (`frame/grounding.md` F6), then the process ends once its notices are handed over, and the app opens | a case of the module |
| P4 no permission | Given that the person did not allow notifications for Owlery, or that the app is not signed, then nothing is shown and N11's line says what macOS answered. The window's summary still holds what happened | a run of the built entry of a checkout, which macOS refuses (F3), and a case of the answer |
| P5 the ask | Given a person's start of the app, then macOS is asked for the permission at that start, where it was never asked. It asks the person once | the owner's run, and a case that the start asks |
| P6 a start in the background | Given `OWLERY_BACKGROUND=1`, then the app asks for no permission and gives the daemon it starts no notice process of its own. The notice process started with that value raises nothing and answers `kept` (H4) | cases in the built app |
| P7 the app's folder is gone or older | Given that the app was moved, removed or replaced by a build without the notice process while its daemon runs, then nothing is started (H3) | a daemon case |
| C1 a click with no app running | Given a notification of P1, when the person clicks it, then macOS opens Owlery, and its window opens at the notice's target once the daemon's lists are there | the owner's run; a case of the module from Electron's launch value to the window's view |
| C2 a click with the app running | Given a notification raised before the app started, when the person clicks it, then the running window comes forward and opens the target | the owner's run; a case of the module |
| C3 a target that is gone | Given a target the lists no longer hold, or a pane that is closed, then the window opens as a click on the window's own notification does | a case |
| C4 a notification of another run folder | Given a notification whose identifier names another run folder, or that cannot be read, then the window opens and its screen stays | a case |
| C5 the window's own notifications | Then a click on them does what it did | the built-app cases that stand |

## User flow

The work changes a flow of the person who runs Owlery: they quit the app, a notification of macOS says what happened, and a click opens Owlery at the work item. The work owes `user-flow.md`.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The comparison** of `apps/desktop/src/shared/notices.ts`. It is given the lists before, the lists now, what is in front of a focused window or nothing, the ends of ways back and the merges left to the person told so far, and the kinds of the panes, which the title of a session without a work item and the line's state need. It gives the notices in the window's order of today: sessions, parks, stopped chains, lapses, pull requests, merges left to the person, batches, publishes. A notice is `{ title, body, opens }`. | phases 2 and 3 |
| H2 | **`opens`** is one of `window`, `work-item/<id>`, `work-item/<id>/pane/<session id>` and `request/<id>`, the ids in decimal. Any other text is read as `window`. | phases 2 and 3 |
| H3 | **`OWLERY_NOTIFIER`** in the daemon's environment: a JSON object `{ "command": [<program>, <argument>…], "needs": <absolute path> }`. The daemon takes it out of the environment as it starts, so no pane and no session sees it, and starts the command only while a file stands at `needs`. It starts it with no shell, without `ELECTRON_RUN_AS_NODE`, and detached. The app passes on the value its own environment holds, and takes it out there. Otherwise a person's start on macOS gives the app's own program and `notices.js`, and any other start gives none. | the daemon (phase 2); phase 3, which gives the app's own; the cases' stand-in |
| H4 | **What the notice process reads and answers.** On its standard input, in UTF-8 up to its end: `{ "notices": [{ "id", "title", "body" }] }`. On its standard output one line for each notice: `shown <id>`, `kept <id>` or `failed <id> <why on one line>`. Its exit code says nothing. The texts are on no command line, since other users of the Mac can read those. | the daemon and the notice process |
| H5 | **A notification's identifier**: `owlery:<folder>:<unique>:<opens>`. `<folder>` is the first 12 hexadecimal digits of the SHA-256 of the run folder's path as `OWLERY_RUN_DIR` gives it. `<unique>` holds no colon and is given to no other notice of that folder, after a restart of the daemon either, since macOS replaces a notification by one with its identifier. | the notice process, macOS, and the app at a click |
| H6 | **The protocol gains four optional fields.** `hello.window`: `false` from a client that only asks whether the daemon answers (`apps/desktop/src/daemon/discovery.ts`); absent, the client is a window. `ready.notices`: the notices the window is to raise, of H1's form; absent, none. `ready.wayBacksTold`: `{ workItemId, commit }` for each way back's end already told; absent, none known. `ready.mergesLeftTold`: `{ workItemId, refusal }` for the last merge left to the person found for each work item, `refusal` being the text `apps/desktop/src/shared/merge-left.ts` keeps of it; absent, none known. A window of an earlier build passes over the last three, so it raises no gathered notice. | the window and the daemon |

## Rule changes

- change
  file: docs/architecture.md
  section: Screen framework: Electron
  from: The window's page raises the notifications, so a session that begins to wait while the window is closed still notifies.
  to: The page of a connected window raises the notifications, so a session that begins to wait while the window is closed still notifies.
- add
  file: docs/architecture.md
  section: Screen framework: Electron
  to: **What happens while no window is connected is notified by the daemon, once, under Owlery's own name.** The window and the daemon decide by one rule what a person is told, so a kind of event added to it is told by both, and a muted work item by neither. The daemon starts the app's own program for a moment, with no window, since macOS shows a notification under the name of the program that hands it over. That process ends once macOS has the notification, so nothing stays in memory for it. The daemon holds only what the rule compares between two lists. A window that connects raises nothing that was already told. Notices that come close together are told together. Where more than three come, those of one work item are told as one notification that names the first and counts the rest, and a burst over more than three work items is told as one notification that counts it. A click opens Owlery at the work item. macOS asks the person for the permission at the app's start. A start with `OWLERY_BACKGROUND=1` asks for none, and neither it nor the daemon it starts shows a notification.
    check: apps/desktop/test/notices.test.ts apps/desktop/test/daemon-notices.test.ts apps/desktop/test/notice-process.test.ts apps/desktop/test/notice-click.test.ts apps/desktop/test/notice-process-app.test.ts
- change
  file: docs/architecture.ko.md
  section: 화면 프레임워크: Electron
  from: 알림은 창의 화면이 띄우므로, 창을 닫아 둔 동안 세션이 기다리기 시작해도 알림이 옵니다.
  to: 알림은 데몬에 연결된 창의 화면이 띄우므로, 창을 닫아 둔 동안 세션이 기다리기 시작해도 알림이 옵니다.
- add
  file: docs/architecture.ko.md
  section: 화면 프레임워크: Electron
  to: **연결된 창이 없는 동안 일어난 일은 데몬이 Owlery의 이름으로 한 번 알립니다.** 무엇을 알릴지는 창과 데몬이 규칙 하나로 정합니다. 그래서 그 규칙에 더한 종류는 둘 다 알리고, 알림을 끈 작업은 둘 다 알리지 않습니다. macOS는 알림을 넘긴 프로그램의 이름으로 알림을 보여 주므로, 데몬은 앱 자신의 프로그램을 창 없이 잠깐 띄웁니다. 그 프로세스는 macOS가 알림을 받으면 끝나고, 알림 때문에 메모리에 남아 있지 않습니다. 데몬은 규칙이 두 목록 사이에서 견주는 것만 지닙니다. 나중에 연결된 창은 이미 알린 일을 다시 알리지 않습니다. 가까이 붙어 일어난 일은 함께 알립니다. 셋보다 많으면 한 작업의 일은 첫 일을 말하고 나머지를 세는 알림 하나로 알리고, 셋보다 많은 작업에 걸쳐 몰리면 몇 건인지 세는 알림 하나로 알립니다. 알림을 누르면 Owlery가 그 작업을 엽니다. 알림 권한은 앱이 시작할 때 macOS가 사람에게 묻습니다. `OWLERY_BACKGROUND=1`로 띄운 앱은 권한을 묻지 않고, 그 앱도 그 앱이 띄운 데몬도 알림을 보여 주지 않습니다.
    check: apps/desktop/test/notices.test.ts apps/desktop/test/daemon-notices.test.ts apps/desktop/test/notice-process.test.ts apps/desktop/test/notice-click.test.ts apps/desktop/test/notice-process-app.test.ts
- change
  file: docs/product.md
  section: The inspection
  from: A failure that the window finds as it connects raises none, and the line says it.
  to: A failure told before a window connects raises none in that window, and the line says it.
- change
  file: docs/product.ko.md
  section: 검수
  from: 창이 연결될 때 이미 있던 실패는 알리지 않고 줄이 말합니다.
  to: 창이 연결되기 전에 알린 실패는 그 창이 다시 알리지 않고 줄이 말합니다.
- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: While a window is connected, one notification comes each time a merge the person delegated is newly left to the person and says the line's words, but for a work item whose notifications are muted or whose view is in front of a focused window. A merge that the window finds left to the person as it connects raises none.
  to: One notification comes each time a merge the person delegated is newly left to the person, whether or not a window is connected, and says the line's words, but for a work item whose notifications are muted or whose view is in front of a focused window. A merge told before a window connects raises none in that window.
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: 창이 연결되어 있는 동안에는 사람이 맡긴 머지가 새로 사람의 몫으로 남을 때마다 줄과 같은 말을 하는 알림이 하나 오고, 알림을 끈 작업과 화면이 초점을 가진 창의 앞에 있는 작업에는 오지 않습니다. 창이 연결될 때 이미 사람의 몫으로 남아 있던 머지는 알리지 않습니다.
  to: 사람이 맡긴 머지가 새로 사람의 몫으로 남을 때마다, 창이 연결되어 있든 없든, 줄과 같은 말을 하는 알림이 하나 오고, 알림을 끈 작업과 화면이 초점을 가진 창의 앞에 있는 작업에는 오지 않습니다. 창이 연결되기 전에 알린 머지는 그 창이 다시 알리지 않습니다.
- change
  file: docs/product.md
  section: The inspection
  from: While a window is connected, one notification comes for each failure of the check that Owlery reads and says the same words,
  to: Whether or not a window is connected, one notification comes for each failure of the check that Owlery reads and says the same words,
- change
  file: docs/product.ko.md
  section: 검수
  from: 창이 연결되어 있는 동안에는 Owlery가 검사의 실패를 읽을 때마다
  to: 창이 연결되어 있든 없든 Owlery가 검사의 실패를 읽을 때마다

## Statements of a rewritten fact

### R1 Who raises a notification

*Scope* items 2 and 3 change it: the page alone raised them, and the daemon now has them raised where no window is connected.

```
git grep -n -E "page raises|page's notif|raises no notification|raises the notif|which raises" -- apps/desktop/src docs
git grep -n '알림은 창의 화면이' -- docs
```

| Statement | The build |
|---|---|
| `docs/architecture.md` *Screen framework: Electron* "The window's page raises the notifications, so a session" | rewritten |
| `docs/architecture.ko.md` *화면 프레임워크: Electron* "알림은 창의 화면이 띄우므로" | rewritten |
| `docs/architecture.md` *Screen framework: Electron* "The window shows Owlery's own page and nothing else" | stands: the search met other words of the line |
| `docs/product.md` *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call*, its paragraphs on the drafts, the failing cases and what comes back from a pull request | stands: each says which events are told, and those do not change |
| `apps/desktop/src/main/background.ts` "Its page raises no notification of the system's, and" | rewritten, since the start now also gives the daemon no notice process |
| `apps/desktop/src/main/background.ts` "The page raises the notifications, so a session that begins to" | stands: it says why a closed window is hidden |
| `apps/desktop/src/main/main.ts` "tells the window whether the app started in the background", in the comment at the file's head | rewritten |
| `apps/desktop/src/main/main.ts` "A start a test or an agent makes" | rewritten |
| `apps/desktop/src/main/main.ts` "Answered at every load, so a window that reloads" | stands |
| `apps/desktop/src/preload/preload.ts` "page's first script runs, so a page loaded again raises no" | stands |
| `apps/desktop/src/shared/ipc.ts` "True where the app was started with `OWLERY_BACKGROUND=1`" | stands |
| `apps/desktop/src/renderer/menus.ts`, the comment the search met | stands: it is about another act |
| `apps/desktop/src/renderer/notifier.ts` "Who raises the page's notifications for this start", and the two of its interface | stands: the page still raises its own through it |
| `apps/desktop/src/renderer/renderer.ts` "Who raises the page's notifications: the system, or" | stands |
| `apps/desktop/src/shared/protocol-work-item.ts` "True where the window raises no notification for a session" | rewritten: neither the window nor the daemon tells of the work item |

### R2 Where the comparison stands

*Scope* item 1 moves it.

```
git grep -n -E 'view/notifications|\./notifications"' -- apps docs scripts .github
```

| Statement | The build |
|---|---|
| `apps/desktop/src/renderer/renderer.ts` its import and the comment "at the click (./view/notifications" | rewritten |
| `apps/desktop/src/renderer/shared.ts` "The cleared commit of the last way back's end the window found" | rewritten |
| the imports of `apps/desktop/test/draft-releases-view.test.ts`, `apps/desktop/test/inspection-apart.test.ts`, `apps/desktop/test/view-inspection.test.ts`, `apps/desktop/test/view-line-state.test.ts`, `apps/desktop/test/view-line.test.ts`, `apps/desktop/test/view-notifications.test.ts` and `apps/desktop/test/view-questions.test.ts` | rewritten; the cases stay where they are, since `docs/` names some of the files in its `check:` lines |

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| the window's own module of the notifications | `apps/desktop/src/renderer/view/notifications.ts` | `apps/desktop/src/shared/notices.ts`; what a click opens as the lists stand at the click stays the window's |
| the window's call for each kind | `apps/desktop/src/renderer/renderer.ts#takeLists`, its loops over the kinds | one call of H1 |

## What the daemon could do beyond the issue

- **Tell what the window tells of nowhere today**: a chain that rests at the usage limit and goes on after it, and a held run that starts. Cheap after this work, one entry of the comparison each. Not taken: the issue asks for the kinds that stand. It meets no condition for an issue of its own, since both go on without the person.
- **Take a notification back once what it says is over**, such as a question answered from another window. Medium: another start of the notice process for each. It meets no condition.
- **Send the same notices to the phone.** The gathering, the mute and the "told once" are then there already. It is large, and milestone work of the phone holds it.

Framed 2026-12-25 by framer, before the build.
