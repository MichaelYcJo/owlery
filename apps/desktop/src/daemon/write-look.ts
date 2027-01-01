// The last look before a write of the daemon's on GitHub, asked in the step
// that starts the write's process (`github.ts#GitHubCli.starts`): the daemon
// first reads the environment that process runs with, so a look before the
// call leaves a wait in which a person can act (#2218). It gives what kept the
// write back as a value, apart from a write that failed.
import type { GitHubCli } from "./github";

/** Runs `write` with a `gh` that asks `look` right before the process of its call, or of git's push, starts, and gives what `look` names, with nothing started, or null once the write ended. It throws what `look` throws, with nothing started, and what `write` throws of its own. `write` makes one call that asks it. */
export async function underLook<W>(cli: GitHubCli, look: () => W | null, write: (cli: GitHubCli) => Promise<unknown>): Promise<W | null> {
  let kept: { by: W } | { thrown: unknown } | undefined;
  const starts = (): void => {
    let by: W | null;
    try {
      by = look();
    } catch (error) {
      kept = { thrown: error };
      throw error;
    }
    if (by === null) return;
    kept = { by };
    throw new Error("a look kept the write back");
  };
  try {
    await write({ ...cli, starts });
  } catch (error) {
    if (kept === undefined) throw error;
  }
  if (kept === undefined) return null;
  if ("thrown" in kept) throw kept.thrown;
  return kept.by;
}
