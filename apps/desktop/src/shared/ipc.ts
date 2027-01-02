// The channels between the window and the main process: where the daemon is
// and whether it is of another build than the one the app would start, and
// after a start that failed where one is to be reached or what is new of it
// (src/main/daemon-look.ts),
// the native folder dialog, which a page cannot open, the theme and the
// appearance a person chose, which the main process keeps (./appearance), the address of a
// link a person clicked in a pane, which only the main process may open
// (src/main/links.ts), what stands on the disk at a path a pane printed and
// the showing of one in Finder (src/main/paths.ts), what a menu's "Open in"
// items need of the Mac: the editors and terminals it holds and a folder
// opened in Finder or in one of them, a file a pane printed opened in an
// editor at its line, the Trash a removed repository's folder moves to
// where the person chose it (src/main/openers.ts), the editor a person chose
// in the Settings dialog, which the main process keeps (src/main/editor.ts),
// what the "New work item" form does at Create for one issue, once a person
// asked it to remember the choice (src/main/create-choice.ts),
// the clipboard, which a start in the background keeps to itself, and the
// file a pasted image is written to (src/main/clipboard.ts), whether the app started in the background, which
// the page reads before its first script runs so that such a start raises no
// notification of the system's (src/renderer/notifier.ts), and the window's
// coming forward, which a
// sandboxed page cannot do itself, which of the menu's two entries that end
// the daemon a person chose, and the clicks of its "Accounts…" and
// "Settings…", which the main process tells the window, and
// the end of the daemon the window then asks for, since the main process is
// the one that stops it (src/main/daemon-client.ts), and what the main
// process found of a newer release, the person's ask for one, the click of
// the menu's "Check for Updates…", the person's word to download the
// release and the second word to restart into it, since only the main
// process asks GitHub, downloads and hands the app to Electron's updater
// (src/main/update.ts), and a click on a notification the daemon had shown
// while no window was connected, which macOS hands the main process
// (src/main/notice-click.ts). Everything else goes
// between the window and the daemon, over the protocol in ./protocol.
import type { LookChoice } from "./appearance";

export const Channel = {
  daemon: "owlery:daemon",
  /** The look of a page whose start of the daemon failed, asked again until it has its connection. */
  daemonAgain: "owlery:daemon-again",
  pickFolder: "owlery:pick-folder",
  /** Answered at once, not by a promise: the preload reads the saved choice before the page is drawn. */
  appearance: "owlery:appearance",
  saveAppearance: "owlery:save-appearance",
  /** Answered at once, not by a promise: the preload reads whether the app started in the background before the page's first script runs. */
  background: "owlery:background",
  installedApps: "owlery:installed-apps",
  openFolder: "owlery:open-folder",
  trashFolder: "owlery:trash-folder",
  openLink: "owlery:open-link",
  pathsOf: "owlery:paths-of",
  showInFinder: "owlery:show-in-finder",
  copyText: "owlery:copy-text",
  clipboardText: "owlery:clipboard-text",
  pastedImage: "owlery:pasted-image",
  editor: "owlery:editor",
  saveEditor: "owlery:save-editor",
  createChoice: "owlery:create-choice",
  saveCreateChoice: "owlery:save-create-choice",
  openInEditor: "owlery:open-in-editor",
  comeForward: "owlery:come-forward",
  endDaemon: "owlery:end-daemon",
  /** Sent by the main process without being asked, at a click on one of the menu's two entries that end the daemon. */
  daemonMenu: "owlery:daemon-menu",
  /** Sent by the main process without being asked, at a click on the menu's "Accounts…". */
  accountsMenu: "owlery:accounts-menu",
  /** Sent by the main process without being asked, at a click on the menu's "Settings…". */
  settingsMenu: "owlery:settings-menu",
  /** What the main process holds of a newer release now, asked at each load of the page (src/main/update.ts). */
  updateState: "owlery:update-state",
  /** Sent by the main process without being asked, whenever what it holds of a newer release changes. */
  updateChanged: "owlery:update-changed",
  /** The person's ask for a newer release, answered once the look ends. */
  checkForUpdates: "owlery:check-for-updates",
  /** Sent by the main process without being asked, at a click on the menu's "Check for Updates…". */
  updateMenu: "owlery:update-menu",
  /** The person's word to download the newer release the main process holds, answered once the download and its check have ended. */
  downloadUpdate: "owlery:download-update",
  /** The person's word to restart into the downloaded release, answered only where the app keeps running: once the hand-over holds, the app quits before it answers. */
  restartUpdate: "owlery:restart-update",
  /** Sent by the main process without being asked, at a click on a notification the daemon had shown. */
  noticeClicked: "owlery:notice-clicked",
  /** What that click opens, asked by the page once it has the daemon's lists and at each `noticeClicked` after. */
  clickedNotice: "owlery:clicked-notice",
} as const;

/**
 * What the main process holds of a newer release, which the status line
 * says (src/main/update.ts): this build cannot update itself, nothing is to
 * be said, a newer published release is available, by its version, its
 * download runs, with the whole percent of it that has arrived, the
 * downloaded app's signature and notarization are checked, the downloaded
 * app passed that check, the app restarts into it on the person's second
 * word, or the download or the check failed and why, which offers the
 * version again.
 */
export type UpdateState =
  | { kind: "cannot" }
  | { kind: "none" }
  | { kind: "available"; version: string }
  | { kind: "downloading"; version: string; percent: number }
  | { kind: "checking"; version: string }
  | { kind: "downloaded"; version: string }
  | { kind: "installing"; version: string }
  | { kind: "downloadFailed"; version: string; reason: string };

/**
 * The answer to the person's ask, which the update's dialog says: this build
 * cannot update itself, the running version is the newest published one, a
 * newer version is available, the newest published release holds no file an
 * app updates from, or GitHub could not be asked and why. While a download
 * runs, while its check runs, once the downloaded app passed it and while
 * the app restarts into it, the answer is what the main process holds, and
 * no look runs but for the third.
 */
export type UpdateAnswer =
  | { kind: "cannot" }
  | { kind: "upToDate"; version: string }
  | { kind: "available"; version: string }
  | { kind: "notInstallable" }
  | { kind: "failed"; reason: string }
  | Extract<UpdateState, { kind: "downloading" | "checking" | "downloaded" | "installing" }>;

/**
 * What the person's word to restart into the downloaded release answers
 * where the app keeps running: the daemon at work was started from inside
 * the app's folder, so the app does not install over it, or Electron's
 * updater could not put the newer app in place, and why.
 */
export type UpdateRestart = { kind: "daemonAtWork"; version: string } | { kind: "installFailed"; version: string; reason: string };

/** What follows the daemon's end: the daemon of the running build is started again, or the app quits and starts none. */
export type DaemonEnd = "restart" | "quit";
/** What the main process answers to a request to end the daemon: null where it ended, the process id of a daemon that did not hear the stop and runs on, or why it was not ended, as a sentence. */
export type DaemonEndAnswer = null | string | { held: number };

/** An editor or a terminal the Mac holds, which a menu offers to open a folder in. */
export interface InstalledApp {
  name: string;
  kind: "editor" | "terminal";
}

export interface DaemonConnection {
  url: string;
  token: string;
  /** Whether the daemon is of another build than the one the app would start, read at this request (src/main/daemon-client.ts, `otherBuild`). The status line then names "Restart Daemon…". */
  otherBuild: boolean;
}

/** Why no daemon could be reached, as a sentence the window shows as it is. */
export interface DaemonFailure {
  error: string;
}

/** The editor a person chose to open the files a pane printed in, and the editors the Mac holds that one can be chosen among. */
export interface EditorState {
  /** The name of the editor `editor.json` keeps, `"finder"` where the person chose Finder, or null where no choice was made or the file names no editor of the list. */
  chosen: string | null;
  /** The names of the editors of the main process's list that the Mac holds, in the list's order. */
  installed: string[];
}

/** What the main process found at a path a pane printed: the whole path, and whether a folder stands there or a file. */
export interface PathFound {
  path: string;
  folder: boolean;
}

export interface OwleryApi {
  /** Finds or starts the daemon and returns how to reach it and whether it is of another build, or why it could not be started. */
  daemon(): Promise<DaemonConnection | DaemonFailure>;
  /** Looks for a daemon after `daemon()` gave a failure, stops none and starts none, and is never rejected. It gives how to reach the daemon the run folder names, where its process exists and no end of the daemon a person asked for is under way: whether that daemon answers, the page finds out by its connection. It gives a sentence where something is new: how a complete quit ended that did not quit, or that the process the last sentence named has ended. Otherwise it gives null. */
  daemonAgain(): Promise<DaemonConnection | DaemonFailure | null>;
  /** Opens the native folder dialog and returns the folder chosen, or null where none was. An app started in the background opens none and returns null. */
  pickFolder(): Promise<string | null>;
  /** The choice of theme and appearance the main process held when this page loaded: Night watch in the dark appearance at the first run. */
  appearance: LookChoice;
  /** Has the main process keep a new choice, so the next window opens in it. */
  saveAppearance(choice: LookChoice): Promise<void>;
  /** True where the app was started with `OWLERY_BACKGROUND=1`, as the main process held it when this page loaded. The page then raises no notification of the system's and keeps each one it would have raised (src/renderer/notifier.ts). */
  background: boolean;
  /** The editors and the terminals the Mac holds, of those the main process knows, the editors first. */
  installedApps(): Promise<InstalledApp[]>;
  /** Opens a folder in Finder, where `app` is null, or in the installed app of that name. The folder is a work item's worktree or a repository's folder, and the main process opens no other path. It answers null, or why nothing was opened, as a sentence the window shows as it is. */
  openFolder(folder: string, app: string | null): Promise<string | null>;
  /** Moves a repository's folder to the macOS Trash, whole. The window asks it after the daemon answered that the repository is removed, and only where the person chose it. The main process moves a folder that holds `.git` at its top and no other path. It answers null, or why nothing was moved, as a sentence the window shows as it is. */
  trashFolder(folder: string): Promise<string | null>;
  /** Asks the main process to open an address outside Owlery, and answers whether it opened it. It opens only an `http` or `https` address. */
  openLink(url: string): Promise<boolean>;
  /** Asks the main process what stands at each text a pane printed, read from `worktree` where the text is no whole path, and answers in the texts' order: the whole path and whether it is a folder, or null where neither a file nor a folder stands there. */
  pathsOf(worktree: string | null, texts: string[]): Promise<(PathFound | null)[]>;
  /** Asks the main process to show a whole path in Finder, and answers whether it showed it: a file selected in its folder, a folder opened. An app started in the background shows nothing. */
  showInFinder(path: string): Promise<boolean>;
  /** Has the main process write a text to the clipboard: the system's, or the app's own in an app started in the background. */
  copyText(text: string): Promise<void>;
  /** The text that clipboard holds. */
  clipboardText(): Promise<string>;
  /** Has the main process write the image the clipboard holds as a PNG file the person alone reads, and answers the file's path, or null where the clipboard holds no image. An app started in the background reads no image of the system's clipboard, and answers null. */
  pastedImage(): Promise<string | null>;
  /** The editor the person chose, and the editors of the main process's list the Mac holds. */
  editor(): Promise<EditorState>;
  /** Has the main process keep the editor the person chose, the name of an editor of its list or `"finder"`, and answers whether it was kept: any other value is not. */
  saveEditor(chosen: string): Promise<boolean>;
  /** The choice the "New work item" form was asked to remember for one issue, read from the main process's file now: `"hand-over"`, the name of a kind of pane, or null where none is kept. Whether a kind of pane is one the daemon offers is the window's to judge. */
  createChoice(): Promise<string | null>;
  /** Has the main process keep the choice, `"hand-over"` or the name of a kind of pane, or forget it where it is null, and answers whether it did: a value that names no choice is not kept, and a write the disk refuses is not either. */
  saveCreateChoice(chosen: string | null): Promise<boolean>;
  /** Asks the main process to open a file a pane printed in the editor the person chose, at a line and a column where the pane named them. It answers null, or why nothing was opened, as a sentence the window shows as it is. An app started in the background opens no editor. */
  openInEditor(path: string, line: number | undefined, column: number | undefined): Promise<string | null>;
  /** The path of a file a person dropped on the window, or an empty string for a file that is on no disk. A page cannot read it. */
  pathOf(file: File): string;
  /** Asks the main process to bring the window in front of the person, and answers whether it did: an app started in the background brings nothing forward. */
  comeForward(): Promise<boolean>;
  /** Asks the main process to end the daemon and every session it holds, after the person confirmed it. After `"restart"` the window's next load starts the daemon of the running build, and after `"quit"` the app quits. It answers null; or `held`, with the process id of a daemon that did not hear the stop, which nothing ended; or why the daemon was not ended, as a sentence the window shows as it is. Given `held`, the process of such an answer, it ends that process by force, which the person chose. */
  endDaemon(then: DaemonEnd, held?: number): Promise<DaemonEndAnswer>;
  /** Has `listener` called whenever a person chooses "Restart Daemon…" or "Quit Owlery Completely…" in the application menu, with which of the two. */
  onDaemonMenu(listener: (chosen: DaemonEnd) => void): void;
  /** Has `listener` called whenever a person chooses "Accounts…" in the application menu. */
  onAccountsMenu(listener: () => void): void;
  /** Has `listener` called whenever a person chooses "Settings…" in the application menu. */
  onSettingsMenu(listener: () => void): void;
  /** What the main process holds of a newer release now. */
  updateState(): Promise<UpdateState>;
  /** Has `listener` called with what the main process holds of a newer release, whenever it changes. */
  onUpdateState(listener: (state: UpdateState) => void): void;
  /** Asks the main process to look for a newer release now, and answers what the look found. A build that cannot update itself asks GitHub nothing and answers so. */
  checkForUpdates(): Promise<UpdateAnswer>;
  /** Has `listener` called whenever a person chooses "Check for Updates…" in the application menu. */
  onUpdateMenu(listener: () => void): void;
  /** The person's word to download the newer release the main process holds. It answers once the download and the check of the downloaded app have ended, and the main process tells each state on the way. */
  downloadUpdate(): Promise<void>;
  /** The person's word to restart into the downloaded and checked release. It answers null where the main process holds no such release, and why the app keeps running where it does not install; where the install goes on, the app quits before it answers. */
  restartUpdate(): Promise<UpdateRestart | null>;
  /** What the last click on a notification the daemon had shown opens, as `Notice.opens` says it (./notices), once, or null where no click waits. */
  clickedNotice(): Promise<string | null>;
  /** Has `listener` called whenever a person clicks such a notification. */
  onNoticeClicked(listener: () => void): void;
}
