# Closing memo: 1798039755-one-daemon-holds-a-run-folder

## Not verified

| Item | Who must answer |
|---|---|
| The built-app test files that read the changed paths and that neither phase ran, the rest of the suite, and the repository-wide checks of the gate | the broad run |

## Not done

- No case mounts a disk that takes no file lock. A disk image of such a kind was not made: the cases take the system's refusal from a named pipe, and the daemon treats each refusal but "held" alike.
- The daemon does not look whether the `daemon.lock` it holds is still the file of that name. A person who deletes the file by hand while a daemon runs lets a second one start, as before this work. Nothing of Owlery's deletes it.
- Electron's lock has a gap of about a millisecond in which two starts both get it (`trail/phases/phase-2.md`). Closing it needs a second lock beside Electron's, which the frame rules out by its choice. The two apps then share one daemon, which the hold of phase 1 keeps.
- A start that asks for Electron's lock in the few milliseconds in which the running app lets it go or ends can be given the lock and never become ready. It then shows no window and each later start is refused, until a person ends it. Probed on 2026-12-24 with Electron alone: 6 of 6 against an app that let the lock go as it heard the open. The start that starts itself again is told by a wait of a second, which this one does not reach. In the same probes a start that asked once it was ready opened its window in each such case, and against a frozen app after about 35 seconds.
- No case waits out Electron's own 20 seconds. The built app's case ends the frozen app while the start waits. The whole wait was run on the built app by a probe on 2026-12-24, 12 times, each with a window after about 21 seconds, the frozen app ended and the same daemon.
- That a packaged app starts itself again was not run, only an app started from a checkout's build.
- No run held a disk with no space left. By what a refused lock left in the probes, the start then finds no running app with the lock and shows its dialog. That was not seen on such a disk.
- A person's start on a folder whose running app was started in the background gets no window and no dialog, only the line on standard error, since `frame/design.md` B3 has that app answer an open with nothing. A start for a test or an agent takes a folder of its own, by the rule in *Measure before building*, so none should hold a person's folder.
