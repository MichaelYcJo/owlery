# Review round 3: 1797695879-the-settle-starts-when-a-release-s-work-has-merged

```aicd
target: a6b82009c, fixes d1185c648..88bfa8914
```

This is the verifying round after round 2's fix pass. The round read round 2's record first. Then it read issue #239 with its comments, `routing.md`, and the code of the fix diff `d1185c648..88bfa8914` (`eebdc2dd4`, `a67e4ce71`, `88bfa8914`) with the code it calls. It opened the frame and the other records after that, at `a6b82009c`. It worked in a `git clone --no-local` of the branch at `a6b82009c` in its scratch directory, written `<clone>` below. The worktree's `node_modules` directories were copied into the clone, since no manifest changed between `d1185c648` and HEAD.

Carried from round 2 as coordinates: where the close reads its directories (`settle.ts#readSettledAt`) and where the settle reads its removal (`settle-removal.ts#readRemoval`). Round 2 established that, where the removal removes nothing, `kept` names every directory the close waits for. This round carried that fact and did not establish it again, since the fix range changes neither reader. The fix pass's `seen red` claims (`agentic red --from d1185c648`) were carried as claims and not run again. Its mutation claims were read as claims, and the round ran its own breaks of the seams the fix touched, listed below.

## Findings

No finding. The fix range holds at every seam the round broke.

## Confirmations

```aicd
confirms: round-2#1
```
What holds: under the person's merge, `followClose` builds the sentence that the release's pull request waits for the person's merge (`daemon-release-close.ts:288`). It hands that sentence to `openClose` (`:289`), which passes it to `startSettle` (`:244`) and returns the release before `closeOwed` (`:250`). `startSettle` passes it on to `settleStep` (`daemon-release-settle.ts:57`), and `settleStep` passes it to `settleSays.keeps` (`release-settle.ts:114`). Where the sentence is present, `keeps` drops the clause "which the close of the release waits for" and goes on to the person's merge sentence (`release-settle.ts:135-140`). So the row names each kept directory with its reason and still says that the release's pull request waits for the person's merge and its tag. The close's own read (`:201`) and the read before Owlery's merge (`:333`) call `openClose` with no sentence, so both keep the round-1 sentence. In both of those reads the close does wait for the directory.

The round read the close against each list that `skills/implement/fix-pass.md` *A fix covers the class, not the coordinate* has the fix owe. The fix replaced a mechanism: `openClose`'s choice of `reads: "close" | "settle"` became `personMerges: string | null`. The old parameter decided two kinds of read, the close's own read with `merge`'s read, and the settle-only read before the person's merge. The new parameter keeps both: null for the first kind, a sentence for the second. The `answer:` lists both kinds. The fix is not a race. The `answer:` reports no surviving mutant. The finding holds a `recurs:` line, so each path into and out of `startSettle` and `settleStep` was owed. The `answer:` lists each such path with its case. The round broke each path into `openClose`, `startSettle` and `settleStep` (`## Probes`). Each break failed a case: the read before the person's merge (`:289`), the read before Owlery's merge (`:333`), the open release's own read (`:201`), and the hand-offs at `daemon-release-settle.ts:57` and `release-settle.ts:114`. The paths out of `startSettle` that give `waits`, `closed`, `other` and `failed` do not read `personMerges`. Each of them has the case the `answer:` names.

What matched: the fix range does what the issue asks for its part. The settle the daemon starts still starts for a `closing` release while its pull request into the default branch waits for the person's merge. It still holds that release's row while the settle's pull request is open. Where the settle has nothing to remove, the row no longer tells the person that the close waits for a directory, and it still names the release's pull request that waits for their merge (`release-settle.ts:135-140`, read; the case "says, for a closing release whose tip holds only a directory the removal keeps …" of `daemon-release-settle.test.ts`, which failed under breaks B3, B4 and B5).

What matched: what worked before still works. With the setting off, `followClose` makes no new call, because `reach.settles` guards the read at `daemon-release-close.ts:289`. The open release's read and the read before Owlery's merge keep the round-1 sentence and run `closeOwed` as before (`:201`, `:333`, read). Break B1 gave the open release's read a sentence, and 16 cases across both daemon files failed. Break B2 gave the read before Owlery's merge a sentence, and the round-1 finding 4 case of `daemon-release-close.test.ts` failed with the Owlery half of the new closing case. The fix adds no new failure path: `personMerges` is a string the daemon builds, `closeSays.personMerges`, and is not read from outside.

What matched: the tests protect the change. Each seam of the fix diff was broken once, and a case failed at every break (`## Probes`). The new cases of `release-settle.test.ts` hold the step's hand-off and the sentence's words for one and for two directories. The `settleStep` case failed under B5, where the hand-off was removed.

Case candidate `view-settings.test.ts:87`, paired by its body with four cases of other files: the fix range does not touch it. It pins `SETTLES_SAYS`, a sentence a person reads, where each other case pins another constant in the shared shape `expect(<constant>).toBe("<text>")`, so it stands.

Case candidate `release-settle-github.test.ts:181`, paired by its title with `release-close-github.test.ts:138`: the fix range does not touch it. Each case pins the call of its own finder: from the settle's branch into the release's branch, and from the release's branch into the default branch. So it stands.

Case candidate `release-settle-github.test.ts:173`, paired by its title with `release-close-github.test.ts:123`: the fix range does not touch it. `settlePullRequestOf` takes a pull request closed without a merge, and `releasePullRequestOf` takes none, so it stands.

One subject: `apps/desktop/src/daemon/github.ts` the fix range does not change it. It stays the reach of the pull request stage to the person's git and `gh`, with `pushCommit` split out of the push `pushBranch` made.

One subject: `apps/desktop/src/renderer/index.html` the fix range does not change it. It stays the window's one page of markup, on the list of exceptions of `scripts/file-sizes.mjs`.

One subject: `apps/desktop/test/menu-dialogs.test.ts` the fix range does not change it. It stays the built-app cases of the dialogs the menus open.

## Nits

| What differs | Location |
|---|---|
| A16, as corrected, gives the release's sentence with the setting turned off for an `open` release and for a `closing` release under the person's merge. It gives no sentence for a `closing` release under Owlery's merge. There, `merge` reads `openClose` with no sentence, `closeOwed` runs with the settle's pull request open into the branch, and the release keeps the close's sentence that names it among the open pull requests, as an `open` release does (`daemon-release-close.ts:333`, `:251-254`, read). | `agentory/threads/1797695879-the-settle-starts-when-a-release-s-work-has-merged/frame/design.md` *User scenarios & acceptance*, A16 |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the owner takes a setting with no target branch for the issue's first *Done when* item, which names one | `agentory/threads/1797695879-the-settle-starts-when-a-release-s-work-has-merged/frame/questions.md` Q2 | a person |
| The settle's push and its `gh pr create` against GitHub, among them a settle started, or a kept directory named, while the release's pull request waits for the person's merge. Every run reached a bare remote and a stand-in for `gh` | `agentory/threads/1797695879-the-settle-starts-when-a-release-s-work-has-merged/gaps.md` `## Not verified` | a person, by Q1 |
| The suite, the repository-wide lint and the typecheck at `a6b82009c`: unverified, since the broad gate is not a round's job | the work item's branch | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.12.0` at `<root>` | named `apps/desktop/src/daemon/github.ts` (816), `apps/desktop/src/renderer/index.html` (2029) and `apps/desktop/test/menu-dialogs.test.ts` (832). The fix range changes none of them |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.12.0` at `<root>` | printed three `paired` lines: `view-settings.test.ts:87` by its body, `release-settle-github.test.ts:181` and `:173` by their titles. No line names a case the fix range adds |
| Break B1: the open release's read at `daemon-release-close.ts:201` calls `openClose(release, reach, "BREAK")`; `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-release-settle.test.ts test/daemon-release-close.test.ts` in `<clone>/apps/desktop` | 16 failed of 25: 5 of 9 in `daemon-release-settle.test.ts`, the A7 case among them, and 11 of 16 in `daemon-release-close.test.ts` |
| Break B2: the read before Owlery's merge at `daemon-release-close.ts:333` calls `openClose(release, reach, "BREAK")`; the same command | 2 failed of 25: the closing case "says, for a closing release whose tip holds only a directory the removal keeps …" at its Owlery half, and the case "reads the release's work and the pull requests open into its branch again before its merge … (round 1's finding 4)" |
| Break B3: the read before the person's merge at `daemon-release-close.ts:289` calls `openClose(release, reach, null)`; `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-release-settle.test.ts` in `<clone>/apps/desktop` | 2 failed of 9: the new closing case, which received the round-1 sentence with "which the close of the release waits for", and the case "says that a closing release's pull request waits for the person's merge where its settle does nothing … (A2, A5)" |
| Break B4: `startSettle` hands `settleStep` `personMerges: null` at `daemon-release-settle.ts:57`; `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/release-settle.test.ts test/daemon-release-settle.test.ts` in `<clone>/apps/desktop` | 1 failed of 24: the new closing case |
| Break B5: `settleStep` calls `settleSays.keeps(kept)` at `release-settle.ts:114`; the same command | 2 failed of 24: the `settleStep` case "says, where the person keeps the merge of the release's pull request, …" and the new closing case |
