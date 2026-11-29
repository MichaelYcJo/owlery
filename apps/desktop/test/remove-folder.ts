// The removal of a folder a process the case did not wait for may still be
// writing into, such as the folder `GIT_TRACE2_EVENT` names
// (`repositories.ts#traced`): the daemon starts git processes of its own,
// such as its read of a branch once a chain has rested, which the case does
// not wait for. A plain recursive removal then meets a file that came after
// it listed the folder, and throws `ENOTEMPTY`.
// `rmSync`'s own `maxRetries` did not hold: with `maxRetries: 10` and
// `retryDelay: 50`, against a writer of 300 ms, it threw `ENOTEMPTY` in ten
// probes of ten under Node.js 22.14 and in three of ten under Electron
// 45.3.3's Node.js 24.22.3, the suite's runtime (2026-11-29). So the removal
// is tried again after a pause, as long as a file that came late stops it.
// `remove-folder.test.ts` holds the retry against such a writer.
import { rmSync } from "node:fs";

/** How many times `removeFolder` tries, and the pause between two tries, in milliseconds: two seconds in all. */
export const REMOVAL_TRIES = 40;
export const REMOVAL_PAUSE_MS = 50;

/** Removes `folder` with every file in it, and tries again after a pause where a file came into it during the removal (`ENOTEMPTY`), until it is gone or the tries are spent, when it throws what the last try threw. A folder that is not there is no failure. */
export async function removeFolder(folder: string): Promise<void> {
  for (let tried = 1; ; tried++) {
    try {
      rmSync(folder, { recursive: true, force: true });
      return;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOTEMPTY" || tried >= REMOVAL_TRIES) throw error;
      await new Promise((resolve) => setTimeout(resolve, REMOVAL_PAUSE_MS));
    }
  }
}
