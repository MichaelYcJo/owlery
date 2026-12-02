// What several parts of the window read of a repository: the records place
// it holds, or nothing for a repository of a daemon of an earlier build. Like
// every module of this folder, it draws nothing.
import type { RecordsPlace, Repository } from "../../shared/protocol-repository";

/** What a repository holds of the records place, or null for a repository of a daemon of an earlier build, which sends none: the window then offers no setup for it. */
export function recordsOf(repository: Repository): RecordsPlace | null {
  return (repository as { records?: RecordsPlace }).records ?? null;
}
