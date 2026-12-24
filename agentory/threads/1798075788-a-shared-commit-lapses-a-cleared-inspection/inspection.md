# Inspection: 1798075788-a-shared-commit-lapses-a-cleared-inspection

`<clone>` is a clone of the audited commit in the inspector's scratch directory, and `<base>` is `cec55c4d5`. Each run of the suite's files is `node scripts/test-in-electron.mjs <files>` in `<clone>/apps/desktop`. The tables are the second inspection's, at `8f43793ee`. The first one's reasons stand in its verdict block below.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The two cases that failed the broad gate pass, and the new cases with them | the first verdict block, reason 1 | the runner over `chain-command`, `chain-start`, `gate-checks`, `pr-check-shared-commits`, `shared-state`, `chain-test-runner`, `merge-resolution`, `daemon-shared-commit` and `test-runner` | holds: 97 cases passed |
| The standing asks git for the base's commit by a process of its own only where the read of `Test runner` did not ask for it, and the two cases hold that | `trail/rounds/round-3.md` *Probes* | `standing.ts` broken to call `commitNamed` each time, then the two cases | holds: both failed |
| The new case of `gate-checks.test.ts` holds that each check's input leaves out the commits the base holds | `trail/rounds/round-3.md` *Probes* | every `outside: baseHead` of `standing.ts` broken to `outside: null`, then that case | holds: it failed |
| The cases of S1, S2, S3, S4, L3, L6, L7, N1 and N2 are red against the code before the change | `trail/phases/phase-1.md` *Runs*, `trail/phases/phase-2.md` *Runs* | `pr-check-shared-commits`, `chain-test-runner` and `daemon-shared-commit` with `-t "S1\|S3\|S4\|L3\|L6\|L7\|N1\|N2"`, with seven daemon files and `chain_check.py` as `<base>` holds them | holds: 18 of 19 failed, each on an assertion. The other, on the key where the shared commits conflict at the config, passes there, as a guard of the new reading |
| The comment on `git merge-base` says which reads a setting such as `core.useReplaceRefs` changes | `apps/desktop/src/daemon/shared-state.ts:81`, the first verdict block, reason 2 | the comment read against the first inspection's probe of that setting, whose code this comment does not change | holds: the setting in the person's configuration changes this read and not those under `RESOLUTION_ENV` |
| The walks `changelog.md` names leave out the commits the base holds | `changelog.md` *What changes*, the first verdict block, reason 3 | `standing.ts`, `build-stages.ts#roundStage`, `stage-records.ts#roundsUnread` and `gate-checks.ts#inputSince` read, and the cases above | holds: the four walks take `Standing.baseHead`, and the text no longer claims round 1's |
| Owlery reads a merge's resolution and the merge of the shared commits without the person's attributes file, and its test of a clean merge under the person's configuration | `changelog.md` *What changes*, the first verdict block, reason 4 | `merge-resolution.ts`, `shared-state.ts` and `merge-tree.ts#testMerge` read, and the cases of the attributes file | holds |
| With two shared commits and the base's the newer, #1948's history lapsed before this change and stands now, and it stood before in the others | `changelog.md` *What this does not cover*, `pr.md` | a probe of `since_cleared`, by the check of `<base>` and of the audited commit, over one and two shared commits in both orders | holds |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| A case with two branches that share a commit, the first merged by a merge commit, shows the second's cleared inspection kept after the base is merged into it, and the merge made | `apps/desktop/test/daemon-shared-commit.test.ts`, `apps/desktop/test/pr-check-shared-commits.test.ts` | holds: both ran, in both orders of the two commits. A probe in plain git gave the lapse with the check of `<base>` and none with this one |
| A path the base did change since the cleared commit still lapses the inspection | `commit-reads.ts#treesSince`, `chain_check.py#since_cleared`, the cases of L1, L2, L3, L6, N1 and N2 | holds for a path the base's own commits changed. A path the common commit wrote is one the issue's cause paragraph does not count as changed by the base. There #1948's history no longer lapses in one order, which `changelog.md`, `pr.md` and #1948 say |

## Notes

No note.

```aicd
target: abd5357edb3c4f1974efaaa27d72b22ae2f0b095 against 87955e6451380e6e1ccd5c6dc70acb82ecb3a287
Verdict: withheld reason: (1) no passed broad run at HEAD, since `trail/gate.md` holds a failed one: the walks of `chain/standing.ts`, `gate-checks.ts`, `build-stages.ts` and `stage-records.ts` ask git for the base's commit by a `rev-parse` of their own, so "asks git each question about the base once for a command" of `apps/desktop/test/chain-command.test.ts` and "reads where the worktree stands with one git process at its start and before each stage" of `apps/desktop/test/chain-start.test.ts` fail, and both pass with the base's code; (2) round-2#1 does not hold: `apps/desktop/src/daemon/shared-state.ts:81` says `core.useReplaceRefs` changes the daemon's other reads of commits alike, and the reads under `RESOLUTION_ENV` do not follow it; (3) `changelog.md` says Owlery's walks of the branch's commits leave out every commit the base holds, and round 1's walk in `build-stages.ts#roundStage` lists merges the base holds; (4) `changelog.md` says an attributes file of the person's own no longer changes how a merge reads and that Owlery reads merges without it, and `merge-tree.ts#testMerge` tests a merge of the base under the person's configuration and attributes
```

```aicd
target: 8f43793eee51dabd2bd06b80c9d4419ab98c10ca against cec55c4d53c422ea46717f6e2ca811ae672382fe
Verdict: cleared
```
