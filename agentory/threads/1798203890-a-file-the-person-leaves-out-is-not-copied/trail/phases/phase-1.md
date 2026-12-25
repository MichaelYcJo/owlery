# Phase 1: 1798203890-a-file-the-person-leaves-out-is-not-copied

## What this phase found

### Departures and gaps filled

- **A folder that cannot be read for a cause that may pass fails the whole setup.** Row S10 has a folder that cannot be read listed as it is, since its copy fails too. That holds where the person may not read it or it is gone. Where the reading fails for another cause, as with too many open files, the copy a moment later could succeed and carry a left-out file nobody asked git about. So nothing is copied then, and the setup says why. Judged against C4 of `frame/plan.md`.
- **A folder made for the parts of a cut folder takes the main checkout's mode.** The frame does not name it. A folder copied whole kept a mode such as `0700`, and the folders `mkdir` makes above a part would be open to other users of the Mac. `worktree-setup.ts#copyIncluded` gives each folder it makes above a path the mode of the main checkout's folder, with the owner's three bits added, since the copies in it need them. This holds for every path whose folders the worktree lacks. The round reads the result.
- **Two sentences of the protocol the frame did not list.** `protocol.ts` on `createWorkItem` and `protocol-work-item.ts` on `WorktreeSetup` said that a new worktree copies what the one text or the other names. Both say now that the two texts give the paths together.

### Choices taken from `left to the build` rows

- *How git is handed the lines*: a run of take-in lines goes to `git ls-files` in one file, and so does a run of leave-out lines to `git check-ignore`, each without its `!`. That second git runs in an empty repository made for the call in the system's temporary folder, with the file as its `core.excludesFile`, so no ignore file but that one has a say. The folder holds the person's patterns alone, is readable by the person alone, and is removed after the call.
- *The start of git the module and its callers share*: `gitWith` moved from `worktree-setup.ts` to `bounded-git.ts`, beside `execGit` that it wraps.
- *The words of the hint and the two READMEs*: they state row S9 and no more.
- *The file of each case*: the reading of the paths is `test/included-paths.test.ts`, a new file. The copy, the ready worktree, the work item and the window have their cases in the files that stood.
- *Places that stated R1 and the frame's searches did not print*: the two sentences of the protocol above.

### Decisions a later reader needs

- A person's name and line are both compared in the composed form of Unicode, whatever git's `core.precomposeunicode` says, so a decomposed line leaves out a composed name and the other way round. It can only copy less.
- A `!` line with nothing after it is passed over. Git would match the empty pattern that is left with every folder.
- `git ls-files --directory` also names a folder that holds nothing but ignored files, though git does not ignore the folder itself. Such a folder is given by its files. The folder is asked for without the slash at its end, since `git check-ignore` matches `keep/` with `keep/*`.
- A path that opens with `:` made the whole copy fail before, since git read it as one of its own forms. Each path is handed to git with `./` in front.

### The cases shown able to fail

The cases of the work item, the ready worktree, the sentence and the window were `seen red` against the source before the change. Each failed at its assertion on the left-out file, the paths or the text, and not at an import.

```
agentic red --from c22669a55 --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs --bail 1 test/daemon-person-setup.test.ts -t leaves.out.in.it" apps/desktop/src
agentic red: red (exit 1 with the paths as c22669a55 holds them, exit 0 at HEAD 2cb7b5b80; 0 of 1 paths did not stand at c22669a55, and 1 files of HEAD's were taken out; 15.6s): a file HEAD holds under the paths did not stand at c22669a55, so a case that loads one fails at its import whatever the change did; read the failing line above
```

```
agentic red --from c22669a55 --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs --bail 1 test/daemon-person-setup.test.ts -t ignores.only.some" apps/desktop/src
agentic red: red (exit 1 with the paths as c22669a55 holds them, exit 0 at HEAD 2cb7b5b80; 0 of 1 paths did not stand at c22669a55, and 1 files of HEAD's were taken out; 19.6s): a file HEAD holds under the paths did not stand at c22669a55, so a case that loads one fails at its import whatever the change did; read the failing line above
```

```
agentic red --from c22669a55 --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs --bail 1 test/ready-worktree-person.test.ts -t #2033" apps/desktop/src
agentic red: red (exit 1 with the paths as c22669a55 holds them, exit 0 at HEAD 2cb7b5b80; 0 of 1 paths did not stand at c22669a55, and 1 files of HEAD's were taken out; 8.0s): a file HEAD holds under the paths did not stand at c22669a55, so a case that loads one fails at its import whatever the change did; read the failing line above
```

```
agentic red --from c22669a55 --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs --bail 1 test/view-repository-setup.test.ts -t #2033" apps/desktop/src
agentic red: red (exit 1 with the paths as c22669a55 holds them, exit 0 at HEAD 2cb7b5b80; 0 of 1 paths did not stand at c22669a55, and 1 files of HEAD's were taken out; 6.8s): a file HEAD holds under the paths did not stand at c22669a55, so a case that loads one fails at its import whatever the change did; read the failing line above
```

```
agentic red --from c22669a55 --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs --bail 1 test/setup-approval-window.test.ts" apps/desktop/src
agentic red: red (exit 1 with the paths as c22669a55 holds them, exit 0 at HEAD 2cb7b5b80; 0 of 1 paths did not stand at c22669a55, and 1 files of HEAD's were taken out; 19.2s): a file HEAD holds under the paths did not stand at c22669a55, so a case that loads one fails at its import whatever the change did; read the failing line above
```

Each unit of `included-paths.ts` was broken under its own file of cases: what is left out, the failure of each git, a folder that cannot be read, the two spellings of a name, git's own signs in a line, the case of a name, and a folder ignored in part. One break of the batch of 18, the drop of a path below a folder that is given whole, survived. The case "gives a folder that is copied whole as one path" was written for it, and the second run shows it red. The third takes away the empty repository's own list of patterns, so that the ignore file of the person's account has a say.

```
bash <scratch>/mut.sh (agentic mutate apps/desktop/src/daemon/included-paths.ts --cwd apps/desktop, 18 --replace pairs, --tests "node scripts/test-in-electron.mjs --bail 1 test/included-paths.test.ts" --out <scratch>/mutA)
agentic mutate: 18 mutants, 17 red, 1 SURVIVED, 0 with no verdict (53.0s)
```

```
agentic mutate apps/desktop/src/daemon/included-paths.ts --cwd apps/desktop --replace '.filter(([name]) => ![...above(name)].some((folder) => names.has(folder)))' '' --tests "node scripts/test-in-electron.mjs --bail 1 test/included-paths.test.ts" --out <scratch>/mutF
red: the cases failed against the mutation (exit 1) (6.9s)
```

```
agentic mutate apps/desktop/src/daemon/included-paths.ts --cwd apps/desktop --replace 'const out = await ignoredOf(asked, names, ["-c", `core.ignorecase=${ignoresCase}`, "-c", `core.excludesFile=${file}`]);' 'await writeFile(join(asked, ".gitignore"), await (await import("node:fs/promises")).readFile(file)); const out = await ignoredOf(asked, names, ["-c", `core.ignorecase=${ignoresCase}`]);' --tests "node scripts/test-in-electron.mjs --bail 1 test/included-paths.test.ts" --out <scratch>/mutE
red: the cases failed against the mutation (exit 1) (8.1s)
```

The seams between that module and the copy, `worktree-setup.ts#copyIncluded`, and between it and the ready worktree's reading, `ready-made-from.ts#filesNow`, were broken from both sides: the person's patterns not handed on, a failure not read, and a left-out path or a failing git let through.

```
agentic mutate apps/desktop/src/daemon/included-paths.ts --cwd apps/desktop --replace 'if (out.has(asRead(at.path))) return [];' '' --replace 'if (result.code !== 0 && !(result.code === 1 && result.stdout === "")) throw failed("check-ignore", result);' '' --tests "node scripts/test-in-electron.mjs --bail 1 test/worktree-setup.test.ts" --out <scratch>/mutB
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (45.9s)
```

```
agentic mutate apps/desktop/src/daemon/worktree-setup.ts --cwd apps/desktop --replace 'const included = await includedPaths(repo, own);' 'const included = await includedPaths(repo);' --replace '& 0o777) | 0o700);' '& 0o777) | 0o755);' --replace 'if (included.failure !== null) return { ...none, failure: included.failure };' '' --tests "node scripts/test-in-electron.mjs --bail 1 test/worktree-setup.test.ts" --out <scratch>/mutC
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (34.5s)
```

```
agentic mutate apps/desktop/src/daemon/ready-made-from.ts --cwd apps/desktop --replace 'await includedPaths(repo, own.patterns)' 'await includedPaths(repo)' --tests "node scripts/test-in-electron.mjs --bail 1 test/ready-worktree-person.test.ts -t #2033" --out <scratch>/mutD
red: the cases failed against the mutation (exit 1) (4.3s)
```

### The runs

- `pnpm run typecheck` from `apps/desktop`: exit 0.
- `node scripts/test-in-electron.mjs <files>` from `apps/desktop`, over `test/included-paths.test.ts`, `test/worktree-setup.test.ts`, `test/bounded-git.test.ts`, `test/daemon-person-setup.test.ts`, `test/ready-worktree-person.test.ts`, `test/ready-worktree-decisions.test.ts`, `test/view-repository-setup.test.ts` and `test/file-sizes.test.ts`, in two runs and a third of the file the last commit changed: every case passes.
- The same command over `test/setup-approval-window.test.ts`, the run on the real path of the issue's first *Done when* item: 5 cases pass.
- `pnpm --filter @owlery/desktop run screenshots`: exit 0. The two shots of the view `settings-setup`, which shows the hint, are committed.
- `node scripts/documents-check.mjs`: exit 0.

### The search for the facts the work changed

R1, how the person's patterns are read with the repository's:

```
git grep -n -i -E 'leaves a file out|파일을 뺍니다|two (texts )?as one list|as one list in|takes a path out|takes out a path|takes out one that|목록에서 뺍니다|patterns add to|패턴에 더해집니다|read after the repository|저장소의 패턴 다음' -- README.md README.ko.md docs apps
```

- `apps/desktop/src/daemon/included-paths.ts`, `docs/product.md` and `apps/desktop/test/worktree-setup.test.ts`: they state the new fact.

R2, a copied folder is listed as one path:

```
git grep -n -i 'a folder as one path' -- README.md docs apps
```

- `apps/desktop/src/shared/protocol-work-item.ts`: it states the new fact.

R3, the module that says which paths a new worktree gets, and the place of `gitWith`:

```
git grep -n -E 'withPatternsFile|worktree-setup\.ts#(includedPaths|gitWith)'
git grep -n -i 'worktreeinclude' -- README.md README.ko.md docs apps
```

- `frame/design.md` of this work item: its tables of the tree the framer read.
- `docs/architecture.md` *State lives in three places*, the paragraph on the two files, with its Korean edition: what a pattern of the repository's gives holds as written.
