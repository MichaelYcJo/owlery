# Phase 1: 1798039755-one-daemon-holds-a-run-folder

## What this phase found

The frame held. The `chosen` rows of phase 1 and H1 to H3 are built as stated, but for one sentence of the documents.

Departure from the text of `frame/design.md` `## Rule changes`, in both editions of `docs/architecture.md`, for the proofer: a holder that does not answer is named to the person "with its process id where `daemon.lock` holds one". The frame's sentence gave the id in every case, and H2 says that the file may give none.

`daemon.lock` is none of the files that `apps/desktop/src/daemon/state-file.ts` keeps, and does not belong in the list of them in `docs/architecture.md`, "The daemon keeps each file named here aside where it cannot read it at its start". That rule is for a file the daemon reads back at its start and rewrites whole. No start reads `daemon.lock` for a value: the lock decides, whatever the bytes are, and the holder writes its own id over them. The file holds nothing of a person's. To keep it aside would be wrong, since a rename or a removal would let two daemons hold two files of one name (H2).

What keeps no start out, each shown by a case:

- A killed holder whose child lives: `apps/desktop/test/run-folder-hold.test.ts` with a child process, and `apps/desktop/test/run-folder-hold-app.test.ts` with a pane's process that ignores the hangup of its terminal, under the built app.
- A `daemon.lock` an earlier run left, with the id of a living process, a longer text or nothing: `run-folder-hold.test.ts`.
- A holder that is stopping: `apps/desktop/test/daemon-client.test.ts` (A6). The same file holds that a `daemon.json` left with a port at which another program listens and answers nothing does not hold the start up. The app asks the daemon the file names again whenever the file changes, beside its own starts.

What keeps a start out, and tells the person what to do:

- A disk that takes no file lock, a `daemon.lock` that is a folder, and one the user may not write. The daemon ends with 1, and the window shows the system's reason, that the folder has to stand on a disk that takes file locks, and that the file has to be one the person can write. The cases stand a named pipe in for the disk: macOS refuses the lock on it with ENOTSUP. No case mounts such a disk, and the code a real one gives was not read. The daemon treats every code but EAGAIN the same way, so the result does not depend on it.
- A holder that never answers (A7). The window says to quit Owlery and open it again, and if that does not help, to end the process by its id in Activity Monitor, or to restart the Mac where the file gives no id.

Choices taken from the rows `left to the build` of `frame/plan.md` *Alternatives considered*:

- How often a refused daemon is started again: 500 ms after the refused one ended, one at a time. Each refused start leaves one line in `daemon.log`.
- The words of the refused daemon's line and of A7's message: `apps/desktop/src/daemon/run-folder-hold.ts#heldSays` and `apps/desktop/src/main/daemon-client.ts#silentSays`.
- The layers: the hold's cases are `process`, since they start a holder, and the built daemon's are `app`.
- Other places that state that two daemons can run on a folder: a search of `apps`, `docs`, `README.md` and `README.ko.md` for "two daemons", "second daemon", "another daemon" and "another app" found none that this phase makes false. The search is a sample of wordings. The sentences on a second app of an earlier build, in `docs/architecture.md` *What a session survives* and at `daemonForLoad`, stay true (A9), and phase 2 may read them again.

Where the last daemon the app started took the folder from a holder that ended and then does not answer, the message is today's "the daemon did not start" and not A7's, because the silent holder is the app's own daemon. The frame names no such case. The proofer reads this choice.

For phase 2: `ensureDaemon` hands its daemon the process's own environment, so a case that calls it in the suite's process sets `SHELL` to a stand-in first, as `run-folder-hold-app.test.ts` does.

Each new case that failed under a break of the unit it names is seen red below. `<S>` is a scratch folder, `<run>` is `node scripts/test-in-electron.mjs` in `apps/desktop`, and `<breaks>` is the `--replace` pairs the sentence above the block names.

The hold, against the lock's flag taken out, the old text left in the file, a half-written id, an id of zero and the hold turned off on macOS. The second and the fourth of the seven mutants, the refusal's code and the file's mode, ran out of time there, and are in the block after it with a descriptor handed to a child:

```
agentic mutate apps/desktop/src/daemon/run-folder-hold.ts --tests "<run> --project process test/run-folder-hold.test.ts --bail 1" <breaks>
agentic mutate: 7 mutants, 5 red, 0 SURVIVED, 2 with no verdict (925.2s)
```

The first of these three, the refusal's code read as any code, hung at a read of the named pipe and was ended by hand, so its red proves nothing. The block after gives the same break without that read:

```
agentic mutate apps/desktop/src/daemon/run-folder-hold.ts --timeout 1500 --tests "<run> --project process test/run-folder-hold.test.ts" <breaks>
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (1135.2s)
```

```
agentic mutate apps/desktop/src/daemon/run-folder-hold.ts --timeout 1500 --tests "<run> --project process test/run-folder-hold.test.ts" <breaks>
red: the cases failed against the mutation (exit 1) (4.2s)
```

The killed holder whose child lives, against a holder that hands its descriptor to the child:

```
agentic mutate apps/desktop/test/fixtures/run-folder-holder.cjs --timeout 1500 --tests "<run> --project process test/run-folder-hold.test.ts" <breaks>
red: the cases failed against the mutation (exit 1) (3.8s)
```

`ensureDaemon`, against one second for each ask, a refusal not noted, no second start, no ask after another end, the message where the app's own daemon is the holder, no message of A7, one ask kept whatever `daemon.json` says, and another exit code:

```
agentic mutate apps/desktop/src/main/daemon-client.ts --tests "<run> --project process test/daemon-client.test.ts --bail 1" <breaks>
agentic mutate: 8 mutants, 8 red, 0 SURVIVED, 0 with no verdict (282.8s)
```

The two breaks of the end of the wait, again after its code was rewritten:

```
agentic mutate apps/desktop/src/main/daemon-client.ts --timeout 1500 --tests "<run> --project process test/daemon-client.test.ts" <breaks>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (61.1s)
```

The seam in `main.ts`, against a daemon that goes on where it is refused (A1 at gaps of 0 and 50 ms, A2, A5), a write before the hold, another exit code, a descriptor handed to a child (A3 under the built app), and the ask of the standing daemon taken out, which reds the case of `apps/desktop/test/daemon-restart.test.ts` the frame's `## Removes` names. The write before the hold survived, since it wrote the same bytes in place. A2 then took each file's time of writing, and the second block shows it red:

```
agentic mutate apps/desktop/src/daemon/main.ts --timeout 1500 --tests "<run> --project app test/run-folder-hold-app.test.ts test/daemon-restart.test.ts -t <the cases named>" <breaks>
agentic mutate: 5 mutants, 4 red, 1 SURVIVED, 0 with no verdict (186.2s)
```

```
agentic mutate apps/desktop/src/daemon/main.ts --timeout 1500 --tests "<run> --project app test/run-folder-hold-app.test.ts" <breaks>
red: the cases failed against the mutation (exit 1) (12.8s)
```

The built daemon on a file that takes no lock (A4), against a daemon that goes on without the hold:

```
agentic mutate apps/desktop/src/daemon/run-folder-hold.ts --timeout 1500 --tests "<run> --project app test/run-folder-hold-app.test.ts" <breaks>
red: the cases failed against the mutation (exit 1) (42.7s)
```

A1's cases at gaps of 100 and 150 ms went red under none of these breaks: at such a gap the first daemon may answer before the second start asks, and then no second one starts.

`node apps/desktop/scripts/tests-reading.mjs` prints nearly every built-app file for the changed paths, since each starts the built daemon. This phase ran the files of the other four layers it prints and the built-app files that start, stop, replace or restart a daemon. The rest are the broad run's.
