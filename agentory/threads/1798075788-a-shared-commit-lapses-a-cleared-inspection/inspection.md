# Inspection: 1798075788-a-shared-commit-lapses-a-cleared-inspection

`<clone>` is a clone of the audited commit in the inspector's scratch directory, and `<base>` is `87955e645138`. Each run of the suite's files is `node scripts/test-in-electron.mjs <files>` in `<clone>/apps/desktop`.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The new cases pass at the audited commit | `trail/phases/phase-2.md` *Runs* | the runner over `pr-check-shared-commits`, `shared-state`, `chain-test-runner`, `merge-resolution`, `daemon-shared-commit` and `pr-check-folder` | holds: 49 cases passed |
| The cases of S1, S2, S3, S4, L3, L6, L7, N1 and N2 are red against the code before the change | `trail/phases/phase-1.md` *Runs*, `trail/phases/phase-2.md` *Runs* | the first three daemon and check test files with `-t "S1\|S3\|S4\|L3\|L6\|L7\|N1\|N2"`, with `commit-reads.ts`, `chain/standing.ts`, `test-runner-changes.ts`, `gate-checks.ts`, `stage-records.ts`, `build-stages.ts` and `chain_check.py` as `<base>` holds them | holds: 16 of 17 cases failed, each on its own assertion. The seventeenth, on the key where the shared commits conflict at the config, passes there, as a guard of the new reading |
| The fixes of round 1's findings 1 and 2 are held by cases | `trail/rounds/round-2.md` *Confirmations* | `GIT_ATTR_NOSYSTEM` and `XDG_CONFIG_HOME` taken out of `RESOLUTION_ENV`, and `merge-base` put back under `MERGE_ENV`, then the cases named for them | holds: the four cases failed |
| Each walk asks for the base's own commit "in place of the commit it last shared, one command for one command" | `trail/phases/phase-2.md` *Choices the frame left to the build* | the runner over `chain-command` and `chain-start`, at the audited commit and with `apps/desktop/src/daemon` as `<base>` holds it | does not hold: two cases fail at the audited commit and pass with the code of `<base>`. The new command is `git rev-parse --verify --quiet main^{commit}`, a question the chain had already asked, so `chain-command` counts 2 where it holds 1, and `chain-start` counts reads of it where it holds none |
| round-2#1 is fixed by `8a1929395`: the comment names what changes the answer of `git merge-base` and what does not | `trail/rounds/round-2.md` finding 1 | a probe of `sharedState`, `mergesAfter` and `mergeResolution` over a merge that `git replace --graft` gives one parent, plain and with `core.useReplaceRefs = false` in the person's global configuration | does not hold: with the setting the shared commit changed, and `mergesAfter` listed the merge with its two parents, while `mergeResolution` still read one parent, since `RESOLUTION_ENV` takes the setting away. So the setting does not change "the daemon's other reads of commits alike" |
| The fix of round-2#1 takes nothing but the finding it closes, and changes no behaviour | the two judged clauses of a small change, on `8a1929395` | `git show 8a1929395` | holds: one comment and the work item's own records |
| "Its walks of the branch's commits leave out every commit the base holds" | `changelog.md` *What changes* | a probe of round 1's reading, `mergesAfter(<shared commit>, <head>, null)` as `build-stages.ts#roundStage` calls it, in a history with two shared commits | does not hold: it listed a merge the base holds, with the path its written resolution changed |
| Where the branch took the common commit back before its inspection, neither reader lapses the inspection | `changelog.md` *What this does not cover* | a probe of `since_cleared` of `<base>` and of the audited commit, with one and with two shared commits in both orders | holds: the audited commit lapses in none of the four. The code of `<base>` lapsed in one, two shared commits with the base's the newer |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| A case with two branches that share a commit, the first merged by a merge commit, shows the second's cleared inspection kept after the base is merged into it, and the merge made | `apps/desktop/test/daemon-shared-commit.test.ts`, `apps/desktop/test/pr-check-shared-commits.test.ts` | holds: both ran, in both orders of the two commits. A probe in plain git gave the lapse with the check of `<base>` and none with this one |
| A path the base did change since the cleared commit still lapses the inspection | `commit-reads.ts#treesSince`, `chain_check.py#since_cleared`, the cases of L1, L2, L3, L6, N1 and N2 | holds for a path the base's own commits changed. A path the common commit wrote is one the issue's cause paragraph does not count as changed by the base, and there one order of #1948's history lapsed before and now stands: see *Notes* |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `pr.md`, "One history stays wrong" | With two shared commits and the base's the newer, that inspection lapsed before this work and stands now, so there the work makes the miss. #1948's own table says so, and `pr.md` and `changelog.md` do not. Wording that holds: "One history is still read wrongly (#1948): the branch took the shared commit back before its inspection, and the base gains that commit after it. With one shared newest commit both readers already let that inspection stand. With two, it lapsed where the base's commit was the newer, and now it stands in either order." |
| `pr.md`, "Its walks of the branch's commits now leave out every commit the base holds" and "Owlery no longer reads a merge under a git attributes file of the person's own" | The same two sentences of `changelog.md` are reasons of the verdict, and the same wording mends both files |
| `trail/phases/phase-2.md` *Choices the frame left to the build*, "one command for one command" | The two failing cases above |
| `trail/rounds/round-1.md` finding 3, deferred to #783 | True: the issue's comment names the miss as older than this work, with the readers that need the flag. `changelog.md` and `gaps.md` do not name it |

```aicd
target: abd5357edb3c4f1974efaaa27d72b22ae2f0b095 against 87955e6451380e6e1ccd5c6dc70acb82ecb3a287
Verdict: withheld reason: (1) no passed broad run at HEAD, since `trail/gate.md` holds a failed one: the walks of `chain/standing.ts`, `gate-checks.ts`, `build-stages.ts` and `stage-records.ts` ask git for the base's commit by a `rev-parse` of their own, so "asks git each question about the base once for a command" of `apps/desktop/test/chain-command.test.ts` and "reads where the worktree stands with one git process at its start and before each stage" of `apps/desktop/test/chain-start.test.ts` fail, and both pass with the base's code; (2) round-2#1 does not hold: `apps/desktop/src/daemon/shared-state.ts:81` says `core.useReplaceRefs` changes the daemon's other reads of commits alike, and the reads under `RESOLUTION_ENV` do not follow it; (3) `changelog.md` says Owlery's walks of the branch's commits leave out every commit the base holds, and round 1's walk in `build-stages.ts#roundStage` lists merges the base holds; (4) `changelog.md` says an attributes file of the person's own no longer changes how a merge reads and that Owlery reads merges without it, and `merge-tree.ts#testMerge` tests a merge of the base under the person's configuration and attributes
```
