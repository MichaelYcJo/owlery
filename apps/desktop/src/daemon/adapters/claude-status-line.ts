// A Claude Code pane's status line (docs/architecture.md, "Reading usage
// limits"). Claude Code passes a status line command a JSON whose
// `rate_limits` holds the account's usage limit values, and takes a
// `statusLine` given with `--settings` over the person's user, project and
// local settings, keeping the person's other fields of it, such as
// `refreshInterval`, and running the command in `/bin/sh`. So as the daemon
// launches a pane it reads the person's own command from those files, the
// project local settings of the main checkout of a worktree the pane opens
// in among them, in Claude Code's order, and the pane's settings name
// Owlery's command,
// which hands the JSON to the daemon and runs the person's command with the
// same JSON, printing what it prints. The person's command reaches Owlery's
// in the pane's environment, so one settings file serves every pane, and
// nothing is written into the person's files. This module holds the reading
// of the person's command, Owlery's command, the settings file that names
// it, and the reading of what the command sends the daemon.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/** The variable of a pane's environment that carries the person's own status line command to Owlery's, absent where the person keeps none. */
export const STATUS_LINE_VARIABLE = "OWLERY_STATUS_LINE";

/** The settings file of the run folder that adds Owlery's status line command to the hook settings. */
export const STATUS_LINE_FILE = "claude-hooks-status-line.json";

/** The word that opens the first line of what Owlery's command sends the hook socket, before the pane's id and the id of the account its process was launched under, so it is no hook's event, whose first line is the pane's id alone (`hooks.ts#parseEvent`). */
export const STATUS_LINE_MARK = "status-line";

/** How long, in whole seconds, the send of a status line's JSON waits for the daemon to close the connection. The send runs beside the person's command and nothing waits for it. */
export const SEND_WAIT_S = 2;

/**
 * Owlery's status line command, which `/bin/sh` runs. It reads the JSON on
 * its standard input whole, its last newline among it, and sends the mark
 * with the pane's id and the account its process was launched under,
 * `OWLERY_STATUS_LINE_ACCOUNT` or nothing where that is absent, on a line
 * and the JSON after it to the daemon's hook socket in the background, as
 * the hooks' command reaches the socket from inside its folder
 * (`hooks.ts`), with its output thrown away, so nothing
 * waits for the daemon and a socket that is gone or slow changes nothing
 * the line shows. Then it runs the person's command from
 * `STATUS_LINE_VARIABLE` in `/bin/sh`, in the same folder and environment,
 * with the same JSON on its standard input, so its output is the line and
 * its status the command's; where the variable is empty or absent it prints
 * nothing and exits 0.
 */
export function statusLineCommand(): string {
  const send = `{ { printf '${STATUS_LINE_MARK} %s %s\\n' "$OWLERY_PANE_ID" "\${OWLERY_STATUS_LINE_ACCOUNT-}"; printf '%s' "$j"; } | { cd "\${OWLERY_HOOK_SOCKET%/*}" && /usr/bin/nc -U -w ${String(SEND_WAIT_S)} "\${OWLERY_HOOK_SOCKET##*/}"; }; } >/dev/null 2>&1 &`;
  return `j=$(cat; printf x); j=\${j%x}; ${send} if [ -n "\${${STATUS_LINE_VARIABLE}-}" ]; then printf '%s' "$j" | /bin/sh -c "$${STATUS_LINE_VARIABLE}"; fi`;
}

/** Writes `STATUS_LINE_FILE` into Owlery's own directory, beside the hook settings, holding every key of `hookSettings` and `statusLine` with its type and Owlery's command alone, and returns the file's path. */
export function writeStatusLineSettings(dir: string, hookSettings: object): string {
  const file = join(dir, STATUS_LINE_FILE);
  writeFileSync(file, JSON.stringify({ ...hookSettings, statusLine: { type: "command", command: statusLineCommand() } }, null, 2), { mode: 0o600 });
  return file;
}

/** The status line command a settings file names: the text of its `statusLine.command`, null where the file stands nowhere or names none, and undefined where it stands and cannot be read or is no JSON object. */
function commandIn(file: string): string | null | undefined {
  let text: string;
  try {
    text = readFileSync(file, "utf8");
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    return code === "ENOENT" || code === "ENOTDIR" ? null : undefined;
  }
  let settings: unknown;
  try {
    settings = JSON.parse(text);
  } catch {
    return undefined;
  }
  if (typeof settings !== "object" || settings === null || Array.isArray(settings)) return undefined;
  const line = (settings as { statusLine?: unknown }).statusLine;
  const command = typeof line === "object" && line !== null ? (line as { command?: unknown }).command : undefined;
  return typeof command === "string" ? command : null;
}

/**
 * The person's own status line command for a pane whose agent reads the
 * config folder `configDir` and opens in `folder`, a worktree of the
 * repository whose main checkout's top-level folder is `mainCheckout`, or
 * null where the pane's start names none: the command of the first of the
 * project local settings of the main checkout, `.claude/settings.local.json`
 * of `mainCheckout`, which are the folder's own where the pane opens in the
 * main checkout, the project local settings of the folder,
 * `.claude/settings.local.json` of it, the shared project settings, `.claude/settings.json` of the folder, and the
 * user settings, `settings.json` of the config folder, that names one, or
 * null as the command where none names one. That is Claude Code's order: a
 * run of Claude Code 2.1.341 opened at the top of a git worktree drew the
 * main checkout's project local command over the worktree's own, the
 * worktree's own where the main checkout's named none, and the worktree's
 * shared project command where neither did, and never the main checkout's
 * shared project command (2026-12-19). Null in place of the answer where
 * the config folder is not known yet, or where a file before the one that
 * names the command stands and cannot be read or is no JSON object, so the
 * pane runs no command of Owlery's. Nothing is written.
 */
export function personsStatusLine(configDir: string | null, folder: string, mainCheckout: string | null): { command: string | null } | null {
  if (configDir === null) return null;
  const mainLocal = mainCheckout === null ? [] : [join(mainCheckout, ".claude", "settings.local.json")];
  for (const file of [...mainLocal, join(folder, ".claude", "settings.local.json"), join(folder, ".claude", "settings.json"), join(configDir, "settings.json")]) {
    const command = commandIn(file);
    if (command === undefined) return null;
    if (command !== null) return { command };
  }
  return { command: null };
}

/** What Owlery's command sent the hook socket, read as the pane's id, the id of the account its process was launched under or null where the line names none, and the status line's JSON, or nothing where the first line is not the mark, a pane's id and an account's id or none, or the rest is no JSON object, as for a send cut short. */
export function statusLineOf(text: string): { paneId: number; accountId: number | null; json: Record<string, unknown> } | undefined {
  const newline = text.indexOf("\n");
  const first = new RegExp(`^${STATUS_LINE_MARK} (\\d+) (\\d*)$`, "u").exec(newline < 0 ? "" : text.slice(0, newline));
  if (first === null) return undefined;
  let json: unknown;
  try {
    json = JSON.parse(text.slice(newline + 1));
  } catch {
    return undefined;
  }
  if (typeof json !== "object" || json === null || Array.isArray(json)) return undefined;
  return { paneId: Number(first[1]), accountId: first[2] === "" ? null : Number(first[2]), json: json as Record<string, unknown> };
}
