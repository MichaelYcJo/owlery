# Design: the reads of a branch's changes write nothing and miss no submodule

The tree as read at `c81c330f1`.

## Scope

In:

1. **A read of the worktree's changes leaves the worktree's index as it is** (#1204). Each `git diff` the daemon runs that compares the worktree with something runs on a copy of the index and takes no optional lock. Those are the source "unstaged" of the tab "Changes" (`apps/desktop/src/daemon/diff-reads.ts`), the read a stage of one hunk makes (`apps/desktop/src/daemon/index-acts.ts`), the read of the unmerged paths (`apps/desktop/src/daemon/merge-sides.ts`), and the marks of the tab "Files" (`apps/desktop/src/daemon/file-reads.ts`), which run on a copy today. The copy moves out of `file-reads.ts` into a module of its own, `apps/desktop/src/daemon/index-copy.ts`. Each diff of the tab "Changes" and of a stage or an unstage takes `--submodule=short`. Under `diff.submodule=diff` git would run a diff inside the submodule, which writes the submodule's index, and under `diff.submodule=log` the tab would say that the source no longer changes the submodule.
2. **A `git status` of the daemon that only reads takes no optional lock.** Three calls do today: `apps/desktop/src/daemon/commit-reads.ts` (the paths no commit holds), `apps/desktop/src/daemon/worktree-loss.ts` and `apps/desktop/src/daemon/worktree-archive.ts`. Each takes `--no-optional-locks`, as every other `git status` of the daemon does.
3. **The daemon's git names a moved submodule pointer whatever the settings say** (#783). H1 stands in one module, `apps/desktop/src/daemon/submodule-pointers.ts`. The daemon's one start of a reading git (`apps/desktop/src/daemon/bounded-git.ts`) and the start of the release's git (`apps/desktop/src/daemon/release-close-github.ts`) apply it, so no caller passes the option.
4. **The pull request check names it by the same rule.** H1 stands in `pr-check/lib/gitcmd.py`, which already builds the commands whose output the check parses.
5. **The rule is written where a person reads what lapses an inspection**: `## Rule changes`. The list of the check's test files in `pr-check/README.md` *The cases*, and that of the files that run the check in `scripts/suite-reads.mjs`, take the new test file.

Out:

- **What the worktree alone holds of a submodule under a setting that hides it.** The source "unstaged", `git status` and the snapshot of a turn follow the person's setting, as git does (S6).
- **The check's `--worktree` mode and the stale index.** A person runs it by hand before a commit; neither the daemon nor GitHub does. Its reading of the submodule is in (S5).
- **`scripts/gate-course.mjs` and the other scripts of this repository.** They read Owlery's own repository, which holds no submodule, and are no part of the daemon or of the check.
- **The git a role's session runs in its own shell.** The daemon's prompt gives the session the paths and the diff, which this work makes whole.

## User scenarios & acceptance *(mandatory)*

"The two settings" are `diff.ignoreSubmodules=all` in git's configuration, and `ignore = all` for the submodule in `.gitmodules`.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 the tab "Changes" writes nothing | Given a worktree whose index is stale (a tracked file with the same bytes and another time), when the tab's list and one file's hunks are read from each of its sources, then the index's bytes, its lock and the refs are as they were, and the answers are what they are today | a case with a real worktree, and one through a running daemon |
| S2 a read beside another git | Given an `index.lock` another git holds in the worktree, when the source "unstaged" is read, then it answers, and the lock stands | a case |
| S3 a submodule's own index | Given a populated submodule whose own index is stale, when the source "unstaged" or a folder of the tab "Files" is read, then the submodule's index is as it was | a case |
| S4 the other reads of the worktree | Given a stale index, when the unmerged paths, the paths no commit holds, and what a removal or an archive would lose are read, then the index is as it was | a case for each module |
| S5 a moved pointer is named | Given either of the two settings and a submodule whose pointer the branch moved in a commit, then its path is named by the branch's changed files, the paths and the diff a round and an inspection are handed, the paths a push sends, the source "branch" and "commit" of the tab "Changes", the marks of the tab "Files", and the pull request check, under `--worktree` too | cases that run the daemon's reads on real repositories, and the check as its own process |
| S6 the worktree alone | Given either setting and a submodule checked out at another commit than the index names, with nothing staged, then the source "unstaged" names no change there, as today. With no setting it names it, as today | a case |
| S7 an inspection lapses | Given a cleared inspection and either setting, when a later commit of the branch moves the pointer, then the daemon reads the inspection as lapsed at the submodule's path, and the check refuses the ready pull request and names the path | one history, read by both |
| S8 a staged pointer | Given either setting and a pointer moved in the index, then the source "staged" names it, and the person's commit from the tab commits it, where it is refused today with "nothing is staged" | a case |
| S9 a submodule with untracked files | Given no setting and a submodule that holds an untracked file and stands at the pointer's commit, then neither "Changes" nor "Files" marks it, as today | a case |
| S10 a copy that cannot be made | Given an index that stands and cannot be copied, as on a full disk, then the read fails with why, and never answers that nothing changed. A worktree with no index file is read as today | a case |

## User flow

The work changes no flow a user follows: a list that left a path out names it.

## What the daemon could do beyond the issue

- **Count a moved submodule pointer as a change whose lines git does not count.** Git counts a pointer's move as one line added and one removed, whatever the submodule's new commit brings, so under `Small change` such a commit can stand without a verifying round. It is a rule of its own on what is small, in both `small-change.ts` and `small_change.py`, and is not taken here.
- **Say in the removal's dialog what a hidden submodule holds.** `git status` leaves a submodule under either setting out, so the dialog does not name work that stands in it alone. It is a read of the person's worktree and no read of a branch's changes, so it is not taken here.
- **Show the commits a moved pointer brings.** The daemon could list the submodule's commits between the two pointers in the tab "Changes" and in a round's prompt. It is a feature.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **What git is told of submodules**, by the command it runs. `diff-tree`, `diff-index`, `log` and `show`, and a `diff` that has `--cached` or `--staged`, two revisions, or a range with `..`: `--ignore-submodules=none`. A `diff` with one revision, which compares a commit with the worktree: `--ignore-submodules=untracked`, git's own default, held against both settings. A `diff` with no revision, which compares the index with the worktree, and every other command: nothing. The option goes directly after the command's name. Git's own options before that name, such as `-C <folder>`, `-c <key=value>` and `--literal-pathspecs`, are passed over, and nothing after `--` is read as a revision. The value of an option that takes it as the next argument is no revision either, every other argument before `--` counts as one, and `diff --no-index`, which compares two files of the disk, gets nothing. A command that already carries an `--ignore-submodules` option is left as it is. The daemon and the check hold the same rule, each in its own language | phase 3, which builds it in Python as phase 2 did in TypeScript |

## Rule changes

- add
  file: docs/aicd.md
  section: The three states, as Owlery reads them
  to: **A submodule's moved pointer is a change like any other, and no setting of git hides it.** Wherever Owlery or the check reads what a commit or git's index changed, it names the submodule's path, whatever `diff.ignoreSubmodules` or `.gitmodules` says. A branch can write the line of `.gitmodules` itself, so a reading that followed it would let a branch change a submodule with no round and no inspection told of it.
    check: apps/desktop/test/submodule-pointers.test.ts apps/desktop/test/pr-check-submodules.test.ts
- add
  file: docs/aicd.ko.md
  section: Owlery가 읽는 세 상태
  to: **서브모듈의 포인터가 옮겨진 것도 여느 변경과 같은 변경이고, git의 어떤 설정도 그것을 감추지 못합니다.** Owlery와 검사는 커밋이나 git의 인덱스가 바꾼 것을 읽는 곳마다, `diff.ignoreSubmodules`나 `.gitmodules`에 무엇이 적혀 있든 서브모듈의 경로를 밝힙니다. `.gitmodules`의 줄은 브랜치가 스스로 쓸 수 있으므로, 그 줄을 따라 읽으면 브랜치가 서브모듈을 바꾸고도 어느 회차와 검수도 그 사실을 듣지 못합니다.
    check: apps/desktop/test/submodule-pointers.test.ts apps/desktop/test/pr-check-submodules.test.ts

## Statements of a rewritten fact

### R1 What a read of the worktree's changes writes

*Scope* item 1.

```
git grep -n -E "onIndexCopy|writes nothing: no|nowhere and writing nothing|refreshes the index|index it reads" -- . ':!agentory'
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/diff-reads.ts`, the module comment, "Every read runs in the work item's worktree and writes nothing" | rewritten: it says by what means the index, its lock and the refs stay as they were, which *Done when* of #1204 asks for |
| `apps/desktop/src/daemon/file-reads.ts`, the module comment, "nowhere and writing nothing: no file, no ref" | rewritten: it cites the module that holds the copy, and says no more why a copy is made |
| `apps/desktop/src/daemon/file-reads.ts`, "Runs `read` with the name of a copy of the worktree's index" | removed, the first row of `## Removes` |
| `apps/desktop/src/daemon/file-reads.ts`, the declaration "async function onIndexCopy" | removed, the first row of `## Removes` |
| `apps/desktop/src/daemon/file-reads.ts`, the call "onIndexCopy(worktree, (index) => run(worktree" | rewritten: it calls the new module |
| `apps/desktop/test/file-reads.test.ts`, "so a read of git that refreshes the index would write it" | stands: it says why the case sets the file's time |
| `apps/desktop/test/chain-command-drops.test.ts`, "A status that refreshes the index writes it" | stands: it is on the case's own `git status` |
| `apps/desktop/test/merge-drops.test.ts`, "A status that refreshes the index writes it" | stands, for the same reason |
| `apps/desktop/test/merge-tree.test.ts`, "A status that refreshes the index writes it" | stands, for the same reason |

### R2 Where the option on submodules is passed

*Scope* items 3 and 4.

```
git grep -n "ignore-submodules" -- . ':!agentory'
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/base-gained.ts`, "The arguments of git's listing of the paths at which two commits differ" and the constant under it | removed from the constant, the second row of `## Removes`; the comment is rewritten to cite the rule |
| `apps/desktop/src/daemon/merge-drops.ts`, the listing of a commit's resolution, "show", "--remerge-diff" | removed, the second row of `## Removes` |
| `apps/desktop/src/daemon/merge-drops.ts`, the listing of a merge under way, "diff", "--cached", "--name-only" | removed, the second row of `## Removes` |
| `apps/desktop/src/daemon/merge-drops.ts`, the module comment, "`git show --remerge-diff --no-renames --ignore-submodules=none` lists" | stands: git still runs with the option |
| `pr-check/lib/base_gained.py`, "git's listing of the paths at which two commits differ" and the constant under it | removed from the constant, the second row of `## Removes`; the comment is rewritten to cite the rule |
| `apps/desktop/src/daemon/merge-resolution.ts`, "The command that prints each path where a merge commit differs" and the two commands | stands: `docs/aicd.md` quotes the command whole, and the module holds it as quoted |
| `pr-check/lib/merge_resolution.py`, "The command that prints each path where a merge commit differs" | stands, for the same reason |
| `docs/aicd.md` *The three states, as Owlery reads them*, "It is the paths `git show --remerge-diff --ignore-submodules=none" | stands: it is the command a reader can run |
| `docs/aicd.ko.md` *Owlery가 읽는 세 상태*, "`git show --remerge-diff --ignore-submodules=none" | stands, for the same reason |

### R3 What the check's builder of git commands holds against a configuration

*Scope* item 4.

```
git grep -n -E "commands? (these|those) keys change|which subcommands they reshape|names which keys" -- . ':!agentory'
```

| Statement | The build |
|---|---|
| `pr-check/lib/gitcmd.py`, the module docstring, "This module is the one place that names which keys reshape" | rewritten: the module also holds H1, which takes an option, since only a key that names the submodule undoes its `ignore` in `.gitmodules` |
| `pr-check/lib/gitcmd.py`, the module docstring, "subcommands these keys change are `log` and `status`" | rewritten: it stays true of the keys, and the docstring names the commands H1 reaches beside it |

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| the copy of the index and its comment | `apps/desktop/src/daemon/file-reads.ts#onIndexCopy` | `apps/desktop/src/daemon/index-copy.ts` |
| the option passed by single callers | `apps/desktop/src/daemon/base-gained.ts#DIFFER`, `apps/desktop/src/daemon/merge-drops.ts`, `pr-check/lib/base_gained.py#DIFFER` | H1 gives the option at the start of the command. The case of `merge-drops.test.ts` that holds a hidden pointer stands unchanged. `pr-check-base-gained.test.ts` held none, and gains a case whose branch hides the submodule in `.gitmodules`, read by the check and by the daemon |

Framed 2026-12-25 by framer, before the build.
