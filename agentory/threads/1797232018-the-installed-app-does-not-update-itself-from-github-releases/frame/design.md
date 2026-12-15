# Design: the installed app updates itself from GitHub Releases (#266)

## Grounding

The tree as read at `f8b3a1a7`, which holds the release branch's code at `7914d165` and this work item's routing.

In this section `<scratch>` is the framer's scratch folder of the work item, outside the repository, and `<probe>` is the folder `<scratch>/probe`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Platforms and their order* | The macOS app is "signed and notarized, updated from GitHub Releases", and the section's last paragraph leaves the update to this issue. *Scope* items 1 to 3 add the update's files to the one workflow that builds the `.dmg`, and `## Rule changes` writes the rule there. |
| `docs/architecture.md` *What a session survives* | "An update of the app ends no session": the daemon an earlier build started keeps running and is replaced only once it runs nothing or on the person's word. *Scope* item 9 therefore signals no daemon at an install, and scenarios S8 to S11 hold it. The same paragraph says a kept daemon "goes on reading its own build's script, node-pty's native files and the role bundle, so an update has to leave those files in place", which *Scope* item 10 and the first item of *Scope* (out) answer. |
| `docs/architecture.md` *What a session survives*, the table of ways to keep a terminal through a restart | The row "Handing each terminal's descriptor to the next daemon" reads "Not built. The first to weigh". The issue's comment of 2026-12-04 asks whether that handover becomes part of this issue. The row on it in `frame/plan.md` *Alternatives considered* stands on this row. |
| `docs/architecture.md` *Overall layout*, the bullet that opens "A person stops the daemon from the app's menu" | "A plain Quit leaves the daemon and its sessions running." The restart of an install is such a quit, so *Scope* item 9 adds no stop of the daemon. |
| `docs/architecture.md` *Authentication of the Claude adapter* | The role bundle is released with the app. It stands in the app's files, so an update brings the newer build's bundle inside the newer app, and no step of this work moves it apart from the app (*Scope* item 9). |
| `docs/architecture.md` *Overall layout*, the bullet that opens "Each subject of the code stands in a module of its own" | *Scope* items 4 to 7 name a module for each subject this work adds, and a test file stands along the source file its cases read. |
| `docs/roadmap.md` *Releases and the tracker*, the bullet that opens "A release is a git tag and a draft GitHub Release" | "A release that is not published yet is not what a person gets", and no agent publishes a release. The row on the read without a login in `frame/plan.md` *Alternatives considered* stands on it, and so does each row of `frame/questions.md` that a person answers by publishing a release. |
| `docs/design.md` *A pull request that changes the window carries its screenshots* | Phases 2 to 4 change what the window draws, so each names the screenshot run in its *Verified by* cell. |
| `docs/architecture.md` *License and code from other projects* | Code under MIT may be taken. `electron-updater` 6.8.11 is under MIT (executed: `npm view electron-updater@6.8.11 license` printed `MIT`). |

**What produces the symptom.** The issue reports that a person downloads each new version by hand. Two absences in the tree produce it, and both are what the issue asks to change.

- read: no file under `apps/desktop/src` asks GitHub for a release or replaces the app. `grep -rn 'autoUpdater' apps/desktop/src` prints nothing at `f8b3a1a7` (executed), and `README.md` *Install* says "Owlery does not update itself yet."
- read: `apps/desktop/src/package/package.ts` hands the packager one target, a `.dmg` for arm64, with no publish configuration, and `.github/workflows/package.yml` uploads `Owlery-arm64.dmg` alone.

**What produces the second symptom the issue carries.** The issue's comments carry the question of what a kept daemon does once an update replaced the app's folder. What produces a failure there stands in the repository.

- read: `apps/desktop/src/main/main.ts` starts the daemon from `daemon.js` beside the main script, inside the app's folder, and `apps/desktop/src/daemon/main.ts` takes `chain.js`, the role bundle and the launchers' paths from the folder of that script. node-pty resolves beside it, in the app's `node_modules`.
- executed, 2026-12-14, on a copy of an installed ad hoc build of 0.7.0 (Electron 45.3.3): `ELECTRON_RUN_AS_NODE=1 <probe>/A/Owlery.app/Contents/MacOS/Owlery <probe>/test_tmp_replace.js`. The process loaded node-pty once from inside the app's folder and once from a copy outside it. Then the folder was removed, and then another copy of the same build was moved to its path. The process lived through both. With the folder removed, a pane through the node-pty inside the folder failed with "posix_spawnp failed", a pane through the copy outside printed its line, and a new process of `process.execPath` could not start. With the other copy in place, the pane through the node-pty inside the folder printed nothing and did not end within 5 seconds, the pane through the copy outside printed its line, and a new process of `process.execPath` ran. So a daemon that reads its files from inside the app's folder opens no pane once the folder is replaced, and one whose files stand outside it does. The probe replaced the folder with `mv`. No run replaced a Developer ID app through Electron's updater: Q1 of `frame/questions.md` holds that run.

The change of what produces it is the work the first item of *Scope* (out) names. This work keeps the one case no change of the tree reaches, a daemon that an earlier build already started from inside the folder (*Scope* item 10).

**Structural assumptions of the plan.**

| Assumption | What showed it |
|---|---|
| The packager writes the update's files when its configuration names a zip target and a GitHub publish configuration, while it publishes nothing. | executed, 2026-12-14, in a clone of `f8b3a1a7` under `<scratch>`: `node test_tmp_package.mjs` in `apps/desktop`, which ran `packageApp` with those two additions, signed ad hoc. `out/` held `latest-mac.yml`, `Owlery-0.7.0-arm64-mac.zip` (123,964,214 bytes), `Owlery-0.7.0-arm64-mac.zip.blockmap`, `Owlery-arm64.dmg` (127,829,520 bytes) and `Owlery-arm64.dmg.blockmap`, and the app held `Contents/Resources/app-update.yml` with `provider: github`. `latest-mac.yml` named the zip as its `path`. |
| `electron-updater` finds the newest release without GitHub's REST API and without a login, and never reads a draft. | read: `out/providers/GitHubProvider.js` of `electron-updater` 6.8.11. With `allowPrerelease` false it asks `github.com/<owner>/<repo>/releases/latest` for the tag and downloads `latest-mac.yml` from that tag's release. executed, 2026-12-14: `curl -sI https://github.com/<owner>/<repo>/releases/latest` redirected to the tag `v0.4.0` while `gh release list` showed four newer releases as drafts, and `curl -s 'https://api.github.com/repos/<owner>/<repo>/releases?per_page=5'` without a login listed no draft. |
| `electron-updater` hands nothing to Electron's updater before the app asks. | read: `out/MacUpdater.js` of 6.8.11. It downloads the zip into its cache folder, and with `autoInstallOnAppQuit` false it starts Electron's own updater only inside `quitAndInstall`. So the app can read the downloaded zip before the hand-over, and a plain quit installs nothing. |
| The repository is public, so an app without a login reads its releases. | executed, 2026-12-14: `gh repo view --json visibility` printed `PUBLIC`. |
| The package holds the app's files as a folder. | read: `apps/desktop/src/package/package.ts` sets `asar: false` and `files: ["dist/**", "package.json"]`. |
| The status line carries notices beside the daemon's state, and each entry of the menu reaches the window through an id and a click. | read: `apps/desktop/src/renderer/sidebar.ts` composes the status line from the notices it holds, and `apps/desktop/src/main/menu.ts` with `apps/desktop/src/main/main.ts` give each entry its id and its click. |
| A daemon of another build that runs nothing is replaced at the window's load, and a connected repository's older pin is shown by the daemon of the newer version. | read: `apps/desktop/src/main/daemon-client.ts` (the load's replacement) and `apps/desktop/src/daemon/records-place.ts` (the pin, compared with the version the daemon was built with). Both run at any start of an app, so a start after an install takes them with no change of this work. |

**Facts a decision stands on.**

- executed, 2026-12-14: `gh secret list` printed no secret, and the log of the `package` run of the tag `v0.7.0` (`gh run view 49221710000 --log`) holds "Signed ad hoc". No release has been signed with a Developer ID certificate, so no machine of the run can build an app that updates itself. The rows Q1 to Q3 of `frame/questions.md` stand on this.
- executed, 2026-12-14: `gh release list --limit 12` showed releases of 2026-11-28, 11-29, 12-01 and 12-05 as published, and the `package` workflow ran at tags on 12-09, 12-11 and 12-14. A release comes every one to three days. The six hours of *Scope* item 4 stand on this.
- executed, 2026-12-14: `du -sk` on an installed 0.7.0 gave 287 MB for the whole app, about 3 MB for its node-pty and about 10 MB for its `dist/`.

**The limits outside the repository that bound the numbers.** What stands outside the repository is as `agents/framer.md` *A fix of a symptom is framed only after what produces the symptom is named* states it.

| Number | Limit outside the repository | Read |
|---|---|---|
| One automatic look at the app's start and one every six hours (*Scope* item 4). The library's look is a request for `releases/latest`, one for the releases feed and one for `latest-mac.yml`. | GitHub's REST API allows a caller without a login 60 requests an hour for each address. The library does not call that API, so the limit bounds this work only if a later version of the library does, and three requests in six hours stay under it. | executed, 2026-12-14: `curl -s https://api.github.com/rate_limit` without a login printed `"limit": 60` for `core`. |
| The same looks | The limit GitHub keeps on requests without a login to `github.com` pages and to a release's files. | `unverified`: the framer read no published number for it. GitHub's documentation answers it where it states one, and S17 holds what the app does when a request is refused. |
| The download of about 124 MB for each update (the zip of the probe above) | The size GitHub allows one file of a release. | `unverified`, from GitHub's documentation as the framer remembers it: 2 GiB for each file. The owner answers it at the first signed release, where the upload step fails if the file is refused. |
| The same download | The person's connection and what it costs them. | No read gives it. The download starts on the person's word for this reason (Q4 of `frame/questions.md`). |
| A second file of about 124 MB attached to each signed release | The storage GitHub gives the releases of a public repository. | `unverified`: the framer read no published total. The owner answers it on the repository's settings page. |

## Scope

In. Each item cites the scenarios and handovers that hold its results.

1. **The packager's configuration on the Developer ID way names the update's files.** It also names a zip of the app for arm64 and the GitHub publish configuration of this repository, and the packager still publishes nothing. The ad hoc way's configuration stays as it is. The change stands in `apps/desktop/src/package/package.ts`, whose subject is the configuration the packager is handed. Results: H1, H2, S15.
2. **`package:verify` holds the mark.** For an app signed with a Developer ID certificate it checks that the update configuration of H2 stands, and for any other app that it does not. The check stands with the other checks of a packaged `.dmg` in `apps/desktop/src/package/package.ts`. Result: S15.
3. **The upload step of `.github/workflows/package.yml` attaches the update's files of H1 beside the `.dmg`** to the release of the tag, where the package step wrote them, and says in the run's summary which files it attached. A run that signed ad hoc attaches the `.dmg` alone. Result: S15.
4. **The update's course**, a new subject, lives in `apps/desktop/src/main/update.ts`, with its cases in `apps/desktop/test/update.test.ts`. It is the judgment of what the app looks for, offers and says, from what the source reports and from the person's words. It imports nothing of Electron and is handed its acts, as `apps/desktop/src/main/daemon-control.ts` is. It looks at the app's start, every six hours while the app runs, and when the person asks. Results: S1 to S6, S13, S14, S16, S17.
5. **The update's source**, a new subject, lives in `apps/desktop/src/main/update-source.ts`. It is the effect: it asks GitHub through `electron-updater`, downloads, and hands a downloaded update to Electron's updater. It reads the newest published release without a login and with prereleases off, and installs nothing at a quit. Results: S3, S4, S6, S8, S12, S13.
6. **The trust in a downloaded update**, a new subject, lives in `apps/desktop/src/main/update-trust.ts`. It is the judgment on the app inside the downloaded zip, before the hand-over: the zip holds the app's own folder alone, and no symbolic link; its signature is valid; it is of the running app's team; macOS accepts it as notarized; and, read only then, it names the version the release offers. It reads the system's tools by their exit codes, the running app's team from `codesign --display`, and the app's version from `PlistBuddy`'s output. Result: S7.
7. **The window's part**, a new subject, lives in `apps/desktop/src/renderer/update.ts`: the notice in the status line, and the dialog that the notice and the menu's entry open. It uses the forms `docs/design.md` *Components and their states* gives a notice and a dialog, and a form it would add is a gap of this frame. Results: S1, S2, S6 to S9, S12.
8. **The menu holds "Check for Updates…"**, after "About Owlery" in the app's menu on macOS and under "File" on another platform, in `apps/desktop/src/main/menu.ts`, wired in `apps/desktop/src/main/main.ts`. Result: S2.
9. **The install is a plain quit that Electron's updater follows with the newer app.** The app signals no daemon and ends no session for it, and it moves no file of the role bundle: the bundle arrives inside the newer app. After the restart the window's load does what it does at any start (S10, S11). Results: S8, S10, S11.
10. **No install over a working daemon that was started from inside the app's folder.** Where the daemon the window is attached to runs something and its script stands inside the app's folder, the app does not install and says why. `frame/plan.md` *Alternatives considered* holds the grounds. Result: S9.
11. **`README.md` and `README.ko.md` say how the app updates**, in place of the paragraph `## Removes` names: what the person chooses, what keeps running, and how to install a newer or an older release by hand from the releases page of H3 when the app cannot update itself.
12. **`electron-updater` is a dependency of `apps/desktop`**, pinned to one version as the package's other dependencies are.

Out, each with why.

- **A daemon's files outside the app's folder.** The change of what produces the second symptom of `## Grounding` is a work of its own. It changes where the app starts its daemon from. It has an effect with no updater, for a person who replaces the app by hand under a working daemon. It merges alone. Its issue's text stands in the framer's scratch folder, and the orchestrator files it. The last clause of S8, that a session at work goes on working through the install, holds only with that work merged, and `frame/plan.md` *Overlap with the release* orders it before the run of Q1.
- **A handover of the terminals between daemons, and a daemon that is replaced while it works.** `frame/plan.md` *Alternatives considered* holds the grounds.
- **A download of only the changed parts.** The library keeps the last zip and downloads the difference where it can. This work promises the whole download's size and no smaller one, since no run of two signed releases has measured the difference.
- **An install without the person's word, a release the person skips, a return to an older version by the app, prereleases, and a build for another platform or for Intel Macs.** The issue asks for none of them. A person returns to an older version by hand (*Scope* item 11).
- **Moving a connected repository's pin without the person's word.** Issue #132 built the move on the person's word, and this work changes nothing of it.
- **A rehearsal of a whole update on a machine without the certificate**, and each part of *What the daemon could do beyond the issue* below. Each is an issue's text in the framer's scratch folder.

### What the daemon could do beyond the issue

The issue asks the app to update itself. The daemon outlives the window and sees every session, heavy command and connected repository on the machine, so it could do more around an update. No part below is in this work's scope.

- **Replace itself at its first idle moment.** After an update the kept daemon of the earlier build is replaced only when a window loads while it runs nothing. The daemon knows the moment its last session ends and could end itself then, so a fix to the daemon reaches a machine that is seldom idle at a window's load.
- **Look for a release while no window is open, and choose the moment to say so.** The daemon could tell the person of a newer release when a window next opens, or on the phone once it exists, and could name the moment nothing runs as the moment to install.
- **Name what an install waits behind.** The daemon knows the running broad gate and each heavy command's turn. The install dialog could name them, where this work names the sessions the window already lists.
- **Record which build wrote which records.** The daemon writes each work item's records and could note its build's version in its log at each stage, so a defect of one release is traced to the work items that release touched.

## User scenarios & acceptance *(mandatory)*

In this table a *signed app* is a packaged app that holds the update configuration of H2, and *the releases page* is the address of H3.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 A newer release is found | Given a signed app and a newest published release of a higher version that holds the update's files. When the app starts, or six hours pass while it runs. Then the status line says that the version is available, and nothing is downloaded. | A case of the course with a stand-in source and a stand-in clock, and a built-app case that reads the status line. |
| S2 The person asks | When the person chooses "Check for Updates…". Then a dialog says one of: the app is up to date, a version is available, GitHub could not be asked and why, or this build cannot update itself. Whatever it says, it names the releases page as a link. | A case of the course for each answer, and a built-app case that opens the dialog. |
| S3 A draft or a prerelease is the newest release | Given a newer release that is a draft or a prerelease. Then the app offers nothing of it, and the newest published release decides. | A case of the source's configuration (no login, prereleases off), and the probe of `## Grounding`. The real path is Q1. |
| S4 The newest published release holds no update's files | Given a newest published release that was signed ad hoc or was built before this work. Then the automatic look says nothing, and the person's ask says that the newest release cannot be installed from the app, with the releases page. | A case of the course with a source that reports the files missing. |
| S5 A build that cannot update itself | Given an app without the update configuration, an app started from a checkout, or an app started with `OWLERY_BACKGROUND=1`. Then the app sends GitHub no request at any time. The person's ask says the build cannot update itself and names the releases page. | A case of the course that fails where the source is called, and `package:verify` on an ad hoc package. |
| S6 The download | Given S1. When the person chooses to download. Then the status line shows how far the download is. Where it fails or the app quits during it, nothing is installed and the version is offered again, at once or at the next start, and a failure says what failed with the releases page. | Cases of the course with a source that reports progress, a failure, and nothing after a start. |
| S7 The downloaded app is not trusted | Given a downloaded zip that holds more than its app's folder, whose app is a symbolic link, fails the signature check, names another version than the release offers or none, is of another team, or is not accepted as notarized. Then the app hands nothing to Electron's updater, keeps running, and says which check failed with the releases page. | Cases of the trust module on an ad hoc app, on a folder that is no app, on a zip whose app is a link, on a zip with a folder beside its app, and on an app of another version or of none. The accepted arm is Q1. |
| S8 The install on the person's word | Given a downloaded and trusted update. When the person chooses to restart, in a dialog that names the sessions the daemon holds and says they keep running. Then the app quits, Electron's updater puts the newer app in its place and starts it, and no daemon was signalled. A pane that was open is attached again in the newer window, and a session at work goes on working. | A case of the course in which the stop of the daemon is never called. The real path is Q1. |
| S9 A working daemon started from inside the app's folder | Given a daemon that runs something and whose script stands inside the app's folder. When the person chooses to restart into the update. Then the app does not install. It says that the running sessions could open no new pane after the install, and names the two ways on: wait until they end, or "Restart Daemon…". | A case of the course for each of: such a daemon at work, such a daemon running nothing (the install goes on), and a daemon started from outside the folder (the install goes on). |
| S10 The daemon after the restart | Given S8. Then a daemon of the earlier build that runs nothing is replaced at the window's load without a question, and one that runs something is kept with the status line's notice of another build, as at any start. | `apps/desktop/test/daemon-client.test.ts` holds the load's decision. The real path is Q3. |
| S11 A connected repository's pin after the restart | Given S8 and a connected repository whose workflow pins the earlier version. Then, once the daemon of the newer build runs, the repository's line shows the older pin with the move the person reads first. | `apps/desktop/test/records-place-workflow.test.ts` holds the pin's reading. The real path is Q3. |
| S12 The app stands where it cannot be replaced | Given an app that runs from the mounted `.dmg` or from another place macOS does not let it be replaced. When the hand-over fails. Then the app keeps running and says to move Owlery into Applications, with the releases page. | A case of the course with a source whose hand-over fails. |
| S13 A plain quit | Given a downloaded update the person has not chosen to restart into. When the person quits. Then nothing is installed, and the next start offers the version again. | A case of the source's configuration (no install at a quit), and a case of the course from a start. |
| S14 The newest published release is not newer | Given a newest published release of the running version or a lower one. Then the app offers nothing, and the person's ask says it is up to date. | A case of the course. |
| S15 What a release carries | Given a package built the Developer ID way. Then the release holds the files of H1 beside the `.dmg`, and the app holds H2's configuration. Given a package built ad hoc. Then the release holds the `.dmg` alone, and the app holds no such configuration. | Cases of the packager's configuration for both ways, and `package:verify` on an ad hoc package. The Developer ID arm is Q2. |
| S16 Two looks at once | Given a look under way. When the timer fires or the person asks. Then one request runs, and the person's ask is answered by its result. While a download runs, no look starts. | Cases of the course. |
| S17 GitHub cannot be asked | Given no network, a refused request, or an answer the library cannot read. Then the automatic look says nothing and looks again at the next interval, and the person's ask says the reason (S2). | Cases of the course with a source that fails. |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The update's files of a release built the Developer ID way, which the packager writes into `apps/desktop/out/` and the upload step attaches to the release under the same names: `latest-mac.yml`, the zip it names as `path` (`Owlery-<version>-arm64-mac.zip`), and that zip's `.blockmap`. `Owlery-arm64.dmg` keeps its name, with no version in it. An installed app asks for `latest-mac.yml` by that name and finds the zip through it. | The upload step of phase 1; the source of phases 2 to 4, through the library; each installed signed app of a later version; and a person who downloads the `.dmg` from the address `README.md` *Install* gives. |
| H2 | `Contents/Resources/app-update.yml` in the packaged app, which the packager writes where its configuration names a publish configuration. Its presence means the build can update itself, and its absence that it cannot. No other mark says so. | The course of phase 2, `package:verify`, and the library, which reads the address of the releases from it. |
| H3 | The releases page: the page `/releases/latest` of the repository that the publish configuration of *Scope* item 1 names. The window says it as a link wherever S2, S4 to S7 and S12 name it, and `README.md` *Install* gives it for an install by hand. | A person, in the window and in `README.md`. |

## Rule changes

- change
  file: docs/architecture.md
  section: Platforms and their order
  from: The update from GitHub Releases is issue #266's.
  to: How an installed app updates itself from GitHub Releases is the rule below.
- change
  file: docs/architecture.ko.md
  section: 플랫폼과 그 순서
  from: GitHub Releases에서 받는 업데이트는 이슈 #266이 맡습니다.
  to: 설치된 앱이 GitHub Releases에서 스스로 업데이트하는 방법은 아래 규칙이 정합니다.
- add
  file: docs/architecture.md
  section: Platforms and their order
  to: **An installed app that is signed with the Developer ID certificate updates itself from the newest release the owner published, on the person's word, and a build without that signature updates nothing.** The package workflow attaches the update's files to a release only where it signed and notarized the app, and the app holds its update configuration only then. So an ad hoc build and an app started from a checkout ask GitHub nothing, and say where the download is when the person asks. A signed app asks GitHub without a login, for the newest published release alone, at its start, every six hours and when the person chooses "Check for Updates…", so a draft and a prerelease are never offered. It downloads on the person's word, checks the downloaded app's signature, its notarization and its version with the system's tools before Electron's updater takes it, and restarts into it on a second word. A plain quit installs nothing. The restart signals no daemon, so the daemon and its sessions keep running ([What a session survives](#what-a-session-survives)). Each failure says what failed and names the releases page. The `.dmg` of each release there stays the way to install by hand, and it is how a person leaves a build whose update does not work.
    check: apps/desktop/test/update.test.ts apps/desktop/test/package.test.ts apps/desktop/test/update-trust.test.ts apps/desktop/test/update-trust-system.test.ts
- add
  file: docs/architecture.ko.md
  section: 플랫폼과 그 순서
  to: **Developer ID 인증서로 서명한 설치된 앱은 저장소 소유자가 공개한 가장 새 릴리스로, 사람이 시킬 때 스스로 업데이트하고, 그 서명이 없는 빌드는 아무것도 업데이트하지 않습니다.** 패키지 워크플로는 앱을 서명하고 공증한 때에만 업데이트 파일을 릴리스에 붙이고, 앱도 그때에만 업데이트 설정을 담습니다. 그래서 ad hoc 빌드와 체크아웃에서 시작한 앱은 GitHub에 아무것도 묻지 않고, 사람이 물으면 내려받는 곳을 알려 줍니다. 서명한 앱은 로그인 없이 GitHub에 가장 새 공개 릴리스만 묻습니다. 앱을 시작할 때, 여섯 시간마다, 그리고 사람이 "Check for Updates…"를 고를 때 묻으므로, 초안과 프리릴리스(prerelease)는 내놓지 않습니다. 앱은 사람이 시키면 내려받고, 내려받은 앱의 서명과 공증, 버전을 시스템 도구로 확인한 뒤에 Electron의 업데이터에 넘기며, 사람이 한 번 더 시키면 그 앱으로 다시 시작합니다. 그냥 종료하면 아무것도 설치하지 않습니다. 다시 시작할 때 데몬에는 신호를 보내지 않으므로 데몬과 그 세션은 계속 돕니다([세션이 견디는 것](#세션이-견디는-것)). 실패할 때마다 무엇이 실패했는지 말하고 릴리스 페이지를 알려 줍니다. 그 페이지에 있는 각 릴리스의 `.dmg`가 손으로 설치하는 방법으로 남고, 업데이트가 되지 않는 빌드에서 사람이 벗어나는 길도 그것입니다.
    check: apps/desktop/test/update.test.ts apps/desktop/test/package.test.ts apps/desktop/test/update-trust.test.ts apps/desktop/test/update-trust-system.test.ts
- change
  file: docs/architecture.md
  section: What a session survives
  from: The `.dmg` of issue #78 holds the app's files as a folder ([Platforms and their order](#platforms-and-their-order)), and issue #266, which builds the update itself, holds a kept daemon to them.
  to: The `.dmg` of issue #78 holds the app's files as a folder ([Platforms and their order](#platforms-and-their-order)). The app therefore installs no update while a daemon that was started from inside the app's folder runs something: it says that the running sessions could open no new pane after the install, and names waiting until they end and "Restart Daemon…". A process started from the app's folder opened no pane once the folder was replaced, and one whose node-pty stood outside the folder did (probed 2026-12-14).
- change
  file: docs/architecture.ko.md
  section: 세션이 견디는 것
  from: 이슈 #78의 `.dmg`는 앱의 파일을 폴더로 담고([플랫폼과 그 순서](#플랫폼과-그-순서)), 업데이트 자체를 만드는 이슈 #266이 그대로 둔 데몬의 파일을 지킵니다.
  to: 이슈 #78의 `.dmg`는 앱의 파일을 폴더로 담습니다([플랫폼과 그 순서](#플랫폼과-그-순서)). 그래서 앱 폴더 안에서 띄운 데몬이 무언가를 돌리는 동안에는 앱이 업데이트를 설치하지 않습니다. 설치하고 나면 돌고 있는 세션이 새 pane을 열 수 없다고 말하고, 세션이 끝나기를 기다리는 길과 "Restart Daemon…"을 알려 줍니다. 앱 폴더에서 띄운 프로세스는 그 폴더가 바뀐 뒤에 pane을 열지 못했고, node-pty를 폴더 밖에 둔 프로세스는 열었습니다(2026-12-14에 확인).

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The paragraph that tells a person to quit Owlery completely and replace the app by hand for each newer version, which opens "Owlery does not update itself yet." | `README.md` *Install* | *Scope* item 11 writes in its place how the app updates and how to install by hand where it cannot. The install by hand stays documented there, so nothing a person needs goes. |
| The same paragraph of the Korean edition, which opens "Owlery는 아직 스스로 업데이트하지 않습니다." | `README.ko.md` *설치* | The same item writes its Korean text. |

Framed 2026-12-14 by framer, before the build.
