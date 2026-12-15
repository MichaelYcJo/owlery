# Phase 1: 1797232018-the-installed-app-does-not-update-itself-from-github-releases

## What this phase found

In this record `<root>` is the repository's top, `<scratch>` the crafter's scratch folder of this phase outside the repository, and `<run folder>` the folder `package:verify` makes under the system's temporary folder.

**The frame holds for this phase.** `frame/plan.md` *Judgments of the run* holds no correction row, so the frame was read as its sections state. Each file *Technical context* names for the package stands, and *Scope* items 1, 2, 3 and 12 were built as stated. Judged against `frame/design.md` *Scope*, *Data & interfaces* H1 and H2 and S15, and `frame/plan.md` *Phases*.

**Decisions the frame leaves to the build, each with its grounds.**

- The upload step learns the release's files from a list that the package command writes: `out/release-files.txt`, one name a line, from `releaseFiles` of `apps/desktop/src/package/package.ts`. The frame says the upload step attaches the files of H1 "where the package step wrote them", and it names no handover between the two steps. With the list, which files a way of signing carries is decided once, in code a case reads, and the workflow's shell holds no second copy of that decision. No later phase reads the list. The round reads the step in `.github/workflows/package.yml`, as the *Verified by* cell of phase 1 states. Judged against `frame/plan.md` *Alternatives considered*, the chosen row that opens "The update's files are built and attached only on the Developer ID way", and `skills/core/SKILL.md` *The rule a mechanism is kept against* (a fact has one source).
- The zip's name is pinned in the Developer ID way's configuration, as `mac.artifactName` `Owlery-${version}-arm64-mac.${ext}`, and is not left to the packager's default. H1 names the zip `Owlery-<version>-arm64-mac.zip`, and the package command now refuses a run in which the packager did not write each file of the list. A default that a later packager changes would then fail the first signed release's run, which only the owner's run of Q2 takes. `.dmg` keeps `dmg.artifactName`, which the packager reads before `mac.artifactName`. The probe below shows both names. Judged against `frame/design.md` H1.
- `package:verify` checks the presence of `Contents/Resources/app-update.yml` against the signature, and not its content. H2 makes its presence the one mark of a build that can update itself. The content is the packager's rendering of `PUBLISH`, which a case of the configuration pins. Judged against `frame/design.md` H2 and *Scope* item 2.
- `electron-updater` 6.8.11 stands in `dependencies` of `apps/desktop/package.json`, beside `ws` and `node-pty`, which the app loads at run time. The packager therefore copies it and its eight dependencies into the app's `node_modules` (executed: the ad hoc package's `Contents/Resources/app/node_modules` lists `electron-updater`, `builder-util-runtime`, `fs-extra`, `js-yaml`, `lazy-val`, `lodash.escaperegexp`, `lodash.isequal`, `semver` and `tiny-typed-emitter`). This is not the choice of the `left to the build` row "Whether `electron-updater` is bundled into the main script or stands in the package's `node_modules`": that choice is made where the main process imports the library, in phase 2. Judged against *Scope* item 12.

**What phase 2 needs.**

- `apps/desktop/build.mjs` bundles `src/main/main.ts` with the externals `electron`, `node-pty`, `ws`, `bufferutil` and `utf-8-validate`. An import of `electron-updater` from the main process is therefore bundled into `dist/main.js` unless phase 2 adds it to those externals. Where phase 2 bundles it, the copy in the package's `node_modules` is not loaded, and the dependency can move to `devDependencies`.
- The packager writes `updaterCacheDirName: '@owlerydesktop-updater'` into the app's `app-update.yml`, from the package's name `@owlery/desktop`. The library keeps its downloaded zip under that name in the person's cache folder.
- The packager writes `latest-mac.yml` with `path: Owlery-<version>-arm64-mac.zip`, and its `files` list holds the zip and `Owlery-arm64.dmg`, each with its `sha512` and its size.
- `PUBLISH` of `apps/desktop/src/package/package.ts` names the owner and the repository of the releases. H3, the releases page, is that repository's `/releases/latest`.

**The probe of the Developer ID way's configuration.** No machine of the run holds the certificate, so the probe packaged the configuration of `packagerConfig("developer-id", …)` with its signing changed to ad hoc (`identity: "-"`, `notarize: false`, no `forceCodeSigning`, no icon), into a folder of `<scratch>`, at `6b0e33757`. The probe file `<scratch>/test_tmp_devid.mjs` ran once:

```
node <scratch>/test_tmp_devid.mjs <root>/apps/desktop <scratch>/probe-out
expected: Owlery-arm64.dmg latest-mac.yml Owlery-0.8.0-arm64-mac.zip Owlery-0.8.0-arm64-mac.zip.blockmap
```

The folder then held `latest-mac.yml`, `Owlery-0.8.0-arm64-mac.zip`, `Owlery-0.8.0-arm64-mac.zip.blockmap`, `Owlery-arm64.dmg` and `Owlery-arm64.dmg.blockmap` (executed: `ls`), and the app held `Contents/Resources/app-update.yml` reading `owner: MichaelYcJo`, `repo: owlery` and `provider: github` (executed: `cat`). So each name `releaseFiles` lists for the Developer ID way is a file the packager writes. The signing and the notarization of that way stay Q2's.

**The check of the update configuration, seen refusing on a package.** `package:verify` run on the probe's `.dmg`, an app signed ad hoc that holds the update configuration, failed at the new check, after its twelve earlier checks held:

```
pnpm --filter @owlery/desktop run package:verify <scratch>/probe-out/Owlery-arm64.dmg
package:verify: FAILED the update configuration: the app is not signed with a Developer ID certificate and holds Contents/Resources/app-update.yml, so it would ask GitHub for an update it cannot install
```

The run left its files in `<run folder>`, as the command does where a check does not hold, and the crafter removed that folder.

**The cases, seen red under mutation.** Each new case covers a unit this phase adds, so each was shown red by `agentic mutate` on `apps/desktop/src/package/package.ts` at `6b0e33757`, sixteen mutants in one call. The breaks: the publish configuration given to the ad hoc way (1) and taken from the Developer ID way (2); the zip target given to the ad hoc way (3) and taken from the Developer ID way (4); `mac.artifactName` given to the ad hoc way (5) and taken from the Developer ID way (6); another owner in `PUBLISH` (7); another zip pattern (8); the ad hoc arm of `releaseFiles` removed (9); `latest-mac.yml` left out of the Developer ID list (10); each arm of `updateConfigFinding` turned off (11, 12); the removal of an earlier run's files removed (13); the check that the packager wrote each file emptied (14); the write of the list removed (15); and the files left out of what `packageApp` answers (16). The case each mutant's run failed first: 1 and 5, `packagerConfig` "names no publish configuration and no zip in the ad hoc way"; 2, 4 and 7, `packagerConfig` "names this repository's GitHub releases and a zip of the app for arm64"; 3, `packagerConfig` "hands the packager the app as a folder"; 6 and 10, `releaseFiles` "lists the update's files beside the .dmg"; 8, 13 and 14, `packageApp` "refuses where the packager wrote no file the release carries"; 9, 15 and 16, `packageApp` "lists the files the release carries in out/release-files.txt"; 11, `updateConfigFinding` "refuses an app signed with a Developer ID certificate that holds no update configuration"; 12, `updateConfigFinding` "refuses an app signed otherwise that holds the update configuration". The mutation claim:

```
agentic mutate apps/desktop/src/package/package.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/package.test.ts --bail=1" --out "<scratch>/mutants-package-ts" --replace <16 pairs, as listed above>
agentic mutate: 16 mutants, 16 red, 0 SURVIVED, 0 with no verdict (34.7s)
```

The case of `packagerConfig` that asserts the ad hoc way names no publish configuration passes against the code before the change, so its red is mutant 1 and mutant 5, each the guard it names removed, as `skills/agent-contract/SKILL.md` rule 15 asks.

**Seams.** The change splits no module and removes, moves or narrows no behaviour a case held: the existing cases of `apps/desktop/test/package.test.ts` pass unchanged. So no seam of `skills/verify/SKILL.md` *The narrow command still has to be able to fail* was broken. The call of `updateConfigFinding` inside `verifyPackage` has no case, because `verifyPackage` runs on a packaged `.dmg`. The two runs of `package:verify` hold it: the ad hoc package's run passed it, and the probe package's run failed on it, as quoted above.

**The suites, at `6b0e33757`, run in `apps/desktop`.**

- `pnpm run typecheck`: exit 0.
- `node scripts/test-in-electron.mjs test/package.test.ts test/citations.test.ts test/file-sizes.test.ts test/role-bundle-shared-skills.test.ts test/case-candidates-new.test.ts test/case-candidates.test.ts test/korean-receiver.test.ts test/launcher-words.test.ts test/records-place-workflow-text.test.ts`: exit 0, "Test Files  9 passed (9)".
- `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/package.test.ts`: exit 0, "Tests  36 passed (36)".
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/records-dialog.test.ts`: exit 0, "Tests  3 passed (3)". The *Verified by* cell of phase 1 names no command of the built-app suite, and this file is of the layer `app`, so it ran under that suite's command.

The set is what `node apps/desktop/scripts/tests-reading.mjs` printed for each changed path. For `apps/desktop/src/package/package.ts` it printed `citations`, `file-sizes`, `package` and `role-bundle-shared-skills`. For `apps/desktop/scripts/package.mjs` it printed `case-candidates-new`, `case-candidates` and `citations`, and for `.github/workflows/package.yml` it printed `citations`. For `pnpm-lock.yaml` it printed nothing. For `apps/desktop/package.json` it printed every one of the suite's 494 test files, which is a run of the whole suite. Contract rule 2 gives the whole suite to the broad gate, and `skills/verify/SKILL.md` gives a dependency bump's checks to it too, in the row "A merge, or a dependency bump". So the phase ran only the four files `PATH_READERS` of `scripts/suite-reads.mjs` names for `apps/desktop/package.json`: `korean-receiver`, `launcher-words`, `records-dialog` and `records-place-workflow-text`. The rest of the suite is `unverified`, and the orchestrator's broad run answers it.

**The run on the real path, at `6b0e33757`, on the build's machine.** These runs cover the half of the issue's second *Done when* line in which a build without the signature offers no update. Each ran with the five signing variables taken out of its environment:

```
pnpm --filter @owlery/desktop run package
The release's files, listed in <root>/apps/desktop/out/release-files.txt: Owlery-arm64.dmg
```

```
pnpm --filter @owlery/desktop run package:verify
size <root>/apps/desktop/out/Owlery-arm64.dmg: 128416068 bytes; the app copied out of it: 297920 KiB on disk (du -sk)
```

`package:verify` exited 0, and the line before its last reads "ok   the app holds no Contents/Resources/app-update.yml, so it asks GitHub for no update". `out/release-files.txt` held `Owlery-arm64.dmg` alone, and `out/` held no `latest-mac.yml` and no zip (executed: `cat`, `ls`).

**Policy documents.** No sentence of `docs/` that carries no operation's `from:` was made false. `docs/architecture.md` *Platforms and their order* says the app ships as a `.dmg` attached to the release of its tag. The sentence "The update from GitHub Releases is issue #266's." is the `from:` of an operation of `frame/design.md` `## Rule changes`, which the release's settle writes. `docs/roadmap.md` *Releases and the tracker* says the workflow creates the draft "with the `.dmg` attached". Both sentences hold, since the `.dmg` is attached in both ways.

**No `Fast checks` key.** `agentory/config.json` declares none, so no run of it was made.
