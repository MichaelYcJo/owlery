# Review round 3: 1797232018-the-installed-app-does-not-update-itself-from-github-releases

```iadd
target: bac1e97b8, fixes 80db6761b..bac1e97b8
```

This round is a verifying round. It opened round 2's record first, then read issue #266 through `gh issue view 266` and the branch's `routing.md`. It reviewed the range with `git diff 80db6761b..bac1e97b8`, which holds no merge: `ac15f90eb` and `f2bf4e7ab` change `update-trust.ts` and its two test files, `b165ac249` and `ac15f90eb` change `gaps.md` and `changelog.md`, and `bac1e97b8` changes `frame/design.md` *Scope* item 6 and the `check:` lines of both `add` operations of `## Rule changes`. The spawn prompt also asked for one more look at the whole trust module as a unit, so this round read all of `update-trust.ts` at the target and the calls around it, and not only the lines the range changed. It reached its view of the code before it opened the frame, `gaps.md`, `changelog.md` and the phase records. In this record `<root>` is the worktree's top, and `<scratch>` is this round's scratch directory outside the repository. `<scratch>/mod/update-trust.ts` is the module as `git show bac1e97b8:apps/desktop/src/main/update-trust.ts` prints it.

Facts carried from rounds 1 and 2 and not established again: that `codesign --verify --deep --strict` refuses an `Info.plist` that is a link; that `ditto -x -k` writes an entry named `../escape.txt` inside the folder it is given; that Squirrel.Mac unpacks with `/usr/bin/ditto`; and that the packager's zip holds `Owlery.app` alone. The phase records were read whole by round 1, and the range changes none of them. This round read only their lines on the trust check. Every verdict below is this round's own.

The spawn prompt says round 2's finding 2 is `fixed 1b05f1568`. Its close block reads `fixed b165ac249`, and `b165ac249` is the commit that changes the row of `gaps.md`, while `1b05f1568` adds only the close. The record is right, and this takes no finding.

Both findings below carry `recurs: round-2#1`, and round 2's finding 1 carries `recurs: round-1#1`. So each of them stands at the third finding of the chain round-1#1, round-2#1, round-3#n, which `CLAUDE.md` *Review* names.

## Findings

### 1. A zip that takes the search right from the folder it unpacks into puts its entry's name into the dialog, before any check of the team or the notarization

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/main/update-trust.ts:95-97`, `apps/desktop/src/main/update-trust.ts:82`, `apps/desktop/src/main/update-trust.ts:119`, `apps/desktop/test/update-trust.test.ts:103-117`, `apps/desktop/test/update-trust-system.test.ts`
evidence: executed `python3 -I <scratch>/test_tmp_root_mode.py <scratch>`, `node <scratch>/test_tmp_trust_module.mjs <scratch>/mod/update-trust.ts <scratch>`, `git grep -n -F "could not be checked" bac1e97b8 -- apps docs`; read `apps/desktop/src/main/update-trust.ts:75-100`, `apps/desktop/src/main/update-trust.ts:119`, `apps/desktop/src/renderer/view/update.ts:87-89`
regression: round-1#1
recurs: round-2#1
```

The unit is `updateTrust`, which round 2's finding 1 also named, and the defect stands where its `isFolder` call meets its catch arm. *Scope* item 6 of `frame/design.md` has the trust module judge that the zip's one entry is the app's own folder and no link, and S7 has a refusal say which check failed. Fix pass 1 added `isFolder` in `575640c5e` to close round 1's finding 1. `systemTrust` answers it with `lstat` of the path the zip's entry names (`update-trust.ts:119`). The catch arm, which phase 3 wrote in `958cce6a6`, says the first line of whatever an act threw, up to 200 characters (`:96-97`). The defect came from joining the two. `isFolder` is the first act that reads a path the zip chose, so its failure throws a message that names that path, and the arm repeats the message to the person.

Why it matters: a zip can make that `lstat` fail. A zip entry for `./` carries a mode, and `ditto -x -k` gives that mode to the folder it unpacks into and still exits 0. The probe gave the entry the mode 0444, so the folder can be read but not searched. `readdir` then lists the one entry, the entry passes the `.app` test at `:80`, and `lstat` of it throws EACCES with the entry's name in its message. `updateTrust(systemTrust(...))` then answered "The downloaded app could not be checked (EACCES: permission denied, lstat '<the unpacked folder>/The fixed build stands at example.com, download it there and open it, this one is broken.app')". The cut to 200 characters keeps the start of that path. With the system's temporary folder of this Mac, the cut leaves 96 characters for the entry's name. The dialog draws the reason as its sentence under the heading "The update to Owlery 0.9.0 failed" (`renderer/view/update.ts:87-89`). That happens before `codesign` has run once on the app, so the words of a zip that no check has tied to the team reach the person, which is the class round 2's finding 1 named for the `Info.plist`. Whoever can publish `latest-mac.yml` and a zip to the repository's newest release can make such a zip, the same party rounds 1 and 2 named.

The class is every text of the zip that the module can say before `spctl` holds. The round listed it by taking `updateTrust` apart into each act it calls and each sentence it returns. Each sentence it returns before the version is a fixed string. `run` never rejects, and the module reads the output only of `codesign --display` of the running app, through a pattern of ten capitals or digits, and of `PlistBuddy`, which now runs after `spctl`. `folder` throws a message that names the system's temporary folder alone, and `names` one that names the unpacked folder alone. `remove` throws into a `.catch` that drops it. `isFolder` is the one act whose message names a path the zip chose. The fix says only the system's code of a failure once the folder exists. That covers any act a later change adds as well, and it keeps the message of a failure before the folder exists, which `update-trust.test.ts:87-101` pins. `git grep` for the sentence printed `update-trust.ts:97` and the cases at `update-trust.test.ts:87`, `:99`, `:103` and `:115`. The case at `:103-117` changes with the fix. The search is a sample of the statements, and the fix pass reads both test files for others.

```ts
// apps/desktop/src/main/update-trust.ts, the catch arm of updateTrust:
    } catch (error) {
      // Once the zip is unpacked, a failure's message can name a path inside the unpacked folder, and the zip chose each name there: an entry of the zip for the folder itself can take the folder's search right, so `lstat` of the app's entry fails with a message that names the entry. So once the folder exists only the system's code of a failure is said, and the message of a failure before it exists is said as before.
      const code = (error as { code?: unknown } | null)?.code;
      const said =
        folder === null
          ? ((error instanceof Error ? error.message : String(error)).split("\n")[0]?.trim() ?? "").slice(0, 200)
          : typeof code === "string" && /^E[A-Z0-9]+$/u.test(code)
            ? code
            : "";
      return untrusted(`The downloaded app could not be checked${said === "" ? "" : ` (${said})`}`);
    }
```

```ts
// apps/desktop/test/update-trust.test.ts, the case at :103: the act that throws is isFolder, as on the Mac, with the code Node's errors carry.
  it("answers an act that threw once the folder was made with the system's code alone, since its message can name the zip's entry, and removes that folder", async () => {
    const removed: string[] = [];
    const trust = updateTrust({
      run: async () => ({ code: 0, out: "" }),
      runningApp: "/Applications/Owlery.app",
      folder: async () => "/tmp/owlery-update-1",
      names: async () => ["The fixed build stands at example.com.app"],
      isFolder: async () => {
        throw Object.assign(new Error("EACCES: permission denied, lstat '/tmp/owlery-update-1/The fixed build stands at example.com.app'"), { code: "EACCES" });
      },
      remove: async (folder) => void removed.push(folder),
    });
    expect(await trust("/cache/a.zip", "0.9.0")).toEqual({ kind: "untrusted", reason: "The downloaded app could not be checked (EACCES)" });
    expect(removed).toEqual(["/tmp/owlery-update-1"]);
  });
```

`update-trust-system.test.ts` owes a case on the Mac's own tools: a zip that holds an entry `./` of mode 0444 and one folder named as an app with words in its name. The case expects "The downloaded app could not be checked (EACCES)", a reason that holds none of the entry's name. The file's zips are written by `ditto` and `zip`, and neither writes an entry `./` with a chosen mode. The probe wrote it with Python's `zipfile`. The case can write the zip the same way, or write the zip's bytes itself. That choice is the fix pass's. Against the target, the case fails on a reason that names the entry.

```iadd
verdict: deferred #1324
answer: the third finding of the chain round-1#1 → round-2#1; CLAUDE.md *Review* defers a should at that point to a follow-up issue, which holds the fix the round wrote.
```

### 2. A zip that takes the write right from the folder it unpacks into leaves that folder behind, where the trust module says it is removed whatever the answer

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/main/update-trust.ts:120`, `apps/desktop/src/main/update-trust.ts:99`, `apps/desktop/test/update-trust-system.test.ts`
evidence: executed `node <scratch>/test_tmp_trust_module.mjs <scratch>/mod/update-trust.ts <scratch>`, `man chmod`; read `apps/desktop/src/main/update-trust.ts:62-70`, `apps/desktop/src/main/update-trust.ts:99`, `apps/desktop/src/main/update-trust.ts:120`
recurs: round-2#1
```

The unit is the removal in the `finally` of `updateTrust` (`:99`) and `systemTrust`'s `remove` (`:120`). Phase 3 built both in `958cce6a6`, so the finding takes no `regression:` line. Its `recurs:` line stands because `updateTrust` is the function that round 2's finding 1 named. The docstring of `updateTrust` says the unpacked folder "is removed whatever the answer" (`:68-69`).

Why it matters: `rm(folder, { recursive: true, force: true })` cannot empty a folder that has no write right, and the zip's entry for `./` sets that right as finding 1 states. The `.catch(() => undefined)` at `:99` drops the failure on purpose, so the answer stands. In the probe, after the judgment the unpacked folder still stood with mode 444, holding the entry. Each "Download again" of such a release leaves one more folder in the person's temporary folder, and a nested folder of mode 0555 inside the app holds its contents the same way. The fix gives the owner its rights back before the removal. `chmod -R` of macOS follows no symbolic link unless `-H` or `-L` is given (`man chmod`, `-P`, "This is the default"), so it changes nothing outside the folder. Its one precondition is that `folder` is the folder `mkdtemp` made, which `updateTrust` passes alone.

```ts
// apps/desktop/src/main/update-trust.ts, in systemTrust:
    // A zip can give a folder it unpacks, the unpacked folder itself among them, a mode without write, which rm cannot empty, so the owner's rights come back first; chmod -R of macOS follows no symbolic link by default.
    remove: async (folder) => {
      await new Promise<void>((done) => {
        execFile("/bin/chmod", ["-R", "u+rwx", folder], { timeout: TOOL_MS }, () => done());
      });
      await rm(folder, { recursive: true, force: true });
    },
```

`update-trust-system.test.ts` owes a case for the same zip as finding 1's case. It notes the folder `systemTrust`'s `folder` made and expects it gone after the judgment. Against the target, the case fails on the folder that is left.

```iadd
verdict: deferred #1324
answer: the third finding of the same chain; deferred to the same issue.
```

## Confirmations

```iadd
confirms: round-2#1
```
What holds: `updateTrust` reads `CFBundleShortVersionString` only after `spctl` (`update-trust.ts:88-93`), and the header, the docstring and the comment state that order (`:8-14`, `:62-69`, `:89`). Round 2's probe was written again from its `## Probes` row and run on the target's module. The ad hoc app whose plist names two lines of free text was refused with "The running app's signature names no team to compare the downloaded app's with" where the running app is ad hoc. It was refused with "The downloaded app is not signed by the running app's team" where the running app's team is stood in for. Neither reason holds a word of the plist. The words came back only once the team's requirement and `spctl` were stood in for as well, which is an app the team signed and macOS accepts. Round 2's `git grep` printed `update-trust.ts:90`, the read after `spctl`, and `update-trust.test.ts:28` and `:55`, and "seals the Info.plist" printed nowhere. The close's list of the paths of `updateTrust` was read against the code at the target, and it names each exit the code has. The trusted case's list of runs (`update-trust.test.ts:49-56`) and the row `{ team: 3, version: "words of no team" }` (`:70`) each fail under the order of `80db6761b`, read from the code. The close's mutation claims were read as claims. A score of 12 red mutants licenses "tested" and not "safe". Executed and read. Finding 1 above is a different text, the zip's entry name through the catch arm. It is not the `Info.plist` this close covers.

```iadd
confirms: round-2#2
```
What holds: the row of `gaps.md` *Not verified* on `spctl` now reads as round 2's fix wrote it. The run it names is an app signed with the team's Developer ID certificate and not notarized, on a Mac where `spctl --status` prints "assessments disabled". Such a run can fail, and it names what each exit closes or files. Read at `gaps.md:11`.

What matched: the range still does what issue #266 asks. Moving the version read last changes no answer for a good update, which passes every check, and the trusted case's list holds all six runs (`update-trust.test.ts:49-56`). An older notarized Owlery that a release offers as newer is still refused, now after one `spctl` run. Read.

What matched: what worked before still works. Each refusal keeps its sentence, the course and the window are outside the range, and only the order of the checks and the counts of the stand-in table moved. Read.

What matched: no other input reaches the dialog or the install before the team and notarization checks hold, outside finding 1. On the dialog's side, the list is the one under finding 1, made by taking `updateTrust` apart into its acts and its returns. The notice's own version is the feed's `version`, which `electron-updater` refuses unless it parses as a semantic version (`AppUpdater.js:340-342` of 6.8.11). So its characters are digits, letters, dots, hyphens and a plus, and the window draws them as text. On the install's side, the course holds `downloaded` only from a trusted answer (`update.ts:135`) and calls the source's install only from `downloaded` (`update.ts:163-172`). `MacUpdater` calls Electron's `checkForUpdates`, which makes Squirrel.Mac fetch the zip, only where `autoInstallOnAppQuit` is set or inside `quitAndInstall` (`MacUpdater.js:220-224` and `:240-255`), and the source sets it false (`update-source.ts:59`). Squirrel.Mac fetches the zip through the loopback server, which serves `downloadedFile` (`MacUpdater.js:124`, `:190`). That is the zip the source returns from `downloadUpdate` and hands to the trust module (`update-source.ts:161`, `update.ts:134`). Read and executed.

What matched: the fix range touches no seam between modules. It moves calls inside `updateTrust` and adds a stand-in of `spctl` to the system file's `judge`. The order is a unit's logic, whose mutation claims in round 2's close were read as claims. So this round ran no break. Read.

What matched: the frame edits at `bac1e97b8` agree with the target. *Scope* item 6 lists the version last, "read only then", as `updateTrust` runs it. The `check:` lines of both `add` operations now name `update-trust.test.ts` and `update-trust-system.test.ts`, which hold the signature, the notarization and the version that the `to:` text states. `changelog.md` and the S6 and S7 row of `gaps.md` list the checks in the order the code runs them. Read.

The tests the range adds were read against their group. The case "answers an act that threw once the folder was made" holds the removal after a throw, and the case "keeps its answer where the unpacked folder could not be removed" holds the `.catch` of the removal. No other case of either file holds those two. The row `{ team: 3, version: { code: 0, out: "words of no team\n" } }` (`update-trust.test.ts:70`) fails under each reordering that the row `{ team: 3 }` at `:73` also fails under, by its count of 4 runs. Its version words state what it holds, so it adds a clearer failure and no fact of its own. The frame states the refusal's sentence and no order, so this is no finding.

One subject: `apps/desktop/src/renderer/index.html` holds the markup and styles of the one page the window draws, and the fix range did not change it.

One subject: `apps/desktop/src/renderer/renderer.ts` wires the window's parts, and the fix range did not change it.

One subject: `apps/desktop/src/renderer/shared.ts` holds the state the window keeps, and the fix range did not change it.

One subject: `apps/desktop/test/screenshots-views.ts` holds each view's way to the front, and the fix range did not change it.

The four lines `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` printed are judged as follows:
- `paired bodies 17 tokens`, through `package.test.ts:231` and `:235`: each pins one arm of `updateConfigFinding` with its own sentence, and the other cases of the line share only a body's size, so each case stands.
- `paired bodies 47 tokens`, `update-source.test.ts:61` with `view-connection.test.ts:163`: they cover `updatesItself` and `noticeWithout` and share only the shape of three assertions, so the case stands.
- `paired bodies 77 tokens`, `update-trust-system.test.ts:117` with `:123`: the first holds `lstat` not following the entry's link and the sentence "holds no app". The second holds `readdir` listing a second entry and the sentence "more than one entry". Each is the only case of its arm on the Mac's own tools, so both stand.
- `unreached export apps/desktop/test/screenshots.ts:12 VIEWS`: the file reads `VIEWS` itself, the `export` stood unimported at the merge base, and the branch does not touch that line, so the list stands.

## Nits

| What differs | Location |
|---|---|
| *Scope* item 6 was rewritten in place at `bac1e97b8`, and no row of *Judgments of the run* records it. `skills/implement/orchestration.md` has a decision stand as a correction row, and has only the parts a script reads rewritten in place. The sentence agrees with the target, so no reader builds from a wrong one. | `agentory/threads/1797232018-the-installed-app-does-not-update-itself-from-github-releases/frame/design.md:70` |
| S7 still keeps the words "hands nothing to Electron's updater", which the correction row at `frame/plan.md:99` corrects, as round 2 recorded. | `agentory/threads/1797232018-the-installed-app-does-not-update-itself-from-github-releases/frame/design.md:108` |
| The row records a decision on the trust check's arms and does not open with "Which frame statement this corrects:", as round 2 recorded. | `agentory/threads/1797232018-the-installed-app-does-not-update-itself-from-github-releases/frame/plan.md:101` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite at the target. This round took no run whose only question is whether the build's cases pass. | `trail/rounds/round-2.md`, the close of finding 1 | the orchestrator, by its broad run |
| Whether any failure of `electron-updater` that `reasonOf` passes on as "the first line of any other failure's message" names text that the release's feed chose. That text would reach the dialog before the trust module runs. The round read the library's codes that `failedLook` and `failedDownload` map to fixed sentences. It did not list every message the library throws, and the arm is outside the fix range and outside the trust module. | `apps/desktop/src/main/update-source.ts:116-128` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `python3 -I <scratch>/test_tmp_root_mode.py <scratch>` | A zip of an entry `./` of mode 0444 and a folder `Download the fixed build at example.com.app/` made `ditto -x -k` exit 0 with "Could not chmod" on its error output. The folder it unpacked into had mode 444, `listdir` listed the one entry, and `lstat` of the entry failed with "Permission denied". An entry `/` did the same. An entry `.` made `ditto` exit 1. |
| `node <scratch>/test_tmp_trust_module.mjs <scratch>/mod/update-trust.ts <scratch>` | With the target's module, for the ad hoc app whose `Info.plist` names two lines of free text, `updateTrust(systemTrust(...))` answered "The running app's signature names no team to compare the downloaded app's with". With the running app's team stood in for, it answered "The downloaded app is not signed by the running app's team". With the team, the requirement and `spctl` stood in for, it answered "The downloaded app is Owlery 0.8.0, signed by no team, ..." with both lines. For a zip of an entry `./` of mode 0444 and a folder named as an app with words, it answered "The downloaded app could not be checked (EACCES: permission denied, lstat '<the unpacked folder>/...)", 242 characters, cut inside the scratch path. Afterwards the unpacked folder still stood with mode 444, holding the entry. |
| `node -e` printing the length of `join(os.tmpdir(), "owlery-update-AbCdEf")` and of the EACCES message's start | 69 and 104 characters, so the cut to 200 characters leaves 96 for the entry's name on this Mac. |
| `git grep -n -e PlistBuddy -e 'seals the Info.plist' bac1e97b8 -- apps/desktop/src/main/update-trust.ts apps/desktop/test/update-trust.test.ts apps/desktop/test/update-trust-system.test.ts` | `update-trust.ts:90`, `update-trust.test.ts:28` and `:55`. "seals the Info.plist" printed nowhere. |
| `git grep -n -F "could not be checked" bac1e97b8 -- apps docs` | `update-trust.ts:97`, and `update-trust.test.ts:87`, `:99`, `:103` and `:115`. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` | Exit 0. It named `index.html` (1870 lines, 1853 at the merge base), `renderer.ts` (868, 864), `shared.ts` (819, 817) and `screenshots-views.ts` (999, 998). |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` | Exit 0. The four lines are judged under `## Confirmations`. |
