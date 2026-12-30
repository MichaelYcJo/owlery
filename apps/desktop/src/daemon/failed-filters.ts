// A read that only lists what changed, where a filter of git's configuration
// failed (`pastFailedFilters`). Owlery's git in a worktree fails at a filter that fails,
// whether or not the configuration marks it `required` (`git-programs.ts`),
// since git would otherwise store or write a file unchanged. A list stores
// nothing, and without the file the filter failed at it would name none of
// the others. So it is read again as the configuration has it: git then
// compares such a file as it stands on disk, which can name one the filter
// would have found unchanged and leaves out none that changed. The filter
// starts at the second read as at the first, in the main checkout, and only
// its failure is passed over. A filter the configuration marks `required`
// fails the list as it does at git itself, but for one whose program Owlery
// itself does not start. Nothing that stores a file, writes one or
// stages one reads this way.
import type { ExecFileException } from "node:child_process";
import { gitLimitMs } from "./bounded-git";
import { hookEnvironment } from "./git-hooks";
import { asConfigured, NOT_STARTED } from "./git-programs";

/** What a list read, and git's words where a filter failed at it, without what Owlery put before the filter's command, null where none did. */
export interface Listed<T> {
  value: T;
  failed: string | null;
}

/** The drivers whose failure fails git by Owlery's word alone, by what a git in the folder is given beside the daemon's own environment: each that Owlery marks `required`, and where Owlery did not start the program of one, by git's words `failed`, each whose command can say so. */
async function strictHere(folder: string, failed: string): Promise<string[]> {
  const own = Number(process.env.GIT_CONFIG_COUNT ?? 0) || 0;
  const given = (await hookEnvironment(folder, undefined, { limitMs: gitLimitMs() })) ?? {};
  // Git quotes the command of a filter that failed, and the words stand in it, so the filter said them only where they open a line.
  const stopped = failed.split("\n").some((line) => line.startsWith(NOT_STARTED));
  const drivers = Object.entries(given).flatMap(([name, key]): string[] => {
    const at = /^GIT_CONFIG_KEY_(\d+)$/u.exec(name)?.[1];
    const [, driver, sets] = /^filter\.(.*)\.([a-z]+)$/su.exec(key ?? "") ?? [];
    if (at === undefined || Number(at) < own || driver === undefined) return [];
    return sets === "required" || (stopped && given[`GIT_CONFIG_VALUE_${at}`]?.includes(NOT_STARTED) === true) ? [driver] : [];
  });
  return [...new Set(drivers)];
}

/**
 * What `read` lists of the worktree at `folder`. `read` runs its git with the
 * options it is given before the command: none at first, and where that git
 * failed at a filter the configuration does not mark `required`, or whose
 * program Owlery did not start, those by which the failure of such a filter is passed over. Git names the filter in
 * its words in every language, so a read that failed for another reason, one
 * ended at its limit among them, is not made again. Where the second read
 * fails too, it throws what the first one threw.
 */
export async function pastFailedFilters<T>(folder: string, read: (options: string[]) => Promise<T>): Promise<Listed<T>> {
  try {
    return { value: await read([]), failed: null };
  } catch (error) {
    if (((error as Error).cause as ExecFileException | undefined)?.code !== 128) throw error;
    const failed = (error as Error).message;
    const strict = await strictHere(folder, failed).catch((): string[] => []);
    if (!strict.some((driver) => failed.includes(`'${driver}'`))) throw error;
    const value = await read(strict.flatMap((driver) => ["-c", `filter.${driver}.required=false`])).catch(() => Promise.reject(error as Error));
    return { value, failed: asConfigured(failed) };
  }
}
