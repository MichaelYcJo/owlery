# Implementation Plan: 1797363379-zip-takes-its-folders-permissions (#1324)

## Technical context

The tree as read at `4f759ec45`.

- `apps/desktop/package.json` and `.github/workflows/owlery-inspection.yml`, the places of the version move (`frame/design.md` G1, G2, G3).
- `apps/desktop/src/main/update-trust.ts`, the trust module: its catch arm (G4) and `systemTrust`'s removal (G5, G6).
- `apps/desktop/src/main/update-source.ts`, the update's source: `reasonOf` and the three functions that call it (G7).
- `docs/architecture.md` and `docs/architecture.ko.md` *Platforms and their order*, where `frame/design.md` `## Rule changes` writes (G11).

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| After the unpacked folder exists, the trust module says the error's code alone (H2), and a failure before it exists keeps its message's first line | A failure before the folder exists names the system's temporary folder alone, which no zip chose, and the case of S4 holds its message. | chosen: the issue states this form, and it covers any act a later change adds after the unpack, since no act's message is read there. |
| Keep the message after the unpack, and cut out of it the unpacked folder's path and each name the zip holds | An act a later change adds names another path the zip chose, or names it in another spelling, such as a decoded or a resolved path, and the cut misses it. | rejected: the cut has to follow every act's spelling, and the code alone needs none. |
| Read the zip's entries before the unpack and refuse a zip whose entries set a folder's mode | The trust module then holds a zip reader of its own beside `ditto`, and a folder of mode 0555 inside the app (G5) is a mode an app may hold, so the reader would refuse an app it should judge, or let through a mode that still blocks the removal. | rejected: the removal still owes the rights back, and the reader adds a parser the trust leans on. |
| Replace `ditto` with an unpacker of Node's own that writes no mode a zip names | Squirrel.Mac unpacks the same zip with `/usr/bin/ditto` (round 3 of #266, the facts carried from rounds 1 and 2), so the trust module would judge a tree other than the one installed: a mode, a link or a name that `ditto` writes and the other unpacker does not would pass the judgment and reach the install. | rejected: the premise that keeps `ditto` is that the judged tree is the tree Squirrel.Mac's `ditto` makes, read in that record. |
| `systemTrust`'s removal runs `/bin/chmod -R u+rwx <folder>` with no `-H` and no `-L`, then removes the folder | A symbolic link the zip holds names a folder outside: `chmod -R` of macOS does not follow it (G5, the link row), so no mode outside changes. `chmod` exits 1 where the folder is gone already (G5, the 0000 row), so its exit is not read. | chosen: the issue names it, G5 showed it removes each folder the zip's modes held, and G6 shows it reaches the judgment's own folder alone. |
| Give the rights back with Node's own walk of `chmod` over the folder | Node's `chmod` follows a symbolic link, so a link in the zip to a folder the person owns gets the mode `u+rwx` added to it. | rejected: it changes a mode outside the unpacked folder. |
| Keep the removal as it stands and drop its failure | Each "Download again" of such a release leaves one more folder of mode 444 in the person's temporary folder, against the docstring's "removed whatever the answer" (round 3 of #266, finding 2). | rejected: it is the defect the issue reports. |
| A reason reads a value only where the error's producer set it apart from any text of a release: the `code` field in the grammar of H2, the `statusCode` field of the library's HTTP error, and the network error or the status inside a message only where the message is that network error whole or the error's code is `ERR_UPDATER_LATEST_VERSION_NOT_FOUND`, whose message holds the app's own address and the first request's error (G7). Every other failure says the module's fixed sentence, with its code where it has one | A failure the library throws with no code, such as `Cannot pipe "<downloadedFile>"` (G7), says a fixed sentence and no detail, so the person learns less of why it failed than the message would have told. | chosen: no value of a reason then comes from text the feed or the zip chose, whatever the library throws, and the class G7 found is open. *What the daemon could do beyond the issue* in `frame/design.md` keeps the whole message where no window shows it. |
| List each source of the text that reaches `reasonOf`'s last arm, and cut only those a feed or a zip chooses | The list G7 made is a sample: Node's messages that name the cache file, whose name the feed chose, are an open class, and the next release of the library adds throws that nobody lists, whose messages then reach the window. | rejected: the list cannot be made whole, and the rule of the row above holds without it. |
| Keep the first line of the message, cut to an alphabet or a length | Words of the feed in that alphabet still reach the dialog: round 3 of #266 measured 96 characters of an entry's name within the cut of 200. | rejected: a cut bounds how much text passes and not whose text it is. |
| An install keeps the library's message, since the zip passed the trust check before the install | `MacUpdater.js` rejects with `Cannot pipe "<downloadedFile>"`, whose name the feed chose (G7). The trust check judges the app inside the zip and ties no text of the feed to the team. | rejected: an install's message carries the feed's text, as a look's and a download's do. |
| Whether the trust module and the update source share one unit that reads an error's code, or each holds its own | | left to the build: H2 states the grammar both say, so the person and every case read the same reason either way. |
| Whether `chmod -R` runs before every removal, or only after a removal that left the folder | | left to the build: S3 and S6 hold either way, and no program reads which runs. |
| How a case writes a zip that holds an entry `./` of a chosen mode | | left to the build: neither `ditto` nor `zip` writes such an entry (round 3 of #266, finding 1), and the case adds no dependency to `pnpm-lock.yaml` either way. Each way runs the Mac's own `ditto` on the zip, so S2 and S3 hold the same. |
| Each further place outside the policy root that states that a reason says a message's first line, which the search of G9 did not print | | left to the build: the proofer reads each such place the build met and rewrote in `trail/phases/phase-2.md` under `## What this phase found`. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The app's version and the pull request check's pin move to 0.9.0, as the release's first pull request moves them. *Scope* item 1; H1. The commit that closes the phase adds `changelog.md` with the version move. | The test files `node apps/desktop/scripts/tests-reading.mjs apps/desktop/package.json .github/workflows/owlery-inspection.yml` prints, run in `apps/desktop` as `node scripts/test-in-electron.mjs <files>`; `pnpm run typecheck` in `apps/desktop`. The run on the real path of S1: `apps/desktop/test/records-place-workflow-text.test.ts`, which reads both files in the tree. The heavy commands `Check inputs` owes for `apps/desktop/package.json`: `install` and `test:app` of `agentory/config.json` `Heavy commands`. | e4031a7cd |
| 2 | nothing | An update's zip or feed no longer puts its own words in the update dialog, and the folder an update is unpacked into is removed whatever modes its zip set. *Scope* items 2, 3, 4 and 5; H2. | The test files `node apps/desktop/scripts/tests-reading.mjs` prints for the paths the phase changed, run in `apps/desktop` as `node scripts/test-in-electron.mjs <files>`, and each `process` file whose cases it adds or changes run once more as `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/<file>`; `pnpm run typecheck` in `apps/desktop`. The runs on the real path of the issue's first and second *Done when* lines: the `process` cases of S2, S3 and S6, which run `updateTrust(systemTrust(...))` on a zip through the Mac's own `ditto`, `codesign`, `chmod` and file system. The issue's third *Done when* line, on the real path, needs an app signed with the Developer ID certificate and a published release whose feed names chosen text, which the build's machine lacks: a person, the owner, takes it as `frame/questions.md` Q1 states, and the `logic` cases of S7 and S8 hold the mechanism until then. The heavy commands `Check inputs` owes for `apps/desktop/src/main/`: `test:app` and `screenshots`, the second comparing no shot (`frame/design.md` G8). | 1eeaa60f9 |

## Overlap with the release

On 2026-12-16 `git diff --name-only origin/release/v0.9.0...origin/<branch>` read the branches of #1327, #71, #74, #1098 and #918, the release's items that had a branch, and each held its `routing.md` alone. #72, #1100 and #1107 wait for another item's frame, and #1082 waits for a person's run, by the milestone's order. No other item has a frame or a change to read, so none can be shown to meet this work beyond the row below.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| Each other item of the release | `apps/desktop/package.json` `version` and `.github/workflows/owlery-inspection.yml`, which `apps/desktop/test/records-place-workflow-text.test.ts` reads together (G2) | #1324 | The release's first pull request carries the version move (`docs/roadmap.md` *Releases and the tracker*), and the milestone's description, read on 2026-12-16, orders this item first in its track. An item that merges the release branch after this one takes both lines with its merge. |

## Operational impact

- This pull request carries the release's version move. Phase 1's commit that adds `changelog.md` carries it, and the version is read from the `version` of `apps/desktop/package.json`.
- The inspection workflow clones the check from the tag of the version, and from the release branch until that tag exists (`frame/design.md` G3).
- No dependency, no migration and no environment variable is added.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-16 | Which prefix the pull request's title takes: `fix:`, and the pull request carries `Part of #1324` | The work corrects what the update already does: a failure after the downloaded zip is unpacked no longer says a name the zip chose, the unpacked folder is removed whatever modes the zip gave it, and a look's or a download's failure says no text a release chose; it also moves the version and the inspection workflow's pin to 0.9.0, as the release's first pull request. The issue's first two *Done when* items hold in the cases of `update-trust.test.ts`, `update-trust-system.test.ts` and `update-source.test.ts`; its third, on a signed app with a crafted release, is the owner's run of `frame/questions.md` Q1, which no machine of the run can take, so the issue stays open for it. | issue #1324's *Done when*; `frame/questions.md` Q1; `gaps.md` *Not verified*; `docs/roadmap.md` *Releases and the tracker*. |
