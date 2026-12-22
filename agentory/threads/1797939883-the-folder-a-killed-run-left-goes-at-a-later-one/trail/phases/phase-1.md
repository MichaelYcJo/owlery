# Phase 1: 1797939883-the-folder-a-killed-run-left-goes-at-a-later-one

## What this phase found

**A run over a break of the removal can delete from the machine's `/tmp`.** The launcher that runs the suite is the launcher that removes, so a mutant of `apps/desktop/scripts/suite-folders-left.mjs` removes by its broken rule wherever a launcher reads it. A round, an inspection or a later phase that breaks that module runs `test/suite-folders-left.test.ts` alone, with `TMPDIR` naming a folder of its own. `test/suite-folder-runs.test.ts` and `test/suite-environment.test.ts` start launchers that read `/tmp`, so neither is run over such a break. The module's header says the same. This phase broke the module before any launcher called it. The removal in `apps/desktop/src/daemon/gate-folders-left.ts` reads `/tmp` wherever its caller names no place, so phase 2 runs its mutants over cases that name a place of their own.

### Departures and gaps of the frame

- **A removal that failed also writes the file `command`** (H2, S10). H2 names the maker as the file's one writer. A recursive removal can delete `command` before it fails on another path, and the folder, given its name back, would then hold no file and stay for good, against S10's "A later removal tries again". So a failed removal writes `none` where the file is gone, with the flag `wx`, which writes over no file and through no link. Phase 2 needs the same for the runner's folder. The proofer and phase 2's builder read this.
- **The documents hold one sentence more than `## Rule changes` gives them.** The rule's "It takes only a folder ... whose file `command` says" does not hold for a folder in the second form of H1, which goes without the file. One sentence after it, in both editions of `docs/testing.md`, says that the next removal takes what a cut one left. The proofer reads it.

### Choices taken from the rows `left to the build`

- **The words of the lines**: `The folder of an earlier run of the launcher, <folder>, was removed: the process <id> that made it no longer runs`, the same opening with `was not removed: <why>`, and `The folders earlier runs of the launcher left in <place> were not read: <why>`. For a folder a cut removal left, the id is that removal's process, the first of the name.
- **The unit that writes `command`**: the object `suiteFolder` gives, through `starting()` directly before the spawn and `started(pid)` directly after it. The file stands in a folder made inside a handed one too, so one rule holds for the name and the file. Where the file cannot be emptied, `starting()` removes it, since a file still reading `none` while vitest runs is the one state that would cost a running vitest its files.
- **The cases**: the module's in `test/suite-folders-left.test.ts`, which hands in the owner as the option `user`, the launchers' in `test/suite-folder-runs.test.ts`, and the maker's own removal in `test/suite-folder.test.ts`.
- **A further comment or case that stated the old name**: the case in `test/suite-folder-runs.test.ts` that held a socket's path at 67 bytes holds the limit of 103 instead, since the length of the process id varies.

### What phase 2 needs

- The order of the reads is part of the rule: the maker first and the file `command` after it. The other order can read `none`, lose the processor while the maker starts its command and is killed, and then find the maker gone.
- `command` is read only where `lstat` says it is a file. A read that follows a link takes another file's word, and a read of a named pipe waits for good.
- A case that signals the id it read from `command` checks first that the text is an id. An empty file reads as 0, and a signal to 0 reaches the case's whole process group. A mutant of this phase met that before the case checked.
- `test/electron-stand-in.ts#electronAt` makes the stand-in for Electron that `suite-environment.test.ts` and `suite-turn.test.ts` each held a copy of.

### Runs

The narrow runs were `pnpm --filter @owlery/desktop run typecheck`, `node scripts/documents-check.mjs`, and in `apps/desktop` `node scripts/test-in-electron.mjs` over the files `tests-reading.mjs` prints for the changed paths but `scripts/suite-reads.mjs`, with the files that name that module: `tests-reading`, `gate-course`, `reach-guard`, `records-place-config` and `repository-gate`. For `scripts/suite-reads.mjs` itself the listing prints nearly every file of the suite, which is the broad run's.

The run on the real path is the case "stands through a later launcher's run while the killed one's vitest runs" of `test/suite-folder-runs.test.ts`. Its removals are the launcher's own over the machine's `/tmp`.

The breaks of the module, each condition of H3 dropped in turn and each part of S9 and S10, at `61ed4e339`, before a launcher called it. `<out>` is a folder of the run's own. The mutants, in their order: the maker's check dropped; every answer of the system read as gone; the folder's check; the owner's check; `stat` for `lstat`; the file's check dropped; the file asked of the second form too; a running command read as ended; an unknown text read as ended; the check that `command` is a file; an unread file read as ended; an id with no newline taken; each name's end and start left open, four; a name of one cut removal alone; an id with a leading zero; no rename; no `none` written back; no name given back; a folder another took told as a failure.

```
agentic mutate apps/desktop/scripts/suite-folders-left.mjs --replace <22 pairs, in the order above> --tests "node scripts/test-in-electron.mjs test/suite-folders-left.test.ts --bail 1" --cwd apps/desktop --out <out>
agentic mutate: 22 mutants, 22 red, 0 SURVIVED, 0 with no verdict (25.3s)
```

The breaks of the maker's side, at `61ed4e339`: the id left out of the name, `none` not written, the file not emptied, the file not removed where it cannot be emptied, the id's newline left out, and `none` not written after a failed removal.

```
agentic mutate apps/desktop/scripts/suite-folder.mjs --replace <6 pairs, in the order above> --tests "node scripts/test-in-electron.mjs test/suite-folder.test.ts --bail 1" --cwd apps/desktop --out <out>
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (105.3s)
```

The seams of the launcher, `test-in-electron.mjs#main` and `#runVitest`: `starting()` dropped, `started()` dropped, the removal not begun, begun for a handed folder too, waited for before vitest starts, and not waited for at the end.

```
TMPDIR=<a folder of the run's own> agentic mutate apps/desktop/scripts/test-in-electron.mjs --replace <6 pairs, in the order above> --tests "node scripts/test-in-electron.mjs test/suite-folder-runs.test.ts --bail 1" --cwd apps/desktop --out <out>
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (116.9s)
```

### After review round 1

`trail/rounds/round-1.md` changed three things this phase built, and phase 2 needs the first two for the runner:

- **The launcher's own removal renames the folder first**, to its own process id, `-removing-` and what followed the prefix, as a later removal does. Where the rename fails, it removes the folder under the name it has. Where the removal fails, it writes `none` before it gives the name back, since a kill between the two in the other order leaves the first name with no file `command`.
- **The line for a folder in the second form of H1** reads `was removed: the process <id> that was removing it no longer runs`. One in the first form still reads `that made it`.
- **A run that measures, `OWLERY_TEST_ALONE=1`, begins no removal** of what earlier launchers left. It still removes its own folder at its end.
