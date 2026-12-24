// The date the commits of a case carry, for a case whose answer turns on
// which of two commits is the newer one: `git merge-base` prints the newer of
// two commits a branch shares with its base.
import { withEnvironment } from "./with-environment";

/** Runs `work` with every commit this process and its commands make until it ends dated `date`. */
export function dated<T>(date: string, work: () => T): T {
  return withEnvironment({ GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date }, work);
}
