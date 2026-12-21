# Phase 2: 1797778107-the-daemon-opens-a-release-on-the-integration-branch

## What this phase found

**The frame holds for this phase.** `frame/plan.md` *Judgments of the run* holds no correction row: none of its rows opens with `Which frame statement this corrects:`. Each coordinate the phase's row and `frame/design.md` *Scope* items 4 to 6 name stood at `053e04a92` as G1, G2, G3, G10 and G12 state them. The issues #1238, #1677 and #1250, which *Overlap with the release* has merge first, had not merged into the branch at `053e04a92`, so the phase built on the tree without them. The phase built H1, H2 and H5, wrote the ten operations of *Rule changes* that phase 1 left, five in each edition, and removed the two rows of `## Removes` it owned: `releaseBranch` of `apps/desktop/src/shared/protocol-release.ts`, whose place `INTEGRATION_BRANCH` takes in the same file, and the branch's part of the case "names the branch release/v<version>, the milestone release: <version> and the tag v<version>" of `apps/desktop/test/release-opening.test.ts`. That case keeps the milestone and the tag and now holds that the integration branch is `release/next`. The plan's row names `apps/desktop/test/screenshots-release.ts` among the places that wait for the plan's sentence of a numbered branch. The built-app file `apps/desktop/test/release-dialog.test.ts` waited for it too, and the phase re-pointed both. No message of `protocol-release.ts` gained, lost or retyped a field (O13): the diff of that file changes docstrings, removes `releaseBranch` and adds `INTEGRATION_BRANCH`.

**A gap of the frame, filled: the press of the same number as a release on the integration branch that is closing.** O4 refuses a press of another number, O6 continues a stopped opening of the same number, and O7 refuses the same number of an open release. No scenario names the same number of a release that reads `closing`, or a state a later build gave. At `c1e9fbace` such a press went on to the remote's reads and kept a second release of that number. The rule the build writes says that a repository holds one release on the integration branch that is not closed. So the press refuses it with the sentence of O4 (`release-opening.ts#heldRefusal`), which names the state. The framer and the round read this. Judged against `frame/design.md` H1 and the operation on the sentence that opens "The branch is".

**A gap of the frame, filled: scenario S1 had no phase.** S1 asks for a case of the daemon's settle with a release on the integration branch, and no row of *Phases* names it. Phase 2 is the one that opens releases on that branch, so it moved `apps/desktop/test/daemon-release-settle.test.ts` whole onto `release/next`: its branch, the sentences its cases wait for, and the count of the close's reads, which matches the stand-in's calls by the branch's encoded name. The settle's code is unchanged (G9). The round reads this.

**A decision: the plan of a version whose release is opening names the branch that release keeps.** O6 asks that the plan of a stopped opening's number name its branch, and O9 that a release of an earlier build continue on its numbered branch. The plan therefore takes the kept branch of a release of that number in the state `opening`, and the integration branch otherwise. The plan of the number of a release that is open is not refused, as at `c1e9fbace`, and the press refuses it by O7. Judged against `frame/design.md` O6, O7 and O9.

**A decision: the refusal of a stopped opening's press offers the continue alone on the integration branch.** O6 says its sentence offers the continue alone. A release of an earlier build on a numbered branch holds back no opening (O9), so its sentence keeps "or type another version" (`release-opening.ts#stoppedRefusal`). Judged against `frame/design.md` O6 and O9.

**A decision: the plan is refused only for a repository the daemon keeps.** The plan reads the releases of the repository at the client's folder. Where the daemon keeps no repository there, no release can hold the integration branch, and the press refuses the folder as at `c1e9fbace`. Judged against `frame/design.md` O5.

**A decision: the merge of each work item is judged against the branch the opening takes.** `mergeOffered` takes the branch in the place of the version. The plan judges it against the plan's branch, and the press against `INTEGRATION_BRANCH`, since a press that continues a stopped opening runs on what the release holds and is not judged again. Judged against `frame/design.md` O3.

**A choice taken from the `left to the build` row on the words of the refusal, the paragraph, the routing and the label.** The refusal of O4 reads "Release <number> of this repository is still opening / is open / is closing / is kept by a later build of Owlery as <state> on <branch>, and a repository holds one release on that branch at a time:", followed by "continue its opening from the list of releases, and open the next release once it has closed" for a release still opening, and "open the next release once it has closed" for any other. The paragraph and the routing gain the sentence `release-opening.ts#plannedSays`, "The number <number> is the one the release is planned to take: it names the milestone alone, and the release takes its number at its close.". The routing's first sentence names "the release planned as <number>". The pull request of the version's move "is the release's first, and moves the version as the repository's documents give the move". No sentence holds `moves the version to` or `moves the repository's version to`, which a case of `release-opening.test.ts` holds. The label is phase 3's. The proofer reads this.

**A choice taken from the `left to the build` row on test files that give a numbered branch as a sample.** The build kept each such sample: `apps/desktop/test/view-release.test.ts` (its plan and its listed releases), the second app of `apps/desktop/test/release-dialog.test.ts`, the releases `apps/desktop/test/screenshots-scene.ts` stores, `remoteReadOf`'s case and the earlier releases of `apps/desktop/test/daemon-releases.test.ts`, and the fixtures of the close, the proposal and the settle's decisions. A release keeps the branch it was opened on (G2), so each stays true of a release of an earlier build, and the view reads the branch a plan or a release names, whichever it is. The build rewrote the samples that stand for a release this build opens: the store's added release in `apps/desktop/test/releases.test.ts` and the release and answers of `apps/desktop/test/release-opening.test.ts`. The proofer reads this.

**A choice taken from the `left to the build` row on further places outside `docs/`.** The search was `git grep -n -I -E "release/v<version>|release/v\$\{|named for (the|its) version|version's branch|branch (of|for) the version|releaseBranch|moves the (repository's )?version to|cuts the release branch|cut the release branch" -- apps scripts .github ':(exclude)agentory/threads'`, which is a sample of the spellings. Of what it printed outside the phase's own new text, the build kept: the sentence "cannot tell where to cut the release branch from", which holds where the remote holds no integration branch; `apps/desktop/src/daemon/records-place.ts`, whose `INTEGRATION_BRANCH` names the branch of Owlery's own repository that the check workflow clones, a fact of #1122 apart from a connected repository's branch, though both read `release/next`; and the samples of the row above. The phase rewrote the docstrings of the files it changed (*Scope* item 10): the head and `Release` and `ReleasePlan` of `protocol-release.ts`, the head of `release-opening.ts` with `mergeOffered`, `inputRefusal`, `openingParagraph`, `routingSays` and `versionMoveSays`, the head of `daemon-releases.ts` with `planRelease` and `openRelease`, and `ReleaseStore.add` in `releases.ts`. The docstrings of `apps/desktop/src/daemon/stages-before-build.ts`, `apps/desktop/src/daemon/chain/prompts.ts` and `apps/desktop/src/daemon/chain/routing.ts` say that the pull request moves the version, and name no number, so they hold. The proofer reads this.

**What the next phase needs.** The dialog's words follow the daemon's: the plan now says "Cuts release/next on origin from main." or "Takes release/next, which origin already holds, as it stands.", and a refused plan shows the sentence of O4 under the field. Phase 3's shots of the dialog's view are made from a tree where `apps/desktop/test/screenshots-release.ts` waits for "Cuts release/next on origin from main.". The scene's stored releases sit on numbered branches, so none of them holds the integration branch and the plan of the version the view types is not refused.

**Each new case was seen red.** The cases of the opening's decisions, run in `apps/desktop` against breaks of the units the phase adds; `<scratch>` is this phase's scratch directory. The breaks: the holder taken with a closed release, with a release on a numbered branch, and with a release of another repository; the state "opening" never read as opening; "closing" read as no state of this build; the offer of another version reversed; `mergeOffered` judged against the integration branch whatever branch it is given; the press's merge judged against a numbered branch; and the paragraph and `versionMoveSays` that say the version moves to the number:

```
agentic mutate src/daemon/release-opening.ts --tests "node scripts/test-in-electron.mjs test/release-opening.test.ts --bail=1" --out <scratch>/mutants-opening --timeout 0 --replace 'release.state !== "closed") ?? null' 'true) ?? null' --replace '&& release.branch === INTEGRATION_BRANCH && release.state' '&& release.state' --replace 'release.repositoryId === repositoryId && release.branch' 'release.branch' --replace 'const opening = holder.state === "opening";' 'const opening = false;' --replace 'holder.state === "open" || holder.state === "closing" ?' 'holder.state === "open" ?' --replace 'const other = held.branch === INTEGRATION_BRANCH ? "" :' 'const other = held.branch !== INTEGRATION_BRANCH ? "" :' --replace 'return mergesInto(branch, false,' 'return mergesInto(INTEGRATION_BRANCH, false,' --replace '!mergeOffered(INTEGRATION_BRANCH, personMerges, defaultBranch)' '!mergeOffered(`release/v${version}`, personMerges, defaultBranch)' --replace "is the release's first, and moves the version as the repository's documents give the move.\`," "moves the version to \${release.version}.\`," --replace "and moves the repository's version as the repository's documents give the move.\`;" "and moves the repository's version to \${version}, as the repository's documents give the move.\`;"
agentic mutate: 10 mutants, 10 red, 0 SURVIVED, 0 with no verdict (25.8s)
```

The case of the store that adds a release on the integration branch, seen red against a store that names the branch from the version. The line below is the verdict the call printed for its one mutant before the cases' output:

```
agentic mutate src/daemon/releases.ts --tests "node scripts/test-in-electron.mjs test/releases.test.ts --bail=1" --out <scratch>/mutants-store --timeout 0 --replace 'branch: INTEGRATION_BRANCH, remote:' 'branch: `release/v${fields.version}`, remote:'
red: the cases failed against the mutation (exit 1) (5.8s)
```

**Each seam the change touches was broken, and a case failed on each.** The seams are the calls that wire the opening's decisions into the daemon's plan and press: `apps/desktop/src/daemon/daemon-releases.ts#ReleasesSubject.planRelease` (its refusal by `heldRefusal`, the exception for the release of the planned version, the kept branch it names, and the branch it hands `mergeOffered`) and `apps/desktop/src/daemon/daemon-releases.ts#ReleasesSubject.openRelease` (its read of the held release through the moved `heldOf`, its call of `stoppedRefusal`, and its refusal by `heldRefusal`). Each break failed one case of `apps/desktop/test/daemon-releases.test.ts`: the first, the second and the seventh failed "refuses, while a release of the repository on release/next is opening or open", the third failed "opens a release on release/next once each release kept on it is closed", the fourth failed "lists the open milestones and a milestone's open issues", the fifth failed "refuses, before anything is pushed, written or kept", and the sixth failed "refuses a second press of a version whose opening stopped":

```
agentic mutate src/daemon/daemon-releases.ts --tests "node scripts/test-in-electron.mjs test/daemon-releases.test.ts --bail=1" --out <scratch>/seams-releases --timeout 0 --replace 'if (holder !== null && held === undefined) throw new Error(heldRefusal(holder));' '' --replace 'if (holder !== null && held === undefined) throw' 'if (holder !== null) throw' --replace 'const branch = held?.state === "opening" ? held.branch : INTEGRATION_BRANCH;' 'const branch = INTEGRATION_BRANCH;' --replace 'mergeOffered: mergeOffered(branch,' 'mergeOffered: mergeOffered("main",' --replace 'const held = this.heldOf(repository.id, version);' 'const held = undefined as Release | undefined;' --replace 'throw new Error(stoppedRefusal(held));' 'throw new Error(stoppedRefusal({ ...held, branch: "release/v" }));' --replace 'if (holder !== null) throw new Error(heldRefusal(holder));' ''
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (1895.8s)
```

**The suite commands of the phase boundary, each run in `apps/desktop`.** `node apps/desktop/scripts/tests-reading.mjs` over the paths `git diff --name-only 053e04a92 8ccf024a3` printed gave 242 test files, 67 of them of the layer `app`; the case of the bound on a file's size and the case of the citations are among them. `<files>` below is the other 175. They ran at `8ccf024a3`. The second line of each block is the run's count of files.

```
node scripts/test-in-electron.mjs <files>
 Test Files  2 failed | 173 passed (175)
```

Of the two files that failed, `apps/desktop/test/daemon-release-settle.test.ts` failed because its count of the close's reads still matched the encoded name of the numbered branch. `c5b2844f3` counts them by the integration branch's encoded name. The other, `apps/desktop/test/chain-command-stages.test.ts`, failed its case "runs the broad gate's command with `TMPDIR`" at the line `expect(alive(left.child)).toBe(true)`, while two whole runs of the suite from other worktrees held the machine. That case reads no path of the release's opening. Both files then ran again at `c5b2844f3`:

```
node scripts/test-in-electron.mjs test/daemon-release-settle.test.ts test/chain-command-stages.test.ts
 Test Files  2 passed (2)
```

The files of the layer `daemon` the phase changed ran slowed: `daemon-releases.test.ts` at `8ccf024a3` passed 17 of 17 in a run where the settle file, read before its fix, failed; the settle file ran slowed again at `c5b2844f3`:

```
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-releases.test.ts test/daemon-release-settle.test.ts
 Test Files  1 failed | 1 passed (2)
```

```
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-release-settle.test.ts
 Test Files  1 passed (1)
```

The built-app suite ran at `c5b2844f3`:

```
OWLERY_BACKGROUND=1 pnpm run test:app
 Test Files  59 passed | 8 skipped (67)
```

`pnpm run typecheck` exited 0 at `c5b2844f3`, and `node scripts/documents-check.mjs`, run at the repository's top, printed `The documents' leg passed: 8 documents, each with its Korean twin.`

**Built-app files that belong to a suite the *Verified by* cell does not name.** The built-app run skipped the eight files whole that phase 1 names, each with the script of `apps/desktop/package.json` it runs under. The phase changed `apps/desktop/test/screenshots-release.ts`, which `test/screenshots.test.ts` draws under the suite `pnpm --filter @owlery/desktop run screenshots`, so the phase ran that file under that suite, with its shots written into the scratch directory and none committed, since the dialog's shots are phase 3's:

```
OWLERY_SCREENSHOTS=1 OWLERY_SCREENSHOT_DIR=<scratch>/shots OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/screenshots.test.ts
 Test Files  1 passed (1)
```

It ran at `c5b2844f3`.

The phase ran none of the other seven scripts, for the reasons phase 1 gives, and `gaps.md` holds the row.
