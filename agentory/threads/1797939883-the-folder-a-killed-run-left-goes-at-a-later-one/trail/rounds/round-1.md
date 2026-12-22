# Review round 1: 1797939883-the-folder-a-killed-run-left-goes-at-a-later-one

```aicd
target: 00f053954 against origin/release/next
```

The round reads phase 1 alone, the launcher's folders. It found no path on which a folder goes that should stay. It found one path on which a killed launcher's folder still stays for good.

## Findings

### 1. A launcher killed while it removes its own folder leaves a folder no later run ever removes

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/scripts/suite-folder.mjs:154`, `apps/desktop/test/suite-folder.test.ts:140`
evidence: executed `node test_tmp_cut_removal.mjs` (the first row of *Probes*); read `apps/desktop/scripts/suite-folders-left.mjs:114`
```

Why it matters: this is the defect issue #1759 names, still standing in one window. `remove()` calls `rmSync` on the folder under its first name. That call deletes the file `command` early, in the order the system lists the folder. A `SIGKILL` that arrives later leaves a folder in the first form of H1 with no `command`, and `removeLeftSuiteFolders` leaves such a folder at every later run and says nothing of it. In the probe every one of the 11 launchers killed after the removal had begun left the folder holding `tmp` alone, and the next removal passed each one by. The 19 killed before it began were taken.

The issue's second *Done when* item asks that each folder whose maker no longer runs goes. S9 of `frame/design.md` promises that a later removal takes what a removal left that was ended while it removes, "or a launcher that a signal ends meanwhile". The header of `suite-folders-left.mjs` says the same: "a run's folder whose launcher ended before its own removal did". The doubt that S6 keeps a folder for does not exist here, since the launcher calls `remove()` only where vitest was not started or has ended. No case kills a launcher inside its own removal. The window is as long as the removal, so it grows with what the cases left.

The later removal already has the answer: it renames the folder to the second form of H1 first, and that form needs no file. The fix has the maker's own removal do the same. The replaced lines handle four inputs, and the snippet keeps each: a folder that is already gone, which says nothing; a link inside the folder, which goes and is not followed; a removal that fails, which writes one line with the folder's name and `none` in `command`, and leaves the folder under its first name; and any error, which is never thrown. It adds one: where the rename itself fails, the folder is removed under its first name, as today.

```js
// `renameSync` joins the import of node:fs, and `basename` and `dirname` the import of node:path.
// Precondition: the folder and its new name stand in one parent, so the rename crosses no file system.
    remove: () => {
      // The name a removal gives (`suite-folders-left.mjs`), which a later launcher takes with no file `command`, so a launcher killed inside this removal leaves nothing that stays.
      const taken = join(dirname(folder), `${SUITE_FOLDER_PREFIX}${process.pid}-removing-${basename(folder).slice(SUITE_FOLDER_PREFIX.length)}`);
      let at = folder;
      try {
        renameSync(folder, taken);
        at = taken;
      } catch {
        // The folder is gone, or keeps its name and is removed under it.
      }
      try {
        rmSync(at, { recursive: true, force: true });
      } catch (error) {
        if (at === taken) {
          try {
            renameSync(taken, folder);
          } catch {
            // It keeps the name a later launcher takes it by.
          }
        }
        writeCommand(NOT_RUNNING);
        process.stderr.write(`The launcher's folder of its run, ${folder}, was not removed: ${error instanceof Error ? error.message : String(error)}\n`);
      }
    },
```

The fix owes a case that opens the window: a process that makes a folder with `suiteFolder` in a place of the case's own, is ended by `SIGKILL` inside `remove()`, and whose folder `removeLeftSuiteFolders` over that place then takes. It belongs in `apps/desktop/test/suite-folders-left.test.ts`. The docstring of `remove` and the header of `suite-folder.mjs` follow. Phase 2 owes the same for the runner's own removal, and H2 of `frame/design.md` does not say so.

### 2. The line for a folder a cut removal left says that the wrong process made it

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/scripts/suite-folders-left.mjs:130`, `apps/desktop/test/suite-folders-left.test.ts:229`
evidence: executed `node test_tmp_cut_removal.mjs` (the second row of *Probes*), `git grep -n -F "that made it no longer runs" -- .`
```

Why it matters: the line is all a person gets about a folder that was deleted for them. For a folder made by process 53981 whose removal was cut in process 53982, the launcher wrote "was removed: the process 53982 that made it no longer runs". Process 53982 did not make it. H1 calls the first id of every name "the maker's", which serves the rule, and the line passes that word on to a person as a fact.

The search printed the launcher's line, the helper `removedLine` of its test file, the phase record, and the line of `apps/desktop/src/daemon/gate-folders-left.ts` with its case, which stood before this work and names a check's run's folder. Phase 2 takes that one over. The search is a sample: the docstring of `removeLeftSuiteFolders` states the fact in other words, "with the folder's path and its maker's id".

```js
      say(`The folder of an earlier run of the launcher, ${folder}, was removed: the process ${maker} that ${made === null ? "was removing" : "made"} it no longer runs`);
```

The case at `apps/desktop/test/suite-folders-left.test.ts:223` and the owner's case at line 204 then expect the other word for a name of the second form, and the docstring says "and the id the name opens with".

## Confirmations

What matched: whether the change does what the issue asks, but for finding 1. The name carries the launcher's id (`apps/desktop/scripts/suite-folder.mjs:124`), a launcher that makes its folder under `/tmp` removes and names what ended launchers left there, and the case at `apps/desktop/test/suite-folder-runs.test.ts:234` kills a launcher and finds its folder gone after a later one. The runner's half of the issue is phase 2's.

What matched: whether what should stay does stay. Read in `apps/desktop/scripts/suite-folders-left.mjs:105` to `:131`:

- A launcher's id that another process took over reads as held, so its folder stays.
- A vitest not started yet has a launcher that runs, or a file `command` that is empty, and the folder stays on either.
- The launcher's end is read before `command`, so the file changes no more once it is read.
- Two launchers at once meet at the rename, which one of them wins, and the other reads `ENOENT` and says nothing.
- A renamed folder, a link, a file, another user's folder and an older launcher's folder each fail one check, and each check has a case that this check alone decides.
- A removal cut after its rename leaves a name with the id of an ended process, which the next takes. One that failed gives the name back with `none` in `command`.

What matched: whether what worked before still works. Vitest's start, its exit code and the slots are as before: the removal is awaited after `release()`, so no other run waits for it. A launcher that was handed a folder begins none.

What matched: whether the tests protect the change, but for finding 1. The seams are the launcher's calls of `starting`, `started` and `removeLeftSuiteFolders` with its wait, and `trail/phases/phase-1.md` claims a break of each with a red case, so the round broke none again. The cases that hold them read as able to fail.

What matched: the two editions of `docs/testing.md` say the same of the removal, and each sentence holds against the code, but for the folder of finding 1.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` names no file.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints two lines, both `paired`:

- `apps/desktop/test/suite-folder.test.ts:159` with `apps/desktop/test/gate-folder.test.ts:73` stands: the first holds the launcher's script and the second the daemon's module, two makers that share no code. The work changed only the name the first one expects.
- `apps/desktop/test/suite-folder.test.ts:166` with `apps/desktop/test/gate-folder.test.ts:109` stands for the same reason.

The docstring of `COMMAND_FILE` at `apps/desktop/scripts/suite-folder.mjs:26` names the launcher's own failed removal as the one that writes `none` again, and leaves out that a later launcher's failed removal writes it too.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a run that measures (`OWLERY_TEST_ALONE=1`) should begin the removal. It runs beside such a run's first files, and the frame says nothing of it. `frame/grounding.md` measured 19 ms for a folder of 36 MB, so the disturbance should be small, and nobody measured it beside a run. | `apps/desktop/scripts/test-in-electron.mjs#main` | the orchestrator |
| The whole suite, the repository-wide lint and the typecheck at this tree | `gaps.md` *Not verified* | the broad run |

## Probes

| Command | Result |
|---|---|
| `node test_tmp_cut_removal.mjs` in the round's clone. 30 times, a process makes a folder with `suiteFolder` in a place of the probe's own, fills it with 4,000 small files, writes its own id through `started`, calls `remove()`, and is killed by `SIGKILL` after 0 to 145 ms in steps of 5. `removeLeftSuiteFolders` then runs over that place. | Killed at 0 to 90 ms, before the removal had deleted anything: the folder held `app`, `command`, `gitconfig`, `template` and `tmp`, and was taken, 19 of 19. Killed at 95 to 145 ms: the folder held `tmp` alone, stayed, and no line named it, 11 of 11. |
| The same run, over an empty folder `owlery-suite-53982-removing-53981-aB3dE6`, both ids of ended processes | `The folder of an earlier run of the launcher, <place>/owlery-suite-53982-removing-53981-aB3dE6, was removed: the process 53982 that made it no longer runs` |
| In `apps/desktop` of the worktree at the target, as the spawn prompt asked: `node scripts/test-in-electron.mjs` over `suite-folders-left`, `suite-folder`, `suite-folder-runs`, `suite-environment`, `suite-environment-reads` and `suite-turn` of `test/` | 6 files and 65 cases passed, exit 0 |
