// The way the daemon has a notification shown while no window is connected
// (#1266): the program `OWLERY_NOTIFIER` names, which is handed notices and
// answers for each. The daemon runs on Electron's Node, which can show none
// itself, and macOS shows a notification under the name of the program that
// hands it over, so the app that starts the daemon names its own. This module
// reads that value, writes the identifier a notification carries, and runs the
// program once for the notices given. Which notices go, and when, is
// `daemon-notices.ts`'s.
import { spawn } from "node:child_process";
import { createHash, randomUUID } from "node:crypto";
import { statSync } from "node:fs";
import { isAbsolute } from "node:path";

/** The program that shows notices, with its arguments, and the file that has to stand for it to be started: where the app was moved, removed or replaced by a build without that file, nothing is started. */
export interface Notifier {
  command: readonly [string, ...string[]];
  needs: string;
}

/** One notice as the program is handed it. */
export interface HandedNotice {
  id: string;
  title: string;
  body: string;
}

/** Reads the text of `OWLERY_NOTIFIER`, or undefined where it holds none, and takes the variable out of `env`, so that no process started from it later sees it. The app takes it out of its own environment and hands it to the daemon it starts alone, and the daemon takes it out as it starts. */
export function takeNotifierText(env: NodeJS.ProcessEnv): string | undefined {
  const text = env.OWLERY_NOTIFIER;
  delete env.OWLERY_NOTIFIER;
  return text ? text : undefined;
}

/** The program a text of `OWLERY_NOTIFIER` names, or undefined where there is no text or it is not a JSON object with a `command` of texts and an absolute `needs`: the daemon then starts none. */
export function notifierOf(text: string | undefined): Notifier | undefined {
  if (text === undefined) return undefined;
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    return undefined;
  }
  const { command, needs } = (value ?? {}) as { command?: unknown; needs?: unknown };
  if (!Array.isArray(command) || !command.every((word): word is string => typeof word === "string") || typeof needs !== "string" || !isAbsolute(needs)) return undefined;
  const [program, ...words] = command;
  return program ? { command: [program, ...words], needs } : undefined;
}

/** The mark of a run folder in a notification's identifier: the first 12 hexadecimal digits of the SHA-256 of its path as `OWLERY_RUN_DIR` gives it. A click then tells a notification of this folder's daemon from another's. */
export function folderMark(runDir: string): string {
  return createHash("sha256").update(runDir).digest("hex").slice(0, 12);
}

/** The identifier of a new notification, `owlery:<folder>:<unique>:<opens>`, `opens` being what a click on it opens (`notices.ts#Notice.opens`). `<unique>` is random, so no other notification has it, after a restart of the daemon either: macOS replaces a notification by a later one with its identifier. */
export function noticeId(runDir: string, opens: string): string {
  return `owlery:${folderMark(runDir)}:${randomUUID()}:${opens}`;
}

/** One run of the program. */
export interface NotifierRun {
  /** Settles once the run is over, with why a notice was not shown, on one line and with no title and no body, or null where each was shown or kept. It never rejects. */
  ended: Promise<string | null>;
  /** Ends the program at once where it still runs. */
  end(): void;
}

/** How many characters of the program's answers are read. */
const ANSWER_CHARS = 64_000;
/** How many characters of a reason the program gives reach the log. */
const WHY_CHARS = 300;

const isFile = (path: string): boolean => statSync(path, { throwIfNoEntry: false })?.isFile() ?? false;

/**
 * Starts the program with the notices on its standard input, so no other user
 * of the Mac reads a text from its command line, and reads what it answers:
 * one line for each, `shown <id>`, `kept <id>` or `failed <id> <why>`. It is
 * started with no shell, in a process group of its own, and without
 * `ELECTRON_RUN_AS_NODE`, under which the app's program would run as Node and
 * show nothing. The run is over once the program ended, and at `limitMs`, at
 * which the program's group is ended.
 */
export function runNotifier({ command: [program, ...words], needs }: Notifier, notices: readonly HandedNotice[], limitMs: number): NotifierRun {
  const over = (why: string): NotifierRun => ({ ended: Promise.resolve(why), end: () => undefined });
  const { ELECTRON_RUN_AS_NODE: _asNode, ...env } = process.env;
  try {
    // A folder of the path that cannot be read throws here too.
    if (!isFile(needs)) return over("the app that shows them is no longer where it was");
    const child = spawn(program, words, { detached: true, stdio: ["pipe", "pipe", "ignore"], env });
    const answers = new Map<string, string | null>();
    let said = "";
    let settled = false;
    const kill = (): void => {
      if (settled || child.pid === undefined) return;
      try {
        // Its helpers are in its group, which its start as a detached process made.
        process.kill(-child.pid, "SIGKILL");
      } catch {
        // It ended between the check and the signal.
      }
    };
    const ended = new Promise<string | null>((resolve) => {
      const settle = (unanswered: string): void => {
        if (settled) return;
        clearTimeout(limit);
        kill();
        settled = true;
        for (const line of said.split("\n")) {
          const [, is, id, why] = /^(shown|kept|failed) (\S+) ?(.*)$/u.exec(line) ?? [];
          if (id !== undefined) answers.set(id, is === "failed" ? why || "no reason given" : null);
        }
        const whys = notices.flatMap(({ id }) => answers.get(id) ?? (answers.has(id) ? [] : [unanswered]));
        resolve(whys.length === 0 ? null : `${String(whys.length)} of ${String(notices.length)}: ${whys[0]!.replace(/\p{Cc}+/gu, " ").slice(0, WHY_CHARS)}`);
      };
      const limit = setTimeout(() => settle(`no answer within ${String(limitMs / 1000)} s`), limitMs);
      // The code alone, since the error's sentence holds the program's path.
      child.once("error", (error: NodeJS.ErrnoException) => settle(`its program did not start: ${error.code ?? "no code"}`));
      child.once("close", (code, signal) => settle(`its program ended with no answer (${code === null ? String(signal) : `exit code ${String(code)}`})`));
    });
    child.stdout.setEncoding("utf8").on("data", (text: string) => {
      if (said.length < ANSWER_CHARS) said += text;
    });
    // A program that ended before it read its input is told by its end.
    child.stdin.on("error", () => undefined);
    child.stdin.end(JSON.stringify({ notices }));
    return { ended, end: kill };
  } catch (error) {
    return over(`its program did not start: ${(error as NodeJS.ErrnoException).code ?? "no code"}`);
  }
}
