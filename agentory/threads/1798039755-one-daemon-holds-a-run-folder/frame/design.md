# Design: one daemon holds a run folder, and one app a user data folder

The tree as read at `b4230d01e`.

## Scope

1. **A daemon holds its run folder alone.** A daemon takes a hold on the run folder before it writes any other file there, and keeps it until its process ends. The hold is a lock of the system's on an open file, so the system frees it however the process ends (`frame/grounding.md` F5). The subject is new and lives in `apps/desktop/src/daemon/run-folder-hold.ts`. `apps/desktop/src/daemon/main.ts` takes the hold once the folder exists and the start's own refusals (no run folder named, a machine reading or a role bundle it cannot read) are past. Results: A1 to A4.
2. **An app whose daemon was refused attaches to the daemon that holds the folder.** `ensureDaemon` of `apps/desktop/src/main/daemon-client.ts` gains three rules:
   - A daemon it started that was refused (H1) is no failure of the start. It waits for the daemon that `daemon.json` names to answer, and gives that one.
   - While nothing answers, it starts its daemon again, so the end of a holder that was stopping leaves the folder to the new one.
   - A daemon it started that ended for any other reason fails the start, as today, unless a daemon answers on the folder by then.

   The whole takes no longer than the wait `ensureDaemon` has today. Results: A1, A5 to A8.
3. **A second open of the app brings the running app's window forward and starts nothing else.** The app takes Electron's single-instance lock at its start, before it sets anything else up. An app that does not get the lock hands its open to the running one and exits. The subject is new and lives in `apps/desktop/src/main/single-instance.ts`: what an app hands over, and what the running app does with it. `apps/desktop/src/main/main.ts` calls it. Results: B1 to B11.
4. **The documents.** `docs/architecture.md`, its Korean edition, and `README.md` with `README.ko.md`, whose paragraph on installing by hand says that a person quits the running Owlery first, because opening another copy while one runs shows the running one.

Out of scope:

- **The load's replacement of a daemon of another build.** `daemonForLoad` and its set of replaced builds stay as they are. The hold makes their stop and start safe, and the set still keeps this app and an app of an earlier build from replacing each other's daemon without end.
- **The stop of a daemon.** `stopDaemon` stays, and still signals only a daemon that answered. A daemon that holds the folder and never answers is named to the person (A7) and signalled by nobody.
- **A daemon or an app of an earlier build.** Neither knows the hold or the lock, and no change here reaches them. A9 and B6 state what stands beside them.
- **#1244, #1254, #1253 and #273**, the other parts of #1280. None is needed for this work, and none is made harder by it.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| A1. Two starts at once | Given a run folder with no daemon, when two calls of `ensureDaemon` start the built daemon there at the same moment, or a moment apart, then both give the same daemon, and one daemon process runs | A case on the built daemon that makes both starts at once and at several gaps |
| A2. What a refused daemon leaves | Given a daemon that holds the folder, when a second daemon's process starts there, then it exits as H1 states, and the first one's `daemon.json`, hook socket, turn socket, settings files and launchers stand unchanged and are still the first one's | A case on the built daemon that compares the files' bytes and inodes before and after, less `daemon.log` |
| A3. A killed daemon | Given a daemon ended by SIGKILL while a process it started lives on, when a daemon starts on the folder, then it takes the hold at once, whatever the hold's file and `daemon.json` still say | A case on the built daemon or on the hold's module in a process of its own, with a child that outlives it |
| A4. The hold cannot be taken for another reason | Given a run folder whose hold file cannot be opened, when the daemon starts, then it ends as a failed start does, with the system's reason as its last line, and does not exit as H1 states | A case on the module |
| A5. The holder stands still for a while | Given one app whose daemon does not answer within a second and answers later within the wait, when the window loads, then the app attaches to that daemon, and no second daemon runs | A case that stops the daemon's process with SIGSTOP and continues it |
| A6. The holder is ending | Given a daemon that has removed its `daemon.json` and has not exited, when the app asks for a daemon, then it gets one that started after the first one's end, within the wait | A case with a stand-in that holds the folder and ends |
| A7. The holder never answers | Given a daemon that holds the folder and does not answer within the wait, when the window loads, then the load fails with a message that says that the background process does not answer, names its process id where the hold's file gives one, and names the log. Nothing is signalled, and the copy of the daemon's files stays | A case with a stand-in that holds the folder and stays silent |
| A8. The app's own daemon ends for another reason | Given a start whose daemon ended otherwise than H1 states, when no daemon answers on the folder, then the load fails as it does today, with a `DaemonEnded`. When one answers, the app attaches to it | The cases of `apps/desktop/test/daemon-client.test.ts` that hold today's failure, and one with a daemon that answers |
| A9. A daemon of an earlier build | Given a daemon of an earlier build that answers, when this build's app loads, then it is attached to or replaced as today. Where this build's daemon starts beside one that did not answer, or an app of an earlier build starts its own daemon beside this build's, the two run beside each other as they do today, since the earlier one takes no hold | The standing cases of `daemonForLoad`, and the case of `apps/desktop/test/daemon-restart.test.ts` on a `daemon.json` that names an answering daemon, whose first daemon becomes a stand-in that takes no hold |
| B1. A second open | Given a running app that answers, with its window open, hidden, minimized or closed, when the app is opened again on the same user data folder, then the running app's window is shown in front, made anew where none is left, and the second process exits with no window, no daemon and no file of its own under `run/` | Cases on the module for each state of the window. A case on the built app for the second process, both started in the background. The window's coming forward on the screen is Q1's run |
| B2. An open that waits on a start | Given an app that is still starting, when a second one opens, then the first one's window comes forward once it exists | Electron's order of events, which the build reads or probes |
| B3. A start in the background | Given a running app and a second start under `OWLERY_BACKGROUND=1`, then the running app's window does not come forward (H4). Given a running app that itself started in the background, nothing comes forward, whoever opens the second | Cases on the module, and the built app's case of B1 |
| B4. Two folders | Given two apps on two user data folders, then both run | The suite's own apps, which run beside each other on a folder each |
| B5. The app was killed | Given an app that was killed, when the app opens on the same folder, then it starts as after a plain quit | A case on the built app that kills the first one |
| B6. An app of an earlier build | Given a running app of a build without the lock, when this build's app opens on the same folder, then it takes the lock and runs beside it, as today. An app of an earlier build opened beside this build's runs too | No case: the earlier build's app is not in the tree, and this build does nothing for it |
| B7. The app is quitting | Given an app that has begun to quit, by Quit, by the end of "Quit Owlery Completely…" or by the restart into an update, when an app opens on the same folder, then that app starts whole. The quitting one makes no window | A case on the module for the order. The restart into an update on a signed build is Q2's |
| B8. The running app is frozen | Given a running app whose main process answers nothing for 20 seconds, when an app opens on the same folder, then Electron ends the frozen one and the second starts whole. The daemon and its sessions run on | Probed in phase 2: ended after 20,011 ms. Stated in the rule and in `changelog.md` |
| B9. Two starts at one moment | Given two starts about a millisecond apart, then both can get the lock and both open. They share one daemon, by A1 | Probed in phase 2: 6 of 6 pairs a millisecond apart, and none at the wider gaps tried. Stated in the rule and in `changelog.md` |
| B10. No lock can be made | Given a user data folder that cannot be written, or a disk that takes no file, when the app opens on it, then the app opens no window, and a person's start says in a dialog that Owlery could not take its lock on the folder, found no running Owlery that has it, and what to check. A start in the background writes the same to standard error. A running app is known by its answer at the lock's socket, asked for a second. `gaps.md` holds the one state in which a person still reads nothing | Cases of the module for each state of what Electron's lock leaves, and two on the built app in the background. The dialog on the screen is Q3's |
| B11. A restart into an update that failed | Given an app that let the lock go for a restart into an update that then failed, then the app goes on and asks for the lock again | A case on the built app that has Electron's updater say that it quits, and then asks for the restart through the page. Q2's run is on a signed build |

## User flow

A person who opens Owlery while it runs now sees the running window come forward, where a second Owlery opened before. The work owes `user-flow.md`, with that flow, the start that can take no lock (B10) and the load of a window whose daemon does not answer (A5 to A7).

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | A daemon that finds the run folder held exits with code 75, after one line on its standard error that says that another daemon holds the run folder, with that daemon's process id where H2 gives one. It exits with 75 for no other reason | `ensureDaemon` of `apps/desktop/src/main/daemon-client.ts`, by the code alone. A person reads the line in `daemon.log` |
| H2 | The hold's file is `daemon.lock` in the run folder, readable and writable by the user alone. It is never removed, because a removed file would let two daemons hold two files of one name. The holder writes its process id into it, as decimal digits and a newline, once it holds it. The id is a diagnostic: it is read only where the hold was refused, it may be absent or, in the moment before the holder wrote its own, an earlier holder's, and nothing signals a process by it | A refused daemon and the message of A7 |
| H3 | `daemon-client.ts` keeps `DaemonEnded` for a start whose process ended for another reason than H1. The failure of A7 is no `DaemonEnded`, so `findOrStart` of `apps/desktop/src/main/daemon-files.ts` leaves the copy the holder may run from | `findOrStart` |
| H4 | An app that opens hands the running one, as the additional data of Electron's lock, an object whose `background` is `true` where it started under `OWLERY_BACKGROUND=1` and `false` otherwise. A value of another shape is read as an open of a person's | The running app, of this build or a later one |

## Rule changes

- add
  file: docs/architecture.ko.md
  section: 전체 구성
  to: - **실행 폴더 하나는 데몬 하나가 붙들고, 두 번째 데몬은 거기서 뜨기를 거절합니다.** 데몬은 실행 폴더에 다른 것을 쓰기 전에 `daemon.lock` 파일을 열어 시스템의 잠금을 잡고, 프로세스가 끝날 때까지 놓지 않습니다. 강제 종료를 포함해 프로세스가 어떻게 끝나든 macOS가 잠금을 풀기 때문에, 데몬이 비정상 종료해도 다음 데몬이 뜰 수 있습니다. 데몬이 띄운 프로세스는 잠금을 물려받지 않습니다. 폴더가 이미 붙들려 있으면 새 데몬은 종료하고, 먼저 있던 데몬의 소켓과 런처와 `daemon.json`은 그대로 둡니다. 그 데몬을 띄운 앱은 먼저 있던 데몬이 응답하면 거기에 붙고, 그 데몬이 멈추는 중이었다면 끝난 뒤에 자기 데몬을 띄웁니다. 잠금이 없을 때는 앱 하나로도 데몬이 둘이 되었습니다. 데몬의 스레드가 앱이 기다리는 1초보다 오래 멈춰 있으면 두 번째 데몬이 옆에 떴고, 둘 중 하나가 끝나면 다른 하나의 소켓까지 지워졌습니다(2026-12-24에 확인). 폴더를 붙든 데몬이 앱이 기다리는 동안 응답하지 않으면 앱은 응답하지 않는다고 사람에게 알리고, `daemon.lock`에 프로세스 ID가 있으면 함께 보여 줍니다. 신호는 보내지 않습니다. 잠금은 macOS에서만 잡습니다. 이 잠금이 없던 빌드의 데몬은 아무것도 잡지 않으므로, 여전히 다른 데몬과 나란히 돌 수 있습니다.
    check: apps/desktop/test/run-folder-hold.test.ts apps/desktop/test/run-folder-hold-app.test.ts apps/desktop/test/daemon-client.test.ts

    - **사용자 데이터 폴더 하나에서는 앱 하나가 돌고, Owlery를 다시 열면 그 앱의 창이 앞으로 나옵니다.** 앱은 시작할 때 Electron의 단일 인스턴스 잠금을 잡습니다. 두 번째 앱은 둘의 빌드가 무엇이든 자기가 열렸다는 사실을 이미 도는 앱에 넘기고, 창을 만들거나 데몬을 띄우기 전에 종료합니다. 테스트나 에이전트가 백그라운드로 연 앱은 누구의 창도 앞으로 내지 않고, 백그라운드로 시작한 앱은 다른 앱이 열려도 아무것도 하지 않습니다. 앱은 종료하기 시작할 때 잠금을 놓으므로, 그때부터 연 앱은 온전히 시작합니다. 업데이트로 다시 시작하지 못한 앱은 계속 돌면서 잠금을 다시 요청합니다. 도는 앱의 메인 프로세스가 20초 동안 응답하지 않으면 Electron이 그 프로세스를 강제로 끝내고, 두 번째 앱이 온전히 시작합니다. 데몬과 세션은 계속 돕니다. 약 1밀리초 간격으로 시작한 두 앱은 둘 다 잠금을 잡을 수 있습니다. 먼저 잡은 잠금이 그동안은 물음에 답하지 못하기 때문입니다(2026-12-24에 확인). Owlery가 쓸 수 없는 폴더에서처럼 잠금을 얻지 못했고 1초 안에 잠금의 소켓에서 응답하는 앱도 없으면, 앱은 창을 열지 않고 그 사실을 대화 상자로 알립니다. 백그라운드로 시작한 앱은 표준 오류에만 씁니다. 이미 도는 앱의 폴더에서는 아무것도 시작하지 않으므로, 테스트나 에이전트는 자기 사용자 데이터 폴더를 지정해 앱을 시작합니다. 앱이 도는 동안 복사한 사용자 데이터 폴더에는 그 앱의 잠금도 들어 있습니다. 그래서 그 앱이 도는 동안에는, 사본에서 `SingletonLock`, `SingletonCookie`, `SingletonSocket`을 지우기 전까지 사본으로 연 앱이 그 앱으로 넘어갑니다. 사본의 `run/daemon.json`은 원래 폴더의 데몬을 가리키므로, 그 데몬이 도는 동안에는 사본으로 연 앱이 그 데몬에 붙습니다. 이 파일만 지우면 사본에 자기 데몬이 뜨는데, 그 데몬은 `run/repositories.json`에 도는 중으로 적힌 체인 단계를 자기보다 먼저 돌던 데몬이 남긴 것으로 보고, 그 프로세스를 끝낸 뒤 단계를 다시 시작합니다. 그래서 사본에서 `run/` 폴더도 통째로 지웁니다. 그러면 앱은 빈 목록으로 시작합니다. 이 잠금이 없던 빌드의 앱은 아무것도 잡지 않고, 전처럼 다른 앱과 나란히 돕니다.
    check: apps/desktop/test/single-instance.test.ts apps/desktop/test/single-instance-app.test.ts
- change
  file: docs/architecture.ko.md
  section: 만들기 전에 잴 것
  from: - **에이전트가 사람의 컴퓨터에서 앱을 띄울 때는 `OWLERY_BACKGROUND=1`을 주고, 사람이 띄울 때만 드러나는 것은 사람이 잽니다.** 이 값 없이 띄우면 창이 시스템의 포커스를 가져가서, 사람이 치던 키가 에이전트의 칸으로 들어가고 사람이 조합하던 한글이 끊깁니다.
  to: - **에이전트가 사람의 컴퓨터에서 앱을 띄울 때는 `OWLERY_BACKGROUND=1`을 주고, 사람이 띄울 때만 드러나는 것은 사람이 잽니다.** 이때 `--user-data-dir`로 자기 폴더도 지정합니다. 체크아웃들이 함께 쓰는 폴더에서는 이미 도는 앱이 있으면 아무것도 시작하지 않고, 없으면 에이전트의 앱이 끝날 때까지 사람이 돌린 `pnpm start`가 창을 열지 못합니다([전체 구성](#전체-구성)). `OWLERY_BACKGROUND=1` 없이 띄우면 창이 시스템의 포커스를 가져가서, 사람이 치던 키가 에이전트의 칸으로 들어가고 사람이 조합하던 한글이 끊깁니다.
- add
  file: docs/architecture.md
  section: Overall layout
  to: - **One daemon holds a run folder, and a second one refuses to start there.** Before a daemon writes anything else into its run folder it takes a lock of the system's on the open file `daemon.lock`, and keeps it until its process ends. macOS frees the lock however the process ends, a kill among them, so no crash keeps the next daemon out, and the processes a daemon starts do not inherit it. A daemon that finds the folder held exits and leaves the holder's sockets, launchers and `daemon.json` as they stand. The app that started it attaches to the holder once it answers, and starts its own once a holder that was stopping has ended. Without the lock one app was enough for two daemons: a daemon whose thread stood still past the app's wait of one second got a second one beside it, and the end of either removed the other's sockets (probed 2026-12-24). A holder that does not answer within the app's wait is named to the person, with its process id where `daemon.lock` holds one, and nothing signals it. The lock is taken on macOS alone. A daemon of a build before it takes none, so it can still run beside another.
    check: apps/desktop/test/run-folder-hold.test.ts apps/desktop/test/run-folder-hold-app.test.ts apps/desktop/test/daemon-client.test.ts

    - **One app runs on a user data folder, and opening Owlery again brings its window forward.** The app takes Electron's single-instance lock at its start. A second one hands its open to the running app, whatever the build of either, and exits before it makes a window or starts a daemon. An open that a test or an agent makes in the background brings nobody's window forward, and an app started in the background answers an open with nothing. An app that begins to quit lets the lock go, so an app opened from then on starts whole. One whose restart into an update failed goes on and asks for the lock again. Where the running app's main process answers nothing for 20 seconds, Electron kills it and the second app starts whole. The daemon and its sessions run on. Two starts about a millisecond apart can both get the lock, since the first one's stands for that long before it can be asked (probed 2026-12-24). Where the lock is not given and no running app answers at the lock's socket within a second, as in a folder Owlery cannot write into, the app opens no window and says so in a dialog, or on its standard error alone where it started in the background. A start for a test or an agent names a user data folder of its own, because on the folder of a running app it starts nothing. A copy of a user data folder made while an app runs on it holds that app's lock, so while that app runs a start on the copy goes to it, until `SingletonLock`, `SingletonCookie` and `SingletonSocket` are removed from the copy. Its `run/daemon.json` names the daemon of the original folder, and a start on the copy attaches to that daemon while it runs. Where that file alone is removed, the copy gets a daemon of its own. That daemon reads in `run/repositories.json` the chain stages the original's daemon runs, takes them for stages an earlier daemon of its own left, ends their processes and starts them again. So the whole folder `run/` is removed from the copy too, and the app then starts with empty lists. An app of a build before the lock takes none and runs beside another as before.
    check: apps/desktop/test/single-instance.test.ts apps/desktop/test/single-instance-app.test.ts
- change
  file: docs/architecture.md
  section: Measure before building
  from: - **A start of the app that an agent makes on a person's machine sets `OWLERY_BACKGROUND=1`, and what only a person's start shows is measured by a person.** Without it the window takes the system's focus, so the person's keys reach the agent's pane and a Korean composition the person has under way ends. With it the window opens without the focus and without a Dock icon, and it ignores the mouse, so the person's pointer passing over it reaches nothing in it and their clicks land in the windows under it.
  to: - **A start of the app that an agent makes on a person's machine sets `OWLERY_BACKGROUND=1`, and what only a person's start shows is measured by a person.** The start also passes `--user-data-dir` with a folder of its own. On the folder the checkouts share, it starts nothing where an app runs, and where none runs, a person's own `pnpm start` then opens no window until the agent's app ends ([Overall layout](#overall-layout)). Without `OWLERY_BACKGROUND=1` the window takes the system's focus, so the person's keys reach the agent's pane and a Korean composition the person has under way ends. With that value the window opens without the focus and without a Dock icon, and it ignores the mouse, so the person's pointer passing over it reaches nothing in it and their clicks land in the windows under it.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The half of a case that starts two built daemons on one run folder and expects both to run | `apps/desktop/test/daemon-restart.test.ts`, the case that opens "holds no such line where the daemon starts on a run folder without a daemon.json" | A2 refuses the second daemon. The fact the half held, that a daemon whose standing `daemon.json` names an answering daemon logs no line of one that ended without stopping, stays in the same case with a stand-in for a daemon of an earlier build, which takes no hold (A9) |

## What the daemon could do beyond the issue

- **Say that its thread stood still.** A daemon that stood still is the commonest way to a second daemon today. #1874 holds the idea already.
- **Say on its start line which build it is and where its script stands.** #1254 holds it. A refused daemon's line names only the holder's process id.
- **Count the starts it refused.** Each refused start leaves its line in `daemon.log`, which is enough to see that it happened. A count or a notice in the window has no reader yet, so nothing is proposed.

Framed 2026-12-24 by framer, before the build.
