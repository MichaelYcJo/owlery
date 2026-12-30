# Phase 7: 1798318087-what-runs-outside-the-sandbox-was-seen

## What this phase found

**The frame holds on the tree the build started from**, commit `44508ccc7`. No statement of `routing.md`, `frame/design.md` or `frame/plan.md` that this phase cites was found false.

**One consequence the frame does not name: cases of six test files stood on what the rule changes.** Four held a git in a linked worktree by a program that watches the files, which no longer starts there. Of them `worktree-loss.test.ts` and `daemon-worktree-removal.test.ts` now name a filter (`hanging-hook.ts#hangingFilter`), and `hand-save.test.ts` and `daemon-hand-save.test.ts` put a `git` before the real one. In `bounded-git.test.ts` and `stop-reads.test.ts` the `git` of the case now answers the reading that comes before a `git worktree add`. Each still asserts what it asserted.

**Decisions of the build**, each judged against H6 and *Scope* item 8 of `frame/design.md`.

- One reading of the configuration serves both rules. `git-hooks.ts` reads it and keeps it as for the hooks, and hands the settings of programs to `git-programs.ts`, which holds the whole judgment. So a git in a linked worktree starts no process that it did not start before this phase. Two gits gained the reading: the one git of an act that keeps the hooks, and a `git worktree add`.
- A filter runs as `cd <main checkout> || exit 1; <command>`, so a main checkout that is gone fails git, and the program never starts in the worktree. In `clean` and `smudge` a percent sign of a path is written twice, since git reads those for `%f`. Git does not read `process` that way.
- Git starts `gpg.program` and `gpg.<format>.program` by a path alone, with no shell. So they are given a script of Owlery's, which goes to the main checkout and hands the program every argument. It stands in the daemon's run folder, where no session writes (`main.ts` names the folder). The chain command's process keeps it in a folder of the person's own below the system's temporary one, with the mode 0700. The script is written again where its text or its mode differs from what it should be. It is one file for each format and not one for each act, since macOS checks a new program at its first run.
- A filter that the configuration does not mark `required` and that names one direction alone gets `cat` for the other. A filter marked `required` that lacks a direction fails there as it does at git itself.
- `gpg.ssh.defaultKeyCommand` is split into words by git, which starts it with no shell, so its form is `sh -c 'cd "$0" && exec "$@"' <main checkout> <words>`.
- `--no-textconv` stands at every `blame` the daemon asks, in a main checkout too, beside the encoding, at the one place that states such options (`git-past-settings.ts`).
- A path of `gpg.program` that opens with `~<name>/` or `%(prefix)/` is left to git, which alone can read it. Neither names a place of a worktree.

**For phase 8 and phase 9.** A new program joins `git-programs.ts#startedElsewhere` and its key joins `READS`. `git-hooks.ts#programsAt` gives the main checkout and the linked worktrees. A variable that a program needs goes into `Elsewhere.variables`. A `git worktree add` is told by its arguments (`makesWorktree`), and a push, a fetch and each other git in a worktree pass the rule already.

**What it costs a git**, measured by a probe that calls the daemon's functions, in a repository that names a store of large files and `ssh` signing: 1.2 ms where the kept reading stands and 0.6 ms where the configuration names no program, medians of 300, against 18.5 ms for a new reading and 91 ms for a `git status` there, medians of 60. In a main checkout it is 0.2 ms. Those 0.6 ms are the look at the configuration's files that the hooks' rule makes already.

**A real store of large files and `ssh` signing give what git gives** through the same functions: the making of a worktree wrote the content out, a staging stored the pointer, git judged the signature of the commit good, and a merge of the base wrote the merged file's content out and left nothing changed. `gpg` itself was not run. A stand-in for it was, in the cases.

**Seen red and broken.** The first block takes the whole rule out, and the cases that fail against it are the `seen red` of S32 to S35, S37, S39, S40 and S50. The case of S36 passes without the rule too, since it holds that a program outside the tree gives what it gives at git itself. The blocks after it break one place for each `--replace` and stop at the first case that fails. S47 is that of `git-past-settings.ts`. Not broken: the call of `main.ts` that names the run folder, since no case starts that file, and `hooks: "given"` of `submodule-look.ts`, without which git is given the same settings twice. Both were read alone. Without the first the script stands in the person's temporary folder.

```
agentic mutate src/daemon/git-hooks.ts --timeout 0 --tests 'node scripts/test-in-electron.mjs test/git-programs.test.ts' --out <scratch>/mut2-all --replace 'if (programs.length === 0) return NOTHING;' 'return NOTHING;'
red: the cases failed against the mutation (exit 1) (3358.3s)
```

```
agentic mutate src/daemon/git-programs.ts --timeout 0 --tests "$T" --out <scratch>/mut-programs --replace ' || exit 1; ${moved(command, place, home, percent)}`' ' && cd - >/dev/null; ${moved(command, place, home, percent)}`' --replace '${moved(command, place, home, percent)}`;' '${command}`;' --replace 'if (!marked) given.settings.push([`filter.${driver}.required`, "true"]);' '' --replace 'else if (!marked) given.settings.push([`filter.${driver}.${name}`, "cat"]);' '' --replace 'given.settings.push([`gpg.${format}.program`, starterOf(format)]);' '' --replace 'if (key.trim() !== "")' 'if (key.trim() === " ")' --replace 'given.settings.push(["core.fsmonitor", "false"]);' ';' --replace 'given.settings.push(["maintenance.auto", "false"]);' ';' --replace 'inside === undefined ? path :' 'inside !== "" ? path :' --replace 'const commands = process === undefined ?' 'const commands = process !== null ?'
agentic mutate: 10 mutants, 10 red, 0 SURVIVED, 0 with no verdict (246.5s)
```

```
agentic mutate src/daemon/git-hooks.ts --timeout 0 --tests "$T" --out <scratch>/mut-hooks --replace 'if (stands.shares === null && !makesWorktree(args)) return env;' 'if (hooks === "kept" || (stands.shares === null && !makesWorktree(args))) return env;' --replace 'if (stands.shares === null && !makesWorktree(args)) return env;' 'if (stands.shares === null) return env;' --replace 'return shares === null ? main : yield* mainOf(shares, null, left - 1);' 'return main;' --replace 'checkout !== null && checkout.file === join(shares, "config") ? checkout.folder : null' 'null' --replace 'const { settings, variables } = stands.shares === null ? NOTHING : yield* programsAt(stands, named, env);' 'const { settings, variables } = NOTHING;' --replace 'holdsPath(programs) ? yield* worktreesOf(common) : []' '[]'
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (61.4s)
```

```
agentic mutate src/daemon/bounded-git.ts --timeout 0 --tests "$T" --out <scratch>/mut-bounded --replace '{ args, ...(hooks === "kept" ? { hooks } : {}) }' '{ args }' --replace '{ args, ...(hooks === "kept" ? { hooks } : {}) }' '{ ...(hooks === "kept" ? { hooks } : {}) }'
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (57.4s)
```

```
agentic mutate src/daemon/github.ts --timeout 0 --tests "$T" --out <scratch>/mut-github --replace 'if (command === "git" && options.ended?.aborted !== true) {' 'if (command === "git" && options.hooks !== "kept" && options.ended?.aborted !== true) {' --replace '{ args, hooks: options.hooks }' '{ args }'
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (121.5s)
```

```
agentic mutate src/daemon/git-past-settings.ts --timeout 0 --tests "$T" --out <scratch>/mut-past --replace 'return [UTF8, "--no-textconv"];' 'return [UTF8];'
red: the cases failed against the mutation (exit 1) (106.5s)
```

The next run is of a clone at `c83532dd4` whose `git-programs.ts` held three breaks at once: the percent sign of the main checkout's path written once in `clean`, the person's own folder taken whatever its mode, and a script left as it was changed. It printed as failed the three cases that hold them and no other: "holds each percent sign twice", "stands in the folder the process was given" and "stands in a folder of the person's own".

```
node scripts/test-in-electron.mjs test/git-programs.test.ts
      Tests  3 failed | 40 passed (43)
```

`$T` is `node scripts/test-in-electron.mjs test/git-programs.test.ts test/git-hooks.test.ts test/git-past-settings.test.ts --bail 1`.

**The set the phase ran**, under `node scripts/test-in-electron.mjs` in `apps/desktop`, which is the plan row's command given files. It is each file `git grep -l` finds in `test` for the changed modules and for the modules whose git they start (`hand-commit`, `hand-save`, `index-acts`, `stage-commit`, `take-base`, `worktree-git`, `worktree-making`, `worktree-loss`, `worktree-snapshot`, `release-settle-worktree`, `signed-tree-commit`, `diff-reads`), for `traced(` and `watchedGit`, for `signing-program` and `signsThrough`, and for a setting of a filter, of `core.fsmonitor` or of a signing program, with `citations`, `file-sizes`, `import-closure` and `tests-reading`. The other files that `apps/desktop/scripts/tests-reading.mjs` lists for the changed paths are the broad gate's.

- The 77 files of the layers `logic` and `process`: 8 cases failed in `bounded-git`, `git-hooks`, `hand-save`, `stop-reads` and `worktree-loss`, which the second paragraph above answers for, but for `git-hooks`. There the case's own helper started a git.
- The 82 files after the corrections, which are the 73 of `daemon` and `pty`, `hand-git-view` and `work-item-menu` of `app`, those five again, `file-sizes` and `citations`: `82 passed`, 1105 cases.
- `node scripts/documents-check.mjs`: `The documents' leg passed: 8 documents, each with its Korean twin.`

Cases that drive another program:

- `apps/desktop/test/daemon-hand-save.test.ts` "refuses a save that arrives while a chain's start reads": the save at line 199 stands on the start held in its `git status`, shown reached by `until` at 198; the release at 202 on the daemon having taken the save, shown reached by `asked` at 201; the read of the file at 204 on the answer to the save, shown reached by its wait at 203
- `apps/desktop/test/daemon-worktree-removal.test.ts` "is refused with the command and the limit": the read of the lists and `gone` at line 38 stand on the refused delete, shown reached by `message` at 34; the second delete on the end of the filter, shown reached by `ended` at 40; the read of the folder and the branch on the carried out delete, shown reached by `listedAfter` at 43
- `apps/desktop/test/stop-reads.test.ts` "goes on where it removes a worktree": the signal at line 102 stands on the started making, shown reached by `until` at 101; the end of the reads and `go` on the taking back, shown reached by `until` at 103; the last reads on git's end, shown reached by the wait at 107
- `apps/desktop/test/hanging-hook.ts` `hangingFilter`: it sends no act, and the `ended` it gives waits for the end of each filter that hung
- none in `apps/desktop/test/git-programs.test.ts`, `apps/desktop/test/git-hooks.test.ts`, `apps/desktop/test/git-past-settings.test.ts`, `apps/desktop/test/bounded-git.test.ts`, `apps/desktop/test/hand-save.test.ts`, `apps/desktop/test/worktree-loss.test.ts`, `apps/desktop/test/signing-program.ts`: units of the daemon called in the case's own process, on real git, each awaited
