# Phase 2: 1798752124-the-window-says-what-is-so-now

## What this phase found

**Departures from the frame, each with its ground.**

- R1's search missed two sentences that stood on the same fact, both of which told the person to quit Owlery and open it again "since a window asks for the daemon once, at its load": the rule "One daemon holds a run folder, and a second one refuses to start there." of `docs/architecture.md`, with its Korean twin, and the sentence of `apps/desktop/src/main/held-daemon.ts#silentSays`. Both now say that Owlery connects by itself once the process answers. S9 holds: the status line keeps the sentence the failed start was told with, and only its words differ from the base's.
- R1's row for `renderer.ts` stands as the frame has it. The head comment of `apps/desktop/src/main/daemon-control.ts` was rewritten and names the look beside the load. "The window's request for the daemon. It rejects with" stands.
- The first row of `## Rule changes` stands in `docs/architecture.md` after "A person stops the daemon from the app's menu", with its check line and its twin. It says beside what the row states that a window whose sentence named a process is told once that process has ended (S11).
- S7's built-app case stands in a file of its own, `apps/desktop/test/window-without-daemon-app.test.ts`, and not beside those of `held-daemon-app.test.ts` as S7 and the phase's *Verified by* cell have it: with it that file took 112 s of the built-app layer's budget of 100 s. The case also proves S11, for which the frame asks a `logic` case alone.
- `silentBehindDialog` moved from `apps/desktop/src/renderer/view/removal.ts` to `apps/desktop/src/shared/daemon-held.ts`, since the main process now says the same words for S10. `removal.ts` hands it on, so its readers import it as before.

**Gaps of the frame filled.** H1 is the document each was judged against.

- H1 says the ask reads `daemon.json` and whether the process exists. It also reads the id in `daemon.lock`, without asking for the lock, where the process the sentence named has ended. S11 asks for "none takes its place", and a daemon writes that id at the begin of its start and its `daemon.json` last.
- H1 answers null while a complete quit is under way. The look answers null while a restart is under way too, since a page that connected then would connect to the daemon that is about to stop.
- H1 says "never rejected". No read of the ask throws: a file that cannot be read, or that is no daemon's, reads as none.
- S10 does not say what the page reads where the daemon did not hear the quit, whose answer is a dialog's offer and no sentence. The page is told the words the status line has for that answer behind a closed dialog.
- A page that was told the end of a process, and one whose process has no known id, is told nothing more until a daemon answers.

**Choices the frame left to the build.**

- The page looks once a second (`apps/desktop/src/renderer/connect.ts#LOOK_MS`), so S7's and S10's 5 seconds hold four looks. The look ends at the daemon's `ready`.
- An address that refused is tried again after 30 seconds (`SAME_ADDRESS_MS`), and one that took the connection and closed it at the next look. A daemon closes a connection whose `hello` it did not read within its own limit, which one that was stopped for longer does as it goes on.
- S11's sentence reads "Owlery's background process, process N, has ended. Quit Owlery and open it again to start a new one."

**What the look decides by, beside what the step after it decides by.**

| The look reads | The next step decides by |
|---|---|
| that the process `daemon.json` names exists | the page's own connection to its address: a process that exists and is no daemon leaves the page looking |
| the address and token against those of the connection that waits | the same two values, so a daemon that took the folder since gets its own connection |
| that the connection opened | the daemon's `ready`, before which nothing of the window uses the connection |
| whether the daemon is of another build, as the connection is opened | the same value: the daemon's process, and so its build, does not change under one connection |

**What the next phases need.** `renderer.ts` lost the function `connect` and gained one import and its call as the last statement; nothing else of the file moved. Phase 8 (S37) finds the load after a close in `apps/desktop/src/renderer/connect.ts#loadsAtClose`, which calls `load` of the world `renderer.ts` hands it.

**Mutation claims.** Each unit was broken at the commits of this phase, and the cases turned red. In `daemon-look.ts` and `daemon-control.ts` the first batch left three breaks unnoticed: two conditions nothing reaches, which are removed, and one that the first of them hid. The second batch of each is over what stands, and its block gives the last verdict it printed, both breaks being red. Every command ran in `apps/desktop`.

```
agentic mutate src/renderer/connect.ts --replace <10 pairs> --tests "node scripts/test-in-electron.mjs --project logic --bail 1 test/connect.test.ts"
agentic mutate: 10 mutants, 10 red, 0 SURVIVED, 0 with no verdict (30.0s)
```

```
agentic mutate src/main/daemon-look.ts --replace <11 pairs> --tests "node scripts/test-in-electron.mjs --project logic --bail 1 test/daemon-look.test.ts"
agentic mutate: 11 mutants, 9 red, 2 SURVIVED, 0 with no verdict (28.0s)
```

```
agentic mutate src/main/daemon-look.ts --replace <2 pairs> --tests "node scripts/test-in-electron.mjs --project logic --bail 1 test/daemon-look.test.ts"
mutant 2: red (exit 1, 2.0s)
```

```
agentic mutate src/main/daemon-control.ts --replace <4 pairs> --tests "node scripts/test-in-electron.mjs --project logic --bail 1 test/daemon-control.test.ts test/daemon-look.test.ts"
agentic mutate: 4 mutants, 3 red, 1 SURVIVED, 0 with no verdict (10.0s)
```

```
agentic mutate src/main/daemon-control.ts --replace <2 pairs> --tests "node scripts/test-in-electron.mjs --project logic --bail 1 test/daemon-control.test.ts test/daemon-look.test.ts"
mutant 2: red (exit 1, 1.7s)
```

The two seams of `src/main/main.ts`, the channel that answers the look and the load that hands its failure on, were broken against the built-app case.

```
agentic mutate src/main/main.ts --replace "=> look.again());" "=> null);" --replace "return look.failed(error);" "return { error: … };" --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs --project app --bail 1 test/window-without-daemon-app.test.ts"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (260.1s)
```


**What ran.** Every run stands on this branch without a later base.

- The 32 `logic` files that read the change (`node scripts/tests-reading.mjs` over the changed files), at the phase's last commit: 588 cases passed, exit 0.
- `test/window-without-daemon-app.test.ts` slowed (`OWLERY_TEST_SLOW=1`) as the last commit holds it: 1 case passed, exit 0. It is S7, S8, S9 and S11 on the real path: the built app, its own daemon and a signal.
- `test/held-daemon-app.test.ts`, with the new case still in it, at full speed and slowed: 4 cases passed, exit 0, both times. Its one changed line against the base is the sentence of the failed start.
- `test/daemon-restart.test.ts` (S13): 11 cases passed. The run's exit was 1 for a probe of this phase that stood beside it and is removed.
- The 12 files of the layers `process`, `daemon` and `pty` that read the change: 213 cases passed and 5 failed. The five compared the rejection of a stop with a plain error, and the rejection now carries the process's id. They expect that one since, and `test/daemon-client.test.ts`, `test/held-daemon.test.ts` and `test/held-daemon-guards.test.ts` then passed slowed: 57 cases, exit 0.
- `tsc --noEmit` and `node scripts/documents-check.mjs` at the phase's last commit: exit 0.
- Every other built-app file reads `renderer.ts` or `main.ts` and is left to the broad gate.

**The 30 seconds of a refused address were probed.** A page's connections to a closed port ended within 13 ms each up to the 16th, but for two of the first four, and 300 in a row did not end within 180 s, so the page is held back once enough of them failed. The probe's file is removed.


Cases that drive another program:

- `apps/desktop/test/held-daemon-app.test.ts` "is named by the window of an app whose daemon is held as it starts": the read of the status line's whole sentence stands on the failed start's words, shown reached by the wait for a status that opens with them, at line 162, and the read of the holder's id by the `until` after it
- `apps/desktop/test/window-without-daemon-app.test.ts` "connects by itself once the daemon goes on": the notes in the main process and the page, and the read of the sentence, stand on a load whose start failed, shown reached by `app.until(SAYS_SILENT, …)` and, in the later rounds, by the wait of `app.reload(SAYS_SILENT, …)`; the read that `daemon.json` is absent, and each SIGCONT, stand on the daemon stopped, shown reached by `standsStill`, which reads it from `ps`; the read of the status and of what the page sent stands on three looks beside the stopped daemon, a pause that measures time on purpose; the reads of the `hello`s, the programs, the signals and the page's load, and the next SIGSTOP, stand on the page connected with its lists, shown reached by `app.until(…, "the window connected to the daemon that goes on, with its lists")`; the read of the last sentence stands on every daemon of the folder ended, shown reached by the `until` that ends the holder at each poll, since a load can have started one right before it gave up
- `apps/desktop/test/daemon-client.test.ts` "rejects at the end of the wait where the holder never answers", "fails with the process's id where the daemon outlives the wait" and "starts nothing where the stop of a daemon it replaces fails": the read of the rejection stands on the stand-in that holds the folder or answers at its address, shown reached by the waits of `silentHolder` and `standingIn`; the changed lines read the id the rejection names
- `apps/desktop/test/held-daemon.test.ts` "offers no end of one that is stopping already" and "offers no end of one that heard the ask": the stop stands on a daemon that holds the folder, shown reached by the wait of `heldDaemon`; the changed lines read the id the rejection names
- `apps/desktop/test/held-daemon-guards.test.ts` "sends the one the person read of SIGKILL" and "signals nobody where the daemon began its stop since the offer": the end stands on a daemon that holds the folder, shown reached by the wait of `heldDaemon`; the changed lines read the id the rejection names
- none in `apps/desktop/test/connect.test.ts`: the page's connection with the main process, the socket and the clock stood in for; `apps/desktop/test/daemon-look.test.ts`: a folder the case writes and processes stood in for; `apps/desktop/test/fixtures/stopped-at-start.cjs`: a preload of the daemon that sends its own process SIGSTOP, read with the case it serves
