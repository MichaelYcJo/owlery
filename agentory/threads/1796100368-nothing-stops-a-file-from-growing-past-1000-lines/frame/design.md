# Design: nothing stops a file from growing past 1,000 lines

This work item is the part of issue #532 under its heading *Keeping it so*, and it finishes the issue. The parts that split the large files are four other work items of the release, named here by what each moves: the daemon root's part, the daemon modules' part, the chain's part and the view's part.

## Grounding

The tree as read at `fcc83de2`, whose files under `apps/desktop` are those of `39d33ea2`, the commit the release branch was cut at.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/testing.md` *The layers* | Every test file names its layer, and a `logic` file starts no process. The case of *Scope* item 2 reads files and starts none, so it is a `logic` file and reads the working tree without git (`frame/plan.md` A1). |
| `docs/testing.md` *The runs of a work item* | A phase and a fix pass run the test files the listing `node apps/desktop/scripts/tests-reading.mjs <paths>` names for the paths they changed, and the whole suite runs only at the broad gate and in `check`. *Scope* item 3 stands on it: a case the listing does not name is first run after the rounds settle. |
| `docs/testing.md` *`check` on GitHub* | The job `changes` runs for every pull request, on Linux, with the whole history and with Node alone. *Scope* item 7 puts the notice there, and H2 keeps the command to Node's own modules and git. |
| `docs/architecture.md` *Overall layout* | The section whose rules are bullets that open with one bold sentence and end with a `check:` line. `## Rule changes` adds the two rules of this work there. |
| `CLAUDE.md`, its opening paragraph | A rule whose home is a policy document stands there, and `CLAUDE.md` links to it. *Scope* item 8 writes a link and the orchestrator's step, and restates no rule. |
| The plugin's `skills/core/SKILL.md` *The first value: efficient development through the IADD process* | A script answers what it reads exactly, and whether a file holds one subject is meaning. The script counts lines and names files, and the proofer judges (`frame/plan.md` A8). The same section's table says a ready pull request fails where its body is not what `agentic pr-body` composes, which is why the notice is no block of the body (`frame/plan.md` A9). |
| The plugin's `skills/implement/SKILL.md` *Document layout — two roots, three lifetimes* | This work item's subject is the code: a case, two scripts and the role bundle's texts. So the policy's text is stated in `## Rule changes` for the settle, and this pull request edits no file under `docs/` (`frame/plan.md` A15). |

| # | Fact | Label, and what gave it |
|---|---|---|
| G1 | At `fcc83de2`, each file under `apps/desktop/src` and `apps/desktop/test` past 1,000 lines is a file one of the four splitting parts moves, by the lists the spawn prompt gives for them. The files are `src/daemon/daemon.ts`, `chain.ts`, `worktrees.ts`, `stage-records.ts`, `chain-command.ts`, `decision-record.ts`, `src/shared/protocol.ts`, `src/renderer/view.ts`, `renderer.ts`, `work-item-view.ts`, `index.html`, and the test files `view`, `chain`, `daemon-work-items`, `daemon`, `daemon-inbox`, `worktrees`, `terminal-basics`, `daemon-word`, `screenshots`, `claude-adapter`, `work-item-menu`, `accounts`, `pr-check`, `chain-command`, `decision-record`, `records-place`, `role-session`, `role-bundle` and `chain-handover`, each `.test.ts`. So no file is this part's to split at that commit, and the case fails until the four parts merge. | executed: `find apps/desktop/src apps/desktop/test -type f \| xargs wc -l \| sort -rn`, read against the spawn prompt's table |
| G2 | At `fcc83de2`, the files past 800 lines and not past 1,000 are `apps/desktop/test/chain-run.ts` (955), `apps/desktop/test/chain-judgments.test.ts` (928) and `apps/desktop/test/repositories.test.ts` (925). | executed: the same command |
| G3 | At `fcc83de2`, the files the file system holds under the two folders are the files git tracks there, each ends with a newline, and the largest file under `apps/desktop/test/fixtures` holds 645 lines. | executed: `find … -type f \| wc -l` against `git ls-files apps/desktop/src apps/desktop/test \| wc -l`, a loop over `tail -c1` of each tracked file, and `wc -l` over the fixtures |
| G4 | Nothing in the tree bounds a file's size or names a file by its size. The search printed lines about a pane's scrollback and about a line's length, and none about a file's lines. The repository holds no linter. | executed: `git grep -n -i -E 'wc -l\|lines? (long\|limit)\|max-lines\|max_lines\|1,000 lines\|1000 lines\|800 lines' -- . ':(exclude)agentory/threads/' ':(exclude)pnpm-lock.yaml'` at `fcc83de2`; read: `package.json`, `apps/desktop/package.json` |
| G5 | `scripts/gate.mjs` runs the documents' leg, then takes a base and decides whether the suite runs. After a work item's first run the base is the commit of its newest run, so a change read from that base is what came after the last run and not the work item's whole change. Where no run stands, the base is the nearest of `origin/main` and each `origin/release/*`. | read: `scripts/gate.mjs`, its opening comment |
| G6 | The job `changes` of `.github/workflows/check.yml` checks out the whole history, sets up Node 22, installs nothing, and reads the pull request's base as `origin/$BASE`. | read: `.github/workflows/check.yml` |
| G7 | The listing `apps/desktop/scripts/tests-reading.mjs` names a test file for a path through vitest's graph of imports and through the maps of `scripts/suite-reads.mjs`, each keyed by one exact path. It names no test file for every path of a folder. | read: both files |
| G8 | A test file imports a module under the repository's `scripts/`: `apps/desktop/test/own-repository.ts` imports `scripts/suite-reads.mjs`. | read: `apps/desktop/test/own-repository.ts` |
| G9 | The role bundle's framer text `apps/desktop/role-bundle/agents/framer.md` holds no rule on where a new subject's code stands. The frame stage's prompt is built in `apps/desktop/src/daemon/chain.ts` and already carries one sentence that points at a rule of the definition ("as your definition states"), for a rule that sorts its inputs. `apps/desktop/test/chain.test.ts`, a `pty` file, pins the prompt line by line, and `apps/desktop/test/role-bundle.test.ts`, an `app` file, pins the framer text's sentences with runs of whitespace flattened. | read: the four files |
| G10 | `Check inputs` of `agentory/config.json` gives the heavy command `test:app` the paths `apps/desktop/src/` and `apps/desktop/role-bundle/` among its input, and none under `scripts/` or `apps/desktop/test/`. | read: `agentory/config.json` |
| G11 | AgenticSeal#1727 was open on 2026-12-01. It asks for a guide, a limit, the paths as globs and a list of exceptions with reasons in `agentory/config.json`, read by the plugin's gate and its pull request check, with the guide's notice in the pull request body. It names no key yet. | executed: `gh issue view 1727 --repo <the plugin's repository> --json title,body,state` on 2026-12-01 |
| G12 | On 2026-12-01 the branch of each other work item of the release held its `routing.md` and no frame, and no pull request of the release stood. | executed: `git fetch --all --prune`, `git ls-tree -r --name-only origin/<branch> agentory/threads/` for each, `gh pr list --state all` |
| G13 | The policy root holds no index `docs/README.md`, and the records root holds no `follow-up.md`. Each `file:` of `## Rule changes` is a document the tree holds, as the designs of release 0.3.0 named theirs. | executed: `ls docs agentory`; `git show 6b6a5ccf^:<a design of 0.3.0>` |
| G14 | The plugin's reader of `## Rule changes` reads this design's section as four `add` operations and refuses no line of it. | executed: a probe under the framer's scratch directory that calls `parse` of the plugin's `skills/settle/scripts/rule_changes.py` on this file |

## Scope

In scope:

1. **The home of the counts**, H1: one module that holds the guide, the limit, the folders, the exceptions and the judgments on them, and reads nothing.
2. **The case that holds the limit**, a new test file of the layer `logic`, `apps/desktop/test/file-sizes.test.ts`, which reads this repository's own tree: scenarios S1 to S6.
3. **The listing names that case for every path under the folders**, H3 and S7, so a phase and a fix pass that change a file there run it.
4. **Each file past the limit at this build's base**, which is the release branch after the four splitting parts merged (S8). A file with no logic goes on the list with its reason. A file with logic that one of the four parts' frames names is that part's promise unmet: the build reports it and does not list it. A file with logic that no part names is split in a phase of its own, which the orchestrator has the framer add to the plan before it is built.
5. **The notice**, H2: a command that names each file past the guide, and each such file a change grew (S9 to S12).
6. **The broad gate prints the notice** of the work item's whole change at each run, and it changes no exit code of the gate (S13).
7. **The job `changes` of `check` shows the notice on the pull request**, one notice annotation for each file (S14).
8. **`CLAUDE.md`**: a line under *Where the other rules stand* that links the rule's home, `docs/architecture.md` *Overall layout*, and a rule that each proofer's spawn prompt names the command of H2 with the work item's base, and what the proofer writes for each file it names.
9. **The frame rule in the role bundle's framer text**, H4 (S15).
10. **The frame rule in the frame stage's prompt**, H4 (S16).
11. **The policy's text**, in `## Rule changes`.

Out of scope:

- **Splitting a file past 800 lines and not past 1,000**, G2's three among them. The issue's guide is no cut at 800: a file that holds one subject stands, and the proofer judges it where a change grows it. This work's change grows none of them.
- **A block of the pull request body, and a line of the daemon's round prompt.** Each needs a setting the plugin or any repository can read, which AgenticSeal#1727 gives (`frame/plan.md` A9 and A10).
- **The proofer's text of the role bundle.** The issue asks the frame rule of the framer's text and the frame stage's prompt alone. AgenticSeal#1727 asks the proofer's half of the plugin.
- **Keys in `agentory/config.json`.** AgenticSeal#1727 names them, and H1 says how the work that takes it replaces the home.
- **Files outside the two folders**, such as `apps/desktop/role-bundle/`, `scripts/` and `pr-check/`. The issue names the two folders.
- **A case that holds the structure itself**, such as that the daemon's root does no subject's work. The splitting parts build the structure, and review reads the rule.

## What the daemon could do beyond the issue

The daemon outlives the window and sees every work item, record, hook event, cost and check result on the machine.

1. **Find a file past the limit inside the phase that grew it.** The daemon's prompt for a build and a fix pass names the test files that read the changed paths. With *Scope* item 3 the size case is among them for a change under the folders. Cheap and in scope.
2. **Name the grown files in a round's prompt.** The daemon knows a work item's base and head at each round, so it could hand the proofer the notice's lines itself. Not in scope: a daemon that runs any repository's chain reads the command or the counts from a setting, which AgenticSeal#1727 defines. An issue to file, ordered after that setting.
3. **Tell a pane's session while it still runs.** A hook event of an edit names the file, so the daemon could count it and say in the inbox that the session grew a file past the guide, before any commit. Not in scope: an issue to file.
4. **Show the judgment on the work item.** The proofer's line of why for a file past the guide stands in a round record, and the inspection sheet could list each such file with that line. Not in scope: an issue to file.
5. **Keep the record that keeps or drops the bound.** At each release the daemon could write how many files stood past the guide and how many findings to split the rounds raised, which is what the settle weighs the mechanism against. Not in scope: an issue to file.
6. **Propose the counts when a repository is connected**, from the sizes of its files. Not in scope: it stands on AgenticSeal#1727's setting.

## User scenarios & acceptance *(mandatory)*

A file's line count is H1's. "Past the limit" is a count greater than the limit, and "past the guide" a count greater than the guide.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 A file at the limit | Given a file under a folder of H1 with exactly 1,000 lines and no line of the list. Then the judgment refuses nothing for it. | A case of `apps/desktop/test/file-sizes.test.ts` on the judgment, and the same file's case that reads this repository's tree |
| S2 A file past the limit, not listed | Given such a file with 1,001 lines. Then the case fails, and its message names the file's path from the repository's top and its count. | The same file. The case on the tree is shown red once with a real file lengthened in the working tree. |
| S3 A listed file past the limit | Given a file past the limit that the list names with a reason. Then the case passes. | The same file |
| S4 A listed file with no reason | Given a line of the list whose reason is empty or holds white space alone. Then the case fails and names the path. | The same file |
| S5 A stale line of the list | Given a line of the list whose path is no file under the folders, or a file not past the limit. Then the case fails and names the path, so the list holds only files that need it. | The same file |
| S6 A file that ends with no newline | Given a file whose last line has no newline. Then that line counts as one. An empty file counts zero. | The same file |
| S7 The listing names the case | When `node apps/desktop/scripts/tests-reading.mjs <path>` is given a path under a folder of H1, of a source file, a test file or a fixture. Then `apps/desktop/test/file-sizes.test.ts` is among the lines it prints. Given a path outside the folders that no import of that file reaches, it is not. | A case of `apps/desktop/test/tests-reading.test.ts`, and the command run at the repository's top |
| S8 The tree at the build's base | Given the release branch after the four splitting parts merged. Then the case on the tree passes at the close of phase 1, and each line of the list names a file with no logic, with the reason. | The case on the tree. Whether a listed file holds no logic is the proofer's to read. |
| S9 Every file past the guide | When `node scripts/file-sizes-notice.mjs` runs at the repository's top with no argument. Then it prints one line for each file under the folders past the guide in the working tree, in the order of the paths, each opening with the path and holding the count. Where none stands, it prints one line that says so. It exits 0. | A case on the command, and the command run on this repository's tree |
| S10 The files a change grew | When the command runs with `--grew <ref>`. Then it prints a line for each file past the guide whose count in the working tree is greater than its count at the merge base of `<ref>` and `HEAD`. A file that shrank or kept its count is not named, whatever its size. A file past the guide that the merge base does not hold at that path is named, a moved file among them. A file that passed the guide from under it is named. A listed file is named as any other. | A case on the command over a repository built for it |
| S11 A change that grew none | Given no such file. Then the command prints one line that says no file grew past the guide, and exits 0. | The same case file |
| S12 A base git does not know | Given `--grew` with a name that is no commit, or a call of git that fails. Then the command prints one line that names the call and exits 1. | The same case file |
| S13 The gate's run | When `node scripts/gate.mjs` runs with no argument. Then after the documents' leg it prints the lines of S10 or S11 against the nearest of `origin/main` and each `origin/release/*`, whichever base decides the suite, and its exit code is what it was without the notice. Where no such branch stands or the command fails, it prints one line that says so and goes on. With `--decide` it prints no notice. | A case of the file that holds the gate's cases, and the orchestrator's broad run of this work item |
| S14 The pull request | When the job `changes` of `check` runs for a pull request. Then its log holds the lines of S10 or S11 against the pull request's base, and each file of S10 is a notice annotation on the pull request. A failure of the command fails the step. | The job's log on this work item's pull request, read by the orchestrator: a run on GitHub's runner |
| S15 The framer's text | The role bundle's `agents/framer.md` states H4's rule in a paragraph of its *Rules*. | A case of the test file that pins the framer text's sentences, reading the file in the tree |
| S16 The frame stage's prompt | The prompt the daemon gives a framer's role session holds H4's sentence, where the work item names an issue and where it names none. | The case that pins the frame stage's prompt line by line |
| S17 An older build | A daemon of a build before this work gives a framer the prompt without the sentence, and a bundle of that build holds no such rule. Nothing reads the sentence but the framer, so no stored record and no message changes. | Read: the prompt is text for one session |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The home, `scripts/file-sizes.mjs`.** It exports `GUIDE`, 800, `LIMIT`, 1,000, `FOLDERS`, the two folders `apps/desktop/src` and `apps/desktop/test` from the repository's top, and `EXCEPTIONS`, an object whose each key is a file's path from the repository's top and whose value is its one line of why. It also holds the judgments of S1 to S6 and S10 as pure functions, and the line count: the count of a text's newline characters, plus one where the text is not empty and does not end with one. It imports nothing and reads no file, no environment and no git, so a `logic` test file and a job with Node alone import it. No other file of code states either count or the folders. **How the work that takes AgenticSeal#1727 replaces it:** the four exported values move to the keys that setting gives in `agentory/config.json`. That work either has this module read them from there, or removes this module, the case and the command where the plugin's gate and its pull request check hold the same promise. It keeps no number in two places. Every reader below imports from this module, so that work changes one file's values. | Phase 2 and phase 1's listing; the case; the command of H2; the work that takes AgenticSeal#1727 |
| H2 | **The notice, `node scripts/file-sizes-notice.mjs`, run at the repository's top.** With no argument it prints S9. With `--grew <ref>` it prints S10 or S11, and exits 1 as S12 states. Each line that names a file opens with the file's path from the repository's top and holds its count. Under GitHub Actions each such line is also a notice annotation of that file. It decides nothing: it exits 0 whatever it names. It imports Node's own modules and H1 alone, and starts git alone. | `scripts/gate.mjs`; the job `changes` of `.github/workflows/check.yml`; the orchestrator, which names the command and the base in each proofer's spawn prompt; the proofer; a person |
| H3 | **The listing.** `node apps/desktop/scripts/tests-reading.mjs <path>...` prints `apps/desktop/test/file-sizes.test.ts` for a given path under a folder of `FOLDERS`, which it reads from H1. | The daemon's prompt for a build and a fix pass; a crafter |
| H4 | **The frame rule.** The role bundle's framer text states, as one paragraph of *Rules*: a frame places each new subject of the work in a module of its own; where a frame adds a unit to a class or a file of another subject, its row of *Alternatives considered* for that placement says why; and the reason, that a class or a file grows where each frame names its new units as parts of it. The frame stage's prompt holds one sentence that asks the same and points at the definition, as its sentence on a rule that sorts its inputs does. The text names no repository's structure and no count: Owlery's own structure reaches a framer through the policy root. | A framer's role session; the cases of S15 and S16 |

## Rule changes

- add
  file: docs/architecture.md
  section: Overall layout
  to: - **Each subject of the code stands in a module of its own: the daemon's root builds the parts and wires them and does no subject's work, each kind of message a client sends reaches its handler through one table, and a subject keeps its judgment as pure functions apart from its acts on git, `gh`, processes and the store.** A handler or a subject's module receives the parts of the shared state it reads and writes, named in its signature, and reaches into no field of the root. The view is split by the screen or the dialog each part draws, and a test file along the source file its cases read. A feature is no reason for a file to grow. By release 0.3.0 `Daemon` held about 150 methods in one class, because each frame named its new units as methods of it and nothing asked where a new subject lives. git takes no indented method as the start of a unit, so a diff of one method carried the whole class as its context, and every agent that changed a method read the class. A frame therefore places each new subject in a module of its own, and says why where it adds a unit to a class or a file of another subject.
- add
  file: docs/architecture.md
  section: Overall layout
  to: - **No file under `apps/desktop/src` or `apps/desktop/test` holds more than 1,000 lines unless `scripts/file-sizes.mjs` lists it as an exception with one line of why, and a file aims at about 500 lines and stands around 800.** Only a file with no logic is listed, such as a table of message types or of sentences, and review reads whether a listed file is one. A case fails for a file past 1,000 lines that the list does not name, for a listed file with no reason, and for a listed file that no longer passes 1,000 lines, so the list holds no stale line. Past 800 lines a script names the file and decides nothing: `node scripts/file-sizes-notice.mjs --grew <base>` prints each file past 800 lines that the change since the base grew, the broad gate prints the same lines, and `check` shows them on the pull request. Whether such a file still holds one subject is meaning, so the round's proofer judges it. A file that holds one subject stands, with a line of why in the round record, and a file that holds two is a finding to split. The two counts and the folders stand in `scripts/file-sizes.mjs`, and no other file of code states them.
    check: apps/desktop/test/file-sizes.test.ts
- add
  file: docs/architecture.ko.md
  section: 전체 구성
  to: - **코드는 주제마다 자기 모듈에 두어, 데몬의 뿌리는 부품을 만들고 서로 이을 뿐 어느 주제의 일도 하지 않고, 클라이언트가 보내는 메시지는 종류마다 표 하나를 거쳐 자기 처리기에 닿으며, 주제는 판단을 순수 함수로 두고 git, `gh`, 프로세스, 저장소에 하는 일은 따로 둡니다.** 처리기와 주제의 모듈은 함께 쓰는 상태 가운데 자기가 읽고 쓰는 부분을 시그니처에 이름 붙여 받고, 뿌리의 필드에는 손을 뻗지 않습니다. 화면은 부분마다 그리는 화면이나 대화상자를 따라 나누고, 테스트 파일은 그 테스트가 읽는 소스 파일을 따라 나눕니다. 기능이 늘었다고 파일이 커질 까닭은 없습니다. 릴리스 0.3.0까지 `Daemon`은 한 클래스에 메서드를 150개쯤 담았습니다. 프레임마다 새 단위를 그 클래스의 메서드로 이름 붙였고, 새 주제가 어디에 사는지 아무것도 묻지 않았기 때문입니다. git은 들여쓴 메서드를 단위의 시작으로 보지 않습니다. 그래서 메서드 하나의 diff가 클래스 전체를 문맥으로 실었고, 메서드를 고친 에이전트마다 클래스를 읽었습니다. 그러므로 프레임은 새 주제마다 자기 모듈에 두고, 다른 주제의 클래스나 파일에 단위를 더할 때는 까닭을 적습니다.
- add
  file: docs/architecture.ko.md
  section: 전체 구성
  to: - **`apps/desktop/src`와 `apps/desktop/test` 아래의 파일은 `scripts/file-sizes.mjs`가 까닭 한 줄과 함께 예외로 적지 않는 한 1,000줄을 넘지 않고, 500줄쯤을 목표로 하여 800줄 안팎에 섭니다.** 예외로 적는 것은 메시지 종류의 표나 문장의 표처럼 로직이 없는 파일뿐이고, 적힌 파일이 그런 파일인지는 리뷰가 읽습니다. 목록에 없는 파일이 1,000줄을 넘으면 테스트가 실패합니다. 까닭 없이 적힌 파일과, 적혀 있지만 더는 1,000줄을 넘지 않는 파일도 실패합니다. 그래서 목록에는 묵은 줄이 남지 않습니다. 800줄을 넘은 파일은 스크립트가 이름만 대고 아무것도 정하지 않습니다. `node scripts/file-sizes-notice.mjs --grew <base>`는 베이스 뒤의 변경이 키운, 800줄을 넘은 파일을 하나씩 출력하고, 전체 검사도 같은 줄을 출력하며, `check`는 그 줄을 PR에 보입니다. 그런 파일이 여전히 주제 하나를 담는지는 뜻의 문제이므로 그 라운드의 proofer가 판단합니다. 주제 하나를 담은 파일은 라운드 기록에 까닭 한 줄을 적고 그대로 두며, 주제 둘을 담은 파일은 나누라는 지적이 됩니다. 두 숫자와 폴더는 `scripts/file-sizes.mjs`에 있고, 다른 코드 파일은 그것을 적지 않습니다.
    check: apps/desktop/test/file-sizes.test.ts

## Removes

- nothing
  why: The tree holds no earlier bound on a file's size and no notice of one (G4), so no copy, reader or test pin goes. This work adds a mechanism: a case, a list of exceptions and a notice. What it replaces stands outside the tree, the structure and the bound that the orchestrator's spawn prompts carried from the owner's words of 2026-12-01. Its catch record on the day it is added is the cost issue #532 measured in #393's review: a fix pass whose range was about 900 KB because one class was its diff's context, and 180k to 350k tokens for each run of a proofer, a crafter and an inspector.

Framed 2026-12-01 by framer, before the build.
