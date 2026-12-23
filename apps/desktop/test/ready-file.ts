// The file of the keeper of ready worktrees as the cases read and write it
// beside a keeper that runs: a reading that moves nothing
// (`src/daemon/state-file.ts#readStateFile`), and a write of the two lists.
import { join } from "node:path";
import { type ReadyKept, READY_FILE, keptRead, keptText } from "../src/daemon/ready-worktrees-file";
import { readStateFile } from "../src/daemon/state-file";
import { writeWholeFile } from "../src/daemon/whole-file";

/** The keepings and the ready worktrees leaving that the file in `runDir` holds, both empty where it is absent or does not read. */
export function readKeepings(runDir: string): ReadyKept {
  return readStateFile(join(runDir, READY_FILE), keptRead).taken ?? { keepings: new Map(), leaving: new Map() };
}

/** Writes the two lists whole to the file in `runDir`. */
export function writeKeepings(runDir: string, keepings: ReadyKept["keepings"], leaving: ReadyKept["leaving"]): void {
  writeWholeFile(join(runDir, READY_FILE), keptText({ keepings, leaving }));
}
