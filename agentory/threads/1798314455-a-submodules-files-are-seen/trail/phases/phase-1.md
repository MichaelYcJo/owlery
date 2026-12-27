# Phase 1: 1798314455-a-submodules-files-are-seen

## What this phase found

**The settings of a submodule's own configuration the look takes** (the `left to the build` row of `frame/plan.md` *Alternatives considered* on them) are those of `submodule-look.ts#COPIED`: `core.autocrlf`, `core.filemode` and `extensions.objectformat`, which L3 names, and `core.ignorecase`, `core.precomposeunicode`, `core.sparsecheckout`, `core.symlinks` and `extensions.refstorage`. Git writes the first two of those five itself where the file system tells no such names apart, the third with a sparse checkout, the fourth where a file system holds no link, and the last with refs kept as a reftable. Without each, a clean submodule reads as changed or cannot be read. `core.eol` was taken at first and left out: a case that sets it passed with it taken out, since git changes a file's line endings by it only as it writes the file into the worktree. Each value is taken only where it is letters and digits. One of `core` that is not is left out, and one of `extensions` has the look say that it did not look, since git would misread the repository without it. The list was judged against the plan's row on the settings the look takes, and `core.eol` against `skills/core/SKILL.md` *The rule a mechanism is kept against*.

**How the look finds a submodule's git directory, how many it reads at once and what it does with what is no file** (the plan's next row): by the folder's `.git`, a folder, a file that names one or a link to either, and then by `commondir` and by `HEAD`, `objects` and `refs`, as git tells a repository. For the delete it also reads the folder `modules` of the worktree's git directory, where a deinitialized submodule's repository stays, and the worktree's git directory is found by the entry of the repository that names the folder (`worktree-loss.ts#gitDirectoryOf`), which stands where the folder is gone. Four submodules are read at once. A pipe, a folder or a file past 16 MiB in the place of a file git writes makes that submodule one Owlery did not look inside.

**Sentences** (the plan's third such row): L4 reads "Owlery could not compare X: your git configuration names no filter F, and Owlery runs none that a submodule's configuration names.", L5 "Owlery did not look inside X: " with why, commits that cannot be read "Owlery did not read the commits of X: " with why, and the archive's "The worktree holds the submodule X, and an archive keeps neither its files nor its commits, so the archive keeps the folder."

**Gaps of the frame this phase filled**, each for the round to read:

- A submodule that was never made ready, or that was deinitialized, has a folder with no `.git`. Git names no file in it, not under `--ignored` either, and `git worktree remove` removes one a person put there with no force and no word (git 2.54.0, a run in a repository of its own). The loss names such a folder among the untracked files by its path and a slash, and an archive keeps the worktree's folder for it. H1 gives one inside another submodule as a change `added` that git does not track. Judged against D1, "each stands in its kind's list".
- Git asks for the force also where the folder `modules` holds no repository, and where an initialized submodule's repository stands outside the worktree. So the read gives beside the loss whether git needs the force (`worktree-loss.ts#LossRead.forced`), which goes on no wire. A repository outside the worktree stays with its commits, so neither is named.
- What stands in `modules` and is no repository is named as something Owlery did not look inside.
- `lookInside` takes a folder of the worktree to look under, as H1 has it "where asked".

**Further statements of R1 to R4** (the plan's fourth such row): `worktree-loss.ts`, the comment on the read of the untracked and the ignored files, `removal.ts#lossSections`, the comments of `commits`, `uncommitted`, `untracked` and `ignored` of `WorkItemLoss`, and the test `index-copy.test.ts`, whose title spoke of the loss. The rows of R2 on the window's reads, the snapshot and the chain are true at this commit and are phases 2 and 3's.

**For the next phases.** `lookInside(worktree, folder)` is H1. `lookWhole` and `commitsHeld` serve the delete alone. `docs/architecture.md` *Agent adapters* says in this phase that the Changes tab, the Files tab and the badges name a submodule where its commit moved, and not where its files alone changed.

The changed cases of the delete, of the lists read by the index copy and of the archive's reason were `seen red` against the code before the change: the loss had no submodule in it and named `sub` in the place of the file inside, and the archive gave the old reason. `<src>` stands for the files of `apps/desktop/src` that `git diff --name-only 361801eba 82d1c8b99` names.

```
agentic red --from 361801eba --timeout 3600 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/daemon-submodule-delete.test.ts'" <src>
agentic red: red (exit 1 with the paths as 361801eba holds them, exit 0 at HEAD 697e2d222; 2 of 10 paths did not stand at 361801eba, and 2 files of HEAD's were taken out; 30.1s)
```

```
agentic red --from 361801eba --timeout 3600 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/index-copy.test.ts'" <src>
agentic red: red (exit 1 with the paths as 361801eba holds them, exit 0 at HEAD 697e2d222; 2 of 10 paths did not stand at 361801eba, and 2 files of HEAD's were taken out; 38.4s)
```

```
agentic red --from 361801eba --timeout 3600 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/worktree-archive.test.ts'" <src>
agentic red: red (exit 1 with the paths as 361801eba holds them, exit 0 at HEAD 697e2d222; 2 of 10 paths did not stand at 361801eba, and 2 files of HEAD's were taken out; 74.7s)
```

Each unit the change adds and each seam it touches was broken alone. Every command below runs with `--cwd apps/desktop --timeout 3600`, and its cases by `node scripts/test-in-electron.mjs <files> --bail 1`, whose files alone are named here. In the look, one mutant took out what each line says: the person's `core.fsmonitor` turned off, the removal of the temporary folder, the filter's file told apart, a filter the person names too, the submodule's `include`, `core.eol`, `core.symlinks`, `core.sparsecheckout`, the refusal of a form of refs Owlery does not know, a submodule inside a submodule, a folder git cannot open, the stash's entries, and the tags. The fourth and the sixth survived. The fourth is held by an assertion written since, and the sixth is the setting that was taken out.

```
agentic mutate apps/desktop/src/daemon/submodule-look.ts <13 pairs> --tests "test/submodule-look.test.ts test/submodule-loss.test.ts"
agentic mutate: 13 mutants, 11 red, 2 SURVIVED, 0 with no verdict (161.2s)
```

```
agentic mutate apps/desktop/src/daemon/submodule-look.ts --replace '!persons.has(value) && ' '' --replace '"core.autocrlf", ' '' --replace '"core.filemode", ' '' --replace '"core.ignorecase", ' '' --replace '"core.precomposeunicode", ' '' --replace '"extensions.objectformat", ' '' --replace ', "extensions.refstorage"' '' --tests "test/submodule-look.test.ts"
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (57.4s)
```

In the loss: a sentence said twice, commits that cannot be read, a repository inside another, a repository outside the worktree, the force by `modules` alone and by the folder alone, the filled folders, and the read of `modules`.

```
agentic mutate apps/desktop/src/daemon/submodule-loss.ts <8 pairs> --tests "test/submodule-loss.test.ts"
agentic mutate: 8 mutants, 8 red, 0 SURVIVED, 0 with no verdict (249.2s)
```

At the seams: in `worktree-loss.ts` the submodules in the stamp, their commits in the list, and a folder that is gone; then the paths a stage planted, which no case held until an assertion was added; in `daemon-work-items.ts` the force the read gives, the read right before the removal, and the force given to a worktree with no submodule; in `worktree-archive.ts` a filled folder and a deinitialized submodule; and the dialog's section with its count.

```
agentic mutate apps/desktop/src/daemon/worktree-loss.ts --replace 'others, inside, stored, copies' 'others, stored, copies' --replace '...inside.commits]' ']' --replace 'existsSync(own.folder) ? own.folder : null, new Set' 'own.folder, new Set' --tests "test/submodule-loss.test.ts test/daemon-submodule-delete.test.ts"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (80.8s)
```

```
agentic mutate apps/desktop/src/daemon/worktree-loss.ts --replace '"unread" in planted ? [] : planted.named.map(({ path }) => path)' 'planted !== null ? [] : [""]' --replace 'new Set(planted === null' 'new Set(planted !== null' --tests "test/planted-gitlinks.test.ts"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (40.8s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-work-items.ts --replace 'force || forced' 'force' --replace 'const { unreachable, forced } = await read();' 'const { unreachable, forced } = { unreachable: false, forced: true };' --tests "test/daemon-submodule-delete.test.ts"
agentic mutate: 2 mutants, 1 red, 1 SURVIVED, 0 with no verdict (74.6s)
```

The one that survived there is held by the case of a headless run that writes as it ends:

```
agentic mutate apps/desktop/src/daemon/daemon-work-items.ts --replace 'const { unreachable, forced } = await read();' 'const { unreachable, forced } = { unreachable: false, forced: true };' --replace 'force || forced' 'true' --tests "test/daemon-work-items-archive.test.ts"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (103.8s)
```

```
agentic mutate apps/desktop/src/daemon/worktree-archive.ts --replace '(await standsAt(worktree, path)) !== null' '(await standsAt(worktree, path)) === "initialized"' --replace 'submodules.push(...(await submodulesHeld(' 'if (false) submodules.push(...(await submodulesHeld(' --tests "test/worktree-archive.test.ts"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (46.1s)
```

```
agentic mutate apps/desktop/src/renderer/view/removal.ts <2 pairs, the section taken out and its count> --tests "test/view-removal.test.ts"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (5.7s)
```

Cases that drive another program:

- `apps/desktop/test/daemon-submodule-delete.test.ts` "runs without the person's force where nothing would be lost": the read of the loss (line 31) and the delete (line 33) stand on the work item with its submodule made ready, shown reached by the answer to its creation in `withWorkItem` and by `initializes`, which ends with git (lines 20 to 22); the reads of the folder, the git directory and the branch (line 35) stand on the end of the delete, shown reached by its `done` (line 34)
- `apps/desktop/test/daemon-submodule-delete.test.ts` "is refused where a file inside the submodule changed since the person read the loss": the write (line 41) stands on the loss the person read, shown reached by its answer (line 40); the next read of the loss (line 44) and the forced delete (line 49) stand on the refusals before them, shown reached by the messages `error` (lines 43 and 47); the last read of the folder (line 51) stands on the end of the delete, shown reached by its `done` (line 50)
- `apps/desktop/test/submodule-window.test.ts` "names a clean submodule under a head of its own": the submodule made ready stands on the worktree, shown reached by the wait for the created work item in `create` (line 26); the reads of the dialog (lines 48 to 53) stand on the loss in it, shown reached by the wait in `opens` (line 38); the reads of the disk (line 57) stand on the end of the delete, shown reached by the dialog closed and the line gone from the sidebar (lines 55 and 56)
- `apps/desktop/test/submodule-window.test.ts` "names a file changed inside a submodule whose changes git's settings hide": the write stands on the worktree as above, and is on disk before the dialog is opened (line 66); the reads of the dialog (lines 67 to 72) stand on the loss in it, shown reached by the wait in `opens` (line 38); the read of the button (line 74) stands on the press of the box (line 73), which the window takes in the same turn; the read of the disk (line 78) stands on the end of the delete, shown reached by the waits of lines 76 and 77
- none in `apps/desktop/test/submodule-look.test.ts`, `apps/desktop/test/submodule-loss.test.ts`, `apps/desktop/test/index-copy.test.ts`, `apps/desktop/test/worktree-archive.test.ts`, `apps/desktop/test/worktree-loss.test.ts`, `apps/desktop/test/planted-gitlinks.test.ts`, `apps/desktop/test/submodule-worktrees.ts`: the daemon's functions over real git, each awaited to its end; `apps/desktop/test/view-removal.test.ts`: the words of the dialog from a value
