# Design: the daemon reads git fewer times

Issue #377. Owlery's daemon reads each open work item's branch with four git processes every `commitPollMs` (3 s by default) while a window is connected, and reads where a worktree stands with four more before each stage of a chain and each call of the chain command. This design cuts those reads to one git process each, keeps every answer the app gives, and needs no answer kept from one read to the next. #200's frame drew a design for the same reads (`agentory/threads/1795860148-the-suite-is-layered-and-each-case-is-cheap/frame/design.md` *The daemon's reads of git*, at `0805e8de`). This design takes its read of where a worktree stands, with two corrections, and replaces its read of the branches, which kept counts across reads and so showed a count git would refuse.

## Grounding

The tree as read at `d181e877`. `<scratch>` is `/private/tmp/claude-501/-Users-yc-Documents-GitHub-owlery/74f0a312-3b8c-4449-8ec0-7ef88f3a07cf/scratchpad`, and `<probe>` is `<scratch>/1795891292-the-daemon-reads-git-fewer-times/frame`. Each probe ran alone on the owner's Mac, one at a time, and the chain's probe at a load average of 1.06 before and 1.14 after. A probe that ran the repository's code ran in `<probe>/clone`, a `git clone --no-local` of the worktree at `d181e877` whose two `node_modules` folders are links to the worktree's. The git of every probe is `/usr/bin/git`, `git version 2.54.0 (Apple Git-157)`.

### What the reads start now

| Fact | Label | Coordinate |
|---|---|---|
| One whole chain on the fake adapter, on a world of one work item, started 179 and 180 git processes in two runs at `d181e877`, and took 1,365 ms and 1,342 ms, of which git's own time was 432 ms and 429 ms. #200's reframe counted 178 at `17597529` | executed | `<probe>/clone/apps/desktop/test/test_tmp_chain_git.test.ts`, a copy of #200's probe; `python3 <probe>/chainread.py <probe>/chain-git.json` |
| Of those 180, 53 are the four reads of where the worktree stands: 14 `rev-parse --verify HEAD^{commit}`, 13 `rev-parse --git-path` of the five markers, 13 `symbolic-ref --quiet HEAD` and 13 `rev-parse --verify --quiet main^{commit}`. The base's reads add 7 `for-each-ref` of `refs/heads/main refs/remotes/main`, 6 `merge-base main <head>`, and 10 `rev-parse --verify --quiet <id>^{commit}` | executed | the same output |
| The chain reads where the worktree stands before each stage: `worktrees.ts#whyNoCommit`'s two processes, then `worktrees.ts#worktreeHead`, then `Daemon#chainBase`'s `commitNamed(worktree, baseBranch)`. `Daemon#whyNoChain` reads the same four at the chain's start | read | `apps/desktop/src/daemon/daemon.ts` lines 3700, 3713, 3784, 3787 and 3866; `apps/desktop/src/daemon/worktrees.ts#whyNoCommit`, `#underWay` |
| `chain-command.ts#here` starts five processes at each command: `rev-parse --show-toplevel`, `symbolic-ref --quiet --short HEAD`, the two of `whyNoCommit`, and `worktreeHead`. `#migrate` starts the first four. `#ask` and `#turnPlace` start one `symbolic-ref --short` each and no other read of where the worktree stands | read | `apps/desktop/src/daemon/chain-command.ts` lines 178 to 190, 613 to 619, 680 to 682 and 749 to 760 |
| `chain-command.ts#baseHere`, given `--base main` once round 1's record names `main`, asks `commitNamed` of `main` three times, `baseRef` of `main` twice and `merge-base main <head>` three times, all at one head: once itself, again in `chain.ts#baseOf`, and the third in `chain.ts#whyNoBase`. #200's phase 4 counted 387 `rev-parse main^{commit}` and 381 `merge-base main` in a traced run of `chain-command.test.ts`, of 4,449 processes after that phase | read | `apps/desktop/src/daemon/chain-command.ts` lines 203 to 226, `apps/desktop/src/daemon/chain.ts` lines 325 to 344; `agentory/threads/1795860148-the-suite-is-layered-and-each-case-is-cheap/trail/phases/phase-4.md` *Where the time of the two files went* |
| `Daemon#readBranch` starts four processes for each open work item with a branch at each read: `newCommits` (`rev-list --count`), `branchHead` (`rev-parse --verify`), and `baseDistance`, which starts `baseRef` (`for-each-ref`) and then `rev-list --left-right --count`. `Daemon#readCommits` calls it for every open work item at every `commitPollMs`, 3,000 ms where the option is not given, while a client is connected. #200's phase 3 counted 1,386 `for-each-ref … refs/heads/main` in a traced run of `daemon.test.ts` before its split, of 13,725 processes | read | `apps/desktop/src/daemon/daemon.ts#readBranch`, `#readCommits`, `#scheduleCommitRead` (line 4714); `trail/phases/phase-3.md` of #200's work item, *The daemon's git calls, for the orchestrator* |
| A work item with no branch yet is read through its worktree's `HEAD`: `headCounts` (two processes), `headStands` (one or two) and `baseDistance` (two) | read | `apps/desktop/src/daemon/daemon.ts#readBranch`; `apps/desktop/src/daemon/worktrees.ts#headCounts`, `#headStands` |
| `worktrees.ts#basesOf` starts four processes at each plan and each creation of a work item: `for-each-ref` of the branches, `branchOfHead`'s `symbolic-ref`, `config --get init.defaultBranch` and `remote`. No poll calls it | read | `apps/desktop/src/daemon/worktrees.ts#basesOf`, `#planWorktree`, `#createWorktree` |

### What one git process answers, and where it answers otherwise

| Fact | Label | Coordinate |
|---|---|---|
| `for-each-ref --format='%(refname) %(symref) %(objectname) %(ahead-behind:<x>)…'` prints, for each listed ref, its name, the ref it names, its commit, and for each atom the commits the ref holds that `<x>` does not and the commits `<x>` holds that the ref does not. A ref that names another prints the commit of the ref it names, a pattern that matches nothing prints no line, and a dangling symbolic ref prints no line and a warning | executed | `<probe>/g1/r`, the commands of this frame's first git probe and of the shallow probe, run by hand |
| Its counts are the counts of the commands of today. Against a commit, the first number of a branch's line is `rev-list --count <commit>..<branch>`: 201 and 9 on two branches of the clone. Against the base, the line gives `rev-list --left-right --count <base>...<branch>` in the other order: `1 0` against `0 1`, and `3 0` against `0 3`. A shallow clone gave the same counts both ways | executed | `sh <probe>/test_tmp_ab.sh` (`<probe>/ab.txt`); the run in `<probe>/shallow` |
| An atom that names a ref or a commit git cannot find fails the whole command, exit 128, `fatal: failed to find '<x>'`. A commit pruned from the repository fails it the same way. The atom ends at the first `)`, so a branch named `fix)b` is read as `refs/heads/fix`: the command fails where no `fix` stands, and gives `fix`'s counts where one does | executed | the same probes; the probe of the names `fix)b` and `a%b` |
| `%(ahead-behind:…)` came with git 2.41. The owner's Mac runs 2.54.0 and GitHub's runner ran 2.56.1 on 2026-11-28. `README.md` supports macOS 13 Ventura or later and names no git, so a person's git can be older than 2.41 | executed, read | `git --version`; `<scratch>/200/ci.txt` line 57; `README.md` line 19. The release that brought the atom is read from git's release notes, not opened here |
| One read of two work items' branches took 26.7 ms as one `for-each-ref` and 69.5 ms as the four commands each. One read of twenty took 39.4 ms against 1,241 ms for eighty processes. Both through `/usr/bin/git`, Apple's shim | executed | `<probe>/ab.txt`, `sh <probe>/test_tmp_ab20.sh <probe>` (`<probe>/ab20.txt`) |
| `git rev-parse` with the five `--git-path` markers, `HEAD^{commit}`, `--symbolic-full-name HEAD`, `--abbrev-ref=loose HEAD` and a base's `<name>^{commit}` prints the five paths, the head, the full name `HEAD` gives, its short name and the base's commit, a line each. It prints `HEAD` for both names of a detached `HEAD`. It fails whole, exit 128, where `HEAD` names a branch with no commit and where the base's name names nothing, and the folder that is gone fails it too | executed | `sh <probe>/test_tmp_stands.sh <probe>` (`<probe>/stands.txt`); the probes of `--abbrev-ref` by hand in `<probe>/g1/r` |
| `--symbolic-full-name HEAD` prints what `symbolic-ref --quiet HEAD` prints in each state the probe made: on a branch, on a branch that names another branch, where both print the branch named last, and on a remote's ref `HEAD` was pointed at | executed | `<probe>/stands.txt` |
| `--abbrev-ref HEAD`, which is strict, prints `heads/feat` where a remote named `feat` has a `HEAD`, and `symbolic-ref --quiet --short HEAD` prints `feat` there. `--abbrev-ref=loose HEAD` prints `feat`, and prints what `--short` prints in every other state probed: `heads/feat` beside a tag `feat`, `origin/y` on a remote's ref, and the branch's name alone | executed | the probes of `--abbrev-ref` by hand in `<probe>/g1/r` |
| So the chain command refuses a worktree whose branch shares a tag's name. `here` takes `heads/feat` as the branch, and `whyNoCommit` then compares `refs/heads/heads/feat` with `refs/heads/feat` and says `the worktree is not on the branch heads/feat` | read from the probe's output and `chain-command.ts#here` | `<probe>/g1/r`, `symbolic-ref --quiet --short HEAD` beside a tag `feat` |
| `for-each-ref --format='%(HEAD)%(refname)'` marks the ref `symbolic-ref --quiet HEAD` names, in the main checkout and in a linked worktree, on a branch that names another, and marks none where `HEAD` is detached or names a branch with no commit | executed | the probe of `%(HEAD)` by hand in `<probe>/g1/r` and `<probe>/g1/wt2` |

### The whole runs and issue #379

| Fact | Label | Coordinate |
|---|---|---|
| `apps/`, `pr-check/` and `scripts/` are the same at `d181e877`, `0805e8de` and `c8d1442b`, the commit of #200's last broad gate. Between #200's two gate runs, `26b631af` and `c8d1442b`, only `apps/desktop/test/suite-environment.test.ts` changed | executed | `git diff --stat 26b631af c8d1442b -- apps/ pr-check/ scripts/`, `git diff --stat c8d1442b 0805e8de -- apps/ pr-check/ scripts/` |
| The gate's run at `26b631af` took 287.6 s, the `pty` layer's files summed to 542.2 s, and it reported `chain.test.ts` at 69.2 s, past the layer's 60 s. The run at `c8d1442b` took 302.4 s, the `pty` files summed to 513.9 s with the longest at 53.1 s (`daemon-work-items.test.ts`), and it reported no file past a budget. Neither run kept a time for each file | read | `<scratch>/200/gate-out/suite.txt` lines 774 to 779, `<scratch>/200/gate-out-2/suite.txt` lines 750 to 760 |
| So on the same tree `chain.test.ts` read 69.2 s in one whole run and at most 53.1 s in the next, and `pr-check.test.ts`, a `pty` file too, at most 53.1 s. Issue #379 holds the two files past 60 s in a whole run, and says #377's measurement answers it first | read | the two rows above; `gh issue view 379` |

### Policy

| Policy clause | What it fixes for this work |
|---|---|
| `docs/product.md` *What we promise*, its second bold sentence | Owlery is first a tool that makes development convenient, so the daemon's git is a person's cost every 3 s while the window is open, and not the suite's alone |
| `docs/product.md`, the rule that opens "A work item says how far its branch is ahead of its base branch and how far behind it" | The counts are read against the base as the person's clone holds it, and no remote is asked. The new read lists the clone's own refs and asks no remote either |
| `docs/architecture.md`, the rule that opens "A press of the sidebar's refresh button has the daemon read again" | What the hello and the press read from git, each work item's branch or its worktree's `HEAD`, stays the same list. The read under way is still waited for |
| `docs/testing.md` *A case that only reads an input is a call* | "A case whose fact is that the daemon and git agree keeps git". The new cases of `worktrees.test.ts` read real repositories |
| `docs/testing.md` *Stand-ins* | The case of a git older than 2.41 puts a stand-in `git` first on `PATH` through `apps/desktop/test/stand-ins.ts#standIn` |
| `docs/testing.md` *The runs of a work item* and *How a run is measured* | A phase runs the files it changed and the files that read what it changed, under each suite's command. A whole run is the orchestrator's, alone on the machine, and goes into `apps/desktop/measurements/suite-times.md` |
| `docs/testing.md` *The budget* and `docs/roadmap.md` *Releases and the tracker*, the bullet that opens "A case that fails under load" | A file's budget is read in a whole run, and a time read under load is no cause until a run shows it. *The whole runs and issue #379* above is why one whole run is not this work's measure of #379 |
| `README.md` line 19 | Owlery supports macOS 13 Ventura or later and names no git, so every new read falls back to the commands of today where a person's git refuses it |
| The plugin's `skills/implement/SKILL.md` *Document layout — two roots, three lifetimes* | This work item's subject is the code. It changes how the daemon reads git and no rule, so `## Rule changes` holds the no-change block |
| `CLAUDE.md` *Framing and research*, its first bullet | This frame holds *What the daemon could do beyond the issue* |
| `routing.md` *Why this way* | The owner's words of 2026-11-28 put this work into release 0.2.2 and made it one issue split from #200. #200's frame is the starting design |
| `gh issue view 377 --json comments` | The issue has no comment on 2026-11-29 (executed) |

## Scope

### In

1. **The read of a repository's work items' branches is one git process where nothing is missing.** `worktrees.ts#readBranches` reads, for every open work item of one repository that has a branch, the branch's head, the count of its new commits and its distance from its base, with one `for-each-ref`. Where that process fails, it reads the refs with one `for-each-ref` and each count with the command of today, at the commits that process gave. `Daemon#readCommits` calls it once for each repository, and `Daemon#readBranch` and `#readBranchNow` call it for one work item. *Data & interfaces* gives the read.
2. **A plan or a creation of a work item reads the repository's bases with three git processes.** `worktrees.ts#basesOf` reads the branch the checkout stands on from the `%(HEAD)` of its `for-each-ref`, in place of `branchOfHead`.
3. **The read of where a worktree stands is one git process.** `worktrees.ts#standsAt` answers the head, the branch `HEAD` names in full and in short, what is under way, and where it is given one, a base's commit. `whyNoCommit` reads through it. The chain's start and each of its stages, and the chain command's `here` and `migrate`, take everything they read of where the worktree stands from one `standsAt`. Where that process fails, each reader asks the commands of today, each for itself.
4. **One reading of a chain's base at one head asks git each question once.** `worktrees.ts#readsAt` gives `commitNamed`, `baseRef`, `sharedCommit` and `holdsCommit` that answer a question they already answered from that answer. `Daemon#chainBase`, `#whyNoChain`, `chain-command.ts#baseHere`, `chain.ts#baseOf` and `#whyNoBase` share one for each stage and each command.
5. **Every case keeps what it expects.** A case whose stand-in or count names a git command one of these reads started names the command the read now starts, and holds the same fact. *What holds that nothing a person or a client sees changes* lists them.
6. **Each new path has a case seen red, and a parity probe ran the old and the new reads side by side.** *User scenarios & acceptance* gives the cases, and *What holds that nothing a person or a client sees changes* the probe.
7. **The counts and the times before and after are recorded.** `apps/desktop/measurements/daemon-git.md`, a new file, holds the git processes of one chain, of one read of the branches and of each traced test file, with the method. `apps/desktop/measurements/suite-times.md` gains the whole runs W0 and W1, the files' times alone, and what W1 reads of #379's two files.

### Out, and why

- **No answer is kept from one read to the next.** #200's design kept the two counts beside the commit ids they were read at. *#200's exception, and why this design has none* says why this one does not.
- **A work item with no branch yet keeps its reads.** Its worktree's `HEAD` is no ref that `for-each-ref` lists, and the state ends at the work item's first commit or a rename.
- **The poll's read of the owed words keeps its `git show` for each work item** (`Daemon#readOwed`). It is another read of another store, and *What the daemon could do beyond the issue* names it.
- **The chain's reads of the records at a head keep one process each across stages.** The head moves at each stage's commit, so an answer kept across stages needs a store with a bound in the daemon's memory, as #200's *Out, and why* said. `readsAt` keeps answers for one stage alone and needs none.
- **`basesOf` keeps `config --get init.defaultBranch` and `remote` apart.** One `config --get-regexp` would have to rebuild what each command decides: the last of several values of a key, and the names of remotes, whose subsections may hold dots. The read runs at a plan or a creation and never on a poll.
- **The chain command's refusal of a branch that shares a tag's name stays.** `standsAt` gives the short name `symbolic-ref --short` gives, so `here` refuses where it refuses today. Changing that is a change of the app, which *What the daemon could do beyond the issue* names.
- **The daemon keeps running the `git` on the person's `PATH`.** Calling the real binary changes which program the product runs, as #200's *Out, and why* said.
- **No test file is split, and no file's budget is a target of this work.** `docs/testing.md` *The budget* rules a split out. *Issue #379* below says what this work does for it.

### #200's exception, and why this design has none

#200's reframe named one exception to "no behaviour changes": the read kept the count and the distance beside the commit ids they were read at, so where an object of a kept pair left the repository while both ids stayed, a prune of a base commit the branch no longer holds among them, the window would show the last count where git refuses one. This design judges that exception against the tree and does not take it.

- **The exception is wider than #200 said.** A count also changes with no id moving where a fetch deepens a shallow clone, or where `git replace` or a graft changes the history. A kept count shows the old number in each of these until the head or the base moves or the daemon starts again.
- **It can be avoided at the same cost.** The `ahead-behind` atom of `for-each-ref` gives both counts of every work item of a repository in the process that reads the refs. Where nothing moved, #200's design started one process for a repository at each read, and this design starts one. Where a head or a base moved, #200's started two more for each work item that moved, and this design still starts one.
- **Where git cannot count, the read asks the commands of today, so it says what they say.** A pruned commit fails the one process, and the fallback's `rev-list` fails the same way, so the count is `null`, as today.
- **The one cost is on a git older than 2.41**, which refuses the atom. There the read starts the failed process, one `for-each-ref` of the refs and two `rev-list` for each work item: four processes for one work item, as today, and fewer for each work item after it. The owner's Mac and GitHub's runner both run a newer git.

So the design keeps no answer across reads, and no behaviour of the app changes. *Data & interfaces* names two states where the one process answers otherwise than the commands it replaces, a branch name that holds `)` and the strict short name, and each is routed to the answer of today.

### What the daemon could do beyond the issue

The daemon outlives the window and reads every open work item's git every 3 s. Each of these changes the product and stays out of this work; the orchestrator files an issue for each it does not take.

- **Read the owed words of every work item of a repository in one process.** `Daemon#readOwed` starts a `git show HEAD:<record>` for each work item at each read. One `git cat-file --batch` in each repository could answer them all, as `readBranches` answers the branches.
- **Call the real git.** Every process the daemon starts on a Mac whose `git` is Apple's shim pays about 10 ms for the shim (#200's *What the daemon could do beyond the issue*). It still holds after this work, for every process left.
- **Accept the chain command in a worktree whose branch shares a tag's name.** `here` reads the branch's short name, which git makes `heads/<name>` beside a tag of the same name, and then refuses the worktree as not on that branch. Reading the full name would accept it. This frame found the refusal and keeps it.
- **Say in the window that the person's git is older than 2.41**, where the read fell back, since such a daemon starts four processes for each work item every 3 s and a newer git one for each repository.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| The read of the branches gives what the commands of today give | Given a repository with work items whose branches and bases stand in each state the cases of `newCommits`, `branchHead` and `baseDistance` read (a branch that moved, a local base and a remote's base each with ahead and behind that differ, a base that is a remote's `HEAD`, a base gone, a branch that names another, a remote base `origin/main` beside a local branch `origin/main/x`, since git refuses local branches `feat` and `feat/x` side by side, and two work items with different bases), when `readBranches` reads them, then each work item's head, count and distance equal what `branchHead`, `newCommits` and `baseDistance` give for it in that state. A branch gone is held by its own case of `readBranches`, through the fallback. A base renamed is a state of `baseDistance`'s cases, whose read the fallback and `distanceBetween` keep | a new case of `apps/desktop/test/worktrees.test.ts` that compares the two for each state, seen red with the reader's ahead and behind swapped, and again with its lines compared by prefix |
| The read starts one process for a repository | Given a repository with two open work items whose branches and bases stand, when `readBranches` reads them, then git starts one process, by `GIT_TRACE2_EVENT` | a new case of `worktrees.test.ts`, seen red with the one-process form skipped so that the fallback always runs |
| The read falls back where git cannot answer in one process | Given a work item whose base commit was pruned, a branch named `fix)b` beside a branch `fix`, or a stand-in `git` first on `PATH` that refuses `ahead-behind` as git 2.40 does, when `readBranches` reads, then each answer equals what the commands of today give: `null` for the pruned commit's count, `fix)b`'s own counts, and the same counts on the old git | new cases of `worktrees.test.ts`, each seen red with the fallback removed, and the `)` case also with the name's guard removed |
| The daemon's read of the commits starts one process for a repository where nothing moved | Given a daemon with a client and a repository's open work items, each on its branch, when the next reads of the commits follow, then each read of that repository starts one git process for the branches, and every client holds the counts it held | a new case of `apps/desktop/test/daemon-inbox.test.ts` that counts the read's processes with `daemon-run.ts#watchedGit`, seen red against `d181e877`, where a read starts four for each work item |
| The window shows the same counts | Given each case of the four daemon files and the five chain files that reads a count, a head, a distance or a branch that is gone, when the build closes, then each passes with what it expects unchanged | the phase's set, run under each suite's command |
| The read of where a worktree stands is one process, and each refusal says what it said | Given a worktree on its branch, when the chain or the chain command reads where it stands, then one git process answers the head, the branch and what is under way. Given a detached `HEAD`, a rebase, a merge, a cherry-pick or a revert under way, a `HEAD` on a branch with no commit, a `HEAD` on a remote's ref, a base that names nothing, a branch that shares a tag's name, or a folder that is gone, then the refusal's sentence is the one of `d181e877` | new cases of `worktrees.test.ts` that compare each field of `standsAt` with what the separate command prints in that state, seen red with `--abbrev-ref=loose` made strict and with the fallback removed; a case that counts one process, seen red with the separate commands put back; a case of `apps/desktop/test/chain.test.ts` that counts the daemon chain's git processes, seen red with the daemon's callers put back; the cases of `whyNoCommit` and `worktreeHead` there unchanged; the cases of `apps/desktop/test/chain-command.test.ts` unchanged, and a new case there on a branch with no commit that holds the sentences of `owed`, `start` and `migrate`, seen red with the fallback removed |
| A command reads its base once | Given a worktree whose round 1's record names `main`, when the chain command runs `round --base main`, then it starts one `rev-parse main^{commit}`, one `for-each-ref` of the base and one `merge-base main <head>` | a new case of `chain-command.test.ts`, by `GIT_TRACE2_EVENT`, seen red with `readsAt`'s kept answers removed |
| A plan reads the bases with three processes, as before | Given each case of `worktrees.test.ts` *the default base*, when `planWorktree` and `createWorktree` read the bases, then each passes unchanged, and a plan starts three processes for `basesOf` | those cases, and a new case that counts, seen red with `branchOfHead` put back |
| The counts are recorded | When the build closes, then `apps/desktop/measurements/daemon-git.md` holds the chain's count before and after, one read of the branches before and after, and the traced counts of the four daemon files and `chain-command.test.ts`, and `suite-times.md` holds W0 and W1 and the files' times alone | the build's last phase; review reads it |

## Data & interfaces

All under `apps/desktop/src/daemon/`. No message of the protocol, no stored file and no setting changes.

### The read of the branches

```ts
export interface BranchAsk { branch: string; baseCommit: string; baseBranch: string | null }
export interface BranchRead { head: string | null; count: number | null; distance: { ahead: number; behind: number } | null }
export async function readBranches(repo: string, asks: readonly BranchAsk[]): Promise<BranchRead[]>
```

- **The one process.** `git for-each-ref` with the format `%(refname) %(symref) %(objectname)` followed by one `%(ahead-behind:<id>)` for each distinct `baseCommit` and one `%(ahead-behind:refs/heads/<branch>)` for each branch, over the patterns `refs/heads/<branch>` of each ask and `refs/heads/<base>` and `refs/remotes/<base>` of each distinct `baseBranch`. Each line's ref is compared whole, since a pattern also matches the refs under it.
- **What each line gives.** A work item's head is the commit of its branch's line, and `null` where no line names the branch. Its count is the first number of its branch's line against its `baseCommit`'s atom. Its base is the line `baseRef`'s rule picks: the local branch first, and a ref that names another is no base. The rule moves into a function both read, `baseRefIn(lines, base)`, so it has one home. Its distance is the base line's numbers against its branch's atom, taken in the other order: the second number is `ahead` and the first is `behind`. A work item with no base, no base line or no head has a `null` distance, as `Daemon#readBranch` gives today.
- **The fallback.** Where the process fails, or where any branch name holds `)`, which ends the atom, `readBranches` starts `for-each-ref` with the first three fields alone over the same patterns, and then for each work item whose head stands `rev-list --count <baseCommit>..<head> --` and, where its base stands, `rev-list --left-right --count <base commit>...<head> --`. A command that fails gives `null`, as `newCommits` and `baseDistance` give.
- **Which git.** A git older than 2.41 refuses the atom and fails the one process, so it takes the fallback at every read. No version is read.
- `newCommits`, `branchHead`, `baseRef` and `baseDistance` keep their signatures and what they return, for their other callers, their cases and the no-branch path.

**In `Daemon`.** `#readCommits` groups the open work items that have a branch by repository and calls `readBranches` once for each, at the same moment it calls `#readBranch` today, and then applies each answer to its work item as `#readBranch` does after its reads, keeping the branch each ask named beside its answer, since the daemon updates a work item in place and a rename can land while the read is held: the drop of a read that a rename crossed, the change of a count or a distance, and the read of the commits, the changes and the inspection where the head moved. `#readBranch` with one work item, which `#readBranchNow`, the creation and the hold call, reads through `readBranches` with one ask. A work item with no branch keeps its path.

### `basesOf`

Its `for-each-ref` takes the format `%(HEAD) %(refname) %(symref)`, and the branch the checkout stands on is the `refs/heads/` line marked `*`. `branchOfHead` stays for `headStands` and `planBranchMaking`.

### The read of where a worktree stands

```ts
export interface Stands { head: string; full: string | null; short: string | null; under: string | null; base: string | null }
export async function standsAt(worktree: string, base?: string): Promise<Stands | null>
```

- **The one process.** `git rev-parse` with the five `--git-path` markers of `UNDER_WAY`, `HEAD^{commit}`, `<base>^{commit}` where a base is given, then `--symbolic-full-name HEAD` and `--abbrev-ref=loose HEAD`. The base comes before the two flags, since after them git drops its line and still exits 0, and the reader checks the count of lines it got. `under` is the words of the first marker whose path stands, as `underWay` reads it. `full` and `short` are the two names, or `null` where both print `HEAD`, which a detached `HEAD` gives. `short` is the name `symbolic-ref --quiet --short HEAD` gives: the strict default would print `heads/<name>` where a remote of that name has a `HEAD`, and `symbolic-ref` does not.
- **The fallback.** `standsAt` gives `null` where the process fails, which a `HEAD` on a branch with no commit, a base that names nothing and a folder that is gone each make it do. A caller given `null` asks what it asks today, each command for itself, so each refusal keeps its sentence.
- **The base.** `Daemon#whyNoChain` and the stage loop give the base, and `standsAt` asks git only for a name `ASKED_BASE` matches: none that opens with `-`, or holds `..`, `@{`, white space, or any of `~`, `^`, `:`, `?`, `*`, `[` and `\`. The commit it reads seeds that step's `readsAt`. The chain command's base is read by `readsAt`.
- **The callers.** `whyNoCommit(worktree, branch)` reads `standsAt` and compares `full` with `refs/heads/<branch>`, and asks its two commands where it gives `null`. The chain's start (`Daemon#whyNoChain`) and each stage take the reason, the head and the base's commit from one `standsAt`, except the first stage of a work item with no directory, where `chainDirectory` commits `routing.md` and the stage reads the head again with `worktreeHead` after that commit. `chain-command.ts#here` takes the branch from `short`, then the reason and the head, after its own `rev-parse --show-toplevel`. `#migrate` takes the branch and the reason, and reads the head after its commit as today. `commitPaths` and `Daemon#personWrote` read through `whyNoCommit`. `whyNoCommit`, `worktreeHead` and `commitNamed` keep their signatures. `whyNoCommitFrom(worktree, branch, stands)` is exported for the callers that already hold a `Stands`, and `Stands` and `BaseReads` are exported.

### One reading of a base at one head

```ts
export function readsAt(worktree: string, known?: { name: string; commit: string | null }): BaseReads
```

`BaseReads` holds `commitNamed(name)`, `baseRef(name)`, `sharedCommit(one, other)` and `holdsCommit(holder, held)`. Each starts the command of today the first time it is asked a question, and gives the same answer, or throws the same error, when the same question comes again. `known` seeds `commitNamed` with the base `standsAt` read. The caller makes one for one stage or one command and drops it, so no answer outlives the step. `chain.ts#baseOf` and `#whyNoBase` take a `BaseReads` in place of the worktree's functions, and `Daemon#chainBase`, `#whyNoChain` and `chain-command.ts#baseHere` pass theirs. Within one step a ref that moves between two asks today gives two answers, and gives the first after this work. No case and no person can tell the two apart, and the one answer is the coherent one.

### What holds that nothing a person or a client sees changes

- **No case's expectation changes.** A case whose stand-in or count names a command one of these reads started names the command the read now starts, and holds the same fact. At `d181e877` they are, by `grep -n 'heldGit(\|\.calls("' apps/desktop/test/*.ts`: `daemon-inbox.test.ts` *asks git for a branch's log and diff only where its head moved since it last read them*, which counts `rev-list` to wait for three reads, and *reads git again for a `readLists` once the read under way has ended* and *waits at its close for the read of git under way*, which hold `rev-parse` of `refs/heads/<branch>`. *reads no count while no client is connected, and reads them at the next hello* is unchanged, since its work item has no branch; `daemon-work-items.test.ts` *drops a read of a branch's old name that began before the rename and ends after it*, which holds every `rev-parse`; and `chain.test.ts`'s case that holds the second `rev-parse --git-path`, whose condition still matches the one process. The phase record lists each with what it held before and after.
- **A parity probe for each read, as #200's phase 4 made for the check.** A copy of the changed module that is never committed calls, beside each new read, the reader of `d181e877` on the same repository at the same moment, and writes both answers to a file. The phase's set runs over it, and a script compares the pairs. A pair where an id moved between the two reads is set aside and counted, never compared. The probe is shown to fail with one sentence of the old reader changed, and is then removed.
- **New cases pin the counts of processes**, by `GIT_TRACE2_EVENT`, as *User scenarios & acceptance* gives them.

### The measurements

| What | Before | After | Who reads it |
|---|---|---|---|
| Git processes of one whole chain | 179 and 180 at `d181e877` (this frame) | the same probe at the build's last commit | the crafter, with `test_tmp_chain_git.test.ts` as `<probe>/clone` holds it |
| Git processes of one read of the branches, one and twenty work items | four for each work item, run by phase 3's probe at `3e983ae4` with the functions of today | by `GIT_TRACE2_EVENT` | the crafter |
| The traced counts of `daemon.test.ts`, `daemon-work-items.test.ts`, `daemon-inbox.test.ts`, `daemon-word.test.ts` and `chain-command.test.ts`, each command counted | at `d181e877`, before the build's first change | at `3e983ae4`, whose `apps/`, `pr-check/` and `scripts/` are those of `c7e907cf`, the commit that closed phase 2, and `chain-command.test.ts`'s at `4094c940`, where `traced` restores the trace's value | the crafter, with a traced run of each file alone as #200's phases 3 and 4 made one |
| The times alone of those four daemon files and the five chain files | at `d181e877` | at the build's last commit | the crafter, each file alone, one after the other |
| A whole run | W0, at `d622a1ca`, whose `apps/` is `d181e877`'s, before the build's first commit | W1, at `3e983ae4`, which holds phase 2's code, the build's last change of code | the orchestrator, alone on the machine, with the JSON report: each file's time is its span there, and the budget reporter printed nothing, since the command named `--reporter` (`docs/testing.md` *The budget*) |

The gate runs at `26b631af` and `c8d1442b` kept no time for each file, so neither can be W0.

### Issue #379

This work cuts the git of the daemon's own chain, which #200's phase 2 found is where a chain case's time stands, so `chain.test.ts` and the other chain files should take less time. `pr-check.test.ts` runs the check through Python and its own git, which this work does not touch, apart from the three cases that run a whole chain. One whole run does not settle either file: the same tree read `chain.test.ts` at 69.2 s and at no more than 53.1 s. The orchestrator reads W1 against #379's *Done when*, and writes on #379 what W1 reads of both files, with W0 and the two gate runs beside it.

## Rule changes

- nothing
  why: this work item's subject is the code. It changes how many git processes the daemon starts for the reads it already makes, and no rule. The rules of `docs/product.md` and `docs/architecture.md` that say what the daemon reads from git, the one that opens "A work item says how far its branch is ahead of its base branch and how far behind it" and the one that opens "A press of the sidebar's refresh button" among them, say what is read and against what, and hold after it. No line of `docs/`, `CLAUDE.md`, `README.md` or `README.ko.md` names a git process the daemon starts or one of the commands these reads start (executed at `d181e877`: `git grep -n -i -E 'git process|rev-parse|for-each-ref|rev-list|symbolic-ref|merge-base|ahead-behind|commitPollMs' -- docs CLAUDE.md README.md README.ko.md` prints two lines of `docs/testing.md`, which count the git of a world and of a whole chain on 2026-11-28, dated measurements that hold).

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| Three of the four git processes of each read of a work item's branch, and one process for each work item after the first of a repository | `apps/desktop/src/daemon/daemon.ts#readBranch`, its calls of `newCommits`, `branchHead` and `baseDistance` for a work item with a branch | `apps/desktop/src/daemon/worktrees.ts#readBranches`, one `for-each-ref` for a repository (*The read of the branches*) |
| The rule of which ref a base's name is read as, written inside `baseRef` alone | `apps/desktop/src/daemon/worktrees.ts#baseRef` | `worktrees.ts#baseRefIn`, which `baseRef` and `readBranches` both read |
| `basesOf`'s process that reads the branch the checkout stands on | `apps/desktop/src/daemon/worktrees.ts#basesOf`, its call of `branchOfHead` | the `%(HEAD)` of its `for-each-ref` |
| The separate processes for what is under way in a worktree, the branch its `HEAD` names, its head and its base's commit | `apps/desktop/src/daemon/worktrees.ts#whyNoCommit`; `apps/desktop/src/daemon/daemon.ts#whyNoChain` and the chain's turn (lines 3784 to 3789), `#chainBase`'s `commitNamed` | `apps/desktop/src/daemon/worktrees.ts#standsAt`. The commands of today stay as its fallback |
| The `symbolic-ref --quiet --short HEAD` of a command that also asks `whyNoCommit` | `apps/desktop/src/daemon/chain-command.ts#here`, `#migrate` | `standsAt`'s `short` |
| A second and a third ask of one question about the base at one head | `apps/desktop/src/daemon/chain-command.ts#baseHere`, `apps/desktop/src/daemon/chain.ts#baseOf`, `#whyNoBase`, `apps/desktop/src/daemon/daemon.ts#chainBase`, `#whyNoChain` | `worktrees.ts#readsAt`, one for each stage and each command |

The two rows of #200's *Removes* on `readBranch` and on the separate processes of a worktree's head, which its notice gave to this issue, are this table's first and fourth rows. This work edits no file of #200's work item.

This work adds no gate, check, hook, rule, mark or stored file. The two fallbacks it adds are the commands of today, kept where the one process cannot answer, and the kept answers of `readsAt` live for one stage.

Framed 2026-11-29 by framer, before the build.
