// The person's git where it signs what Owlery makes for a release (#2065's
// `frame/design.md` *Scope* items 5, 7 and 10): whether their settings sign,
// and the run of the one command that signs. Git starts the signing program
// the settings name, which may ask the person for a passphrase or a touch, so
// the command has the five minutes a commit of a work item has
// (`bounded-git.ts#COMMIT_LIMIT_MS`), and what git left running then is ended
// with it. What the person needs to mend a signature often stands past the
// first line git prints, so a failure keeps every line.
import { commitRunner, endedAtClose } from "./bounded-git";
import { releaseGit } from "./release-close-github";
import type { SettleReach } from "./release-settle-github";
import type { SigningGit } from "./release-signature-tries";

/** Git made nothing where it was to sign: why Owlery ended it, or null where git ended by itself, and each line that git and the signing program printed. */
export class SignatureFailed extends Error {
  constructor(
    readonly ended: string | null,
    readonly lines: readonly string[],
  ) {
    super([...(ended === null ? [] : [ended]), ...lines].join("\n"));
  }
}

/**
 * The person's git in the repository's folder as a step of a release's close
 * asks it to sign (`release-signature-tries.ts#SignatureTries.step`).
 * `signs` reads the setting given, `commit.gpgsign` or `tag.gpgSign`, under
 * the environment the close's git runs in, and throws git's words where its
 * value does not read. `git` runs one command under `limitMs`, five minutes
 * where none is given, and gives all it printed; where it did not end well it
 * throws `SignatureFailed`. Git has no exit code for a signature, so any
 * failure of that command is one, and its lines say what it was.
 */
export function signingIn({ folder, cli }: SettleReach, setting: "commit.gpgsign" | "tag.gpgSign", limitMs?: number): { signs: () => Promise<boolean>; git: SigningGit } {
  return {
    signs: async () => (await releaseGit(folder, cli)(["config", "--type=bool", "--default=false", "--get", setting])).trim() === "true",
    git: async (args) => {
      const { code, said, ended } = await commitRunner({ limitMs, ended: cli.ended, aborted: endedAtClose, env: cli.env })(folder, [...args]);
      if (code === 0 && ended === null) return said;
      throw new SignatureFailed(ended, said.split(/\r\n|\r|\n/u).map((line) => line.trim()).filter((line) => line !== ""));
    },
  };
}
