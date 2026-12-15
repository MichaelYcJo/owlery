# Phase 2: 1797232018-the-installed-app-does-not-update-itself-from-github-releases

## What this phase found

In this record `<root>` is the repository's top, and `<scratch>` the crafter's scratch folder of this phase outside the repository. Commands without a folder ran in `<root>/apps/desktop`.

**The frame holds for this phase, with one statement HEAD has moved past.** `frame/plan.md` *Judgments of the run* holds no correction row, so the frame was read as its sections state. Each file *Technical context* names for phase 2 stands. *Scope* items 4, 5, 7 and 8 were built as far as the look and what it says. The modules stand where *Scope* names them: `src/main/update.ts` (the course), `src/main/update-source.ts` (the source) and `src/renderer/update.ts` (the window's part). The window's words stand in `src/renderer/view/update.ts`, by the tree's rule that a module of `src/renderer/view/` says and decides and draws nothing. The statement HEAD has moved past is the row of `frame/plan.md` *Overlap with the release* on "The work of the first item of *Scope* (out), not filed on 2026-12-14". That work has merged into the base and this branch holds it: commit `a11ac0532` (#1275) added `src/main/daemon-files.ts`, and `src/main/main.ts` now starts the packaged app's daemon from a copy outside the app's folder (read: `git merge-base --is-ancestor a11ac0532 HEAD` exits 0). Phase 2 reads nothing of it. Phase 4's S9 and *Scope* item 10 name "a daemon started from inside the app's folder". After #1275 such a daemon is one that a build before #1275 started. The orchestrator decides whether that reading needs a correction row. Judged against `frame/design.md` *Scope* and *Data & interfaces*, and `frame/plan.md` *Phases*.

**Choices taken from `left to the build` rows of `frame/plan.md` *Alternatives considered*.**

- **The row "The shape of the update's state that the main process sends the window, and the names of its channels".** Phases 3 and 4 read this. Both types stand in `src/shared/ipc.ts`:
  - `UpdateState` is what the status line says: `{ kind: "cannot" }`, `{ kind: "none" }` or `{ kind: "available"; version }`.
  - `UpdateAnswer` is what the dialog says after the person asks: `cannot`, `upToDate` with the running version, `available` with the newer version, `notInstallable`, or `failed` with a reason.
  - The channels are in `Channel`. `updateState` is the window's request at each load. `updateChanged` is sent by the main process at each change. `checkForUpdates` is the person's ask, answered once the look ends. `updateMenu` is sent at the click of "Check for Updates…".
  - The window keeps the state in `held.update` (`src/renderer/shared.ts`). The course in `src/main/update.ts` is the only writer, through its `tell`.
  - Phase 3 adds its states to `UpdateState`, such as a download and how far it is, and its answers to `UpdateAnswer`. It keeps the three states above, because the status line and `package:verify`'s status line read them.
  - Grounds: one source for each fact, which `skills/core/SKILL.md` *The rule a mechanism is kept against* asks for. The window says only what the main process tells it.
- **The row "Whether `electron-updater` is bundled into the main script or stands in the package's `node_modules`".** It stands in `node_modules`. `build.mjs` names it among the main script's externals. The main process loads it with `require` inside the source's loader, at the first look of a build that can update itself, so a build that cannot update itself never loads it.
  - Grounds: phase 1 put the library and its dependencies into the package's `node_modules` (`trail/phases/phase-1.md`). `apps/desktop/package.json` stays as it is. A dynamic `import()` was the first choice, and a probe refused it. Under Electron's Node, an `import()` of the CommonJS package returns no named `autoUpdater`, because the package defines it through a getter. The keys the import listed held `MacUpdater` and `default`, and no `autoUpdater` (executed: `<scratch>/test_tmp_import.cjs`, run once with `ELECTRON_RUN_AS_NODE=1`). A `require` of the package returns the getter (executed: `<scratch>/test_tmp_require.cjs`).
  - Judged against the row itself, which says no reader breaks on either way.
- **The row "Each failure the library reports that S4, S6, S7, S12 and S17 do not name".** `failedLook` of `src/main/update-source.ts` maps the library's failures to a reason. The dialog says the reason with the releases page. The mapping, in the order the function tries it:
  - The error code `ERR_UPDATER_CHANNEL_FILE_NOT_FOUND` is S4's release with no update files.
  - A status GitHub refused is named by its number. The number comes from the library's HTTP error, or from the message of the error the library wraps it in.
  - A network error `net::ERR_…` is no connection.
  - The library's codes for an answer it could not read say that the answer could not be read. These are the codes of the releases feed, of the update file, of a version, of a release with no files and of a missing checksum.
  - A repository with no published release says so.
  - Any other failure gives the first line of its message, cut to 200 characters.

  The error shapes were read from `electron-updater` 6.8.11 and `builder-util-runtime` (`providers/GitHubProvider.js`, `httpExecutor.js` and `error.js`). Judged against S17 and the row.

**Gaps of the frame, filled.**

- **The form of the notice and of the update's dialog.** *Scope* item 7 says a form the window part would add is a gap of this frame. `docs/design.md` *Components and their states* had no row for a notice that opens a dialog. It had none for the releases page's link in a dialog either.
  - What the build took: the notice is a button on no ground at the end of the status line (`#status #update-notice`), on a line of its own, in `--ink-strong`, never in the colour of a failure. The dialog has the form of a dialog. The releases page stands under its sentence as its address, without the scheme, on a button with no ground.
  - The status line's text includes the notice. So `package:verify`'s check, which needs the line to read exactly "Daemon running, no agent", also holds that no notice is drawn.
  - `docs/design.md` principle 8 says that the pull request that draws a form writes its row in both editions. So the build wrote the row in `docs/design.md` and `docs/design.ko.md`. This is a policy document's own rule, and no operation of `## Rule changes`. It ranks above the spawn prompt's word to leave `docs/` to the settle (`skills/implement/SKILL.md` *1. Read the documents that outrank the code first*).
  - The same section of `docs/design.md` asks a pull request that adds a view to the screenshot run to name it in the list of views, in both editions. The build added its two views there.
  - Who reads it: the round's proofer, who reads the screenshots against that document, and the builders of phases 3 and 4, who add the download's and the restart's states to the same dialog.
- **Where the releases page's address comes from.** H3 names the page. The frame names no source for its owner and repository besides `PUBLISH` of `src/package/package.ts`, and the window cannot import that module, since it starts processes. The build added `src/shared/releases.ts`, which holds `RELEASES`, `RELEASES_PAGE` and `UPDATE_CONFIG_NAME`. `PUBLISH` and `UPDATE_CONFIG` of `src/package/package.ts` now read it. Who reads it: the round's proofer. The cases of `test/package.test.ts` hold both readings, as the seam breaks below show.
- **The case "a case of the course that fails where the source is called" of S5.** The case counts the source's calls and expects none. It also expects no timer and no telling. A source that failed the case by throwing would leave the start's look unawaited, and a look that never awaited would fail nothing.

**What phase 3 needs.**

- `configured` of `src/main/update-source.ts` sets `autoDownload` and `autoInstallOnAppQuit` to false. Phase 3 calls the updater's `downloadUpdate` on the person's word, through the updater that `updateSource` loaded once.
- The course's `look` joins a look under way. S16's "While a download runs, no look starts" is phase 3's, in `updateCourse`.
- The dialog's foot holds "Done" alone. The notice opens the dialog on the version `held.update` holds, with no new look. "Check for Updates…" opens the dialog on "Looking for a newer release" and draws the answer only where the dialog is still open from that click.

**The source against GitHub's own answer.** On 2026-12-15 the newest published release of the repository was `v0.4.0` (executed: `curl -sI https://github.com/MichaelYcJo/owlery/releases/latest` redirected to `/releases/tag/v0.4.0`). That release holds no `latest-mac.yml`. A probe ran `updateSource` with the real `electron-updater` in Electron's main process from a checkout. The probe set `forceDevUpdateConfig`, an `app-update.yml` of this repository in `<scratch>`, and a user data folder in `<scratch>`. The probe file is `<scratch>/probe-app/test_tmp_probe.js`, and it ran once:

```
env -u ELECTRON_RUN_AS_NODE <root>/apps/desktop/node_modules/.bin/electron <scratch>/probe-app
LOOK {"kind":"noFiles"}
```

So the library's real failure for a newest release with no update files reaches S4's answer. The run left no folder under the person's caches or application support (executed: `ls`).

**Cases seen red against the code before the phase.** Two changed cases cover code that stood before the change, so each was shown red with `agentic red` against `3cf2d255f`. The first is `test/menu.test.ts`, whose cases list the menu's entries with "Check for Updates…". The second is `test/screenshot-command.test.ts`, whose case lists the run's files with the two views:

```
agentic red --from 3cf2d255f --tests "node scripts/test-in-electron.mjs test/menu.test.ts" src/main/menu.ts
agentic red: red (exit 1 with the paths as 3cf2d255f holds them, exit 0 at HEAD 8ca0ae48b; 0 of 1 paths did not stand at 3cf2d255f, and 0 files of HEAD's were taken out; 2.4s)
```

```
agentic red --from 3cf2d255f --tests "node scripts/test-in-electron.mjs test/screenshot-command.test.ts" test/screenshots.ts
agentic red: red (exit 1 with the paths as 3cf2d255f holds them, exit 0 at HEAD 8ca0ae48b; 0 of 1 paths did not stand at 3cf2d255f, and 0 files of HEAD's were taken out; 2.3s)
```

**The cases of the units this phase adds, seen red under mutation.** Each `agentic mutate` call below took the mutants of one file in one batch, with `--cwd <root>/apps/desktop`, `--bail=1` in `--tests`, and one `--replace` pair for each mutant, as listed.

The course, `src/main/update.ts`, ran at `8ca0ae48b` with 15 mutants under `test/update.test.ts`:

- The starting state ignores `updates` (1). The first case that failed was "asks the source nothing in a build that cannot update itself".
- The skip of an unchanged state is removed (2). Failed first: "says nothing by itself of a newest release that holds no file".
- A newer version is no longer held (3). Failed first: "looks once at the start".
- A failed look takes the notice back (4). Failed first: "keeps what it held and says nothing at a look that failed".
- Looks no longer join (5). Failed first: "runs one look at a time".
- A look under way is never cleared (6). Failed first: "looks once at the start".
- The start's guard is removed (7), and so is the ask's guard (11). Each failed first at "asks the source nothing".
- The start's look is removed (8), the timer is removed (9), and the interval is one hour (10). Each failed first at "looks once at the start".
- Each arm of the ask's answer is broken: the newer version (12), the running version (13), the release with no files (14) and the reason (15). The first two failed first at "answers the person's ask", the third at "says nothing by itself of a newest release that holds no file", and the fourth at "keeps what it held".

```
agentic mutate src/main/update.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/update.test.ts --bail=1" --out "<scratch>/mutants-update-ts" --replace <15 pairs, as listed above>
agentic mutate: 15 mutants, 15 red, 0 SURVIVED, 0 with no verdict (11.8s)
```

The case "takes back the notice of a newer version once a look finds none newer or a newest release with no update's files" failed first under none of the 15. One more mutant was its own: a release with no files leaves the notice as it stands. That case failed first on it, at `c7191f7ea`:

```
agentic mutate src/main/update.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/update.test.ts --bail=1" --out "<scratch>/mutants-update-ts-2" --replace 'else if (found.kind !== "failed") hold' 'else if (found.kind !== "failed" && found.kind !== "noFiles") hold'
red: the cases failed against the mutation (exit 1) (1.4s)
```

The source, `src/main/update-source.ts`, ran at `8ca0ae48b` with 22 mutants under `test/update-source.test.ts`:

- `updatesItself` reads one of its two inputs alone (1, 2). Failed first: "lets a packaged app that holds the update configuration ask GitHub".
- Each of `configured`'s four settings is removed (3 to 6). Failed first: "downloads nothing until the person asks".
- `lookOf`'s null arm (7) and its answer (8) are broken. Failed first: "reads a newer version by its version".
- The release with no files is not read as such (9). Failed first: "reads a newest release with no latest-mac.yml".
- The status is taken from the error alone (10), or from the message alone (11). Failed first: "names a request GitHub refused".
- The network's pattern is broken (12). Failed first: "names no connection".
- The check of an unreadable answer is removed (13), one of its codes is taken out (14), and the line for no published release is removed (15). Failed first: "says that GitHub's answer could not be read".
- The cut is 300 characters (16), the sentence for an empty reason is removed (17), and a thrown text becomes empty (18). Failed first: "names any other failure".
- The load runs at each look (19), the updater is not set (20), and a failed check answers "not newer" (22). Failed first: "loads the updater at the first look".
- A failed load is kept (21). Failed first: "answers a load that failed".

```
agentic mutate src/main/update-source.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/update-source.test.ts --bail=1" --out "<scratch>/mutants-update-source-ts" --replace <22 pairs, as listed above>
agentic mutate: 22 mutants, 22 red, 0 SURVIVED, 0 with no verdict (17.0s)
```

The window's words, `src/renderer/view/update.ts`, ran at `c7191f7ea` with 10 mutants under `test/view-update.test.ts`:

- The notice is drawn for any state but `none` (1), and its sentence is cut (2). Failed first: "names the version that is available".
- The scheme stays in the page's address (3). Failed first: "names the releases page".
- The heading or the sentence of each answer is broken (4 to 10). Failed first: "says the look runs, and for each answer what it found".

```
agentic mutate src/renderer/view/update.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/view-update.test.ts --bail=1" --out "<scratch>/mutants-view-update-ts" --replace <10 pairs, as listed above>
agentic mutate: 10 mutants, 10 red, 0 SURVIVED, 0 with no verdict (10.6s)
```

The shared releases module, `src/shared/releases.ts`, ran at `c7191f7ea` with 4 mutants under `test/view-update.test.ts` and `test/package.test.ts`:

- Another owner (1), another repository (2) and another page (3). Failed first: "names the releases page".
- Another name for the update configuration (4). Failed first: `updateConfigFinding` "refuses an app signed with a Developer ID certificate that holds no update configuration".

```
agentic mutate src/shared/releases.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/view-update.test.ts test/package.test.ts --bail=1" --out "<scratch>/mutants-releases-ts" --replace <4 pairs, as listed above>
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (5.7s)
```

The menu, `src/main/menu.ts`, ran at `c7191f7ea` with 4 mutants under `test/menu.test.ts`:

- The entry is taken out of the app's menu on macOS (1). Failed first: "names the app in the app's menu".
- The entry is taken out of "File" on another platform (2). Failed first: "holds "Quit" under "File"".
- The entry's id changes (3). Failed first: "holds "Quit" under "File"".
- The entry's label loses its ellipsis (4). Failed first: "names the app in the app's menu".

```
agentic mutate src/main/menu.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/menu.test.ts --bail=1" --out "<scratch>/mutants-menu-ts" --replace <4 pairs, as listed above>
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (4.3s)
```

The window's part ran at `c7191f7ea`, each file under `env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/update-app.test.ts --bail=1`.

In `src/renderer/update.ts`, 9 mutants:

- The answer is never drawn (1), the address's press opens nothing (2), "Check for Updates…" is not taken (6), "Done" closes nothing (7), and the address is not written (9). Failed first: "says at "Check for Updates…" that an app started in the background does not update itself".
- The load does not ask what the main process holds (3). Failed first: "asks the main process at a load of the page what it holds".
- A told state draws nothing (4), told states are not taken (5), and the dialog opened from the notice does not write its answer (8). Failed first: "ends the status line in the notice of a newer release".

In `src/renderer/sidebar.ts`, 4 mutants:

- A button is drawn with no notice (1). Failed first: "says at "Check for Updates…"".
- The button's press opens nothing (2), the button is not put in the line (3), and the button has no id (4). Failed first: "ends the status line in the notice".

```
agentic mutate src/renderer/update.ts --cwd <root>/apps/desktop --timeout 400 --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/update-app.test.ts --bail=1" --out "<scratch>/mutants-renderer-update-ts" --replace <9 pairs, as listed above>
agentic mutate: 9 mutants, 9 red, 0 SURVIVED, 0 with no verdict (364.7s)
```

```
agentic mutate src/renderer/sidebar.ts --cwd <root>/apps/desktop --timeout 400 --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/update-app.test.ts --bail=1" --out "<scratch>/mutants-sidebar-ts" --replace <4 pairs, as listed above>
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (99.9s)
```

**Seams the change touches, broken.** Each break ran under the cases of the modules on both sides of the seam.

The values moved into `src/shared/releases.ts` meet `src/package/package.ts` at two calls. Each was broken at `c7191f7ea` under `test/package.test.ts`:

- `PUBLISH` takes no `RELEASES`. Failed first: `packagerConfig` "names this repository's GitHub releases and a zip of the app for arm64".
- `UPDATE_CONFIG` takes no `UPDATE_CONFIG_NAME`. Failed first: `updateConfigFinding` "refuses an app signed with a Developer ID certificate that holds no update configuration".

```
agentic mutate src/package/package.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/package.test.ts --bail=1" --out "<scratch>/mutants-package-ts" --replace <2 pairs, as listed above>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (5.2s)
```

The calls in `src/main/main.ts` that wire the course to the menu and to the window were broken at `c7191f7ea`:

- The menu's click is taken out (1). Failed first: "says at "Check for Updates…"".
- The course is told the build updates itself (2). The background app then asked the library, which answered null, since the app is not packaged, so the dialog said that GitHub could not be asked. Failed first: "says at "Check for Updates…"".
- The ask's handler answers "up to date" (3). Failed first: "says at "Check for Updates…"".
- The state's handler answers a newer version (4). The file's start hook failed first, at its wait for the status line to read "Daemon running, no agent": the line ended in the notice.

The calls in `src/preload/preload.ts` were broken at `c7191f7ea`:

- The listener of a change takes another channel (1), the ask answers another value (2), and the menu's listener takes another channel (4). Failed first: "says at "Check for Updates…"".
- The load asks the ask's channel (3). Failed first: "asks the main process at a load of the page".

```
agentic mutate src/main/main.ts --cwd <root>/apps/desktop --timeout 400 --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/update-app.test.ts --bail=1" --out "<scratch>/mutants-main-ts" --replace <4 pairs, as listed above>
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (129.3s)
```

```
agentic mutate src/preload/preload.ts --cwd <root>/apps/desktop --timeout 400 --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/update-app.test.ts --bail=1" --out "<scratch>/mutants-preload-ts" --replace <4 pairs, as listed above>
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (129.6s)
```

**Units no case reaches.** No case reaches the following, so each stays with the run of Q1 of `frame/questions.md` and with the row of `gaps.md` *Not verified* that names it:

- In `src/main/main.ts`: the call of `update.start()`, the course's `tell` to each window, the six-hour `setInterval`, and the source's loader that requires `electron-updater`. A built app started in the background cannot update itself, so its course never looks and never changes what it holds. A case that reached them would need a stand-in source in the main process, which no environment variable or test-only path of the app gives.
- In `src/renderer/update.ts`: the check that an answer belongs to the dialog's last opening (`mine === opening`). A built app started in the background answers at once, so no case can close and open the dialog again while a look runs.
- Also in `src/renderer/update.ts`: `openUpdate`'s check that the held state is `available`. It narrows the type for the compiler. The notice that calls it stands only for that state.

**The suites.** Each ran in `apps/desktop` at `c7191f7ea` but the last two. The set is what `node apps/desktop/scripts/tests-reading.mjs` printed for the paths `git diff --name-only 3cf2d255f HEAD` named at `c7191f7ea`. It named 84 test files, 54 of them of the layer `app`. It includes the cases the plan row names, each test file the phase changed, and the tree-wide files `citations`, `file-sizes`, `tests-reading`, `themes` and `role-bundle-shared-skills`.

- `pnpm run typecheck`: exit 0.
- `node scripts/test-in-electron.mjs <the 30 files of the layers logic to pty>`: exit 0, "Test Files  30 passed (30)".
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <the 54 built-app files>`: exit 0, "Test Files  47 passed | 7 skipped (54)". The skipped files are those that start the app only under a variable of their own (`role-session`, `screenshots`, `pane-session`, `editor-typed`, `launch`, `memory` and `editor-measurement`).
- `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/update-app.test.ts`, the run slowed that `docs/testing.md` *The runs of a work item* asks of a phase that adds a case of the layer `app`: exit 0, "Tests  3 passed (3)".
- After the commit `465a8f932` of `docs/design.md` and `docs/design.ko.md`, `node apps/desktop/scripts/tests-reading.mjs` named `tests-reading` and `themes` for those two paths. `node scripts/test-in-electron.mjs test/themes.test.ts test/tests-reading.test.ts`: exit 0, "Test Files  2 passed (2)". `node scripts/documents-check.mjs` at `<root>`: exit 0, "The documents' leg passed: 8 documents, each with its Korean twin."

**The run on the real path, at `c7191f7ea`, on the build's machine, for S5.** Each ran with the five signing variables taken out of its environment:

```
pnpm --filter @owlery/desktop run package
The release's files, listed in <root>/apps/desktop/out/release-files.txt: Owlery-arm64.dmg
```

```
pnpm --filter @owlery/desktop run package:verify
size <root>/apps/desktop/out/Owlery-arm64.dmg: 128444957 bytes; the app copied out of it: 297964 KiB on disk (du -sk)
```

`package:verify` exited 0. Among its lines are "ok   the app started in the background, and its status line reads "Daemon running, no agent", with no notice of another build" and "ok   the app holds no Contents/Resources/app-update.yml, so it asks GitHub for no update". The status line holds the notice of a newer release as its text's end, so an exact match says that the packaged app drew no notice. `package:verify` starts the app in the background, so the run does not separate the two marks of a build that cannot update itself, the missing update configuration and the background start. The run also does not observe that no request reached GitHub. The case of the course in `test/update.test.ts` that counts the source's calls holds that.

**The screenshots.** `OWLERY_TEST_ALONE=1 OWLERY_SCREENSHOT_DIR=<scratch>/shots pnpm --filter @owlery/desktop run screenshots` ran at `c7191f7ea` and exited 0, "146 screenshots in <scratch>/shots", in Night watch's two appearances. Each of the four shots of the two new views was opened and read against `docs/design.md`. In `update-notice`, the status line reads the daemon's state and ends, on a line of its own, in "Owlery 0.9.0 is available." in the strong ink. In `update`, the dialog over the summary is headed "This build does not update itself", with its sentence, the releases page's address and "Done". The four files stand in the work item's `screenshots/`. The other themes draw the same forms with their own tokens, so no shot of them was committed. The file of the two views, `apps/desktop/test/screenshots-update.ts`, is named in the `screenshots` entry of `Check inputs` in `agentory/config.json`.

**Policy documents.** Phase 2 wrote two passages into `docs/design.md` and `docs/design.ko.md`, as the gap above states: the row of the notice and the dialog, and the two views in the list of the screenshot run. In that list, the English edition already lacked the usage panel's view (#73) and the view of the dialog "Open a release" (#919). This phase left their places alone, since they are those work items' views. No other sentence of `docs/` that carries no operation's `from:` was made false.

**No `Fast checks` key.** `agentory/config.json` declares none, so no run of it was made.
