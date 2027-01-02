// The hold a daemon takes on a folder it works in where other daemons look for
// folders to remove (#2247). Owlery's folder of worktrees is the person's one,
// whatever run folder a daemon has, so a daemon that starts beside another
// reads the other's folders there. The hold is a lock of macOS's on the folder
// itself. The system frees it however the holder ends, a kill among them, so
// a folder nobody holds was left, and no name and no process id, which the
// system gives out again, has to say so. Nobody else is kept from the folder:
// a program works in it, and a person reads and removes it, as if it were not
// held.
import { closeSync, constants, mkdirSync, openSync, rmdirSync } from "node:fs";
import { O_EXLOCK } from "./run-folder-hold";

/** What holds a folder: `release` gives it up, and the end of this process does too. */
export interface FolderHold {
  release: () => void;
}

/** The system's code for what was thrown, or nothing where it is none of the system's. */
const codeOf = (error: unknown): string | undefined => (error as NodeJS.ErrnoException).code;

/** The codes of a disk that takes no lock. */
const NO_LOCKS: readonly (string | undefined)[] = ["ENOTSUP", "EOPNOTSUPP"];

/** Takes the hold on a folder that stands, and follows no link there. It throws where it is held, with the code `EAGAIN`, and where the system refuses it otherwise. */
function held(folder: string): FolderHold {
  const descriptor = openSync(folder, constants.O_RDONLY | constants.O_NONBLOCK | constants.O_NOFOLLOW | constants.O_DIRECTORY | O_EXLOCK);
  return { release: () => closeSync(descriptor) };
}

/**
 * Takes the hold on a folder that was left, or gives null where another holds
 * it, this process among them, or where it is gone. It throws where the system
 * refuses the lock, as a disk that takes none does, since nothing then says
 * that the folder was left.
 */
export function holdLeft(folder: string): FolderHold | null {
  try {
    return held(folder);
  } catch (error) {
    if (["EAGAIN", "ENOENT"].includes(codeOf(error) ?? "")) return null;
    throw error;
  }
}

/**
 * Makes a folder at a path that `name` gives and takes the hold on it. A look
 * of another daemon can take the folder between the two, so it asks `name` for
 * another path until it holds the one it made. On a disk that takes no lock it
 * gives the folder with none, and no look takes a folder there (`holdLeft`).
 * Where the system refuses the lock otherwise, it throws and leaves no folder.
 */
export function makeHeld(name: () => string): { folder: string; hold: FolderHold } {
  for (;;) {
    const folder = name();
    mkdirSync(folder);
    try {
      return { folder, hold: held(folder) };
    } catch (error) {
      if (NO_LOCKS.includes(codeOf(error))) return { folder, hold: { release: () => undefined } };
      if (["EAGAIN", "ENOENT"].includes(codeOf(error) ?? "")) continue;
      rmdirSync(folder);
      throw error;
    }
  }
}
