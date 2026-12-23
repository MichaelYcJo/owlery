# Phase 2: 1798039755-one-daemon-holds-a-run-folder

## What this phase found

The frame's *Scope* item 3, H4 and B1 to B7 are built as stated. The build found four facts of Electron's lock that the frame does not name, and one ground of a `chosen` row that does not hold in every case. Each stands on a probe of Electron alone, with apps that open no window, run on 2026-12-24.

Gaps of the frame, for the proofer and the framer:

- **A running app that is frozen is killed by a second open.** Where the running app's main process answered nothing for 20 seconds, Electron's lock ended it with SIGKILL and gave the second app the lock, which then started whole (20,011 ms in the probe, with the first app under SIGSTOP). Nothing in Electron's interface turns this off. It touches the app of that folder alone, and the daemon is a process apart. The build keeps it and says so in both editions of `docs/architecture.md` and in `changelog.md`.

  2026-12-24, after the inspection: "which then started whole" does not hold. The second app got the lock and never became ready, so it made no window. It now starts itself again (`apps/desktop/src/main/single-instance.ts#startsAgain`), and that start opened its window.

  2026-12-24, later: the app no longer starts itself again, and `startsAgain` is gone. The second app asks for the lock once Electron is ready, and opens its window itself, after about 35 seconds beside a frozen app (`apps/desktop/src/main/main.ts`).
- **Two starts about a millisecond apart both get the lock.** With two apps held to a common moment, 6 of 6 pairs 1 ms apart both got it, and none of the pairs at 0, 2, 4, 8, 16 and 30 ms did, 6 pairs each. The first one's lock stands before its socket answers. Phase 1's hold still leaves one daemon. The rule in both editions states it, since its title is wider than that.
- **The row "Electron's single-instance lock, taken at the start and let go when the app begins to quit" says that nothing in the app takes a quit back.** A restart into an update can fail after Electron's `before-quit-for-update`: `apps/desktop/src/main/update.ts` then answers `installFailed` and the app goes on. Without its lock, a second open would run beside it. `apps/desktop/src/main/single-instance.ts#singleInstance` asks for the lock again there (`stays`), and a close of the window hides it again. The rule in both editions has the sentence.
- **A user data folder nothing can be written into gives no lock.** Such a start exits with 0 and its line on the standard error, and shows no window. A person who opens it from the Finder sees nothing. The app could not keep a run folder there before either.

How the app starts again, and why the second start is not refused while the first ends: `apps/desktop/src` holds one path on which the app starts itself again, the restart into an update, through Electron's updater. No code calls `app.relaunch`. "Restart Daemon…" and a daemon replaced by a newer build end the daemon alone, and the app and its lock stand. The lock is let go at `before-quit` and at `before-quit-for-update`. `apps/desktop/test/single-instance-app.test.ts` (B7) holds an app at `will-quit` and starts the next one whole beside it. The update's own path on a signed build is Q2's.

Why no case reaches another app: the lock stands in the user data folder, and every start of `apps/desktop/test/built-app.ts` and of `package:verify` names a folder of its own with `--user-data-dir`. The B1 case starts a second app on another folder and reads that the first was told nothing. No case starts the app without `OWLERY_BACKGROUND=1`, and no command of this phase did.

An open hands over `background` and nothing else, as H4 states. The app takes no file or address to open.

Choices taken from the rows `left to the build` of `frame/plan.md` *Alternatives considered*:

- What stops the rest of `main.ts`: `app.exit(0)` right after the lock was not given. Before the app is ready it ends the process at that line, as the probe showed.
- The line the second app writes to its standard error: `apps/desktop/src/main/single-instance.ts#refusedSays`.
- The layers: `single-instance.test.ts` is `logic`, and `single-instance-app.test.ts` is `app`.
- Other places that a second app makes false: a search of `apps/desktop/src`, `docs`, `README.md` and `README.ko.md` for "another app", "second app", "app of an earlier build", "pnpm start" and their Korean found `docs/architecture.md` *What a session survives* and `daemonForLoad`, which stay true for an app of an earlier build. The search is a sample of wordings.

`apps/desktop/test/built-app-user-data.test.ts` takes 63 s, since two of its stops wait out their 30 s. It takes as long with `apps/desktop/src` as `29e011657` holds it, so this work did not cause it.

Each new case is seen red under a break of the unit it holds. The logic cases, against `src/main/single-instance.ts` with another reading of `background`, each of the two background guards out, the wait for the start out, the guard of the quit out, no new window, always a new window, each of the two releases out, each half of the guard of `stays` out, no second ask for the lock, a fixed `background`, and no activation. `<breaks>` is those `--replace` pairs:

```
agentic mutate apps/desktop/src/main/single-instance.ts --timeout 1500 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --project logic test/single-instance.test.ts'" <breaks>
agentic mutate: 14 mutants, 14 red, 0 SURVIVED, 0 with no verdict (14.2s)
```

The seams in `src/main/main.ts`, against a refused app that goes on, no ask for the lock, no release at `before-quit` (which reds B7), another exit code, and one lock for every folder (which reds the start beside the first in B1's case):

```
agentic mutate apps/desktop/src/main/main.ts --timeout 1500 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --project app test/single-instance-app.test.ts'" <breaks>
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (199.1s)
```

No case holds three seams of `main.ts`: the window that `singleInstance` is given to show or make, since an app in the background shows none (Q1), the listener of `before-quit-for-update`, which only a signed build sets (Q2), and the call of `stays` after a failed restart. The B5 case went red under none of the breaks above: a killed app's lock is Electron's to clear, and the case holds that a later Electron still does.
