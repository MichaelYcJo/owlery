// The environment a case gives this process, and so each command its code
// starts, for as long as one piece of work runs. And how a case reads an
// environment that can hold the person's own variables, a token among them, so
// that it shows none of their values where it fails: by one of the case's own,
// by whether a setting stands, or by names.

/** An environment of the case's own for a git: the system's programs, the home given and the three variables the launcher leads the suite's git by, and `more`. */
export function ownEnvironment(home: string, more: Record<string, string> = {}): Record<string, string> {
  const suite = ["GIT_CONFIG_GLOBAL", "GIT_CONFIG_NOSYSTEM", "GIT_TEMPLATE_DIR"].flatMap((name) => (process.env[name] === undefined ? [] : [[name, process.env[name]]]));
  return { ...(Object.fromEntries(suite) as Record<string, string>), PATH: "/usr/bin:/bin", HOME: home, ...more };
}

/** Whether an environment gives git a setting by its key (`GIT_CONFIG_KEY_<n>`). A key can hold a credential too, as `url.<address>.insteadOf` does, so no key is given. */
export const givesSetting = (env: NodeJS.ProcessEnv | undefined, key: string): boolean => Object.entries(env ?? {}).some(([name, value]) => name.startsWith("GIT_CONFIG_KEY_") && value === key);

/** The names whose variables two environments hold otherwise, in order. */
export const namesApart = (one: NodeJS.ProcessEnv, other: NodeJS.ProcessEnv): string[] => [...new Set([...Object.keys(one), ...Object.keys(other)])].filter((name) => one[name] !== other[name]).sort();

/** Runs `work` with each variable of `given` set in this process as it says, or taken out where it is undefined, and puts each back once `work` ended, a promise it gives included. */
export function withEnvironment<T>(given: Record<string, string | undefined>, work: () => T): T {
  const set = (values: Record<string, string | undefined>): void => {
    for (const [name, value] of Object.entries(values)) {
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    }
  };
  const before = Object.fromEntries(Object.keys(given).map((name) => [name, process.env[name]]));
  set(given);
  let ended: T;
  try {
    ended = work();
  } catch (error) {
    set(before);
    throw error;
  }
  if (ended instanceof Promise) return ended.finally(() => set(before)) as T;
  set(before);
  return ended;
}
