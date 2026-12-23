# Closing memo: 1798039755-one-daemon-holds-a-run-folder

## Not verified

| Item | Who must answer |
|---|---|
| closed The built-app test files that read the changed paths and that neither phase ran, the rest of the suite, and the repository-wide checks of the gate | recorded in `trail/gate.md`: the broad run passed at `4b7690f7c` |

## Not done

- No case mounts a disk that takes no file lock. A disk image of such a kind was not made: the cases take the system's refusal from a named pipe, and the daemon treats each refusal but "held" alike.
- The daemon does not look whether the `daemon.lock` it holds is still the file of that name. A person who deletes the file by hand while a daemon runs lets a second one start, as before this work. Nothing of Owlery's deletes it.
- Electron's lock has a gap of about a millisecond in which two starts both get it (`trail/phases/phase-2.md`). Closing it needs a second lock beside Electron's, which the frame rules out by its choice. The two apps then share one daemon, which the hold of phase 1 keeps.
- No case waits out Electron's own wait for a frozen app, about 35 seconds. The built app's case ends the frozen app while the start waits. The whole wait was run on the built app by a probe on 2026-12-24, 11 times, each with a window, the frozen app ended and the same daemon. The wait is 20 seconds, begun anew after 15 when the start's network process ends. Letting that process connect first made the wait about 20 seconds, in 14 of 14 runs, and was not taken: each of the three ways tried wrote into the running app's folder before the lock.
- No run held a disk with no space left. By what a refused lock left in the probes, the start then finds no running app with the lock and shows its dialog. That was not seen on such a disk.
- A person's start on a folder whose running app was started in the background gets no window and no dialog, only the line on standard error, since `frame/design.md` B3 has that app answer an open with nothing. A start for a test or an agent takes a folder of its own, by the rule in *Measure before building*, so none should hold a person's folder.
