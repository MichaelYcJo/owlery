// What each role may do at its stage, in no vendor's words: the grants stand
// here alone. Each adapter reads a role's grant to give its session the tools
// that fit it, and the daemon answers a session's permission requests by the
// rule below (docs/architecture.md, "What changes because Owlery is not a
// plugin", the row "Each party judges only its own subject"). Beside the
// grants stand what stops a role session's start, and the folders its file
// tools and its commands write in and are refused by its grant, which the
// roles' subject (`daemon-role-sessions.ts#RoleSessionsSubject`) calls.
import { lstatSync, readlinkSync, realpathSync, statSync } from "node:fs";
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { type PairKey, pairKey, type RoleStage } from "../shared/protocol-roles";
import type { PermissionAction } from "./adapters/adapter";
import { FRAME_FOLDER } from "./chain/record-names";
import { type ConfiguredFile, INCLUDES } from "./configured-files";
import { JUDGMENT_WAITS_FILE } from "./judgment-waits";
import { orNull } from "./read-steps";

/**
 * What a role may do at a stage: where its file tools may write, the
 * worktree, the `frame/` folder of the work item's directory or nowhere;
 * whether a command of its session that asks permission is allowed; and
 * where the session's commands may write, which the operating system's
 * sandbox holds them to: the worktree, which comes with a scratch folder of
 * the session's own, that scratch folder alone, or nowhere. The daemon
 * resolves the folders each names (`writableFolder` and `commandPlaces` below, which `daemon-role-sessions.ts#RoleSessionsSubject.writableOf` and `#RoleSessionsSubject.commandsOf` call).
 */
export interface RoleGrant {
  writes: "worktree" | "frame" | "nowhere";
  runs: boolean;
  commands: "worktree" | "scratch" | "nowhere";
}

/**
 * The grants. A framer at the frame writes the work item's frame and no
 * other file: its file tools write in the `frame/` folder of the work item's
 * directory alone, and its commands, as a proofer's, write in a scratch
 * folder of the session's own. A crafter at a build and at a fix pass
 * changes the work item's worktree, with the same grant. A
 * proofer at a round, an inspector at the inspection and the orchestrator at
 * a judgment judge a tree or its records, and change nothing of it: the
 * proofer's and the inspector's commands run and write in a scratch folder of
 * the session's own, and the orchestrator runs no command that asks. The
 * crafter's commands write in a scratch folder of its session's own as well
 * as in the worktree. A settler at a release's settle writes with its file
 * tools in the worktree its session runs in, which the daemon made for that
 * settle, runs the commands that ask, and its commands write in a scratch
 * folder of the session's own alone, so no command of it writes a file the
 * daemon commits or the repository's git folder.
 */
const GRANTS: Record<PairKey, RoleGrant> = {
  "framer at frame": { writes: "frame", runs: true, commands: "scratch" },
  "crafter at build": { writes: "worktree", runs: true, commands: "worktree" },
  "proofer at round": { writes: "nowhere", runs: true, commands: "scratch" },
  "crafter at fix-pass": { writes: "worktree", runs: true, commands: "worktree" },
  "inspector at inspection": { writes: "nowhere", runs: true, commands: "scratch" },
  "orchestrator at judgment": { writes: "nowhere", runs: false, commands: "nowhere" },
  "settler at settle": { writes: "worktree", runs: true, commands: "scratch" },
};

/** The grant of each pair of `ROLE_STAGES`. */
export function grantOf(role: RoleStage): RoleGrant {
  return GRANTS[pairKey(role)];
}

/**
 * The rules a role's request is refused by, each by its name in a work
 * item's records: the role's grant writes nowhere, the write of a grant that
 * writes the worktree names a path outside the worktree, a part in it named
 * `.git` or `.gitattributes`, or a file in it that git's configuration names,
 * the write of a grant that writes the frame names
 * a path outside the `frame/` folder or a file of git's in it, whose name
 * opens with `.git`, the grant runs no command that asks, and every other
 * call.
 */
export const REFUSAL_RULES = ["no-write", "outside-worktree", "outside-frame", "no-command", "other"] as const;

/** One of `REFUSAL_RULES`. */
export type RefusalRule = (typeof REFUSAL_RULES)[number];

/** What the daemon answers a request with: an allowance, or a refusal with the reason the agent is told and the name of the rule that refused. */
export type Verdict = { answer: "allow" } | { answer: "refuse"; reason: string; rule: RefusalRule };

/**
 * Where a path really is: the links on the part of it that exists followed,
 * and the rest, which a write would make, appended as it is written. Null
 * where that cannot be read: a link whose target is not there, a link that
 * leads back to itself, a `..` in the part that is not there, or a part the
 * system cannot read, such as a path longer than it reads, a folder that
 * cannot be searched or a file named as a folder. Only a name the system
 * says is not there counts as the part a write would make, so a path inside
 * the worktree that is written longer than the system reads is null as well.
 */
function realLocation(path: string): string | null {
  const rest: string[] = [];
  for (let existing = path; ; ) {
    try {
      // The system's own read: Node's other one settles each `..` before it follows a link.
      const real = realpathSync.native(existing);
      // A `..` in the part that is not there climbs back over names no link was followed on, so where it lands is not known.
      return rest.includes("..") ? null : join(real, ...rest);
    } catch {
      try {
        // It is there and has no real location, so a write through it lands where nothing here read.
        lstatSync(existing);
        return null;
      } catch (error) {
        // Only a name that is not there is asked of its folder. Any other error leaves the links past this part unread, so where a write lands is not known.
        if ((error as NodeJS.ErrnoException).code !== "ENOENT") return null;
      }
    }
    const parent = dirname(existing);
    if (parent === existing) return null;
    rest.unshift(basename(existing));
    existing = parent;
  }
}

/**
 * A part of a path as the rule compares it with a name. Unicode's
 * default-ignorable code points are dropped, since HFS+ reads a `.git` with a
 * zero-width non-joiner in it as `.git`. Then case is folded by upper case and
 * then lower. On this Mac's APFS volume, which reads `.GIT` as `.git` and a
 * long s (U+017F) as `s`, the fold gives one text for both, and a lower case
 * alone keeps the long s, since it is lower case already (round 1 of #460,
 * finding 1). The fold also reads a dotless i (U+0131) as `i`, which that
 * volume keeps apart and git tracks, so a name such as `.g` U+0131 `t` reads
 * as `.git` too (round 2 of #460, finding 1). Nothing else is folded: a port
 * of the daemon to a system whose git reads another name as `.git`, such as
 * NTFS's `.git.` or `git~1`, widens the fold here.
 */
export function foldedPart(part: string): string {
  return part.replace(/\p{Default_Ignorable_Code_Point}/gu, "").toUpperCase().toLowerCase();
}

/** The two readings of a path's text from the worktree: as the system reads it, a `..` after a link taken from where the link points, and with each `..` settled in the text first. */
function readingsOf(text: string, worktree: string): string[] {
  return [isAbsolute(text) ? text : `${worktree}${sep}${text}`, resolve(worktree, text)];
}

/**
 * The places a call's path names, each from `folder`, a folder of the
 * worktree: for the path as it is written and without the white space around
 * it, which an agent may drop, the place its text settles to, and each place
 * its readings really land in (`realLocation`), so a link is followed too. A
 * place outside the folder opens with `..`.
 */
export function placesOf(path: string, worktree: string, folder: string): string[] {
  const root = realLocation(folder);
  return [path, path.trim()].flatMap((text) => [relative(folder, resolve(worktree, text)), ...readingsOf(text, worktree).map(realLocation).flatMap((real) => (root === null || real === null ? [] : [relative(root, real)]))]);
}

/**
 * Whether a path is inside `folder`, the worktree or a folder in it, by
 * where both really are. The folder need not stand yet, since a write makes
 * it, and it holds no write where a link on its path from the worktree leads
 * elsewhere, since the files written through it would land outside the place
 * its name says. The rule
 * does not know how the agent that asks reads a path's text before it
 * writes, so the path is inside only where every reading of it is. A
 * relative path is read from the worktree, where the session works. The text is read as it is
 * written, and again without the white space around it, which an agent may
 * drop. Each of the two is read as the system reads it, so a `..` after a
 * link is taken from where the link points, and again with each `..`
 * settled in the text first, as an agent that resolves the path before it
 * writes takes it. A path that opens with `~` names a home folder to such
 * an agent, the person's or another's, and a path that holds a null
 * character names what nothing here can read: both are outside. A file of
 * the worktree whose name opens with `~` is inside as `./~name`.
 */
function insideFolder(path: string, worktree: string, folder: string): boolean {
  if (path.includes("\0")) return false;
  const trimmed = path.trim();
  if (trimmed.startsWith("~")) return false;
  let top: string;
  try {
    top = realpathSync.native(worktree);
  } catch {
    return false;
  }
  const root = realLocation(folder);
  if (root === null || root !== join(top, relative(worktree, folder))) return false;
  return [path, trimmed].every((text) =>
    readingsOf(text, worktree).every((reading) => {
      const real = realLocation(reading);
      if (real === null) return false;
      const from = relative(root, real);
      return from !== ".." && !from.startsWith(`..${sep}`) && !isAbsolute(from);
    }),
  );
}

/**
 * The daemon's rule: the answer to a request of a session launched as `role`
 * that works in `worktree`, where `writable` is the folder its grant's
 * writes may land in, which the daemon resolved at the session's start: the
 * worktree under `worktree`, and the `frame/` folder of the work item's
 * directory under `frame`. The daemon starts no session without a role, so
 * every request is answered by a grant and none reaches the person: a write
 * inside the place the grant names is allowed, a command is allowed where
 * the grant runs commands, and every other call is refused, with the name of
 * the rule that refused it. Among them is a write inside the place that names
 * a file of git's: under `worktree` a part named `.git` or `.gitattributes`,
 * and under `frame` a part whose name opens with `.git`. So is one at a place
 * of `configured`, which git's configuration names (`refusedSources`). The rule
 * reads no command's text: it answers a command by the role alone.
 */
export function verdictOn(role: RoleStage, request: { action: PermissionAction; path: string | null }, worktree: string, writable: string, configured: readonly ConfiguredPlace[] = []): Verdict {
  const grant = grantOf(role);
  const refuse = (rule: RefusalRule, what: string, needed: string): Verdict => ({ answer: "refuse", reason: `${what} Do not work around it: say in your report which step needed ${needed}.`, rule });
  if (request.action === "write") {
    if (grant.writes === "nowhere") return refuse("no-write", `Owlery gives the ${role.role} no call that writes a file.`, "the write");
    // A write that names no file is no write the rule can place.
    if (request.path !== null) {
      if (!insideFolder(request.path, worktree, writable))
        return grant.writes === "frame"
          ? refuse("outside-frame", `Owlery lets the ${role.role} write only inside the frame/ folder of the work item's directory, ${writable}, and ${request.path} is outside it.`, "the write")
          : refuse("outside-worktree", `Owlery lets the ${role.role} write only inside the work item's worktree, and ${request.path} is outside it.`, "the write");
      // Each grant that writes has its own test of a part of a path inside its folder, and a later value of `RoleGrant.writes` that writes names its own here.
      // Under `frame`, a part whose name opens with `.git` is git's own: a `.git` makes git read the folder as a repository of its own, whose config runs a command for every git run there, outside the sandbox, and a `.gitignore` or a `.gitattributes` sets git's rules there, which can hide the frame's own files from its commit. A frame holds none of them.
      // Under `worktree`, a part named `.git` or `.gitattributes` is refused, and git's other files, `.gitignore`, `.gitmodules` and `.github/` among them, are files the work may change. A `.git` is read by git as a repository's own, whose config runs a command for every git run there, outside the sandbox, and git tracks no such path. A `.gitattributes` chooses which driver of the person's git config the daemon's git runs on a file, outside the sandbox, before any round reads it.
      // Each reading of the path that `insideFolder` placed is read (`placesOf`), and both grants' tests read each part after one fold (`foldedPart`). The fold refuses a name the volume keeps apart from `.git` too, and a crafter refused one names the step in its report.
      const refusedName = grant.writes === "frame" ? (name: string): boolean => name.startsWith(".git") : (name: string): boolean => name === ".git" || name === ".gitattributes";
      const landsAt = placesOf(request.path, worktree, writable);
      const gits = landsAt.some((place) => place.split(sep).some((part) => refusedName(foldedPart(part))));
      if (gits)
        return grant.writes === "frame"
          ? refuse("outside-frame", `Owlery lets the ${role.role} write no file of git's in the frame/ folder of the work item's directory, ${writable}: no part of the path there may be named .git or open with it, as .gitignore and .gitattributes do, and ${request.path} holds one.`, "the write")
          : refuse("outside-worktree", `Owlery lets the ${role.role} write no part named .git or .gitattributes in the work item's worktree, whatever its case: git reads a .git as a repository's own, whose config runs a command for every git run there, and a .gitattributes chooses which driver of the person's git config runs on a file, each outside the sandbox. ${request.path} holds one.`, "the write");
      // A session's commands are refused these places by the sandbox, and its file tools here. Each part is read after the same fold, since the volume finds a file by another case of its name.
      const top = realLocation(writable) ?? writable;
      const folded = (path: string): string => path.split(sep).map(foldedPart).join(sep);
      const names = configured.find(({ place }) => landsAt.some((at) => `${folded(at)}${sep}`.startsWith(`${folded(relative(top, place))}${sep}`)));
      if (names !== undefined) return refuse("outside-worktree", `Owlery lets the ${role.role} write no file that git's configuration reads or starts, since git does either outside the sandbox, before any round reads the file. ${names.setting === null ? "Git reads its configuration" : `The setting ${names.setting} names a file`} at or below ${names.place}, and ${request.path} is there.`, "the write");
      return { answer: "allow" };
    }
  }
  if (request.action === "run") return grant.runs ? { answer: "allow" } : refuse("no-command", `Owlery gives the ${role.role} no command that asks for permission.`, "the command");
  return refuse("other", `Owlery's rule for the ${role.role} does not allow this call.`, "it");
}

/** What an adapter declares that a role's start reads: its name and the features it declares. */
export interface StartingAdapter {
  name: string;
  features: readonly string[];
}

/**
 * Refuses a role's session before anything is read of its work item, in
 * this order: a prompt of white space alone, and an adapter that declares
 * less than `needs`, the features a role's session needs, naming each it
 * lacks. The roles' subject gives `daemon-role-sessions.ts#ROLE_FEATURES`.
 */
export function checkRoleStart(prompt: string, adapter: StartingAdapter, needs: readonly string[]): void {
  // The sentences the `ask` message was refused with, before release 0.0.5, in the order it read them.
  if (prompt.trim() === "") throw new Error("asking needs a work item and a prompt");
  // A role session's tools and its answers are its adapter's to keep, so an adapter that declares less launches none.
  const lacks = needs.filter((feature) => !adapter.features.includes(feature));
  if (lacks.length > 0) throw new Error(`the ${adapter.name} adapter cannot launch a role: it does not declare ${lacks.join(" and ")}`);
}

/**
 * The folder a write of a session of `role`'s file tools may land in, by
 * its grant: the `frame/` folder of the work item's directory under
 * `frame`, which `directoryOf` reads only for that grant
 * (`decision-record.ts#workItemDirectory`), and the worktree under every
 * other grant. Null under `frame` where the worktree holds no directory for
 * the branch, so the framer would have nowhere to write.
 */
export function writableFolder(role: RoleStage, worktree: string, directoryOf: () => string | null): string | null {
  if (grantOf(role).writes !== "frame") return worktree;
  const directory = directoryOf();
  return directory === null ? null : join(directory, FRAME_FOLDER);
}

/** The places a role session's commands may write in, are refused, and may not read, as the operating system's sandbox takes them. */
export interface CommandPlaces {
  write: string[];
  refuse: string[];
  unread: string[];
}

/** What points a git directory at another, and the configuration of one worktree, by their names in the git directory. */
const GIT_REDIRECTS = ["commondir", "gitdir", "config.worktree"];

/** What a worktree's git directory holds by its name there that no command of a role writes: `GIT_REDIRECTS`, and what Owlery holds of its own judgment of the route, by which it knows that judgment for its own (`judgment-waits.ts`). */
const OWN_CONTROL = [...GIT_REDIRECTS, JUDGMENT_WAITS_FILE];

/** What decides which program git runs, by its name in a submodule's git directory. */
const SUBMODULE_CONTROL = ["config", "hooks", "info/attributes", ...GIT_REDIRECTS];

/** The most links of one path that are followed, as many as Linux follows and more than macOS does, so a cycle of links ends. */
const MOST_LINKS = 40;

/** The name refused in a folder that a way goes into and out of again. No file stands by it: the sandbox refuses a move of each folder above a refused place, so the folder stays where it is, and its files stay writable. */
const HELD = ".owlery-holds-this-folder";

/** What the sandbox of Claude Code reads in a place as any letters, so that an entry which holds one would refuse much more than that place. Brackets are a pattern to it too, and the name they spell as well: beside that name they match one letter in their place, so a file that stands at such a name is refused by it. */
const ANY_LETTERS = /[*?]/u;

/** What a shell fills in where a command runs: a pattern, a variable, the output of another command (`configured-files.ts#FILLED_IN_NAME`), or one of several texts. A name that holds one and does not stand is no file's name but what the shell makes a name of. */
const FILLED_IN = /[*?[\]$`{]/u;

/** What git and the programs that store a repository's large files write in its git folder as a session commits, branches or cleans: no program git starts stands there, while an alias can name one to show or remove it. */
const WRITTEN_BY_GIT = /^(?:(?:objects|refs|logs|reftable|rr-cache|lfs|annex)(?:\/|$)|(?:packed-refs|shallow|gc\.log|gc\.pid)(?:\.(?:lock|new))?$)/u;

/**
 * The places at which a command could put another file where git finds one at
 * `file`. Each link on the way is one, by its own name in the folder it really
 * stands in, since a command can put its own link, folder or file there. The
 * last is what the way ends at: the file, or the first name on it that does
 * not stand, since a command would else move a folder there that holds the
 * file already. A way that ends at a folder gives its links alone: git reads
 * no setting from a folder, and its refusal could take in all a commit writes.
 * The way is the system's: a `..` after a link goes up from where the link leads.
 * A folder that a `..` leaves is held by a name in it (`HELD`), since a command
 * could put a link in its place, and the way would go up from elsewhere. With
 * `whole`, what the way ends at is refused though it is a folder. With
 * `command`, the path comes from a value that a shell can read, as an alias or
 * a filter does, so where the first name that does not stand, or one after it,
 * is for the shell to fill in (`FILLED_IN`), it names no file.
 */
function waysTo(file: string, { whole, command }: { whole: boolean; command: boolean }): string[] {
  const names = (path: string): string[] => path.split(sep).filter((name) => name !== "" && name !== ".");
  const places: string[] = [];
  const left = names(file);
  let at: string = sep;
  let links = 0;
  for (let name = left.shift(); name !== undefined; name = left.shift()) {
    const place = join(at, name);
    if (name === "..") places.push(join(at, HELD));
    try {
      const is = name === ".." ? null : lstatSync(place);
      if (is?.isSymbolicLink() === true) {
        places.push(place);
        links += 1;
        if (links > MOST_LINKS) return places;
        const to = readlinkSync(place);
        if (isAbsolute(to)) at = sep;
        left.unshift(...names(to));
      } else if (is === null || is.isDirectory() || left.length > 0) at = realLocation(place) ?? place;
      else return [...places, place];
    } catch (error) {
      // No file can stand at a path longer than the system reads.
      if ((error as NodeJS.ErrnoException).code !== "ENAMETOOLONG" && !(command && [name, ...left].some((part) => FILLED_IN.test(part)))) places.push(place);
      return places;
    }
  }
  return whole ? [...places, at] : places;
}

/** A place a crafter may not write for a file of git's configuration, by its real path, and the key of the setting that names the file, null where git reads its configuration from it with no setting that names it. */
export interface ConfiguredPlace {
  place: string;
  setting: string | null;
}

/**
 * Gives a place by its path in the first of `folders` that holds it, or null
 * where none does. A folder above it is told by the file the system has there
 * and not by its path alone: macOS shows the person's volume below
 * `/System/Volumes/Data` too, and the real path of a file there stays as it is.
 */
function inOneOf(folders: readonly string[]): (place: string) => string | null {
  const seen = new Map<string, string | null>();
  const isAt = (path: string): string | null => {
    const known = seen.get(path);
    if (known !== undefined) return known;
    const is = orNull(() => statSync(path, { bigint: true }));
    const now = is === null ? null : `${String(is.dev)}:${String(is.ino)}`;
    seen.set(path, now);
    return now;
  };
  return (place) => {
    const named = folders.find((folder) => place.startsWith(`${folder}${sep}`));
    if (named !== undefined) return place;
    for (let above = dirname(place); dirname(above) !== above; above = dirname(above)) {
      const is = isAt(above);
      const folder = is === null ? undefined : folders.find((each) => isAt(each) === is);
      if (folder !== undefined) return join(folder, relative(above, place));
    }
    return null;
  };
}

/**
 * The places of `waysTo` for each file of git's configuration that a session
 * could write, which are those in the worktree or in the git folder, each of
 * the two by its real path. A place elsewhere, as in the person's home or the
 * main checkout, is left out, since no session of a role writes there. So is
 * the name that would hold one of the two itself, which the places refused in
 * any case hold, and a place that git writes itself (`WRITTEN_BY_GIT`), unless
 * git's configuration is read from it.
 */
export function refusedSources(files: readonly ConfiguredFile[], { worktree, gitFolder }: { worktree: string; gitFolder: string }): ConfiguredPlace[] {
  const folders = [worktree, gitFolder];
  const within = inOneOf(folders);
  const found = new Map<string, ConfiguredPlace>();
  for (const { file, setting, whole } of files) {
    const command = setting !== null && !INCLUDES.test(setting);
    for (const way of waysTo(file, { whole, command })) {
      const place = within(way);
      if (place === null || found.has(place) || (basename(place) === HELD && folders.includes(dirname(place))) || (command && WRITTEN_BY_GIT.test(relative(gitFolder, place)))) continue;
      found.set(place, { place, setting });
    }
  }
  return [...found.values()];
}

/**
 * The places that decide what a git run in the worktree runs, or in another
 * checkout of the repository, and what Owlery takes a judgment of the route
 * for its own by, as the sandbox takes them: a `**` stands for
 * any folders between, or none (#470). `gitDirectory` is the worktree's own,
 * below `worktrees/` of the repository's git folder `gitFolder`. A place is
 * named whether or not anything stands there, and a submodule's by pattern,
 * so one a command would make is refused too. The worktree's own places are
 * named by their whole paths beside the patterns that hold them, so they are
 * refused under a sandbox that reads no pattern.
 *
 * - A `.git` at any depth of the worktree: its own pointer, a submodule's,
 *   and one that would make a folder a repository.
 * - The git folder's `hooks`, `config`, `info/attributes` and
 *   `objects/info/alternates`, its `info/grafts`, by which a later session would
 *   read another history than the one made (`as-made.ts`), and its `modules` whole, which holds the
 *   submodules of the repository's own checkout and none of a linked
 *   worktree's.
 * - `OWN_CONTROL` of the git folder and of each worktree's git directory,
 *   the other work items' among them.
 * - Each file of git's configuration, and each that it names, that stands or
 *   would stand in the worktree or the git folder, each link there on the way
 *   to such a file, and a name in each folder the way goes into and out of
 *   again (`refusedSources`). One whose path below the two folders holds a
 *   `*` or a `?` is left out (`ANY_LETTERS`).
 * - `SUBMODULE_CONTROL` of each submodule of the worktree, a nested one
 *   among them. The rest of a submodule's git directory is not refused, so a
 *   commit inside it is made.
 *
 * A move of a folder, a link to one and a commit write no such place, so a
 * command still brings in a submodule by them.
 */
function gitControl(worktree: string, gitFolder: string, gitDirectory: string, configured: readonly ConfiguredPlace[]): string[] {
  const places = [
    join(worktree, ".git"),
    join(worktree, "**", ".git"),
    ...["hooks", "config", "info/attributes", "info/grafts", "objects/info/alternates", "modules", ...OWN_CONTROL].map((name) => join(gitFolder, name)),
    ...OWN_CONTROL.map((name) => join(gitDirectory, name)),
    ...OWN_CONTROL.map((name) => join(gitFolder, "worktrees", "**", name)),
    ...SUBMODULE_CONTROL.map((name) => join(gitDirectory, "modules", "**", name)),
  ];
  const named = (place: string): boolean => places.includes(place) || (place.startsWith(join(gitFolder, "worktrees", sep)) && OWN_CONTROL.includes(basename(place)));
  const below = (place: string): string => relative(place.startsWith(`${worktree}${sep}`) ? worktree : gitFolder, place);
  return [...places, ...configured.flatMap(({ place }) => (named(place) || ANY_LETTERS.test(below(place)) ? [] : [place]))];
}

/**
 * The places a role session's commands write in and are refused, by the
 * role's grant, from the worktree's real path, the repository's git folder,
 * the worktree's own git directory in it and the places the commands may not
 * read (`unread`), which it passes on whole for every role, and the places of
 * the files git's configuration comes from, would include or names
 * (`configured`, as `refusedSources` gives them), with the
 * scratch folder `scratch` makes, which it calls only for a grant that names one. A grant that writes the worktree
 * writes it, the git folder, which a commit in a linked worktree writes, and
 * the scratch folder, and is refused what `gitControl` names in them.
 * A grant of the scratch folder writes it alone, and one of no folder writes
 * none; each of those is refused the worktree and the git folder.
 */
export function commandPlaces(role: RoleStage, places: { worktree: string; gitFolder: string; gitDirectory: string; unread: string[]; configured: readonly ConfiguredPlace[] }, scratch: () => string): { commands: CommandPlaces; scratch: string | null } {
  const { worktree, gitFolder, gitDirectory, unread, configured } = places;
  const { commands } = grantOf(role);
  if (commands === "nowhere") return { commands: { write: [], refuse: [worktree, gitFolder], unread }, scratch: null };
  const made = scratch();
  if (commands === "worktree") return { commands: { write: [worktree, gitFolder, made], refuse: gitControl(worktree, gitFolder, gitDirectory, configured), unread }, scratch: made };
  return { commands: { write: [made], refuse: [worktree, gitFolder], unread }, scratch: made };
}

/** The sentence of a role session that git names no repository's folder for, with git's error: a grant that writes the worktree has then no place to write, and every other cannot be refused the git folder. */
export function noGitFolderSays(role: RoleStage, error: unknown): string {
  const bound = grantOf(role).commands === "worktree" ? "have no place to write" : "cannot be refused the repository's git folder";
  return `git named no repository's folder for the worktree, so the ${role.role}'s commands ${bound}: ${error instanceof Error ? error.message : String(error)}`;
}
