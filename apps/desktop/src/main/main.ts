import { app, autoUpdater, BrowserWindow, clipboard, dialog, ipcMain, Menu, type MenuItemConstructorOptions, nativeTheme, Notification, screen, shell } from "electron";
import { execFile } from "node:child_process";
import { existsSync, mkdirSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { lookChoice } from "../shared/appearance";
import { Channel, type DaemonConnection, type DaemonEnd, type DaemonEndAnswer, type DaemonFailure, type EditorState, type InstalledApp, type PathFound, type UpdateAnswer, type UpdateRestart, type UpdateState } from "../shared/ipc";
import { UPDATE_CONFIG_NAME } from "../shared/releases";
import { groundAtStart, readAppearance, writeAppearance } from "./appearance";
import { closeHides, quitsWithLastWindow, showInBackground, standPastDisplays, takeBackground, windowPlace } from "./background";
import { chooseClipboard, pastedImage } from "./clipboard";
import { type Discovery, readDiscovery, readyOf } from "../daemon/discovery";
import { takeNotifierText } from "../daemon/notifier";
import { holderOf } from "../daemon/run-folder-hold";
import { STOP_WAIT_MS, answeringDaemon, daemonForLoad, ensureDaemon, otherBuild, runsNothing, stopDaemon } from "./daemon-client";
import { daemonControl } from "./daemon-control";
import { findOrStart, startedInside } from "./daemon-files";
import { daemonLook } from "./daemon-look";
import { dockImage } from "./dock-image";
import { endHeldDaemon, exists } from "./held-daemon";
import { readCreateChoice, writeCreateChoice } from "./create-choice";
import { readEditor, writeEditor } from "./editor";
import { chooseOpener, openLink, takeOpener } from "./links";
import { ACCOUNTS, CHECK_FOR_UPDATES, type MenuEntry, menuTemplate, QUIT_COMPLETELY, RESTART_DAEMON, SETTINGS } from "./menu";
import { staysOnPage } from "./navigation";
import { noticeClicks } from "./notice-click";
import { notifierText, startsNoticeProcess } from "./notice-process";
import { copyText, installedApps, openFolder, openInEditor, trashFolder, type Openers } from "./openers";
import { chooseFinder, pathsOf, showInFinder } from "./paths";
import { comeForward } from "./forward";
import { refusedSays, singleInstance } from "./single-instance";
import { chooseFolderDialog, pickFolder } from "./pick-folder";
import { updateCourse } from "./update";
import { updateSource, updatesItself } from "./update-source";
import { systemTrust, updateTrust } from "./update-trust";
import { leastWidth, WINDOW_SIZE } from "./window-size";

// The daemon owns the terminals and outlives the app; the window reaches it
// over WebSocket. The main process finds or starts it, in the packaged app
// from a copy of its build's daemon files outside the app's folder, replaces it at the
// window's load where it runs nothing and is of another build than the one
// the app would start, tells the window whether the daemon it attaches to
// is of another build, answers the looks of a window whose start of the daemon
// failed (./daemon-look), stops the daemon where a
// person chose "Restart Daemon…" or "Quit Owlery Completely…" in the menu
// and confirmed it in the window, opens the folder
// dialog the window asks for outside a background start, and keeps the theme and the appearance a person chose. It sets
// the app's menu, keeps the one window on Owlery's own page, opens the
// address of a link a person clicked in a pane outside Owlery, says what
// stands at a path a pane printed and shows one in Finder, opens a folder in
// Finder or in an editor or a terminal for the items of a menu, keeps the
// editor a person chose and opens a file a pane printed in it, keeps what the
// "New work item" form does at Create for one issue where a person asked it
// to remember the choice, reads and
// writes the clipboard and writes an image pasted into a pane as a file, moves a removed repository's folder to the Trash
// where the person chose it, brings the window forward when the window asks,
// tells the window whether the app started in the background, so that its
// page raises no notification of the system's in such a start, and on macOS
// hides the window at its close, so its page keeps raising the
// notifications. For what happens while no window is connected it names its
// own program to the daemon it starts, asks macOS whether Owlery may notify, and has the
// window open what a click on such a notification names, and a start of that
// program for the daemon shows notices and nothing else (./notice-process). In a build that can update itself it looks for a newer
// published release at its start, every six hours and when a person chooses
// "Check for Updates…", tells the window what it found, on the person's
// word downloads it and checks the downloaded app's signature and
// notarization, and on the person's second word quits into it, leaving the
// daemon running. It asks for the app's lock on its user data folder once
// Electron is ready and before it writes a file, answers the window or makes
// one, exits where the lock is not given, with a dialog where a person opened
// it and no running app answers, and brings the window forward where a person
// opened the app again.
// A start the daemon makes to show notices loads the script of that course here, before anything below reads the environment, and once Electron is ready it takes no lock, makes no window and starts no daemon.
const showsNotices = startsNoticeProcess(process.argv);
if (showsNotices) require(join(__dirname, "notices.js"));
const userData = app.getPath("userData");
const runDir = join(userData, "run");
// A start a test or an agent makes: the app takes neither the system's focus nor the person's keyboard, its window stands past every display, where the person's pointer does not reach it and no screen shows it, and its page raises no notification of the system's. It asks macOS for no permission to notify either, and gives the daemon it starts no program of its own that shows a notification.
// The variable leaves the environment here, so the daemon and the panes' processes start without it.
const background = takeBackground(process.env);
// The app's hold on its user data folder, and whether the app is quitting (./single-instance). `whenReady`'s callback at the end of this file asks for the lock and makes the window in one turn, so no open is heard between the two.
const instance = singleInstance(app, {
  background,
  window: () => BrowserWindow.getAllWindows()[0] ?? null,
  makeWindow: () => createWindow(),
  activate: () => app.focus({ steal: true }),
});
// The program `OWLERY_OPENER` names, which acts in place of the system's browser and of Finder. The variable leaves the environment here too.
const program = takeOpener(process.env);
// The program that shows what happens while no window is connected: the one `OWLERY_NOTIFIER` names, and otherwise this app's own in a person's start on macOS (./notice-process, `notifierText`). The daemon this app starts is given it, and nothing else is, so the variable leaves the environment here too. Without it the daemon shows nothing.
const notifier = notifierText({ given: takeNotifierText(process.env), background, platform: process.platform, program: process.execPath, appDir: app.isPackaged ? null : join(__dirname, ".."), scripts: __dirname, runDir });
// The clicks on what the daemon had shown. macOS names the one that opened the app as Electron is ready, before or after the window stands.
const clicks = noticeClicks({
  runDir,
  standing: background || process.platform !== "darwin" ? null : () => Notification.getHistory(),
  tell: () => tellWindow((win) => win.webContents.send(Channel.noticeClicked)),
});
app.on("ready", (_event, launchInfo) => clicks.launched(launchInfo));
// Who opens a link's address: that program, nobody in the background, and the system's opener otherwise (./links).
const opener = chooseOpener(program, background, (address) =>
  shell.openExternal(address).then(
    () => true,
    () => false,
  ),
);
// Who shows a path in Finder, chosen the same way for each of Finder's two acts (./paths). `openPath` answers with an empty text where it opened the folder.
const finder = chooseFinder(program, background, {
  select: async (path) => {
    shell.showItemInFolder(path);
    return true;
  },
  open: (path) =>
    shell.openPath(path).then(
      (failure) => failure === "",
      () => false,
    ),
});
// The clipboard a copy and a paste of the window reach: the app's own in the background, and the system's otherwise (./clipboard). The system's image is the first entry of the clipboard that holds a PNG image, as its bytes.
const held = chooseClipboard(background, {
  writeText: (text) => clipboard.writeText(text),
  readText: () => clipboard.readText(),
  readImage: async () => {
    const item = (await clipboard.read()).find((entry) => entry.types.includes("image/png"));
    return item ? new Uint8Array(await (await item.getType("image/png")).arrayBuffer()) : null;
  },
});
// The folder a pasted image is written into, in the system's temporary folder, which on macOS is the person's own.
const pastedFolder = join(tmpdir(), "owlery-pasted");
// From Electron's `before-quit` on, a close of the window closes it, so Quit ends the app, and lets the lock go, so an app opened on the same folder meanwhile is not refused by this one. A restart into an update closes the windows before `before-quit`, so Electron's updater says it first, in `before-quit-for-update`, and the window that would hide at its close closes then too.
app.on("before-quit", () => instance.quits());
// Set before the app is ready, so the start does not make it the front app. On macOS the app then has no Dock icon and no menu bar. A start that shows notices sets this itself, in the background or not (./notice-process, `showNotices`).
if (background && !showsNotices && process.platform === "darwin") app.setActivationPolicy("accessory");

// What ./openers reads the Mac through: the bundles on its disk, `open` run with arguments and no shell, and Finder.
const openers: Openers = {
  exists: existsSync,
  isFile: (path) => {
    try {
      return statSync(path).isFile();
    } catch {
      return false;
    }
  },
  home: app.getPath("home"),
  run: (command, args) =>
    new Promise((resolve, reject) => {
      execFile(command, args, (error, _stdout, stderr) => (error ? reject(new Error(stderr.trim() || error.message)) : resolve()));
    }),
  openPath: (folder) => shell.openPath(folder),
};

// The daemon's script, whose build the app compares with the build of a daemon that answers, and the folder above it, which holds the app's `dist/` and `node_modules/`.
const daemonScript = join(__dirname, "daemon.js");
const appDir = join(__dirname, "..");
// The builds this run of the app replaced a daemon of at a load, held while the app runs and written nowhere (./daemon-client, `daemonForLoad`).
const replaced = new Set<string | undefined>();
// Finds the daemon that answers, or starts one: the packaged app from a copy of its build's daemon files in `builds/` of the run folder, which outlives a replacement of the app's folder, and an app started from a checkout from `dist/` (./daemon-files, `findOrStart`). Where the copy cannot be made it starts none, and the window shows why.
const attach = () =>
  findOrStart({ appDir, runDir, packaged: app.isPackaged, answering: () => answeringDaemon(runDir), start: (script) => ensureDaemon(runDir, script, undefined, notifier) });
// The one place that stops and starts the daemon, in turn (./daemon-control). It stops the daemon of this app's run folder and no other (./daemon-client, `stopDaemon`), and ends it by force only at a person's press, after it did not hear the stop (./held-daemon, `endHeldDaemon`). A load's replacement of a daemon of another build that runs nothing runs inside the load's own turn, before the window attaches.
const control = daemonControl({
  start: () => daemonForLoad(runDir, daemonScript, replaced, attach),
  stop: () => stopDaemon(runDir),
  force: (pid) => endHeldDaemon(runDir, pid, STOP_WAIT_MS),
  quit: () => app.quit(),
});
// How the page reaches a daemon. The script is read at each request, so a build made while the app runs is the one compared.
const reach = (found: Discovery): DaemonConnection => ({ url: `ws://127.0.0.1:${found.port}`, token: found.token, otherBuild: otherBuild(found, daemonScript) });
// What a page is answered whose start of the daemon failed, and which looks for one since.
const look = daemonLook({ ending: control.ending, unquit: control.unquit, named: () => readDiscovery(runDir), holder: () => holderOf(runDir), exists, reach });
// The running app's bundle, three folders above its binary, `Owlery.app/Contents/MacOS/Owlery`, which Electron's updater replaces whole.
const runningApp = join(process.execPath, "..", "..", "..");
// Whether this build can update itself: a build that holds no update configuration beside Electron's binary, as one signed ad hoc and one started from a checkout, and an app started in the background cannot (./update-source).
const updates = updatesItself(background, existsSync(join(process.resourcesPath, UPDATE_CONFIG_NAME)));
// The look for a newer release, its download and the restart into it (./update), through electron-updater (./update-source), with the downloaded app judged against the running app's signature (./update-trust). A build that holds no update configuration beside Electron's binary, as one signed ad hoc and one started from a checkout, and an app started in the background ask GitHub nothing, and never load the library. The library stands outside the bundle, in the package's `node_modules`, and loads at the first look. It is required and not imported: an import of the CommonJS package names no `autoUpdater`, which the package defines through a getter.
const update = updateCourse({
  updates,
  source: updateSource(async () => (require("electron-updater") as typeof import("electron-updater")).autoUpdater),
  trust: updateTrust(systemTrust(runningApp)),
  // The daemon the run folder's `daemon.json` names, where it answers: whether it was started from inside the running app's bundle (./daemon-files, `startedInside`), and whether its lists show that it runs nothing (./daemon-client, `runsNothing`). A daemon that no longer runs refuses the connection at once, and one that runs holds its answer while it reads git again, so the wait is long.
  daemon: async () => {
    const found = readDiscovery(runDir);
    const ready = found === undefined ? undefined : await readyOf(found, 10_000);
    return found === undefined || ready === undefined ? null : { inside: startedInside(found.script, runningApp), runsNothing: runsNothing(ready) };
  },
  version: app.getVersion(),
  every: (ms, run) => void setInterval(run, ms),
  tell: (state: UpdateState) => {
    for (const win of BrowserWindow.getAllWindows()) win.webContents.send(Channel.updateChanged, state);
  },
});

/**
 * Tells the window which of the menu's two entries that end the daemon a
 * person chose, at the entry's click. The window asks the person before
 * anything ends. The window is brought forward first, so one that a close
 * hid is shown, and in an app started in the background nothing is (./forward).
 * Where no window is left one is made. A window whose page is loading is
 * told once it has loaded.
 */
function tellDaemonMenu(chosen: DaemonEnd): void {
  tellWindow((win) => win.webContents.send(Channel.daemonMenu, chosen));
}

/** Tells the window of a click on the menu's "Accounts…", brought forward or made as a click that ends the daemon is told. */
function tellAccountsMenu(): void {
  tellWindow((win) => win.webContents.send(Channel.accountsMenu));
}

/** Tells the window of a click on the menu's "Settings…", as a click on "Accounts…" is told. */
function tellSettingsMenu(): void {
  tellWindow((win) => win.webContents.send(Channel.settingsMenu));
}

/** Tells the window of a click on the menu's "Check for Updates…", as a click on "Accounts…" is told. The window opens the update's dialog and asks for the look. */
function tellUpdateMenu(): void {
  tellWindow((win) => win.webContents.send(Channel.updateMenu));
}

/** Brings the window forward, or makes one, and has `tell` say a click on the menu or on a notification to it once its page has loaded. */
function tellWindow(tell: (win: BrowserWindow) => void): void {
  const [open] = BrowserWindow.getAllWindows();
  const win = open ?? createWindow();
  if (open) comeForward(open, background, () => app.focus({ steal: true }));
  const send = (): void => tell(win);
  if (win.webContents.isLoading()) win.webContents.once("did-finish-load", send);
  else send();
}

/** The menu's template with the click of each entry that has one, by the entry's id. */
function withClicks(entries: readonly MenuEntry[], clicks: Readonly<Record<string, () => void>>): MenuItemConstructorOptions[] {
  return entries.map((entry) => {
    const click = entry.id === undefined ? undefined : clicks[entry.id];
    return { ...entry, ...(entry.submenu ? { submenu: withClicks(entry.submenu, clicks) } : {}), ...(click ? { click } : {}) } as MenuItemConstructorOptions;
  });
}

function createWindow(): BrowserWindow {
  /** The displays as they stand now, each as its place and size among the others. */
  const displays = (): Electron.Rectangle[] => screen.getAllDisplays().map(({ bounds }) => bounds);
  const win = new BrowserWindow({
    // The size the screens are drawn for, on the ground of the theme and the appearance the window was left in, so it does not flash another colour before its page is drawn.
    ...WINDOW_SIZE,
    // A start in the background has its window past every display and with no frame, and a person's start asks for no place (./background, `windowPlace`).
    ...windowPlace(displays(), background),
    // A start in the background, a test's or an agent's, keeps that size on a smaller screen, such as the 1024 by 768 one of GitHub's macOS runner, so its window shows the screens as they are drawn. A person's window stays inside their screen, and its least width follows the display it stands on (below).
    enableLargerThanScreen: background,
    title: "Owlery",
    // The title bar is hidden and inset: on macOS the traffic lights stand inside the sidebar, whose top drags the window.
    titleBarStyle: "hiddenInset",
    backgroundColor: groundAtStart(readAppearance(userData), nativeTheme.shouldUseDarkColors),
    // In the background the window is shown below, without the keyboard (./background, `showInBackground`).
    show: !background,
    webPreferences: {
      preload: join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  // The window shows Owlery's own page and nothing else. Nothing a pane prints and nothing a person drops on the window can take it to another page, where the panes would be out of sight, or open a second window (docs/architecture.md, Memory design). The page's reload asks for the URL the window shows, and passes.
  win.webContents.on("will-navigate", (event, url) => {
    if (!staysOnPage(url, win.webContents.getURL())) event.preventDefault();
  });
  win.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  // The window narrows no further than a work item's strip of tabs and its view's head need, or than the work area of the display it stands on, where that is narrower (./window-size.ts, `leastWidth`). No height is set as least. The display is read again when the window moves, which may be to another display, and when a display is added, removed or changes its work area, so a window on a screen that narrowed under it, or that moved to a narrower one, may narrow to it. At the same moments the window of a start in the background goes back past the displays (./background, `standPastDisplays`). The listeners of the displays leave with the window.
  const fitDisplays = (): void => {
    standPastDisplays(win, displays(), background);
    win.setMinimumSize(leastWidth(screen.getDisplayMatching(win.getBounds()).workArea.width, background), 0);
  };
  fitDisplays();
  win.on("moved", fitDisplays);
  screen.on("display-added", fitDisplays);
  screen.on("display-removed", fitDisplays);
  screen.on("display-metrics-changed", fitDisplays);
  win.on("closed", () => {
    screen.off("display-added", fitDisplays);
    screen.off("display-removed", fitDisplays);
    screen.off("display-metrics-changed", fitDisplays);
  });
  // On macOS a close hides the window and keeps its page loaded and connected to the daemon (./background, `closeHides`). The red button and the menu's "Close Window" both arrive here. A window that is full screen leaves full screen first, and hides once it has left.
  win.on("close", (event) => {
    if (!closeHides(process.platform, background, instance.quitting())) return;
    event.preventDefault();
    if (!win.isFullScreen()) {
      win.hide();
      return;
    }
    win.once("leave-full-screen", () => win.hide());
    win.setFullScreen(false);
  });
  if (background) {
    // The page draws its frames while the system counts the window as unseen, as it counts one past every display, and every window while the displays sleep: a page drawn no frame dispatches no change of a media query and runs no animation frame. A load and a reload each make the page a new frame, which draws none until the switch is set again (#164). It is set before the first load too: Chromium starts the process of an unseen window's page at the system's lowest priority, and on a loaded machine that page loaded seconds late (#2060).
    const unthrottled = (): void => win.webContents.setBackgroundThrottling(false);
    unthrottled();
    win.webContents.on("did-navigate", unthrottled);
  }
  void win.loadFile(join(__dirname, "index.html"));
  if (background) showInBackground(win);
  return win;
}

app.whenReady().then(() => {
  if (showsNotices) return;
  // The lock is asked for here and no sooner: an app that asks before it is ready, reaches another app and is then given the lock, because that one was frozen or ended just then, never becomes ready (probed 2026-12-24 on Electron 45.3.3). Nothing above this line writes a file, starts a process or makes a window, so an app that is refused leaves the running one's files as they are, but for `DevToolsActivePort`, which Electron itself writes where a test or an agent starts the app with a debugging port. Nothing is awaited between `ready` and the lock either: an app that waited a second there wrote into the running app's caches, and one that made a session there into its page's storage.
  if (!instance.take()) {
    // The app asks whether a running one has the lock, says what it found and ends.
    void refusedSays(userData, process.pid, background)
      .then((said) => {
        process.stderr.write(`${said.line}\n`);
        // Electron goes on once the person closed the dialog.
        if (said.dialog !== null) dialog.showErrorBox("Owlery did not open", said.dialog);
      })
      .finally(() => app.exit(0));
    return;
  }
  mkdirSync(runDir, { recursive: true, mode: 0o700 });
  ipcMain.handle(Channel.daemon, async (): Promise<DaemonConnection | DaemonFailure> => {
    // Each load of the page asks, the first at the app's start among them, which is where macOS asks the person.
    void clicks.hear();
    try {
      return reach(await control.daemon());
    } catch (error) {
      // Answered, not rejected: Electron puts its own words in front of a rejected request's message.
      return look.failed(error);
    }
  });
  ipcMain.handle(Channel.daemonAgain, (): DaemonConnection | DaemonFailure | null => look.again());
  // The window asks after the person confirmed it in the dialog, and again, with the process it was told of, after the person chose to end by force a daemon that did not hear it. The answer is null, the process of a daemon that did not hear it, or why the daemon was not ended.
  ipcMain.handle(Channel.endDaemon, (_event, then: unknown, held: unknown): Promise<DaemonEndAnswer> => control.end(then, held));
  ipcMain.handle(Channel.pickFolder, (event): Promise<string | null> => {
    // The dialog is a sheet of the window that asked, where that window is still there. In the background none opens (./pick-folder, `chooseFolderDialog`).
    const win = BrowserWindow.fromWebContents(event.sender);
    return pickFolder(chooseFolderDialog(background, (options) => (win ? dialog.showOpenDialog(win, options) : dialog.showOpenDialog(options))));
  });
  // The saved choice is read from its file at every load, so a window that reloads opens in the theme and the appearance the person last chose.
  ipcMain.on(Channel.appearance, (event) => {
    event.returnValue = readAppearance(userData);
  });
  ipcMain.handle(Channel.saveAppearance, (_event, choice: unknown): void => writeAppearance(userData, lookChoice(choice)));
  // Answered at every load, so a window that reloads in the background still raises no notification of the system's (src/renderer/notifier.ts).
  ipcMain.on(Channel.background, (event) => {
    event.returnValue = background;
  });
  // The window is told each app's name and kind, and never where its bundle stands.
  ipcMain.handle(Channel.installedApps, (): InstalledApp[] => installedApps(openers.exists, openers.home).map(({ name, kind }) => ({ name, kind })));
  ipcMain.handle(Channel.openFolder, (_event, folder: unknown, name: unknown): Promise<string | null> => openFolder(folder, name, openers));
  // The folder goes to the macOS Trash whole, and a person puts it back from there.
  ipcMain.handle(Channel.trashFolder, (_event, folder: unknown): Promise<string | null> => trashFolder(folder, openers.exists, (path) => shell.trashItem(path)));
  // The address comes from what a pane printed, so it is opened only where it is an `http` or `https` one (./links).
  ipcMain.handle(Channel.openLink, (_event, address: unknown): Promise<boolean> => openLink(address, opener));
  // The texts come from what a pane printed. The answer says only whether a file or a folder stands at each, and where.
  ipcMain.handle(Channel.pathsOf, (_event, worktree: unknown, texts: unknown): Promise<(PathFound | null)[]> => pathsOf(worktree, texts, app.getPath("home")));
  // The disk is read again at the request, and Finder shows a file selected and never opens it (./paths). A file opens in an editor only through `openInEditor` below.
  ipcMain.handle(Channel.showInFinder, (_event, path: unknown): Promise<boolean> => showInFinder(path, finder));
  // A copy writes the clipboard this start keeps: the app's own in the background, and the system's otherwise (./clipboard).
  ipcMain.handle(Channel.copyText, (_event, text: unknown): Promise<void> => copyText(text, (written) => held.writeText(written)));
  ipcMain.handle(Channel.clipboardText, (): Promise<string> => held.readText());
  // A paste of an image: the image the clipboard this start keeps holds, written as a file whose path the window pastes (./clipboard). In the background that clipboard holds none.
  ipcMain.handle(Channel.pastedImage, (): Promise<string | null> => pastedImage(held, pastedFolder, Date.now()));
  // The editor's choice is read from its file at every request, so a window that reloads reads the one the person last saved.
  ipcMain.handle(Channel.editor, (): EditorState => ({ chosen: readEditor(userData), installed: installedApps(openers.exists, openers.home).flatMap(({ name, kind }) => (kind === "editor" ? [name] : [])) }));
  ipcMain.handle(Channel.saveEditor, (_event, chosen: unknown): boolean => writeEditor(userData, chosen));
  // The choice of the "New work item" form is read from its file at every request too, so a choice another process of the app kept is the one the next opening uses (./create-choice).
  ipcMain.handle(Channel.createChoice, (): string | null => readCreateChoice(userData));
  ipcMain.handle(Channel.saveCreateChoice, (_event, chosen: unknown): boolean => writeCreateChoice(userData, chosen));
  // The path comes from what a pane printed, so the disk is read again and the editor is the one `editor.json` keeps, of the list and installed (./openers). The program `OWLERY_OPENER` names is run in the editor's place, and in the background no editor opens.
  ipcMain.handle(Channel.openInEditor, (_event, path: unknown, line: unknown, column: unknown): Promise<string | null> => openInEditor(path, line, column, readEditor(userData), openers, { program, background }));
  // The window asks at a person's click on its notification, so the app takes the front from whichever app the person is in.
  ipcMain.handle(Channel.comeForward, (event): boolean => comeForward(BrowserWindow.fromWebContents(event.sender), background, () => app.focus({ steal: true })));
  // What a click on a notification the daemon had shown opens, asked by the page once it has the daemon's lists (./notice-click).
  ipcMain.handle(Channel.clickedNotice, (): string | null => clicks.take());
  // What the look for a newer release holds, asked at each load, and the person's ask, answered once the look ends (./update).
  ipcMain.handle(Channel.updateState, (): UpdateState => update.state());
  ipcMain.handle(Channel.checkForUpdates, (): Promise<UpdateAnswer> => update.ask());
  // The person's word to download the newer release, which the course takes only where it offers one.
  ipcMain.handle(Channel.downloadUpdate, (): Promise<void> => update.download());
  // The person's second word, which the course takes only where it holds a release whose check passed. Where the install goes on, the app quits before it answers.
  ipcMain.handle(Channel.restartUpdate, async (): Promise<UpdateRestart | null> => {
    const answer = await update.restart();
    // An answer says that the app goes on.
    instance.stays();
    return answer;
  });
  // Electron's updater closes the windows before `before-quit` at a restart into an update, and says so here first, so a window's close then closes it and the app quits. Only a build that can update itself hands Electron's updater anything, so in any other the updater says nothing here.
  autoUpdater.on("before-quit-for-update", () => instance.quitsIntoUpdate());
  // A packaged app is given no image, and the Dock shows its bundle's icon file (./dock-image).
  const dockIcon = dockImage(app.isPackaged, __dirname);
  if (process.platform === "darwin" && dockIcon !== null) {
    try {
      app.dock?.setIcon(dockIcon);
    } catch {
      // setIcon throws on a file it cannot load. The Dock of an app started from a checkout then keeps Electron's icon, and the window opens all the same.
    }
  }
  // Set before the window is made, so the keys Electron's own menu binds are never the window's: that menu closes the window on Command+W.
  Menu.setApplicationMenu(Menu.buildFromTemplate(withClicks(menuTemplate(process.platform), { [CHECK_FOR_UPDATES]: tellUpdateMenu, [ACCOUNTS]: tellAccountsMenu, [SETTINGS]: tellSettingsMenu, [RESTART_DAEMON]: () => tellDaemonMenu("restart"), [QUIT_COMPLETELY]: () => tellDaemonMenu("quit") })));
  createWindow();
  clicks.windowStands();
  // The first look runs at the start, after the window is made, and the window asks what it found at its load and is told at each change.
  update.start();
  // A click on the Dock icon arrives here. It shows the window a close hid, and makes one where none is left.
  app.on("activate", () => {
    const [win] = BrowserWindow.getAllWindows();
    if (!win) createWindow();
    else if (!win.isVisible()) win.show();
  });
});

app.on("window-all-closed", () => {
  // The sessions stay in the daemon.
  if (quitsWithLastWindow(process.platform, background)) app.quit();
});
