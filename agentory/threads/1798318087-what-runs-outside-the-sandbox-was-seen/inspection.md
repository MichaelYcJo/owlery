# Inspection: 1798318087-what-runs-outside-the-sandbox-was-seen

## Claims re-run

`<scratch>` is the inspector's scratch directory, and `<clone>` a clone of the audited commit there. Each break was made in `<clone>`, and each probe ran from its `apps/desktop` over real git 2.54.0 in repositories of its own. The six breaks below ran in one launch, since other runs of the suite waited for the machine: `node scripts/test-in-electron.mjs test/git-hooks.test.ts test/hand-commit.test.ts test/hand-save.test.ts test/planted-gitlinks.test.ts`, with 14 cases failing and 60 passing. The broad run passed the same four files with nothing broken. Each row names the cases its own break reaches.

| Claim | Source | Command | Result |
|---|---|---|---|
| A hook the configuration names is turned off by its name | `trail/phases/phase-1.md:69` | the six breaks' launch: the names' map taken out of `git-hooks.ts#turnedOff` | holds: the fourth case of S1, both of S2, the index act of S5, S9 and the case on an environment's settings are red |
| Each module that starts git asks the rule | `trail/phases/phase-1.md:101` and `:106` | the same launch: the environment taken from `settle.ts#git` and from `record-at-commit.ts#printed` | holds: "starts every git in a linked worktree with the hooks off" is red, and its failing lines name these two modules alone |
| The person's commit and save keep the hooks | `trail/phases/phase-1.md:128` and `:133` | the same launch: `hooks: "kept"` taken from `hand-commit.ts` and from `hand-save.ts` | holds: five cases of `hand-commit.test.ts` and one of `hand-save.test.ts` are red |
| A chain that stopped on a planted repository starts by a person's word alone | `trail/phases/phase-2.md`, the breaks of `whyStartStops` | the same launch: `planted-gitlinks-kept.ts#whyStartStops` gives null for every start | holds: "outlives the daemon" of `planted-gitlinks.test.ts` is red |
| Owlery's commit of a stage's record runs no hook the configuration names whose command is a script the stage wrote (S1) | `changelog.md:5`, `docs/architecture.md:165` | `node --experimental-transform-types --import <scratch>/reg.mjs test_tmp_insp3.mts <scratch>/t/s 1`: a repository with one submodule and such a hook; `planted-gitlinks.ts#repositoriesIn`, during which another branch's section is written into the repository's configuration or the worktree's `HEAD` is written again with the same text, and then `stage-commit.ts#commitRecords` | does not hold: the stage's script ran at Owlery's commit in 18 of 20 tries with the configuration's write and in 16 of 20 with that of `HEAD`, and in none of 20 with neither. With `folder` added to the key in `git-hooks.ts#namesAt` it ran in none of the 60 |
| In a repository inside a linked worktree, too, each hook the configuration names is off | `docs/architecture.md:165` | the probe `B` of `test_tmp_insp.mts`: a named hook in the worktree's repository and one in a repository inside it, a commit through `worktree-git.ts#git` in the first and then in the second | does not hold: the inner repository's named hook ran at the second commit. Read first there, with no reading of the worktree's kept, it was off |
| What a stage wrote in a hooks folder does not run before a round reads it, unless the person commits or pushes from the window first | `docs/architecture.md:162` | the probe `A` of `test_tmp_insp2.mts`: `core.hooksPath` names `.husky/_`, which git ignores; the branch stands on the remote; the stage wrote `post-index-change` there. Then the calls of a delete that is not forced, in their order: `worktree-loss.ts#readLossToRemove`, `archive-delete.ts#lossChecked`, `worktree-loss.ts#removeWorktree` | does not hold: the delete was allowed with no force, and `git worktree remove` ran the stage's file in the worktree. The same holds of a hook the configuration names whose command is a file of the worktree |
| A worktree that was moved, a relative `.git` pointer, `config.worktree`, a hook set `enabled = true`, an include on the branch a `git switch` moves to, a rename, `gc --auto` | `git-hooks.ts`, its opening comment | the probe `D` of `test_tmp_insp.mts` | holds: no hook ran at Owlery's git, and the same hooks ran at a commit by hand |
| A merge of the base, one that moves a submodule, and the staging of a submodule run no hook that the submodule's own configuration names | `trail/rounds/round-1.md:242` | the probe `E` of `test_tmp_insp2.mts`: `take-base.ts#mergeBase` twice, `index-acts.ts#changeIndex` | holds: none ran |

No run left a path in `<clone>` that git lists, but for the probes, which were moved out of it.

## The change against the issue

The pull request is a part of #314 and closes no issue.

| Item of the issue | Read against | Result |
|---|---|---|
| The policy states what the daemon runs from a worktree outside the sandbox and why, or the daemon runs it bounded | `docs/architecture.md:159`, `:162` and `:165`, with the Korean edition | does not hold for two statements: the named hooks of `:165` and the hooks folder of `:162`, as the rows above show. The programs git's configuration names, the listing and the checks are stated |
| Whatever is chosen is pinned by a case | `apps/desktop/test/git-hooks.test.ts`, `chain-planted-gitlinks.test.ts` | holds for what the cases reach. None reads two repositories of one worktree with a named hook |
| Left out (#2086): the hooks at the person's own acts, a deletion, an archive and a restore | `frame/design.md` *Cases left out* | holds: that a hook runs at a deletion is left out and is no reason. The reason is the sentence that says it does not |
| No program a stage wrote runs outside the sandbox by a commit of the daemon's before a round, or the person, has read it | `apps/desktop/src/daemon/git-hooks.ts#namesAt` | does not hold: a script that a hook of the configuration runs, in a repository with a submodule. The hooks folder's hooks are off in every case tried. The filters, the merge drivers and the signing programs stay open in the issue, and `changelog.md:19` says so |
| The hooks of a repository whose hooks the stage did not touch go on, or the documents and the release note say what changes | `changelog.md:11` to `:17` | holds |
| A case holds it, red without the change | `apps/desktop/test/git-hooks.test.ts` | holds for S1 to S4 |
| A person's Continue lets go of the record only once the chain has started (comment of 2026-12-25) | `apps/desktop/src/daemon/daemon-chain-start.ts#ChainStartSubject.beginChain` and `#startInspection` | holds, also where the chain rests on its request's hold |

## Notes

No note.

```aicd
target: 1f71e71e2e93218538ef8f38f93879db3fd7efcd against 2c3b17365d8c8d49b79a64664ee09c0bd9c8d23a
Verdict: withheld reason: (1) `apps/desktop/src/daemon/git-hooks.ts:232` keeps the names of the configured hooks by the linked worktree and the environment, and not by the repository the folder stands in. So a reading made in a submodule while the repository's configuration or the worktree's `HEAD` was written is kept as the worktree's own, and Owlery's next commit there runs a configured hook's script as the stage wrote it, against #314's *Done when* item "No program a stage wrote runs outside the sandbox by a commit of the daemon's", `docs/architecture.md:165` and `changelog.md:5`. (2) `docs/architecture.md:162` and `docs/architecture.ko.md:162` say that what a stage wrote in a hooks folder does not run before a round reads it unless the person commits or pushes from the window, and `changelog.md:6` lists a commit, a save and a push as the acts in the window that run hooks, but a deletion that is not forced runs it: `apps/desktop/src/daemon/worktree-loss.ts:253` starts `git worktree remove` in the main checkout with the hooks on, and the `git status` it runs in the worktree starts `post-index-change`
```
