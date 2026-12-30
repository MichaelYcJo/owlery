# Review round 18: 1798318087-what-runs-outside-the-sandbox-was-seen

```aicd
target: 79ba29998 against origin/release/next
```

The round reads phase 8 alone, `9eb0e8887..79ba29998`. Phases 1, 2, 3, 7 and 9 stand in the base at `7a4e4c274` and were read by rounds 1 to 17. Carried from those rounds: where each start of git asks the rule, and what `mergedApart`, `byName` and the passed-over failure of a list do.

## Findings

### 1. The head of `git-hooks.ts` and `gaps.md` say that a relative hooks folder runs the stage's hook at the making of a worktree, and git runs the main checkout's

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/git-hooks.ts:17`, `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/gaps.md:115`
evidence: executed `git worktree add ../wt stage`, the first row of *Probes*; executed `git grep -n -o -E ".{0,70}(relative path|a fetch or a push|names from the main checkout|remote's own side).{0,90}" -- docs/architecture.md docs/architecture.ko.md apps/desktop/src/daemon/git-hooks.ts apps/desktop/src/daemon/worktree-making.ts agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/changelog.md agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/gaps.md`; read `apps/desktop/src/daemon/worktree-making.ts:17`
```

Why it matters: this phase wrote in `worktree-making.ts:17` that git, when it writes the files itself, runs the hook of the main checkout where the hooks folder is a relative path. The whole two-step making stands on that. `git-hooks.ts:17` still says the opposite: "The hooks a configuration names, and those of a hooks folder named by a relative path, can then be files of the commit the worktree is made from". The new sentence is the true one. With `core.hooksPath` set to `hooks` and a branch that rewrote `hooks/post-checkout`, `git worktree add` ran the main checkout's file. Only the hook that the configuration names by a relative command ran as the branch holds it. A builder who reads the rule's own head would take a relative hooks folder for an open way at the making, or would think that writing the files from inside the worktree loses nothing.

`docs/architecture.md:165` and `changelog.md:7` say that a hook "can be a file of the commit the worktree is made from". That stays true, by the hook a configuration names, so neither changes. The search is a sample: a statement of the fact in other words escapes it.

```text
apps/desktop/src/daemon/git-hooks.ts:17-18, in the place of the sentence that opens "The hooks a configuration names":
// A hook a configuration names by a relative command can then be a file of the
// commit the worktree is made from. One of a hooks folder named by a relative
// path is the main checkout's.

gaps.md:115, in the place of the sentence that opens "A hook of a hooks folder that a relative path names":
A hook that the configuration names by a relative command runs there as the stage committed it. One of a hooks folder that a relative path names is the main checkout's.
```

```aicd
verdict: fixed b4a5aa807
answer: the head of `git-hooks.ts` and the row of `gaps.md` now say that a hook the configuration names by a relative command can be the branch's file, and that one of a hooks folder named by a relative path is the main checkout's. The search of the evidence line, run again after the last fix, prints in `gaps.md` the corrected row and two rows on `ssh` and on a full path in `PATH`; in `git-hooks.ts` the sentence on `pathAt`; and in `changelog.md` and `docs/architecture.md:168` sentences on a relative folder of `PATH`. Each stands, since none speaks of a hook. The first two nits, on `gaps.md:131` and `gaps.md:117`, are corrected in the same commit.
```

### 2. Three sentences on the programs say more than the tree holds: the release note's title, its "a fetch", and the policy's one exception

```aicd
severity: must
kind: acted-on record
location: `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/changelog.md:1`, `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/changelog.md:10`, `docs/architecture.md:168`, `docs/architecture.ko.md:168`
evidence: executed `node <scratch>/p2/test_tmp_ways.mjs <scratch>/p2`; executed `git grep -n '"fetch"\|"ls-remote"\|"push"' -- apps/desktop/src/daemon`; executed `git grep -n "fetchForHold(\|fetchRef(\|\.fetch(" -- apps/desktop/src/daemon`; read `apps/desktop/src/daemon/daemon-bring-up.ts:167`, `apps/desktop/src/daemon/daemon-prerequisites.ts:431`, `apps/desktop/src/daemon/daemon-creation.ts:404`, `apps/desktop/src/daemon/git-programs.ts:42`
```

Why it matters: the owner reads the release note, and an agent acts on the policy.

- The title now says that Owlery's "commits, merges and reads" "start the programs that git's configuration names from the main checkout". A merge program is one of them, and it starts in `/`, as `docs/architecture.md:168` and line 13 of the same note say. `core.fsmonitor` does not start at all.
- "a fetch or a push of Owlery's ran the copy in the worktree": no fetch of Owlery's own starts in a worktree. Each passes the repository's folder, which is the main checkout, and there the program always was the main checkout's. What ran the worktree's copy is a push, and the read of the remote's branch before one (`pull-request-send.ts:316`). Only git itself can fetch there, for a missing object of a partial clone.
- The policy's bold sentence says that a program the configuration names "to reach a remote" starts in the main checkout, and it excepts only "a command that stands in for the remote's own side, such as `remote.<name>.receivepack`". `core.gitProxy` names a program that reaches the remote and stands on no side of it, and it ran as the stage left it. The release note and `gaps.md` name it.

The fix pass also reads line 119 of `frame/plan.md`, which says "at a push, a fetch, a read of a remote" for the pull request's title. It is a row of *Nits*.

```text
changelog.md:1
# Changelog: Owlery's own commits, merges and reads run none of a repository's hooks in a work item's worktree, and a script of the repository that filters files, signs or reaches a remote starts from the main checkout

changelog.md:10, the sentence that opens "Where one is a script of the repository"
Where one is a script of the repository, a push of Owlery's, and its look at the branch on the remote, ran the copy in the worktree, as an agent had left it.

docs/architecture.md:168, the opening of the last sentence
The rule does not reach a command that stands in the place of the remote itself, such as `core.gitProxy` or `remote.<name>.receivepack`, or a program whose file

docs/architecture.ko.md:168, the same place
이 규칙은 `core.gitProxy`나 `remote.<name>.receivepack`처럼 원격 자체를 대신하는 명령에는 닿지 않고,
```

```aicd
verdict: fixed 260c39d4f
answer: the three sentences read as the record gives them, in the release note's title, in its line 10 and in the last sentence of `docs/architecture.md:168` with its Korean twin. The searches of the evidence line, run again, print the daemon's own fetches, each of which passes the repository's folder, and the two pushes and one `ls-remote` of a worktree (`github.ts`, `hand-push.ts`). the head of `git-programs.ts` says "A program that stands in for the remote itself" and stands. The third nit, on `frame/plan.md:119`, is corrected in `528f45198`. Two frame lines that the pass does not write still name a fetch: line 28 of `routing.md` and row 8 of `frame/plan.md` *Phases*. The row is true of a git in a worktree that fetches, which a case holds.
```

### 3. A hook of the person's own commit no longer finds a tool that `PATH` names by `~/bin` or by a relative folder, so the commit is refused where it was made before

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/git-programs.ts:368`, `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/changelog.md:11`, `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/frame/plan.md`
evidence: executed `node <scratch>/p2/test_tmp_path.mjs <scratch>/p2`
```

Why it matters: `leadingNowhere` rewrites `PATH` for the whole git, so also for the hooks that a person's commit, save and push keep. Both cases below made the commit at `9eb0e8887`. At the target the hook says `command not found` and git refuses the commit.

- `PATH` holds `~/bin` as it is written, which `export PATH="~/bin:$PATH"` leaves. `bash` reads that as the person's home, so a hook that starts with `#!/bin/bash` finds its tool there. The change makes it `<the main checkout>/~/bin`, a folder that nobody has. The person's home is no place a stage writes, so nothing is gained. The first snippet gives `bash` what it read before and still keeps a folder named `~` of the worktree out. With it the commit was made again.
- `PATH` holds `./node_modules/.bin`, and the tool is installed in the worktree alone. S42 asks for the main checkout's folder, so the code stays. The release note says this of `git` and `gh` alone, and its line 6 says that the person's own acts run the hooks "as before". A person whose commit is refused finds no word on it. *Operational impact*, which goes into the pull request's body, does not name it either.

```ts
// apps/desktop/src/daemon/git-programs.ts, leadingNowhere, in the place of its last loop.
// It assumes that HOME is a full path, as git does.
  const home = env.HOME;
  // `bash` reads a folder of `PATH` that opens with `~` as the person's home.
  const at = (folder: string): string => (isAbsolute(folder) ? folder : home !== undefined && /^~(?:\/|$)/u.test(folder) ? join(home, folder.slice(1)) : resolve(main, folder));
  for (const name of FOLDERS) if (env[name] !== undefined) made[name] = env[name].split(":").map(at).join(":");

// changelog.md:11, after its last sentence:
// The hooks of your own commit, save and push look for their tools in the main checkout's folder too, so a tool that such a folder holds in the worktree alone is not found.

// frame/plan.md, *Operational impact*, among the entries of phases 7 to 10:
// - **A person whose `PATH` names a folder by a relative path**, such as `./node_modules/.bin`. At Owlery's git and `gh` in a worktree it is the main checkout's folder, also for a hook of the person's own commit, save and push. A tool installed in the worktree alone is not found there.
```

A case for it belongs in `apps/desktop/test/git-remote-programs.test.ts`, beside "is no `git` and no `gh` of the worktree in a folder that PATH names by a relative path".

```aicd
verdict: deferred #2207
answer: a `should` past the chain's third finding, so the code stands as the round read it, and #2207 of this release holds the mend, which was written and taken out again. The release note and *Operational impact* say that a hook looks for its tools in the main checkout's folder. `gaps.md` names a folder that opens with `~`.
```

### 4. No case holds that a settle's worktree is made under the settle's own limit and is ended by the daemon's close

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/release-settle-worktree.ts:103`, `apps/desktop/src/daemon/worktree-making.ts:52`, `apps/desktop/test/release-settle-worktree.test.ts`
evidence: executed the last row of *Probes*, breaks 1, 2 and 7 of seven, each with no case that failed; read `apps/desktop/test/daemon-release-settle-judgment.test.ts`
```

Why it matters: this phase moved the settle's making from `releaseGit` to `addWorktree`, and hands it the limit and the close's signal by hand. With `ended` replaced by `undefined`, with `limitMs` left out, and with `runAdd` passing over the limit it is given, each case of `release-settle-worktree.test.ts` still passed. A later change can drop either and nothing says so: the daemon's close would then no longer end the making by its signal. The code at the target is right, by reading. The three breaks ran against that file alone; the other file that makes such a worktree was read, and it closes the daemon at no point where one is being made.

Two more breaks no case failed on are small and need no case of their own. `GIT_EXEC_PATH` left out of `FOLDERS` is one more line in the case on `PATH`. The removal of the empty worktree run under the making's signal leaves nothing either, since the caller takes back what stands.

```text
apps/desktop/test/release-settle-worktree.test.ts, one table of two rows, with `gitThat` of `hanging-hook.ts` for a `worktree add` that hangs:
- the reach holds a short `limitMs`: the making throws the words of a git that was not done within its limit;
- the reach holds an `ended` that the case aborts once the git hangs: it throws "git worktree add was ended as Owlery's daemon closed".
In both no worktree of the settle's name is listed afterwards.
```

```aicd
verdict: deferred #2207
answer: a `should` past the chain's third finding. The code is right as the round read it, and #2207 holds the two cases, which were written and taken out again.
```

## Confirmations

What matched: whether the change does what the issue asks, in each case its words cover for this phase. Run: `core.sshCommand`, `GIT_SSH_COMMAND`, `GIT_SSH`, a helper by its name, by a full path, by `!` and by a function, `core.askPass`, `GIT_ASKPASS`, `SSH_ASKPASS`, a git that `gh` starts, a relative folder of `PATH`, and a filter that an include names for a new worktree alone, on a branch the remote alone holds. In each the main checkout's program ran and the stage's did not. Read: `du`, `GIT_CONFIG`, `GIT_CONFIG_PARAMETERS` and an include on the branch, with their cases. What still runs a stage's file on the way to a remote stands in `gaps.md`: `core.gitProxy`, `receivepack` and `uploadpack`, `ext::`, and what the person's own `ssh` configuration names. `GIT_PROXY_COMMAND` is a row of *Nits*. A push that git carries into a submodule starts none, since git refuses the push of a commit by its id there first.

What matched: whether what worked before still works, but for finding 3. Twenty forms of a program for the login and twenty-five of an `ssh`, each with a port and without one, gave the same arguments, the same exit code and the same answer as git alone. Among them were quotes, a function over several lines, an emptied list, a helper for one address, for a wildcard address, for a user and for a path, a proxy, an identity, each value of `ssh.variant` and a program that knows no `-G`. A command that `sh` cannot read fails at both, by other words where the address has a port. What a person sees of a helper that fails now opens with `cd '<the main checkout>' || exit 1;`. A making that a hook refuses or a filter fails leaves no branch, no upstream and no worktree. The merge of `origin/release/next` at `0be7aa1e4` into the target has no conflict.

What matched: whether the tests protect the change, but for finding 4. Read as claims: the 28 breaks of `trail/phases/phase-8.md`. Of the round's own seven, a case failed on the two that change what a person or a stage meets: the arguments not handed to the rule, so that a program of a new worktree's commit is not seen, and git's words of a settle's failure without the command.

What matched: what the readings cost. The rule takes 9 ms at each git where a helper is named by a full path, as `gh auth setup-git` writes it, in a repository of 60 worktrees, and took 1.5 ms before. The difference is the reading of each worktree's place. Where an include asks for the branch, each git takes one more `git config`, and a `git status` 72 ms in the place of 34 ms. The kept reading it replaces could be wrong. Where an include asks for the git directory, as `gitdir:~/work/` for another address of a person's commits does, a making of 2,000 files took 0.73 s in the place of 0.43 s. None of these is a finding.

What matched: whether a stop, a limit or a failing filter in the two-step making leaves something. Read in `worktree-making.ts` and `under-way.ts`: the close ends the reading in the empty worktree at once, its removal is a git that deletes, which a stop waits for, and the second making does not start once the close fired. The caller then takes back what stands, as before.

Cases that drive another program:
- `apps/desktop/test/git-remote-programs.test.ts` "leaves nothing where the daemon's close ends git in one of them": the `abort` at line 450 stands on the stand-in's git hanging at the step, shown reached by the wait at line 449; the reads of git's list and of the folder at line 452 stand on the making's end, shown reached by the wait at line 451
- `apps/desktop/test/git-remote-programs.test.ts` "leaves nothing where git is ended at the limit in one of them": the reads at line 441 stand on the making's end and on the end of the git that hung, shown reached by the waits at lines 438 and 440
- none in `apps/desktop/test/git-programs.test.ts`: values that a unit gives, and a shell each case waits for

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` the pull request of a work item in the daemon; the change is one import and where `gh` is looked for.

One subject: `apps/desktop/src/daemon/github.ts` the daemon's calls of `gh` and of the git beside them; the change is which environment a call of `gh` gets.

What matched: each line of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`. All five pair a table of `git-programs.test.ts:799` with a table of another file, since both take their title from the row (`%s`). None is a pair of facts.

- `chain-start-refusal.test.ts:132`: it holds what ends a refusal of a chain's start, and the other which letters of a command name a worktree.
- `cut-files-merge.test.ts:210`: it holds what a press of "Merge" does after a cut stage.
- `left-steps.test.ts:180`: it holds which change of `decisions.md` leaves an inspection standing.
- `left-steps.test.ts:285`: it holds which change of that file ends one.
- `stay.test.ts:20`: it holds what a daemon that is not at work still waits for.

One case holds less than its title says and is no finding: "does not run at a fetch" calls `fetchBase` with a worktree, which no caller in the app does. It still holds `core.alternateRefsCommand`, which no other case starts.

## Nits

| What differs | Location |
|---|---|
| "A `SIGKILL` of the daemon and a power cut are such ends, and each left a half-written worktree before this phase too." A `SIGKILL` of the daemon left a whole one before, since git runs on without it. Run: at `9eb0e8887` the worktree stood whole, at the target without its files. In its place: "Before this phase a `SIGKILL` of the daemon left a whole worktree, since git went on without it, and a power cut a half-written one." | `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/gaps.md:131` |
| The row on a command in the place of the remote names what the configuration sets. `GIT_PROXY_COMMAND` of the environment does the same as `core.gitProxy`, and it ran the stage's file. To add after "`core.gitProxy`": "or `GIT_PROXY_COMMAND` of the environment". | `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/gaps.md:117` |
| "at a push, a fetch, a read of a remote": no fetch of Owlery's own starts in a worktree (finding 2). In its place: "at a push, a read of a remote". | `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/frame/plan.md:119` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the built-app files at the target. | `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/gaps.md` *Not verified* | the broad run |
| Whether `git-lfs`, which reads `core.sshCommand` itself at a push over SSH, takes a command that opens with `cd`. The program is not installed on this machine. The rule tells it the form of `ssh` by `GIT_SSH_VARIANT`. | `apps/desktop/src/daemon/git-programs.ts:400` | the orchestrator |

## Probes

`<scratch>` is the round's own folder, `<scratch>/p2/target.cjs` a bundle of the daemon's units at the target and `<scratch>/p2/base.cjs` one at `9eb0e8887`. Each probe has a home, a configuration and remotes of its own, and none reaches another host.

| Command | Result |
|---|---|
| `git worktree add ../wt stage` with git 2.54.0 in `<scratch>/p1/repo`, whose `core.hooksPath` is `hooks`, whose `hook.x.command` is `sh hooks/cfg.sh`, and whose branch `stage` rewrote both files | `STAGE configured hook`, `MAIN relative hook` |
| `node <scratch>/p2/test_tmp_reach.mjs <scratch>/p2`: `git credential fill` and `git ls-remote` in a worktree, with git alone and with what `hookEnvironment` gives, for 20 programs of a login and 25 forms of `ssh` | the same arguments, exit code and answer in each; the file read by a relative path is the stage's with git alone and the main checkout's with the rule; git's words name the command with its `cd` |
| `node <scratch>/p2/test_tmp_ways.mjs <scratch>/p2` | `core.gitProxy` and `GIT_PROXY_COMMAND` each ran the stage's file; a push with `push.recurseSubmodules=on-demand` and a submodule whose commit was not pushed ended with `src refspec '<commit>' must name a ref` and started nothing of the submodule |
| `node <scratch>/p2/test_tmp_path.mjs <scratch>/p2`: a commit that keeps the hooks, whose `pre-commit` calls a tool of a folder of `PATH` | `at the base:` made for `./node_modules/.bin` and for `~/bin`, `at the target:` refused for both, `command not found`; with the snippet of finding 3, made for `~/bin` |
| `node <scratch>/p2/test_tmp_make2.mjs <scratch>/p2 <base or target>`: `createWorktree` on a branch the remote alone holds, with an include on the branch | `at the base:` the stage's filter ran, `at the target:` the main checkout's; refused by the hook or by the filter, it left no branch, no upstream and no worktree; made, it has its upstream |
| `node <scratch>/p2/test_tmp_kill.mjs <scratch>/p2`: the process that makes a worktree is ended by SIGKILL | `at the base:` a whole worktree, `at the target:` one with no files, listed, each file shown as deleted |
| `node <scratch>/p2/test_tmp_cost.mjs <scratch>/p2` | the times of *Confirmations*, each the middle of 25 to 60 runs, and of 7 for a making |
| `node scripts/documents-check.mjs` | exit 0 |
| `node scripts/test-in-electron.mjs` from `apps/desktop`, on copies of `release-settle-worktree.test.ts`, `git-programs.test.ts` and `git-remote-programs.test.ts`, each reading a copy of `src/daemon` with one place changed: (1) the settle gives no `limitMs`, (2) it gives no `ended`, (3) it does not put the command before git's words, (4) `bounded-git.ts` hands `withoutHooks` no arguments, (5) `FOLDERS` without `GIT_EXEC_PATH`, (6) the removal of the empty worktree under the making's signal, (7) `runAdd` passes over the limit it is given | (3) failed "throws git's words and leaves no worktree where git cannot make it", (4) failed "does not run at the making of a worktree of its commit"; no case failed on (1), (2), (5), (6) and (7); 394 cases passed |
