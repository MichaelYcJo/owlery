// What each role may do at its stage, in no vendor's words: the grants stand
// here alone. Each adapter reads a role's grant to give its session the tools
// that fit it, and the daemon answers a session's permission requests by the
// rule below (docs/architecture.md, "What changes because Owlery is not a
// plugin", the row "Each party judges only its own subject").
import { lstatSync, realpathSync } from "node:fs";
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import type { RoleStage } from "../shared/protocol";
import type { PermissionAction } from "./adapters/adapter";

/**
 * What a role may do at a stage: where its file tools may write, the
 * worktree, the `frame/` folder of the work item's directory or nowhere;
 * whether a command of its session that asks permission is allowed; and
 * where the session's commands may write, which the operating system's
 * sandbox holds them to: the worktree, which comes with a scratch folder of
 * the session's own, that scratch folder alone, or nowhere. The daemon
 * resolves the folders each names (`Daemon#writableOf`, `Daemon#commandsOf`).
 */
export interface RoleGrant {
  writes: "worktree" | "frame" | "nowhere";
  runs: boolean;
  commands: "worktree" | "scratch" | "nowhere";
}

/** A pair of the protocol as one key of a table that holds a row for each pair. */
export type PairKey = RoleStage extends infer Pair ? (Pair extends { role: infer Role extends string; stage: infer Stage extends string } ? `${Role} at ${Stage}` : never) : never;

/** The key of a pair. */
export function pairKey(role: RoleStage): PairKey {
  // A pair's role and stage are one of the keys together, which the type of their two unions joined cannot say.
  return `${role.role} at ${role.stage}` as PairKey;
}

/**
 * The grants. A framer at the frame writes the work item's frame and no
 * other file: its file tools write in the `frame/` folder of the work item's
 * directory alone, and its commands, as a proofer's, write in a scratch
 * folder of the session's own. A crafter at a fix pass changes the work
 * item's worktree. A
 * proofer at a round, an inspector at the inspection and the orchestrator at
 * a judgment judge a tree or its records, and change nothing of it: the
 * proofer's and the inspector's commands run and write in a scratch folder of
 * the session's own, and the orchestrator runs no command that asks. The
 * crafter's commands write in a scratch folder of its session's own as well
 * as in the worktree.
 */
const GRANTS: Record<PairKey, RoleGrant> = {
  "framer at frame": { writes: "frame", runs: true, commands: "scratch" },
  "proofer at round": { writes: "nowhere", runs: true, commands: "scratch" },
  "crafter at fix-pass": { writes: "worktree", runs: true, commands: "worktree" },
  "inspector at inspection": { writes: "nowhere", runs: true, commands: "scratch" },
  "orchestrator at judgment": { writes: "nowhere", runs: false, commands: "nowhere" },
};

/** The grant of each pair of `ROLE_STAGES`. */
export function grantOf(role: RoleStage): RoleGrant {
  return GRANTS[pairKey(role)];
}

/**
 * The rules a role's request is refused by, each by its name in a work
 * item's records: the role's grant writes nowhere, the write of a grant that
 * writes the worktree names a path outside the worktree or a part in it named
 * `.git` or `.gitattributes`, the write of a grant that writes the frame names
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
    [isAbsolute(text) ? text : `${worktree}${sep}${text}`, resolve(worktree, text)].every((reading) => {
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
 * and under `frame` a part whose name opens with `.git`. The rule reads no
 * command's text: it answers a command by the role alone.
 */
export function verdictOn(role: RoleStage, request: { action: PermissionAction; path: string | null }, worktree: string, writable: string): Verdict {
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
      // Each reading of the path that `insideFolder` placed is read, by its text and by where it really lands, so a link inside the folder is followed too. Unicode's default-ignorable code points are dropped, since HFS+ reads a `.git` with a zero-width non-joiner in it as `.git`. Then case is folded by upper case and then lower. On this Mac's APFS volume, which reads `.GIT` as `.git` and a long s (U+017F) as `s`, the fold refuses both, and a lower case alone keeps the long s, since it is lower case already (round 1 of #460, finding 1). The fold also reads a dotless i (U+0131) as `i`, which that volume keeps apart and git tracks, so a name such as `.g` U+0131 `t` is refused too, and a crafter refused one names the step in its report (round 2 of #460, finding 1). Both grants' tests read the part after this one fold. Nothing else is folded: a port of the daemon to a system whose git reads another name as `.git`, such as NTFS's `.git.` or `git~1`, widens the test here.
      const refusedName = grant.writes === "frame" ? (name: string): boolean => name.startsWith(".git") : (name: string): boolean => name === ".git" || name === ".gitattributes";
      const gitOwn = (from: string): boolean => from.split(sep).some((part) => refusedName(part.replace(/\p{Default_Ignorable_Code_Point}/gu, "").toUpperCase().toLowerCase()));
      const root = realLocation(writable);
      const gits = [request.path, request.path.trim()].some((text) => {
        const readings = [isAbsolute(text) ? text : `${worktree}${sep}${text}`, resolve(worktree, text)];
        return (
          gitOwn(relative(writable, resolve(worktree, text))) ||
          readings.some((reading) => {
            const real = realLocation(reading);
            return root !== null && real !== null && gitOwn(relative(root, real));
          })
        );
      });
      if (gits)
        return grant.writes === "frame"
          ? refuse("outside-frame", `Owlery lets the ${role.role} write no file of git's in the frame/ folder of the work item's directory, ${writable}: no part of the path there may be named .git or open with it, as .gitignore and .gitattributes do, and ${request.path} holds one.`, "the write")
          : refuse("outside-worktree", `Owlery lets the ${role.role} write no part named .git or .gitattributes in the work item's worktree, whatever its case: git reads a .git as a repository's own, whose config runs a command for every git run there, and a .gitattributes chooses which driver of the person's git config runs on a file, each outside the sandbox. ${request.path} holds one.`, "the write");
      return { answer: "allow" };
    }
  }
  if (request.action === "run") return grant.runs ? { answer: "allow" } : refuse("no-command", `Owlery gives the ${role.role} no command that asks for permission.`, "the command");
  return refuse("other", `Owlery's rule for the ${role.role} does not allow this call.`, "it");
}
