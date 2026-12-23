# Inspection: 1798039755-one-daemon-holds-a-run-folder

The re-runs were made in a clone at the audited commit, in `apps/desktop`. `<run>` is `node scripts/test-in-electron.mjs`. Each start of the app was in the background, on a folder of its own.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| A running app that answers nothing for 20 seconds is killed, and the second app "then started whole" | `trail/phases/phase-2.md:9` | A probe: the clone's built app under SIGSTOP, a second start on its folder, and the second's page list and main process read for 45 s | Does not hold. The first was killed after 20.3 s. The second got the lock and never became ready: after 45 s `app.isReady()` was false and it had no window. The daemon lived on. A third start was refused the lock after 286 ms and ended, and no window came. The suite's own harness gave "the app opened no window" too |
| The same, on Electron alone | `trail/phases/phase-2.md:9` | A probe app that takes the lock and makes a hidden window once ready: the first under SIGSTOP in three runs, and with a busy main thread in one | Does not hold. In each run the second got the lock after about 20 s, and was not ready 15 s later. A start whose main thread was only blocked for 20 s, with no other app, became ready at once after it |
| The hold: a broken lock flag and a refusal the app does not note are red | `trail/phases/phase-1.md` | `<run> test/run-folder-hold.test.ts test/daemon-client.test.ts test/single-instance.test.ts test/single-instance-app.test.ts` with `O_EXLOCK` as 0, `refused = true` out, and the release out of `quits` | Holds: 9 cases red, 3 of the hold, 3 of `ensureDaemon`, 2 of the module and B7 on the built app |
| The seams of `main.ts` in the daemon and in the app are red under a break | `trail/phases/phase-1.md`, `trail/phases/phase-2.md` | `<run> test/run-folder-hold-app.test.ts test/single-instance-app.test.ts` with the daemon's refusal out, `if (refused) return;` out, and `instance.stays()` out | Holds: 6 cases red, A1 at 0 and 50 ms, A2, A5, B10 on a folder that cannot be written, and B11 |
| macOS opens or refuses a connection to a stopped listener with a full queue at once | `apps/desktop/src/main/single-instance.ts:120` | A probe: a listener with a queue of 5 under SIGSTOP, 14 connections | Holds: 5 opened and 9 were refused, each within 2 ms |
| The half of the case that starts two built daemons on one folder is gone, and its fact stays | `frame/design.md` *Removes* | Read of `apps/desktop/test/daemon-restart.test.ts`, and a search of `docs`, both READMEs, `apps/desktop/src` and `scripts` for a second app or a second daemon, a sample of wordings | Holds: a stand-in of an earlier build takes its place, and no sentence found states the old behaviour |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #1271: two starts at the same moment end with one daemon, to which both attach | `apps/desktop/src/daemon/main.ts:56`, `apps/desktop/src/main/daemon-client.ts#ensureDaemon` | holds |
| #1271: a daemon that refused leaves no socket, launcher or `daemon.json` | `apps/desktop/src/daemon/main.ts:56`, taken before any of them is written, and case A2 | holds |
| #1271: the case holds both starts at once on one run folder | `apps/desktop/test/run-folder-hold-app.test.ts`, A1 | holds |
| #1271: the load's replacement of a daemon of another build is weighed with it | `apps/desktop/src/main/daemon-client.ts#daemonForLoad`, unchanged, since an app of a build before the lock can still run beside this one | holds |
| #1084: a second open brings the running app's window forward and starts nothing else | `apps/desktop/src/main/single-instance.ts`, `apps/desktop/src/main/main.ts:76` | holds on the module and on the built app in the background. That the window comes to the front of the screen is Q1's, on its default |
| The release note: "An Owlery you open while another is quitting starts as usual." | `changelog.md:15`, `apps/desktop/src/main/daemon-control.ts:61` | does not hold for "Quit Owlery Completely…". The app keeps its lock until the daemon has stopped, for which it waits up to 5 seconds. With a stand-in daemon that took 3 s to stop, a start made after the quit's signal ended after 228 ms, the quitting app ended after 3.2 s, and no Owlery was left |
| The release note: "An Owlery that is frozen is replaced." | `changelog.md:16` | does not hold: the first row of *Claims re-run* |
| The rule: "Electron kills it and the second app starts whole" | `docs/architecture.md:86`, `docs/architecture.ko.md:86` | does not hold: the first row of *Claims re-run* |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `user-flow.md`, the step "The frozen one is ended, and the one you opened goes on", which leads to "The window opens" | No window opens there |
| `frame/design.md` B8, "the second starts whole" | It holds the lock and makes no window |
| `pr.md`, "An app that begins to quit lets its lock go first, so one opened meanwhile starts as usual" | Not while "Quit Owlery Completely…" stops the daemon |
| `pr.md`, "An Owlery that answers nothing for 20 seconds is ended by the second one that opens" | It is, and the second one then shows no window |

```aicd
target: daa11a2bd6e51f143bf207612aa1be61b448fbd1 against e3f1529eca830dca60802f87f2efa1a80c350fe6
Verdict: withheld reason: (1) `docs/architecture.md:86`, `docs/architecture.ko.md:86` and `changelog.md:16` say that the app opened beside a frozen one starts whole or opens in its place, by the crafter's claim at `trail/phases/phase-2.md:9`, but at HEAD Electron kills the frozen app after 20 s and the second one holds the lock, never becomes ready and makes no window, so each later open is refused too; (2) `changelog.md:15` says that an Owlery opened while another is quitting starts as usual, but during "Quit Owlery Completely…" the app keeps the lock until the daemon has stopped (`apps/desktop/src/main/daemon-control.ts:61`), so the one opened then ends and none is left
```
