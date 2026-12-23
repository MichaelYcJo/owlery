# Phase 1: 1798062725-three-cases-hold-under-load

## What this phase found

**A departure from the frame: the inspection's case reads four heads, not three.** With the three heads of S6, a break of the daemon's inspection arm that lets every path follow the cleared commit passed, and the case as it stood failed on it. `PR.md` lies in the gate's input, so the gate's arm alone lapsed the reading there. The old case held the inspection's arm through `pr.md` at the repository's top, which lies outside that input. The case now commits that name too, reads the head, and then commits `PR.md` and reads the last one. Judged against `docs/testing.md` *The layers* and the spawn's rule that no fact goes unheld.

**A departure from the phase's *Verified by*: the probes ran in this worktree and not in a clone.** Each wrote the changed test files, ran, and put them back from HEAD, and `git status --porcelain` was empty after them. The disk's free space was the reason, and no other party worked in the worktree.

**The probes took their base from `frame/grounding.md` F1, F3, F5 and F7**, which the plan's cell names, so those facts were opened.

**Choices taken from the `left to the build` rows.**

- The gate's command in A8 waits on a file in a temporary folder of the case, and ends when that folder is gone. The case's cleanup closes the daemon, which ends the gate's process group, and then removes the folder.
- The stand-in's hold of a comparison is `compare-held` with `compare-released`, named and written as its other holds are. It holds the comparison of either work item.
- The names' case loads `chain_check.py` as `apps/desktop/test/hotfix-prefix.test.ts` does, in a helper of `apps/desktop/test/inspection-state.test.ts` itself, since one file uses it.

**Where each fact of a split or cut case is held now.** The names are those of cases in the files of the plan's cell.

| Fact the old case held | The case that holds it now | Shown able to fail |
|---|---|---|
| The release's hold that began during a merge's reads goes before the base's tip (A10 of #1739, the assertion taken out) | "holds the merge with the release's sentence, and says no hold of the base's tip its head lacks", `apps/desktop/test/watch-merge.test.ts` | claim 1 |
| Where the hold began at the read of the base again, no merge is asked, and both pull requests carry the release's hold | A10, "asks no merge where the hold is stored while GitHub answers the read of the base again", as before | not changed |
| Each of the five closing records' names is taken, and each of the nine look-alikes refused, by the daemon and by the check | "takes the same names for closing records in the check and in the daemon", `apps/desktop/test/inspection-state.test.ts` | claims 2 and 3 |
| The records written, edited, noted below their blocks or removed after the verdict leave the inspection cleared, in both of the daemon's arms and in both of the check's | "gives one answer in the check and in the daemon at a head after the cleared commit", the first two heads | claims 4 to 6 |
| A look-alike lapses the inspection in both, naming the path, though the gate's input leaves it out | the same case, the third head | claims 4 and 5, the mutant that takes every path |
| A look-alike in the gate's input lapses both, naming the path | the same case, the last head | claim 6, which breaks the daemon's naming of the path |

Claim 1, the seam of the merge's second judgment, `apps/desktop/src/daemon/daemon-pull-request.ts#mergeRead`:

```
agentic mutate apps/desktop/src/daemon/daemon-pull-request.ts --replace "const owing = mergeOwed({ ...given, releaseHold: releaseHold(), reads });" "const owing = mergeOwed({ ...given, releaseHold: null, reads });" --tests "node scripts/test-in-electron.mjs test/watch-merge.test.ts -t 'says no hold of the base'" --cwd <root>/apps/desktop
red: the cases failed against the mutation (exit 1) (8.4s)
```

Claim 2, the daemon's list and pattern, `apps/desktop/src/daemon/chain/record-names.ts#closingRecordName`: each name taken out of the list, and the pattern loosened five ways:

```
agentic mutate apps/desktop/src/daemon/chain/record-names.ts <nine --replace pairs> --tests "node scripts/test-in-electron.mjs test/inspection-state.test.ts -t 'takes the same names'" --cwd <root>/apps/desktop
agentic mutate: 9 mutants, 8 red, 1 SURVIVED, 0 with no verdict (14.9s)
```

The one that survived gives the pattern the flag `i`, which only a name such as `PR.ko.md` would show. The frame's list of names holds none, and the old case passed under the same mutant, so the change loses nothing there.

Claim 3, the check's list, `pr-check/skills/code-review/scripts/chain_check.py#ClosingRecords`: each name taken out, the pattern loosened two ways, and the directory not read:

```
agentic mutate pr-check/skills/code-review/scripts/chain_check.py <seven --replace pairs> --tests "node scripts/test-in-electron.mjs test/inspection-state.test.ts -t 'takes the same names'" --cwd <root>/apps/desktop
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (12.7s)
```

Claim 4, the daemon's two arms, `apps/desktop/src/daemon/chain/step.ts`: the gate's arm that takes no closing record, and the inspection's arm that takes none and that takes every path:

```
agentic mutate apps/desktop/src/daemon/chain/step.ts --replace "standing.sinceGate.every((path) => closingRecord(path, standing.directory))" "standing.sinceGate.length === 0" --replace "path !== null && closingRecord(path, standing.directory)" "path === null" --replace "path !== null && closingRecord(path, standing.directory)" "path !== null" --tests "node scripts/test-in-electron.mjs test/inspection-state.test.ts -t 'gives one answer'" --cwd <root>/apps/desktop
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (16.7s)
```

Claim 5, the check's two arms, `chain_check.py`: the inspection's arm that takes no closing record and that takes every path, and the gate's arm that takes none:

```
agentic mutate pr-check/skills/code-review/scripts/chain_check.py <three --replace pairs> --tests "node scripts/test-in-electron.mjs test/inspection-state.test.ts -t 'gives one answer'" --cwd <root>/apps/desktop
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (19.0s)
```

Claim 6, the path the daemon names, `apps/desktop/src/daemon/inspection-state.ts#inspectionAt`:

```
agentic mutate apps/desktop/src/daemon/inspection-state.ts --replace "path === null || !closingRecord(path, read)" "path === null" --tests "node scripts/test-in-electron.mjs test/inspection-state.test.ts -t 'gives one answer'" --cwd <root>/apps/desktop
red: the cases failed against the mutation (exit 1) (6.9s)
```

Two breaks passed under the new case and under the old one alike, so they are no loss of this change: the daemon's reading of the newest commit outside the closing records (`apps/desktop/src/daemon/chain/standing.ts`, taking none and taking all), and the check's reading of a closing record the pull request no longer changes (`chain_check.py`, the loop over the paths `moved`).

Claim 7, the snapshot's cleanup without its catch of a process that is gone:

```
agentic mutate apps/desktop/test/worktree-snapshot.test.ts --replace 'if ((error as NodeJS.ErrnoException).code !== "ESRCH") throw error;' "throw error;" --tests "node scripts/test-in-electron.mjs test/worktree-snapshot.test.ts" --cwd <root>/apps/desktop
red: the cases failed against the mutation (exit 1) (17.5s)
```

**The three late answers, seen red on the cases as they stood at `86f40ff06` and green as changed.** Each probe delays one answer of a stand-in for `gh`, and the run is of the case it names.

| Probe | As it stood | As changed |
|---|---|---|
| F1: the setup's plan lists the milestones only after the case took its count | `AssertionError: expected 14 to be 13` | passed |
| F3: the comparison of the second pull request answers 3 s late | `timed out after 30000 ms waiting for` the second's hold | passed |
| F5: the second pull request's view is answered only after the hold was stored | `AssertionError: expected [ …(2) ] to include 'api repos/{owner}/{repo}/compare/rele…'` | passed |

**The held gate leaves no process.** A8 was made to throw while its gate waited: the gate's process ran just before the throw and was gone after the run. The gate's command was also run alone, with no daemon to end it, and ended with exit 1 once its folder was removed.

**The time of #1808's case.** The case that reads the inspection end to end took 2.4 s and, slowed, 6.7 s, on the four heads. F7 gives 8.6 s and 22.7 s for the case it was cut from.

**The runs, in `apps/desktop`:** `pnpm run typecheck` exited 0. `node scripts/test-in-electron.mjs` over `test/release-dialog.test.ts`, `test/daemon-bring-up.test.ts`, `test/watch-merge.test.ts` and `test/worktree-snapshot.test.ts` passed at `6f43f0582`, at speed and under `OWLERY_TEST_SLOW=1`. `test/inspection-state.test.ts` passed at `ddf29a289`, at speed and slowed, and `test/citations.test.ts` and `test/file-sizes.test.ts` there at speed. `ddf29a289`, the commit after `6f43f0582`, changes `test/inspection-state.test.ts` alone.
