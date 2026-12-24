// The environment a case gives this process, and so each command its code
// starts, for as long as one piece of work runs.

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
