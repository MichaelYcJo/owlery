// The files of a work item's records as the daemon's readers take them,
// whether the directory stands on disk, in a worktree or in the copy the store
// of an archive holds, or in a commit (`branch-record.ts`), and what the
// readers of `decisions.md`, of the `route` blocks of `routing.md` and of the
// records of the chain (`chain-records.ts`) make of them. Both places go
// through the one reading here, so the text a commit holds is judged as the
// same text on disk is. A link differs: on disk the read of its text throws,
// and in a commit it is no file, so nothing stands at its path.
//
// The files on disk are input the daemon did not write, so each text is read
// through `repository-file.ts#repositoryFileText`, which refuses a link, what
// is no plain file and a file over its bound. As it does, a folder above the
// last part of a path is followed where it is a link.
import { lstatSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { readChainRecords } from "./chain-records";
import { RECORD_FILE, ROUTING_FILE } from "./decision-record";
import { readDecisionRecord } from "./decision-record-text";
import { NO_BLOCKS, type RecordTaken, type RecordsRead } from "./records-sent";
import { repositoryFileText } from "./repository-file";
import { routeUnread } from "./routing-declaration";

/** The files of one work item's directory, each named by its path from the directory. */
export interface RecordFiles {
  /** A file's text, or null where none stands at the path, as where a commit holds a link there. It throws a sentence that says why where what stands there cannot be read. */
  text: (path: string) => string | null;
  /** Whether a plain file stands at the path: a link and what is no plain file are none. */
  plainFile: (path: string) => boolean;
  /** The names of the plain files that stand in a folder of the directory, and none where the folder is a link or no folder. */
  plainFilesIn: (folder: string) => string[];
}

/** The files of a work item with no directory of its own. */
const NO_FILES: RecordFiles = { text: () => null, plainFile: () => false, plainFilesIn: () => [] };

/** The files of a directory on disk, or none where the work item has no directory of its own and it is null. */
export function filesOnDisk(directory: string | null): RecordFiles {
  if (directory === null) return NO_FILES;
  return {
    text: (path) => repositoryFileText(join(directory, path)),
    plainFile: (path) => {
      try {
        return lstatSync(join(directory, path)).isFile();
      } catch {
        return false;
      }
    },
    plainFilesIn: (folder) => {
      try {
        if (!lstatSync(join(directory, folder)).isDirectory()) return [];
        return readdirSync(join(directory, folder), { withFileTypes: true }).flatMap((entry) => (entry.isFile() ? [entry.name] : []));
      } catch {
        return [];
      }
    },
  };
}

/** The record of decisions, questions and steps: what its reader gave, none of them where no record stands, or why the record that stands cannot be read. */
function recordIn(files: RecordFiles): RecordTaken {
  try {
    const text = files.text(RECORD_FILE);
    return text === null ? NO_BLOCKS : readDecisionRecord(text);
  } catch (error) {
    return { cannotRead: error instanceof Error ? error.message : String(error) };
  }
}

/** What the reader does not read of the `route` blocks of the directory's routing (`routing-declaration.ts#routeUnread`), and nothing where no routing stands or it cannot be read. */
function routeUnreadIn(files: RecordFiles): { line: number; why: string }[] {
  try {
    const text = files.text(ROUTING_FILE);
    return text === null ? [] : routeUnread(text);
  } catch {
    return [];
  }
}

/** What the files of a work item's directory say of its record, of its routing's `route` blocks and of its chain. */
export function readRecords(files: RecordFiles): Pick<RecordsRead, "record" | "routeUnread" | "recorded"> {
  return { record: recordIn(files), routeUnread: routeUnreadIn(files), recorded: readChainRecords(files) };
}
