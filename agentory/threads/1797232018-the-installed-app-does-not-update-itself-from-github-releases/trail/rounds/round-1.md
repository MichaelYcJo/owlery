# Review round 1: 1797232018-the-installed-app-does-not-update-itself-from-github-releases

```iadd
target: e7d898cb3 against origin/release/v0.8.0
```

This round read issue #266 and its comments through `gh issue view 266 --comments`, then the branch's diff against its merge base with the base, `1e3b045b0`, and the code the diff calls, `electron-updater` 6.8.11's `MacUpdater.js` and `AppUpdater.js` among it. It reached its view of the code before it opened the frame and the phase records. No earlier round exists, so this round carries no fact from one. In this record `<root>` is the repository's top, `<scratch>` this round's scratch directory outside the repository, and `<app>` a Developer ID app of another team that is installed on the machine and notarized.

## Findings

### 1. The trust check accepts a zip whose one app is a symbolic link, and then judges the app the link names outside the zip

```iadd
severity: must
kind: promise not shown
location: `apps/desktop/src/main/update-trust.ts:29-40`, `apps/desktop/src/main/update-trust.ts:67-69`, `apps/desktop/src/main/update-trust.ts:90-102`, `apps/desktop/test/update-trust-system.test.ts`, `apps/desktop/test/update-trust.test.ts`
evidence: executed `bash <scratch>/test_tmp_trust_probe.sh <scratch> <app>`, `node <scratch>/test_tmp_trust_module.mjs <root>/apps/desktop/src/main/update-trust.ts <scratch>/probe/link.zip <app>`, `bash <scratch>/test_tmp_trust_probe2.sh <scratch> <app>`; read `apps/desktop/src/main/update-trust.ts:66-75`
```

Why it matters: the trust module is the one check of notarization on the update's path. The chosen row of `frame/plan.md` *Alternatives considered* that opens "Before the hand-over the app checks the downloaded app's signature and notarization" says Electron's updater reads no notarization. S7 of `frame/design.md` promises that a zip whose app fails a check reaches nothing. The module judges whatever the unpacked entry resolves to, and does not check that the entry is the zip's own app.

`updateTrust` takes the one name that ends in `.app` (`update-trust.ts:67`) and hands `join(folder, name)` to `codesign` and `spctl` (`:69-75`). `ditto -x -k` keeps a symbolic link the zip holds as a link. `codesign --verify --deep --strict`, `codesign --verify -R=...` and `spctl --assess --type execute` each follow a link at the path they are given. The probe zipped one entry, `Owlery.app`, as a link to `<app>`. All three commands exited 0 on the unpacked link. A requirement naming another team exited 3, so the `-R=` form is read as a literal requirement. Run through `systemTrust`, with `<app>` as the running app, the module itself answered `{"kind":"trusted"}` for that zip, which holds no app at all.

Who can make such a zip is whoever can publish `latest-mac.yml` and a zip to the repository's newest release. A link is not limited to `<app>`. It can name any app of the running app's team on the person's Mac, so the check can pass while the bytes Electron's updater receives were never judged. The defence that stays is Electron's updater's own check against the running app's designated requirement, and that check reads no notarization. Contract rule 13 does not count a platform's check as this module's.

The class is every entry of the zip that `codesign` and `spctl` reach through a link. The method was to take the unpacked tree apart at each level a check reads. At the top level, the entry the module names, a link is followed, as above. Below it, the second probe zipped a real folder `Owlery.app` whose `Contents` is a link to `<app>/Contents`. `codesign --strict` refused it with "unsealed contents present in the bundle root", and `spctl` refused it too. So the top-level entry is the one place the fix owes.

The build's account says otherwise. `changelog.md` and `README.md` *Install* claim that "Owlery checks the downloaded app's signature and notarization", and `trail/phases/phase-3.md` claims its 22 mutants cover the module. `update-trust.ts:67-69` checks no app of the zip where the zip holds a link, and no mutant or case covers a link. The sentences become true once the code holds, so the fix is in the code and its cases.

The fix reads the entry without following a link, and refuses it unless it is a folder. It has one precondition. `lstat` does not follow the entry's own name, and it follows the links in the folders above it, as `/var` to `/private/var` in the system's temporary folder. Those are not the zip's.

```ts
// apps/desktop/src/main/update-trust.ts
import { lstat, mkdtemp, readdir, rm } from "node:fs/promises";

export interface TrustActs {
  // ... the acts as they stand, then:
  /** Whether `path` is a folder itself, read without following a symbolic link at `path`: a link named as an app names an app outside the unpacked folder. */
  isFolder(path: string): Promise<boolean>;
}

// in updateTrust, after the app's name is taken:
      const app = join(folder, apps[0]);
      // The checks judge the app the zip holds: at a symbolic link, codesign and spctl would judge the app the link names, outside the folder.
      if (!(await acts.isFolder(app))) return untrusted("The downloaded zip holds no app");

// in systemTrust:
    isFolder: async (path) => (await lstat(path)).isDirectory(),
```

```ts
// apps/desktop/test/update-trust-system.test.ts, beside the case at :95; symlinkSync joins the imports of node:fs.
  it("refuses a zip whose one app is a symbolic link to an app outside the unpacked folder, and runs no check on the app it names (S7)", async () => {
    const linked = join(folder, "linked");
    mkdirSync(linked);
    symlinkSync(app, join(linked, "Probe.app"));
    const zipped = join(folder, "linked.zip");
    execFileSync("/usr/bin/zip", ["-q", "-y", zipped, "Probe.app"], { cwd: linked, stdio: "pipe" });
    const { trust, requirements } = judge(app, { display: { code: 0, out: "TeamIdentifier=ABCDE12345\n" }, requirement: { code: 0, out: "" } });
    expect(await trust(zipped)).toEqual({ kind: "untrusted", reason: "The downloaded zip holds no app" });
    expect(requirements).toEqual([]);
  });
```

`apps/desktop/test/update-trust.test.ts` owes the same in its stand-ins. `judge` takes an answer of `isFolder`, which is `true` where a case names none. One row of the table of "says which check failed" answers `false` and expects "The downloaded zip holds no app" after one run, the unpack. Without the fix, the system case fails at `spctl`, which refuses the app signed ad hoc, and the stand-in row fails at its count of runs.

```iadd
verdict: fixed 575640c5e
answer: The fix took the round's paste-ready act in its own words and widened it to the class. `TrustActs` gains `isFolder`, which `systemTrust` answers with `lstat`, and `updateTrust` now refuses a zip whose unpacked folder holds more than one entry ("The downloaded zip holds more than one entry, where an update holds its app alone"), and one whose one entry is not named `.app` or is not a folder itself ("The downloaded zip holds no app"). The class was widened past the round's: Squirrel.Mac's `updateBundleMatchingCurrentApplicationInDirectory`, which Electron's updater runs, walks every folder of the unpacked zip, skipping only package contents and hidden files, for an app bundle of the running app's identifier (read, at Squirrel.Mac's source on GitHub), so an app in a folder beside the judged one could be installed unjudged; the packager's zip holds `Owlery.app` alone (executed: `unzip -l` of phase 1's probe zip listed its 1560 entries all under `Owlery.app/`). The fix replaces how the entry is chosen, so the kinds of input the replaced lines (a filter of the names on `.app` and a count of one) decided are: an empty folder, kept refused, held by the new stand-in row `[{}, []]` (green before; red under the mutant that lets an undefined name through); entries with no `.app` name, kept refused, held by the row `["notes.txt"]` and the system case's `zips.noApp`; one app folder alone, kept judged, held by the stand-in case "trusts the app of a zip that unpacks into that app's folder alone" and the system cases on `zips.adHoc`; one `.app` that is a symbolic link, the defect, dropped, held by the system case "refuses a zip whose one app is a symbolic link" and the row `[{}, ["Owlery.app"], false]`; two `.app` entries, kept refused with the new sentence, held by the row `["Owlery.app", "Other.app"]`; an app beside other entries, which the replaced lines judged by the app alone, dropped for the Squirrel.Mac reason above, held by the row `["Owlery.app", "notes"]` and the system case "refuses a zip that holds a folder beside its app"; and one `.app` that is a plain file, which `codesign` refused before as a signature that does not hold and the folder check now refuses as no app, dropped since a file is no app. Each new case was seen red against 9ef0f4072 with `agentic red --from 9ef0f4072 --tests "node scripts/test-in-electron.mjs test/update-trust-system.test.ts -t <case>" src/main/update-trust.ts`: the link case failed on "macOS does not accept the downloaded app as notarized" in place of "holds no app", the beside case on the same sentence, the version case on "The running app's signature names no team"; `test/update-trust.test.ts` whole failed on `asked` and on the two-apps row's sentence; and `test/update.test.ts -t "downloads on the person's word alone"` against `src/main/update.ts` failed on the version handed as `undefined`. Mutation: `agentic mutate src/main/update-trust.ts` under `node scripts/test-in-electron.mjs test/update-trust.test.ts test/update-trust-system.test.ts --bail=1` took 12 mutants in one batch, 12 red, 0 SURVIVED (the count's bound raised to 2 and taken out, the `.app` test taken out, the folder check taken out, `lstat` of the path with a trailing slash, which follows the link, the exit code of `PlistBuddy` ignored, its output untrimmed, the empty version and the mismatch checks taken out, the key and the path of the read changed, the two versions swapped in the sentence), and one more call, the undefined name let through, red; `agentic mutate src/main/update.ts` under `node scripts/test-in-electron.mjs test/update.test.ts --bail=1` with `acts.trust(fetched.file, version)` broken to `acts.trust(fetched.file, "")`, the seam between the course and the trust module, red on "downloads on the person's word alone". A gap of the frame filled in the same commit, on the orchestrator's word: the trust check also reads `CFBundleShortVersionString` from the app's `Info.plist` through `/usr/libexec/PlistBuddy`, once the signature holds and so the file is sealed, and refuses an app that names another version than the one the look found ("The downloaded app is Owlery <found>, not the <offered> the release offers") or none ("The downloaded app names no version to compare with the <offered> the release offers"); the course hands `trust` the version it downloads, and both `CFBundleShortVersionString` and `latest-mac.yml`'s `version` are the package's version (read: `app-builder-lib` `macPackager.js:426` and `publish/updateInfoBuilder.js:79`, and `package.ts` sets no `bundleShortVersion`). The tool's path stands written in the call, since a constant would be a name the frame holds nowhere. Who reads it: the orchestrator, who writes its correction row for `frame/design.md` *Scope* item 6 and S7 and for `## Rule changes`, and the round that follows. Three statements stand incomplete but not false, so the pass left them: the window's sentences of `checking` and `downloaded` in `apps/desktop/src/renderer/view/update.ts` ("checks the downloaded app's signature and notarization", "Its signature and its notarization hold"), which the committed screenshots draw, and the comment at `apps/desktop/src/shared/ipc.ts:82`. Runs at c5a4bf129, after the merge of the base: `pnpm run typecheck` in `apps/desktop` exit 0; `node scripts/test-in-electron.mjs` over the 9 files of the layers logic and process that `node apps/desktop/scripts/tests-reading.mjs` printed for the changed paths, exit 0, 103 tests; `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs` over its 54 built-app files, exit 0, 47 passed and 7 skipped; `node scripts/documents-check.mjs` exit 0; and the screenshot run, which needed no new shot.
location: `apps/desktop/src/main/update-trust.ts`, `apps/desktop/src/main/update.ts`, `apps/desktop/test/update-trust-system.test.ts`, `apps/desktop/test/update-trust.test.ts`, `apps/desktop/test/update.test.ts`, `README.md`, `README.ko.md`, `agentory/threads/1797232018-the-installed-app-does-not-update-itself-from-github-releases/changelog.md`
```

### 2. The status line's notice of a newer release is drawn in `sidebar.ts`, not in the window's update module that *Scope* item 7 places it in

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/src/renderer/sidebar.ts:122-135`, `apps/desktop/src/renderer/sidebar.ts:40-41`, `apps/desktop/src/renderer/sidebar.ts:14`, `apps/desktop/src/renderer/update.ts`, `apps/desktop/src/renderer/renderer.ts:813`
evidence: read `apps/desktop/src/renderer/sidebar.ts:122-135`, `apps/desktop/src/renderer/update.ts:1-13`, `apps/desktop/src/renderer/update.ts:84-90`
```

Why it matters: *Scope* item 7 of `frame/design.md` places the window's part of the update in `apps/desktop/src/renderer/update.ts`, and names "the notice in the status line" first. The diff draws that notice in `showStatus` of `sidebar.ts:126-134`. There it makes the button, gives it its id, its label and its title, and binds its press. The status line is the sidebar's subject, and the notice is the update's. `agents/proofer.md` *A round reads where the diff put each subject the frame placed* makes logic placed outside the frame's module a finding whatever it changes. A call from the sidebar into the update's module would be wiring.

`renderer/update.ts` already imports `showStatus` from `sidebar.ts`, so an import the other way would make a cycle. The fix hands the notice to the sidebar as the press is handed now, through `SidebarActions`. Its precondition: `initSidebar` sets `actions` before its first `showStatus` (`sidebar.ts:66`, `:85`), so the call at each draw finds the action.

```ts
// apps/desktop/src/renderer/update.ts: `updateNotice` and `UPDATE_NOTICE_OPENS` join its import of ./view/update.
/** The status line's notice of what the main process holds of a newer release: a button that opens the update's dialog, or null where the line names nothing of it. */
export function noticeButton(): HTMLButtonElement | null {
  const says = updateNotice(held.update);
  if (says === "") return null;
  const button = document.createElement("button");
  button.id = "update-notice";
  button.type = "button";
  button.textContent = says;
  button.title = UPDATE_NOTICE_OPENS;
  button.addEventListener("click", openUpdate);
  return button;
}

// apps/desktop/src/renderer/sidebar.ts: the import of ./view/update goes, and in SidebarActions `openUpdate` becomes:
  /** The notice of a newer release the status line ends in, or null where there is none (./update). */
  updateNotice(): HTMLElement | null;
// showStatus ends in:
  const update = actions.updateNotice();
  if (update !== null) status.append(update);

// apps/desktop/src/renderer/renderer.ts:813, in place of `openUpdate,`:
    updateNotice: noticeButton,
```

The header comments of `sidebar.ts` `showStatus` and of `renderer/update.ts` name where the notice is drawn, and the fix pass owes them the same move.

```iadd
verdict: fixed 628e4bf65
answer: Built to the correction row of `frame/plan.md` *Judgments of the run* that names the unit, committed at 25a0ce7df. `noticeButton` of `apps/desktop/src/renderer/update.ts` now makes the notice's button: the same id, type, words, title and press, which opens the dialog through `openUpdate`, now private to the module. `sidebar.ts` `showStatus` appends what `SidebarActions.updateNotice` hands it, and `renderer.ts` passes `noticeButton` in place of `openUpdate`, so the sidebar imports nothing of `./view/update`. The header comments of `sidebar.ts` `showStatus` and of `renderer/update.ts` say where the notice is drawn. The change moves the drawing with its output unchanged, so it adds no behaviour: the cases of `test/update-app.test.ts` hold it at the new place, and none can be red against 25a0ce7df. No case read the notice's title, so 0d699ecce adds the assertion that it reads "Show the newer release"; that assertion passes at 25a0ce7df too, and was seen red only under the mutant that drops the title. The seams were broken with `agentic mutate` under `env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/update-app.test.ts --bail=1` at 0d699ecce, one call for each file. `src/renderer/update.ts#noticeButton` took 5 mutants, 5 red, 0 SURVIVED: the empty notice let through, red on the status line holding '' where null was expected; the id, the words and the press each dropped, red on the waits for the notice or the dialog; the title dropped, red on the new title assertion. `src/renderer/sidebar.ts#showStatus` had its append dropped, red. `src/renderer/renderer.ts` had `updateNotice: noticeButton` turned into `updateNotice: () => null`, red. Runs at 0d699ecce: `pnpm run typecheck` in `apps/desktop` exit 0. `node scripts/test-in-electron.mjs` over the 5 logic and process files that `node apps/desktop/scripts/tests-reading.mjs` prints for the three renderer paths: exit 0, 53 tests. `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs` over its 54 built-app files: exit 0, 47 passed and 7 skipped. The screenshot run with `OWLERY_TEST_ALONE=1` into scratch: exit 0, 156 shots. The two notice shots, `night-watch-dark-update-notice.png` and `night-watch-light-update-notice.png`, were opened against the committed ones and draw the notice as they do. They differ only in the fixture's commit hashes in the Summary list, so no shot was committed and no link of `gaps.md` moved. `trail/phases/phase-2.md` line 207 names `openUpdate` as phase 2 built it, and stands as a record of its commit.
location: `apps/desktop/test/update-app.test.ts`
```

## Confirmations

What matched: the change does what issue #266 asks, apart from finding 1. A packaged app that holds `Contents/Resources/app-update.yml` looks at its start, every six hours and at "Check for Updates…" (`update.ts:138-154`, `main.ts:336-338`). It downloads on the person's word (`update.ts:155-160`), judges the zip (`:133-135`), and hands it over only on a second word and only from `downloaded` (`:161-175`). The restart signals no daemon, since the course is handed no act that stops one. The newer window's load then replaces a daemon of the earlier build that runs nothing, through `daemonForLoad`, which the diff does not change. A connected repository's pin is moved on the person's word through #132's code in `records-place.ts`, which the diff does not change either. Read.

What matched: a build without the Developer ID signature offers no update, by two marks. The packager writes `app-update.yml` on the Developer ID way alone (`package.ts:109-133`, `releaseFiles` at `:140-144`), and `package:verify` refuses the other pairing (`updateConfigFinding`, `package.ts:151-155`). Behind them, the trust module refuses where the running app names no team (`update-trust.ts:72-73`). Read.

What matched: the trust boundary holds in the course. In `electron-updater` 6.8.11, `MacUpdater.updateDownloaded` sets the feed's address of Electron's updater at the download's end. With `autoInstallOnAppQuit` false it calls no `checkForUpdates` (`MacUpdater.js:209-227`). Electron's updater fetches the zip only in `quitAndInstall` (`:240-255`), which `install` of `update-source.ts:169-188` alone calls. `restart` reaches `install` only from `downloaded` (`update.ts:163`), and only the trusted arm of `fetch` sets that state (`:135`). The round walked each path the spawn named:
- A second download is refused while one runs or a version is downloaded (`:158`).
- A look during `downloaded` keeps it for the same version and offers `available` for another, from which no restart runs (`:115`).
- A failed check holds `downloadFailed`, from which no restart runs.
- A restart during `checking` awaits no look and returns null (`:162-163`).
- A restart during `installing` returns null too.
- The library's own file list (`AppUpdater.js:593-609`, `:758-759`) gives the zip the course judges, `updateFile`. `updateDownloaded` serves that same file through `event.downloadedFile`.

The class is the six states a word or a timer can meet, each read against `restart`, `download`, `ask` and the timer. Read.

What matched: no tool's output that is missing or malformed lets the check pass. `systemTrust` answers 1 for a tool that could not start or was stopped at `TOOL_MS`, whose error carries no numeric code (`update-trust.ts:94-96`). `teamOf` answers null for a display with no `TeamIdentifier=` line of ten capitals and digits (`:48-50`), and null refuses (`:73`). Read.

What matched: the requirement string cannot be widened by the team value. `teamOf` takes the team only where a whole line matches `^TeamIdentifier=([A-Z0-9]{10})$`, so no quote or space reaches the requirement at `update-trust.ts:74`. That line comes from the running app's own signature, which a downloaded zip does not reach. The control in the first probe showed `-R=` read as a literal requirement: another team's requirement exited 3. Read and executed.

What matched: an entry of the zip that climbs out of the unpack folder does not leave it. The first probe zipped `../escape.txt`. `ditto -x -k` wrote it as `escape.txt` inside the folder it was given, and nothing beside that folder. Executed.

What matched: `startedInside` holds against #1275's daemon, which runs outside. A daemon of the base's build writes `script: process.argv[1]` into `daemon.json` (`apps/desktop/src/daemon/main.ts:125`). The app spawns it with the absolute path of its copy under `builds/` of the run folder (`daemon-client.ts:105`, `findOrStart` of `daemon-files.ts`), so `startedInside` reads it as outside and the restart goes on. A `daemon.json` with no `script` comes only from a build before #1275, which ran from inside its app's folder, as `discovery.ts:13-18` states. Reading it as inside is the conservative arm, and it also holds where that earlier app stands at another path. Read.

The daemon's reading at the restart waits 10 seconds for a `ready`, and a daemon that does not answer in that time reads as no daemon (`main.ts:145-149`). Only a daemon from before #1275 can be inside the folder, and only while it runs something. That daemon's folder was already replaced when the person installed 0.8.0 or later by hand at the same path. So the round opens no finding on that wait.

The listener of `before-quit-for-update` that sets `quitting` (`main.ts:320-324`) is held by no case, and no case of the suite can hold it. Every built-app case starts in the background, where `closeHides` answers false whatever `quitting` holds (`background.ts:73-75`). The listener is also registered only where `updates` is true, which a start in the background excludes. The person's run of Q1 reaches it: without it, the restart hides the window and the app does not quit. The row of `gaps.md` *Not verified* for S8, S9 and S12 names the listener and the owner. So the gap is held where the frame gives the run, and the round opens no finding on it.

What matched: the release workflow's step exposes no secret and keeps the earlier steps' shape. The upload step reads `GH_TOKEN` alone and no signing secret. It reads its file names from `out/release-files.txt`, which the package step writes, and quotes each path into an array (`package.yml:96-114`). The ad hoc way lists the `.dmg` alone (`package.ts:141`), so an ad hoc release is uploaded as before. `latest-mac.yml` is written although the packager publishes nothing, since `PublishManager.awaitTasks` writes the update's files whatever the publish policy (`app-builder-lib` `PublishManager.js:181-189`). The mac zip's `.blockmap` is a file of its own (`ArchiveTarget.js:64-66`). `packageApp` refuses where any listed file is missing (`package.ts:246`), and `package.test.ts:136` holds that refusal. Read.

What matched: each `from:` of `frame/design.md` `## Rule changes` stands once in `docs/` at the target. `git grep -c -F` on each of the four printed 1, in `docs/architecture.md` or `docs/architecture.ko.md`. The two English ones print 1 at `origin/release/v0.8.0` too. The edits of phases 2 to 4 to `docs/design.md` and `docs/design.ko.md` are the Components row and the screenshot list, which carry no `from:`. The third row of `frame/plan.md` *Judgments of the run* places them beside the operations. Executed.

What matched: what worked before still works. The menu's existing entries keep their ids, labels and keys (`menu.test.ts`). `drawSessions` draws what it drew through `drawSections`. `trail/phases/phase-4.md` claims a break of that call that failed `daemon-restart.test.ts`, which reads as a break of the seam itself. The ad hoc package path keeps its one target and its one file. The diff's other seams each carry a build's claim of a break that failed a case: `main.ts`'s handlers and its menu click, `preload.ts`'s channels, `index.html`'s buttons, and `package.ts`'s two calls into `releases.ts`. Each claim's replaced text is the seam, and each command runs the modules on both sides of it, so the round ran no break again. Read.

One subject: `apps/desktop/src/renderer/index.html` grew by the markup of the update's dialog and two style rules of its notice and its link, one more dialog of the one page the window draws.

One subject: `apps/desktop/src/renderer/renderer.ts` grew by the import of `./update`, its action and its `initUpdate()`, which wire one more part into the window.

One subject: `apps/desktop/src/renderer/shared.ts` grew by the field `held.update` of the state the window holds.

One subject: `apps/desktop/test/screenshots-views.ts` grew by the type import of `screenshots-update.ts`, whose views stand in that file. It still holds each view's way to the front.

The three lines `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` printed are judged as follows:
- `paired bodies 17 tokens`, through `package.test.ts:231` and `:235`: each of the two pins one arm of `updateConfigFinding` and its own sentence. The other cases of the line share only a body's size, so each case stands.
- `paired bodies 47 tokens`, `update-source.test.ts:61` with `view-connection.test.ts:163`: the two cover different functions, `updatesItself` and `noticeWithout`, and share only the shape of three assertions, so the case stands.
- `unreached export apps/desktop/test/screenshots.ts:12 VIEWS`: the file itself reads `VIEWS` for `View` and `shots`. The `export` stood unimported at the merge base, and the diff only adds the update's views to the list. The list stands, and the unused `export` is no change of this work.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the trust check should compare the version inside the downloaded app with the version `latest-mac.yml` offers. A release whose `latest-mac.yml` names a higher version over an older notarized Owlery of the same team passes every check of the module and of Electron's updater. `allowDowngrade` reads only the file's version. *Scope* (out) of `frame/design.md` names "a return to an older version by the app" and no such release, so this round cannot tell whether the threat is in the work's scope. | `apps/desktop/src/main/update-trust.ts:61-84` | the orchestrator |
| What `spctl --assess --type execute` answers on a Mac whose person turned Gatekeeper's assessments off, where the module would read an exit of 0 as notarized. The round did not change the machine's setting to see. | `apps/desktop/src/main/update-trust.ts:75` | the orchestrator |
| The suite at the target. The crafter's phase records state which files each phase ran and that the 54 built-app files of phase 4's set were left to the broad gate. The round took no run whose only question is whether the build's cases pass. | `trail/phases/phase-4.md` *The suites* | the orchestrator, by its broad run |

## Probes

| Command | Result |
|---|---|
| `bash <scratch>/test_tmp_trust_probe.sh <scratch> <app>` | The zip of the link `Owlery.app` to `<app>` unpacked as the link. `codesign --verify --deep --strict` exited 0, `codesign --verify -R=` with the app's team exited 0, `spctl --assess --type execute` exited 0, and the control with another team exited 3. The zip with `../escape.txt` unpacked it inside the given folder. |
| `node <scratch>/test_tmp_trust_module.mjs <root>/apps/desktop/src/main/update-trust.ts <scratch>/probe/link.zip <app>` | `updateTrust(systemTrust(<app>))` printed `{"kind":"trusted"}`, and `<app>` stood whole afterwards (`codesign --verify` exited 0). The worktree's `git status --porcelain` printed nothing. |
| `bash <scratch>/test_tmp_trust_probe2.sh <scratch> <app>` | A real folder `Owlery.app` whose `Contents` is a link to `<app>/Contents`: `codesign --verify --deep --strict` and `codesign -R=` exited 1, "unsealed contents present in the bundle root", and `spctl` exited 1. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` | Exit 0. It named `index.html` (1870 lines, 1853 at the merge base), `renderer.ts` (868, 864), `shared.ts` (819, 817) and `screenshots-views.ts` (999, 998). |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` | Exit 0, the three lines judged under `## Confirmations`. |
