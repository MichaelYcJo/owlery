# Design: the chain and its cases stand in two huge files (#532, the chain's part)

## Grounding

The tree as read at `653fa1d9`, which is `39d33ea2` with this work item's `routing.md`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/testing.md` *The layers* | A file names the lightest layer its cases need, so each test file this work writes names its own layer and does not inherit the line of the file it was cut from (*Scope* item 5). |
| `docs/testing.md` *The runs of a work item* | A phase runs the files it changed and the files that read what it changed, the typecheck once, and the built-app files in one batch where it changed what the built app is built from. Each phase that moves source owes those runs, which sets the number of source phases (`frame/plan.md` *Alternatives considered*, row 13). |
| `docs/testing.md` *One world per file* | A file builds each world it starts from once. Each file cut from `chain.test.ts` and `chain-handover.test.ts` that starts a `Daemon` builds its own world, which adds builds and changes no case. |
| `docs/testing.md` *The budget* | No file is split to pass its budget. This work cuts by the source a group of cases reads, and promises nothing about a file's time. |

Facts the scope, the decisions and the order stand on:

| # | Fact | Label | Command or file |
|---|---|---|---|
| G1 | `apps/desktop/src/daemon/chain.ts` holds 2,770 lines; `apps/desktop/test/chain.test.ts` 4,168, `chain-handover.test.ts` 1,092 and `role-bundle.test.ts` 1,151. | executed | `wc -l` on the four files |
| G2 | `chain.ts` is imported by nine source files (`chain-command.ts`, `daemon.ts`, `github.ts`, `inspection-sheet-records.ts`, `inspection-state.ts`, `last-look.ts`, `ledger.ts`, `repositories.ts`, `stage-records.ts`, all under `apps/desktop/src/daemon/`) and by twenty-five files under `apps/desktop/test/`. Three of the source files and nine of the test files are files another part of #532 moves, as the spawn's table of the release lists them. | executed | `grep -rln 'from "\(\./\|\.\./src/daemon/\)chain"' src test` in `apps/desktop` |
| G3 | Outside `chain.ts`, the tree cites a unit as `chain.ts#<name>` 166 times under `apps`, `docs` and `scripts`: 65 times in `daemon.ts`, 39 in `stage-records.ts`, 14 in `chain-command.ts`, 8 in `shared/protocol.ts`, and in `docs/architecture.md`, `docs/testing.md` and `scripts/gate.mjs` among the rest. | executed | `git grep -c -E '[^a-z-]chain\.ts#' -- apps docs scripts` |
| G4 | None of the modules `chain.ts` imports from imports `chain.ts`, so its parts can import those modules directly without a cycle through them. | executed | `git grep -n 'from "\./'` over the twelve modules of the daemon's folder that `chain.ts`'s import block names, filtered for `chain"` |
| G5 | `chain.ts` holds 216 top-level definitions, 173 of them exported, under six banners after an unbannered head: *The step owed*, *The routing a first start writes*, *The prompts*, *The reading of a stage's answer*, *The calls a role's rule refused*, *The chain as the store keeps it*. | executed | the search of scenario S6, and `grep -c '^export '` |
| G6 | The callers differ by banner. The record names, commit subjects and trailers of the head are read by `stage-records.ts`, `inspection-sheet-records.ts` and `github.ts`; the head's sentences by `daemon.ts` and `chain-command.ts`; `pullRequestOwed` and `mergeOwed` by `daemon.ts`, with their facts by `github.ts`; the store's readers by `ledger.ts`, `last-look.ts` and `repositories.ts`; the prompts of convergence, fold and ruling by `daemon.ts`, and the other prompts by `stage-records.ts`. | executed | a probe that maps each export of `chain.ts` to the files whose import of `chain` names it, `test_tmp_callers.py` in the framer's scratch directory |
| G7 | Under *The step owed*, `recordedBase`, `baseOf`, `whyNoBase`, `whyTookUnmerged` and `standingOf` are `async` and read a worktree; `stepOwed`, `gateHolds`, `passedBefore` and `gateBefore` take values alone. | read | `apps/desktop/src/daemon/chain.ts` *The step owed* |
| G8 | A module file beside a folder of the same name resolves to the file: `import … from "./chain"` reads `chain.ts` where `chain/part.ts` stands and no `chain/index.ts` does, under `tsc` with `moduleResolution` `Bundler` and under `esbuild --bundle`. Vitest's resolution was not run. | executed; vitest unverified, answered by `frame/questions.md` Q2 | a probe of three files in the framer's scratch directory: `tsc --noEmit` exit 0, and the bundle printed `file 1` |
| G9 | `apps/desktop/build.mjs` names `src/daemon/chain-main.ts` as an entry point and holds no list of the daemon's modules, and `apps/desktop/scripts/layers.mjs` finds test files by reading `test/` and each file's first line. No list in the tree names a source module or a test file that this work would have to extend. | read | `apps/desktop/build.mjs`, `apps/desktop/scripts/layers.mjs`, `apps/desktop/vitest.config.mts` |
| G10 | `chain.test.ts` holds, at top level, seventeen groups that call the chain's functions and two that start a `Daemon`: *a work item's chain*, with six groups nested in it and 22 cases of its own, which stand before, between and after those groups, and *the person's change of the route in the work item's view, as the work item's chain meets it*. The cases of `framePrompt` stand in the group *a stage's prompt*. | executed | `grep -n '^describe\|^  describe'` and `grep -n 'framePrompt('` on the file; for the group's own cases, the lines that open with two spaces and `it(` or `it.<word>(` between the group's opening line and its closing line |
| G11 | `check:` lines of `docs/architecture.md`, `docs/iadd.md`, `docs/product.md` and their Korean editions name `apps/desktop/test/chain.test.ts`, `chain-handover.test.ts` and `role-bundle.test.ts`, on 62 lines in all, and `apps/desktop/role-bundle/docs/forms/the-rule-changes.md` names `chain.test.ts` in an example. No script of this repository refuses a `check:` line of `docs/` whose file is gone. | executed, then read | `git grep -c -E 'apps/desktop/test/(chain\|chain-handover\|role-bundle)\.test\.ts' -- docs`; `scripts/documents-check.mjs`, `.github/workflows/check.yml` |
| G12 | The version stands in `apps/desktop/package.json` and in `.github/workflows/owlery-inspection.yml`, whose step name and two `git clone --branch` lines carry it. `apps/desktop/test/records-place.test.ts` holds a case that reads both files of the tree and fails where the workflow is not the one a setup writes for the app's version. | executed, then read | `git grep -n '0\.3\.0'`, `git show 6b6a5ccf --name-only`; the case *holds Owlery's own workflow to the one a setup writes for the app's version* |
| G13 | The three test files hold 205, 38 and 40 lines that open a case, one of them an `it.each`. | executed | `grep -c` for `it(` and `it.<word>(` on each file |

## Scope

In:

1. Every definition of `apps/desktop/src/daemon/chain.ts` moves, unchanged, into the modules H2 names. `chain.ts` stays at its path and keeps H1.
2. The groups of `apps/desktop/test/chain.test.ts` move, unchanged, into the files H3 names, and `chain.test.ts` keeps the groups H3 gives it.
3. `apps/desktop/test/chain-handover.test.ts` and `apps/desktop/test/role-bundle.test.ts` are each cut as H3 states.
4. A group of cases moves whole. Where one group is divided between two files, each file repeats the group's title and options, so each case's full name stays (S2).
5. Each test file this work writes opens with the line of the lightest layer its cases need, and a file that keeps its name takes its line by the same rule.
6. The version moves, and the check workflow's pin with it (H4), in the last phase.

Out, each with why:

- **The import lines of every file outside items 1 to 3.** H1 keeps them true, and three other parts of #532 move those files while this one builds (G2).
- **The comments and documents that cite `chain.ts#<name>`** (G3). H1 keeps each citation naming a file that exports the name.
- **The `check:` lines of `docs/`** (G11). Each file they name still stands after this work (H3). Which rule's cases moved to which file is one reading of the tree after all four splits, proposed in `frame/plan.md` *Overlap with the release*.
- **Moving the other importers from `chain.ts` to the subject modules.** It can start only once the other parts' moves have merged, and it is a follow-up for the orchestrator to file.
- **The case that fails a file past 1,000 lines, the notice past 800, the policy section and the frame rule.** They are the bound part's.
- **`apps/desktop/test/chain-run.ts`** and the test files `chain-gate`, `chain-inspection`, `chain-judgments` and `chain-pull-request`. Each stands under 1,000 lines and none is cut from the three files of this part.
- **Any change of behaviour:** no message, no sentence a person reads, no stored format, and no case's title, body or assertion.

### What the daemon could do beyond the issue

- The daemon lists the test files that read a changed path from the import graph (`apps/desktop/scripts/tests-reading.mjs`). While importers reach the chain through `chain.ts`, a change of one module lists every importer. Once importers name the subject modules, the list a phase's prompt carries narrows to that subject's files with no change to the daemon.
- The daemon holds each stage's base and head. For a work item whose frame promises a move with no change, it could compute the two readings S2 and S3 ask for, the case names before and after and the lines that are not moved lines, and hand the proofer those lines alone.
- The daemon sees every open work item's branch. It could read which files two of them change and state the meeting that each frame's *Overlap with the release* now states by hand.
- The daemon knows, from a merged work item's diff, which test file named on a `check:` line was cut. It could name those lines at the settle.

## User scenarios & acceptance *(mandatory)*

The base is the commit the branch was cut from, `39d33ea2`.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1, importers stand | Given a file outside *Scope* items 1 to 3 that imports `chain`, when this work is merged, then no line of that file differs from the base and the project typechecks. | `git diff --stat <base>..HEAD` names only `chain.ts`, the files of H2, H3 and H4, a test helper file a phase's record names, and this work item's records; `pnpm run typecheck` in `apps/desktop`. |
| S2, the same cases | Given the suite at the base, when the split is done, then the suite holds the same cases: the full name of each case, its groups' titles and its own, taken without its file, forms the same list with the same repeats at the base and at the head. | The list of case names the suite's own collection gives at the base and at the head, sorted and compared (`frame/questions.md` Q1). |
| S3, the bodies are kept | Given a test file of *Scope* items 2 and 3 at the base, then every line of it stands in a file cut from it or in a helper file the phase's record names, except its import lines, its opening comment and its layer line. A file cut from it holds no other line than those, import lines, an opening comment, a layer line, and the repeated opening and closing of a group under *Scope* item 4. | A comparison of the lines of each file at the base with the lines of the files cut from it; `git diff --color-moved` over the same files shows review the lines that are not moved. |
| S4, the source is kept | Given `chain.ts` at the base, then every line of a definition, with its comment, stands in one module of H2. A module holds no other line than those, its import lines, its opening comment, and the word `export` before a definition that another module now imports. | The same comparison between `chain.ts` at the base and the files of H2; the cases of S2 pass unchanged. |
| S5, the sizes | No file this work writes or cuts stands past 1,000 lines. Each of them that stands past 800 is named in the phase's record with the one subject it holds. | `wc -l` on `chain.ts` and the files of H2 and H3. |
| S6, `chain.ts` holds no definition | After phase 2, `chain.ts` holds its opening comment and re-exports alone. | The first search under this table prints nothing. At `653fa1d9` it prints 216 lines, each a definition *Scope* item 1 moves. |
| S7, no module reads the chain through `chain.ts` | A module of H2 imports another module of H2 by its own path. | The second search under this table prints nothing. At `653fa1d9` the folder does not stand and the search prints nothing; its pattern matches the line `import { a } from "../chain";`. |
| S8, the built app runs on the split | The daemon and the chain command, bundled from the modules, start and run a chain as before. | The built-app files' batch, `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop`, at the close of each phase that moves source. |
| S9, an older store | A chain an older build stored reads as it read before, since the store's readers move unchanged. | The cases of the group *a chain as the store reads it*, in `chain-store.test.ts`. |
| S10, a build cut between phases | Where the build stops after any phase, the tree typechecks, `chain.ts` keeps H1, and each file's cases pass. | Each phase's *Verified by* cell in `frame/plan.md`. |
| S11, another part merges the base | Given another part of #532 built at the base, when it merges the release branch after this work, then each of its imports of `chain` resolves with no edit. | That part's typecheck after its merge of the base. |
| S12, the version and the pin | `apps/desktop/package.json` and `.github/workflows/owlery-inspection.yml` carry the version H4 names, and the workflow is the one a setup writes for it. | `node scripts/test-in-electron.mjs test/records-place.test.ts` in `apps/desktop`, whose case reads both files in the tree (G12); the `inspection` check's run on the pull request. |

The searches of S6 and S7, each run from the repository's top level, each to print nothing:

```
git grep --no-color --no-line-number -E '^(export )?(declare )?(async )?(function|const|let|class|interface|type|enum) [A-Za-z_$]' -- apps/desktop/src/daemon/chain.ts
git grep --no-color --no-line-number -E 'from "\.\./chain"' -- apps/desktop/src/daemon/chain/
```

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | `apps/desktop/src/daemon/chain.ts` stands at its path and exports every name it exports at the base, value or type, each naming the unit it names at the base. This holds at every phase's close. For every file outside H2 and H3, the import path of the chain is `chain.ts`'s, as at the base. | The builds of the other parts of #532, whose files import `chain` (G2) and cite `chain.ts#<name>` (G3); phases 2 to 5. |
| H2 | The chain's modules stand in the folder `apps/desktop/src/daemon/chain/`, which holds no `index.ts` and into which no other work item of the release writes. The folder's files and what each holds are the first table below. `framePrompt` stands in `chain/prompts.ts`. | Phases 3 to 5, whose test files import the modules; the bound part, which changes `framePrompt`; the daemon's part, which names its own modules outside this folder. |
| H3 | The test files and the groups each holds are the second table below. Each of `chain.test.ts`, `chain-handover.test.ts` and `role-bundle.test.ts` still stands. A further file cut from a file of that table takes that file's name with one more word before `.test.ts`, as `chain-handover-<word>.test.ts`, `role-bundle-<word>.test.ts` and `chain-start-stopped.test.ts` do. The cases that read `apps/desktop/role-bundle/agents/framer.md` stay in `role-bundle.test.ts`. | The bound part, whose cases of the frame rule join the cases of `framePrompt` and of the framer's text; whoever re-points the `check:` lines of `docs/`. |
| H4 | `apps/desktop/package.json` `version` holds the number the owner gave the release on 2026-12-01 (`routing.md` *Why this way*), and `.github/workflows/owlery-inspection.yml` is the text a setup writes for that version, which `apps/desktop/src/daemon/records-place.ts` gives. | The case of G12; the `inspection` check on every later pull request into the release branch; every later work item of the release, which leaves both files as they stand. |

The files of H2. A banner is a banner of `chain.ts` at the base (G5).

| File under `apps/desktop/src/daemon/chain/` | Holds |
|---|---|
| `record-names.ts` | From the head: the names of the record files and folders, of a phase's and a round's file, the commit subjects with `isRecordSubject`, and the trailers. |
| `says.ts` | From the head, and from *The prompts* the sentences of where a chain rests or waits (`framedSays`, `paneWorksSays`, `unplannedSays`): the sentences a person reads of a chain's state and of its stops. |
| `pull-request.ts` | From the head: `pullRequestOwed`, `mergeOwed` and the facts they read. |
| `step.ts` | From *The step owed*: the standing's types, `Step`, `stepOwed`, `gateHolds`, and what a chain does before a fix pass. Its functions take values and read nothing. |
| `standing.ts` | From *The step owed*: the units that read a worktree, which are the base's reads and `standingOf`. |
| `routing.ts` | *The routing a first start writes*. |
| `prompts.ts` | From *The prompts*: the prompt's type and text, and the prompts of a round, a fix pass, an inspection, a frame, a reframe and a build, with the heavy runs' lines. |
| `judgments.ts` | The orchestrator's judgments: from *The prompts*, the prompts of convergence, fold, ruling and route; from *The reading of a stage's answer*, the readings of the orchestrator's answers, the route's history and the sentences of what was judged. |
| `answers.ts` | From *The reading of a stage's answer*: what a stage's answer asks and leaves. *The calls a role's rule refused*: the refusals' record, the round record written from an answer, and a fix pass's record. |
| `store.ts` | *The chain as the store keeps it*. |

The files of H3. A title is a group's title at the base (G10).

| File under `apps/desktop/test/` | Groups |
|---|---|
| `chain.test.ts` | *the step a chain owes*; *what a chain does before a fix pass*; *the order after the person's change of the route in the work item's view* |
| `chain-prompts.test.ts` | *a stage's prompt*; *the inspection's prompt* |
| `chain-orchestrator.test.ts` | *the orchestrator's answer*; *a judgment's prompt* |
| `chain-answers.test.ts` | *a round's answer*; *a reference a round's answer makes*; *the record a fix pass left*; *the questions a stage's answer asks*; *the record of the calls a role's rule refused* |
| `chain-routing.test.ts` | *the routing a first start writes*; *a question of a model in the batch (`modelQuestions`)*; *the route question a pane puts (`routeQuestions`)* |
| `chain-store.test.ts` | *a chain as the store reads it* |
| `chain-build.test.ts` | of *a work item's chain*: *the build stage (#54)*; *the heavy runs a crafter's prompt names (#472)* |
| `chain-frame.test.ts` | of *a work item's chain*: *the frame stage (#52)* |
| `chain-start.test.ts` | of *a work item's chain*: its own cases; *a chain that starts again from the records* |
| `chain-start-stopped.test.ts` | of *a work item's chain*: *a stage that fails or is stopped*; *a start that is refused* |
| `chain-route-change.test.ts` | *the person's change of the route in the work item's view, as the work item's chain meets it* |
| `chain-handover.test.ts` | every group of it at the base but the two below |
| `chain-handover-pane.test.ts` | *a pane that works holds the next stage (#55, Scope item 6, scenario 5)* |
| `chain-handover-cut.test.ts` | *a chain the daemon's end cut starts again at the next daemon's start (#55, Scope item 8, scenario 7)* |
| `role-bundle.test.ts` | *the role bundle*, without the eight cases below |
| `role-bundle-review.test.ts` | of *the role bundle*: its eight cases on what the bundle tells the proofer and the inspector, which `trail/phases/phase-5.md` *The further files, under row 22* names |
| `role-bundle-app.test.ts` | *the built app's role bundle*; *the built app's notice of an old CLI*; *the built app's notice of a kept repositories file* |

## Rule changes

- nothing
  why: The work moves code and cases and changes no rule. Each file a check line of the policy documents names still stands (H3), and re-pointing each line to the file its rule's cases moved to is proposed for one work item in frame/plan.md, Overlap with the release.

## Removes

The work adds no mechanism. Nothing leaves the tree, and what leaves a file lands in another.

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| Every definition of the chain's one file | `apps/desktop/src/daemon/chain.ts` | The modules of H2. The file keeps its opening comment and re-exports each name (H1), and S6 shows it holds no definition. |
| The groups H3 gives to another file | `apps/desktop/test/chain.test.ts`, `apps/desktop/test/chain-handover.test.ts`, `apps/desktop/test/role-bundle.test.ts` | The files of H3, with each case's name and body (S2, S3). |
| The version of the last release | `apps/desktop/package.json`, `.github/workflows/owlery-inspection.yml` | The version H4 names replaces it in both. |

Framed 2026-12-01 by framer, before the build.
