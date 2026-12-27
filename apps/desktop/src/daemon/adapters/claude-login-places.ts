// Where Claude Code keeps a person's login and the state beside it, which the
// Claude adapter adds to the reads a role launch refuses its commands
// (docs/architecture.md, "Agent adapters"): `.claude.json` of the home, the
// home's `.claude`, the config folder the person's login shell names, and the
// session's own, wherever they stand. The daemon names the folder of each
// account it keeps and every other place, and the adapter's start adds where
// the login shell moves one of those (`../credential-places.ts`).
// On macOS the CLI keeps the login itself in the Keychain, whose files stand
// in a place the daemon names, and a `.credentials.json` in the config folder
// where it keeps one there.
import { join } from "node:path";
import { heldIn, realPlace } from "../credential-places";
import { STATE_FILE } from "./claude-first-start";

/** The folder of a config folder that holds Claude Code's snapshots of the person's shell setup. Claude Code starts each command by sourcing one and drops the source's error, so a command that cannot read it runs without the person's setup and says nothing. */
const SNAPSHOTS = "shell-snapshots";

/** What a session's commands read nothing of, and what inside it they read again, as the sandbox takes them. */
export interface CommandReads {
  denyRead: readonly string[];
  allowRead: readonly string[];
}

/**
 * The reads of a role launch's commands: those `given` names, with Claude
 * Code's own places refused beside them, where `home` is the session's home
 * and `named` the other config folders the adapter knows, the one the
 * person's login shell names and the session's own, each null where there is
 * none. Of each config folder its snapshots are read again. In the folder of
 * an account Owlery made they are a link into the person's own config folder
 * (`claude-accounts.ts#LINKED_NAMES`), so they are named both by the link's own path, through which Claude Code 2.1.329
 * and 2.1.332 each ran a command from the snapshot, and by where the link
 * leads, which can stand in another refused folder. `own` are the session's
 * worktree and its repository's git folder, each read again where a refused
 * place holds it.
 */
export function commandReads(given: CommandReads, home: string, named: readonly (string | null)[], own: readonly string[]): CommandReads {
  const folders = [realPlace(join(home, ".claude"), home), ...named.flatMap((each) => (each ? [realPlace(each)] : []))];
  const denyRead = [...new Set([...given.denyRead, realPlace(join(home, STATE_FILE), home), ...folders])];
  const snapshots = folders.map((each) => join(each, SNAPSHOTS)).flatMap((each) => [each, realPlace(each)]);
  return { denyRead, allowRead: [...new Set([...given.allowRead, ...snapshots, ...heldIn(denyRead, own)])] };
}
