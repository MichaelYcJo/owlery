# Review round 2: 1797232018-the-installed-app-does-not-update-itself-from-github-releases

```iadd
target: 80db6761b, fixes 9ef0f4072..80db6761b
```

This round is a verifying round. It opened round 1's record first, then read issue #266 through `gh issue view 266` and the branch's `routing.md`. It reviewed the branch's own commits of the range with `git log --no-merges -p 9ef0f4072..80db6761b ^origin/release/v0.8.0`, and the merge `c5a4bf129`, whose combined diff `git show c5a4bf129` prints empty, so the merge resolved nothing. The merge brought #917's daemon, role bundle and record files, and none of them touches a file of this work item's diff or a line of `docs/`. It reached its view of the code before it opened the frame, `gaps.md`, `changelog.md` and the phase records. In this record `<root>` is the worktree's top and `<scratch>` this round's scratch directory outside the repository, which holds a clone of the branch at the target, `<scratch>/clone`.

Facts carried from round 1 and not established again: that a real folder `Owlery.app` whose `Contents` is a link to another app is refused by `codesign --verify --deep --strict` with "unsealed contents present in the bundle root"; that `codesign -R=` reads its requirement literally; that `ditto -x -k` writes an entry named `../escape.txt` inside the folder it is given; and round 1's reading of `electron-updater` 6.8.11's `MacUpdater.js`, which hands the zip to Electron's updater only inside `quitAndInstall`. The phase records were read whole by round 1, and the range changes none of them; this round read only their lines on the trust check. Every verdict below is this round's own.

## Findings

### 1. The trust check reads the downloaded app's `Info.plist` before any check of its team, and shows what it names in the window as the version of Owlery the app is

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/main/update-trust.ts:8-13`, `apps/desktop/src/main/update-trust.ts:61-68`, `apps/desktop/src/main/update-trust.ts:82-92`, `apps/desktop/test/update-trust.test.ts:44-58`, `apps/desktop/test/update-trust.test.ts:61-82`, `apps/desktop/test/update-trust-system.test.ts:71-87`, `apps/desktop/test/update-trust-system.test.ts:128-132`
evidence: executed `node <scratch>/test_tmp_trust_module.mjs <scratch>/clone/apps/desktop/src/main/update-trust.ts <scratch>`, `git grep -n -e PlistBuddy -e 'seals the Info.plist' 80db6761b -- apps/desktop/src/main/update-trust.ts apps/desktop/test/update-trust.test.ts apps/desktop/test/update-trust-system.test.ts`; read `apps/desktop/src/main/update-trust.ts:61-92`, `apps/desktop/src/renderer/view/update.ts:87-89`, `apps/desktop/src/renderer/update.ts:33-37`
regression: round-1#1
recurs: round-1#1
```

The unit is the read of `CFBundleShortVersionString` in `updateTrust`, which fix pass 1 added in `575640c5e` to close round 1's finding 1, the finding whose `location:` named the same function. *Scope* item 6 of `frame/design.md` lists the version among the checks, and S7 has a refusal say which check failed. The fix placed the read straight after `codesign --verify --deep --strict`, on its comment's ground that the signature "seals the Info.plist" (`update-trust.ts:83`). The defect came from that ground: an ad hoc signature, which anyone can make, seals words anyone wrote, so the seal vouches for nothing at that point.

Why it matters: the version check runs before the running app's team is read, before the team's requirement and before `spctl`. So for a zip whose app is signed ad hoc, the module reads the `Info.plist` of an app no check has tied to the team, and puts its words in the reason, the template literal `The downloaded app is Owlery ${named}, not the ${version} the release offers` (`update-trust.ts:87`). The window draws that reason as the dialog's sentence (`renderer/view/update.ts:87`), through `textContent` (`renderer/update.ts:36`), so nothing is injected into the page. The words still reach the person unbounded and unchecked. The catch arm of the same function cuts a foreign message to its first line and 200 characters (`update-trust.ts:95-96`). This arm keeps every line of the plist's string.

The probe built such an app. Its `CFBundleShortVersionString` read "0.8.0, signed by no team, and the fixed build stands at example.com/owlery. Download it there and open it.", then a second line. `updateTrust(systemTrust(...))` answered with that whole text inside "The downloaded app is Owlery ..., not the 0.9.0 the release offers". The dialog would then tell the person that an app of no team "is Owlery", and pass on the text's advice under Owlery's own heading. A string value that is a dictionary came back as "Owlery Dict {" with its keys. Who can make such a zip is whoever can publish `latest-mac.yml` and a zip to the repository's newest release, the same party round 1's finding 1 named. The notice's own version comes from `latest-mac.yml`, which `electron-updater` parses as a semantic version, so only this arm shows free text.

The fix reads the version last, once the app is the running app's team's and macOS accepts it. Then the words shown are the team's own, and "is Owlery" is true. The version check still refuses an older notarized Owlery that a release offers as a newer version, which was its purpose. A reordered check costs one `spctl` assessment before an older app is refused, and nothing for a good update, which runs every check. *Scope* item 6 lists the checks and orders none, so no frame sentence changes.

The statements the fix reaches are the ones the `git grep` above printed, `update-trust.ts:83-84` and `update-trust.test.ts:28` and `:52`, and two that state the order in other words, which the round read: the file's header at `update-trust.ts:8-13` and the docstring of `updateTrust` at `:61-68`. A search on words is a sample, so the fix pass reads the two test files whole for the order too. The lists in `frame/design.md` *Scope* item 6, `gaps.md`, `changelog.md` and the READMEs name the checks and no order, and the fix owes them nothing.

```ts
// apps/desktop/src/main/update-trust.ts, in updateTrust, from the check of the signature to the end of the try block:
      if ((await acts.run(CODESIGN, ["--verify", "--deep", "--strict", app])).code !== 0) return untrusted("The downloaded app's signature does not hold");
      const own = await acts.run(CODESIGN, ["--display", "--verbose=2", acts.runningApp]);
      const team = own.code === 0 ? teamOf(own.out) : null;
      if (team === null) return untrusted("The running app's signature names no team to compare the downloaded app's with");
      if ((await acts.run(CODESIGN, ["--verify", `-R=anchor apple generic and certificate leaf[subject.OU] = "${team}"`, app])).code !== 0) return untrusted("The downloaded app is not signed by the running app's team");
      if ((await acts.run(SPCTL, ["--assess", "--type", "execute", app])).code !== 0) return untrusted("macOS does not accept the downloaded app as notarized");
      // Read last, by the system's own tool at its path: an ad hoc signature seals words anyone wrote, so only the Info.plist of an app of the running app's team that macOS accepts is read and named to the person.
      const read = await acts.run("/usr/libexec/PlistBuddy", ["-c", "Print :CFBundleShortVersionString", join(app, "Contents", "Info.plist")]);
      const named = read.code === 0 ? read.out.trim() : "";
      if (named === "") return untrusted(`The downloaded app names no version to compare with the ${version} the release offers`);
      if (named !== version) return untrusted(`The downloaded app is Owlery ${named}, not the ${version} the release offers`);
      return { kind: "trusted" };

// The docstring of updateTrust, its order:
 * The judgment on the zip at `zip` of the release that offers `version`, in
 * this order: the zip unpacks, it holds one entry alone, that entry is an
 * app's folder itself, the app's signature holds, the running app names a
 * team, the app is signed by that team with a certificate Apple issued,
 * macOS accepts it as notarized, and the app is that version. The first
 * that fails is the answer, and the folder the zip was unpacked into is
 * removed whatever the answer.

// The file's header, lines 8 to 13, its order:
// judged by the system's own tools: its signature holds, deep and strict; it
// is signed by a certificate Apple issued to the running app's team, the team
// the running app's own signature names; macOS's assessment accepts it, which
// for a Developer ID app means its notarization holds; and the version its
// sealed `Info.plist` names is the version the release offers, read last so
// that only the team's own words reach the person, and so an older app of the
// same team is not taken for the newer release.
```

```ts
// apps/desktop/test/update-trust.test.ts, the case that trusts: the PlistBuddy run moves after the spctl run.
    expect(runs).toEqual([
      ["/usr/bin/ditto", "-x", "-k", "/cache/pending/Owlery-0.9.0-arm64-mac.zip", "/tmp/owlery-update-1"],
      ["/usr/bin/codesign", "--verify", "--deep", "--strict", "/tmp/owlery-update-1/Owlery.app"],
      ["/usr/bin/codesign", "--display", "--verbose=2", "/Applications/Owlery.app"],
      ["/usr/bin/codesign", "--verify", '-R=anchor apple generic and certificate leaf[subject.OU] = "ABCDE12345"', "/tmp/owlery-update-1/Owlery.app"],
      ["/usr/sbin/spctl", "--assess", "--type", "execute", "/tmp/owlery-update-1/Owlery.app"],
      ["/usr/libexec/PlistBuddy", "-c", "Print :CFBundleShortVersionString", "/tmp/owlery-update-1/Owlery.app/Contents/Info.plist"],
    ]);
// The table of "says which check failed": the three version rows run 6 tools, the two display rows 3, the team row 4 and the spctl row 5.
// One row more pins that an app the team's check refuses has no word of its Info.plist read or shown:
      [[{ team: 3, version: { code: 0, out: "words of no team\n" } }], "The downloaded app is not signed by the running app's team", 4],

// apps/desktop/test/update-trust-system.test.ts: judge takes a stand-in of spctl too, beside display and requirement.
  const judge = (running: string, standIns: { display?: Ran; requirement?: Ran; assessment?: Ran } = {}) => {
  // ... and in its run, before the last return:
        if (command === SPCTL && standIns.assessment) return standIns.assessment;
// SPCTL joins the import of ../src/main/update-trust. The version case stands in for the three checks an app signed ad hoc cannot pass:
  it("reads the version from the Info.plist of an app the team's checks stand in for, and refuses an app of another version than the release offers or of none (S7)", async () => {
    const { trust } = judge(app, { display: { code: 0, out: "TeamIdentifier=ABCDE12345\n" }, requirement: { code: 0, out: "" }, assessment: { code: 0, out: "" } });
    expect(await trust(zips.adHoc, "1.0.0")).toEqual({ kind: "untrusted", reason: "The downloaded app is Owlery 0.9.0, not the 1.0.0 the release offers" });
    expect(await trust(zips.noVersion, "0.9.0")).toEqual({ kind: "untrusted", reason: "The downloaded app names no version to compare with the 0.9.0 the release offers" });
  });
```

The added row is seen red against the order at the target, where the version check refuses first with "The downloaded app is Owlery words of no team, not the 0.9.0 the release offers" after 3 runs.

```iadd
verdict: fixed f2bf4e7ab
answer: The finding holds, and the fix takes the round's paste-ready fix as written, read against `frame/design.md` *Scope* item 6, which lists the checks and orders none, and S7, which asks that a refusal say which check failed: in `ac15f90eb` `updateTrust` reads `CFBundleShortVersionString` last, after `spctl`, with the round's comment, docstring and file header, so an app no check has tied to the running app's team has no word of its `Info.plist` read or shown; the stand-in table's counts move (display rows 3, team rows 4, spctl row 5, version rows 6) and gains the row `{ team: 3, version: "words of no team" }` answered "not signed by the running app's team" after 4 runs, which `f2bf4e7ab` moves to stand right after the signature row so that its failure is the first an earlier order shows; `update-trust-system.test.ts`'s `judge` takes an `assessment` stand-in for `spctl`, and its version case stands in for the team's display, the team's requirement and `spctl`; `changelog.md` and the S6 and S7 row of `gaps.md` *Not verified* list the checks in the new order, so this close names those two paths beyond the finding's `location:`. Seen red against the target's order: `agentic red --from 1b05f1568 --tests "node scripts/test-in-electron.mjs test/update-trust.test.ts test/update-trust-system.test.ts" src/main/update-trust.ts` printed `agentic red: red (exit 1 with the paths as 1b05f1568 holds them, exit 0 at HEAD f2bf4e7ab; ...)`, and the table case failed on the new row with "The downloaded app is Owlery words of no team, not the 0.9.0 the release offers" where "The downloaded app is not signed by the running app's team" was expected, the trusted case failing on its list of runs. Mutation over the order, one call over both trust files: the version read moved back after the signature check, moved between the running app's team and the team's requirement, moved between the requirement and `spctl`, the version check taken out, and the `spctl` check taken out, each red in the trusted case's list of runs (`agentic mutate: 7 mutants, 7 red, 0 SURVIVED`); a second call against the case "says which check failed" alone turned all five red there as well (`5 mutants, 5 red, 0 SURVIVED`): the first two on the new row's reason, the third on the `spctl` row's count of 6 runs where 5 were expected, the fourth and fifth on the version row and the `spctl` row answering trusted. The finding's `recurs:` line owes every path of `updateTrust`, read from its code at `f2bf4e7ab`: it is entered one way, a call with a zip and a version, and it ends by `folder()` throwing, with nothing removed ("answers an act that threw as an app that could not be checked"); by an act throwing once the folder was made, with the folder removed (written new: "answers an act that threw once the folder was made", red under the mutant that sets the folder to null in the catch arm); by `ditto` failing, by more than one entry, by no entry or one not named `.app`, by an entry that is no folder, by the signature check, by a running app that names no team (two rows), by the team's requirement (two rows), by `spctl`, by an empty or missing version (two rows) and by another version, each a row of "says which check failed" that also holds the folder's removal; by trusting, with the folder removed ("trusts the app of a zip"); and by a removal that rejects, where the answer stands (written new: "keeps its answer where the unpacked folder could not be removed", red under the mutant that drops `.catch(() => undefined)`, which rejects with "EBUSY"); the catch arm decides by one rule over an open set of thrown values, the first line of the message trimmed and cut to 200 characters, and its two cases hold it. The finding's `evidence:` `git grep -n -e PlistBuddy -e 'seals the Info.plist'` over the three files at HEAD prints `update-trust.ts:90`, the read itself after `spctl`, `update-trust.test.ts:28`, the stand-in's dispatch by tool, which states no order, and `update-trust.test.ts:55`, the last run of the trusted case's list; "seals the Info.plist" prints nowhere. `trail/phases/phase-3.md`'s list of the trust module's runs "in this order" names steps 1 to 6 as HEAD still runs them, and HEAD adds the version read as a seventh, after `spctl`. `frame/design.md` *Scope* item 6 names the version before the team and the notarization in a list that states no order, so it is a difference and no statement to fold. The fix pass ran, at `f2bf4e7ab`, `node scripts/test-in-electron.mjs` over the five files `node apps/desktop/scripts/tests-reading.mjs` prints outside the built-app layer (`citations`, `file-sizes`, `role-bundle-shared-skills`, `update-trust-system`, `update-trust`; 5 files, 49 cases passed), `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/update-trust-system.test.ts` (8 passed), `OWLERY_BACKGROUND=1 pnpm run test:app` for the 54 built-app files it prints (47 files passed, 7 skipped as opt-in runs), and `pnpm run typecheck` (exit 0); `agentory/config.json` declares no `Fast checks` key, so no such run was taken.
location: `apps/desktop/src/main/update-trust.ts`, `apps/desktop/test/update-trust.test.ts`, `apps/desktop/test/update-trust-system.test.ts`, `agentory/threads/1797232018-the-installed-app-does-not-update-itself-from-github-releases/changelog.md`, `agentory/threads/1797232018-the-installed-app-does-not-update-itself-from-github-releases/gaps.md`
```

### 2. The closing memo's Gatekeeper row gives its question to a run that cannot answer it

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1797232018-the-installed-app-does-not-update-itself-from-github-releases/gaps.md:11`
evidence: read `agentory/threads/1797232018-the-installed-app-does-not-update-itself-from-github-releases/gaps.md:11`, `agentory/threads/1797232018-the-installed-app-does-not-update-itself-from-github-releases/frame/questions.md` row Q1, `apps/desktop/src/package/package.ts:63-69`, `apps/desktop/src/package/package.ts:110`, `apps/desktop/src/main/update-trust.ts:92`
regression: round-1
```

The unit is the row of `gaps.md` *Not verified* that fix pass 1 added in `432052d15`, to answer the second row of round 1's `## Not judged`, which no finding named. Phase 3's *Verified by* cell in `frame/plan.md` gives the real path of the download and the check to Q1, and S7 gives Q1 "the accepted arm". The row hands the Gatekeeper question to "the run Q1 of `frame/questions.md` states, taken on a Mac whose Privacy & Security pane allows apps from anywhere". The defect came from joining a question about a refusal to a run that holds only acceptances.

Why it matters: the question is whether `spctl --assess --type execute` still refuses an app that is not notarized when the person turned the assessments off. Only an app that is signed and not notarized can show that. Q1's run installs releases N and N+1, which the package workflow signs and notarizes. The package command signs with the Developer ID certificate only together with notarization (`package.ts:110`), and refuses a partial set of the five signing variables (`package.ts:63-69`). Both releases pass `spctl` whatever the setting. So an owner who takes Q1 on such a Mac reads an exit of 0, which every setting gives a notarized app, and closes the row as holding. That answers the question wrongly, and an exit of 0 for an app that is not notarized would mean `update-trust.ts:92` checks no notarization on such a Mac. Q1's row says nothing of such a Mac either, so the condition stands in the memo alone.

The fix rewrites the row with a run that can fail:

```markdown
| What `spctl --assess --type execute` answers, on a Mac whose Privacy & Security pane allows apps from anywhere, for an app signed with the team's Developer ID certificate and not notarized, where the trust module reads an exit of 0 as notarized (`apps/desktop/src/main/update-trust.ts`, its `spctl` check). `man spctl` of the build's machine (macOS 27.3) states, for `--global-enable`, that with the assessment subsystem enabled "Operations that are denied by system policy will fail; assessment APIs report the truth". It states no answer of `--assess` where the subsystem is disabled, and from macOS 15.0 `--global-disable` only reveals the setting that allows apps from anywhere in the Privacy & Security pane. Read. `spctl --status` printed "assessments enabled" on the build's machine, and the fix pass changed no setting. Executed. The run: on a Mac where `spctl --status` prints "assessments disabled", sign a copy of a built Owlery with `codesign --force --deep --sign "Developer ID Application: <the team's name>" <the copy>`, send it to no notarization, and run `spctl --assess --type execute <the copy>` with its exit code. An exit that is not 0 closes the row. An exit of 0 says the check accepts an app that is not notarized on such a Mac, and is filed as an issue against the trust module. A release of Q1 cannot answer it, since it is notarized and passes under either setting. | the owner, by the run this row states |
```

```iadd
verdict: fixed b165ac249
answer: the row takes the round's text: an app signed with the team's Developer ID and not notarized, assessed on a Mac where assessments are disabled, which a release of Q1 cannot answer.
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: `updateTrust` refuses a zip whose one entry is a symbolic link (`update-trust.ts:81`, `lstat` in `systemTrust` at `:118`), a zip with more than one entry (`:77`), and an entry that is not named `.app` (`:79`). The close's `answer:` lists what the replaced lines decided, each kind of input with the case that holds it, and a mutation run of 12 mutants with none surviving. Read against the stand-in table at `update-trust.test.ts:61-76` and the system cases at `update-trust-system.test.ts:116-127`. The class round 1 named, every entry `codesign` and `spctl` reach through a link, is the top-level entry, and round 1's own probe showed a link below it refused. This round probed the class's other entries: a hidden folder beside the app unpacks as a second name, which `readdir` lists and the count refuses; a crafted `__MACOSX` folder holding an app makes `ditto -x -k` exit 1, which the check reads as a zip that could not be unpacked; and an `Info.plist` that is a link, to a file outside the bundle or inside it, fails `codesign --strict`. Squirrel.Mac, which Electron's updater runs, unpacks with the same `/usr/bin/ditto` (executed: `strings` of its binary in Electron 45.3.3), so the tree the check judges is the tree it searches. Executed and read.

```iadd
confirms: round-1#2
```
What holds: `noticeButton` of `apps/desktop/src/renderer/update.ts:58-68` makes the notice's button, `sidebar.ts:125-126` appends what `SidebarActions.updateNotice` returns, `renderer.ts:813` passes `noticeButton`, and `sidebar.ts` imports nothing of `./view/update` (`git grep` for `updateNotice` and `openUpdate` under `apps/desktop/src`). The header comments of both files name the new place. The close's mutation claims, the empty notice, the id, the words, the press and the title each dropped, the append dropped and the action stubbed, each red in `test/update-app.test.ts`, break the seams themselves, and that file runs the built app across all three files. Read and executed.

What matched: the fix range still does what issue #266 asks. A packaged release passes the new arms. The packager zips the app with 7-Zip, and with no `extraDistFiles` set the zip holds `Owlery.app` alone (`ArchiveTarget.js:44-62` of `app-builder-lib` 26.18.0; `git grep extraDistFiles` under `apps/desktop` prints nothing). `CFBundleShortVersionString` and `latest-mac.yml`'s `version` are both `appInfo.version` (`macPackager.js:426`, `publish/updateInfoBuilder.js:79`), and the course hands `trust` the `updateInfo.version` that the same library's last look returned (`update-source.ts`, `lookOf`; `update.ts:134`). A zip that `ditto --sequesterRsrc` wrote unpacks into the app alone, so metadata kept in `__MACOSX` adds no entry. Executed and read.

What matched: `PlistBuddy`'s read is safe from the plist's content as a command. It runs by its path with no shell, and its command and path are fixed strings of the code. The path stands inside a `Contents` folder that the strict signature check has already refused as a link. A value that is no string, too long, or missing, refuses (the probe's dictionary, its 5,000-character string and the stand-in rows). Spaces around the value are trimmed, and only an exact match passes. What the read shows is finding 1. Executed and read.

What matched: what worked before still works. The course's other states are unchanged except the extra argument (`update.ts:134`), and the notice draws the same id, words, title and press from its new place. Read.

What matched: the seams the fix diff touches each carry a build's claim of a break that failed a case, and each claim's replaced text is the seam. They are `acts.trust(fetched.file, "")` against `test/update.test.ts`, `lstat` of the path with a trailing slash and the `PlistBuddy` key and path against both trust files, and the three renderer seams against `test/update-app.test.ts`. So this round ran no break again. Read.

What matched: the frame statements rewritten at `25a0ce7df` agree with the target. *Scope* item 6 names the one-entry and link checks, the version and `PlistBuddy`. S7's givens and its *Verifiable how* cell name the cases `update-trust-system.test.ts` holds. Both `add` operations of `## Rule changes` say the app checks the signature, the notarization and the version before Electron's updater takes the app. The chosen row at `frame/plan.md:33` says Electron's updater reads no notarization and no version. Each of the four `from:` lines stands once in `docs/` at the target. `git grep -c -F` on each printed 1, in `docs/architecture.md` or `docs/architecture.ko.md`, and the merge changed no file of `docs/`. Executed and read.

The correction row at `frame/plan.md:100`, for *Scope* item 7, states what the target holds. The row at `:99` still corrects S7's words "hands nothing to Electron's updater", which the rewrite kept. Read.

The test files added no case that covers nothing its group covers. The new system cases run the Mac's own `lstat`, `ditto` and `PlistBuddy`, and the stand-in rows of `update-trust.test.ts` hold the order and the words. Read.

One subject: `apps/desktop/src/renderer/index.html` holds the markup and styles of the one page the window draws, and the fix range did not change it.

One subject: `apps/desktop/src/renderer/renderer.ts` wires the window's parts, and the fix range only swapped the import and the action of `./update`, with no line added.

One subject: `apps/desktop/src/renderer/shared.ts` holds the state the window keeps, and the fix range did not change it.

One subject: `apps/desktop/test/screenshots-views.ts` holds each view's way to the front, and the fix range did not change it.

The four lines `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` printed are judged as follows:
- `paired bodies 17 tokens`, through `package.test.ts:231` and `:235`: each pins one arm of `updateConfigFinding` and its own sentence, and the other cases of the line share only a body's size, so each case stands.
- `paired bodies 47 tokens`, `update-source.test.ts:61` with `view-connection.test.ts:163`: they cover `updatesItself` and `noticeWithout` and share only the shape of three assertions, so the case stands.
- `paired bodies 77 tokens`, `update-trust-system.test.ts:116` with `:122`: the first holds `lstat` not following the entry's link and the sentence "holds no app", and the second holds `readdir` listing a second entry and the sentence "more than one entry". Each is the only case of its arm on the Mac's own tools, so both stand.
- `unreached export apps/desktop/test/screenshots.ts:12 VIEWS`: the file reads `VIEWS` itself, the `export` stood unimported at the merge base, and the fix range does not touch the file, so the list stands.

## Nits

| What differs | Location |
|---|---|
| The row records the decision on the trust check's new arms as a rewrite of *Scope* item 6, S7 and the chosen row in place, and does not open with "Which frame statement this corrects:". `skills/implement/orchestration.md` has a decision stand as a correction row and rewrites in place only the parts a script reads. The rewritten sentences agree with the target, so no reader builds from a wrong one. | `agentory/threads/1797232018-the-installed-app-does-not-update-itself-from-github-releases/frame/plan.md:101` |
| S7, rewritten at `25a0ce7df`, keeps the words "hands nothing to Electron's updater" that the correction row at `frame/plan.md:99` corrects, so the sentence and the row stand side by side. | `agentory/threads/1797232018-the-installed-app-does-not-update-itself-from-github-releases/frame/design.md:108` |
| The `check:` lines of both `add` operations name `update.test.ts` and `package.test.ts`, and neither file holds the signature, notarization or version check that the rewritten `to:` states. `update-trust.test.ts` and `update-trust-system.test.ts` hold it. | `agentory/threads/1797232018-the-installed-app-does-not-update-itself-from-github-releases/frame/design.md:144`, `:149` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite at the target. The fix pass's close names its runs at `c5a4bf129` and `0d699ecce`, and this round took no run whose only question is whether the build's cases pass. | `trail/rounds/round-1.md`, the two close blocks | the orchestrator, by its broad run |
| Whether Squirrel.Mac skips hidden folders in its search of the unpacked zip, as fix pass 1's `answer:` reads its source. The check counts hidden names whatever Squirrel.Mac does, so no verdict here stands on it. | `apps/desktop/src/main/update-trust.ts:76` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `bash <scratch>/test_tmp_trust_probe.sh <scratch>` | A zip of `Probe.app` beside `.hidden/Probe.app` unpacked into the two names `.hidden` and `Probe.app`. A zip of `Probe.app` beside a `__MACOSX` folder holding an app and `._Probe.app` made `ditto -x -k` exit 1 with "File exists". A zip that `ditto -c -k --sequesterRsrc --keepParent` wrote of an app with an extended attribute unpacked into `Probe.app` alone. An app whose `Info.plist` is a link to a copy outside the bundle failed to sign and failed `codesign --verify --deep --strict` with exit 1, as did one whose `Info.plist` is a link to `Resources/real.plist` inside it. |
| `node <scratch>/test_tmp_trust_module.mjs <scratch>/clone/apps/desktop/src/main/update-trust.ts <scratch>` | `updateTrust(systemTrust(...))` with `0.9.0` offered answered, for apps signed ad hoc: the crafted two-line string, untrusted with the whole string inside "The downloaded app is Owlery ..., not the 0.9.0 the release offers" (191 characters); a string of 5,000 digits, "names no version"; " 0.9.0" with a line end, past the version check to "The running app's signature names no team"; a dictionary, "The downloaded app is Owlery Dict {" with its key. |
| `strings <root>/node_modules/.pnpm/electron@45.3.3/node_modules/electron/dist/Electron.app/Contents/Frameworks/Squirrel.framework/Versions/A/Squirrel` searched for `ditto` | The binary names `/usr/bin/ditto`, `unzipArchiveAtURL:intoDirectoryAtURL:` and "Starting ditto task failed with error". |
| `git grep -c -F <from>` at `80db6761b` over `docs/`, once for each of the four `from:` lines of `## Rule changes` | Each printed 1. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` | Exit 0. It named `index.html` (1870 lines, 1853 at the merge base), `renderer.ts` (868, 864), `shared.ts` (819, 817) and `screenshots-views.ts` (999, 998). |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` | Exit 0. The four lines are judged under `## Confirmations`. |
