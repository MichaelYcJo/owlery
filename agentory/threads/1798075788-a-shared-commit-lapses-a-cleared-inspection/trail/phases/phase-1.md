# Phase 1: 1798075788-a-shared-commit-lapses-a-cleared-inspection

## What this phase found

### Departures from the frame, for the framer and the round

1. **A path at which the shared commits conflict is read as one the base moved, whatever git wrote there.** `frame/design.md` says the shared state holds git's conflict marks at such a file. That is false for a binary file and for a file one side deleted: `git merge-tree --write-tree` exits 1, names the path, and writes one side whole. Where the base resolved the conflict to that same side, the two states hold one content there, and L6 was missed. So both readers take the paths git names in conflict beside the tree. Where the head and the cleared commit share different commits with the base, such a path counts as moved on the base. An inspection made at the merged head settles it. The other choice, a tree with the paths rewritten, would need an index and leave H1's tree. Judged against L6 and the paragraph under the scenario table, which keep the side of the error that costs an inspection.
2. **Where git cannot merge the shared commits, a dropped path lapses the inspection too.** N2 asks for each path at which the cleared commit and the head differ. A merge with `-s ours` differs at none, so N2 alone let an inspection stand that today's reading lapses. Both readers therefore also name each path outside the work item's directory that differs between the head and a commit it shares, and between a commit it shares and one the cleared commit shares, unless both share the same commits. It names more than was dropped, as `common.txt` in the case of N2. Judged against *Alternatives considered*, the row whose verdict reads "it errs toward a new inspection".
3. **The name of the check is read at the base where the shared state cannot say it.** With no shared state, or a conflict at `config.json`, the state gives no name, and L7 was missed. The head's name is then read at the base, and the cleared commit is read as standing on none (`apps/desktop/src/daemon/test-runner-changes.ts#runnerBrought`). `runnerChanges` reads the branch against each shared commit there, so it names more and not less.

The wording of `docs/aicd.md` and `docs/aicd.ko.md` follows these three, so it differs from the `to:` text of `frame/design.md` *Rule changes*. Two further passages of the same documents changed, which *Rule changes* does not name: where the key `Test runner` is read, and between what its change is named.

### A history the frame does not list, which stands

A branch reverts the common commit before its inspection, and the other branch then brings that commit into the base. Git's merge of the base into this branch keeps the revert, so the pull request now takes the common commit's change out of the base. The inspector's diff showed nothing at that path. Both readers let the inspection stand. A probe of the check's reading at `5d64f8d7f` and at this phase's code gave: with one shared commit, it stood before and stands now; with two, it lapsed where the base's commit was the newer, stood where the common commit was, and now stands in both. The build adds no condition for it, because `frame/design.md` *Scope* leaves out which paths lapse an inspection, and with one shared commit the trees do not hold what the base was at the inspection. The orchestrator decides whether this work or an issue takes it.

### Choices the frame left to the build

- The commits of the shared state hold one author, one address and one date, the same in both readers, so both give the same commit id and a second reading writes no new object. The cases compare the two readers by that id.
- The cases of both readers stand in a new file, `apps/desktop/test/pr-check-shared-commits.test.ts`, and not in `pr-check-gate.test.ts`, and the module's own in `apps/desktop/test/shared-state.test.ts`. L7's stand in `apps/desktop/test/chain-test-runner.test.ts`.
- The comments of `commit-reads.ts` on the reading of a lapse, of `test-runner-changes.ts` and of `chain/standing.ts#standingOf` on the name were rewritten. The two sentences of `apps/desktop/src/daemon/chain/test-runner-lines.ts` that the inspector reads still say "since the commit it last shared with its base", which holds with one shared commit and names git's merge of them loosely with more.

### For phase 2

The history cases read the daemon by `commit-reads.ts#pathsSinceCleared`, not by the order, because the order still owes a round for the common commit in S1 and S2. Phase 2 adds the order's answer to those rows. The state the walks need is not this one: they leave out the base's name.

### Runs

Each history was read against the code before the change. The cases of S1, S2, S3, L1, L3, L6, L7, N1 and N2 were `seen red` there. The rows of L2, L4 and L5 are guards that held at one order of the two commits and named a path too many at the other.

```
agentic red --from 5d64f8d7f --timeout 900 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/pr-check-shared-commits.test.ts test/chain-test-runner.test.ts -t \"shared|share two|two shared\"'" apps/desktop/src/daemon/commit-reads.ts apps/desktop/src/daemon/chain/standing.ts apps/desktop/src/daemon/test-runner-changes.ts pr-check/skills/code-review/scripts/chain_check.py
agentic red: red (exit 1 with the paths as 5d64f8d7f holds them, exit 0 at HEAD cafafbad3; 0 of 4 paths did not stand at 5d64f8d7f, and 0 files of HEAD's were taken out; 157.3s)
```

`<scratch>` is the builder's scratch directory. The first batches ran at `cafafbad3`. In `commit-reads.ts` the pathspec's choice of the conflicts survived, and in `chain_check.py` the three breaks of the conflicts did, because the check prints the first path alone and the case's first path held its marks. The cases "lapses at one conflicting file where the base resolved that one alone otherwise" and "lapses at a conflicting file whose side in git's merge is the head's own" were then written, and the breaks run again at `b20c4ea69`.

```
agentic mutate apps/desktop/src/daemon/commit-reads.ts --timeout 1500 --out <scratch>/m1 --replace '(based.has(path) || doubtful.has(path))' 'based.has(path)' --replace '[...still, ...fork.conflicts.filter((path) => doubtful.has(path) && !changed.has(path))]' '[...still]' --replace 'left, cleared, [])), ...conflicted]);' 'left, cleared, []))]);' --replace 'if (!sameShared(fork, left)) {' 'if (fork !== left) {' --replace 'dropped: [...still].filter((path) => !held.has(path) && based.has(path)), compared: null' 'dropped: [], compared: null' --replace 'return conflicts.filter((path) => selected.has(path));' 'return conflicts;' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/pr-check-shared-commits.test.ts -t \"L6|N2\"'"
agentic mutate: 6 mutants, 5 red, 1 SURVIVED, 0 with no verdict (71.0s)
```

```
agentic mutate pr-check/skills/code-review/scripts/chain_check.py --timeout 1500 --out <scratch>/m2 --replace '(path in based or path in doubtful)' '(path in based)' --replace 'for path in (*still, *conflicted):' 'for path in still:' --replace 'inspected |= doubtful' 'pass' --replace 'if before == after:' 'if False:' --replace 'for path in dropped_unmerged(root, sha_shares.commits, head_shares.commits):' 'for path in ():' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/pr-check-shared-commits.test.ts -t \"L6|N2\"'"
agentic mutate: 5 mutants, 2 red, 3 SURVIVED, 0 with no verdict (74.4s)
```

```
agentic mutate apps/desktop/src/daemon/commit-reads.ts --timeout 1500 --out <scratch>/m5 --replace 'return conflicts.filter((path) => selected.has(path));' 'return conflicts;' --replace '[...still, ...fork.conflicts.filter((path) => doubtful.has(path) && !changed.has(path))]' '[...still]' --replace 'left, cleared, [])), ...conflicted]);' 'left, cleared, []))]);' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/pr-check-shared-commits.test.ts -t \"L6\"'"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (74.0s)
```

```
agentic mutate pr-check/skills/code-review/scripts/chain_check.py --timeout 1500 --out <scratch>/m6 --replace '(path in based or path in doubtful)' '(path in based)' --replace 'for path in (*still, *conflicted):' 'for path in still:' --replace 'inspected |= doubtful' 'pass' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/pr-check-shared-commits.test.ts -t \"L6\"'"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (460.9s)
```

The two modules of the shared state, and the reading of the check's name:

```
agentic mutate apps/desktop/src/daemon/shared-state.ts --timeout 1500 --out <scratch>/m3 --replace '.filter((line) => line !== "").sort()' '.filter((line) => line !== "")' --replace 'if (merged.code !== 0 && merged.code !== 1) return null;' 'if (merged.code !== 0) return null;' --replace '  ...RESOLUTION_ENV,' '' --replace 'for (const path of merged.conflicts) conflicts.add(path);' '' --replace 'GIT_COMMITTER_DATE: "1000000000 +0000",' 'GIT_COMMITTER_DATE: "1000000001 +0000",' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/shared-state.test.ts'"
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (11.7s)
```

```
agentic mutate pr-check/lib/shared_state.py --timeout 1500 --out <scratch>/m7 --replace 'tuple(sorted(asked.stdout.split()))' 'tuple(asked.stdout.split())' --replace 'if done.returncode not in (0, 1):' 'if done.returncode != 0:' --replace '("DATE", "1000000000 +0000")' '("DATE", "1000000001 +0000")' --replace 'conflicts.update(dict.fromkeys(merged[1]))' 'pass' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/shared-state.test.ts'"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (181.3s)
```

```
agentic mutate apps/desktop/src/daemon/test-runner-changes.ts --timeout 1500 --out <scratch>/m4 --replace 'return shared.conflicts.includes(path) ? null : shared.state;' 'return shared.state;' --replace '[settledAt(stands, config) ?? base]' '[settledAt(stands, config)]' --replace 'stands.commits.length === 0 || sameShared(stood, stands)' 'stands.commits.length === 0' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/chain-test-runner.test.ts -t \"share two|two shared\"'"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (21.7s)
```

An ordinary history, with one shared commit, keeps its count of git processes. The case "starts one git process where two names share one commit" of `apps/desktop/test/shared-state.test.ts` holds the daemon's module, and a probe of `since_cleared` over one such history started 11 processes with the check at `5d64f8d7f` and 11 with this phase's.

`node apps/desktop/scripts/tests-reading.mjs` over the phase's paths prints the test files of the whole suite, because `scripts/suite-reads.mjs` and `commit-reads.ts` stand under most of them. So the phase ran the files of the plan's *Verified by* cell, the ones whose cases call a changed module or run the check, and the tree-wide ones, and left the rest to the broad run.
