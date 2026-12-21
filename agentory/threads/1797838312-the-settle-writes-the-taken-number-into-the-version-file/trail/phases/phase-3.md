# Phase 3: 1797838312-the-settle-writes-the-taken-number-into-the-version-file

## What this phase found

**The frame holds at HEAD for this phase.** `frame/plan.md` *Technical context* names the files phase 3 changed as they stand. H5 and H6 are built as stated. *Scope* item 8 and the six operations `d411a8b06` added stand in `apps/desktop/src/renderer/view/settings.ts#SETTLES_SAYS`, `docs/design.md`, `docs/design.ko.md`, `docs/architecture.md` and `docs/architecture.ko.md`. So do the operations on the close's sentence of settled and on the opening's sentence. A probe in the crafter's scratch directory, `test_tmp_ops.py`, read each of the twenty operations of *Rule changes* and searched its document (`executed` at `2cff1efde`). It found each `to` there and no `from` that its own `to` does not hold.

**Decisions the frame did not state, each with no reader the frame names breaking on it.** All stand in `apps/desktop/src/daemon/`.

- `release-close.ts#CloseFacts` takes `number`, the release's number, and `version: VersionOwed`, what the version files owe at the tip. `closeMergeOwed` takes the same two for the head. `release-number.ts#numberOwed` gives `version: { is: "none" }` and an empty `number`, which `closeOwed` reads only where a version file holds the close. Grounds: the number's step reads the work and the open pull requests alone, as its docstring says. Judged against #1673's N1 to N3.
- The version is read after the settle in both decisions. `closeOwed` reads the work, then the open pull requests, then the settle's directories, then the version. `closeMergeOwed` reads the version after the head's directories and before the reads of GitHub. Grounds: the settle's sentence names what the settle removes, and a person who settles by hand mends both. Judged against `frame/design.md` H5, which orders none of them.
- The sentences are `closeSays.versionWaits` for the tip and `closeSays.versionHeld` for the head. Each names every file of a move with the version it names, and the number. For a refusal, each quotes the refusal's own sentence (`version-files.ts#versionOwed`). C1 and C2 ask for the files and the number, or the reason the key or a file did not read.
- `daemon-release-close.ts#openClose` reads the version files at the tip, against `release.version` as the store holds it after the number's step (C4). It reads them beside `settle.ts#readSettledAt`, at every read, as that read is made. It hands the result to the settle through `daemon-release-settle.ts#SettleFacts.version`. `startSettle` no longer reads the tip itself, and still reads a judgment's commit itself (`settleAt`). This takes the offer `trail/phases/phase-2.md` made: one read of git fewer at each read of the close. `startSettle` has no other caller. `merge` reads the version at the head GitHub names for the release's pull request.
- H6's sentence is `release-opening.ts#VERSION_MOVE`. `versionMoveSays` and `openingParagraph` both carry it. It names the key and its file `agentory/config.json` by `version-files.ts#VERSION_FILES_KEY` and `#CONFIG_FILE`, since H1 reads the key in the tree at a commit.
- `SETTLES_SAYS` writes the key as "Version files" in quotation marks, where `docs/design.md` writes it as a code span. The dialog draws its text as plain text, and its other names stand in quotation marks, as "Open a release…" does.

**The places outside the policy root that state what this phase changes** (the `left to the build` row of `frame/plan.md` *Alternatives considered* on further places). The phase rewrote the docstrings of:

- `release-close.ts`: its header, `CloseFacts`, `closeOwed`, `closeMergeOwed` and `closeSays`.
- `daemon-release-close.ts`: its header, `openClose` and `merge`.
- `daemon-release-settle.ts`: its header, `SettleFacts` and `startSettle`.
- `release-number.ts#numberOwed`, and in `release-opening.ts` `openingParagraph`, `routingSays` and `versionMoveSays`.
- `settle.ts`: `SettledReading.unsettled` and `readSettledAt`. These said that a commit with no unsettled directory reads settled. They now say that this is the records' part of settled.
- `renderer/view/settings.ts#SETTLES_SAYS`.

`apps/desktop/test/release-settle-world.ts` now exports `versionTip`. It moved there from `daemon-release-settle.test.ts`, its body unchanged, so `daemon-release-number.test.ts` pushes the same tip.

**A statement this phase leaves, which no operation names.** The paragraph of `docs/architecture.md` *Code runs the order, the orchestrator judges* that opens **Once every work item of a release that is not archived has merged** has a bold first sentence. That sentence, and its Korean twin in `docs/architecture.ko.md`, name the work, the open pull requests and the settle as what the release's pull request waits for. They do not name the version files, which the paragraph's later sentence now names. The build writes the policy root only by the operations of *Rule changes* (`skills/implement/SKILL.md` *Document layout*). `gaps.md` *Not done* names the sentence.

**Cases, and how each scenario is held.**

- C1 and C3 are held by cases of `release-close.test.ts` and by a case of `daemon-release-close.test.ts` with the repository's setting off. In that case the close waits with the sentence and opens no pull request. Once a change into the branch moves `VERSION`, it opens, merges and tags.
- C2 is held by a case of `release-close.test.ts`, and by a case of `daemon-release-close.test.ts`. In that case GitHub names a head whose `VERSION` names the marker, though the tip holds the number. The second case holds the seam of `merge`'s read at the head. No other case fails where that read is taken out, because the close's read of the tip just before the merge reads the same commit.
- C4 is held by `daemon-release-number.test.ts`'s N6 case, which now pushes `VERSION` and `app/package.json` at the planned number `0.8.0`. The settle's commit moves them to `0.9.0`, the number taken. The phase first wrote a case of its own on the whole close. `agentic mutate` showed that a read against the number as the read began survived it, since the number was taken in an earlier read there. The phase removed that case and extended N6, where a judgment ends while a read waits.
- O1 is held by the cases of `release-opening.test.ts`, which pin the sentence and that it names no number. It is also held by `daemon-releases.test.ts` and `release-opening-proposal.test.ts`, which pin the paragraph and the routing an opening hands over.

**The view of the screenshot run that draws the settings dialog's sentence** is `settings` of `apps/desktop/test/screenshots.ts#VIEWS`. `apps/desktop/test/screenshots-views.ts` gives it as `readySettings(show.inbox, openSettings)`, which opens the repository's settings from its menu in the sidebar (`read`). A daemon of this build sends `settlesReleases` for every repository (`daemon-repositories.ts#repositoryOf`), so the box and its sentence stand in that dialog. Whether the shot's frame shows the sentence is for the orchestrator's run to read, and `gaps.md` holds its row.

**Census of the tests that read the phase's paths.** `node apps/desktop/scripts/tests-reading.mjs` over the 19 paths the phase changed printed 255 files. Of these, 184 are of the layers `logic`, `process`, `daemon` and `pty`, and 71 of the layer `app`. The phase ran the 184 in one command and the 71 under `test:app`, as `docs/testing.md` *The runs of a work item* asks of a phase that changed what the built app is built from. `test:app` skipped 12 of the 71 whole, and `gaps.md` holds their row.

**Runs** (each in `apps/desktop` unless it says otherwise). The run of the 184 files was at `82166c2f4`. `2cff1efde` changed docstrings of `settle.ts` alone, and the typecheck and the three files after it ran at that commit. The slowed run and `test:app` ran there too.

```
node scripts/test-in-electron.mjs test/release-close.test.ts test/release-opening.test.ts test/release-opening-proposal.test.ts test/view-settings.test.ts test/release-number.test.ts
      Tests  98 passed (98)
node scripts/test-in-electron.mjs test/daemon-release-close.test.ts test/daemon-release-number.test.ts test/daemon-releases.test.ts test/daemon-release-settle.test.ts test/daemon-release-settle-judgment.test.ts
      Tests  100 passed (100)
node scripts/test-in-electron.mjs <the 184 files of the census above, in one list>
      Tests  2206 passed (2206)
node scripts/test-in-electron.mjs test/settle.test.ts test/citations.test.ts test/file-sizes.test.ts
      Tests  49 passed (49)
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-release-close.test.ts test/daemon-release-number.test.ts test/daemon-releases.test.ts test/daemon-release-settle.test.ts
      Tests  87 passed (87)
OWLERY_BACKGROUND=1 pnpm run test:app
      Tests  439 passed | 18 skipped (457)
pnpm run typecheck
> tsc --noEmit
node scripts/documents-check.mjs     (at the top)
The documents' leg passed: 8 documents, each with its Korean twin.
```

The first two runs were at the code of `ee702ff67`, without the C2 case of `928cb6ec8` and the change of N6 in `82166c2f4`. Both of those ran in the run of the 184 files. The `test:app` run ended `Test Files  59 passed | 12 skipped (71)`.

The promise of O1, that the next opening tells the release's first pull request to move the version to the next marker, ran as `daemon-releases.test.ts`'s case. That case reads the routing an opening hands over and the line of the version in that work item's frame stage's prompt, and it passed in the run of the 184 files. Its run from the built app against GitHub is Q1's of `frame/questions.md`.

**Mutation claims.** `agentic mutate` broke these units of `release-close.ts`:

- the version's hold in `closeOwed` and in `closeMergeOwed`, and each side of `versionHolds`;
- the word for one file in `versionWaits`, the list of files `namesOf` gives, and the refusal's sentence in both sentences;
- the order of the version after the settle, in each decision, by a version check put before the settle's.

It broke the seam `release-number.ts#numberOwed` to `closeOwed`, by a refusal in place of none. It broke `release-opening.ts`: the paragraph's and the routing's use of `VERSION_MOVE`, and its marker. It broke both sentences of `SETTLES_SAYS` that the phase changed, each back to the text before.

It broke these seams of `daemon-release-close.ts`: the number `openClose` reads the version against, the version it hands the settle, the version and the number it hands `closeOwed`, the commit `merge` reads at, and the number it hands `closeMergeOwed`. It broke the version `startSettle` takes from `SettleFacts`. The one survivor of the first call on `daemon-release-close.ts` was the number of `openClose`'s read, which the extended N6 case shows red, as the second call there prints. Its failing line reads `expected '0.8.0\n' to be '0.9.0\n'`, at the version of the settle's commit.

```
agentic mutate src/daemon/release-close.ts [8 --replace pairs] --tests "node scripts/test-in-electron.mjs test/release-close.test.ts test/release-number.test.ts --bail 1" --out <scratch>/mutants-rc
agentic mutate: 8 mutants, 8 red, 0 SURVIVED, 0 with no verdict (104.4s)
agentic mutate src/daemon/release-close.ts [2 --replace pairs, each a version check before the settle's] --tests "node scripts/test-in-electron.mjs test/release-close.test.ts --bail 1" --out <scratch>/mutants-rc2
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (2.6s)
agentic mutate src/daemon/release-number.ts --replace 'unsettled: [], version: { is: "none" } })' 'unsettled: [], version: { is: "refused", says: "x" } })' --tests "node scripts/test-in-electron.mjs test/release-number.test.ts --bail 1" --out <scratch>/mutants-rn
red: the cases failed against the mutation (exit 1) (2.2s)
agentic mutate src/daemon/release-opening.ts [3 --replace pairs] --tests "node scripts/test-in-electron.mjs test/release-opening.test.ts test/release-opening-proposal.test.ts --bail 1" --out <scratch>/mutants-ro
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (3.6s)
agentic mutate src/renderer/view/settings.ts [2 --replace pairs] --tests "node scripts/test-in-electron.mjs test/view-settings.test.ts --bail 1" --out <scratch>/mutants-vs
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (2.2s)
agentic mutate src/daemon/daemon-release-close.ts [6 --replace pairs] --tests "node scripts/test-in-electron.mjs test/daemon-release-close.test.ts test/daemon-release-number.test.ts test/daemon-release-settle.test.ts --bail 1 -t 1698" --out <scratch>/mutants-drc
agentic mutate: 6 mutants, 5 red, 1 SURVIVED, 0 with no verdict (81.5s)
agentic mutate src/daemon/daemon-release-close.ts --replace 'versionAt(folder, tip, release.version)])' 'versionAt(folder, tip, asRead.version)])' --replace 'unsettled, tip, version, personMerges }' 'unsettled, tip, version: { is: "none" as const }, personMerges }' --tests "node scripts/test-in-electron.mjs test/daemon-release-number.test.ts --bail 1 -t N6" --out <scratch>/mutants-drc2
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (53.4s)
agentic mutate src/daemon/daemon-release-settle.ts --replace '  const { version } = facts;' '  const version: VersionOwed = { is: "none" };' --tests "node scripts/test-in-electron.mjs test/daemon-release-settle.test.ts --bail 1 -t 1698" --out <scratch>/mutants-drs
red: the cases failed against the mutation (exit 1) (209.4s)
```

`<scratch>` is the crafter's scratch directory, outside the repository.

**No `seen red` claim.** Each case the phase added or changed pins a line the phase adds to a unit, or a text the phase changes. A mutant that takes that line out, or puts the text back as it stood before the change, showed each case red, in the claims above.

**Not available in this run**: the `Fast checks` key is absent from `agentory/config.json`, so no such command ran.
