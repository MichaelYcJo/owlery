// What the window says of a newer release: the notice the status line ends
// in, from what the main process holds of it, and the heading, the sentence
// and the act offered of the update's dialog while a look runs, for each
// answer the main process gives (src/main/update.ts), for each state of the
// download and the restart it holds, and for each answer to the word to
// restart, with the sessions the dialog names as kept through the restart.
// The dialog names the releases page under its sentence whatever it says.
// Like every module of this folder, it draws nothing.
import type { UpdateAnswer, UpdateRestart, UpdateState } from "../../shared/ipc";
import { RELEASES_PAGE } from "../../shared/releases";
import type { SessionSection, SessionsNamed } from "./removal";

/** What the update's dialog says: an answer of the main process, the state it holds of a download that failed, which no answer is, or its answer to the word to restart. */
export type UpdateShown = UpdateAnswer | Extract<UpdateState, { kind: "downloadFailed" }> | UpdateRestart;

/** The notice the status line ends in: the version that is available, how far its download is, its check, the check passed, the restart into it, or the update's failure, or nothing. A build that cannot update itself says nothing by itself. */
export function updateNotice(state: UpdateState): string {
  switch (state.kind) {
    case "cannot":
    case "none":
      return "";
    case "available":
      return `Owlery ${state.version} is available.`;
    case "downloading":
      return `Owlery ${state.version} is downloading, ${String(state.percent)}% so far.`;
    case "checking":
      return `Owlery ${state.version} is downloaded, and its signature is being checked.`;
    case "downloaded":
      return `Owlery ${state.version} is downloaded and checked.`;
    case "installing":
      return `Owlery restarts into ${state.version}.`;
    case "downloadFailed":
      return `The update to Owlery ${state.version} failed.`;
  }
}

/** What the dialog shows for what the main process holds, where the status line names it: null where it names nothing. */
export function shownOf(state: UpdateState): UpdateShown | null {
  return state.kind === "cannot" || state.kind === "none" ? null : state;
}

/** What the notice says to a pointer and to a screen reader: what its press opens. */
export const UPDATE_NOTICE_OPENS = "Show the newer release";

/** The releases page as the dialog names it: its address without the scheme. */
export const RELEASES_PAGE_SAYS = RELEASES_PAGE.replace(/^https:\/\//u, "");

/** What the releases page's link says to a pointer: what its press opens. */
export const RELEASES_PAGE_OPENS = "Open the releases page outside Owlery";

/** What the update's dialog shows: its heading, its sentence, and the label of the download or of the restart it offers, each null where it offers none. It offers one of the two at most. */
export interface UpdateWords {
  head: string;
  says: string;
  download: string | null;
  restart: string | null;
}

/** The words of a dialog that offers nothing. */
const saying = (head: string, says: string): UpdateWords => ({ head, says, download: null, restart: null });

/** The update's dialog while the look runs (`null`), and for each answer and state. */
export function updateDialog(shown: UpdateShown | null): UpdateWords {
  if (shown === null) return saying("Looking for a newer release", "Owlery asks GitHub for its newest published release.");
  switch (shown.kind) {
    case "cannot":
      return saying("This build does not update itself", "It was built without Owlery's Developer ID signature or started from a checkout, so it asks GitHub nothing. A newer release installs by hand from its .dmg on the releases page.");
    case "upToDate":
      return saying("Owlery is up to date", `Owlery ${shown.version} is the newest published release.`);
    case "available":
      return { ...saying(`Owlery ${shown.version} is available`, "It is the newest published release. The releases page says what it changes. Nothing is downloaded until it is asked for."), download: "Download" };
    case "notInstallable":
      return saying("The newest release does not install from here", "The newest published release holds no file an app updates from. Its .dmg on the releases page installs it by hand.");
    case "failed":
      return saying("GitHub could not be asked", `${shown.reason}. The releases page holds the newest release.`);
    case "downloading":
      return saying(`Downloading Owlery ${shown.version}`, `${String(shown.percent)}% of it has arrived. Nothing is installed while it downloads, and a quit stops the download.`);
    case "checking":
      return saying(`Checking Owlery ${shown.version}`, "Owlery checks the downloaded app's signature and notarization with macOS's own tools before anything installs it.");
    case "downloaded":
      return { ...saying(`Owlery ${shown.version} is downloaded`, `Its signature and its notarization hold. Restart quits this version and opens ${shown.version} in its place. The daemon is not stopped, so its sessions keep running and the newer window attaches to them. A quit without Restart installs nothing.`), restart: "Restart" };
    case "installing":
      return saying(`Restarting into Owlery ${shown.version}`, `macOS puts ${shown.version} in place of this version, and Owlery quits and opens it. The daemon is not stopped, so its sessions keep running.`);
    case "daemonAtWork":
      return saying(`Owlery ${shown.version} waits for the running sessions`, `The daemon was started from inside this version's folder, which the install replaces, so its running sessions could open no new pane after it. Wait until they end, or choose "Restart Daemon…" in the Owlery menu, which ends them, and then choose Restart again.`);
    case "installFailed":
      return saying(`The update to Owlery ${shown.version} failed`, `${shown.reason}. Nothing was installed, and this version keeps running. Its .dmg on the releases page installs it by hand.`);
    case "downloadFailed":
      return { ...saying(`The update to Owlery ${shown.version} failed`, `${shown.reason}. Nothing was installed, and this version keeps running. Its .dmg on the releases page installs it by hand.`), download: "Download again" };
  }
}

/** The sections the update's dialog names under its sentence where it offers the restart: the sessions the daemon runs, then those that wait for the machine, each kept through the restart, and none for a kind that holds no line (./removal, `runningSessions`). */
export function keptSessions(named: SessionsNamed): SessionSection[] {
  return [
    { caption: "Running sessions that keep running", lines: named.running },
    { caption: "Sessions waiting for the machine that keep waiting", lines: named.queued },
  ].filter(({ lines }) => lines.length > 0);
}
