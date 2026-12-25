# Grounding: what happens while no window is connected is notified once, by the daemon

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Memory design* | A feature costs nothing while nobody uses it, and each extra window costs about 130 MB. So no process stays for the notifications, and no hidden window is opened for them. |
| `docs/architecture.md` *Measure before building* | A start with `OWLERY_BACKGROUND=1` shows no notification of the system's, and what rests on one is a run the person makes. So P6 and N12 hold, and `frame/questions.md` Q1 stands. |
| `docs/architecture.md` *Overall layout* | A new subject stands in a module of its own, and a file past 1,000 lines is refused. |

## Facts

**What produces the symptom.** The page alone raises a notification, in `apps/desktop/src/renderer/renderer.ts` as it takes an `inbox`, and nothing in `apps/desktop/src/daemon/` or `apps/desktop/src/main/` does. With no client the daemon sends its lists to nobody. The page raises nothing for the lists of its `ready`, so what they hold is told by none. The issue asks to change this producer.

- **F1** The app starts the daemon with its own program run as Node (`apps/desktop/src/main/daemon-client.ts`), where none of Electron's modules can be loaded. So the daemon cannot raise a notification itself, and it knows the program that can.
- **F2** macOS shows a notification under the bundle of the process that hands it over, asks the person for the permission for each bundle, and opens that bundle at a click (Apple, `UNUserNotificationCenter`; Electron raises through it, `shell/browser/notifications/mac/notification_presenter_mac.mm`, read 2026-12-25). A second `UNNotificationRequest` with an identifier replaces the first. Electron's document says that the app has to be code-signed and that an unsigned one gets the event `failed`.
- **F3** `executed`: an Electron 45.3.3 process with no window, started from a checkout's program with the text on its standard input, was ready after 0.10 s, read the text whole, Korean among it, and called `show`. macOS refused it with `UNErrorDomain` 1 after 0.13 s, since a checkout's Electron is signed by the linker alone. Nothing was shown and no prompt came. So a checkout shows no notification, neither the page's nor this work's. Command: `Electron <scratch>/app --user-data-dir=<scratch>/ud`, `<scratch>` being the framer's scratch folder.
- **F4** `executed`, the same run: the process had a footprint of 26 MB, and its one helper 6 MB. Its user data folder took 1.6 MB.
- **F5** Electron takes a notification out of Notification Center when the object that raised it is let go, as a quit does, but not for an object of `Notification.getHistory()` (`shell/browser/notifications/mac/cocoa_notification.mm`, read 2026-12-25). So the notice process has to end without Electron's quit, after the event `show`, which comes once macOS took the request. That the notification then stays was not shown: only a signed app with the permission can show it (`unverified`, the owner's run of Q1).
- **F6** `executed`: while an Electron process of a bundle runs with no window and no Dock icon, started by its program's path, `open` of the bundle starts no second process and gives that one the event `activate`. Command: `open -g <scratch>/two/Probe.app` beside `<scratch>/two/Probe.app/Contents/MacOS/Electron --notices`.
- **F7** Electron gives the app that a click started the notification's identifier with the event `ready` (`launchInfo`, a `NotificationResponse`), and a running app reaches a notification of an earlier process through `Notification.getHistory()`, whose objects take a click (`electron.d.ts` of 45.3.3). The click itself is `unverified`, the owner's run of Q1.
- **F8** The first use of Electron's notifications in a process asks macOS for the permission (`notification_presenter_mac.mm`). A read of the history is such a use, so C2's read at a person's start is also P5's ask.
- **F9** The daemon builds its lists at every change, with or without a client (`apps/desktop/src/daemon/daemon-clients.ts`), so the comparison has its input. It changes a pane's facts in place (`apps/desktop/src/daemon/daemon-panes.ts`), so what is kept for the comparison has to be a copy.
- **F10** The app asks whether a daemon answers by a `hello` that is given a `ready` like a window's (`apps/desktop/src/daemon/discovery.ts`), so without H6 the daemon would take it for a window.
- **F11** `apps/desktop/src/renderer/renderer.ts` holds 963 lines at the commit read, and `scripts/file-sizes.mjs` refuses more than 1,000. Phase 1 makes it shorter.
- **F12** The daemon reads the drafts of a repository only while a client is connected, so a publish is told with no window only where a read under way ends after the window left.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| `osascript` with `display notification`, from the daemon | macOS shows it under Script Editor's name, and a click opens Script Editor. | The issue asks that a click opens the work item. |
| The app stays in memory after Quit, with or without its page | The person quit it, and it holds a window's memory for an event that may never come. | *Memory design*, and Quit would no longer quit. |
| The daemon opens the whole app hidden at an event | It takes the app's lock, loads a window and stays. | It costs a window for one line of text. |
| A helper program of Owlery's own, or a native module in the daemon | A second toolchain to build and sign, and for the helper a second name and permission. | The app's program does it already. |
| The notice process stays until its notification is clicked | About 32 MB for hours (F4), and one more for each. | macOS starts the app at a click by itself (F7). |
| The daemon has its own list of kinds beside the window's | A kind added to one is missed in the other, and the words drift. | One comparison (H1). |
| The daemon keeps on disk which events it told | A file to keep in step. The first lists of a start already tell nothing. | N7. |
| Notices that gather are dropped once a window connects | A page that loads again within the gathering loses an event for good. | N9. |
| The daemon raises unless it was told not to | A daemon of a test or an agent shows notifications on the person's screen. | N12. |
