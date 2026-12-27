// The app's own program started for a moment to show notices (#1266). While no
// window is connected the daemon starts it with the notices on its standard
// input (`src/daemon/notifier.ts`), since macOS shows a notification under the
// name of the program that hands it over. It hands each notice to macOS,
// answers for each and ends, with no window, no place in the Dock and no lock.
// This module says how the daemon starts it, what a start that is one reads,
// and runs its course. Electron's parts are passed in, so the cases run it
// without the app. `notice-main.ts` is the script that hands them over.
import { join } from "node:path";
import type { HandedNotice, Notifier } from "../daemon/notifier";

/** The argument that says a start of the app's program shows notices and opens nothing. */
const NOTICES_SWITCH = "--owlery-notices";

/** How long the process waits for macOS before it answers and ends, in milliseconds. It stands under the daemon's own wait (`daemon-notices.ts#ANSWER_MS`), so a daemon that waits hears why, and it also ends a process whose daemon is gone. */
export const MACOS_MS = 12_000;
/** How long the process waits for its answers to be taken before it ends without that, in milliseconds. */
const SAID_MS = 1_000;

/** Whether this start of the app's program is one that shows notices. */
export function startsNoticeProcess(argv: readonly string[]): boolean {
  return argv.includes(NOTICES_SWITCH);
}

/** What the text of `OWLERY_NOTIFIER` is made from. */
export interface OwnProgram {
  /** The text the app's own environment held, or undefined where it held none. */
  given: string | undefined;
  /** Whether the app was started in the background, by a test or an agent (./background). */
  background: boolean;
  platform: NodeJS.Platform;
  /** The app's program. */
  program: string;
  /** The app's folder, which the program of a checkout has to be told, or null where the app is packaged. */
  appDir: string | null;
  /** The folder of the app's scripts, which holds this process's own. */
  scripts: string;
  runDir: string;
}

/**
 * The text of `OWLERY_NOTIFIER` for the daemon the app starts: the one the
 * app's own environment held, and otherwise, in a person's start on macOS,
 * the app's program with the switch and a user data folder of the process's
 * own in the run folder, so it writes nothing among the running app's files.
 * Undefined in any other start, whose daemon then shows nothing.
 */
export function notifierText({ given, background, platform, program, appDir, scripts, runDir }: OwnProgram): string | undefined {
  if (given !== undefined || background || platform !== "darwin") return given;
  const own: Notifier = { command: [program, ...(appDir === null ? [] : [appDir]), NOTICES_SWITCH, `--user-data-dir=${join(runDir, "notices")}`], needs: join(scripts, "notices.js") };
  return JSON.stringify(own);
}

/** The part of Electron's `Notification` the process uses. */
export interface ShownNotice {
  on(event: "show" | "click", heard: () => void): unknown;
  on(event: "failed", heard: (event: unknown, error: string) => void): unknown;
  show(): void;
}

/** What the process reaches of the system. */
export interface NoticeSystem {
  /** Whether it was started in the background. It then shows nothing. */
  background: boolean;
  /** Keeps the process out of the Dock and without the focus. */
  staysOut(): void;
  /** Settles once Electron is ready. */
  ready(): Promise<unknown>;
  make(notice: HandedNotice): ShownNotice;
  /** Hears macOS hand this process an open of Owlery, as it does while the process runs. */
  onOpen(heard: () => void): void;
  /** Opens the app beside this process. */
  openApp(): void;
  /** Writes the answers to the standard output, and settles once they are written. */
  say(text: string): Promise<void>;
  /** Ends the process at once, without Electron's quit, which would take the notifications back. */
  end(): void;
}

/** The notifications of this process, held until it ends: Electron takes one back as its object is collected. */
const raised: ShownNotice[] = [];

/** The notices the daemon handed over, or none where the input holds anything else. */
function handed(text: string): HandedNotice[] {
  try {
    const { notices } = JSON.parse(text) as { notices?: unknown };
    if (!Array.isArray(notices)) return [];
    return notices.every((notice: Partial<HandedNotice> | null) => [notice?.id, notice?.title, notice?.body].every((word) => typeof word === "string")) ? (notices as HandedNotice[]) : [];
  } catch {
    return [];
  }
}

/** What macOS said of one notice, once it said it: shown, or refused and why on one line. */
function show(notice: HandedNotice, { make }: NoticeSystem, open: () => void): Promise<string> {
  return new Promise((resolve) => {
    const refused = (why: string): void => resolve(`failed ${notice.id} ${why.replace(/\s+/gu, " ").trim()}`);
    try {
      const notification = make(notice);
      raised.push(notification);
      notification.on("show", () => resolve(`shown ${notice.id}`));
      notification.on("failed", (_event, error) => refused(error));
      notification.on("click", open);
      notification.show();
    } catch (error) {
      refused(error instanceof Error ? error.message : String(error));
    }
  });
}

/**
 * Reads the notices to the end of the input, hands each to macOS, writes one
 * line for each once macOS answered for all of them, or once `limitMs` has
 * passed, and ends. In the background it hands macOS nothing and answers that
 * it kept each. Where a person opens Owlery meanwhile, macOS hands the open to
 * this process, so it opens the app itself, once.
 */
export async function showNotices(input: AsyncIterable<Uint8Array>, system: NoticeSystem, limitMs = MACOS_MS): Promise<void> {
  const answers = new Map<string, string>();
  let notices: HandedNotice[] = [];
  let opened = false;
  // Called before anything is awaited, so before Electron is ready, and the start then takes no place in the Dock.
  system.staysOut();
  const open = (): void => {
    // macOS gives a process it hands an open to a place in the Dock.
    system.staysOut();
    if (opened) return;
    opened = true;
    system.openApp();
  };
  const course = async (): Promise<void> => {
    const chunks: Uint8Array[] = [];
    for await (const chunk of input) chunks.push(chunk);
    notices = handed(Buffer.concat(chunks).toString("utf8"));
    if (system.background) {
      for (const { id } of notices) answers.set(id, `kept ${id}`);
      return;
    }
    if (notices.length === 0) return;
    system.onOpen(open);
    await system.ready();
    await Promise.all(notices.map(async (notice) => answers.set(notice.id, await show(notice, system, open))));
  };
  let limit: NodeJS.Timeout | undefined;
  await Promise.race([course().catch(() => undefined), new Promise((resolve) => (limit = setTimeout(resolve, limitMs)))]);
  clearTimeout(limit);
  const text = notices.map(({ id }) => `${answers.get(id) ?? `failed ${id} macOS did not answer within ${String(limitMs / 1000)} s`}\n`).join("");
  // A daemon that is gone takes no answer.
  await Promise.race([system.say(text).catch(() => undefined), new Promise((resolve) => (limit = setTimeout(resolve, SAID_MS)))]);
  clearTimeout(limit);
  system.end();
}
