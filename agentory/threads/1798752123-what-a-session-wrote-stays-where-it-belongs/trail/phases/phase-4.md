# Phase 4: 1798752123-what-a-session-wrote-stays-where-it-belongs

## What this phase found

### What the build holds

- `apps/desktop/src/daemon/worktree-archive.ts#contentOf` has git look inside no submodule (S12). An archive keeps no file of one, so what git said of it was read by nobody. `readArchive` still asks for the read of planted repositories, and keeps the folder where it names one.
- `apps/desktop/src/daemon/index-copy.ts#pastFlags` has git compare each tracked file, whatever the index says of it (S53). The archive and the list of what a delete loses read through it. `takesFlagsOff` does the same inside a submodule, where `submodule-look.ts` reads a copy of its index already.
- `apps/desktop/src/daemon/hook-stands.ts#hooksNamed(cli, hooks)` names what git runs for the hooks given: a hook's file by its full path, and a configured one as `hook.<name>.command = <command>`. The plan of a restore carries them in `hook` (S11, H3). Phase 5 can take it for what a commit and a push run.
- `apps/desktop/src/daemon/git-hooks.ts#relativeHooks(folder, env, bounds)` gives the hooks folder that the configuration names by a relative path, whole. `worktree-making.ts#runAdd` hands it to git.

### Departures from the frame

- **The flagged files alone are compared anew, and not each tracked file.** `frame/plan.md` *Alternatives considered* gives the cost as one more read of each tracked file. An index made from `HEAD` would do that, and would name a file that only its line ends or a filter set apart. So the flags are taken off a copy of the index that stands, which keeps what git knows of each file. Where the index flags nothing, no copy is made, and a delete on a full disk works as before. The paths set `skip-worktree` are asked of the disk a thousand at once: 100,000 missing ones took 1.1 s so, and 9.4 s one after another. Judged against S53 and `docs/architecture.md` *What goes with a submodule is named before a delete*.
- **A file set `skip-worktree` counts only where something stands at its path.** One that is not there is what a checkout in part leaves out, as S53 has it. `gaps.md` names the deleted file this passes over.
- **A third way to hide a change is closed beside the two.** With `core.fsmonitor` on, git passes over a file that the index marks `fsmonitor-valid`, and any command can set that mark. Both reads run with the monitor off. The case starts git's own monitor and stops it.
- **Three hooks are named, and not `post-checkout` alone.** `git worktree add` of git 2.54 runs `reference-transaction` and `post-index-change` too, and each can run a file of the branch. `hook` holds them a line each.
- **A hooks folder named by a relative path is made the main checkout's at the whole of a making.** `docs/architecture.md` and the head of `git-hooks.ts` said so already, and it was false: git ran `post-index-change` and `reference-transaction` in the new worktree, and found the branch's own there. The dialog would have named the main checkout's file while the branch's ran. It holds at each making of a worktree, and not at a restore alone.
- **`git-apart.ts` is no file of `src`.** The units that `test/git-apart.test.ts` covers stand in `git-hooks.ts`.

### Choices taken from a `left to the build` row

- **The sentence of S11** is "As it makes the folder, git runs your hooks, which can run files of the branch:". The hooks stand under it in the face of the setup's command, before the setup's own text, since git runs them first.

### The statements of R4

Its four rows are rewritten. Found beside the list and rewritten: in `docs/architecture.md` and its twin, the count of the acts that first ask for the read of planted repositories, and the list of the gits that can enter one, which named the archive. The rule on what goes with a submodule gained the flags of an index.

Carried from phase 3's rounds: the two rules on hooks name `pull-request-push.test.ts` and `git-apart.test.ts` among their checks, and the title of the case of S5 in `git-hooks.test.ts` tells of a person's push.

No file that lists every field of a work item changed, since `hook` is a field of `RestorePlan`.

### The run on the real path

Each was a run of the system's `git` 2.54.0:

- Over a submodule whose configuration names a monitor and a filter and whose folder of hooks holds one: `worktree-archive.test.ts` "looks inside no submodule" for the archive, and `submodule-loss.test.ts` "hold one the submodule's index has git pass over" for the deletion, where git refuses it and where it is forced.
- Over a file with each flag: `index-copy.test.ts` "a file the index has git pass over", and `worktree-archive.test.ts` "keeps a change in a file the index has git pass over", which archives and restores.
- `worktree-archive.test.ts` "plans a restore with each hook that runs" plants eight hooks and a configured one, restores, and compares what ran with what the plan named.
- `archive-dialogs.test.ts` reads the sentence and the hook in the built app before the press, and the hook's own note of its folder after it.

The screenshot run is the orchestrator's (`gaps.md`). Its view `restore` now plants a hook and waits for it in the dialog.

### What each new case shows

`D` stands for `apps/desktop/src/daemon`, `R` for `apps/desktop/src/renderer`, `T` for `node scripts/test-in-electron.mjs` in `apps/desktop`, which each call ran through `sh -c`, and `B` for `f03addbb8`, the commit before the phase.

Against the code before the phase:

```
agentic red --from B --tests "T test/index-copy.test.ts test/submodule-loss.test.ts -t 'pass over'" D/index-copy.ts D/submodule-look.ts D/worktree-loss.ts D/worktree-archive.ts
agentic red: red (exit 1 with the paths as f03addbb8 holds them, exit 0 at HEAD 7e5cfe937; 0 of 4 paths did not stand at f03addbb8, and 0 files of HEAD's were taken out; 24.8s)
```

```
agentic red --from B --tests "T test/worktree-archive.test.ts test/worktree-making.test.ts -t 'looks inside no submodule|pass over|hooks of a making'" D
agentic red: red (exit 1 with the paths as f03addbb8 holds them, exit 0 at HEAD 0708072e3; 0 of 1 paths did not stand at f03addbb8, and 0 files of HEAD's were taken out; 59.1s)
```

The first had the four changed cases of the two files red, and the second its four.

The breaks, at `4f73424db`:

```
agentic mutate D/index-copy.ts --replace '  await off("--no-assume-unchanged", assumed);' '' --replace '  await off("--no-skip-worktree", skipped);' '' --replace 'const stands = /s/iu.test(letter) && (await' 'const stands = /s/iu.test(letter) && (true || await' --replace '"-c", "core.splitIndex=false", ' '' --replace '  if (passed.assumed.length + passed.skipped.length === 0) return read();' '' --tests "T test/index-copy.test.ts --bail 1 -t 'index has git pass over'"
agentic mutate: 5 mutants, 4 red, 1 SURVIVED, 0 with no verdict (37.6s)
agentic mutate D/worktree-loss.ts --replace '"-c", "core.fsmonitor=false", ...options' '...options' --replace 'BRANCH_OUTPUT_BYTES, env)' 'BRANCH_OUTPUT_BYTES)' --tests "the same"
agentic mutate: 2 mutants, 1 red, 1 SURVIVED, 0 with no verdict (20.8s)
agentic mutate D/worktree-archive.ts --replace '"-c", "core.fsmonitor=false", "status"' '"status"' --replace 'BRANCH_OUTPUT_BYTES, env)' 'BRANCH_OUTPUT_BYTES)' --tests "the same"
agentic mutate: 2 mutants, 1 red, 1 SURVIVED, 0 with no verdict (24.8s)
agentic mutate D/worktree-archive.ts --replace '"status", "--porcelain=v1"' '"status", "--ignore-submodules=none", "--porcelain=v1"' --replace 'const MAKING_HOOKS = ["reference-transaction", ' 'const MAKING_HOOKS = [' --replace '"post-index-change", ' '' --replace ', "post-checkout"];' '];' --replace 'const hooks = blocked === null ?' 'const hooks = true ?' --replace 'kept: keptOf(manifest), hooks, setup' 'kept: keptOf(manifest), setup' --tests "T test/worktree-archive.test.ts --bail 1 -t 'looks inside no submodule|each hook that runs'"
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (77.8s)
agentic mutate D/submodule-look.ts --replace '      if (asks.whole) await takesFlagsOff' '      if (false) await takesFlagsOff' --tests "T test/submodule-loss.test.ts --bail 1 -t 'has git pass over'"
red: the cases failed against the mutation (exit 1) (12.3s)
agentic mutate D/worktree-making.ts --replace 'if (own !== null) env' 'if (false) env' --replace 'hooks === "none" ? null : await relativeHooks' 'true ? null : await relativeHooks' --tests "T test/worktree-making.test.ts --bail 1 -t 'the hooks of a making'"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (13.3s)
agentic mutate D/hook-stands.ts --replace '|| listed.code === 128' '' --replace 'if (runs(file)) named' 'if (file) named' --replace ' && !line.startsWith("disabled\t")' '' --replace 'name !== OF_FOLDER' 'true' --tests "T test/git-hooks.test.ts --bail 1 -t 'as a person is told'"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (24.8s)
agentic mutate D/git-hooks.ts --replace '(?:$|[/~%:])' '(?:$|[/])' --tests "the same"
red: the cases failed against the mutation (exit 1) (10.7s)
```

The three that survived were faults of the cases. Git had split the index before the read, and the monitor did not run yet, so its first answer named every file. Both cases were changed, and at `7e5cfe937`:

```
agentic mutate D/index-copy.ts --replace '"-c", "core.splitIndex=false", ' '' --replace '/[a-z]/u.test(letter)' 'letter === "h"' --tests "T test/index-copy.test.ts --bail 1 -t 'index has git pass over'"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (17.8s)
agentic mutate D/worktree-loss.ts --replace '"-c", "core.fsmonitor=false", ...options' '...options' --tests "the same"
red: the cases failed against the mutation (exit 1) (13.0s)
agentic mutate D/worktree-archive.ts --replace '"-c", "core.fsmonitor=false", "status"' '"status"' --tests "the same"
red: the cases failed against the mutation (exit 1) (11.5s)
agentic mutate D/worktree-archive.ts --replace 'kept: keptOf(manifest), hook, setup' 'kept: keptOf(manifest), setup' --replace 'hooks.length === 0 ? null : hooks' 'false ? null : hooks' --tests "T test/daemon-archive.test.ts --bail 1 -t 'names the hook git runs in the plan'"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (25.1s)
agentic mutate R/view/restore.ts --replace 'shownText(hook)' 'hook' --replace 'hook === null ? null : "As' 'plan.hook === null ? null : "As' --tests "T test/view-restore.test.ts --bail 1"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (5.5s)
agentic mutate R/restore.ts --replace 'hook.hidden = words.hook === null;' 'hook.hidden = true;' --replace 'hookSays.hidden = words.hookSays === null;' 'hookSays.hidden = true;' --tests "T test/archive-dialogs.test.ts --bail 1"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (49.6s)
```

How many paths are asked of the disk at once, at `26aff8c6d`:

```
agentic mutate D/index-copy.ts --replace 'at < maybe.length; at +=' 'at < 1; at +=' --replace 'some.filter((_path, place) => standing[place])' 'some' --tests "T test/index-copy.test.ts --bail 1 -t 'index has git pass over'"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (30.7s)
```

### What ran

The files that read a changed source or unit, found by `git grep -l` over `apps/desktop/test` for each module the phase changes, for `restorePlan` and for the gits the cases count. Two at most ran at a time, each by `node scripts/test-in-electron.mjs`.

- At `0708072e3` to `8e9efaacc`, with 1,066 cases passed and one red: `submodule-loss`, `worktree-loss`, `git-hooks`, `git-apart`, `pull-request-push`, `git-programs`, `git-past-settings`, `git-remote-programs`, `failed-filters`, `bounded-git`, `submodule-look`, `submodule-pointers`, `planted-gitlinks`, `worktree-stands`, `worktree-starts`, `ready-worktree-removal`, `release-settle-worktree`, `settle-removal`, `stop-limit`, `stop-reads`, `worktree-setup`, `worktrees`, `archived-record`, `archive-delete`, `view-repository-setup`, `citations`, `file-sizes`, `layers`, `documents-check`, `waits-calls`, `read-limits`, `config-turns`, `branch-making`, `since-merge`, `diff-submodules`, `taken-back`, `submodule-changes`, `index-acts`, `daemon-archive-panes`, `daemon-archived-issue`, `daemon-archived-record`, `daemon-submodule-delete`, `daemon-worktree-making`, `daemon-work-items-archive`, `daemon-person-setup`, `daemon-setup-approval`, `daemon-two-repositories`, `daemon-unruled-questions`, `daemon-ready-worktree`, `daemon-resume`, `turn-bounds-path`, `chain-planted-gitlinks`, `daemon-stop-hangs`, `daemon-creation-panes`, `answers`, `submodule-window` and `dialog-headless-hold`.
- The red one was `daemon-worktree-making.test.ts` "is refused with the command and the limit": it took the hook away between two restores with one plan, which S11 now refuses. The case keeps the hook's file and has it end.
- On the tree of `7e5cfe937`, 69 cases passed: `archive-dialogs`, `daemon-archive`, `view-restore`, `index-copy` and `worktree-archive`.
- At `26aff8c6d`, 251 cases passed: `index-copy`, `worktree-archive`, `worktree-making`, `git-hooks`, `submodule-loss`, `worktree-loss`, `daemon-worktree-making`, `daemon-archive`, `daemon-submodule-delete`, `judgment-worktree`, `ready-worktree-ports`, `daemon-creation-issues`, `file-sizes`, `citations`, `waits-calls` and `layers`.
- `tsc --noEmit` and `node scripts/documents-check.mjs` passed at the same commit.

Cases that drive another program:

- `apps/desktop/test/archive-dialogs.test.ts` "removes the folder at Archive": the read of the sentence and of the hook stands on the plan drawn in the dialog, shown reached by the wait for its lead; the read that the hook has not run stands on nothing of the app, since no restore was pressed; the read of the hook's own note stands on the restore ended, shown reached by the wait for the work item's line in the sidebar
- `apps/desktop/test/daemon-archive.test.ts` "names the hook git runs in the plan of a restore": each read of the disk stands on the daemon's answer to the act before it, which the case awaits
- `apps/desktop/test/index-copy.test.ts` "is named where the index marks it as one the monitor of files saw no change in": each `git status` stands on the monitor having seen the write before it, which git itself waits for, and the case reads that the change was named and then hidden before it asks Owlery
- `apps/desktop/test/daemon-worktree-making.test.ts` "is refused with the command and the limit": the hook is written anew after the first restore was answered, shown reached by the wait for that answer and for the hung hook's end
- none in `apps/desktop/test/git-hooks.test.ts`, `apps/desktop/test/worktree-archive.test.ts`, `apps/desktop/test/worktree-making.test.ts` and `apps/desktop/test/submodule-loss.test.ts`: git, which each call awaits; in `apps/desktop/test/view-restore.test.ts`: nothing; in `apps/desktop/test/screenshots.test.ts`: nothing, a comment changed; and in the scene's helper `apps/desktop/test/screenshots-views.ts`, whose view waits for the hook's text in the dialog
