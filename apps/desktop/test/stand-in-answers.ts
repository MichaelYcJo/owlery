// How a case makes an answer that a stand-in reads stand whole in the
// stand-in's folder: by one rename, so a call that reads the answer once
// while the case sets the next one reads all of one or all of the other,
// never part of each. The stand-ins for `gh` of `creation-issues-cases.ts`,
// `release-gh.ts` and `github-stand-in.ts` publish through it, and each call
// of them takes what one publication made stand before it notes itself, so an
// answer a case sets once it read the note is for the calls after it (#1477).
import { mkdirSync, mkdtempSync, renameSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/** How many new files and links this process has made beside the ones they replace, which names each. */
let made = 0;

/** A new name beside `path` that no other publication of this process takes. */
const fresh = (path: string): string => `${path}.${String(process.pid)}-${String(++made)}.new`;

/** Makes `text` stand at `file` whole: it is written to a new file beside `file`, which is then renamed over it, so a reader reads the text that stood before or this one. */
export function publishFile(file: string, text: string): void {
  const next = fresh(file);
  writeFileSync(next, text);
  renameSync(next, file);
}

/** The folder, under a stand-in's folder, that holds the parts of each answer `publishAnswer` made. */
const ANSWERS = "answers";

/**
 * Makes the parts given stand as the answer `name` of the stand-in whose
 * folder is `folder`: a new folder under `answers/` holds each part as a file
 * of its name, which nothing writes into again, and the link `answer-<name>`
 * moves to it by one rename. Where no part is given, the link is removed, so
 * `name` has no answer. The stand-in reads the link once with `takeAnswer`.
 */
export function publishAnswer(folder: string, name: string, parts: Readonly<Record<string, string | undefined>>): void {
  const link = join(folder, `answer-${name}`);
  const given = Object.entries(parts).filter((entry): entry is [string, string] => entry[1] !== undefined);
  if (given.length === 0) {
    rmSync(link, { force: true });
    return;
  }
  mkdirSync(join(folder, ANSWERS), { recursive: true });
  const at = mkdtempSync(join(folder, ANSWERS, `${name}-`));
  for (const [part, value] of given) writeFileSync(join(at, part), value);
  const next = fresh(link);
  symlinkSync(join(ANSWERS, at.slice(join(folder, ANSWERS).length + 1)), next);
  renameSync(next, link);
}

/**
 * The line of a stand-in's script that takes the answer `publishAnswer` made
 * stand for the first of the kinds, each a shell text, that has one, where
 * `$d` holds the stand-in's folder: it reads each kind's link once, in order,
 * and sets `r` to the folder of the first answer it found, or to a path that
 * holds no part where no kind has one. The call then reads each part of `r`,
 * which no later answer changes.
 */
export const takeAnswer = (...kinds: string[]): string => `r="$d/$(${kinds.map((kind) => `readlink "$d/answer-${kind}" 2>/dev/null || `).join("")}echo ${ANSWERS}/none)"`;
