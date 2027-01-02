// The system's sandbox as a role's launch has it, for a case that runs a
// command under `/usr/bin/sandbox-exec` with no Claude Code: a profile written
// from the launch's own lists of reads, in the order in which Claude Code's
// sandbox writes its rules, as its public source had them on 2027-01-02. The
// last rule that matches decides. Everything is read but the refused places,
// then the places read again, then what those may not give back: a refused
// place inside one, and each refused pattern but for the places it covers.
// Every folder's own entry is looked at, since a path's links are followed by
// it. Everything else a command does is let through, so what fails under the
// profile fails by the reads alone.
import { spawnSync } from "node:child_process";

/** What a launch's settings say of its commands' reads. */
export interface LaunchReads {
  denyRead: readonly string[];
  allowRead: readonly string[];
}

/** Whether Claude Code reads an entry as a pattern. */
const isPattern = (entry: string): boolean => /[*?[\]]/u.test(entry);

/** The expression a pattern is: `**` crosses folders, `*` stays in one. */
const expression = (pattern: string): string =>
  `^${pattern
    .replace(/[.^$+{}()|\\]/gu, "\\$&")
    .replaceAll("**/", "\0")
    .replaceAll("**", "\x01")
    .replaceAll("*", "[^/]*")
    .replaceAll("?", "[^/]")
    .replaceAll("\0", "(.*/)?")
    .replaceAll("\x01", ".*")}`;

/** The reads a launch's settings name, out of the arguments it was started with. */
export function readsIn(args: readonly string[]): LaunchReads {
  return (JSON.parse(args[args.indexOf("--settings") + 1] ?? "") as { sandbox: { filesystem: LaunchReads } }).sandbox.filesystem;
}

/** The profile of a launch's reads. */
export function profileOf({ denyRead, allowRead }: LaunchReads): string {
  const text = (value: string): string => JSON.stringify(value);
  const allowed = (entry: string): string => (isPattern(entry) ? `(regex ${text(`${expression(entry)}$`)})` : `(subpath ${text(entry)})`);
  const refused = (entry: string): string => (isPattern(entry) ? `(regex ${text(`${expression(entry)}(/.*)?$`)})` : `(subpath ${text(entry)})`);
  const late = denyRead.flatMap((entry) => {
    if (!isPattern(entry)) return allowRead.some((other) => !isPattern(other) && entry.startsWith(`${other}/`)) ? [refused(entry)] : [];
    const covers = new RegExp(`${expression(entry)}(/.*)?$`, "u");
    const but = allowRead.filter((other) => covers.test(isPattern(other) ? other.replace(/\[[^\]]*\]|[*?]+/gu, "x") : other));
    return [but.length === 0 ? refused(entry) : `(require-all ${refused(entry)} ${but.map((other) => `(require-not ${allowed(other)})`).join(" ")})`];
  });
  const rule = (action: string, filters: readonly string[]): string[] => (filters.length === 0 ? [] : [`(${action} file-read* ${filters.join(" ")})`]);
  return ["(version 1)", "(allow default)", ...rule("deny", denyRead.map(refused)), ...rule("allow", allowRead.map(allowed)), ...rule("deny", late), "(allow file-read-metadata (vnode-type DIRECTORY))"].join("\n");
}

/** Runs a shell's command in `cwd` with `env`, under the profile or under none where it is null, and gives its exit code and what it printed. */
export function commanded(profile: string | null, cwd: string, env: Record<string, string>, command: string): { code: number | null; out: string; err: string } {
  const [program, ...args] = [...(profile === null ? [] : ["/usr/bin/sandbox-exec", "-p", profile]), "/bin/sh", "-c", command];
  const { status, stdout, stderr } = spawnSync(program!, args, { cwd, env, encoding: "utf8" });
  return { code: status, out: stdout, err: stderr };
}
