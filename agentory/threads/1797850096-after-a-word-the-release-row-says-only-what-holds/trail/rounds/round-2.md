# Review round 2: 1797850096-after-a-word-the-release-row-says-only-what-holds

```aicd
target: f3724f8f9, fixes 1ea317212..f3724f8f9
```

This is a verifying round. Its range holds the fix pass of round 1 (`d0c13128e`, `3ee4d5acf`), three commits of the records (`816a7eec4`, `d321787e1`, `93b5ef78e`) and `f3724f8f9`, a merge of `origin/release/next` at `ca04fcbbf` that brings #1698 (#1783). The code read is what `git log --no-merges -p 1ea317212..f3724f8f9 ^origin/release/next` prints and what `git show f3724f8f9` prints, after `git fetch origin`. The merge's combined diff holds only two paragraphs of `docs/architecture.md` and of `docs/architecture.ko.md` that both sides changed, and git resolved them with no conflict. The text #1698 brought in was read only where this work item's units meet it.

Carried from round 1 and not established again: what release 0.15.0 writes into `numberTaken` and that its close goes on from the number to the settle in one read (round 1's `## Probes`, `git show v0.15.0:<path>`). Established again: the name of the settle's branch, which `ca04fcbbf` could have changed.

## Findings

This round opens no finding.

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `view/release.ts#numberSays` (`apps/desktop/src/renderer/view/release.ts:161-182`) reads a `numberTaken` with no `proposed`, `word` or `milestoneSays` key as `daemon/releases.ts#numberTakenOf` (`apps/desktop/src/daemon/releases.ts:93-108`) reads it. A missing `proposed` becomes the release's version where `grounds` is a text, and null otherwise. A missing `word` becomes null, so the branch of a word is not taken and no "undefined" is written. The fix covers the defect's class: `git grep -n numberTaken -- apps/desktop/src/renderer apps/desktop/src/main apps/desktop/src/shared` prints `numberSays` and the rules `waitsForWord` and `takesWord` alone. `releaseRows` reaches the field only through `numberSays` (`view/release.ts:228-250`). Round 1 found that the two rules read a list in release 0.15.0's form without harm. The fix replaces no mechanism, fixes no race, and its finding holds no `recurs:` line, so the fix owed none of those lists. The new assertion at `apps/desktop/test/view-release.test.ts:317-319` can fail. Read against `d321787e1`: `taken.word` is undefined there, and `undefined !== null` takes the branch of a word, which writes "the number you gave; the orchestrator proposed undefined". The build's `agentic red` claim says the same. Where `grounds` is a text, the window keeps the list's `says` as `says`, while the store moves it to `milestoneSays` (`releases.ts:97-104`). The row's text is still the same, since `numberSays` joins `says` and then `milestoneSays`, and marks `says` only after a word, which such a list never holds. So the comment at `view/release.ts:165`, that each key "reads as this build's store reads an entry of that build", is true of the row's text but not of the `says` field. No other reader of the window's lists reads the field, so this is no finding.

```aicd
confirms: round-1#2
```
What holds: the four places the finding named now say that a release waits for the word only where `protocol-release.ts#waitsForWord` holds: `apps/desktop/src/daemon/daemon-release-close.ts:18-21` and `:315`, `apps/desktop/src/daemon/release-number.ts:164`, and `apps/desktop/test/releases.test.ts:350`. `3ee4d5acf` corrects the fifth place, `apps/desktop/src/daemon/daemon-release-number.ts:22`. Executed again at `f3724f8f9`, the finding's first search printed only `daemon-release-number.ts:34`. That sentence states both rules: a release whose merge the person kept waits, and one whose number release 0.15.0 took does not. The second search printed `releases.ts:91`, which is true, and `releases.test.ts:350`, which now states A4. Both searches are a sample of the facts' spellings. The close's `verdict:` line names `3ee4d5acf`. The edits at the places its `location:` names are in `d0c13128e`, and `3ee4d5acf` changed only `daemon-release-number.ts`. `chain_check.py --worktree` prints at `round-1.md:73`: "`3ee4d5acf` touches no path its `location:` names ... it changed `apps/desktop/src/daemon/daemon-release-number.ts`. A fix that went elsewhere names that path on a `location:` line of its close block". The fix holds, and the close block is the fix pass's to correct.

What matched: the question round 1 left to this round, how this branch's rule of the wait meets #1698's read of the version files after it. In `openClose` (`daemon-release-close.ts:296-345`), a release that waits returns at `:316-319`, before `versionAt` at `:322`. Once a word sets `version`, the next read reads the version files against the word's number (`:321`, #1698's C4). Release 0.15.0 may have taken a release's number. For such a release, `waitsForWord` is false (`apps/desktop/src/shared/protocol-release.ts:412`, `TakenNumber.earlier`), and so is `takesWord` (`:417`). The daemon refuses a word on it (`release-number.ts:305`, `WORD_REFUSED.earlier`). So its `version` cannot change after release 0.15.0's step. Every read below takes that one number: `versionAt(folder, tip, release.version)` (`:322`), `SettleFacts.version` (`:324`), `settleBranch(release.version, tip)` (`apps/desktop/src/daemon/daemon-release-settle.ts:102`), `closeOwed` (`:330`), the release's pull request title and body (`:341`) and `closeMergeOwed` (`:426`). The settle's branch is named as release 0.15.0 named it: `release-settle.ts#settleBranch` is the same at `v0.15.0` and at `f3724f8f9`. In a repository whose `Version files` key, read at the tip, names a file that does not hold that number, release 0.15.0's settle commit moved no version file. Two things then follow. First, where Owlery holds the merge of an open settle pull request that release 0.15.0 opened, `readSettleHead` reads its head as no settle of the tip (`apps/desktop/src/daemon/release-settle-github.ts:162-172`, #1698's S7, pinned at `apps/desktop/test/release-settle-github.test.ts:293-317`). The row then says `settleSays.notSettle`, and the person merges it, as `docs/architecture.md:534` states. Second, once that settle has merged, `settleStep` (`apps/desktop/src/daemon/release-settle.ts:202-218`) starts a settle under the same number that only moves the version files, which #1698's H5 owes before the tag. Neither settles under another number, which is the defect the issue's item 3 names. So the issue's *Done when* item 3 holds in the merged tree. The five test files of the release's close, number and settle passed at `f3724f8f9` (`## Probes`), and the case of A6 among them (`apps/desktop/test/daemon-release-number.test.ts:568`).

What matched: whether what worked before still works after the merge. Each side's sentence stands in the paragraphs git merged: `docs/architecture.md:561` holds #1698's sentence on the settle's commit, and `:564` holds this branch's citation of `docs/design.md` and its sentences on release 0.15.0. The same holds in `docs/architecture.ko.md`. The merge brings no other line into a file of this branch's diff. #1698's changes to `daemon-release-close.ts` and `release-number.ts#numberOwed` keep the step, then the wait, then the version's read, in that order.

What matched: whether the tests protect the fix diff. `d0c13128e` adds a reading of absent keys inside `numberSays`, which the build's `agentic red` covers, and changes comments. `3ee4d5acf` changes one comment. The fix diff moves no call and splits no module, so it touches no seam a break is owed for.

What matched: the screenshot run owes no shot for the fix diff or the merge. The fix changes the row only for a list in release 0.15.0's form, which the scene's daemon of this build never sends. The merge changes `apps/desktop/src/renderer/view/settings.ts` and `docs/design.md`, which no release view this work item commits draws differently.

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/next` printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines, so no file owes a line of one subject.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line and exited 0, so no case owes a line.

What matched: the suite's label is honest. `gaps.md` *Not verified* names the orchestrator's broad run for the full suite and the lint, and no record of the fix pass claims either as passed.

Each new test was read against its group. The assertion the fix adds at `view-release.test.ts:317-319` stands in the case of R1. It is the only one of `numberSays`'s cases that gives the function a list in release 0.15.0's form (`git grep -n "as unknown as TakenNumber" -- apps/desktop/test/view-release.test.ts` prints it alone), so it covers what its group did not.

## Nits

| What differs | Location |
|---|---|
| A6 says that the close goes on to its settle and its pull request "as release 0.15.0 did", and that no second settle opens. In the merged tree, this holds only where the tip's `Version files` key names no file at another version. Where it names one, Owlery does not merge a settle pull request that release 0.15.0 opened, and the person merges it. A settle that moves the version files alone then follows, under the same number, as `docs/architecture.md:534` and #1698's H4 and H5 state. | `agentory/threads/1797850096-after-a-word-the-release-row-says-only-what-holds/frame/design.md` *User scenarios & acceptance*, row A6 |
| The plan says that this work does not change `apps/desktop/src/daemon/daemon-release-close.ts`, and the #1698 row of *Overlap with the release* reads the same way. `d0c13128e` changes that file's comments at lines 18-21 and 315. The merge with #1698 has already been made, with no conflict, so no reader acts on the sentence. | `agentory/threads/1797850096-after-a-word-the-release-row-says-only-what-holds/frame/plan.md` *Technical context*; `agentory/threads/1797850096-after-a-word-the-release-row-says-only-what-holds/frame/plan.md` *Overlap with the release*, row #1698 |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The prompt asked for the test files that `node apps/desktop/scripts/tests-reading.mjs` prints for the paths both works changed. For the seven paths it printed 223 files of every layer, the built-app files among them, which is most of the suite. Contract rule 2 keeps the full suite for the broad run, and rule 3 declines a spawn prompt's widening of it. The round took the narrow reading of the ask and ran the five files of the release's close, number and settle among them (`## Probes`). | the 223 files `<scratch>/reading.txt` lists, `<scratch>` being this round's scratch directory | the orchestrator, through its broad run |
| The typecheck at `f3724f8f9`, which the prompt states exited 0. It is part of the broad gate under contract rule 2, and this round did not run it. | `apps/desktop` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/next`, from `<root>` | "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/next.", exit 0 |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, from `<root>` | no line, exit 0 |
| `node apps/desktop/scripts/tests-reading.mjs` over `daemon-release-close.ts`, `release-number.ts`, `daemon-release-number.test.ts` and the four documents both works changed, from `<root>` | 223 files, exit 0 |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-release-close.test.ts test/daemon-release-number.test.ts test/release-number.test.ts test/daemon-release-settle.test.ts test/daemon-release-settle-judgment.test.ts`, from `<root>/apps/desktop` | `Test Files  5 passed (5)`, `Tests  117 passed (117)`, exit 0 |
| `git grep -n -E "person kept the release's merge\|whose merge the person kept (waits\|the close)" -- apps/desktop/src apps/desktop/role-bundle` | `daemon-release-number.ts:34` alone |
| `git grep -n "reads as it stands" -- apps/desktop/src apps/desktop/test/releases.test.ts` | `releases.ts:91`, `releases.test.ts:350` |
| `git grep -n numberTaken -- apps/desktop/src/renderer apps/desktop/src/main apps/desktop/src/shared` | `view/release.ts` and `protocol-release.ts` alone |
| `git show v0.15.0:apps/desktop/src/daemon/release-settle.ts` and `release-settle.ts` at `f3724f8f9`, each at `settleBranch` | the same body, `settle/v${version}-${tip.slice(0, TIP_CHARS)}` |
