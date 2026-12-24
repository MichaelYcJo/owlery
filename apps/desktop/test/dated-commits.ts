// The date the commits of a case carry, for a case whose answer turns on
// which of two commits is the newer one: `git merge-base` prints the newer of
// two commits a branch shares with its base.

/** Runs `work` with every commit this process and its commands make until it ends dated `date`. */
export function dated<T>(date: string, work: () => T): T {
  const names = ["GIT_AUTHOR_DATE", "GIT_COMMITTER_DATE"] as const;
  const before = names.map((name) => process.env[name]);
  for (const name of names) process.env[name] = date;
  const back = (): void => {
    for (const [index, name] of names.entries()) {
      const was = before[index];
      if (was === undefined) delete process.env[name];
      else process.env[name] = was;
    }
  };
  let ended: T;
  try {
    ended = work();
  } catch (error) {
    back();
    throw error;
  }
  if (ended instanceof Promise) return ended.finally(back) as T;
  back();
  return ended;
}
