# Design: importers and comments still name the old paths (#564)

This work item is the sweep the parts of issue #532 left. Those parts split the daemon, its other modules, the chain and the view, and kept old paths that export the moved names again. This work points each import and each citation at the file that holds the unit, and takes the old exports out.

## Grounding

The tree as read at `3f04d48e`, whose files outside this work item's directory are those of `39858159`, the commit the branch was cut at. The bound's part of #532 is read at `501fd6c1`, the head of its branch on 2026-12-01, with `git show`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/testing.md` *A document the suite reads* | A case opens no document that `scripts/suite-reads.mjs` does not name, since a change of documents alone runs no suite. So the case of *Scope* item 6 reads no file under `docs/`, and the documents' citations are read by the command of H1 (`frame/plan.md` A7 to A9). |
| `docs/testing.md` *The layers* | A `logic` file starts no process. The judgment of H1 takes texts and reads no file, so its cases are `logic` cases, and the case on the tree reads the working tree with no git. |
| `docs/testing.md` *The runs of a work item* | A phase runs the test files the listing names for the paths it changed, and the whole suite runs at the broad gate alone. H2 stands on it: a case the listing does not name for a changed file is first run after the rounds settle. A phase that changes a file under `apps/desktop/src` owes the built-app files in one batch at its end, which the *Verified by* cells of phases 2, 3 and 7 name. |
| The rule the bound's part adds to `docs/architecture.md` *Overall layout*, as its `frame/design.md` *Rule changes* states it at `501fd6c1`, unsettled | No file under `apps/desktop/src` or `apps/desktop/test` holds more than 1,000 lines unless the bound's list names it, and only a file past the limit with no logic is listed. The issue's first *Done when* item lets an old path stay "as an exception the line rule of #532 names". That list names no path for exporting another module's names, and none of the old paths is past the limit, so no old path stays as an exception (`frame/plan.md` A1). The same clause asks that each new subject stand in a module of its own, which H1 follows. |
| `skills/implement/SKILL.md` *Document layout — two roots, three lifetimes*, of the plugin | A work item whose subject is the code states the rules it changes in `## Rule changes`. This work adds one rule there. The file names and citations it corrects inside sentences of `docs/` state no rule, and it edits them in place (`frame/plan.md` A10). |

Facts the scope, the decisions and the order stand on:

| # | Fact | Label | The command or the file that gave it |
|---|---|---|---|
| G1 | `apps/desktop/src/daemon/chain.ts` holds an opening comment and export statements that name modules of `apps/desktop/src/daemon/chain/`, and no definition. | read | `apps/desktop/src/daemon/chain.ts` |
| G2 | `decision-record.ts`, `stage-records.ts`, `chain-command.ts` and `worktrees.ts` of `apps/desktop/src/daemon`, and `apps/desktop/src/shared/protocol.ts`, each hold definitions of their own beside statements that export names other modules define. | read | the five files |
| G3 | The search for a statement that exports a name from another module prints 40 lines in nine files: the six old paths, and `records-place.ts`, `role-grants.ts` and `routing-declaration.ts` of `apps/desktop/src/daemon`. The three statements of the last three are no leftover of #532: `records-place.ts` held its line at `39d33ea2`, the commit the release branch was cut at. | executed | `git grep --no-color --no-line-number -E '^export (\*\|\{\|type \{)' -- apps scripts`, and `git show 39d33ea2:apps/desktop/src/daemon/records-place.ts` |
| G4 | Files that import each old path, under `apps/desktop/src` and under `apps/desktop/test`: `chain` 28 and 31, `decision-record` 30 and 29, `stage-records` 6 and 4, `chain-command` 1 and 4, `worktrees` 24 and 17, `protocol` 107 and 96. No file imports one by a dynamic import, and no case mocks one. | executed | `git grep -l -E 'from "(\.{1,2}/)+([a-z/]+/)?<name>"' -- apps scripts` for each name, `git grep -n -E 'import\("[^"]*/(chain\|decision-record\|stage-records\|chain-command\|worktrees\|protocol)"\)'`, and `git grep -n 'vi.mock(\|doMock('` |
| G5 | `apps/desktop/build.mjs`, `apps/desktop/vitest.config.mts`, `apps/desktop/package.json`, the scripts under `scripts/` and `apps/desktop/scripts/`, and `.github/` name none of the old paths, so no list of the build has to change. | executed | `git grep -n -E "src/daemon/(chain\|worktrees\|stage-records\|decision-record\|chain-command)(\.ts)?['\"]\|shared/protocol(\.ts)?['\"]"` over those paths, which printed nothing |
| G6 | A probe read every citation of the form of H1 outside `agentory/threads/` with TypeScript's own parser: 863 citations, 575 whose unit a file of the cited path declares, and 288 whose unit none declares. No cited path named no file, and no cited member was missing from a unit that stands. Of the 288, 287 cite one of the six old paths and one cites `inspection-state.ts#inspectionOf`. By citing file: 244 under `apps/desktop/src/daemon`, 12 under the rest of `apps/desktop/src`, 17 under `apps/desktop/test`, 8 under `docs/`, 4 under `pr-check/`, 2 in `apps/desktop/measurements/daemon-git.md` and 1 in `scripts/gate.mjs`. The probe took 0.3 s. So the grammar of H1 named no citation that is right at this commit, and it found the cases known to be present. | executed | the probe `test_tmp_citations.cjs` in the framer's scratch directory, run once against the worktree with the `typescript` package of the main checkout |
| G7 | The search for a mention of `chain.ts` prints 182 lines: 165 under `apps/desktop/src`, 6 under `apps/desktop/test`, 8 under `docs/`, 2 under `pr-check/` and 1 under `scripts/`. Each is a citation of a unit that moved, or a sentence that says `chain.ts` exports the names again. | executed | `git grep --no-color --no-line-number -E '(^\|[^A-Za-z0-9_-])chain\.ts' -- apps docs scripts pr-check .github CLAUDE.md README.md README.ko.md` |
| G8 | Nineteen test files lost more than 30 lines to the splits, and `view.test.ts` is gone. Outside `check:` lines and `agentory/threads/`, the tree mentions those names about 110 times. Whether a mention means a case that moved is meaning: `apps/desktop/test/test-times.test.ts` names `test/chain.test.ts` as a case's input, which is no claim about where a case stands. | executed | `git diff --numstat 39d33ea2..HEAD -- 'apps/desktop/test/*.test.ts'`, then `git grep` for each name |
| G9 | The issue's coordinates were written against the parts' branches. At this commit `daemon-panes.ts` holds 715 lines and cites `daemon-work-items.ts#WorkItemsSubject.whyNoRun` in full, the comment on a merge's destination stands in `apps/desktop/test/daemon-creation-issues.test.ts`, and the comment on the fetch's case in `apps/desktop/test/daemon-creation.test.ts`. | executed | `git grep -n -E '(chain\|worktrees\|chain-handover)\.test\.ts' -- apps/desktop/test apps/desktop/src`, and `git grep -n whyNoRun -- apps/desktop/src` |
| G10 | On the bound's branch, `apps/desktop/scripts/tests-reading.mjs` takes a map from a folder to the test files it names for each path under that folder, and builds it for the size case. `scripts/suite-reads.mjs`, `apps/desktop/test/tests-reading.test.ts`, `apps/desktop/test/repository-gate.test.ts` and the `check:` lines of `docs/` change there too. | read | `git show origin/feat/532-nothing-stops-a-file-from-growing-past-1000-lines:apps/desktop/scripts/tests-reading.mjs`, and `git diff --stat HEAD...origin/feat/532-nothing-stops-a-file-from-growing-past-1000-lines` |
| G11 | Of the files under `apps/desktop/src` and `apps/desktop/test`, three stand between 900 and 1,000 lines: `test/chain-run.ts` at 955, `test/chain-judgments.test.ts` at 928 and `test/repositories.test.ts` at 925. Each imports the old paths on four lines or fewer. | executed | `git ls-files src test \| xargs wc -l` in `apps/desktop`, and a `grep` of the three files' import lines |
| G12 | No policy document states what a citation of a unit is, and no check of the tree reads one. | executed | `git grep -n 'path#unit\|#unit\|citation' -- docs CLAUDE.md`, which printed nothing |
| G13 | Test files that import an old path, by the layer their first line names: 37 of `logic`, 25 of `process`, 47 of `pty` and 15 of `app`, and 17 helper modules that are no test file. | executed | a loop over `git ls-files 'test/*.ts'` in `apps/desktop` that reads each file's first line |

## Scope

In scope:

1. **Each import names the module that declares the name.** Every file under `apps/desktop/src` and `apps/desktop/test` imports each name from the file that declares it (S1).
2. **No module exports a name another module declares.** The export statements of G3 go from the nine files. `apps/desktop/src/daemon/chain.ts` then holds nothing and is removed, and its opening comment, the account of the chain's order, stands at the head of a module of `apps/desktop/src/daemon/chain/` (S1, S2). The five other old paths keep their own definitions.
3. **Each citation of the form of H1 names a file that declares the unit**, in every file the command of H1 reads, the documents under `docs/` in both editions among them (S8).
4. **Each sentence that names a file for what it holds names the file that holds it.** Three lists make the class, and the builder reads each line of them:
   - the sentences the issue and its comment name. G9 says where some of them stand at this commit, and that a part already corrected one;
   - each mention, outside a `check:` line, of a test file that lost cases to the splits, listed as G8 lists them;
   - each mention with no `#` after it of an old path that stays, such as the sentence of `docs/architecture.md` *Records are committed to the repository* that gives one module, `stage-records.ts`, the work several modules now do.

   A sentence under `docs/` is corrected in both editions, in place (`frame/plan.md` A10). A mention that is a case's input, as G8's example is, stays.
5. **The command of H1**, in a new module of its own.
6. **The case that holds H1's judgment**, a new `logic` test file: the arms of S3 to S7 on given texts, and one case on this repository's tree (S9).
7. **The listing names that case** for a path under a folder the case reads (H2, S10).
8. **The rule**, in `## Rule changes`.

Out of scope:

- **Citations of a unit in a `.py` file, and links to a heading of a `.md` file.** The parser of H1 reads TypeScript and JavaScript. The pull request check's scripts cite each other's units in that form, and no part of #532 moved them.
- **A case that refuses an export of another module's name.** The rule is a sentence of the policy, the search of S1 shows it at this work's close, and a frame that brings such an export back does so in a row a round reads (`frame/plan.md` A6).
- **The citations of the documents under `docs/` inside the suite.** `docs/testing.md` *A document the suite reads* rules it out, at the cost `frame/plan.md` A8 names.
- **The `check:` lines of `docs/`.** The bound's part re-pointed them.
- **The records of other work items under `agentory/threads/`.** Each states the tree at a commit it names.
- **Taking a subject's judgments out into pure functions** (#566), and **splitting the three files of G11** (#572).

## What the daemon could do beyond the issue

The daemon sees every work item's diff, records and stages on the machine. What it could do with a citation, the cheapest first:

1. **Name the citation case in the prompt of the stage that moves a unit.** The daemon's prompt for a build and a fix pass names the test files the listing prints for the changed paths. With H2 the case is among them for a change under the code's folders, so a stale citation fails in the stage that made it. In scope, as *Scope* item 7.
2. **Read the documents' citations where no suite runs.** The command of H1 reads `docs/` and the case does not. The daemon could run the command beside the gate's documents' leg for a work item whose diff moves or removes a declaration, and at a settle. Not in scope: an issue to file.
3. **Check a frame's `## Removes` rows at the inspection.** A row names a unit as a path, `#` and the unit, and the inspector opens each to see that it is gone. The judgment of H1 answers that from the tree. Not in scope: an issue to file.
4. **Check a round record's coordinates at the round's target**, so a finding that names a unit which does not stand there goes back to the proofer before a fix pass reads it. Not in scope: an issue to file.
5. **Tell a pane's session while it still runs.** A hook event of an edit names the file, so the daemon could say which citations elsewhere a renamed declaration left stale, before any commit. Not in scope: an issue to file.
6. **Read citations in a repository other than Owlery's.** The form is this repository's own convention, so another repository needs a setting that names its form and its folders. Not in scope: an issue to file beside the setting AgenticSeal#1727 defines.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 Imports name the declaring module | After phase 7, no file under `apps` or `scripts` holds a statement that exports a name from another module, and the project's typecheck passes. An import of a name from a module that does not declare it is then a type error that names the import. | The first search under this table prints nothing, and at `3f04d48e` it prints the 40 lines of G3. `pnpm run typecheck` in `apps/desktop`. |
| S2 `chain.ts` is gone | After phase 7, the file does not stand, no file of the code or the documents mentions it, and the account of the chain's order that opened it stands at the head of a module of `apps/desktop/src/daemon/chain/`. | The second search under this table prints nothing, and at `3f04d48e` it prints the 182 lines of G7. The comment's place is the round's to read. |
| S3 A unit the file does not declare | Given a text that cites `a.ts#gone`, and a file `a.ts` that declares no `gone`. Then the judgment names the citing file, the line and the citation. A name that `a.ts` only exports from another module is not declared there. | A case of `apps/desktop/test/citations.test.ts` on given texts |
| S4 A member | Given `a.ts#Subject.run`. Then the citation stands where `a.ts` declares `Subject` and `Subject` holds a member `run`, and is named where `Subject` is a class, an interface, an object type or an enum that holds none. | The same file |
| S5 A path no file has | Given a citation whose path names no file the command reads. Then it is named, with that reason. | The same file |
| S6 A path several files have | Given `main.ts#start` where two files end with `/main.ts`. Then the citation stands where either declares `start`. | The same file |
| S7 What is no citation | A link to a heading, `testing.md#the-layers`, a unit of a `.py` file and a `#` with no path before it are not read and not named. | The same file |
| S8 The command on the tree | When `node apps/desktop/scripts/citations.mjs` runs at the repository's top. Then it prints one line for each citation it names, each opening with the citing file's path from the top and its line number, and exits 1. Where it names none it prints one line that says so and exits 0. At `3f04d48e` the probe of G6 named 288. After phase 7 it names none. | Phase 1 runs it and reads lines G6 lists. Phase 7 runs it and reads exit 0. |
| S9 The case on the tree | The case hands the judgment each file H1 gives the case, read from the working tree, and passes where none is named. | Phase 7 adds it, and shows it red once with one citation's unit altered in the working tree and restored. |
| S10 The listing names the case | When `node apps/desktop/scripts/tests-reading.mjs <path>` is given a path under a folder the case reads. Then `apps/desktop/test/citations.test.ts` is among the lines it prints. Given a path under `docs/`, it is not. | A case of the test file that holds the listing's cases |
| S11 The sentences of *Scope* item 4 | Each names the file that holds what it means, and the two editions of a document say the same. | The round reads each line of the three lists against the tree. `node scripts/documents-check.mjs` exits 0. |
| S12 Nothing a person sees changes | No message, no sentence a person reads, no stored format and no case's name changes. The suite gains the cases of *Scope* item 6. | The round reads that the diff outside the new files changes import statements, export statements, comments and documents alone. The broad gate runs the suite. |
| S13 A work item built before this merge | A branch that merges the release branch after this work, and still imports a name from a path that no longer exports it, fails the typecheck at that import. One whose comment cites a unit where it does not stand fails the case of S9, which the listing names for its changed paths. | Read: the typecheck and H2 |
| S14 An older build | A daemon and a window of a build before this work run as they did: an import path is read when the app is built, and no record, message or stored value names one. | Read: G5 |

The searches, each run from the repository's top:

```
git grep --no-color --no-line-number -E '^export (\*|\{|type \{)' -- apps scripts
git grep --no-color --no-line-number -E '(^|[^A-Za-z0-9_-])chain\.ts' -- apps docs scripts pr-check .github CLAUDE.md README.md README.ko.md
```

Each prints nothing after phase 7 and keeps no line, so neither has a keep file. Their pathspecs name no folder that holds this work item's directory.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The citations command, `node apps/desktop/scripts/citations.mjs`, run at the repository's top, and the judgment its module exports.** A citation is a path that ends in `.ts`, `.mts` or `.mjs`, then `#`, then a name, and after the name it may hold `.` and a member's name. A leading `./` or `../` of the path is dropped. The path names each file the command reads whose path from the top is that path or ends with `/` and that path. The citation stands where one of those files declares the name at its top level, as a function, a class, an interface, a type, an enum or a variable, exported or not. Where a member is given and the declaration is a class, an interface, an object type or an enum, the declaration also holds that member; a member of any other declaration is not checked. A name the file exports from another module is not declared there. The declarations are read with the `typescript` package's parser, and no pattern stands in for it. The module exports the judgment as a function that takes texts and reads no file. It also exports the folders. The citing files are the text files under `apps/desktop/src`, `apps/desktop/test`, `apps/desktop/scripts`, `apps/desktop/measurements`, `apps/desktop/role-bundle`, `scripts`, `pr-check`, `.github` and `docs`, with `CLAUDE.md` and the two READMEs, and the cited files are the files of the three extensions among them. The module names apart what the case reads: the same but `docs`, `CLAUDE.md` and the READMEs. The command prints and exits as S8 states, reads the working tree with no git, and decides nothing but its exit code. The rule of `## Rule changes` names the command and the case's file by these paths. | Phases 2 to 7; the case; the listing of H2; a crafter and a proofer of any later work item; a person who writes a comment |
| H2 | **The listing.** `node apps/desktop/scripts/tests-reading.mjs <path>...` prints `apps/desktop/test/citations.test.ts` for a given path under a folder the case reads, which it takes from H1's module, by the map of folders the bound's part gave the listing (G10). | The daemon's prompt for a build and a fix pass; a crafter |

## Rule changes

- add
  file: docs/architecture.md
  section: Overall layout
  to: - **A file imports each name from the module that declares it, and a citation of a unit names the file that declares it.** No module exports a name another module declares. A comment or a document cites a unit of code as its file's path, `#` and the unit's name, with `.` and a member's name after it for a member of a class or a type. A reader who follows an import or a citation then lands on the unit, and the listing of the test files that read a path names the files that use it, and none that reached it through another module's exports. The splits of issue #532 kept six old paths that exported the moved names again, and on 2026-12-01 288 citations named a file that no longer declared the unit. `node apps/desktop/scripts/citations.mjs` prints each citation whose unit no file of the cited path declares, read with TypeScript's own parser, in the code and in the documents under `docs/`. A case holds the same judgment over the code alone: it opens no document under `docs/`, since a change of documents alone runs no suite ([docs/testing.md *A document the suite reads*](testing.md#a-document-the-suite-reads)), so the command is the one reader of a document's citations.
    check: apps/desktop/test/citations.test.ts
- add
  file: docs/architecture.ko.md
  section: 전체 구성
  to: - **파일은 이름마다 그것을 선언한 모듈에서 가져오고, 코드 단위를 가리키는 인용은 그 단위를 선언한 파일을 적습니다.** 다른 모듈이 선언한 이름을 다시 내보내는 모듈은 없습니다. 주석과 문서는 코드 단위를 파일의 경로, `#`, 단위의 이름 순서로 적어 가리키고, 클래스나 타입의 멤버는 그 뒤에 `.`과 멤버의 이름을 붙입니다. 그래서 import나 인용을 따라간 사람은 그 단위에 닿습니다. 주어진 경로를 읽는 테스트 파일의 목록도 그 경로를 실제로 쓰는 파일만 꼽고, 다른 모듈이 다시 내보낸 이름을 거쳐 닿은 파일은 꼽지 않습니다. 이슈 #532의 분할은 옮긴 이름을 다시 내보내는 옛 경로 여섯을 남겼고, 2026-12-01에는 인용 288개가 그 단위를 더는 선언하지 않는 파일을 가리켰습니다. `node apps/desktop/scripts/citations.mjs`는 인용이 적은 경로의 어느 파일도 그 단위를 선언하지 않는 인용을 하나씩 출력합니다. 선언은 TypeScript의 파서로 읽고, 코드와 `docs/` 아래의 문서를 모두 읽습니다. 테스트 하나가 같은 판단을 코드에만 적용합니다. 문서만 바꾼 변경은 테스트 묶음을 돌리지 않으므로 이 테스트는 `docs/` 아래의 문서를 열지 않고([docs/testing.ko.md *테스트 묶음이 읽는 문서*](testing.ko.md#테스트-묶음이-읽는-문서)), 문서의 인용을 읽는 것은 이 명령뿐입니다.
    check: apps/desktop/test/citations.test.ts

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The file that only exports the chain's names again | `apps/desktop/src/daemon/chain.ts` | Each importer names the module of `apps/desktop/src/daemon/chain/` that declares the name. The opening comment lands at the head of a module of that folder (*Scope* item 2). |
| The statements that export moved names from the five old paths that stay, and the sentence of each file's opening comment that says so | `apps/desktop/src/daemon/decision-record.ts`, `apps/desktop/src/daemon/stage-records.ts`, `apps/desktop/src/daemon/chain-command.ts`, `apps/desktop/src/daemon/worktrees.ts`, `apps/desktop/src/shared/protocol.ts` | Each importer names the declaring module, so nothing reads them. |
| The three statements that export a name of `apps/desktop/src/shared` from a module of the daemon, and the comment of `records-place.ts` that sends the daemon's readers there | `apps/desktop/src/daemon/records-place.ts`, `apps/desktop/src/daemon/role-grants.ts`, `apps/desktop/src/daemon/routing-declaration.ts` | The same: each importer names the module of `apps/desktop/src/shared` that declares the name (`frame/plan.md` A3). |
| The sentence of each chain module's opening comment that says `chain.ts` exports its names again | the modules of `apps/desktop/src/daemon/chain/` | The file it names is gone. |

This work adds a mechanism, the case of *Scope* item 6 with its command, and takes no check out in return: no check of the tree reads a citation (G12), so none can go. What it replaces is the structure the rows above remove, the old paths that the chain's and the modules' parts kept so that an unedited import and an unedited citation still resolved. Its catch record on the day it is added is G6: 288 citations that sent a reader to a file without the unit, left by one release's moves, and each costs an agent that follows it a read of the wrong file.

Framed 2026-12-01 by framer, before the build.
