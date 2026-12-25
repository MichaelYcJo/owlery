// The usual places of a person's credentials on this machine, which the
// commands of every role session are refused every read in, but for what a
// launch gives back (docs/architecture.md, "Agent adapters"): what a command
// prints can reach the session's answer, and from there the records the daemon
// commits. The list names no file or folder that is an agent's own where that
// agent has an adapter, which only the adapter can name, as
// `adapters/claude-login-places.ts` does for Claude Code, and no folder of an
// account, which the roles' subject adds from the store. It is a sample of
// where a login can stand, and a login kept anywhere else stays readable to a
// command. The roles' subject gives the places to each launch beside the run
// folder (`daemon-role-sessions.ts#RoleSessionsSubject.commandsOf`). Nothing
// here opens a file or lists a folder: a place is only resolved to its real
// path.
import { realpathSync } from "node:fs";
import { userInfo } from "node:os";
import { basename, dirname, isAbsolute, join, sep } from "node:path";

/** The places, each a path under the person's home, whether or not it stands there. */
export const CREDENTIAL_PLACES: readonly string[] = [
  // Places Claude Code's own sandbox hides from version 2.1.341 on (its sandbox reference, read 2026-12-25). They are named here because the versions before that one are supported.
  ".ssh",
  ".gnupg",
  ".aws",
  ".azure",
  ".config/gcloud",
  ".okta",
  ".vault-token",
  ".terraform.d/credentials.tfrc.json",
  ".terraformrc",
  // The logins that reference leaves readable, because everyday commands reach a host with them. A role session's command reaches no host but the loopback, so they serve it only for a server on this machine, and a step that needs one is left to the person.
  ".kube",
  ".docker/config.json",
  ".npmrc",
  ".config/gh",
  ".netrc",
  ".git-credentials",
  ".config/git/credentials",
  // The person's keychain files.
  "Library/Keychains",
  // The sign-in of Codex, which a person runs in a pane and which has no adapter. The file alone, so the rest of the folder stays readable.
  ".codex/auth.json",
];

/** The person's home as a session has it: the folder `HOME` of `env` names, and where it names none, the system's own for the user. `homedir` of `node:os` gives an empty text for an empty `HOME`, so the system's is read by the user. */
export function homeOf(env: NodeJS.ProcessEnv): string {
  return env.HOME || userInfo().homedir;
}

/**
 * The path the sandbox is to be given for `path`: its real path where it
 * stands, so a link is named where it leads. Where it does not stand, it is
 * its name in the real path of the nearest folder above it that does, which
 * is where a command would make it, and a link whose target does not stand
 * is so named by its own path. The search upward ends at `top`, which is
 * named as it is written where the system gives no real path for it.
 */
export function realPlace(path: string, top?: string): string {
  try {
    return realpathSync.native(path);
  } catch {
    const parent = dirname(path);
    return path === top || parent === path ? path : join(realPlace(parent, top), basename(path));
  }
}

/** The places of `CREDENTIAL_PLACES` under `home`, and Codex's sign-in file in the folder `CODEX_HOME` of `env` names where it names one by an absolute path, each as `realPlace` names it. */
export function credentialPlaces(home: string, env: NodeJS.ProcessEnv): string[] {
  const codex = env.CODEX_HOME ?? "";
  return [...CREDENTIAL_PLACES.map((place) => realPlace(join(home, place), home)), ...(isAbsolute(codex) ? [realPlace(join(codex, "auth.json"))] : [])];
}

/** Those of `folders` that one of `places` holds or is, each path a real one: a launch that refuses the reads in `places` gives these back. */
export function heldIn(places: readonly string[], folders: readonly string[]): string[] {
  return folders.filter((folder) => places.some((place) => folder === place || folder.startsWith(`${place}${sep}`)));
}
