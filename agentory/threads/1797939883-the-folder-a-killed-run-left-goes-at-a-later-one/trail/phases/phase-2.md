# Phase 2: 1797939883-the-folder-a-killed-run-left-goes-at-a-later-one

## What this phase found

**A run over a break of the product's removal can delete from the machine's `/tmp`.** `apps/desktop/src/daemon/gate-folders-left.ts` reads `/tmp` wherever its caller names no place, and most cases that start a daemon name none, as before this phase. A break of the module therefore runs `apps/desktop/test/gate-folders-left.test.ts` or `apps/desktop/test/heavy-run-killed.test.ts` alone, whose cases each name a place of their own. The module's header says so. The runners of `apps/desktop/test/heavy-run-command.test.ts` and `apps/desktop/test/heavy-run.test.ts` now name one too, since a line about another run's folder would reach what those cases read.

**No removal takes a process from the ending of leftovers that #1760's work brought.** `leftover-ends.ts` and `gate-leftovers.ts` in `apps/desktop/src/daemon/` find the folder of an ended run in a process's arguments and environment, by its path as text. `run-makers.ts#runState` reads such a run as `ended` from the maker's id alone, before it asks whether the folder stands. So a folder that goes before a second run's reading leaves that reading as it was. Where another process holds the maker's id again, the state is `untold` in place of `runs`, and Owlery signals nothing on either. A folder under the name a removal gave reads as the run of the process that removes it, as it did for a check's run's folder before.

### Departures and gaps of the frame

- **Two calls of a maker's own removal at once share one removal.** A signal's end of a run and the run itself both call it, and the signal is raised once its own call has ended. Since H1 has the removal rename the folder first, the second call would find no folder under the first name and end at once, so the signal could end the process in the middle of the removal. The frame does not name this. The proofer reads it.
- **The documents hold one sentence more than `## Rule changes` gives them.** The rule's "It does so only where the folder's file `command` ... says" does not hold for a folder in the second form of H1. One sentence after it, in `docs/architecture.md` and `docs/architecture.ko.md`, says that a removal renames the folder first and that the next one takes what a cut one left without reading the file, as phase 1 wrote in `docs/testing.md`. The `check:` line of the same rule names `apps/desktop/test/heavy-run-killed.test.ts` beside `gate-folders-left.test.ts`.
- **The case that left an ended runner's folder** (`## Removes` of `frame/design.md`) no longer holds that folder. The heavy command's case of a file `command` that is absent, empty or holds anything else holds it, in the same file.

### Choices taken from the rows `left to the build`

- **The words of the lines**: the line that stood, with `a heavy command's run` in place of `a check's run` for the runner's folder, and `was removing it` in place of `made it` for a name in the second form of H1. The line of a place that was not read names `the folders earlier runs left`.
- **The unit that writes `command`**: `apps/desktop/src/daemon/gate-folder.ts#heavyFolder`, through `starting()` directly before the shell's start and `started(pid)` directly after it, both called by `chain-command-own-ends.ts#run`. A check's run's folder holds no such file, after a failed removal either (S8).
- **The cases**: the removal's in `gate-folders-left.test.ts`, which hands in the owner as the third argument; the maker's own removal and the file in `gate-folder.test.ts`; the killed runners in `heavy-run-killed.test.ts`, each in a process of its own (`cut-runner.ts`, which `scripts/suite-reads.mjs` names); and the daemon's start in the case of `daemon-gate.test.ts` that stood.
- **A further comment that stated the old removal**: the docstrings on it in `chain-command-stages.ts`, `chain-command-signals.ts` and `daemon-gate.ts` hold as they are, so none was changed.

### Runs

The run of the *Verified by* cell, with `dist/chain.js` as `build.mjs` bundles it from `d79bf5773`, in a temporary repository and a run folder no daemon listens in. `GATE_FOLDER_PARENT` of that build named a scratch folder, `<place>`, in place of `/tmp`. The first `run` held a command on a file and was ended by `SIGKILL`. The second left the folder, and the command still ran. After the command's end, with its temporary file still there, the third printed this and left `<place>` empty:

```
the folder of a heavy command's run, <place>/owlery-heavy-75137-anqiXi, was removed: the process 75137 that made it no longer runs
```

The breaks of the removal, each condition of H3 dropped in turn and each part of S9 and S10, at `05814a610`. `<out>` is a folder of the run's own. In their order: the maker's check dropped; the folder's; the owner's; the file's; the file asked of the second form too; the file asked of a check's run's folder and not of a heavy command's; a running command read as ended; an unknown text read as ended; the check that `command` is a file; an unread file read as ended; an id with no newline taken; the name's start left open; its end; a name of one cut removal alone; an id with a leading zero; no rename; `none` written back for the check's run's folder alone; for both; no name given back; a folder another took told as a failure; the wrong word for the second form; `stat` for `lstat`.

```
agentic mutate apps/desktop/src/daemon/gate-folders-left.ts --replace <22 pairs, in the order above> --tests "node scripts/test-in-electron.mjs test/gate-folders-left.test.ts --bail 1" --cwd apps/desktop --out <out>
agentic mutate: 22 mutants, 22 red, 0 SURVIVED, 0 with no verdict (344.0s)
```

The breaks of the maker's side, at the same commit: `none` not written at the making; the file not emptied; not removed where it cannot be emptied; the id's newline left out; `none` not written after a failed removal; written for a check's run's folder too; written to the first name while the folder stands under the other; the fallback name dropped; the name not given back; and two calls at once not shared.

```
agentic mutate apps/desktop/src/daemon/gate-folder.ts --replace <10 pairs, in the order above> --tests "node scripts/test-in-electron.mjs test/gate-folder.test.ts --bail 1 -t #1759" --cwd apps/desktop --out <out>
agentic mutate: 10 mutants, 9 red, 1 SURVIVED, 0 with no verdict (338.7s)
```

The survivor is the sixth. The case "logs a removal that failed, naming the folder, and gives nothing" held it, and its title kept it out of that run. Its title names the issue since `d79bf5773`, where the same command over that one pair ended in this line:

```
red: the cases failed against the mutation (exit 1) (111.1s)
```

The maker's own rename dropped, at `05814a610`, is red in "goes at the next run where the runner was killed inside its own removal" of `heavy-run-killed.test.ts`.

The seams of `chain-command-own-ends.ts#run`, at `05814a610`: the removal not begun, `starting()` dropped, and `started()` dropped.

```
agentic mutate apps/desktop/src/daemon/chain-command-own-ends.ts --replace <3 pairs, in the order above> --tests "node scripts/test-in-electron.mjs test/heavy-run-killed.test.ts --bail 1" --cwd apps/desktop --out <out>
agentic mutate: 3 mutants, 2 red, 1 SURVIVED, 0 with no verdict (37.7s)
```

The survivor is the second, `starting()` dropped. The case "stands through a later run where the runner was killed between the start of its command and the write of that command's id" was written for it, and at `d79bf5773` the same command over that one pair ended in this line:

```
red: the cases failed against the mutation (exit 1) (28.8s)
```
