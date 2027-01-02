import { contextBridge, ipcRenderer, webUtils } from "electron";
import { appearanceFor, lookChoice } from "../shared/appearance";
import { Channel, type OwleryApi, type UpdateState } from "../shared/ipc";

// The saved choice is read before the page exists, and its theme and its
// appearance put on the page's root as soon as the parser makes it, so no
// element is ever drawn in another. The page's own module changes them
// afterwards (src/renderer/theme.ts).
const appearance = lookChoice(ipcRenderer.sendSync(Channel.appearance));
// Whether the app started in the background, read at each load before the
// page's first script runs, so a page loaded again raises no notification of
// the system's either (src/renderer/notifier.ts).
const background = ipcRenderer.sendSync(Channel.background) === true;

function showTheme(): boolean {
  const root = document.documentElement;
  if (!root) return false;
  root.dataset.theme = appearance.theme;
  root.dataset.appearance = appearanceFor(appearance.appearance, window.matchMedia("(prefers-color-scheme: dark)").matches);
  return true;
}
if (!showTheme()) {
  new MutationObserver((_records, observer) => {
    if (showTheme()) observer.disconnect();
  }).observe(document, { childList: true });
}

const api: OwleryApi = {
  daemon: () => ipcRenderer.invoke(Channel.daemon),
  daemonAgain: () => ipcRenderer.invoke(Channel.daemonAgain),
  pickFolder: () => ipcRenderer.invoke(Channel.pickFolder),
  appearance,
  saveAppearance: (choice) => ipcRenderer.invoke(Channel.saveAppearance, choice),
  background,
  installedApps: () => ipcRenderer.invoke(Channel.installedApps),
  openFolder: (folder, app) => ipcRenderer.invoke(Channel.openFolder, folder, app),
  trashFolder: (folder) => ipcRenderer.invoke(Channel.trashFolder, folder),
  openLink: (url) => ipcRenderer.invoke(Channel.openLink, url),
  pathsOf: (worktree, texts) => ipcRenderer.invoke(Channel.pathsOf, worktree, texts),
  showInFinder: (path) => ipcRenderer.invoke(Channel.showInFinder, path),
  copyText: (text) => ipcRenderer.invoke(Channel.copyText, text),
  clipboardText: () => ipcRenderer.invoke(Channel.clipboardText),
  pastedImage: () => ipcRenderer.invoke(Channel.pastedImage),
  editor: () => ipcRenderer.invoke(Channel.editor),
  saveEditor: (chosen) => ipcRenderer.invoke(Channel.saveEditor, chosen),
  createChoice: () => ipcRenderer.invoke(Channel.createChoice),
  saveCreateChoice: (chosen) => ipcRenderer.invoke(Channel.saveCreateChoice, chosen),
  openInEditor: (path, line, column) => ipcRenderer.invoke(Channel.openInEditor, path, line, column),
  pathOf: (file) => webUtils.getPathForFile(file),
  comeForward: () => ipcRenderer.invoke(Channel.comeForward),
  endDaemon: (then, held) => ipcRenderer.invoke(Channel.endDaemon, then, held),
  onDaemonMenu: (listener) => {
    ipcRenderer.on(Channel.daemonMenu, (_event, chosen: unknown) => {
      if (chosen === "restart" || chosen === "quit") listener(chosen);
    });
  },
  onAccountsMenu: (listener) => {
    ipcRenderer.on(Channel.accountsMenu, () => listener());
  },
  onSettingsMenu: (listener) => {
    ipcRenderer.on(Channel.settingsMenu, () => listener());
  },
  updateState: () => ipcRenderer.invoke(Channel.updateState),
  onUpdateState: (listener) => {
    ipcRenderer.on(Channel.updateChanged, (_event, state: UpdateState) => listener(state));
  },
  checkForUpdates: () => ipcRenderer.invoke(Channel.checkForUpdates),
  onUpdateMenu: (listener) => {
    ipcRenderer.on(Channel.updateMenu, () => listener());
  },
  downloadUpdate: () => ipcRenderer.invoke(Channel.downloadUpdate),
  restartUpdate: () => ipcRenderer.invoke(Channel.restartUpdate),
  clickedNotice: () => ipcRenderer.invoke(Channel.clickedNotice),
  onNoticeClicked: (listener) => {
    ipcRenderer.on(Channel.noticeClicked, () => listener());
  },
};

contextBridge.exposeInMainWorld("owlery", api);
