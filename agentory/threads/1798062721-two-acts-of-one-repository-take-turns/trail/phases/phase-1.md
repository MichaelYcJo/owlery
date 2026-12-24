# Phase 1: 1798062721-two-acts-of-one-repository-take-turns

## What this phase found

**The frame's sentence on a git of another process did not hold for a removal.** With the config's lock held, `git branch -D` removes the branch, leaves the branch's section in the file and exits 0, so the daemon hears nothing. `git branch -m` exits 128 though the branch bears its new name. Seen in a scratch clone by running each command beside a `config.lock`. `frame/design.md` *Scope*, its item on a git of another process, and the `add` items of `## Rule changes` now say what a removal does. Judged against `docs/architecture.md` *Overall layout*, whose new rule would have stated it falsely. The proofer reads the result.

**A push reads the upstream before it writes it.** The orchestrator gave this at the spawn, and `frame/design.md` *Scope* item 1 and T5, with `frame/plan.md`'s row of phase 1, hold it. The read asks the repository's own `config` alone (`git config --local --get-all`), since that is the file the write goes to: an upstream a person's global config gives is written there still, and a key with two values is written, which git refuses as before. The read runs inside the turn, so no write of the daemon's comes between it and the write that follows. `docs/architecture.md` and its Korean edition said in two older rules that a push writes the upstream. Both now add the condition, and `## Rule changes` holds the four items.

**Choices taken from the `left to the build` rows.** The module's one function is `config-turns.ts#inConfigTurn`, and its turns stand in a map of the module, not of the daemon's root: the four writers are functions that receive no part of the daemon, and handing them one would change each caller up to the root. The cases of T1 and T2 stand in `config-turns.test.ts`, and the case of two chains beside S11, S12 in `daemon-usage-hold.test.ts`. The stand-in, `held-config-lock.ts`, makes `config.lock` at the first write and keeps it until the case lets it go. A case then waits until the other writes have asked for their turn, lets 300 ms pass, and reads that none of them began.

**No comment on the worktree's turn changed in this phase.** The comments rewritten are those that said a push writes the upstream: in `hand-push.ts`, `pull-request-send.ts`, `daemon-pull-request.ts`, `push-name.ts` and `github.ts`.

**For phase 2.** `daemon-pull-request.ts` stands at 989 lines, under the limit of 1,000 by eleven. The items of `## Rule changes` on a push's upstream are done, and the other `change` items are phase 2's.

**`tests-reading.mjs` prints 434 files for the changed paths**, since nearly every daemon case imports them, so the files run are those that push, rename, create, remove or archive a branch, and the files that read the whole tree. The broad run answers for the rest. Each command ran in `apps/desktop` as `node scripts/test-in-electron.mjs <files>`, and exited 0:

- `config-turns`, `pull-request`, `hand-push`, `worktrees`, `worktree-loss`, `worktree-bases`, `worktree-repository`, `worktree-archive`, `citations`, `file-sizes`, `layers`, `stand-ins`: 188 cases
- `daemon-usage-hold`, `daemon-hand-git`, `daemon-open-pull-request`, `daemon-pull-request`, `daemon-work-items`: 108 cases
- `daemon-creation`, `chain-pull-request`, `pull-request-send-head`, `pull-request-find`, `daemon-work-items-archive`, `daemon-carry`, `limits`: 134 cases

T1 on real git, seen red against the code before the change, where the second write fails on the held lock:

```
agentic red --from 3fe510d93 --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/config-turns.test.ts -t T1" apps/desktop/src/daemon/github.ts
agentic red: red (exit 1 with the paths as 3fe510d93 holds them, exit 0 at HEAD 10ac77582; 0 of 1 paths did not stand at 3fe510d93, and 0 files of HEAD's were taken out; 3.8s)
```

The two cases of T2, seen red the same way:

```
agentic red --from 3fe510d93 --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/config-turns.test.ts -t T2" apps/desktop/src/daemon/github.ts apps/desktop/src/daemon/worktrees.ts apps/desktop/src/daemon/worktree-loss.ts
agentic red: red (exit 1 with the paths as 3fe510d93 holds them, exit 0 at HEAD 10ac77582; 0 of 3 paths did not stand at 3fe510d93, and 0 files of HEAD's were taken out; 5.8s)
```

The two chains of a running daemon, seen red on three lines of writes in place of one while the lock is held:

```
agentic red --from 3fe510d93 --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/daemon-usage-hold.test.ts -t 1569" apps/desktop/src/daemon/github.ts
agentic red: red (exit 1 with the paths as 3fe510d93 holds them, exit 0 at HEAD 10ac77582; 0 of 1 paths did not stand at 3fe510d93, and 0 files of HEAD's were taken out; 12.9s)
```

T5, seen red on git's words of the lock:

```
agentic red --from 3fe510d93 --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/pull-request.test.ts -t T5" apps/desktop/src/daemon/github.ts
agentic red: red (exit 1 with the paths as 3fe510d93 holds them, exit 0 at HEAD 10ac77582; 0 of 1 paths did not stand at 3fe510d93, and 0 files of HEAD's were taken out; 4.9s)
```

Mutation of `config-turns.ts#inConfigTurn`: no wait, a failure passed to the next turn, the folder as the key, one key for every repository, no key where git names none, and a newer turn forgotten. A first run left three of these alive, and the cases of T3 and H1 in `config-turns.test.ts` were rewritten for them:

```
agentic mutate apps/desktop/src/daemon/config-turns.ts --replace '(newest.get(repository) ?? Promise.resolve()).then(act)' 'act()' --replace 'newest.set(repository, ended);' 'newest.set(repository, done as Promise<never>);' --replace 'gitFolderOf(folder).catch(() => folder)' 'Promise.resolve(folder)' --replace 'gitFolderOf(folder).catch(() => folder)' 'gitFolderOf(folder).catch(() => folder).then(() => "one")' --replace 'gitFolderOf(folder).catch(() => folder)' 'gitFolderOf(folder)' --replace 'if (newest.get(repository) === ended) newest.delete(repository);' 'newest.delete(repository);' --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/config-turns.test.ts --bail 1"
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (121.9s)
```

Mutation of `github.ts#writeUpstream`: the read taken out, the read of every config, the last value alone, and the turn taken out:

```
agentic mutate apps/desktop/src/daemon/github.ts --replace 'if (held.code === 0 && held.out === `${value}\n`) continue;' '' --replace '"--local", "--get-all"' '"--get-all"' --replace '"--local", "--get-all"' '"--local", "--get"' --replace 'await inConfigTurn(run.cwd, async () => {' 'await (async (_: string, act: () => Promise<void>) => act())(run.cwd, async () => {' --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/pull-request.test.ts test/config-turns.test.ts --bail 1"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (57.5s)
```

The seams of `worktrees.ts`, the turn taken out at the tracking branch, at its removal after a refused creation and at the rename:

```
agentic mutate apps/desktop/src/daemon/worktrees.ts --replace 'await inConfigTurn(repo, () => git(repo, ["branch", "--quiet", "--track", local, tracks]));' 'await git(repo, ["branch", "--quiet", "--track", local, tracks]);' --replace 'await inConfigTurn(repo, () => git(repo, ["branch", "--quiet", "-D", local]))' 'await git(repo, ["branch", "--quiet", "-D", local])' --replace 'await inConfigTurn(repo, () => git(repo, ["branch", "-m", from, to]));' 'await git(repo, ["branch", "-m", from, to]);' --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/config-turns.test.ts --bail 1 -t T2"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (10.1s)
```

The seam of `worktree-loss.ts#removeBranch`, the turn taken out:

```
agentic mutate apps/desktop/src/daemon/worktree-loss.ts --replace 'await inConfigTurn(repo, () => git(repo, ["branch", "-D", "--", branch]));' 'await git(repo, ["branch", "-D", "--", branch]);' --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/config-turns.test.ts --bail 1 -t T2"
red: the cases failed against the mutation (exit 1) (34.6s)
```

The turn taken out under the two chains of a running daemon:

```
agentic mutate apps/desktop/src/daemon/config-turns.ts --replace '(newest.get(repository) ?? Promise.resolve()).then(act)' 'act()' --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/daemon-usage-hold.test.ts -t 1569"
red: the cases failed against the mutation (exit 1) (11.3s)
```
