# Inspection: 1798184304-no-command-plants-git-configuration-the-daemon-runs

`<clone>` is a clone of the audited commit in the inspection's scratch folder, with the worktree's installed packages copied in. Each break was made there and restored, and each run is `node scripts/test-in-electron.mjs test/<file>` in `<clone>/apps/desktop`. `git status --porcelain` of the clone gained no path over the runs.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The chain's stop is red without the read after the stage | `trail/phases/phase-3.md` *Seen red*, the mutants of `daemon-chain-stage.ts` | `plantedNow` taken out of `daemon-chain-stage.ts`, then `chain-planted-gitlinks.test.ts` | holds: 9 of 10 cases failed, the stop of A5 and A7 with a chain that rested in place of stopping. The tenth starts from a record a closed daemon left, which this line does not read |
| The case of the listing of `HEAD` alone is red without it | `trail/phases/phase-3.md` *Seen red*, `mut-gitlinks-head` | the listing of `HEAD` taken out of `planted-gitlinks.ts`, then `planted-gitlinks.test.ts` | holds: the case of a gitlink no more in the index failed with `[]` |
| A hook and the configuration of its own worktree are each compared | `trail/phases/phase-3.md` *Seen red*, `mut-gitlinks` | the reading of each taken out of `planted-gitlinks.ts`, the same run | holds: each one's case failed, and no other of that group |
| A turn's snapshot enters no submodule (round 1, finding 1) | `trail/rounds/round-1.md` finding 1, its `answer:` | the excluded paths taken out of `worktree-snapshot.ts`, the same run | holds: the snapshot case failed, since the planted program ran |
| The seams of the take-back, the list of a deletion, the settle's commit and the release's fetch are red with the guard out | `trail/phases/phase-3.md` *Seen red*, the seams | each guard taken out of `merge-take-back.ts`, `worktree-loss.ts`, `release-settle-worktree.ts` and `release-close-github.ts`, the same run | holds: the case of each failed. The run gave 8 failed and 19 passed for the 8 breaks of this row and the three above |
| The behaviour cases are red with the rule broken for `status` | `trail/phases/phase-1.md` *Seen red*, `mut-behaviour` | `status` taken out of `submodule-pointers.ts#toldOf`, then `submodule-pointers.test.ts` | holds: 6 failed and 63 passed, B1 and B3 among the failed |
| The refused places of a submodule and of a `.git` at any depth are red when taken out | `trail/phases/phase-2.md` *Seen red*, `mut-places` | the two patterns taken out of `role-grants.ts#gitControl`, then `role-grants.test.ts` | holds: the case of A0 failed and names both kinds of place |
| The removal of the cases that hold a submodule marked for a changed file inside it | `frame/design.md` *Removes* | the cases of `submodule-pointers.test.ts` read, and `git grep -n -i "submodule" -- docs apps/desktop/src apps/desktop/role-bundle`, a sample | holds: B3's case holds the opposite, and no sentence met still says such a submodule is marked |
| The four reasons of the block at `10b3da5a0`, read again at `115741c73` | `changelog.md` lines 1, 8, 9, 12 and 14 | each new sentence read against `planted-gitlinks.ts`, `planted-gitlinks-kept.ts`, `hand-save.ts#saveFile` and `worktree-stands.ts#commitPaths`, with the four probes of that block, which stand since `git diff --quiet 10b3da5a0 HEAD -- apps/desktop/src/daemon` exits 0 | holds: the title claims the repositories alone; an ignored path stops nothing; a save writes the file and makes no commit; the unread record stops the chain where a repository stands; and a hook of the tree is said to be not looked for and run by the next commit |
| The merge of the base `115741c73` is git's own | the merge commit | `git merge-tree --write-tree` of its two parents, compared with its tree, and the paths both sides changed | holds: the trees are one. Both sides changed the two editions of `docs/architecture.md` alone, in rules of other subjects, and the base's source changes stand in the window's renderer, which this work does not change |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| After each stage that writes, the daemon looks for a `.git` entry below the worktree's top, outside the worktree's own pointer, and stops the chain naming it before any git command of its runs there | `daemon-chain-stage.ts#runStage`, `planted-gitlinks.ts#readRepositories`, `planted-gitlinks-kept.ts` | holds for each repository a git at the worktree's top enters: the read is the first act after the session, its own git runs no program a repository names, and what it names stops the chain. It does not name a repository at a path git ignores, nor an untracked link to one, which git does not enter; the module and a case say so |
| A case holds the stop, red without the walk | `chain-planted-gitlinks.test.ts`, and the first row of *Claims re-run* | holds |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| Two comments of issue #470 that ask the walk or the grant to cover a `.gitattributes` of the worktree | a crafter's command still writes one. `docs/architecture.md` *Agent adapters* says so and why, and no item of the issue's body asks for it |

```aicd
target: 10b3da5a0d180d7b4ea88b546670fab0c1f1b8f0 against 7b560f0fdbfec2f0ad7fca23acdf5a28624c5581
Verdict: withheld reason: `changelog.md`, the release note, says more than HEAD does in four sentences. (1) Line 1, "git runs nothing a stage planted in the worktree": a hook a stage writes into the folder of the tree that `core.hooksPath` names is not read, and Owlery's own next commit runs it. In a probe the read named nothing, the commit under `whyNoGit` went through and the hook ran. `docs/architecture.md` *Agent adapters* and `gaps.md` *Not done* name this limit, and the changelog names it nowhere. (2) Line 9, "saving ... refused with the repository named": `hand-save.ts#saveFile` writes the file and only its commit is refused. In a probe over a standing stop the file held the new text, with no commit made and the repository named as why. (3) Line 8, "The chain stops where a stage leaves a new repository in the worktree": one at a path git ignores stops nothing. In a probe `endsStage` gave null over a new repository at an ignored `tmp/x`, as `planted-gitlinks.ts` and a case of `planted-gitlinks.test.ts` state. (4) Line 12, "The chain also stops, once, ... where Owlery's own record of what stood there before the stage does not read": it stops only where a repository stands in the worktree then. In a probe `whyStartStops` gave null over an unreadable record in a worktree that held none.
```

```aicd
target: 115741c735a31fd35a15e2ee96b6667fe58da5ec against 05e52483c4434a0b04386fdc361f7d1ae0b7daf3
Verdict: cleared
```
