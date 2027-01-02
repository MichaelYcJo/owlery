// The entry the build bundles into `dist/record-filter.js`: the program a
// crafter's git starts for the records it stores (`record-filter.ts`). Git
// starts it at the top of the worktree, with the folders of the daemon in its
// environment (`session-commits.ts#recordFilterFor`), and closes its input once
// the git that started it ends. It writes no file.
import { execFileSync } from "node:child_process";
import { readSync, writeSync } from "node:fs";
import { recordRespelling, textOfBytes } from "./machine-paths";
import { filterRecords, storedRecord } from "./record-filter";

/** Exactly as many bytes of the input, or null where it ends first. */
function read(bytes: number): Buffer | null {
  const into = Buffer.alloc(bytes);
  for (let at = 0; at < bytes; ) {
    const got = readSync(0, into, at, bytes - at, null);
    if (got === 0) return null;
    at += got;
  }
  return into;
}

function write(bytes: Buffer): void {
  for (let at = 0; at < bytes.length; ) at += writeSync(1, bytes, at, bytes.length - at);
}

/** The text the index holds of a path, or null where it holds none, as of a new file or one in conflict. */
function indexed(path: string): string | null {
  try {
    return textOfBytes(execFileSync("git", ["cat-file", "blob", `:0:${path}`], { stdio: ["ignore", "pipe", "ignore"], maxBuffer: 256 * 1024 * 1024 }));
  } catch {
    return null;
  }
}

const respell = recordRespelling(process.cwd());
filterRecords({ read, write }, (path, bytes) => storedRecord(bytes, respell, () => indexed(path)));
