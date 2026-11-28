# Phase 2: 1795891292-the-daemon-reads-git-fewer-times

## What this phase found

The phase was built on `05c1eddd` in three commits. `f5f3bf11` holds the code and the cases of `worktrees.test.ts` and `chain-command.test.ts`. `1954124a` adds a case to `chain.test.ts` that counts what a chain reads of its worktree. `c7e907cf` rewords the comment of `chain-command.ts#here`. `<scratch>` is the scratchpad `frame/design.md` *Grounding* names, and `<p2>` is `<scratch>/1795891292-the-daemon-reads-git-fewer-times/phase-2`. Each run below ran alone on the owner's Mac, one command at a time, and no command named more than three test files.

### The frame, judged before the build

The frame holds for *Scope* items 3, 4, 5 and 6. The phase departs from it in five places. Each is judged against `frame/design.md` *What holds that nothing a person or a client sees changes*: every answer stays the one git gives today.

- **The base's name goes before the two flags, not after them.** *Data & interfaces*, *The read of where a worktree stands*, the bullet *The one process*, puts `<base>^{commit}` after `--symbolic-full-name HEAD` and `--abbrev-ref=loose HEAD`. Git keeps both flags for every name after them, and prints nothing for a name with a suffix. With that order `git rev-parse --git-path rebase-merge --git-path MERGE_HEAD HEAD^{commit} --symbolic-full-name HEAD --abbrev-ref=loose HEAD main^{commit}` printed five lines and exited 0, with no line for `main` (executed, by hand in `<p2>/g/r`). `standsAt` names the base after `HEAD^{commit}` and before the flags, and counts the lines it asked for. *Seen red* below shows the old order turning a case red. The frame's line is one the orchestrator folds.
- **A stage that declares the work item's directory reads the head again.** The bullet *The callers* has each stage take the head from one `standsAt`. Before the first stage of a work item with no directory, `Daemon#chainDirectory` writes and commits `routing.md`, and that commit moves the head the read gave. Taken from the read, round 1 read the head before the routing. `chain.test.ts` *runs two rounds, one fix pass, the broad gate and the inspection* then stopped with "the worktree's head moved during the round, from 0a68f97 to 9e37e63" (executed, `<p2>/mutate-daemon-declared.txt`). The stage now checks, with the same read of the records folder that `declaredDirectory` makes first, whether a directory names the branch before the call, and reads the head with `worktreeHead` where none did. That costs one process at that stage alone. The frame's line is one the orchestrator folds.
- **`whyNoCommitFrom` is new, and `Stands` and `BaseReads` are exported.** *The callers* keeps `whyNoCommit`'s signature, and the build keeps it. A caller that already holds a `standsAt` read takes the reason from `whyNoCommitFrom(worktree, branch, stands)`. Given null, it asks the two commands of today, so a failed read costs one failed process more and no second `standsAt`. `whyNoCommit` is `whyNoCommitFrom` over its own `standsAt`. The daemon and the chain command name both types.
- **`standsAt` asks git only for a base's name a branch's name could be.** The design's bullet *The base* says only a name git took as a branch's is given. The build also refuses, by `worktrees.ts#ASKED_BASE`, a name that opens with `-` or holds `..`, `@{`, white space, `~`, `^`, `:`, `?`, `*`, `[` or `\`. `rev-parse` would read such a name as an option, a range or another revision and print another number of lines. Such a base is not asked, `base` is null, and the caller's `readsAt` asks `commitNamed` as today. The base is given by `Daemon#whyNoChain` and by the stage loop, where each reads `standsAt`. `Daemon#chainBase` takes the commit from the `readsAt` they seed.
- **The chain's own count has a case.** The design's row *The read of where a worktree stands is one process* names no case for the daemon's chain. Without one, every mutant of the daemon's wiring survived the cases, since each answer is the same. `chain.test.ts` *reads where the worktree stands with one git process at its start and before each stage* traces one chain on `builtWork` and holds that every `rev-parse --git-path` also names `--symbolic-full-name`, and that no `symbolic-ref` and no `rev-parse --verify --quiet main^{commit}` runs. It took 1.0 s alone (executed, `<p2>/run-chain-1.txt`).

`traced`, which `worktrees.test.ts` held, moved to `test/repositories.ts`, so that `chain-command.test.ts` and `chain.test.ts` count by the same helper. It now removes its folder itself, after it reads the events, where it pushed the removal onto the file's cleanups before.

### The cases that hold a command these reads started

| Case | Before | After |
|---|---|---|
| `chain.test.ts` *sends every client the lists that carry the chain as running once it has started, before the chain's own first read of the worktree has ended* | holds the second `rev-parse` whose second argument is `--git-path`: `underWay`'s at the chain's first stage | unchanged. That process is now `standsAt`'s at the same step, whose first marker argument is still `--git-path` |

No other case's stand-in or count names `symbolic-ref`, `rev-parse --git-path`, `rev-parse --verify` or `merge-base` (read, by `grep -n 'heldGit(\|watchedGit(\|standIn(' apps/desktop/test/*.ts`).

### Seen red

Each new case was seen red with `agentic mutate` over the committed file, one command for each break, and its failing line was read for the break (executed, `<p2>/mutate-*.txt`).

| Break | Case | Its failing line |
|---|---|---|
| `--abbrev-ref=loose` made strict | *reads where a worktree stands as the commands of today read it* | the state *on a branch beside a remote's HEAD of its name* (`mutate-strict.txt`) |
| the base named after the two flags | the same case | *on its branch*: `null` where the read was expected (`mutate-order.txt`) |
| `ASKED_BASE` removed | the same case | `main..feat`: `null` where the read was expected (`mutate-guard.txt`) |
| `whyNoCommit`'s fallback removed, a null read refused as not on the branch | *asks the commands of today where one process cannot say where a worktree stands* | the unborn branch's `null` (`mutate-fallback.txt`) |
| the separate commands put back in `whyNoCommit` | *reads where a worktree stands, and why it takes no commit, with one git process* | `rev-parse`, `symbolic-ref` and a third process where two `rev-parse` are expected (`mutate-one.txt`) |
| `readsAt`'s kept answers removed | `chain-command.test.ts` *asks git each question about the base once for a command* | `[3, 2, 3]` where `[1, 1, 1]` is expected, the counts of today (`mutate-kept-command.txt`) |
| the same | `worktrees.test.ts` *asks git each question about a base once for one step* | the known name's commit, not the count: a cache that keeps nothing keeps no known name either (`mutate-kept-wt.txt`). The once-only count is held by the chain command's case above |
| `known` not kept | the same case | the known name's commit (`mutate-known.txt`) |
| `here` given no read | the chain command's case | a `symbolic-ref --quiet HEAD` where none is expected (`mutate-here.txt`) |
| the daemon's seed of `readsAt` removed | `chain.test.ts` *reads where the worktree stands with one git process at its start* | five `main^{commit}` reads where none is expected (`mutate-daemon-seed.txt`) |
| a stage's reason asked with the commands of today | the same case | four `rev-parse --git-path` without `--symbolic-full-name` (`mutate-daemon-stage.txt`) |
| the start's reason asked with the commands of today | the same case | one such `rev-parse` (`mutate-daemon-start.txt`) |
| a stage's read given no base | the same case | four `main^{commit}` reads (`mutate-daemon-stagebase.txt`) |
| the head taken from the read where the stage declared the directory | `chain.test.ts`, all of it, `--bail 1` | the round failed as the head moved (`mutate-daemon-declared.txt`), the second bullet above |

Each mutant printed `red` and exited 0, and `agentic mutate` put each file back, so `git status` printed nothing after the runs (executed).

### The parity probe

`<p2>/test_tmp_parity_apply.py` gave the committed `worktrees.ts` a `standsAt` that runs the commands of `05c1eddd` before and after the new read (`underWay`, `rev-parse --verify HEAD^{commit}`, `symbolic-ref --quiet HEAD`, its `--short` and `rev-parse --verify --quiet <base>^{commit}`). A pair where the two old reads differ is set aside. It gave `readsAt` a wrapper that, for each answer given again or from `known`, runs the command of today and writes both. A pair is set aside where the repository's refs moved since the question was first asked. `<p2>/test_tmp_parity_compare.py` compared the pairs. A `standsAt` that gave null is a difference where the old commands read every field.

- **Over `worktrees.test.ts`, `chain-command.test.ts` and the five chain files**, in three commands, the comparison printed 1,572 reads of where a worktree stands compared, of which 20 fell back with the old commands failing too, and 2,130 answers of `readsAt` compared: 1,703 `commitNamed`, 346 `sharedCommit`, 79 `baseRef` and 2 `holdsCommit`. One of each kind was set aside. Two pairs differed (executed, `<p2>/parity-a.jsonl`, `-b`, `-c`). Both are `worktrees.test.ts` *asks git each question about a base once for one step*, which gives `readsAt` a `known` commit that `main` no longer names on purpose (read, from the pairs' worktree, whose other pairs are that case's questions). With that case's worktree taken out, `<p2>/parity-a-less-seed.jsonl`, it printed 0 that differ and exited 0 (executed).
- **Five cases failed under the probe**, and each counts or holds a process the probe adds: the three counting cases of this phase in `worktrees.test.ts` and `chain-command.test.ts`, `chain.test.ts`'s counting case, and `chain.test.ts`'s case that holds the second `rev-parse --git-path`, which the probe's own `underWay` reached first (executed, `<p2>/probe-run-a.txt`).
- **With the old short name read strictly**, `rev-parse --abbrev-ref HEAD`, over `worktrees.test.ts` and `chain-command.test.ts`, it printed 11 that differ and exited 1, of which 9 are reads of where a worktree stands (executed, `<p2>/parity-break-stands.jsonl`, `<p2>/compare-break-stands.txt`). **With the old `commitNamed` reading `<name>^{tree}`**, it printed 259 that differ and exited 1 (executed, `<p2>/compare-break-base.txt`).
- `worktrees.ts` was put back from `<p2>/worktrees.ts.committed` after each run, and `git status` printed nothing (executed).

### The phase's set

At `c7e907cf`, with nothing uncommitted, `<p2>/set-run.sh` ran the 50 files `<set>` lists under `<unit>` and the 19 files `<built>` lists under `<app>`, three files to a command, one command at a time, 24 commands. Each exited 0: 1,575 cases passed in the unit set, and 251 passed and 7 were skipped in the built-app set (executed, `<p2>/set-out/runs.txt`). The two lists are the lists phase 1 ran, and the helpers' list names the same six helpers (executed, `diff` against `<scratch>/1795891292-the-daemon-reads-git-fewer-times/phase-1/set.txt` and `built.txt`).

No linter or formatter is configured in `apps/desktop`. The changed files and what they import were typechecked with `tsc -p <p2>/tsconfig.json`, which extends `apps/desktop/tsconfig.json` and names the four changed modules and three of the changed test files, and it exited 0 with no output at `c7e907cf` (executed, `<p2>/tsc-head.txt`). The repository's own typecheck is the broad gate's.

### For phase 3

`chain.test.ts` took 43.3 s in a run of three files at `f5f3bf11`, against 46.8 s alone at `d622a1ca` (executed, `<p2>/run-3-1.txt`). It is one run under another load, and phase 3's runs alone are the measurement. The chain command's `#ask` and `#turnPlace` keep their one `symbolic-ref --short` each, as *Grounding* found them and *Scope* left them. `migrate` reads through `standsAt`, and no case counts its processes.
