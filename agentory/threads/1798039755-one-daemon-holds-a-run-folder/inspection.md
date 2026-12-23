# Inspection: 1798039755-one-daemon-holds-a-run-folder

The re-runs were made in a clone at `4b7690f7c`, in `apps/desktop`. `<run>` is `node scripts/test-in-electron.mjs`. Each start of the app was in the background, on a folder of its own.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| Beside a frozen app the second one is given the lock and opens its window after about 35 seconds, with the same daemon | `docs/architecture.md:86`, `gaps.md` *Not done* | A probe: the clone's built app under SIGSTOP and a second start on its folder, twice. On Electron alone, a first app with a busy main thread, once | Holds: the window came after 35.6 and 35.7 s, with the same daemon and the lock in the second's hands. A third start was then refused and ended. With the busy main thread the lock came after 35.3 s and the window loaded |
| Letting the start's network process connect first makes the wait about 20 seconds, and writes into the running app's folder before the lock | `gaps.md` *Not done*, `apps/desktop/src/main/main.ts:268` | A probe on Electron alone beside a frozen app: a wait of a second before the lock, once as it is and once with a session made there | Holds for the two ways run: the lock came after 20.0 s in both. The first had written into a cache of the folder by then, and the second had made a session's storage there too. The third way was not run |
| A refused start leaves the running app's files as they are | `apps/desktop/src/main/main.ts:268` | A probe: three refused starts of the built app with no debugging port, with each file's inode, size and time compared | Holds: no file changed |
| A start during the wait of "Quit Owlery Completely…" closes and does not start again by itself | `changelog.md:15`, `docs/architecture.md:86` | A probe: a stand-in daemon that takes 3 s to stop, and a start made after the quit's signal | Holds: the start ended after 284 ms and the quitting app after 3.1 s |
| The cases of the six changed files pass, the two that are given the lock late (B7, B8) among them | `apps/desktop/test/single-instance-app.test.ts:157` | `<run>` with the six files | Holds: 95 passed. B8 ends the frozen app 4 s after the start and does not see that the start has reached it. On a machine slower than that it would still pass, and hold less. B7's case stands on the open itself and holds the same fact |
| Those two cases are red where the app asks for the lock before Electron is ready | `apps/desktop/src/main/main.ts:268` | `<run> test/single-instance-app.test.ts` with the ask moved above `whenReady` | Holds: both red, and B1's case with them |
| The daemon's refusal, the lock asked for again after a failed update, and the guard on an open heard at the quit are red under a break | `trail/phases/phase-1.md`, `trail/phases/phase-2.md` | `<run> test/run-folder-hold-app.test.ts test/single-instance-app.test.ts test/single-instance.test.ts` with each of the three out | Holds: 7 cases red, A1 at 50 and 100 ms, A2, A5, B7 twice on the module, and B11 |
| The hold's flag, and the refusal the app notes, are red under a break | `trail/phases/phase-1.md` | `<run> test/run-folder-hold.test.ts test/daemon-client.test.ts` with `O_EXLOCK` as 0 and `refused = true` out | Holds: 6 cases red, 3 of the hold and 3 of `ensureDaemon` |
| The half of the case that starts two built daemons on one folder is gone, and its fact stays | `frame/design.md` *Removes* | Read of `apps/desktop/test/daemon-restart.test.ts`, and a search of `docs`, both READMEs and `apps/desktop/src` for a second app or a second daemon, a sample of wordings | Holds: a stand-in of an earlier build takes its place, and no sentence found states the old behaviour |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #1271: two starts at the same moment end with one daemon, to which both attach | `apps/desktop/src/daemon/main.ts:56`, `apps/desktop/src/main/daemon-client.ts#ensureDaemon` | holds |
| #1271: a daemon that refused leaves no socket, launcher or `daemon.json` | `apps/desktop/src/daemon/main.ts:56`, taken before any of them is written, and case A2 | holds |
| #1271: the case holds both starts at once on one run folder | `apps/desktop/test/run-folder-hold-app.test.ts`, A1 | holds |
| #1271: the load's replacement of a daemon of another build is weighed with it | `apps/desktop/src/main/daemon-client.ts#daemonForLoad`, unchanged, since an app of a build before the lock can still run beside this one | holds |
| #1084: a second open brings the running app's window forward and starts nothing else | `apps/desktop/src/main/single-instance.ts#singleInstance`, `apps/desktop/src/main/main.ts:269` | holds on the module and on the built app in the background. That the window comes to the front of the screen is Q1's, on its default |
| The two reasons of the verdict at `daa11a2bd`: the start beside a frozen app, and the open near a quit | `docs/architecture.md:86`, `docs/architecture.ko.md:86`, `changelog.md:15`, `changelog.md:16` | both settled, by the first and the fourth row of *Claims re-run* |

## Notes

No note.

```aicd
target: daa11a2bd6e51f143bf207612aa1be61b448fbd1 against e3f1529eca830dca60802f87f2efa1a80c350fe6
Verdict: withheld reason: (1) `docs/architecture.md:86`, `docs/architecture.ko.md:86` and `changelog.md:16` say that the app opened beside a frozen one starts whole or opens in its place, by the crafter's claim at `trail/phases/phase-2.md:9`, but at HEAD Electron kills the frozen app after 20 s and the second one holds the lock, never becomes ready and makes no window, so each later open is refused too; (2) `changelog.md:15` says that an Owlery opened while another is quitting starts as usual, but during "Quit Owlery Completely…" the app keeps the lock until the daemon has stopped (`apps/desktop/src/main/daemon-control.ts:61`), so the one opened then ends and none is left
```

```aicd
target: 4b7690f7ce10e34c32b075451116ed2f4f17810f against 128e9b1f60288f0e7651677a38e71239ee5bc310
Verdict: cleared
```
