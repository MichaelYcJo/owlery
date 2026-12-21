# Review round 2: 1797838312-the-settle-writes-the-taken-number-into-the-version-file

```aicd
target: fcb51ead7, fixes f42672017..fcb51ead7
```

This is a verifying round after a merge of the base, read as `skills/code-review/merge-round.md` states. The range holds the branch's own commits `4801fdf9c` (round-1#1's fix), `5d7872986` (round 1's record), `16160209b` (the settings view's shots and the close of their `gaps.md` row) and `0fca4e5a0` (the orchestrator's change of `apps/desktop/test/role-session-settle.test.ts`). It also holds two merges of `origin/release/next`. `3f3bc1a20` merged cleanly. `fcb51ead7` brought #1699 (#1780), and the builder resolved its conflicts in `apps/desktop/src/daemon/daemon-release-close.ts`, `apps/desktop/test/daemon-release-number.test.ts`, `docs/architecture.md` and `docs/architecture.ko.md` by hand. The round read that resolution with `git show --cc fcb51ead7` and against both parents, and reviewed none of the text the merges brought in from the base.

The round carried these facts from round 1 and did not establish them again:

- the coordinates of the seams round 1 listed outside this range, with the mutation claims of `trail/phases/phase-2.md` and `trail/phases/phase-3.md` that hold them;
- round 1's scratch repository for `git ls-tree`;
- round 1's two probe scripts: the comparison of the workflow text and the read of *Rule changes*.

The round ran both scripts again at this target.

## Findings

None.

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `fileAt` hands `ls-tree` the path as `:(literal)<path>` (`apps/desktop/src/daemon/version-files-git.ts:53`), and the first case of `apps/desktop/test/version-files-git.test.ts` reads `:/VERSION` and `:(top)VERSION` as absent (`version-files-git.test.ts:53-54`, executed). The round ran the shell read of round 1's finding again in the same scratch repository. `:(literal):/VERSION`, `:(literal):(top)VERSION` and `:(literal):!README` each listed nothing and exited 0, and `:(literal)VERSION` listed `VERSION`. `node scripts/test-in-electron.mjs test/version-files-git.test.ts` gave `Tests  3 passed (3)`. The `answer:` names the fix's class as every call of the module that hands git a path of the key. The round listed the git calls of `version-files-git.ts` and `release-settle-github.ts#settleTree` (read). `fileAt` is the only one that hands git such a path as a pathspec. `cat-file` takes a hash, `update-index --cacheinfo` takes its path literally, and `ls-files` gets the release's directories as `:(literal)`. The fix replaces no mechanism and closes no race, and the finding holds no `recurs:` line, so the class owes no other list.

What matched: the resolved tree keeps #1699's work whole (read and executed). In `openClose` (`apps/desktop/src/daemon/daemon-release-close.ts:311-318`), #1699's wait stands where #1699's parent put it. It comes after the number's step and after the release is read again from the store, and it returns before the settle and the release's pull request. The rename stays first in `read` (`daemon-release-close.ts:242`). The round's read of the operations of *Rule changes* in #1699's `frame/design.md` found each `to` in its document and no `from` left. Each case of #1699 in `apps/desktop/test/daemon-release-number.test.ts` passed in the round's break run, and the one case that failed there was N6, which the break aims at.

What matched: the resolved tree keeps this work whole (read and executed). `openClose` reads the version at the tip after the wait, against `release.version`, and hands it to `startSettle` as `SettleFacts.version` and to `closeOwed` (`daemon-release-close.ts:320-329`). `merge` reads it at the head for `closeMergeOwed` (`daemon-release-close.ts:424-431`), and `numberOwed` still passes `none` (`apps/desktop/src/daemon/release-number.ts:40`). The merged paragraph of *Code runs the order, the orchestrator judges* in `docs/architecture.md` and in `docs/architecture.ko.md` keeps this work's clause on the settle's commit and #1699's clause on the window, as `frame/plan.md` *Overlap with the release* split them. The round's read of this frame's *Rule changes* printed `to: found` and `from: gone` for each of its 22 operations at this target.

What matched: after a person's word, the close reads the version files against the number the word left (executed). The round ran a probe, `test_tmp_word_version.test.ts`, with a release whose merge the person kept and its version files at the planned `0.8.0`. The close waited for the word with no settle's branch. The word `1.0.0` then gave a settle's branch of `1.0.0` only. Its commit wrote `1.0.0` into `VERSION` and `app/package.json`, under the subject `chore: settle the released work records and move the version to 1.0.0`. The probe's second case gave the word `0.9.1` where the files named `0.9.5`. The daemon took the word, and the settle then stopped before it pushed anything, with H3's sentence that `VERSION` names `0.9.5`, which is not older than `0.9.1`. That is the stop the frame's H3 and S4 give for any number that is not newer. The word reaches the read through the store and not through the order of the wait: a word is taken only while `waitsForWord` holds, or before the step (`apps/desktop/src/shared/protocol-release.ts:402-408`). An answer on the release's merge is taken only while the release has none (`apps/desktop/src/daemon/daemon-releases.ts:311`). So no word or answer moves the number once a settle has started.

What matched: the tests protect the seams the fix diff touches (executed). The round broke `openClose` to read the version against `asRead.version`, the number as the read began. N6 of `daemon-release-number.test.ts` then failed on its wait for the release to close, while every other case of the file and both cases of the probe passed. The probe does not reach this break, since the word is in the store before the read begins. The resolution moved N6 to a release whose merge Owlery holds, since #1699 has a release whose merge the person kept wait for the word. It now also reads that the tag `v0.9.0` names `0.9.0` in `VERSION`. The round restored the line after the run. The break of round-1#1's line is the orchestrator's claim in that close, with its red result, and it holds: the replaced text is the seam, and its command runs the module and its case.

What matched: `0fca4e5a0` holds the settler's case to what the real run reads (read and executed). The checkout's `agentory/config.json:19` names `apps/desktop/package.json` and `.github/workflows/owlery-inspection.yml`. HEAD's `apps/desktop/package.json` names `0.15.1-next`. Round 1's comparison script printed `pinned 0.15.1-next equal true` again at this target. So a release's number of `999.0.0` stands above what both files name, and the settle's commit moves them. Neither file nor `records-place.ts` changed in this range. The settle's commit always moves at least one file, so the case now always expects it on the judgment's commit, with one of the two subjects `settleSubject` gives a move (`apps/desktop/src/daemon/release-settle.ts:50-53`). The round enumerated the class by the files of the layer `app` that start a daemon with `releaseClose` or `releaseNumber` on (executed: `grep -ln`). It found `role-session-settle.test.ts` and `role-session-release-number.test.ts`. The second judges a number through `judgeApart` alone, so it reads no version file and no close.

What matched: the changed cases act on reached states (read). N6 and the settler's case drive a daemon the case starts but does not own, so the round read them as `skills/code-review/when-a-case-acts.md` states. N6 reads the remote only after the release reads `closed`, which the daemon writes once the remote holds the tag. The settler's case reads the bare repository only after the release's sentence says that the settle's pull request waits, which comes after the push. Both wait through the harness's `until`.

No file under `apps/desktop/src` or `apps/desktop/test` grew past the guide. `node scripts/file-sizes-notice.mjs --grew origin/release/next` printed that no file grew past the guide of 800 lines, so no file asks for a line of one subject.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed one line: `paired`, bodies of 12 tokens, for `apps/desktop/test/view-settings.test.ts:87`. The case stands. It pins `SETTLES_SAYS`, and each of the four cases it pairs with pins another constant. `claude-memory.test.ts:42` pins `MEMORY_DIR_VARIABLE`, and `package.test.ts:178`, `publish-mark.test.ts:22` and `view-budgets.test.ts:31` pin constants of their own. The five share the shape of one `toBe` on a string, and no fact.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the repository-wide lint and the typecheck at the audited commit, the merged tree's among them. The build hands over with the suite labelled `unverified`, and the label is honest: `gaps.md` names the broad run for the whole suite | `gaps.md` *Not verified* | the orchestrator, at the broad run |
| `pnpm run role:run:settle` with `0fca4e5a0`'s case. Its commit names only the run at `3f3bc1a20` that failed, and the round ran no real session. The `gaps.md` rows of the built-app files stay open for it | `gaps.md` *Not verified*, `apps/desktop/test/role-session-settle.test.ts` | the orchestrator, before the preflight |
| The other built-app files that `test:app` skipped whole at `c671ed54c` and at `2cff1efde` | `gaps.md` *Not verified* | the orchestrator, before the preflight |
| A close and an opening run against GitHub itself, for a repository that names `Version files`, the person's word on the number among them | `frame/questions.md` Q1 | a person: the owner, under #1354 and #1239 |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_word_version.test.ts` in `apps/desktop`, with the probe file written there and removed after its run | P1 and P2 passed. P1: the close waited for the word with no settle's branch, and the word `1.0.0` gave a settle's branch of `1.0.0` alone whose commit names `1.0.0` in `VERSION` and `app/package.json`. P2: the word `0.9.1` over files at `0.9.5` stopped the settle with the sentence "`VERSION` names the version `0.9.5`, which is not older than the release's number `0.9.1`" |
| `node scripts/test-in-electron.mjs test/daemon-release-number.test.ts test/test_tmp_word_version.test.ts` in `apps/desktop`, with `daemon-release-close.ts:320` reading `versionAt(folder, tip, asRead.version)`, restored after the run | `Tests  1 failed \| 27 passed (28)`. N6 failed, timed out at 30000 ms waiting for the release to close, and both probe cases passed |
| `git ls-tree --full-tree HEAD -- <path>` in round 1's scratch repository, for `:(literal):/VERSION`, `:(literal):(top)VERSION`, `:(literal)VERSION` and `:(literal):!README` | only `:(literal)VERSION` listed `VERSION`; each exited 0 |
| `node scripts/test-in-electron.mjs test/version-files-git.test.ts` in `apps/desktop`, the re-run of round-1#1's line | `Tests  3 passed (3)` |
| `python3 <scratch>/test_tmp_ops.py <root> <frame>` for this work item's `frame/design.md` and for #1699's, at the top | this frame: 22 operations, each `to: found` and `from: gone`; #1699's frame: 18 operations, each `to: found` and `from: gone` |
| `node <scratch>/test_tmp_workflow_compare.mjs apps/desktop/src/daemon/records-place.ts .github/workflows/owlery-inspection.yml` at the top | `pinned 0.15.1-next equal true` |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` at the top | no file grew past the guide; exit 0 |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` at the top | one `paired` line, for `apps/desktop/test/view-settings.test.ts:87`; exit 0 |

`<scratch>` is a round's scratch directory, outside the repository, `<root>` is the branch's worktree, and `<frame>` is a work item's `frame/design.md`.
