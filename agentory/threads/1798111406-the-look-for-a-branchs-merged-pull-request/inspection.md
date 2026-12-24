# Inspection: 1798111406-the-look-for-a-branchs-merged-pull-request

Each command ran in `apps/desktop` of a scratch clone at the audited commit. `R` stands for `node scripts/test-in-electron.mjs`, and "the base's code" for the changed files of `apps/desktop/src` restored from the base with the cases left at the audited commit. Each mutation was restored before the next, and `git status --porcelain` of the clone printed nothing before the runs and nothing after them.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The cases of the look on a running daemon were seen red | `trail/phases/phase-2.md` *Cases shown able to fail* | `R test/look-merged-by-hand.test.ts -t "between two looks"`, on the base's code and at the audited commit | holds: each case fails on the base's code and passes at the audited commit |
| The case of a build that waits for an archived work item was seen red | `trail/phases/phase-2.md` *Cases shown able to fail*; `trail/rounds/round-1.md` finding 1 | `R test/daemon-prerequisites.test.ts -t "between two looks"`, on both | holds: on the base's code the build never starts; at the audited commit, with the local branch deleted, it starts |
| The two cases of #1953 on a running daemon were seen red | `trail/phases/phase-1.md` *Cases shown able to fail* | `R test/chain-merged-by-hand.test.ts -t "into another branch: the merged one\|deleted on GitHub and pruned"`, on both | holds: on the base's code the merge into another branch stops the create, and a second pull request opens after the prune; both pass at the audited commit |
| The base's mark and the record's mark of `ownMerged` are each held by a case | `trail/phases/phase-1.md` *Cases shown able to fail* | `R test/merged-of-branch.test.ts` with each mark taken out | holds: red with each |
| A pruned upstream's name is told by `branchRefs`, kept by the sending until the create, and handed on by `beforeCreate` | `trail/phases/phase-1.md` *Cases shown able to fail* | `R test/pull-request-send-head.test.ts -t "#1953"` with `pruned: name` taken out, the same file with ` \|\| pruned !== null` taken out, and `R test/chain-merged-by-hand.test.ts -t "deleted on GitHub and pruned"` with `pruned: null` handed on | holds: red with each |
| The mark of a commit past the start and the mark of the merge the head lacks are each held under the look's cases | `trail/phases/phase-2.md` *Cases shown able to fail* | `R test/merged-of-branch.test.ts -t "newest merged"` with each taken out | holds: red with each |
| The look reads none that merged into another base, lets an open one of a pruned name come first, and stores only while the work item stands as the look began | `trail/phases/phase-2.md` *Cases shown able to fail* | `R` on `test/merged-of-branch.test.ts`, `test/pull-request-find.test.ts` and `test/chain-merged-by-hand.test.ts`, with the base's `continue`, the pruned part of `noneOpen`, and each `stands()` after a wait taken out | holds: red with each |
| The store of a merged one of an archived work item is wired in | `trail/phases/phase-2.md` *Cases shown able to fail* | `R test/daemon-prerequisites.test.ts -t "#1943"` with the archived store of `adoptMerged` answering false | holds: red |
| The record decides where the clone holds the local branch no more, and the remote's name is not fixed as `origin` | `trail/rounds/round-1.md` finding 1, `answer:` | `R test/merged-of-branch.test.ts` with `directory` in place of the choice, and with `origin` in place of the remote | holds: red with each |
| The names the sending hands to the question before a create hold the upstream's | `trail/rounds/round-1.md` *Probes* | `R test/pull-request-send-head.test.ts` with `names: [sentTo]` | holds: red |
| On the real path the test finds #1954 by its base, by a pruned upstream's name and by its own record alone | `trail/phases/phase-1.md` *The run on the real path* | A bundle of `mergedOfBranch`, `branchRefs` and `mergedInRepository`, with the machine's own `gh` reading alone, in a clone fetched with `--prune` whose work branch stands at the head of #1954 | holds: #1954 with the base `release/next` and under the pruned name; none with the base `main`, by the branch's own name, or for another directory. The look's question gives #1954 with `origin/release/next` and none with `origin/main` |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #1943: the look finds a merged pull request of a work item's branch by the test of #1899 and stores it, held by a case | `apps/desktop/src/daemon/pull-request-find.ts#lookMerged`, `apps/desktop/src/daemon/merged-of-branch.ts#mergedInRepository`, which asks `ownMerged`, `apps/desktop/src/daemon/merged-meanwhile.ts#adopt`; `apps/desktop/test/look-merged-by-hand.test.ts` | holds |
| #1943: the next part of a work merged in parts is still looked for | `ownMerged`, which passes over a pull request whose merge commit the head holds or that merged before the work item was made; the case "as the next part of a work merged in parts" of `apps/desktop/test/look-merged-by-hand.test.ts` | holds: by the test of #1899, a branch that took the first part's merge in stays looked for. One that did not is ended by that test, as the question before a create ends it already, and `changelog.md` says so |
| #1953: a branch that merged under another name is found after its remote-tracking branch was pruned | `apps/desktop/src/daemon/pull-request-find.ts#branchRefs` (`pruned`), `apps/desktop/src/daemon/push-name.ts#pushName`, `mergedOfBranch` | holds |
| #1953: for the merged question the upstream's mark is not needed, since the commits decide whose work a merged one is | `ownMerged`, which asks a pull request of a pruned name for the work item's `routing.md` in its commits | holds: the commits decide, and the mark the remote-tracking branch had to hold is not asked for |
| #1953: a pull request that merged into another branch than the base does not keep Owlery from opening one into the base, or the sentence names that branch | `ownMerged` (`base`), `apps/desktop/src/daemon/merged-meanwhile.ts#mergedSays` | holds: both are done |
| The release note: `changelog.md` | The code above, `apps/desktop/src/daemon/github.ts#PR_REST_POLL_MS`, `NEWEST_MERGED`, and both issues | holds: no sentence is contradicted |
| `## Removes` of `frame/design.md` | The table names nothing | holds: nothing to confirm |
| The sentences the diff writes in both editions of `docs/architecture.md`, in comments and in messages | The code at the audited commit | holds: none is contradicted |

## Notes

No note.

```aicd
target: f18da9411ab41969a08d46c10fd9a5574c1898db against 43dcb9e2ba713289d435d0bce88ef310ede3e5bf
Verdict: cleared
```
