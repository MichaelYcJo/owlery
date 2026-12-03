# Design: the test listing misses files a test reaches through another script, a folder python runs or a template it opens

## Grounding

The tree as read at `3b98ba9f`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/testing.md` *The runs of a work item* | The listing is what `Tests reading paths` prints, and a phase and a fix pass run the files it names. Every *Scope* item of the listing changes what that paragraph states, so its rule changes are `## Rule changes` 1, 5 and 6. A heavy run is owed where its `Check inputs` entry selects a changed path, which makes *Scope* item 9 a change of the `screenshots` entry and of nothing the daemon reads. |
| `docs/testing.md` *A document the suite reads* | `ownFile` stays the one way a case opens a document the gate reads, and `SUITE_READS` stays the gate's list. *Scope* item 2 leaves both. |
| `docs/testing.md` *The layers* | Each layer's guard is a setup the configuration loads for its project. *Scope* item 7 adds one more such setup, in every layer. |
| `docs/architecture.md` *Overall layout* | A new subject stands in a module of its own, and a file aims at about 500 lines and fails past 1,000. *Scope* items 3 and 7 place the two new subjects. |
| `CLAUDE.md` *Work items across sessions and machines* | The screenshot run runs where the diff changes what the window draws. *Scope* item 9 judges which paths do. |
| `docs/testing.md` *The runs of a work item*, its first rule | A work item runs the whole suite only at the broad gate and at `check`, and no agent runs it. The guard's measuring run over every test file (*Scope* item 8) is one more whole run, which the orchestrator takes. `frame/plan.md` A24 gives its grounds, and `frame/questions.md` Q2 holds it for the owner. |

Facts the plan stands on, each with what showed it:

- **G1, executed: the listing misses each instance the issue and its comments name, and more of the same class.** `node apps/desktop/scripts/tests-reading.mjs <path>`, run from the top of a `git clone --no-local` of `3b98ba9f` after `pnpm install --frozen-lockfile --offline`, printed for each path:
  - `apps/desktop/scripts/citations.mjs`: `citations.test.ts` alone. Neither `tests-reading.test.ts` nor `gate-reruns.test.ts` is listed.
  - `scripts/documents-check.mjs`: `citations.test.ts` and `documents-check.test.ts`, with no `repository-gate.test.ts`.
  - `scripts/file-sizes-notice.mjs`: no `repository-gate.test.ts`.
  - `apps/desktop/scripts/settle.mjs`: `citations.test.ts` alone, with no `settle.test.ts`.
  - `apps/desktop/scripts/test-in-electron.mjs`: `citations.test.ts`, `stand-ins.test.ts` and `suite-environment.test.ts`, with no `suite-turn.test.ts`.
  - `apps/desktop/vitest.config.mts`: no `layers.test.ts`.
  - `pr-check/lib/small_change.py`: no `decision-record.test.ts`, `record-blocks.test.ts`, `markdown-walk.test.ts`, `routing-declaration.test.ts` or `small-change.test.ts`.
  - `apps/desktop/role-bundle/templates/records/sdd-round.md`: `citations.test.ts` alone, with no `round-record.test.ts`.
  - `apps/desktop/role-bundle/agents/crafter.md`: `citations.test.ts` alone.
  - `apps/desktop/src/renderer/themes.css`: `citations.test.ts` and `file-sizes.test.ts`, with no `appearance.test.ts`, which reads the file by its path.
- **G2, read: how a case reaches a file of the repository other than by an import.** This list is built from what produces a reach. A case's process either loads the file, through an import or a read of the file system, or it starts a process, and that process reads files by its own imports or by paths it derives. The kinds follow, each with the instances `grep` found under `apps/desktop/test/`. The instances are a sample; the kinds are not.
  - K1, an import: vitest's graph follows it.
  - K2, a read by the case's process: `round-record.test.ts` reads the round template. `appearance.test.ts` reads `src/renderer/themes.css`. `korean-input.test.ts`, `records-dialog.test.ts` and `records-place-workflow.test.ts` read `apps/desktop/package.json`. `pr-check.test.ts` reads `role-bundle/docs/forms/the-rule-changes.md`. Product code reads the role bundle at the folder that the helpers `chain-command-run.ts`, `claude-adapter-cases.ts` and `daemon-role-sessions-cases.ts` name as `BUNDLE`, and so do `stage-models.test.ts`, `workflow.test.ts` and `daemon-word-questions.test.ts`. Fixtures are read under `apps/desktop/test/fixtures/`.
  - K3, a script the case runs by its path: the keys of `SCRIPT_READERS`, and two that go through no helper, `settle.mjs` from `settle.test.ts` and `test-in-electron.mjs` from `suite-turn.test.ts` and `suite-environment.test.ts`.
  - K4, a module that script imports: `scripts/gate.mjs` imports `documents-check.mjs`, `file-sizes-notice.mjs`, `gate-reruns.mjs` and `suite-reads.mjs`. `file-sizes-notice.mjs` imports `file-sizes.mjs`. `tests-reading.mjs` imports `citations.mjs`.
  - K5, a folder or file the case hands a process, which reads under it: `PR_CHECK_LIB` (`record-texts.ts`, `record-blocks.test.ts`, `small-change.test.ts`) and `PR_CHECK` (`pr-check.test.ts`, `records-place-workflow.test.ts`), each a `python3` run.
  - K6, a path the case writes into a file that a process then reads: `layers.test.ts` writes a configuration that imports `apps/desktop/vitest.config.mts` by its absolute path.
  - K7, reads a started process makes by its own derivation and not by an import: `chain_check.py` loads `lib/`, `skills/settle/scripts/` and `.github/scripts/` modules through `pr-check/lib/sibling.py#load` by path strings. `settle.mjs` bundles `src/daemon/settle-main.ts` through esbuild. `build.mjs` bundles `src/` and copies `role-bundle/`.
  - K8, the built app under `apps/desktop/dist/`, which the heavy command `test:app` runs where its `Check inputs` entry selects a changed path.
- **G3, read: the listing already loads TypeScript's parser.** `apps/desktop/scripts/tests-reading.mjs` imports `citations.mjs`, which imports `typescript`. Following a script's imports needs no new dependency.
- **G4, read: `scripts/gate.mjs` imports `scripts/suite-reads.mjs`, and the `changes` job of `.github/workflows/check.yml` runs `node scripts/gate.mjs --decide` with no install.** So `scripts/suite-reads.mjs` can import no package, and nothing it imports can either.
- **G5, read: `scripts/gate-reruns.mjs` imports `tests-reading.mjs` with a computed specifier**, `pathToFileURL(join(import.meta.dirname, …))`, which no parser resolves. Its other computed import resolves the package `vitest/node`.
- **G6, read: a setup file of a project can replace a built-in module's exports before the test file loads.** `apps/desktop/test/process-guard.ts` does it for `node:child_process`, and `layers.test.ts` holds it. `apps/desktop/vitest.config.mts` sets no `isolate`, so vitest's default holds and each test file gets modules of its own.
- **G7, read: the shots capture the page and no native menu.** The Settings dialog opens from the sidebar's repository menu in the page (`apps/desktop/test/screenshots-views.ts`), not from the application menu. `apps/desktop/src/main/window-size.ts` gives the window's size, and `screenshots.test.ts` imports it. `apps/desktop/src/main/appearance.ts` keeps the look a window opens in. `apps/desktop/src/daemon/chain/says.ts` opens with "The sentences a person reads of a chain", and the scene imports its `stoppedSays`.
- **G8, executed: how often each folder changes.** `git log --since=2026-11-24 --no-merges --format=%h e71a17ad -- <path> | wc -l` gave 111 commits for `apps/desktop/`, 72 for `src/daemon`, 8 for `src/main`, 53 for `src/renderer` and 45 for `src/shared`. 24 of the 72 daemon commits touch no path under `src/renderer`, `src/shared` or a screenshot file, so they would owe a screenshot run only if the entry took `src/daemon/` whole. `src/daemon/chain/says.ts` changed in 4.
- **G9, executed: the rename's search.** `git grep --no-color --no-line-number -P '\b(SCRIPT_READERS|ownScript)\b' -- . ':!agentory/threads/'` at `3b98ba9f` printed 39 lines in 13 files, each of which *Scope* items 2 and 4 name. The files are `apps/desktop/scripts/tests-reading.mjs`, `apps/desktop/test/own-repository.ts`, `apps/desktop/test/pr-check-cases.ts`, `scripts/suite-reads.mjs`, and these test files under `apps/desktop/test/`: `documents-check`, `file-sizes-notice`, `gate-reruns`, `repository-gate`, `rerun-unstarted`, `round-record`, `shot-links` and `tests-reading`. `git grep -c -P '\bownScript\b' -- apps/desktop/test/own-repository.ts` printed 1, the positive control. No document under `docs/` names either spelling.
- **G10, executed: no file the work grows stands near the guide.** `wc -l` at `3b98ba9f` gave 84 lines for `tests-reading.mjs`, 48 for `suite-reads.mjs`, 46 for `own-repository.ts`, 109 for `tests-reading.test.ts`, 386 for `repository-gate.test.ts` and 50 for `vitest.config.mts`. The bound of `scripts/file-sizes.mjs` reads `apps/desktop/src` and `apps/desktop/test`.
- **G11, read: `docs/README.md` does not exist**, so the policy root has no index. `## Rule changes` names `docs/testing.md` and its edition `docs/testing.ko.md` directly.

## Scope

In:

1. **The listing follows each place a case declares, at the place's grain.** A place is a file or a folder of the repository, from its top. A path that is the place, or stands under it as a folder, lists the place's readers. A place of `PATH_READERS` that is a JavaScript or TypeScript module also lists its readers for each module its imports reach, at any depth. A place of `WALK_READERS` lists its case for a path it is or stands under alone, since that case reads the place as text and runs none of it (H1). The imports followed are:
   - static imports and re-exports;
   - a dynamic `import()` with a literal specifier;
   - `require` with a literal argument.

   Each is resolved relative to its file, as TypeScript's resolver resolves it. A bare specifier names a package and is not followed. The listing keeps every reach it lists today: vitest's graph, a test file among the paths, the documents' readers, and the case of the bound on a file's size and the case of the citations for the places `FOLDERS` and `CASE_READS` give, which it now reads from `WALK_READERS` (S1 to S5).
2. **Two maps in `scripts/suite-reads.mjs` hold every place a case reaches by its path that is no document of `SUITE_READS` (H1).** `PATH_READERS` is the old `SCRIPT_READERS`, renamed and widened to folders and to files a case reads. `WALK_READERS` joins each place that `file-sizes.test.ts` and `citations.test.ts` read whole as text to that case: each folder of `FOLDERS` of `scripts/file-sizes.mjs`, and each place of `CASE_READS`. It is built from those two lists, which stay the one statement of their places, and it replaces the listing's own join of them. `CASE_READS` and `CITING` move out of `apps/desktop/scripts/citations.mjs`, which imports `typescript`, into `apps/desktop/scripts/citing.mjs`, which imports nothing (`frame/plan.md` A18). `SUITE_READERS` and `SUITE_READS` stay as they are. `scripts/suite-reads.mjs` imports no package and nothing that does (G4).
3. **Following a module's imports is a module of its own, `apps/desktop/scripts/import-closure.mjs`.** It gives the files a JavaScript or TypeScript module reaches through its imports, read with TypeScript's parser and resolver. `tests-reading.mjs` imports it. Neither `scripts/suite-reads.mjs` nor anything it imports does.
4. **`apps/desktop/test/own-repository.ts#ownScript` becomes `ownPath`, which takes a file or a folder.** Like `ownScript` now, it throws for a place neither `PATH_READERS` nor `WALK_READERS` holds, and for a reader neither map names among the place's readers. Every call site and every comment that names `ownScript` or `SCRIPT_READERS` changes to the new names. These are the 13 files of G9, with `pr-check-cases.ts#runsTheCheck` among them.
5. **A reader of a place may be a helper module under `apps/desktop/test/`, and the listing then names every test file whose imports reach that helper** (S3). A helper that holds a place's path for the test files that import it may declare the place once, with its own `__filename`, or take each caller's reader, as `pr-check-cases.ts` does.
6. **Phase 1 declares the reaches the issue and its comments name, and those G1 shows.** It also makes literal the computed import of G5 that resolves `tests-reading.mjs`, so the gate's closure reaches the listing. The declarations:
   - `apps/desktop/scripts/settle.mjs`, with its bundled entry `apps/desktop/src/daemon/settle-main.ts` (K7);
   - `apps/desktop/scripts/test-in-electron.mjs`;
   - `apps/desktop/vitest.config.mts`, for `layers.test.ts`;
   - the round template, for `round-record.test.ts`;
   - `src/renderer/themes.css`, for `appearance.test.ts`;
   - `pr-check`, as one folder. Every case that runs the checker or puts `pr-check/lib` on python's path declares it whole, since the checker's modules load each other by path strings (K7).
7. **A guard in every layer refuses a reach that no declaration covers, from phase 3 (item 8).** It is a module of its own, `apps/desktop/test/reach-guard.ts`, which the configuration loads as a setup of each project. In a case's process it covers two acts:
   - the read of a file's content or of a folder's entries;
   - the start of a process whose command, one of its arguments, or a part, split at the path delimiter, of an environment value that differs from the value its variable held when the test file began names a path. A value the test file began with is no reach (`frame/plan.md` A28).

   Either act throws where the path exists under the repository's top, is not declared, and stands under no excluded root. The throw names the test file, the path and `ownPath`. A path is declared where it is a place, or stands under one, that a call of `ownFile` or `ownPath` returned in the same test file's run. A relative argument resolves against the process's `cwd` option. The excluded roots are each `node_modules` folder, `apps/desktop/dist/`, `apps/desktop/test/` and `.git/`. The top itself is no reach (S6). The folder a process starts in is not read as a reach, since a run of git in a folder reads its index and not each file under it.
8. **The guard measures before it refuses.** Phase 2 builds the guard with a recording arm alone. Where the variable `OWLERY_REACHES` names a file, the guard appends each act item 7 would refuse to that file as a line of H5, and refuses nothing. Where the variable is unset, the guard does nothing. Phase 2 also declares G2's sample. The orchestrator then runs the whole suite once with the variable set, `test` and `test:app`, and hands the file to phase 3. Phase 3 writes the count and the list into its phase record and declares each listed reach through `ownPath`. Then it turns the recording arm into the refusing arm of item 7. Where the list is longer than one phase can declare, phase 3 hands back with the declarations it made and the rest of the list. The orchestrator then defers the rest, with the refusing arm, to a follow-up work item (`frame/plan.md` *Phases*). The broad gate then confirms a tree that the measuring run already counted (S9).
9. **The `screenshots` entry of `Check inputs` in `agentory/config.json` also selects `apps/desktop/src/main/` and `apps/desktop/src/daemon/chain/says.ts`** (H4, S10). The rest of `apps/desktop/src/daemon/` stays out (`frame/plan.md` *Alternatives considered*, and `frame/questions.md` Q1).

Out, with why:

- **A fixture under `apps/desktop/test/fixtures/` (K2), and a module the configuration loads from `apps/desktop/test/` for a layer.** A fixture changes with the case it serves. The broad gate's reruns already treat both as the suite's harness and pass over no failure where one changed (`docs/testing.md` *The runs of a work item*). Declaring each fixture would grow the map for runs the reruns' rule already owes.
- **A path a case hands a process inside other text (K6).** Examples are a path written into a file the process reads, a git revision such as `HEAD:<path>`, and a script given to `python3 -c`. No exact reading tells such a path from the text around it. The rule of `## Rule changes` 3 has a case that writes such a path take it from `ownPath`, as `layers.test.ts` will, and review reads it.
- **Reads a started process makes by its own derivation (K7), other than through the imports *Scope* item 1 follows.** The guard sees only the case's own process. Those reads are covered by declaring the folder that holds what the process reads, as `pr-check` and the `settle-main.ts` entry do, and review reads it. A build through `build.mjs` reads the files that `test:app`'s entry already selects (K8).
- **A computed import specifier.** No parser resolves it. The tree holds two: one to a repository file, which *Scope* item 6 makes literal, and one to a package, which `install`'s entry covers.
- **Python's own imports.** The checker's modules load each other through `lib/sibling.py#load`, so an import parser would miss most of them. The folder `pr-check` is followed whole instead (*Scope* item 6).
- **A change of the daemon's prompts or of how the daemon reads the listing.** The output and the command stay as they are (H2, H3).

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 a module a script imports | Given a case declares a script it runs by its path. When the listing is given a module the script's imports reach at any depth. Then it names that case's test file. In this tree, `scripts/documents-check.mjs`, `scripts/file-sizes-notice.mjs`, `scripts/file-sizes.mjs` and `scripts/gate-reruns.mjs` each list `repository-gate.test.ts`. | a case of `tests-reading.test.ts` that runs the listing in this tree; fixture cases for each of: depth, a re-export, a dynamic import with a literal, a bare specifier not followed, and a computed specifier not followed |
| S2 a path under a declared folder | Given a case declares a folder. When the listing is given a path under it. Then it names the case's test file, and a path beside the folder does not. In this tree, `pr-check/lib/small_change.py` lists `decision-record.test.ts`, `record-blocks.test.ts`, `markdown-walk.test.ts`, `routing-declaration.test.ts` and `small-change.test.ts`, and each test file that runs `pr-check/skills/code-review/scripts/chain_check.py`. | the same case of `tests-reading.test.ts`; a fixture case for the edge, a folder `a` against a path `ab/x` |
| S3 a helper as a reader | Given a helper module under `apps/desktop/test/` declares a place. When the listing is given a path of the place. Then it names each test file whose imports reach the helper, and no other. | a fixture case |
| S4 a file a case reads | Given `apps/desktop/role-bundle/templates/records/sdd-round.md`, the listing names `round-record.test.ts`. Given `apps/desktop/src/renderer/themes.css`, it names `appearance.test.ts`. Given `apps/desktop/src/shared/protocol.ts`, a path under places of `WALK_READERS`, it names `file-sizes.test.ts` and `citations.test.ts`. | the case of S1 |
| S5 a script run by its path outside the helper today | `apps/desktop/scripts/settle.mjs` and `apps/desktop/src/daemon/settle-main.ts` list `settle.test.ts`. `apps/desktop/scripts/test-in-electron.mjs` lists `suite-turn.test.ts` and `suite-environment.test.ts`. `apps/desktop/vitest.config.mts` lists `layers.test.ts`. | the case of S1 |
| S6 the guard | A case fails where it reads a file or lists a folder under the top without a declaration, or starts a process that names such a path in its command, an argument, or a part of an environment value that differs from the one the test file began with. Its sentence names its test file, the path and `ownPath`. The same act passes where the path is a declared place, stands under a declared folder or an excluded root, lies outside the top, or does not exist, and a start passes where the path stands only in an environment value the test file began with. A declaration made in one test file does not admit the act in another test file, whether the two run in one process or in two. | `apps/desktop/test/reach-guard.test.ts`. Its cases run fixture files in a vitest of their own, as `layers.test.ts` does, and each arm of the guard is seen red with that arm removed. |
| S7 the helper refuses | `ownPath` throws for a place neither `PATH_READERS` nor `WALK_READERS` holds and for a reader neither map names among the place's readers, and each sentence names `PATH_READERS`. It returns each place of either map for each reader the map names. Every place and reader of either map is a file or a folder the tree holds. | the cases of `repository-gate.test.ts` that hold `ownScript` today, renamed |
| S8 the output and the costs stay | The command prints the same form (H3), writes no file and loads no test module. `testsReading` keeps its call (H2). Two runs at once each print the full list. | the existing cases of `tests-reading.test.ts` |
| S9 the whole tree is declared | The measuring run's file, taken at phase 2's head, holds the reaches that phase 3 declares. After phase 3 the suite passes with the refusing guard in every layer. | the measuring run's file, read in `trail/phases/phase-3.md`; the broad gate's whole run, which the orchestrator takes |
| S11 the recording arm | Where `OWLERY_REACHES` names a file, each act S6 refuses appends one line of H5, and the case goes on. The same acts on a declared or excluded path append nothing. Where the variable is unset, nothing is written and nothing is refused. Two test files that run at once each append whole lines. | `apps/desktop/test/reach-guard.test.ts` at phase 2; phase 3 replaces these cases with S6's |
| S10 the screenshot run's input | `git ls-files` over the `screenshots` entry's pathspecs lists `apps/desktop/src/main/window-size.ts` and `apps/desktop/src/daemon/chain/says.ts`, and no other file of `apps/desktop/src/daemon/`. | that command, at the phase's head |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | `scripts/suite-reads.mjs` exports `PATH_READERS` and `WALK_READERS`. In each, the keys are places, and each value is an array of readers. A place is the path of a file or a folder from the repository's top, with `/` between names and no trailing `/`. A reader of `PATH_READERS` is the path from the top of a test file or of a helper module under `apps/desktop/test/`. `WALK_READERS` is built from `FOLDERS` of `scripts/file-sizes.mjs`, each folder read by `apps/desktop/test/file-sizes.test.ts`, and from `CASE_READS` of `apps/desktop/scripts/citing.mjs`, each place read by `apps/desktop/test/citations.test.ts`, and holds no place by hand. For a place of `PATH_READERS` the listing follows a module's imports (*Scope* item 1), and for a place of `WALK_READERS` it follows none. `apps/desktop/test/own-repository.ts` exports `ownPath(path, reader)`, which returns the place's absolute path. `reader` is the calling module's `__filename`. It throws for a place neither map holds and for a reader neither map names among the place's readers. `SUITE_READERS`, `SUITE_READS` and `ownFile` keep their names and forms. | the listing, whose result H2 and H3 give; the guard and declarations of phases 2 and 3; every test author; `## Rule changes` 1 to 6 |
| H2 | `apps/desktop/scripts/tests-reading.mjs#testsReading(paths, { desktop, top })` keeps its call and resolves to the test files from the top, sorted and each once. Further options are the build's. | `scripts/gate-reruns.mjs`, which the broad gate runs |
| H3 | Unchanged: `node apps/desktop/scripts/tests-reading.mjs <path>...`, run from the top, prints one test file per line from the top, each once and sorted, and nothing for no path. It exits 0. On a failure it exits non-zero with its reason first on stderr. | the daemon's crafter prompts, through `Tests reading paths`; this repository's sessions |
| H5 | The recording arm's file holds one line for each act the guard would refuse, appended as `<test file>\t<act>\t<path>\n`. `<test file>` and `<path>` are paths from the repository's top. `<act>` is `read` for a read of a file or a folder, and `start` for a process start. The same line may stand more than once. | the orchestrator, which hands the file to phase 3; phase 3, which declares each path |
| H4 | The `screenshots` entry of `Check inputs` in `agentory/config.json` holds its present pathspecs, then `apps/desktop/src/main/` and `apps/desktop/src/daemon/chain/says.ts`. | the daemon's crafter prompts; this repository's orchestrator, by `CLAUDE.md` *Work items across sessions and machines* |

## What the daemon could do beyond the issue

- **Measure the listing's misses.** At each broad gate the daemon could compare the files whose failure the reruns could not pass over with the files the listing named for the phases' changed paths. It would record each failing file the listing did not name, with the path that reached it. The class then has a count instead of a review's chance finding. An issue to file.
- **Name the unread paths in the crafter's prompt.** Beside the files the listing found, the daemon could name the changed paths it found no reader for, so the crafter sees what no case reads. That changes the prompt and H3's output, so it is an issue to file.
- **Keep the guard's refusals with the work item.** The daemon reads each phase's test runs. Where the guard refuses a reach in a crafter's run, the daemon could put the refusal into the phase's record of what the build found, so the crafter need not write it. An issue to file, after the first.

## Rule changes

- change
  file: docs/testing.md
  section: The runs of a work item
  from: each test file `scripts/suite-reads.mjs` names as opening a document among them or as running a script among them by its path,
  to: each test file `scripts/suite-reads.mjs` names as opening a document among them, or as reaching by its path a place that a path is or stands under, or a module outside the places it names as read whole as text whose imports reach a path at any depth, each test file whose imports reach a helper of `apps/desktop/test/` that the same file names so,
- change
  file: docs/testing.ko.md
  section: 작업 하나가 거치는 실행
  from: `scripts/suite-reads.mjs`가 경로 가운데 문서를 연다고, 또는 경로 가운데 스크립트를 그 경로로 돌린다고 적은 테스트 파일을 꼽습니다.
  to: `scripts/suite-reads.mjs`가 경로 가운데 문서를 연다고 적은 테스트 파일, 경로가 바로 그것이거나 그 아래에 있는 자리에 그 경로로 닿는다고 적은 테스트 파일, 같은 파일이 글로 통째 읽는다고 적은 자리 밖에서 import가 어느 깊이에서든 경로에 닿는 모듈에 그 경로로 닿는다고 적은 테스트 파일, 같은 파일이 그렇게 적은 `apps/desktop/test/`의 도우미에 import가 닿는 테스트 파일을 꼽습니다.
- add
  file: docs/testing.md
  section: The runs of a work item
  to: **A case reaches each file or folder of the repository that is no document of `scripts/suite-reads.mjs` by its path through `apps/desktop/test/own-repository.ts#ownPath`, and in every layer the suite refuses a read or a process start that names such a path the case did not take from there.** A reach by path is no import, so the listing of the test files that read given paths names its readers only from `PATH_READERS` and `WALK_READERS` of `scripts/suite-reads.mjs`, and `ownPath` throws for a place or a reader neither map names. `WALK_READERS` joins the places that the case of the bound on a file's size and the case of the citations read whole as text, the folders of `FOLDERS` of `scripts/file-sizes.mjs` and the places of `CASE_READS` of `apps/desktop/scripts/citing.mjs`, to the case that reads each, and the listing follows no import of them. Through release 0.3.3 cases reached scripts, templates, a configuration and the checker's folder around the map, and the listing named no case that read them, so a change to one of them listed none (issue #528). The guard, `apps/desktop/test/reach-guard.ts`, refuses two acts: the read of a file or a folder, and the start of a process whose command, argument or environment value names a path. An environment value counts only where it differs from the value its variable held when the test file began, since under `pnpm` that environment names the repository's folders on every start. It refuses where the path exists under the repository's top, outside each `node_modules` folder, `apps/desktop/dist/`, `apps/desktop/test/` and `.git/`, and is no place, nor under one, that `ownFile` or `ownPath` returned in that test file's run. The guard sees the case's own process alone. So a case that hands a process a path inside other text takes the path from `ownPath`. A case that runs a program which reads files by paths of its own declares the folder that holds what the program reads.
    check: apps/desktop/test/reach-guard.test.ts
- add
  file: docs/testing.ko.md
  section: 작업 하나가 거치는 실행
  to: **테스트는 `scripts/suite-reads.mjs`의 문서가 아닌 저장소의 파일이나 폴더에 그 경로로 닿을 때 `apps/desktop/test/own-repository.ts#ownPath`를 거치고, 테스트 묶음은 모든 레이어에서 거기서 받지 않은 그런 경로를 짚는 읽기와 프로세스 시작을 거절합니다.** 경로로 닿는 것은 import가 아니므로, 주어진 경로를 읽는 테스트 파일의 목록은 그 읽는 쪽을 `scripts/suite-reads.mjs`의 `PATH_READERS`와 `WALK_READERS`에서만 꼽고, `ownPath`는 두 맵 어느 쪽도 적지 않은 자리나 읽는 쪽에서 예외를 던집니다. `WALK_READERS`는 파일 크기 한도의 테스트와 인용의 테스트가 글로 통째 읽는 자리, 곧 `scripts/file-sizes.mjs`의 `FOLDERS`에 있는 폴더와 `apps/desktop/scripts/citing.mjs`의 `CASE_READS`에 있는 자리를 각각 그것을 읽는 테스트에 잇고, 목록은 그 자리의 import를 따라가지 않습니다. 릴리스 0.3.3까지 테스트는 스크립트, 템플릿, 설정, 검사의 폴더에 맵을 거치지 않고 닿았고, 목록은 그것을 읽는 테스트를 꼽지 못해서 그런 파일을 바꾼 변경에 테스트가 하나도 꼽히지 않았습니다(이슈 #528). 가드 `apps/desktop/test/reach-guard.ts`는 두 가지를 거절합니다. 파일이나 폴더의 읽기, 그리고 명령이나 인자나 환경 변수의 값이 경로를 짚는 프로세스의 시작입니다. 환경 변수의 값은 테스트 파일이 시작할 때 그 변수가 가졌던 값과 다를 때만 봅니다. `pnpm` 아래에서는 그 환경이 시작마다 저장소의 폴더를 짚기 때문입니다. 그 경로가 저장소 루트 아래에 있고, 어느 `node_modules` 폴더, `apps/desktop/dist/`, `apps/desktop/test/`, `.git/` 아래에도 있지 않으며, 그 테스트 파일의 실행에서 `ownFile`이나 `ownPath`가 돌려준 자리도 그 아래도 아닐 때 거절합니다. 가드는 테스트 자신의 프로세스만 봅니다. 그래서 다른 글 안에 경로를 넣어 프로세스에 넘기는 테스트는 그 경로를 `ownPath`에서 받습니다. 자기 경로로 파일을 읽는 프로그램을 돌리는 테스트는 그 프로그램이 읽는 것을 담은 폴더를 적습니다.
    check: apps/desktop/test/reach-guard.test.ts
- change
  file: docs/testing.md
  section: The runs of a work item
  from: for a path that is or stands under a folder or a file `apps/desktop/scripts/citations.mjs` names as read by the case of the citations of a unit,
  to: for a path that is or stands under a folder or a file `apps/desktop/scripts/citing.mjs` names as read by the case of the citations of a unit,
- change
  file: docs/testing.ko.md
  section: 작업 하나가 거치는 실행
  from: `apps/desktop/scripts/citations.mjs`가 그 테스트가 읽는다고 적은 폴더나 파일의 경로
  to: `apps/desktop/scripts/citing.mjs`가 그 테스트가 읽는다고 적은 폴더나 파일의 경로

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| the name `SCRIPT_READERS`, and its comment's hand rule that a module the gate loads names the gate's readers | `scripts/suite-reads.mjs#SCRIPT_READERS` | `PATH_READERS` (H1). The listing follows a declared script's imports (*Scope* item 1), so nobody copies a reader onto an imported module by hand. |
| the entry `scripts/gate-reruns.mjs`, and the reader `gate-reruns.test.ts` of the entry `apps/desktop/scripts/tests-reading.mjs`, each of which only an import gives | `scripts/suite-reads.mjs#SCRIPT_READERS` | the closure of `scripts/gate.mjs`, which both test files run, gives each (S1) |
| the helper's old name | `apps/desktop/test/own-repository.ts#ownScript` | `ownPath` (H1) |
| the keys `pr-check/lib/small_change.py` and `pr-check/skills/code-review/scripts/chain_check.py` | `scripts/suite-reads.mjs#SCRIPT_READERS` | the place `pr-check`, declared whole, which every former reader of either key reads |
| the computed specifier of the listing's import | `scripts/gate-reruns.mjs#reading` | a literal specifier (*Scope* item 6) |
| the listing's own join of the places two cases read whole as text | `apps/desktop/scripts/tests-reading.mjs#OWN_WITHIN` | `scripts/suite-reads.mjs#WALK_READERS` (H1), which `ownPath` reads too (*Scope* item 2) |
| the listing's name for the case of the bound on a file's size | `apps/desktop/scripts/tests-reading.mjs#SIZE_CASE` | the reader of each folder of `FOLDERS` in `WALK_READERS` (H1) |
| the listing's name for the case of the citations | `apps/desktop/scripts/tests-reading.mjs#CITATIONS_CASE` | the reader of each place of `CASE_READS` in `WALK_READERS` (H1) |
| the places whose citations the command reads, in the module that imports `typescript` | `apps/desktop/scripts/citations.mjs#CITING` | `apps/desktop/scripts/citing.mjs`, which imports nothing, so `scripts/suite-reads.mjs` can import the list through it (*Scope* item 2) |
| the places of `CITING` the case of the citations reads | `apps/desktop/scripts/citations.mjs#CASE_READS` | `apps/desktop/scripts/citing.mjs`, for the same reason |
| the guard's recording arm and the variable `OWLERY_REACHES`, which phase 2 adds | `apps/desktop/test/reach-guard.ts` | the refusing arm, in phase 3. After the measuring run nothing calls the recording arm, and the refusing arm reports each new reach in the run of its own file. |

The guard is a new mechanism. It catches the reaches that issue #528 and its four comments found by review across releases 0.3.0 to 0.3.3. There were at least ten, each found a round or a phase after the change that should have listed it. In return it takes out the hand rule and the hand entries above, which the old map relied on and which missed each case of K4. Nothing else can go: `ownFile`'s throw is the gate's rule for documents, and the guard does not repeat it.

Framed 2026-12-03 by framer, before the build.
