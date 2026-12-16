# Design: 1797363379-zip-takes-its-folders-permissions (#1324)

## Grounding

The tree as read at `4f759ec45`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/roadmap.md` *Releases and the tracker* | The first pull request of a release moves the version, so this work carries the move to 0.9.0, and the move is phase 1 of `frame/plan.md` *Phases*, ahead of the fix (*Scope* item 1). |
| `docs/architecture.md` *Platforms and their order*, the rule opening **An installed app that is signed with the Developer ID certificate updates itself** | "Each failure says what failed and names the releases page." The fix keeps a fixed sentence of what failed in every reason (*Scope* items 2 and 4), and `## Rule changes` adds that a reason holds no text a release could choose. |
| `docs/testing.md` *The layers* | A case that runs `ditto` starts a process, so the cases on the Mac's own tools stand in the layer `process`, and the cases of the reasons, which call code alone, in `logic`. |
| `docs/testing.md` *The runs of a work item* | Each phase runs the test files that read its change, as `node apps/desktop/scripts/tests-reading.mjs` lists them, and `pnpm run typecheck` once, and runs slowed each `process` file whose cases it adds or changes. |
| `CLAUDE.md` *Work items across sessions and machines*, the rule opening **A heavy check runs where its input changed** | A phase runs each heavy command whose `Check inputs` entry in `agentory/config.json` selects a path its change touches: `install` and `test:app` for `apps/desktop/package.json` in phase 1, and `test:app` and `screenshots` for `apps/desktop/src/main/` in phase 2. |

**G1. What #1228's version move changed.** Executed: `git show 413390a32 --stat` lists, outside its work item's records, `apps/desktop/package.json` and `.github/workflows/owlery-inspection.yml` alone. In the workflow the move changed the step's name, `the check, at Owlery <version>`, and the two clone lines, `--branch v<version>` and `--branch release/v<version>`. `git for-each-ref --contains 413390a32` lists `origin/main` and `origin/release/v0.8.0`.

**G2. A case holds the workflow to the version.** Read: `apps/desktop/test/records-place-workflow-text.test.ts`, the case opening "holds Owlery's own workflow to the one a setup writes for the app's version", reads the `version` of `apps/desktop/package.json` in the tree and expects `.github/workflows/owlery-inspection.yml` to equal `workflowText(version)` of `apps/desktop/src/daemon/records-place.ts` whole. So the version move rewrites the step's name with the two clone lines, and no other line of the workflow. A structural assumption of phase 1.

**G3. The pin's fallback.** Executed: `git ls-remote origin` on 2026-12-16 listed the branch `release/v0.9.0` and no tag `v0.9.0`. The workflow clones the tag and, where that fails, the release branch, so the pin to 0.9.0 serves from the branch until the tag exists.

**G4. What produces the first symptom.** Read: `apps/desktop/src/main/update-trust.ts` at `4f759ec45`. The catch arm of `updateTrust` puts the first line of any thrown message, cut to 200 characters, into the reason. `systemTrust`'s `isFolder` is an `lstat` of the path of the zip's entry, so its EACCES names that entry. The producer stands in the repository and is what the issue asks to change. Round 3 of #266 (`git show 2a02abecf:agentory/threads/1797232018-the-installed-app-does-not-update-itself-from-github-releases/trail/rounds/round-3.md`, finding 1) measured the reason at 242 characters with 96 of the entry's name. `git for-each-ref --contains 2a02abecf` lists `origin/main` and the release branches.

**G5. What produces the second symptom, on this Mac.** Executed on macOS 27.3: `python3 -I <scratch>/test_tmp_zip_modes.py <scratch>/zip-modes`, where `<scratch>` is the framer's scratch directory outside the repository. The probe wrote zips with Python's `zipfile`, unpacked each with `/usr/bin/ditto -x -k` into a folder `dest` under a folder `parent`, then tried a recursive removal, then `/bin/chmod -R u+rwx dest` and the removal again.

| Zip | `ditto` exit | `dest` after | `lstat` of the app's entry | Removal alone | `chmod -R`, then removal |
|---|---|---|---|---|---|
| entry `./` of mode 0444, and a folder named as an app with words | 0, "Could not chmod" on its error output | mode 444 | EACCES | left `dest` | `dest` gone |
| entry `./` of mode 0555 | 0 | mode 555 | ok | left `dest` | `dest` gone |
| entry `./` of mode 0000 | 0 | mode 755: the mode was not applied | ok | `dest` gone | `chmod` exited 1 on the missing folder |
| the app's `Contents/` of mode 0555 holding a file | 0 | mode 755 | ok | left `dest` | `dest` gone |
| entry `../` of mode 0444 | 0 | `dest` mode 444, `parent` kept 755 | EACCES | left `dest` | `dest` gone |
| entry `./` of mode 0555 and a symbolic link `out` to a folder of mode 700 outside `dest` | 0 | mode 555 | ok | left `dest` | `dest` gone, and the outside folder kept mode 700 and stood |

So a zip sets the mode of the folder it unpacks into, and of any folder inside it, and of no folder above it. `chmod -R` of macOS follows no symbolic link by default, and `man chmod` names `-P` as the default. The producer of the leftover folder is the zip, which stands outside the repository, and the removal that does not give the owner's rights back first, which stands in it. The work changes the removal.

**G6. The removal gets only the folder the judgment made.** Read: in `updateTrust` the `finally` passes `remove` the folder that `acts.folder()` answered, and nothing else, and `systemTrust`'s `folder` is a `mkdtemp` under the system's temporary folder. A structural assumption of *Scope* item 3: `chmod -R` reaches no folder a person owns outside the unpacked one.

**G7. Text a release chose reaches `reasonOf`'s last arm.** Executed: `npm pack electron-updater@6.8.11` and `npm pack builder-util-runtime@9.7.0`, the versions `pnpm-lock.yaml` holds, into the framer's scratch directory. Read in the packed sources:

- `out/MacUpdater.js` rejects an install with `Cannot pipe "<downloadedFile>": <error>`, an error with no `code`. `out/AppUpdater.js` names `downloadedFile` by the base name of the file's URL in the release's `latest-mac.yml`, so the feed chooses that name.
- `out/AppUpdater.js` throws `Blockmap "<url>" is empty` and `Cannot parse blockmap "<url>"` with the feed's URL and no `code`.
- An error of Node's own file system during the download names the cache file, whose name the feed chose, and carries a `code` such as `ENOSPC`.
- `reasonOf` in `apps/desktop/src/main/update-source.ts` finds `net::ERR_<capitals>` and `HttpError: <three digits>` anywhere in a message, so a file name the feed chose that holds such words gives them to the reason. It says the first line of any other message, cut to 200 characters.
- Each error of builder-util-runtime's `newError` carries the `code` it was made with, and its `HttpError` carries the response's `statusCode` and the code `HTTP_ERROR_<status>` (`out/error.js`, `out/httpExecutor.js`).
- `out/providers/GitHubProvider.js` throws `ERR_UPDATER_LATEST_VERSION_NOT_FOUND` with the address it built from the app's own update configuration and the first request's error, before it reads any text of a release.

The list is a sample: it was built from the library's `throw` sites in the files read and from Node's errors that name a path, and the class of Node's messages that name the cache file is open. The decision of `frame/plan.md` *Alternatives considered* on the reasons does not rest on the list being whole. The producer stands in the repository: the arm of `reasonOf` that repeats a message, which the issue asks to change.

**G8. The screenshot scene draws no reason this work changes.** Read: `apps/desktop/test/screenshots-update.ts` draws the failed update with the reason "macOS does not accept the downloaded app as notarized", a sentence the trust module keeps. The screenshot run that `Check inputs` owes for phase 2 compares no shot of this work item, and the work item commits none.

**G9. The other places that state what the work changes.** Executed at `4f759ec45`: `git grep -n -e 'could not be checked' -e 'first line of any other' -e 'by its first line' -e 'by the first line of its message' -e 'slice(0, 200)' -- apps docs README.md README.ko.md`. It printed:

- `apps/desktop/src/main/update-source.ts`: the docstrings of `failedLook`, `failedDownload` and `failedInstall` and the last line of `reasonOf` (*Scope* item 4).
- `apps/desktop/src/main/update-trust.ts`: the catch arm of `updateTrust` (*Scope* item 2).
- `apps/desktop/test/update-source.test.ts` and `apps/desktop/test/update-trust.test.ts`: the cases `## Removes` names.
- `hand-git-view.test.ts`, `terminal-basics.test.ts` and `editor-korean.test.ts`: lines of other subjects that match the words alone, which hold as they stand.

No document of `docs/` printed. The docstring of `updateTrust`, "removed whatever the answer", holds once *Scope* item 3 is built, and stays.

**G10. The sizes a check holds.** Executed: `wc -l` gives `update-trust.ts` 122 lines, `update-source.ts` 190, `update-trust.test.ts` 140, `update-trust-system.test.ts` 134 and `update-source.test.ts` 234. `scripts/file-sizes.mjs` sets the guide at 800 lines and the limit at 1000 for `apps/desktop/src` and `apps/desktop/test`. The work adds tens of lines to each, so no file nears the guide.

**G11. The policy root has no index.** Read: `docs/` holds no `README.md`, so each `file:` of `## Rule changes` is the document whose section states the rule, with its `.ko.md` edition, as #266's design wrote its operations on the same section.

## Scope

In:

1. **The version moves to 0.9.0**, in the places #1228's move changed (G1): the `version` of `apps/desktop/package.json`, and `.github/workflows/owlery-inspection.yml` rewritten to the text a setup writes for that version (G2). H1 states both.
2. **The trust module says no text of the zip.** In `apps/desktop/src/main/update-trust.ts`, a failure that `updateTrust` catches after the unpacked folder exists says the error's code alone, in the grammar of H2, or nothing in brackets where the error carries no such code. A failure before the folder exists keeps the first line of its message, as today. S2, S4 and S5 hold it.
3. **The removal gives the owner's rights back first.** `systemTrust`'s `remove` runs `/bin/chmod -R u+rwx <folder>`, with no `-H` and no `-L`, before it removes the folder, and the judgment's answer stays whatever the removal does. S3 and S6 hold it.
4. **The update source's reasons say no text a release could choose.** In `apps/desktop/src/main/update-source.ts`, each reason of a look, a download and an install is a fixed sentence of the module, with at most a code read as `frame/plan.md` *Alternatives considered* decides in the row opening "A reason reads a value". The docstrings of `failedLook`, `failedDownload`, `failedInstall` and `reasonOf` name each source the reason reads, which is the list the issue's third *Done when* line asks for. S7 and S8 hold it.
5. **The rule is written into the policy.** The build writes each operation of `## Rule changes` into `docs/architecture.md` and `docs/architecture.ko.md`.

Out:

- **Builds before this one.** The running app judges the update with its own module, so an app of release 0.8.0 that is offered such a zip still names the entry and leaves the folder. Nothing this work ships reaches that build. The zip of a release the package workflow builds holds `Owlery.app` alone (round 3 of #266, the facts it carries from rounds 1 and 2), so such a zip reaches a person only from a release published by other means.
- **Folders an older build left in the temporary folder.** No machine is known to hold one, for the reason above. *What the daemon could do beyond the issue* names their removal.
- **A judgment cut by a quit.** A quit during the judgment leaves the folder as it does today. The work changes what the removal does once it runs, and not when it runs.
- **The read-only volume arm of `failedInstall`.** It reads the message only to choose a fixed sentence, so no text of the message reaches the window. It stays.
- **The placeholder `0.8.0` of the release dialog's version field** in `apps/desktop/src/renderer/index.html`. It shows the form of a version, #1228's move did not change it, and no program reads it as the app's version.
- **The sentence "0.8.0 or later" of `README.md` and `README.ko.md`.** It names the build that first ran its daemon outside the app's folder, a fact of that release.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 The version | Given the tree after phase 1, the `version` of `apps/desktop/package.json` is `0.9.0`, and `.github/workflows/owlery-inspection.yml` equals `workflowText("0.9.0")`. | `apps/desktop/test/records-place-workflow-text.test.ts`, which reads both files in the tree. |
| S2 A zip that takes its folder's search right | Given a zip that holds an entry `./` of mode 0444 and one folder named as an app whose name holds words, when `updateTrust(systemTrust(...))` judges it, then the answer is untrusted with the reason "The downloaded app could not be checked (EACCES)", which holds no character of the entry's name. | A `process` case on the Mac's own `ditto`, shown red against `4f759ec45`. |
| S3 No folder is left behind | Given the zip of S2, and given a zip whose app holds a folder of mode 0555, when the judgment ends, then the folder `systemTrust`'s `folder` made no longer stands. | A `process` case on the Mac's own tools that notes the folder the act made, shown red against `4f759ec45`. |
| S4 A failure before the folder exists | Given that making the folder fails, the reason keeps the first line of the error's message, cut to 200 characters, and nothing is removed. | The existing `logic` case of `apps/desktop/test/update-trust.test.ts` opening "answers an act that threw as an app that could not be checked", unchanged. |
| S5 A failure after the folder exists | Given that an act throws once the folder exists, the reason is "The downloaded app could not be checked" followed by ` (<code>)` where the error carries a code of H2, and by nothing where it carries none or another value. The folder is removed. | `logic` cases with stand-in acts. |
| S6 A link in the zip | Given a zip that holds a symbolic link to a folder outside the unpacked folder, and an entry that takes the unpacked folder's write right, when the judgment ends, then the outside folder keeps its mode and stands. | A `process` case on the Mac's own tools. |
| S7 A failure's message that a release chose | Given an error of a look, a download or an install whose message holds text a release could choose, in each form G7 lists (`Cannot pipe "<name>"`, a blockmap's URL, a Node error naming the cache file, and words such as `net::ERR_<words>` or `HttpError: 999` inside a name), when the source turns it into a reason, then the reason holds no character of that text. | `logic` cases with errors in the shapes G7 read. |
| S8 The reasons that stand | The sentences for no `latest-mac.yml`, a refused request read from the error's `statusCode`, a network error whose message is that error whole, an answer the library could not read, no published release, a hash mismatch, a release with no zip for this Mac, and a read-only volume are said as today. | The existing `logic` cases of `apps/desktop/test/update-source.test.ts`. |
| S9 Two judgments at once | Two judgments each unpack into a folder `mkdtemp` made for them, and each removal gets its own folder alone (G6). | Read: `updateTrust` and `systemTrust`. |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | After phase 1, `apps/desktop/package.json` holds `"version": "0.9.0"`, and `.github/workflows/owlery-inspection.yml` is `workflowText("0.9.0")` of `apps/desktop/src/daemon/records-place.ts`: the step `the check, at Owlery 0.9.0` clones `--branch v0.9.0`, and where that fails, `--branch release/v0.9.0`. | Electron's `app.getVersion()` in the running app, which the update compares and "About Owlery" names; the package workflow's check of a tag against the version; the check `inspection` of each pull request into the release branch; the settle of the release. |
| H2 | A code said in a reason is the `code` field of the error, where that field is a string that matches `^[A-Z][A-Z0-9_]*$`, and it is said as ` (<code>)` after the module's fixed sentence. A code is never read from an error's message. | The person, in the update dialog's sentence; the cases of S2, S5 and S7. |

## What the daemon could do beyond the issue

The daemon outlives the window and sees each release a repository publishes and each failure on the machine. Here it could do three things beyond the issue's request, each outside this work's scope:

- **Keep the whole message of an update's failure in a record the person can open,** while the window says the fixed sentence and the code. The reason then loses nothing a person diagnosing a failure needs, and the dialog still shows no text of the release.
- **Remove at its start each `owlery-update-*` folder that an earlier judgment left in the temporary folder**, with the owner's rights given back first, for builds before this one.
- **Judge the owner's own newest release once it is published**, with the same trust module, and tell the owner before an installed app meets a release whose zip or feed fails. Issue #1243 asks for a rehearsal of the update before a release is published, and this would be its daemon side.

## Rule changes

- change
  file: docs/architecture.md
  section: Platforms and their order
  from: Each failure says what failed and names the releases page. The `.dmg` of each release there stays the way to install by hand, and it is how a person leaves a build whose update does not work.
    check: apps/desktop/test/update.test.ts apps/desktop/test/package.test.ts apps/desktop/test/update-trust.test.ts apps/desktop/test/update-trust-system.test.ts
  to: Each failure says what failed and names the releases page. What it says is the app's own sentence, with at most a code the system or the library set on the error, and never text that a release's feed or zip could choose: a look and a download fail before any check ties the release to the team, and no check ties the feed to the team. The `.dmg` of each release there stays the way to install by hand, and it is how a person leaves a build whose update does not work.
    check: apps/desktop/test/update.test.ts apps/desktop/test/package.test.ts apps/desktop/test/update-trust.test.ts apps/desktop/test/update-trust-system.test.ts apps/desktop/test/update-source.test.ts
- change
  file: docs/architecture.ko.md
  section: 플랫폼과 그 순서
  from: 실패할 때마다 무엇이 실패했는지 말하고 릴리스 페이지를 알려 줍니다. 그 페이지에 있는 각 릴리스의 `.dmg`가 손으로 설치하는 방법으로 남고, 업데이트가 되지 않는 빌드에서 사람이 벗어나는 길도 그것입니다.
    check: apps/desktop/test/update.test.ts apps/desktop/test/package.test.ts apps/desktop/test/update-trust.test.ts apps/desktop/test/update-trust-system.test.ts
  to: 실패할 때마다 무엇이 실패했는지 말하고 릴리스 페이지를 알려 줍니다. 그 말은 앱이 정한 문장이고, 덧붙는 것은 시스템이나 라이브러리가 오류에 붙인 코드뿐이며, 릴리스의 피드나 zip이 고를 수 있는 글은 담지 않습니다. 확인과 내려받기는 릴리스를 팀에 묶는 어떤 검사보다 먼저 실패할 수 있고, 피드는 어떤 검사로도 팀에 묶이지 않기 때문입니다. 그 페이지에 있는 각 릴리스의 `.dmg`가 손으로 설치하는 방법으로 남고, 업데이트가 되지 않는 빌드에서 사람이 벗어나는 길도 그것입니다.
    check: apps/desktop/test/update.test.ts apps/desktop/test/package.test.ts apps/desktop/test/update-trust.test.ts apps/desktop/test/update-trust-system.test.ts apps/desktop/test/update-source.test.ts

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The reason's first line of a message thrown after the unpacked folder exists | `apps/desktop/src/main/update-trust.ts#updateTrust` | The message can name a path the zip chose (G4). The code alone takes its place (*Scope* item 2, H2). |
| The arm that says the first line of any other failure's message, cut to 200 characters, and the reading of `net::` and `HttpError:` anywhere in a message | `apps/desktop/src/main/update-source.ts#reasonOf` | A message can hold text the feed chose (G7). The fixed sentences and the codes of *Scope* item 4 take its place. |
| The test pin of a message's first line after the folder exists | `apps/desktop/test/update-trust.test.ts#answers an act that threw once the folder was made as an app that could not be checked, and removes that folder` | It held that a throw after the folder exists is answered and the folder removed. The case is rewritten to expect the code alone, and keeps the removal (S5). |
| The test pins of a message's first line in a reason of the source | `apps/desktop/test/update-source.test.ts#names any other failure by the first line of its message, cut to 200 characters, and one with no message as such`, and the expectations of a message's first line in the cases opening "answers an install whose call threw", "says to move Owlery into Applications" and "names a zip whose hash is not the release's" of the same file | They held that any other failure is named. The cases are rewritten to S7's reasons, and the arms each also holds stay pinned (S8). |

Framed 2026-12-16 by framer, before the build.
