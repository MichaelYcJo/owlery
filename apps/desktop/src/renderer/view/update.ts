// What the window says of a newer release: the notice the status line ends
// in, from what the main process holds of it, and the heading, the sentence
// and the act offered of the update's dialog while a look runs, for each
// answer the main process gives (src/main/update.ts) and for each state of
// the download it holds. The dialog names the releases page under its
// sentence whatever it says. Like every module of this folder, it draws
// nothing.
import type { UpdateAnswer, UpdateState } from "../../shared/ipc";
import { RELEASES_PAGE } from "../../shared/releases";

/** What the update's dialog says: an answer of the main process, or the state it holds of a download that failed, which no answer is. */
export type UpdateShown = UpdateAnswer | Extract<UpdateState, { kind: "downloadFailed" }>;

/** The notice the status line ends in: the version that is available, how far its download is, its check, the check passed, or the update's failure, or nothing. A build that cannot update itself says nothing by itself. */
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

/** The update's dialog: its heading, its sentence, and the label of the download it offers, or null where it offers none, while the look runs (`null`) and for each answer and state. */
export function updateDialog(shown: UpdateShown | null): { head: string; says: string; download: string | null } {
  if (shown === null) return { head: "Looking for a newer release", says: "Owlery asks GitHub for its newest published release.", download: null };
  switch (shown.kind) {
    case "cannot":
      return { head: "This build does not update itself", says: "It was built without Owlery's Developer ID signature or started from a checkout, so it asks GitHub nothing. A newer release installs by hand from its .dmg on the releases page.", download: null };
    case "upToDate":
      return { head: "Owlery is up to date", says: `Owlery ${shown.version} is the newest published release.`, download: null };
    case "available":
      return { head: `Owlery ${shown.version} is available`, says: "It is the newest published release. The releases page says what it changes. Nothing is downloaded until it is asked for.", download: "Download" };
    case "notInstallable":
      return { head: "The newest release does not install from here", says: "The newest published release holds no file an app updates from. Its .dmg on the releases page installs it by hand.", download: null };
    case "failed":
      return { head: "GitHub could not be asked", says: `${shown.reason}. The releases page holds the newest release.`, download: null };
    case "downloading":
      return { head: `Downloading Owlery ${shown.version}`, says: `${String(shown.percent)}% of it has arrived. Nothing is installed while it downloads, and a quit stops the download.`, download: null };
    case "checking":
      return { head: `Checking Owlery ${shown.version}`, says: "Owlery checks the downloaded app's signature and notarization with macOS's own tools before anything installs it.", download: null };
    case "downloaded":
      return { head: `Owlery ${shown.version} is downloaded`, says: "Its signature and its notarization hold. Nothing is installed at a quit.", download: null };
    case "downloadFailed":
      return { head: `The update to Owlery ${shown.version} failed`, says: `${shown.reason}. Nothing was installed, and this version keeps running. Its .dmg on the releases page installs it by hand.`, download: "Download again" };
  }
}
