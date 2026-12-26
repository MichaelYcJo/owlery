# Phase 3: 1798182935-what-happens-with-no-window-is-notified

## What this phase found

**The run by hand.** The built `notices.js`, started through the program of a checkout with the switch, without `OWLERY_BACKGROUND`, and handed two notices. macOS refused both and showed nothing, and raised no question. The process ended itself after 0.39 s, no process of it stayed, and the text `$(touch …)` in a body ran nothing. `<electron>` is the checkout's Electron program, `<app>` a folder with the build and `<scratch>` the builder's scratch directory. The reason macOS gives is in the system's language:

```
env -u ELECTRON_RUN_AS_NODE -u OWLERY_BACKGROUND <electron> <app> --owlery-notices --user-data-dir=<scratch>/run/notices < <scratch>/in.json
failed owlery:0:2:work-item/2 작업을 완료할 수 없습니다.(UNErrorDomain 오류 1.)
```

**The merge of the base.** It resolved `daemon-clients.ts#ClientsSubject.busy` and `checkIdle` by hand: a session that waits for the machine keeps the daemon, beside this work's wait for the program that shows notices. `apps/desktop/test/disk-hold.test.ts` holds the first and `apps/desktop/test/daemon-notices-run.test.ts` the second, and both passed in one run with the phase's own files, after which a comment alone changed.

**Choices taken from the rows `left to the build` of `frame/plan.md` *Alternatives considered*.**

- `main.js` gives the way at its first statement: a start whose arguments hold `--owlery-notices` loads `notices.js`, and the function that waits for Electron returns at once in it, so no lock, window or daemon is made. The command names `--user-data-dir=<run folder>/notices`, the folder of its own that P2 asks for.
- The main process holds what was clicked until the page takes it (`apps/desktop/src/main/notice-click.ts`). It tells the page that a click waits, and the page also asks once it has the daemon's lists. So a click that starts the app, and one that comes while the page loads, wait for the lists. A click is taken once, and the last one counts.
- `apps/desktop/src/main/notice-main.ts` is the script built as `notices.js`. It hands Electron to `notice-process.ts`, which the frame names alone, so that the cases of the latter run without the app.

**Gaps of the frame filled.**

- H4 gives no limit of the process's own. It ends itself 12 s after its start where macOS never answers or its input never ends, and 1 s later where nobody takes its answers. The daemon's 15 s then ends only a process that stands still. The proofer reads it in `apps/desktop/src/main/notice-process.ts#showNotices`. Judged against P3 and N11.
- P3 has the app open once the process ends. macOS hands an open to the process that runs, so the process opens the app at once, beside itself, and does not make the person wait for macOS's answers. A process of a checkout opens nothing, since no person opens a checkout by its bundle.
- C2 needs the notifications that stood before the app started. The app asks for them at each load of its page, not at its start alone, since the daemon may show some while the app runs with no window connected.
- `docs/product.md` *The inspection* said, with its Korean twin, that a failure a window finds as it connects raises no notification. N9 made that false for a failure the daemon hands the window, so both say now that a failure told before the window connects raises none. `## Rule changes` holds no item for it.
- The two items on `check:` lines in `frame/design.md` `## Rule changes` name `apps/desktop/test/notice-process-app.test.ts` too, which holds P2, P6 and C1 to C4 in the built app.

**Limits the design leaves.**

- A click on one of Owlery's notifications while the process that shows notices runs opens Owlery and not the work item, since macOS hands that click to the process. It runs for less than a second where macOS answers, and for 12 s at most.
- A notification the daemon shows after the page loaded and before its window counts as connected is not heard by the running app until its page loads again. A click on it then brings the app forward alone.
- No case holds that `main.ts` asks for the notifications that stand, since the ask raises macOS's question. The case of the background start holds that it does not ask there, and Q1's second run, with Owlery opened from the Dock before the click, shows the ask.

**The breaks.** Each was seen red. The first batch left the ninth and the tenth break unseen, each alone, because one case took both ways a person reaches the process. The case is one for each way now, and the second batch breaks them again. The first batch's break of the limit named an unknown variable, and the last command breaks the limit itself:

```
agentic mutate apps/desktop/src/main/notice-process.ts --replace 'given !== undefined || background ||' 'given !== undefined ||' --replace '|| platform !== "darwin")' ')' --replace 'given !== undefined || background' 'background' --replace '...(appDir === null ? [] : [appDir]), ' '' --replace ', `--user-data-dir=${join(runDir, "notices")}`' '' --replace 'if (opened) return;' '' --replace 'if (system.background) {' 'if (false) {' --replace 'if (notices.length === 0) return;' '' --replace 'system.onOpen(open);' '' --replace 'notification.on("click", open);' '' --replace '.replace(/\s+/gu, " ").trim()' '' --replace '(limit = setTimeout(resolve, limitMs))' '(limit = setTimeout(resolve, 100 * LONG))' --replace 'export const MACOS_MS = 12_000;' 'export const MACOS_MS = 15_000;' --replace '(limit = setTimeout(resolve, SAID_MS))' '(limit = setTimeout(resolve, 60_000))' --replace 'system.say(text).catch(() => undefined)' 'system.say(text)' --replace 'return notices.every(' 'return true || notices.every(' --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs --bail 1 test/notice-process.test.ts" --out <scratch>/mut-process
agentic mutate: 16 mutants, 14 red, 2 SURVIVED, 0 with no verdict (99.1s)
```

```
agentic mutate apps/desktop/src/main/notice-process.ts --replace 'system.onOpen(open);' '' --replace 'notification.on("click", open);' '' --replace '(limit = setTimeout(resolve, limitMs))' '(limit = setTimeout(resolve, 1000 * limitMs))' --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs --bail 1 test/notice-process.test.ts" --out <scratch>/mut-process2
agentic mutate: 3 mutants, 2 red, 1 SURVIVED, 0 with no verdict (110.4s)
```

The survivor of the second batch waited 50 s and then ended, inside the case's own limit. The limit taken out whole:

```
agentic mutate apps/desktop/src/main/notice-process.ts --replace '(limit = setTimeout(resolve, limitMs))' '(limit = setTimeout(() => undefined, limitMs))' --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs --bail 1 test/notice-process.test.ts" --out <scratch>/mut-limit2
red: the cases failed against the mutation (exit 1) (63.9s)
```

What a click opens and who is told of it, `apps/desktop/src/main/notice-click.ts`:

```
agentic mutate apps/desktop/src/main/notice-click.ts --replace 'folder === folderMark(runDir)' 'folder !== undefined' --replace 'opensText(readOpens(opens))' 'opens' --replace 'if (stands) tell();' 'tell();' --replace 'if (stands) tell();' '' --replace 'typeof identifier === "string"' 'identifier !== undefined' --replace 'if (!notification.id.startsWith(OURS)) continue;' '' --replace 'waiting = null;
      return' 'return' --replace 'waiting = clickOpens(identifier, runDir);' 'waiting ??= clickOpens(identifier, runDir);' --replace '} catch {' '} finally {' --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs --bail 1 test/notice-click.test.ts" --out <scratch>/mut-click
agentic mutate: 9 mutants, 9 red, 0 SURVIVED, 0 with no verdict (14.3s)
```

The seams of the main process, the page and the script, each seen red in `apps/desktop/test/notice-process-app.test.ts`: the way to `notices.js` and the end of `whenReady` in such a start, the word of a click and its hand to the page, the two ends of a start in the background, the page's ask at `ready` and at the word, and the process's own end:

```
agentic mutate apps/desktop/src/main/main.ts --replace 'if (showsNotices) return;' '' --replace 'if (showsNotices) require(join(__dirname, "notices.js"));' '' --replace 'app.on("ready", (_event, launchInfo) => clicks.launched(launchInfo));' '' --replace 'clicks.windowStands();' '' --replace 'ipcMain.handle(Channel.clickedNotice, (): string | null => clicks.take());' 'ipcMain.handle(Channel.clickedNotice, (): string | null => null);' --replace 'standing: background || ' 'standing: ' --replace 'process.env), background, platform' 'process.env), background: false, platform' --timeout 1800 --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs --bail 1 test/notice-process-app.test.ts" --out <scratch>/mut-main
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (217.8s)
```

```
agentic mutate apps/desktop/src/renderer/renderer.ts --replace '    void openClicked();
  },' '  },' --replace '  if (held.ready) void openClicked();' '' --replace 'if (opens !== null) openNotice(opens);' '' --timeout 1800 --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs --bail 1 test/notice-process-app.test.ts" --out <scratch>/mut-page
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (118.2s)
```

```
agentic mutate apps/desktop/src/main/notice-main.ts --replace 'startsInBackground(process.env)' 'false && startsInBackground(process.env)' --replace 'process.kill(process.pid, "SIGKILL")' 'undefined' --timeout 1800 --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs --bail 1 test/notice-process-app.test.ts" --out <scratch>/mut-nmain
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (49.2s)
```

**The search for each fact the work changed.** The facts are that the page alone raises a notification (R1), that the comparison stands in the window's own folder (R2), and what the build's folder holds:

```
git grep -n -E "page raises|page's notif|raises no notification|raises the notif|which raises" -- apps/desktop/src docs
git grep -n -i -E "notification|notif(y|ies)" -- apps/desktop/src docs/architecture.md docs/product.md docs/roadmap.md docs/design.md
git grep -n -E 'view/notifications|\./notifications"' -- apps docs scripts .github
git grep -n -E "main\.js|chain\.js|preload\.js" -- apps scripts .github docs
```

What they print and the build leaves, beside the rows the frame marks `stands`:

- `docs/architecture.md`, the paragraph on a failed check kept as an event, and its Korean twin: it says what a connected window raises, which stands.
- `docs/product.md` and its Korean twin, on drafts, failing cases, a publish and what comes back: each says which events are told, by whichever tells them.
- `apps/desktop/src/renderer/view/menus.ts`, the words of "Mute notifications": they name nobody who raises one.
- `apps/desktop/src/shared/ipc.ts` and `apps/desktop/src/preload/preload.ts` on a start in the background: they speak of the page's own.
- `apps/desktop/test/run-app.test.ts`, its list of built files: it reads a sample of the build, and `apps/desktop/test/notice-process-app.test.ts` reads `notices.js`.
