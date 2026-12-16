# Phase 3: 1797364917-daemon-closes-a-release

## What this phase found

**The frame held for this phase, read against HEAD with the newest row of `frame/plan.md` *Judgments of the run* first.** That row opens with no `Which frame statement this corrects:`, so it corrects no frame sentence. It orders this build and decides round 1's finding 5, and the build took its decision as the spawn named it. The earlier correction row, on H3's code spans, was built in phase 2. G4 and G15 were opened in `apps/desktop/src/renderer/view/release.ts` and read as the frame states them. Phase 2's record names what this phase needed of `close`, and the store holds it as that record says.

**Departures from the frame.**

- A14 says that no release row offers a control for its close. The row of a release whose kept answer gave Owlery its merge under words that do not grant it offers the two answers on who merges it again. That is a control of the answer and not of the close, and the judgment row of round 1's finding 5 asks for it ("the window offers the question again"). The reader is the orchestrator, who writes the correction row of A14.
- The operations of `## Rule changes` that add the paragraph to `docs/architecture.md` and `docs/architecture.ko.md` were written in phase 2 as their `to` lines state them. This phase added two sentences to each paragraph and `apps/desktop/test/daemon-releases.test.ts` to each `check:` line. The first sentence states finding 5's decision: an answer that gave Owlery the merge under words other than the ones the dialog shows for it now is read as the person's, and the dialog asks it again. The second states A14: the dialog lists each release with what its close waits for, its pull request while it closes, and its tag and merge commit once it closed. Grounds: contract rule 14 has a change of what a person sees documented in the commit that makes it. The `to` lines of `frame/design.md` no longer match the documents, and the orchestrator rewrites them.
- The existing built-app case of `apps/desktop/test/release-dialog.test.ts` read the opened release's row as exactly `Release 0.8.0, on release/v0.8.0: open.`. The close reads a release once the store first lists it (`daemon-release-close.ts#storeChanged`), so the row now ends with the close's sentence after the word `open.`, and the case reads the row's start. The case's fact is the opening's (#919 A1 and A9), and it holds as it did.

**Gaps of the frame filled.** Finding 5's decision needs units that neither *Scope*, nor *Data & interfaces*, nor the phase's row of `frame/plan.md` names. The build made them, as the spawn ordered, and the reader of each is the orchestrator, who writes them into the frame, and the proofer.

- `protocol-release.ts#releaseMergeWords(by, into)` holds the words of the two answers, so the window shows them and the daemon compares them from one source. Owlery's now reads `Owlery merges it into <branch> and tags it when the release closes, once every check of its pull request has passed, Owlery's inspection among them`. It says the `inspection` condition of A5, which round 1's finding 3 asks the window to say.
- `protocol-release.ts#releaseMergeOf(release)` answers `owlery` only where the answer gave Owlery the merge with those words for the release's default branch, `asked` where it gave Owlery the merge under other words, and `person` otherwise. The close reads it in place of `answers.releaseMerge.by` (`daemon-release-close.ts#followClose`), and the dialog's row reads it.
- The message `answerReleaseMerge` (`protocol-release.ts#AnswerReleaseMerge`), its handler `daemon-releases.ts#ReleasesSubject.answerReleaseMerge`, and the store's `releases.ts#ReleaseStore.answerReleaseMerge` keep the answer again of a release that reads `open` or `closing` and whose answer reads `asked`. Any other is refused with a sentence. The window tells a refusal as it tells any refusal it routes nowhere else.
- The answer again starts no read of the close. The next timed read, at most two minutes later, reads it. No reader breaks on the wait: the close waits for the person until then, as it did before the answer.
- `releaseTag` moved from `release-opening.ts` to `protocol-release.ts`, unchanged, so the window names a closed release's tag from the same source. The census of its old place is the run below.
- `view/release.ts#RELEASE_MERGE_ASKED` is the sentence of a row that asks again, and `ReleaseRow.asks` the answers it offers.

**Choices taken from a `left to the build` row.**

- Row 27, the sentences of the window: an open release says `open.` and its close's sentence where one stands; a closing one says `closing through its pull request #<number>.` and the close's sentence; a closed one says `closed, tagged v<version> on the merge commit <seven characters>.`. A row that asks again adds `RELEASE_MERGE_ASKED` after the close's sentence. The cases of `test/view-release.test.ts` pin each. The reader is the person who reads the dialog.
- Row 28, the places that say Owlery closes no release: `git grep -n -i 'closes no release\|records this answer\|grants nothing' -- apps/desktop/src apps/desktop/role-bundle apps/desktop/test docs` at HEAD prints the comment of `protocol-release.ts#ReleaseAnswers`, which G15 says holds, the two places that name the earlier words on purpose (`RELEASE_MERGE_ASKED` and the doc of `releaseMergeOf`), and the cases and the screenshot scene that store the earlier words. The comment above the answers in `view/release.ts` no longer says it. The search is a sample of these wordings.

**A decision the next reader needs.** The screenshot run's scene stores three releases of its repository before the app starts (`test/screenshots-scene.ts#SCENE_RELEASES`): one closed, one closing through the scene's stored pull request with the earlier words of Owlery's answer, and one open whose remote the repository does not hold. The stand-in for `gh` in that run answers no read of the pull requests into a branch, so no open release there reaches a sentence of the work or the settle. Its row shows the sentence of a read that failed at the fetch, with git's words, which are the same at every read. The closing release's read asks `gh pr view` of the address the scene's other reads ask, which the run's check of the calls lets through. The dialog's list of releases grew to 22rem before it scrolls, so the three rows stand in the shot together (`apps/desktop/src/renderer/index.html`).

**Runs.** Each ran in `apps/desktop`, at the commit named, unless named otherwise.

- `agentory/config.json` holds no `Fast checks` key, so that run was not taken.
- `node apps/desktop/scripts/tests-reading.mjs` over the paths the phase changed at `817ea5299` printed 206 files. `node scripts/test-in-electron.mjs` over the 152 of the layers `logic`, `process`, `daemon` and `pty`, at `817ea5299` with `index.html` and `release-dialog.ts` of `767c9f536` written into the tree during the run: 150 passed. `test/chain-pull-request.test.ts` and `test/daemon-pull-request.test.ts` failed one case each on a wait, as in phases 1 and 2. Run again as a pair at `643b429cf`, `daemon-pull-request.test.ts` passed and `chain-pull-request.test.ts` failed at 92.1 s of the layer's 60 s; alone at the same commit it passed its 24 cases. Each failed in one run of two.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs` over the 54 files of the layer `app` at `4ac214d82`: 46 passed, 7 stayed skipped by their own variables, and `test/release-dialog.test.ts` failed both cases, as the departure above and a repository with no records root in the new case. After `643b429cf` changed the case, the file alone passed its 2 cases. `27b544c4e` changed `release-dialog.ts` after that batch, and `test/release-dialog.test.ts` ran again at it, slowed, below.
- `OWLERY_TEST_ALONE=1 OWLERY_BACKGROUND=1 OWLERY_SCREENSHOT_DIR=<scratch> pnpm --filter @owlery/desktop run screenshots` from the repository's top at `4ac214d82`, whose code is `c79f98ff8`'s: 158 shots in the theme the app opens in, light and dark, and the case passed. The two shots of the view `release` are committed in `screenshots/`. The run before it, at `817ea5299` and `767c9f536`, showed the row that asks again squeezed into a column one letter wide and then the third release cut out of view, and the two commits after each fixed it.
- `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-releases.test.ts test/daemon-release-close.test.ts`, the files of the layer `daemon` the phase changed, at `27b544c4e`: 25 cases passed. `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/release-dialog.test.ts`, the file of the layer `app` it changed, at the same commit: 2 cases passed.
- `pnpm run typecheck` at `27b544c4e` exited 0.
- `node scripts/documents-check.mjs` from the repository's top at `27b544c4e` printed that the documents' leg passed: 8 documents, each with its Korean twin.

**Seen red.** The new and changed cases of `test/view-release.test.ts` hold `view/release.ts` and the words of `protocol-release.ts`, which stood before the phase. They were shown red against the commit before it:

```
agentic red --from e9718b32c --tests "node scripts/test-in-electron.mjs test/view-release.test.ts" src/renderer/view/release.ts src/shared/protocol-release.ts
agentic red: red (exit 1 with the paths as e9718b32c holds them, exit 0 at HEAD 643b429cf; 0 of 2 paths did not stand at e9718b32c, and 0 files of HEAD's were taken out; 1.7s)
```

The new case of `test/daemon-release-close.test.ts`, *takes the merge as the person's where the answer gave Owlery the merge under words that do not grant it*, imports `releaseMergeWords`, a unit this phase adds, so its red is the mutant of `daemon-release-close.ts` below that puts back the read of `answers.releaseMerge.by` alone. The new cases of `test/releases.test.ts`, `test/daemon-releases.test.ts` and `test/release-dialog.test.ts` hold units this phase adds, and the mutants below show each red.

**Mutation.** Each batch ran in `apps/desktop` with `--timeout 0`, and the last line of each is the one it printed.

`releaseMergeOf` and `releaseMergeWords` of `protocol-release.ts`: the person's answer read as asked, an answer under other words read as Owlery's, and the words of each answer.

```
agentic mutate src/shared/protocol-release.ts --cwd . --timeout 0 --replace 'if (by === "person") return "person";' 'if (by === "person") return "asked";' --replace <3 more pairs> --tests "node scripts/test-in-electron.mjs test/view-release.test.ts --bail 1" --out <scratch>/mut-protocol
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (3.7s)
```

`view/release.ts`: the close's sentence of an open release, the pull request of a closing one, the merge commit and the tag of a closed one, the row that asks again read as asked only for the person's answer, the answers it offers, a closed release read as a later build's, the order of the answers, a closing release read as a later build's, and a closing release with no pull request.

```
agentic mutate src/renderer/view/release.ts --cwd . --timeout 0 --replace 'const waits = says === null ? "" : ` ${says}`;' 'const waits = "";' --replace <9 more pairs> --tests "node scripts/test-in-electron.mjs test/view-release.test.ts --bail 1" --out <scratch>/mut-view
agentic mutate: 10 mutants, 10 red, 0 SURVIVED, 0 with no verdict (7.8s)
```

`ReleaseStore#answerReleaseMerge` of `releases.ts`: a release of any state taken, the answer not written, a field of the answers the store does not know dropped, and the file not written.

```
agentic mutate src/daemon/releases.ts --cwd . --timeout 0 --replace <4 pairs> --tests "node scripts/test-in-electron.mjs test/releases.test.ts --bail 1" --out <scratch>/mut-releases
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (4.3s)
```

`ReleasesSubject#answerReleaseMerge` of `daemon-releases.ts`: the state's refusal, the refusal of a release that asks nothing, the refusal of an answer that is neither, the send of the lists, and the clock.

```
agentic mutate src/daemon/daemon-releases.ts --cwd . --timeout 0 --replace <5 pairs> --tests "node scripts/test-in-electron.mjs test/daemon-releases.test.ts -t answer --bail 1" --out <scratch>/mut-dr
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (508.4s)
```

`daemon-release-close.ts`: the close reads Owlery's merge from `answers.releaseMerge.by` alone, as it did before the phase.

```
agentic mutate src/daemon/daemon-release-close.ts --cwd . --timeout 0 --replace 'const owlery = releaseMergeOf(release) === "owlery";' 'const owlery = release.answers.releaseMerge.by === "owlery";' --tests "node scripts/test-in-electron.mjs test/daemon-release-close.test.ts -t \"takes the merge as the person\" --bail 1" --out <scratch>/mut-close
red: the cases failed against the mutation (exit 1) (217.9s)
```

`release-dialog.ts`, under `OWLERY_BACKGROUND=1`: the send of the answer, the row's class that lays the answers out, the words sent, and the first answer left out.

```
agentic mutate src/renderer/release-dialog.ts --cwd . --timeout 0 --replace <4 pairs> --tests "node scripts/test-in-electron.mjs test/release-dialog.test.ts -t \"asks again\" --bail 1" --out <scratch>/mut-dialog
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (172.4s)
```

**Seams broken.** The diff touches two seams: the dispatch of `answerReleaseMerge` by `daemon-handlers.ts` to `ReleasesSubject.answerReleaseMerge`, and the read of Owlery's merge by `daemon-release-close.ts#followClose`, which the mutant of `daemon-release-close.ts` above broke. The break of the dispatch was red by *keeps the answer again on who merges a release* of `test/daemon-releases.test.ts`.

```
agentic mutate src/daemon/daemon-handlers.ts --cwd . --timeout 0 --replace '    answerReleaseMerge: (socket, message) => releases.answerReleaseMerge(socket, message),
' '' --tests "node scripts/test-in-electron.mjs test/daemon-releases.test.ts -t answer --bail 1" --out <scratch>/mut-handlers
red: the cases failed against the mutation (exit 1) (34.0s)
```

**The move of `releaseTag`.** Its cases are the case *names the release's branch, its milestone and its tag* of `test/release-opening.test.ts`, which imports it from its new place and passed in the runs above. The census `git grep -n 'releaseTag\b' -- apps/desktop` at HEAD prints imports from `protocol-release.ts` alone, and `release-opening.ts` no longer defines it.
