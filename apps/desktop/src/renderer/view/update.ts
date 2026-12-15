// What the window says of a newer release: the notice the status line ends
// in, and the heading and the sentence of the update's dialog while a look
// runs and for each answer the main process gives (src/main/update.ts). The
// dialog names the releases page under its sentence whatever it says. Like
// every module of this folder, it draws nothing.
import type { UpdateAnswer, UpdateState } from "../../shared/ipc";
import { RELEASES_PAGE } from "../../shared/releases";

/** The notice the status line ends in: the version that is available, or nothing. A build that cannot update itself says nothing by itself. */
export function updateNotice(state: UpdateState): string {
  return state.kind === "available" ? `Owlery ${state.version} is available.` : "";
}

/** What the notice says to a pointer and to a screen reader: what its press opens. */
export const UPDATE_NOTICE_OPENS = "Show the newer release";

/** The releases page as the dialog names it: its address without the scheme. */
export const RELEASES_PAGE_SAYS = RELEASES_PAGE.replace(/^https:\/\//u, "");

/** What the releases page's link says to a pointer: what its press opens. */
export const RELEASES_PAGE_OPENS = "Open the releases page outside Owlery";

/** The update's dialog: its heading and its sentence while the look runs (`null`) and for each answer. */
export function updateDialog(answer: UpdateAnswer | null): { head: string; says: string } {
  if (answer === null) return { head: "Looking for a newer release", says: "Owlery asks GitHub for its newest published release." };
  switch (answer.kind) {
    case "cannot":
      return { head: "This build does not update itself", says: "It was built without Owlery's Developer ID signature or started from a checkout, so it asks GitHub nothing. A newer release installs by hand from its .dmg on the releases page." };
    case "upToDate":
      return { head: "Owlery is up to date", says: `Owlery ${answer.version} is the newest published release.` };
    case "available":
      return { head: `Owlery ${answer.version} is available`, says: "It is the newest published release. The releases page says what it changes." };
    case "notInstallable":
      return { head: "The newest release does not install from here", says: "The newest published release holds no file an app updates from. Its .dmg on the releases page installs it by hand." };
    case "failed":
      return { head: "GitHub could not be asked", says: `${answer.reason}. The releases page holds the newest release.` };
  }
}
