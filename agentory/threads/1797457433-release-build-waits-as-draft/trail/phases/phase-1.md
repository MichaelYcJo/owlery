# Phase 1: 1797457433-release-build-waits-as-draft

## What this phase found

**The frame held.** Its coordinates (`frame/design.md` G1 to G12) read true at HEAD, and the build kept every `chosen` row. The row `releaseRows` returns gained a field `draft`, the address of the press, null where the row offers none, and its fourth parameter is the repository's `drafts`; this is the join of D1 and D6, placed in `apps/desktop/src/renderer/view/release.ts` as D6 says. The press and its pointer text take the form of "A button" (D8) and the inbox's `DRAFT_OPENS` (D5).

**Choices taken from `left to the build` rows.**

- L1, the words. The sentence is "Its build waits as a draft on GitHub, to be published." (`RELEASE_DRAFT_SAYS`), the label is "Open the draft" (`RELEASE_DRAFT_OPENS`), and the pointer text is the inbox's own `DRAFT_OPENS`, "Opens the draft on GitHub, where it is edited and published", since both presses open the same page. Grounds: nothing but the window reads them; judged against `frame/design.md` A1, whose "says to a pointer what it opens" the shared text answers. Read by the inspector and by the screenshots.
- L2, the scene. `SCENE_RELEASES` gained a fourth release, 0.3.0, closed, whose tag the stand-in's draft `v0.3.0` names, and the view `release` types 0.4.0 in place of 0.3.0, since the typed version is the one the plan cuts and a stored release of the same version would answer it. The stand-in and the view `drafts` are untouched, as `frame/design.md` *Scope* item 4 asks. The closed 0.1.0 stays the scene's published case (A3), and the closing 0.2.0 and the open 0.2.1 are the scene's A4 cases. Read by the screenshot run's inspector.
- L3, the run on the real path. The probe was one file `test_tmp_real_path.test.ts` of the built-app layer, copied into `apps/desktop/test/` for its one run and removed after it. It started the built app with `OWLERY_BACKGROUND=1` on a run folder of its own, through `BuiltApp.start` with `gh` set to the person's own `gh` (its folder first on the daemon's `PATH`), on a temporary checkout whose `origin` is `https://github.com/MichaelYcJo/owlery.git` and which holds a records place, and with a `releases.json` of two closed releases, 0.9.0, which `gh release list` read `Draft` before and after the run, and 0.1.0, which the repository's drafts do not name. It opened the dialog from the repository's menu and read the rows. It pressed nothing and wrote nothing to GitHub.

**The run on the real path**, 2026-12-17. The dialog's rows read:

```
Release 0.9.0, on release/v0.9.0: closed, tagged v0.9.0 on the merge commit 4b825dc. Its build waits as a draft on GitHub, to be published. || Open the draft|Opens the draft on GitHub, where it is edited and published
Release 0.1.0, on release/v0.1.0: closed, tagged v0.1.0 on the merge commit 4b825dc.
```

The address the 0.9.0 press holds is not in the page's markup, since the window's `openLink` takes it at the press, so the run read the address of the inbox's draft row of the same tag in the same window, which comes from the same drafts: `https://github.com/MichaelYcJo/owlery/releases/tag/untagged-ef029f1f310380d3c716`, the address G1 read through `gh api graphql`. That the press hands that address to `openLink` is held by the case of `apps/desktop/test/draft-releases-view.test.ts` through the opener, and not by this run. The run proves that the daemon's real read of GitHub joins a closed release by the tag GitHub gives, and nothing else.

**Seen red.** The case of `apps/desktop/test/view-release.test.ts` that holds A1 to A4 and A7 is shown red by breaking each unit it covers in `apps/desktop/src/renderer/view/release.ts`, in one batch of `agentic mutate`:

```
agentic mutate apps/desktop/src/renderer/view/release.ts --replace 'draft.tag === releaseTag(release.version)' 'draft.tag !== releaseTag(release.version)' --replace 'draft: waiting.url }' 'draft: null }' --replace ' ${RELEASE_DRAFT_SAYS}`, draft' '`, draft' --replace 'drafts: readonly DraftRelease[] = []' 'drafts: readonly DraftRelease[] = [{ ... "v0.3.0" ... }]' --tests "sh -c 'cd apps/desktop; node scripts/test-in-electron.mjs test/view-release.test.ts --bail 1'"
agentic mutate: 5 mutants, 4 red, 1 SURVIVED, 0 with no verdict (4.5s)
```

The batch's first mutant, which let an open release into the closed branch (`release.state === "closed" || release.state === "open"`), survived, and is equivalent: an open release returns at the branch above it, so the closed branch never sees one, and A4 stands on that early return. Two more, `findLast` in place of `find` and a refusal where more than one draft stands, each fail the case's A2 line:

```
agentic mutate apps/desktop/src/renderer/view/release.ts --replace 'drafts.find((draft) => draft.tag === releaseTag(release.version))' 'drafts.findLast(...)' --replace 'if (waiting === undefined) return' 'if (waiting === undefined || drafts.length > 1) return' --tests "sh -c 'cd apps/desktop; node scripts/test-in-electron.mjs test/view-release.test.ts --bail 1'"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (2.1s)
```

**Seams broken.** The seam of the join is `view/release.ts#releaseRows` to `release-dialog.ts#showRelease` (the `drafts` argument and the field `draft`), and the seam of the press is `release-dialog.ts` to the window's `openLink`. Each is held by the case of `apps/desktop/test/draft-releases-view.test.ts` whose title opens "says in the dialog Open a release that a closed release's build waits as a draft", which a case of the unit file cannot reach. The breaks, in one batch on `apps/desktop/src/renderer/release-dialog.ts`:

```
agentic mutate apps/desktop/src/renderer/release-dialog.ts --replace 'releaseRows(held.releases, repository.folder, dialog, repository.drafts)' 'releaseRows(held.releases, repository.folder, dialog)' --replace 'openLink(address)' 'openLink(row.version)' --replace 'if (row.draft !== null) {' 'if (row.draft === null) {' --replace ', title: DRAFT_OPENS }' ' }' --timeout 900 --tests "sh -c 'cd apps/desktop; OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/draft-releases-view.test.ts'"
agentic mutate: 4 mutants, 3 red, 1 SURVIVED, 0 with no verdict (438.3s)
```

The survivor was the removal of the pointer text, which the case did not assert. The case then gained the line that reads the button's `title`, and the same break alone, run once more, is red at that line:

```
agentic mutate apps/desktop/src/renderer/release-dialog.ts --replace ', title: DRAFT_OPENS }' ' }' --timeout 900 --tests "sh -c 'cd apps/desktop; OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/draft-releases-view.test.ts'"
red: the cases failed against the mutation (exit 1) (30.1s)
```

**The suites of the phase, at the commit that holds the pointer-text assertion.** `node scripts/test-in-electron.mjs test/view-release.test.ts test/file-sizes.test.ts test/citations.test.ts`: 3 files, 37 cases passed. `OWLERY_BACKGROUND=1 pnpm run test:app`: 50 files passed, 7 skipped, 372 cases passed, 13 skipped. `pnpm run typecheck`: exit 0. The listing of `node apps/desktop/scripts/tests-reading.mjs` for the changed paths names the built-app files, which `test:app` ran in one batch, and `test/file-sizes.test.ts`, `test/citations.test.ts` and `test/view-release.test.ts`, which the first command ran.

**The screenshot run**, `pnpm run screenshots` in `apps/desktop` with `OWLERY_SCREENSHOT_DIR` set to a folder of the scratch: 1 file, 1 case passed. The view `release` in Night watch dark and light was opened and compared: the closed 0.3.0 row says "Its build waits as a draft on GitHub, to be published." with the button "Open the draft" at its right, in the form of the row's other buttons (`quiet`), and the closed 0.1.0, the closing 0.2.0 and the open 0.2.1 rows say what they said before and hold no draft button. The two files of that view are committed under the work item's `screenshots/`. The view `drafts` was not opened again, since the stand-in's answer to the drafts read and the view's code are untouched.

**The case that was not written.** The built-app case of `apps/desktop/test/release-dialog.test.ts` was not extended: its stand-in answers no read of drafts, so the case that holds the press stands in `apps/desktop/test/draft-releases-view.test.ts`, whose stand-in does, and which already starts the app on a repository with a remote at a GitHub address. That file gained a records place committed in the first repository and a closed release in the run folder, which no other case of it reads.
