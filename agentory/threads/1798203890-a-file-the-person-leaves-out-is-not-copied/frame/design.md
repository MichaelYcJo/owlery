# Design: a file the person leaves out of the copied files is not copied (#2033)

The tree as read at `0c593efe8`.

## Scope

The words of this frame: the **repository's patterns** are the text `.worktreeinclude` holds in the main checkout, and the **person's patterns** are the text of "Your files to copy" in the repository's settings. A line of the person's patterns that opens with `!` is a **leave-out line**, and each other line that is no comment and not blank is a **take-in line**. A path is **left out** where the last line of the person's patterns that matches it, or a folder above it, is a leave-out line.

In:

1. A path that is left out is copied into no new worktree, whichever text names it, a folder above it or a pattern. The repository's patterns are read apart, as git reads them alone. The person's lines then act on the result in their order: a take-in line adds what it matches and git ignores, and a leave-out line takes out what it matches, with all that stands below it. Decisions C1 to C4 of `frame/plan.md`, rows S1 to S7.
2. A folder that holds something left out is no longer copied whole. What stands in it is listed and copied by its parts, down to the left-out path, and a folder below that holds nothing left out stays one path. Decision C2, rows S1 and S8.
3. A folder that either text names, and that git does not ignore whole, gives what git ignores in it, a folder ignored whole as one path, and nothing else of it. Until now such a folder gave nothing with no word, or, where git ignores what stands in it by a pattern such as `keep/*` and takes a file back, came whole with that file. `docs/architecture.md` *State lives in three places* promises both already: each path that a pattern matches and git ignores, and no other. Decision C5, rows S12 and S13.
4. Which paths of the main checkout a new worktree gets is a subject of its own, and stands in `apps/desktop/src/daemon/included-paths.ts`. The copy itself stays in `apps/desktop/src/daemon/worktree-setup.ts`. The copy into a new worktree, the copy into a worktree kept ready and the reading of what that one was made from take their paths from the new module, so none of them reads the patterns for itself.
5. The sentence under "Your files to copy", the two READMEs and the policy documents say what a leave-out line does. Row S9.

Out:

- **The repository's own `!` lines.** Other tools read `.worktreeinclude` too, so its text keeps git's meaning, in which a `!` line takes nothing back from a folder named whole.
- **A worktree that exists already.** A file copied into it before the person left it out stays there: it is the work item's own copy, and a person may have changed it.
- **A tracked file.** Git checks it out, and no pattern has a part in it.
- **What a setup command makes or copies itself.** The command is the person's or one they approved.

## User scenarios & acceptance *(mandatory)*

Where a row before S12 names a folder to copy, git ignores that folder whole.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1. A file in a folder the repository names whole | Given `.worktreeinclude` holds `config/` and the person's patterns hold `!config/prod.env`, when a work item is created, then its worktree holds everything else of `config/` and no `config/prod.env`, and the setup's list of copied paths names the parts copied and neither `config/` nor `config/prod.env` | A case that creates a work item through a running daemon, and the run on the real path of `frame/plan.md` |
| S2. A file the repository names, and one a pattern names | Given `.worktreeinclude` holds `config/prod.env`, or `*.env`, and the person's patterns hold `!config/prod.env`, then the file is not copied, and with `*.env` each other match is | The case of S1, in the same table of inputs or beside it |
| S3. The person's own folder | Given no `.worktreeinclude`, and the person's patterns hold `config/`, then `!config/prod.env`, then the result is that of S1 | A case that reads the paths with git |
| S4. A folder left out | Given `.worktreeinclude` holds `config/`, `config/prod.env` or `*.env`, and the person's patterns hold `!config/`, then nothing below `config/` is copied | A case that reads the paths with git |
| S5. A later line takes in again | Given the person's patterns hold `!config/`, then `config/dev.env`, then of `config/` `dev.env` alone is copied. Given `!config/dev.env`, then `config/dev.env`, it is copied. In the other order it is not | A case that reads the paths with git |
| S6. A leave-out line that matches nothing | Given `!nothing`, or a line for a file no text takes in, then the paths are those without the line, a folder as one path, and nothing fails | A case that reads the paths with git |
| S7. What git reads in a line | Given a left-out file whose name is Korean and stands decomposed on the disk, one that opens with `#` or `!`, one that stands in a clone of another repository inside a named folder, or a repository where git ignores case and the line is written in another case, then the file is left out. A git exclude file of the person's account changes no answer | A case that reads the paths with git |
| S8. A worktree kept ready | Given a repository that keeps a worktree ready and S1's patterns, then the ready worktree holds no `config/prod.env`, a change of that file leaves the ready worktree as it is, and a change of another file of `config/` has it made again. One that an earlier build made with the file in it is given to no work item, and is made again | Cases of the keeper of ready worktrees |
| S9. The hint | Given the repository's settings, then the sentence under "Your files to copy" says that a line that opens with `!` keeps a file, or a folder with all it holds, from being copied, also where the repository names the folder it stands in, and that a later line of the person's takes one in again. It no longer says that the person's patterns are read after the repository's | A case that reads the sentence |
| S10. Failure | Given that git cannot answer for the repository's patterns or for any line of the person's, then nothing is copied and the setup fails with why, as today. In a folder to copy, where the person has a leave-out line: a folder the person may not read, or that is gone, is listed as it is, and its copy fails with the error, and a folder that cannot be read for any other cause, as where too many files are open, has nothing copied and the setup fail with why | A case that reads the paths with git |
| S11. A repository with no leave-out line of the person's | Given folders that git ignores whole and files, then the paths, their copy and the text of the list are as before this work: a `node_modules/` that git ignores whole stays one path and one clone | The cases that stand |
| S12. A named folder of which git ignores only some files | Given `.worktreeinclude` or the person's patterns hold `part/`, and `part/` holds files and a folder that git ignores beside untracked ones it does not, then the ignored files and that folder, as one path, are copied, whether or not git tracks a file of `part/`, and no tracked file and no file git does not ignore is. Given that git ignores nothing in it, nothing is copied and nothing fails. A leave-out line takes out of it as of any folder | A case that reads the paths with git, and one that creates a work item through a running daemon |
| S13. A named folder whose content git ignores but for one file | Given `.gitignore` holds `keep/*` and `!keep/k.txt`, `k.txt` untracked, and a text holds `keep/`, then the others are copied and `keep/k.txt` is not | A case that reads the paths with git |

## User flow

The work changes no flow a user follows: one sentence of the settings changes, and which files a new worktree gets.

## Data & interfaces

The work has no handover: it is one phase, and no format, field or message of the protocol changes.

## What the daemon could do beyond the issue

The work takes none of these.

- **Show in the settings which paths a new worktree would get now, and which the person's lines leave out.** The daemon can read both with the reading this work adds. It costs a message of the protocol, a place in the dialog and one reading of the named folders at each look.
- **Say that a leave-out line matches nothing that would be copied.** A mistyped line leaves the file copied, and nothing says so until the person reads the list of a work item's setup. It costs a sentence under the field and the same reading.
- **Name the worktrees that still hold a file the person has just left out.** The daemon knows each worktree and what its setup copied. It costs a reading of each worktree at a Save, and a decision on what the person can press.

## Rule changes

- change
  file: docs/architecture.md
  section: State lives in three places
  from: Patterns of the person's, in the syntax of `.gitignore`, are read after those of `.worktreeinclude`, so they add ignored paths to copy, and one that opens with `!` takes a path out.
  to: Patterns of the person's, in the syntax of `.gitignore`, add ignored paths to copy, and one that opens with `!` keeps what it matches, a folder with all it holds, from being copied, also where `.worktreeinclude` names a folder above it. A later pattern of the person's takes a path in again.
- change
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  from: 사람이 정한 패턴은 `.gitignore` 문법으로 적고 `.worktreeinclude`의 패턴 다음에 읽으므로, git이 무시하는 경로를 복사할 목록에 더하고, `!`로 시작하는 패턴은 경로를 목록에서 뺍니다.
  to: 사람이 정한 패턴은 `.gitignore` 문법으로 적고, git이 무시하는 경로를 복사할 목록에 더합니다. `!`로 시작하는 패턴에 맞는 것은 복사하지 않습니다. 폴더라면 그 안의 것도 모두 복사하지 않고, `.worktreeinclude`가 그 위의 폴더를 적었어도 같습니다. 사람이 그 뒤에 적은 패턴은 경로를 다시 넣습니다.
- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: and the person's patterns add to the repository's.
  to: and the person's patterns add to the repository's, or, with `!` in front, keep a file or a folder from being copied whoever named it.
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: 사람의 패턴은 저장소의 패턴에 더해집니다.
  to: 사람의 패턴은 저장소의 패턴에 더해지며, 앞에 `!`를 붙인 패턴에 맞는 파일이나 폴더는 누가 적었든 복사하지 않습니다.
- change
  file: docs/product.md
  section: File explorer and editor
  from: such as `.env`, copied from the main checkout.
  to: such as `.env`, copied from the main checkout, without those the person leaves out there.
- change
  file: docs/product.ko.md
  section: 파일 탐색기와 편집기
  from: 가운데 git이 무시하는 파일을 `.env`처럼 메인 체크아웃에서 복사해 받습니다.
  to: 가운데 git이 무시하는 파일을 `.env`처럼 메인 체크아웃에서 복사해 받고, 사람이 저장소 설정에서 뺀 것은 받지 않습니다.
- change
  file: docs/design.md
  section: Components and their states
  from: and that the patterns, in the syntax of `.gitignore`, add to the repository's; the second also says
  to: and that the patterns, in the syntax of `.gitignore`, add to the repository's, while one that starts with `!` keeps a file or a folder from being copied; the second also says
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 패턴은 `.gitignore` 문법으로 적어 저장소의 패턴에 더해집니다.
  to: 패턴은 `.gitignore` 문법으로 적어 저장소의 패턴에 더해지고, `!`로 시작하는 패턴에 맞는 파일이나 폴더는 복사하지 않습니다.

## Statements of a rewritten fact

### R1 how the person's patterns are read with the repository's

*Scope* items 1 and 5.

```
git grep -n -i -E 'leaves a file out|파일을 뺍니다|two (texts )?as one list|as one list in|takes a path out|takes out a path|takes out one that|목록에서 뺍니다|patterns add to|패턴에 더해집니다' -- README.md README.ko.md docs apps
```

| Statement | The build |
|---|---|
| `README.md`, "\"Your files to copy\" holds more patterns in the same syntax" | rewritten |
| `README.ko.md`, "이 패턴은 저장소의 패턴 다음에 읽으며" | rewritten |
| `docs/architecture.md` *State lives in three places*, "Patterns of the person's, in the syntax of" | rewritten |
| `docs/architecture.ko.md` *상태는 세 곳에 둡니다*, "사람이 정한 패턴은 `.gitignore` 문법으로 적고" | rewritten |
| `docs/product.md` *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call*, "The person's command runs in place of the repository's" | rewritten |
| `docs/product.ko.md` *바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널*, "사람의 명령은 묻지 않고 저장소의 명령 대신 돌고" | rewritten |
| `docs/design.ko.md` *부분과 그 상태*, "명령은 새 worktree에서 저장소의 명령 대신 돌고" | rewritten |
| `docs/design.md` *Components and their states*, "Under each, in the place and the form of a field's hint", which the search does not print and a read found | rewritten |
| `docs/architecture.md` *State lives in three places*, "A new worktree gets a copy of each path of the main checkout", which a read found, with its Korean edition | stands: the paragraph is of the repository's file, and the one on the person's setup says what theirs changes |
| `docs/product.md`, "A new worktree gets the ignored files its repository names", which a read found, with its Korean edition | rewritten |
| `apps/desktop/src/shared/protocol-repository.ts`, "The setup the person set for the repository", which a read found | rewritten |
| `apps/desktop/src/daemon/person-setup.ts`, "A command of the person's runs in place of the repository's, and patterns" | rewritten |
| `apps/desktop/src/daemon/worktree-setup.ts`, "The paths of the main checkout `repo` that a pattern of its" | rewritten |
| `apps/desktop/src/renderer/view/repository-setup.ts`, "One pattern a line, in the syntax of .gitignore" | rewritten |
| `apps/desktop/test/daemon-person-setup.test.ts`, "copies what the person's patterns match beside the repository's" | stands: a file the repository's pattern names is still taken out |
| `apps/desktop/test/worktree-setup.test.ts`, "reads the person's patterns after the repository's as one list" | rewritten: its assertions hold, and its title does not |

### R2 a copied folder is listed as one path

*Scope* item 2.

```
git grep -n -i 'a folder as one path' -- README.md docs apps
```

| Statement | The build |
|---|---|
| `apps/desktop/src/shared/protocol-work-item.ts`, "The ignored paths copied from the main checkout" | rewritten |
| `apps/desktop/test/worktree-setup.test.ts`, "copies from the main checkout each path a pattern matches that git ignores" | stands: no line of the person's has a part in the case |

### R3 the module that says which paths a new worktree gets

*Scope* item 4.

```
git grep -n -E 'includedPaths|withPatternsFile' -- README.md docs apps
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/worktree-setup.ts`, "as `includedPaths` lists them", with the units and the call | rewritten |
| `apps/desktop/src/daemon/ready-made-from.ts`, "person's patterns name (`worktree-setup.ts#includedPaths`)", with the import | rewritten |
| `apps/desktop/test/worktree-setup.test.ts`, the import of `includedPaths` | rewritten |

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The reading of the two texts as one list, from the module of the copy | `apps/desktop/src/daemon/worktree-setup.ts#includedPaths` | `apps/desktop/src/daemon/included-paths.ts`, which reads the two apart |
| The handing of the person's patterns to git beside the repository's | `apps/desktop/src/daemon/worktree-setup.ts#withPatternsFile` | `apps/desktop/src/daemon/included-paths.ts`, in the form its reading needs |
| The confirmation of each listed path by `git check-ignore`, which drops a folder that git ignores in part, and passes one that holds a file git does not ignore | `apps/desktop/src/daemon/worktree-setup.ts#includedPaths` | `apps/desktop/src/daemon/included-paths.ts`, which holds what the patterns name against what git lists as ignored |

Framed 2026-12-25 by framer, before the build.
