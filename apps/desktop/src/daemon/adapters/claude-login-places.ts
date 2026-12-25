// Where Claude Code keeps a person's login and the state beside it, which the
// Claude adapter adds to the reads a role launch refuses its commands
// (docs/architecture.md, "Agent adapters"): `.claude.json` of the home, the
// home's `.claude`, and the session's config folder wherever it stands. The
// daemon names every other place (`../credential-places.ts`), and no agent's.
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
 * and `folder` its config folder, or null where it runs under the default
 * one, `.claude` of the home. Of each config folder its snapshots are read
 * again. In the folder of an account Owlery made they are a link into the
 * person's own config folder (`claude-accounts.ts#LINKED_NAMES`), so they
 * are named both by the link's own path, through which Claude Code 2.1.329
 * and 2.1.332 each ran a command from the snapshot, and by where the link
 * leads, which can stand in another refused folder. `own` are the session's
 * worktree and its repository's git folder, each read again where a refused
 * place holds it.
 */
export function commandReads(given: CommandReads, home: string, folder: string | null, own: readonly string[]): CommandReads {
  const folders = [realPlace(join(home, ".claude"), home), ...(folder ? [realPlace(folder)] : [])];
  const denyRead = [...new Set([...given.denyRead, realPlace(join(home, STATE_FILE), home), ...folders])];
  const snapshots = folders.map((each) => join(each, SNAPSHOTS)).flatMap((each) => [each, realPlace(each)]);
  return { denyRead, allowRead: [...new Set([...given.allowRead, ...snapshots, ...heldIn(denyRead, own)])] };
}
