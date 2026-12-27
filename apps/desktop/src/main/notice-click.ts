// A click on a notification the daemon had shown while no window was connected
// (#1266). macOS opens Owlery for it, or hands it to the running app, and names
// the notification by its identifier (`src/daemon/notifier.ts`, `noticeId`).
// This module reads what the click opens and holds it until the window's page
// takes it, which the page does once it has the daemon's lists, so a click that
// started the app and a page that loads again lose nothing. The window and
// Electron's notifications are passed in, so the cases run without the app.
import { folderMark } from "../daemon/notifier";
import { opensText, readOpens } from "../shared/notices";

const OURS = "owlery:";

/** What a click on the notification with this identifier opens, as `Notice.opens` says it: the window alone where the identifier cannot be read or is that of another run folder, whose ids name other work items. */
export function clickOpens(identifier: string, runDir: string): string {
  const [, folder, opens = ""] = /^owlery:([^:]*):[^:]+:(.*)$/u.exec(identifier) ?? [];
  return folder === folderMark(runDir) ? opensText(readOpens(opens)) : "window";
}

/** The part of Electron's `Notification` read of one macOS still shows. */
export interface StandingNotification {
  readonly id: string;
  on(event: "click", heard: () => void): unknown;
}

export interface ClickUses {
  runDir: string;
  /** The notifications of the app that Notification Center still holds, or null in a start that may not ask for them. The first call has macOS ask the person whether Owlery may notify, where it never asked. */
  standing: (() => Promise<readonly StandingNotification[]>) | null;
  /** Brings the window forward, or makes one, and tells its page that a click waits. */
  tell: () => void;
}

export interface NoticeClicks {
  /** Takes what Electron says the app was launched by, which names a notification where a click on one opened the app. */
  launched(info: unknown): void;
  /** The app has made its window. Until then a click makes none, since the app may still be refused its lock. */
  windowStands(): void;
  /** Hears the clicks on the notifications that stand now. The app asks at each load of its page, since the daemon may have shown some while no window was connected. */
  hear(): Promise<void>;
  /** What the last click opens, once, or null where no click waits. */
  take(): string | null;
}

export function noticeClicks({ runDir, standing, tell }: ClickUses): NoticeClicks {
  let waiting: string | null = null;
  let stands = false;
  /** The notifications whose clicks are heard, held since Electron hears none for an object that was collected. */
  const heard: StandingNotification[] = [];
  const clicked = (identifier: string): void => {
    waiting = clickOpens(identifier, runDir);
    if (stands) tell();
  };
  return {
    launched(info) {
      const identifier = (info as { identifier?: unknown } | null | undefined)?.identifier;
      if (typeof identifier === "string") clicked(identifier);
    },
    windowStands() {
      stands = true;
    },
    async hear() {
      try {
        for (const notification of (await standing?.()) ?? []) {
          // The window's own notifications answer their clicks in the page.
          if (!notification.id.startsWith(OURS)) continue;
          heard.push(notification);
          notification.on("click", () => clicked(notification.id));
        }
      } catch {
        // macOS gave none. A click then brings the app forward alone.
      }
    },
    take() {
      const opens = waiting;
      waiting = null;
      return opens;
    },
  };
}
