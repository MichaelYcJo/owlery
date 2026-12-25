# Phase 1: 1798157577-parallel-work-does-not-fill-the-disk

## What this phase found

**The frame after #1981, #1993, #1996 and #1997 merged.** No statement of the frame that this phase or a later one builds to was found false. Each `from:` text of `## Rule changes` stood once in its document before the build, and the searches of R1 to R4 print the places their tables name. #1981 moved the order of a repository's changes to `apps/desktop/src/daemon/change-queue.ts`, which nothing here reads.

**Gaps of the frame filled**, for the proofer. Each only keeps more folders.

- *How the daemon knows that every earlier daemon is dead.* The frame's L1 says "an earlier daemon" and names no sign of its end. A look runs only in a daemon that holds the lock of its run folder and only once the process `daemon.json` named at its start has ended (`apps/desktop/src/daemon/run-folder-hold.ts#earlierEnded`, handed to the daemon as its option `earlierEnded`). The lock alone does not say it, since a build before the lock took none. A daemon given no such option looks for nothing, which is so of each daemon a case starts and names none for. Where the id in `daemon.json` was given to another process, the folders stay until that process or this daemon ends.
- *Which folder is one Owlery made.* Beside L5's name, file and link, a left folder has to be the person's own and closed to everybody else (mode 0700), as each folder the daemon makes is, and `scratch/` itself has to be a folder and no link, since a link could lead to another run folder's.
- *How a process names a folder.* The folder's name alone is searched for in each command line, not its path, since a command may write the path another way.

**Choices the frame left to the build**, for the proofer.

- *How a look runs beside the start and the close*: `apps/desktop/src/daemon/daemon.ts#listen` begins it and waits for none of it. One look runs at a time, and one asked for meanwhile runs after it. A daemon that closed begins no further removal, and its close waits for no look.
- *When a session's end asks for a look*: once its own folder was removed or failed to be. A session with no scratch folder asks too.
- *The log*: one line for each folder a look removed, and one for the first failed removal of each folder in the daemon's life.
- *Further statements of R1 and R2*: the comments on the stand-in's command in `apps/desktop/test/role-session-cases.ts` and `apps/desktop/test/role-session.test.ts` were rewritten. No other was found.

**For phase 3.** The look at each read of the disk under the hold is `RoleSessionsSubject.scratchFolders.look()`, which costs one listing of a folder where nothing is left.

**The runs of C1.** The bound was written before the start: 20 minutes for the three together. They took 4 minutes 33 seconds, 4 of them waiting for the machine's slots, on Claude Code 2.1.341 at 1557dd538, and each passed. In each the clone stood at the worktree's head, its own git folder held no object, loose or packed, and it took a commit.

**L1 on the real path.** The case "removes at its start each scratch folder a killed daemon left" of `apps/desktop/test/run-folder-hold-app.test.ts` starts the built daemon as the app does, kills it, starts the next and reads the machine with the real `/bin/ps`. No window was opened.

**Mutants.** The conditions a folder goes under, the calls that ask for a look and the wiring in `main.ts` were each broken, and the case that failed is one on what was broken. One survived at 1557dd538, the read of a closed daemon at a look's beginning. The case on it was tightened, and that read and the one before each removal are red at 035548f37. No case holds the check of the folder's owner, since a case cannot make a folder of another user. Each line gives the mutated file, put in here, and the totals its run printed last:

```
agentic mutate apps/desktop/src/daemon/scratch-folders.ts: 12 mutants, 11 red, 1 SURVIVED, 0 with no verdict (505.6s)
agentic mutate apps/desktop/src/daemon/daemon.ts: red: the cases failed against the mutation (exit 1) (49.9s)
agentic mutate apps/desktop/src/daemon/daemon-role-sessions.ts: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (97.4s)
agentic mutate apps/desktop/src/daemon/run-folder-hold.ts: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (9.3s)
agentic mutate apps/desktop/src/daemon/main.ts: red: the cases failed against the mutation (exit 1) (49.2s)
agentic mutate apps/desktop/src/daemon/scratch-folders.ts: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (6.2s)
```
