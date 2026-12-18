// The window's keeping of a work item's unsaved edit at the daemon, apart
// from the page that sends it (../unsaved-edits): which hand-over goes now,
// whether the daemon's lists mark a work item's tab "Files", whether the disk
// still holds the bytes a kept edit started from once it is taken back after
// a load, what the file's head says where the daemon refuses a hand-over,
// and how long an end the person asks for in the window waits for the
// daemon's answers. Like every module of this folder, it draws nothing.
import type { WorktreeFileRead } from "../../shared/protocol-files";
import type { UnsavedEdit } from "../../shared/protocol-unsaved-edits";
import type { WorkItem } from "../../shared/protocol-work-item";

/**
 * What the window does with an edit of a work item to hand over: nothing
 * where the daemon does not know a hand-over (U11) or the daemon already
 * keeps that edit as the window last saw it kept; it waits where a hand-over
 * of the work item is on its way, so one at a time goes (U8); and it sends
 * it otherwise.
 */
export function handOverDoes(next: UnsavedEdit, state: { unknown: boolean; onItsWay: boolean; kept: UnsavedEdit | null }): "send" | "wait" | null {
  if (state.unknown) return null;
  if (state.onItsWay) return "wait";
  const kept = state.kept;
  return kept !== null && kept.path === next.path && kept.text === next.text && kept.read === next.read ? null : "send";
}

/** Whether the daemon's lists mark the work item's tab "Files": they name the file of an edit the daemon keeps for it, and the window has not let that edit go since, so the mark leaves at the person's act and not at the daemon's next lists (U7). A daemon of an earlier build names none. */
export function listsMark(workItem: Pick<WorkItem, "unsavedEdit">, lettingGo: boolean): boolean {
  return typeof workItem.unsavedEdit === "string" && !lettingGo;
}

/** Whether the disk no longer holds the bytes a kept edit started from, read at the read of its file after a load: a file that is gone, binary or past the daemon's bound, whose read carries no word on editing as it carries no text, or one whose bytes changed, among it (U4). */
export function changedSinceKept(read: Pick<WorktreeFileRead, "edit">, kept: Pick<UnsavedEdit, "read">): boolean {
  return read.edit == null || read.edit.read !== kept.read;
}

/** What the file's head says where the daemon refused a hand-over of its edit: nothing where the daemon does not know a hand-over, which a daemon of an earlier build answers so (U11), and the daemon's own sentence otherwise (U12). */
export function handOverRefusalSays(refusal: { message: string; unknown?: true }): string | null {
  return refusal.unknown === true ? null : refusal.message;
}

/** How long, in milliseconds, an end the person asks for in the window waits for the daemon's answers to the hand-overs before it goes on (U10). It is chosen and not measured: "Restart Daemon…" is what a person presses at a daemon that answers nothing, whose restart the wait delays, and an answer is one write of a file in the run folder. */
export const HAND_OVER_BEFORE_END_MS = 3_000;

/**
 * The wait before an end the person asks for in the window, "Restart
 * Daemon…", "Quit Owlery Completely…" or the restart into an update: it
 * settles once `handedOver`, the daemon's answers to every hand-over of the
 * window, settles, and otherwise once `HAND_OVER_BEFORE_END_MS` has passed,
 * so the end goes on where the daemon does not answer (U10). `after` runs
 * its callback after the time given, as the window's timer does.
 */
export function beforeEnd(handedOver: Promise<unknown>, after: (ms: number, run: () => void) => void): Promise<void> {
  return new Promise((settle) => {
    void handedOver.then(() => settle());
    after(HAND_OVER_BEFORE_END_MS, settle);
  });
}
