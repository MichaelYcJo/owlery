// The system's sandbox as a role's launch has it, for a case that runs a
// command under `/usr/bin/sandbox-exec` with no Claude Code: a profile written
// from the launch's own lists of reads, in the order in which Claude Code's
// sandbox writes its rules, as its public source had them on 2027-01-02
// (`@anthropic-ai/sandbox-runtime` 0.0.84). The last rule that matches
// decides. Everything is read but the refused places, then the places read
// again, then what those may not give back: a refused place inside one, and
// each refused pattern but for the places it covers. Every folder's own entry
// is looked at, since a path's links are followed by it. Everything else a
// command does is let through, so what fails under the profile fails by the
// reads alone.
//
// An entry with `*`, `?`, `[` or `]` is a pattern, and it is the name it
// spells as well where the folders so named stand on the disk, as `[WIP] app`
// does. So a folder is refused, and read again, under a path of any letters.
// That source has read entries so since its version 0.0.79. Claude Code
// 2.1.329, the oldest that Owlery supports, carries a text of the source that
// 0.0.80 was the first to hold.
import { spawnSync } from "node:child_process";
import { lstatSync } from "node:fs";

/** What a launch's settings say of its commands' reads. */
interface LaunchReads {
  denyRead: readonly string[];
  allowRead: readonly string[];
}

/** Whether a name or an entry holds a letter that makes a pattern. */
const isPattern = (text: string): boolean => /[*?[\]]/u.test(text);

/** A text that a regular expression matches as it stands. */
const literal = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");

/** What a pattern matches, as a regular expression's text: `**` crosses folders, `*` and `?` stay in one, and brackets name one letter of a set, or stand for themselves where they spell none, as in `[z-a]`. */
const expression = (pattern: string): string =>
  pattern.replace(/\*\*\/|\*\*|\*|\?|\[([^\]]+)\]|[^*?[]+|\[/gu, (part: string, members?: string) => {
    if (members === undefined) return { "**/": "(.*/)?", "**": ".*", "*": "[^/]*", "?": "[^/]" }[part] ?? literal(part);
    const set = `[${members.replace(/[.^$+{}()|\\]/gu, "\\$&")}]`;
    try {
      new RegExp(set);
      return set;
    } catch {
      return `\\[${expression(members)}\\]`;
    }
  });

/** One way an entry is read: what stands for itself, and the pattern after it, which is empty for a name. */
interface Reading {
  name: string;
  pattern: string;
}

/** Each way Claude Code reads an entry: as it is written, and with the folders whose names hold a pattern's letters taken as those names, as far as they stand. To give something back, a name that is a link does not count. */
function readings(entry: string, givesBack: boolean): Reading[] {
  if (!isPattern(entry)) return [{ name: entry, pattern: "" }];
  const parts = entry.split("/");
  const ends = parts.flatMap((part, at) => (isPattern(part) ? [parts.slice(0, at + 1).join("/")] : []));
  const first = ends.findIndex((path) => {
    const found = lstatSync(path, { throwIfNoEntry: false });
    return found === undefined || (givesBack && found.isSymbolicLink());
  });
  const standing = first === -1 ? ends : ends.slice(0, first);
  return [{ name: "", pattern: entry }, ...standing.map((name) => (name === ends.at(-1) ? { name: entry, pattern: "" } : { name, pattern: entry.slice(name.length) }))];
}

/** The reads a launch's settings name, out of the arguments it was started with. */
export function readsIn(args: readonly string[]): LaunchReads {
  return (JSON.parse(args[args.indexOf("--settings") + 1] ?? "") as { sandbox: { filesystem: LaunchReads } }).sandbox.filesystem;
}

/** The profile of a launch's reads. */
export function profileOf({ denyRead, allowRead }: LaunchReads): string {
  const text = (value: string): string => JSON.stringify(value);
  const matched = ({ name, pattern }: Reading, below: string): string => `^${literal(name)}${expression(pattern)}${below}$`;
  const filter = (reading: Reading, below: string): string => (reading.pattern === "" ? `(subpath ${text(reading.name)})` : `(regex ${text(matched(reading, below))})`);
  const allowed = (reading: Reading): string => filter(reading, "");
  const refused = (reading: Reading): string => filter(reading, "(/.*)?");
  const [denies, allows] = [denyRead.flatMap((entry) => readings(entry, false)), allowRead.flatMap((entry) => readings(entry, true))];
  const late = denies.flatMap((reading) => {
    if (reading.pattern === "") return allows.some(({ name, pattern }) => pattern === "" && reading.name.startsWith(`${name}/`)) ? [refused(reading)] : [];
    const covers = new RegExp(matched(reading, "(/.*)?"));
    const but = allows.filter(({ name, pattern }) => covers.test(name + pattern.replace(/\[[^\]]*\]|[*?]+/gu, "x")));
    return [but.length === 0 ? refused(reading) : `(require-all ${refused(reading)} ${but.map((other) => `(require-not ${allowed(other)})`).join(" ")})`];
  });
  const rule = (action: string, filters: readonly string[]): string[] => (filters.length === 0 ? [] : [`(${action} file-read* ${filters.join(" ")})`]);
  return ["(version 1)", "(allow default)", ...rule("deny", denies.map(refused)), ...rule("allow", allows.map(allowed)), ...rule("deny", late), "(allow file-read-metadata (vnode-type DIRECTORY))"].join("\n");
}

/** Runs a shell's command in `cwd` with `env`, under the profile or under none where it is null, and gives its exit code and what it printed. */
export function commanded(profile: string | null, cwd: string, env: Record<string, string>, command: string): { code: number | null; out: string; err: string } {
  const [program, ...args] = [...(profile === null ? [] : ["/usr/bin/sandbox-exec", "-p", profile]), "/bin/sh", "-c", command];
  const { status, stdout, stderr } = spawnSync(program!, args, { cwd, env, encoding: "utf8" });
  return { code: status, out: stdout, err: stderr };
}
