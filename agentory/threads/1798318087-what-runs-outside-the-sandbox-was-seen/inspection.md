# Inspection: 1798318087-what-runs-outside-the-sandbox-was-seen

## Claims re-run

`<scratch>` is the inspector's scratch directory. The breaks and the probes of this run stand on a clone of `223b028d2`, whose code is HEAD's. The probes are scripts that run Owlery's own modules under `node --experimental-transform-types --import <scratch>/reg.mjs <probe> <a folder of its own>`, over real git 2.54.0. The breaks ran in two launches. The first held eight breaks at once and ran `node scripts/test-in-electron.mjs test/git-hooks.test.ts test/hand-commit.test.ts test/hand-save.test.ts test/planted-gitlinks.test.ts test/release-settle-worktree.test.ts`: 31 cases failed and 62 passed. The second held the two breaks of the kept list and ran `test/git-hooks.test.ts` alone: 7 failed and 22 passed. The broad run passed the same files with nothing broken. Each row names the cases its own break reaches.

| Claim | Source | Command | Result |
|---|---|---|---|
| A hook the configuration names is turned off by its name | `trail/phases/phase-1.md:69` | the first launch: the names' map taken out of `git-hooks.ts#turnedOff` | holds: the case of S1 on such a hook, both of S2, the index act of S5 and S9 are red |
| Each module that starts git asks the rule | `trail/phases/phase-1.md:101` and `:106` | the first launch: the environment taken from `settle.ts#git` and from `record-at-commit.ts#printed` | holds: "starts every git in a linked worktree with the hooks off" is red, and its failing lines name these two modules alone |
| The person's commit and save keep the hooks | `trail/phases/phase-1.md:128` and `:133` | the first launch: `hooks: "kept"` taken from `hand-commit.ts` and from `hand-save.ts` | holds: five cases of `hand-commit.test.ts` and one of `hand-save.test.ts` are red |
| A chain that stopped on a planted repository starts by a person's word alone | `trail/phases/phase-2.md`, the breaks of `whyStartStops` | the first launch: `planted-gitlinks-kept.ts#whyStartStops` gives null for every start | holds: "outlives the daemon" of `planted-gitlinks.test.ts` is red |
| A kept list of hooks stands for its own repository, and for files that were the same before and after git read | `trail/rounds/round-7.md`, `## Confirmations` | the second launch: the git directories taken out of the key of `git-hooks.ts#namesAt`, and the comparison of before and after | holds: seven cases of "the names of the hooks the configuration names" are red |
| The removal of a worktree with no force runs no hook, and the making of a settle's worktree none | `trail/rounds/round-7.md`, `## Confirmations` | the first launch: the `hooks` option taken out of `worktree-loss.ts#removeWorktree`, and the settle's worktree made with the hooks folder alone off | holds: "removes a worktree with no force" is red over both hooks, and five cases of `release-settle-worktree.test.ts` are red |
| Owlery's commit of a stage's record runs no hook the configuration names whose command is a script the stage wrote (S1), in a repository with a submodule too | `changelog.md:5`, `docs/architecture.md:165` | the earlier run's probe again, `test_tmp_insp3.mts`: the configuration or the worktree's `HEAD` is written while `planted-gitlinks.ts#repositoriesIn` reads, and `stage-commit.ts#commitRecords` follows | holds: the script ran in none of 60 tries, where it ran in 34 of 60 before the repair |
| In a repository inside a linked worktree, too, each hook the configuration names is off | `docs/architecture.md:165` | the earlier run's probe `B` of `test_tmp_insp.mts` | holds: none ran, read in either order |
| What a stage wrote in a hooks folder does not run at a deletion | `docs/architecture.md:162` | the earlier run's probes `A` of `test_tmp_insp.mts` and `test_tmp_insp2.mts` | holds: the worktree was removed with no force and no hook ran, from the hooks folder or named by the configuration |
| A worktree that was moved, a relative `.git` pointer, `config.worktree`, a hook set `enabled = true`, an include on the branch a `git switch` moves to, a rename, `gc --auto` | `git-hooks.ts`, its opening comment | the probe `D` of `test_tmp_insp.mts` | holds: no hook ran at Owlery's git, and the same hooks ran at a commit by hand |
| A git Owlery starts by itself in a linked worktree runs no hook, at any act | `docs/architecture.md:165`, `changelog.md:5` | `test_tmp_sweep.mts`, once without a submodule and once with one that names hooks of its own: a stage wrote fourteen hooks into the hooks folder and the script of a hook the configuration names for each event; then a creation, the branch at the first commit, a turn's snapshot, the reads of the changes, a record's commit, staging, a merge of the base, one in conflict taken back at once and one left and taken back later, a rename and one that fails, an archive with its removal and its restore, the making of a settle's worktree with its commit and its removal, the read of the loss and the deletion | holds: none ran at any of them, while a `git status` by hand ran both. A worktree made from a branch that holds the hooks ran them, as the policy says |
| The same acts run no hook that a submodule's own configuration names | `trail/rounds/round-1.md:242` | `test_tmp_sub.mts` and the probe `E` of `test_tmp_insp2.mts`: a moved submodule staged from the window, and in a merge that is taken back | holds: none ran |
| A git in a main checkout runs the hooks, but for the removal of a linked worktree and the making of a settle's | `docs/architecture.md:165`, `docs/architecture.ko.md:165`, `git-hooks.ts:8` | `test_tmp_main.mts`: a `reference-transaction` hook in the main checkout, and three removals of a branch there | does not hold: the hook ran at the removal a delete makes (`worktree-loss.ts#removeBranch`), and not at the one that takes back a creation's branch (`removeBranch` with `git-hooks.ts#withoutHooks`, as `daemon-creation.ts:79` and `worktrees.ts:366` call it), nor at `branch-making.ts#branchTakenBack` |

No run left a path in a clone that git lists, but for the breaks and the probes themselves.

## The change against the issue

The pull request is a part of #314 and closes no issue.

| Item of the issue | Read against | Result |
|---|---|---|
| The policy states what the daemon runs from a worktree outside the sandbox and why, or the daemon runs it bounded | `docs/architecture.md:159`, `:162` and `:165`, with the Korean edition | holds: the four acts that keep the hooks, the hook at the making of a worktree, the programs git's configuration names, the listing and the checks are stated. One sentence of `:165`, on the main checkout, does not hold, as the last row above shows |
| Whatever is chosen is pinned by a case | `apps/desktop/test/git-hooks.test.ts`, `release-settle-worktree.test.ts`, `chain-planted-gitlinks.test.ts` | holds |
| Left out (#2086): the hooks at the person's own acts, a deletion, an archive and a restore | `frame/design.md` *Cases left out* | holds. The deletion runs none now |
| No program a stage wrote runs outside the sandbox by a commit of the daemon's before a round, or the person, has read it | `apps/desktop/src/daemon/git-hooks.ts` | holds for the hooks, which this pull request claims. The filters, the merge drivers and the signing programs stay open in the issue, and `changelog.md:19` says so |
| The hooks of a repository whose hooks the stage did not touch go on, or the documents and the release note say what changes | `changelog.md:11` to `:17` | holds |
| A case holds it, red without the change | `apps/desktop/test/git-hooks.test.ts` | holds |
| A person's Continue lets go of the record only once the chain has started (comment of 2026-12-25) | `apps/desktop/src/daemon/daemon-chain-start.ts#ChainStartSubject.beginChain` and `#startInspection` | holds, also where the chain rests on its request's hold |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `frame/design.md` *Scope* item 1, "so does every git in the main checkout but a removal with no force" and the making of a settle's worktree | what Owlery takes back or puts back there runs with the hooks off too (`git-hooks.ts#withoutHooks`, called by `branch-making.ts:68`, `branch-rename.ts:84`, `daemon-creation.ts:79`, `worktrees.ts:282` and `:366`) |

```aicd
target: 1f71e71e2e93218538ef8f38f93879db3fd7efcd against 2c3b17365d8c8d49b79a64664ee09c0bd9c8d23a
Verdict: withheld reason: (1) `apps/desktop/src/daemon/git-hooks.ts:232` keeps the names of the configured hooks by the linked worktree and the environment, and not by the repository the folder stands in. So a reading made in a submodule while the repository's configuration or the worktree's `HEAD` was written is kept as the worktree's own, and Owlery's next commit there runs a configured hook's script as the stage wrote it, against #314's *Done when* item "No program a stage wrote runs outside the sandbox by a commit of the daemon's", `docs/architecture.md:165` and `changelog.md:5`. (2) `docs/architecture.md:162` and `docs/architecture.ko.md:162` say that what a stage wrote in a hooks folder does not run before a round reads it unless the person commits or pushes from the window, and `changelog.md:6` lists a commit, a save and a push as the acts in the window that run hooks, but a deletion that is not forced runs it: `apps/desktop/src/daemon/worktree-loss.ts:253` starts `git worktree remove` in the main checkout with the hooks on, and the `git status` it runs in the worktree starts `post-index-change`
```

```aicd
target: 179ff8d5b5aa125bfeebe9f05eb8d40550d7a99a against 2be3e510097694919998ef542ad2549b9350a649
Verdict: withheld reason: `docs/architecture.md:165` says "A git in a main checkout runs the hooks, but for the removal of a linked worktree", with the making of a settle's worktree as its one further exception, `docs/architecture.ko.md:165` says the same, and `apps/desktop/src/daemon/git-hooks.ts:8` says "but for one". HEAD contradicts it: what Owlery takes back or puts back in a main checkout runs with the hooks off too, by `git-hooks.ts#withoutHooks` at `branch-making.ts:68`, `branch-rename.ts:84`, `daemon-creation.ts:79`, `worktrees.ts:282` and `:366`, as the docstring of `withoutHooks` and `docs/architecture.md:68` say. The two reasons of the block above are answered
```
