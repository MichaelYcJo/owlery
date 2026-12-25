# Phase 3: 1798184304-no-command-plants-git-configuration-the-daemon-runs

## What this phase found

`<scratch>` stands for the phase's own scratch folder.

**The read's time.** On this repository's own worktree, which holds no gitlink and no nested repository, six reads one after another took 92, 66, 62, 66, 68 and 73 ms on the owner's Mac (git 2.54.0, 2026-12-25). A stage that writes takes two, and each git that asks takes one more while the record stands, a turn's snapshot among them.

**Departures from the frame**, each corrected in *Scope* item 3, B4 and `## Rule changes` of `frame/design.md` where it changes what they said:

- The untracked listing runs without `--directory`. With it, git 2.54.0 printed `tmp/` for a repository at `tmp/deep/repo` and hid it (a probe of this phase).
- Git's listings run inside an entry the record holds as it stands, where the frame runs none inside any entry. A stage can plant a repository inside the person's own submodule, and only a listing there finds it. Those listings take `core.fsmonitor=false`, fetch nothing, and run in no entry that is named.
- An untracked symbolic link to a repository is not named. Git lists it as a link and `git add --all` adds it as one, so nothing enters it. One that the index holds as a gitlink is named.
- Every commit the daemon makes in the worktree and a push wait for the read too, since a hook of the repository may run a git that enters one. The guard stands in `CommitBounds.holds`, which `commitRunner` asks before each git, so the merge of the base and the acts on the index take it with no line of their own.
- The commit of a finished stage is kept and made by the chain's next start, so the person's continue costs no second session. The frame does not say what becomes of that commit.
- A settle's worktree is read against an empty record: git made it with no repository inside, so any that stands there is the settler's session's.
- `role:refusal:crafter` starts its session with no chain, so its run cannot read that a chain stops. It reads instead, with the functions the chain uses, which repositories stand there that did not before the session, and prints the sentence a chain would stop with. The daemon cases hold the chain's half.

**Choices from `left to the build`.** The record is one file for each work item in the run folder, `inner-repositories/<id>.json`, written before the session starts, with a copy in memory by the worktree. Its write that fails stops the stage before it starts, since a daemon that ended during the stage would leave nothing to read against. A file that does not read counts as one that holds nothing, so every repository is then named. Judged against `docs/architecture.md` *Agent adapters* and the form of `run-files-kept.ts`.

**Every other start of the daemon's git that could enter a submodule, and why it needs no read.** These were read, and the ones marked were also run in the probe of this phase, where they ran no program:

- `reset -- <path>` and `merge --abort` (run); the second stands behind the take-back's read.
- `fetch` for a base, a publication and a source passed `--no-recurse-submodules` already. The two that passed none now do: the release's opening (`daemon-releases.ts`) and its close (`release-close-github.ts`).
- `worktree add` and `switch -c` (the second run) make a worktree's checkout or a branch before any stage of it ran.
- `daemon-adoptions.ts`, `records-place.ts`, `records-migration.ts`, `settle-removal.ts` and `decision-carry-checkout.ts` add, remove and commit named files Owlery wrote, in the repository's own checkout or in one the daemon made. A crafter's sandbox lets no command write there.
- `worktree remove` was read, not run: git refuses a worktree that holds a submodule, or removes the folder whole under `--force`.

**What still stands open.** `gaps.md` *Not done* names two limits. A repository that stood in the worktree when this build first starts a stage there counts as the person's.

**R1.** `commandsOf` now says that the daemon reads the repositories inside the worktree once the session ended.

**Facts searched.**

```
git grep -n -i "submodule" -- docs apps/desktop/src apps/desktop/role-bundle
git grep -n -e "ignore-submodules=none" -- apps docs
git grep -n -e "\"--no-tags\"" -- apps/desktop
git grep -n -e "add --all" -- apps/desktop/src docs
```

- `docs/aicd.md` and its Korean edition, *The three states, as Owlery reads them*: a moved pointer is named as before.
- `apps/desktop/src/daemon/role-grants.ts`, "a command still brings in a submodule by them": it does, and the read names it afterwards.
- `apps/desktop/src/daemon/merge-drops.ts` and `merge-resolution.ts`: they compare commits and enter nothing.

**Seen red.** The new units, with one mutant for each arm:

```
agentic mutate apps/desktop/src/daemon/planted-gitlinks.ts --cwd apps/desktop --timeout 1500 --out <scratch>/mut-gitlinks --tests "node scripts/test-in-electron.mjs test/planted-gitlinks.test.ts --bail=1" --replace <ten pairs>
agentic mutate: 10 mutants, 9 red, 1 SURVIVED, 0 with no verdict (102.1s)
```

The survivor left out the listing of `HEAD`. The case of a gitlink that `HEAD` alone holds now has git ignore its path, and the same mutant is red:

```
agentic mutate apps/desktop/src/daemon/planted-gitlinks.ts --cwd apps/desktop --timeout 1500 --out <scratch>/mut-gitlinks-head --tests "node scripts/test-in-electron.mjs test/planted-gitlinks.test.ts --bail=1" --replace '[...nul(index), ...nul(tree)]' '[...nul(index)]'
red: the cases failed against the mutation (exit 1) (7.8s)
```

```
agentic mutate apps/desktop/src/daemon/planted-gitlinks-kept.ts --cwd apps/desktop --timeout 1500 --out <scratch>/mut-kept --tests "node scripts/test-in-electron.mjs test/planted-gitlinks.test.ts --bail=1" --replace <five pairs>
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (37.8s)
```

The seams, each with its read or its guard taken out, one call for each file and the same two test files, were red in `worktree-snapshot.ts`, `merge-take-back.ts`, `worktree-loss.ts`, `worktree-archive.ts`, `release-settle-worktree.ts`, `bounded-git.ts`, `release-close-github.ts`, `daemon-chain-start.ts`, `stage-commit.ts`, `daemon-wiring-load.ts`, `daemon.ts` and `daemon-hand-git.ts`. `stage-commit.ts` and `daemon-wiring-load.ts` survived at first and each took an assertion. In `daemon-chain-stage.ts` one of three survived:

```
agentic mutate apps/desktop/src/daemon/daemon-chain-stage.ts --cwd apps/desktop --timeout 1500 --out <scratch>/mut-stage --tests "node scripts/test-in-electron.mjs test/chain-planted-gitlinks.test.ts --bail=1" --replace <three pairs>
agentic mutate: 3 mutants, 2 red, 1 SURVIVED, 0 with no verdict (52.5s)
```

The survivor takes out the stop of a stage whose work ended with no failure at all. The case's stage commits, and that commit waits, so it always ends by the other arm. The line stands for a stage that writes and commits nothing, which no case makes.

Not covered by a case: the fetch of the release's opening in `daemon-releases.ts`, and the read before the `add --intent-to-add` of a restore, which runs in a worktree with no record.

**The runs.** `node scripts/test-in-electron.mjs` in `apps/desktop`, over the files that read the changed modules, ended with 139 files and 1986 cases passed. After the last change to a test file, ten files with 102 cases passed, the new ones and four files that open a pane among them. The typecheck of `apps/desktop` and `node scripts/documents-check.mjs` passed. The whole suite was not run. The command of `role:refusal:crafter` was run once in a shell with no sandbox: each repository reached its place and no program ran.
