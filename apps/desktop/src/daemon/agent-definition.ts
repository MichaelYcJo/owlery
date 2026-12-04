// An agent definition of a workflow's own, read from its text: the file a
// stage's `agent` names by a path that opens with `./`
// (`workflow-repository.ts`). It is no definition Claude Code loads. Owlery
// takes its body as the stage's prompt and passes the rest over, so its
// frontmatter holds the two keys that mean something to Owlery and none that
// would read as a setting in force: `name`, which is the stage's role, and
// `description`, which reaches no launch. A stage kind's grant of tools,
// and a stage's model, stand in Owlery's code and in the workflow file, and
// no definition states or widens either (`docs/iadd.md` *A workflow as data*).
//
// The reading is a function of the text, so a case of each refusal is a call
// with a text.

/** The keys a definition's frontmatter holds, and no other. */
const KEYS = ["name", "description"] as const;

/** The first line of a frontmatter, and the line that closes it. */
const FENCE = "---";

/** A line of a frontmatter that opens a key: no white space before it, its name of letters, digits, `-` and `_`, a colon, and the value after it. */
const KEY_LINE = /^([A-Za-z0-9_-]+):(.*)$/u;

/** What a definition's text gives: its body, the text after the frontmatter, or the reason a stage's launch refuses it, which names the definition by `path` and the key. */
export type Definition = { body: string } | { refusal: string };

/** The value of a key, without the white space around it and without one pair of quotes around the rest. */
function valueOf(raw: string): string {
  const value = raw.trim();
  const quoted = /^(["'])(.*)\1$/u.exec(value);
  return quoted?.[2] ?? value;
}

/**
 * The body of the definition whose text is `text` and whose path from the
 * repository's top is `path`, for a stage that runs as `role`; or the reason
 * the definition is refused, as a sentence that follows the key it names. A
 * text that opens with a byte order mark is read without it, and its line
 * ends may be `\n` or `\r\n`. A line that opens with white space continues
 * the value of the key above it and is refused where no key stands above it;
 * an empty line is passed over; a key that stands twice is refused, since
 * which of its values is the definition's is no reading a person can rely
 * on. A body with no text is no refusal.
 */
export function definitionOf(text: string, path: string, role: string): Definition {
  const lines = text.replace(/^﻿/u, "").split(/\r?\n/u);
  if (lines[0] !== FENCE) return { refusal: `${path} opens with no frontmatter, so it states no key \`name\`, and a definition of a workflow's own opens with a line \`${FENCE}\`, holds \`name\` and ends the frontmatter with a line \`${FENCE}\`` };
  const close = lines.indexOf(FENCE, 1);
  if (close === -1) return { refusal: `${path} opens a frontmatter with a line \`${FENCE}\` and holds no closing line \`${FENCE}\`` };
  const held = new Map<string, string>();
  let last: string | null = null;
  for (const line of lines.slice(1, close)) {
    if (line.trim() === "") continue;
    if (/^[ \t]/u.test(line)) {
      if (last === null) return { refusal: `${path} holds the frontmatter line ${JSON.stringify(line)}, which continues no key above it` };
      held.set(last, `${held.get(last) ?? ""} ${line.trim()}`);
      continue;
    }
    const key = KEY_LINE.exec(line);
    if (key === null) return { refusal: `${path} holds the frontmatter line ${JSON.stringify(line)}, which is a key and a colon in no part` };
    const [, name = "", value = ""] = key;
    if (!(KEYS as readonly string[]).includes(name)) {
      return {
        refusal:
          name === "tools"
            ? `${path} states the key \`tools\`, and a stage kind's grant of tools is Owlery's code, which no definition states or widens, so remove the key`
            : `${path} states the key \`${name}\`, and a definition of a workflow's own holds \`name\` and \`description\` and no other key, so a setting it names would read as in force and change nothing`,
      };
    }
    if (held.has(name)) return { refusal: `${path} states the key \`${name}\` twice` };
    held.set(name, value);
    last = name;
  }
  const name = held.get("name");
  if (name === undefined) return { refusal: `${path} states no key \`name\`, which is the stage's role, \`${role}\`` };
  if (valueOf(name) !== role) return { refusal: `the key \`name\` of ${path} is ${JSON.stringify(valueOf(name))}, and the stage runs as the ${role}` };
  return { body: lines.slice(close + 1).join("\n").replace(/^\n+/u, "") };
}
