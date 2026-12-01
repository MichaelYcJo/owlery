# Design: the daemon's other modules stand past 1,000 lines (#532, part)

## Grounding

The tree as read at `39d33ea2`. The branch's own commit after it adds `routing.md` alone.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/testing.md` *The layers* | Each new test file opens with the layer line of the file its cases came from, or the suite stops before any file runs (*Scope* items 6 and 7). |
| `docs/testing.md` *A document the suite reads* | A case that opens a document through `ownFile`, or runs a script through `ownScript`, throws from a test file `scripts/suite-reads.mjs` does not name for that path, so H3 stands. |
| `docs/testing.md` *The runs of a work item* | A phase runs the files it changed and the files that read what it changed, lists them with `node apps/desktop/scripts/tests-reading.mjs`, runs the typecheck once, and runs the built-app files in one batch where it changed what the built app is built from. Each phase's *Verified by* cell in `frame/plan.md` stands on it. |
| `docs/testing.md` *The budget* | No file is split to pass a time budget, and the reporter blocks nothing. This work splits by size and subject and moves no target (`frame/plan.md` *Operational impact*). |
| `CLAUDE.md` *Work items across sessions and machines* | The screenshot run and the built-app run are owed by the paths `Check inputs` of `agentory/config.json` selects, and phase 6 changes paths under `apps/desktop/src/shared/` (`frame/plan.md` *Operational impact*). |
| Issue #532 *Scope* and *Done when* | No behaviour changes, the suite holds the same cases with the same names, and no file of this part stands past 1,000 lines. |

Facts the scope, the decisions and the order stand on:

- `executed`: at `39d33ea2`, `wc -l` over the files of `apps/desktop/src` and `apps/desktop/test` gives `src/daemon/worktrees.ts` 1,919, `src/daemon/stage-records.ts` 1,185, `src/daemon/chain-command.ts` 1,136, `src/daemon/decision-record.ts` 1,034, `src/shared/protocol.ts` 1,313, `test/worktrees.test.ts` 2,335, `test/claude-adapter.test.ts` 1,509, `test/accounts.test.ts` 1,407, `test/pr-check.test.ts` 1,361, `test/chain-command.test.ts` 1,268, `test/decision-record.test.ts` 1,265, `test/records-place.test.ts` 1,194 and `test/role-session.test.ts` 1,184.
- `executed`: files that other parts of #532 move import the five source files by their paths. `git grep -lE 'from "<relative path>/<module>"' -- apps/desktop`, run once for each of the five modules, names `src/daemon/daemon.ts`, `src/daemon/chain.ts` and files under `src/renderer`, and among the test files `daemon-word.test.ts`, `daemon-work-items.test.ts`, `daemon-inbox.test.ts`, `chain.test.ts`, `chain-handover.test.ts`, `role-bundle.test.ts`, `screenshots.test.ts` and `work-item-menu.test.ts`. H1 and the decision to edit none of them stand on it.
- `executed`: no test file, script or workflow opens one of the five source files by its path as text. `git grep -nE '"(worktrees|stage-records|chain-command|decision-record|protocol)\.ts"|src/(daemon|shared)/(worktrees|stage-records|chain-command|decision-record|protocol)' -- apps/desktop/test apps/desktop/scripts apps/desktop/build.mjs scripts .github`, with import lines taken out, prints a comment of `chain-command.test.ts` and two fixture sentences of `decision-record.test.ts`. Those are text a case writes and no read, and they show the pattern finds a path where one stands.
- `read`: `apps/desktop/build.mjs` builds from the entry points `src/main/main.ts`, `src/daemon/main.ts`, `src/daemon/chain-main.ts`, `src/preload/preload.ts`, `src/renderer/renderer.ts` and `src/daemon/workflow.ts`. None of the five files is an entry point, so a new module reaches the bundles through imports alone.
- `executed`: the five source files import nothing from `daemon.ts`, name `Daemon` in comments alone, and hold no module-level `let` or `var`. `grep -nE 'from "\./daemon"|Daemon\b'` over them prints comment lines alone, and `grep -nE '^(let|var) '` prints nothing. Their units take what they read in their signatures, which is the premise of the decision to move units whole.
- `read`: `apps/desktop/scripts/layers.mjs` reads the folder `test` recursively and takes a file's layer from its first line, and `apps/desktop/vitest.config.mts` gives each layer its project.
- `read`: `scripts/suite-reads.mjs` names `apps/desktop/test/records-place.test.ts` as the reader of `agentory/config.json` and of `agentory/README.md`, and `apps/desktop/test/pr-check.test.ts` as a reader of `pr-check/skills/code-review/scripts/chain_check.py`. `apps/desktop/test/repository-gate.test.ts` opens each path as the first reader its list names.
- `read`: the scripts of `apps/desktop/package.json` whose names open with `role:` each name `test/role-session.test.ts`. That file's cases run only where a script sets `OWLERY_ROLE_RUN` or `OWLERY_ROLE_REFUSAL`, and its head comment says the suite runs none of them.
- `executed`: `check:` lines of `docs/architecture.md`, `docs/iadd.md`, `docs/product.md` and their Korean editions name the eight test files of this part by path, often on one line with test files that other parts split, and `docs/architecture.md` *Records are committed to the repository* cites `stage-records.ts` as the one module both chains go through. The command was `git grep -nE '(worktrees|stage-records|chain-command|decision-record|protocol)\.ts|(worktrees|claude-adapter|accounts|pr-check|chain-command|decision-record|records-place|role-session)\.test\.ts' -- . ':!apps/desktop/src' ':!apps/desktop/test' ':!agentory'`.
- `read`: `scripts/documents-check.mjs` reads the editions' headings and table lines and no `check:` line. `executed`: `git grep -n 'rules\.py\|rules --check' -- .github scripts apps/desktop/scripts apps/desktop/src` prints nothing, where the same pattern finds `pr-check/.github/scripts/rules.py`. So no step of this repository's gate or workflows refuses a `check:` line whose target is gone. What AgenticSeal's settle reads of a `check:` line is `unverified` here, and the settling session answers it.
- `read`: the policy root holds no `README.md` index. This design names no `file:`.
- `executed`: on 2026-12-01, `git ls-tree -r --name-only origin/<branch>` on each other work item's branch showed its `routing.md` and no frame.

## Scope

In scope. Each item is a move: a unit keeps its name, its signature and its body.

1. `apps/desktop/src/daemon/decision-record.ts` is split by subject. The read showed the text of the routing declaration, the text of the decisions record, and the reads and writes of both on disk with the search for a work item's directory.
2. `apps/desktop/src/daemon/stage-records.ts` is split by subject. The read showed the commit of a stage's records with the checks before it, the steps before the build, the build with the round and the fix pass and the heavy runs they are handed, and the gate with the inspection.
3. `apps/desktop/src/daemon/chain-command.ts` is split by subject. The cut phase 3 built holds what the command reads of where it runs; the subcommands that set a work item up before its chain's first stage, `choose-route`, `start`, `models` and `migrate`; the stages' subcommands, with `route`, which commits the judgment of a route through the stages' units, and `body`, which reads the inspection the last stage recorded; the subcommands that end with an exit code of their own; and, at the old path, the table that maps a subcommand to its run.
4. `apps/desktop/src/daemon/worktrees.ts` is split by subject. The read showed the repository of a folder, the bases and their fetch, the making and naming of a worktree and its branch, what a branch holds since its base, what a delete would lose with the removal, where a worktree stands with the bounded commit, and the reads of commits a chain makes.
5. `apps/desktop/src/shared/protocol.ts` is split by subject into files beside it, and stays the entry that exports every name (H1).
6. `apps/desktop/test/decision-record.test.ts`, `chain-command.test.ts` and `worktrees.test.ts` are split along the source files of items 1, 3 and 4 that their cases read.
7. `apps/desktop/test/claude-adapter.test.ts`, `accounts.test.ts`, `records-place.test.ts` and `pr-check.test.ts` are split along the source files their cases read. Where the cases of a file read one source, as the cases of `pr-check.test.ts` read `chain_check.py`, the split follows the part of that source's work each group of cases holds.
8. `apps/desktop/test/role-session.test.ts` keeps its cases, and its helpers move to a helper module (`frame/plan.md` *Alternatives considered*).
9. What names a moved thing follows the move: the lists of `scripts/suite-reads.mjs` (H3), and each import and each `path#unit` citation inside the files this part splits or creates.

The subjects of items 1 to 5 are what the framer read, or for item 3 the cut its phase built, and the build draws the cut (`frame/plan.md` *Alternatives considered*, the row on which unit goes to which module). Each subject stands in a module of its own. This part adds no unit to another subject's file: what an old path gains is the export of the names that left it.

Out of scope, with why:

- **Every file another part of #532 moves, and every importer outside the files this part splits or creates.** H1 keeps their imports resolving, so the parts merge in any order without an edit of each other's files (`frame/plan.md` *Overlap with the release*).
- **Pointing the remaining importers and `path#unit` citations at the new modules, and taking the re-exports out of the old paths.** It edits files of every part, so it can run only after their merges. It is a proposal for the orchestrator, named in the framer's report.
- **The `check:` lines and the sentences of the policy documents that name a split test file.** One line names test files of several parts, so each part's `change` operation on it would quote a `from` that the others' operations make history, and the files a line should name are known only after the splits merge. H4 keeps each line's target a file of the tree. Pointing a line at the file that now holds its rule's case is a proposal for the orchestrator, named in the framer's report.
- **Separating judgment from acts inside a unit, and any rewrite of a body.** It changes code a move does not, and S4 could not show it.
- **The size case, the notice, the policy section and the frame rule.** They are the bound part's.
- **`apps/desktop/measurements/`.** Its files name test files in dated measurements, which state those dates.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1, the same cases | Given the test files this part splits, when their cases are listed at the base and at the head, then the sorted list of full names, each the chain of its groups and its title, is the same list, with the same cases passed and the same cases skipped. A group whose cases go to two files opens in each with the same title and the same options. | A run of those files at each commit through `node scripts/test-in-electron.mjs`, with the two listings compared by the command H2 names. The orchestrator's broad gate reads the whole suite. |
| S2, the old paths | Given a file outside this part that imports a name from one of the five source files, when the head is typechecked with that file unedited, then the import resolves to the same type and value. | `pnpm run typecheck` in `apps/desktop`, and `git diff --name-only` from the base naming no file outside *Scope*. |
| S3, the size | Given the head, when the lines of each file this part splits or creates are counted, then none stands past 1,000. A file left past 800 is named in its phase's record with the one subject it holds. | `wc -l` over the files the phase's diff names. The proofer reads each named subject. |
| S4, a move | Given a phase's diff, when the lines it removes and the lines it adds are compared, then the two sets differ only in the lines the phase's record lists by kind (H2). | The comparison H2 names, rerun by the proofer. |
| S5, the built programs | Given the head, when `dist/` is built and the app and the chain command start, then they start as at the base. An import cycle among new modules that a top-level statement reads through fails here and passes the typecheck. | `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop`, at the end of each phase that changes a file under `apps/desktop/src`. |
| S6, the suite's own lists | Given a new test file, when the suite collects it, then it opens with a layer line, and a case of it that calls `ownFile` or `ownScript` finds the file among that path's readers. | `test/layers.test.ts`, `test/repository-gate.test.ts`, `test/tests-reading.test.ts`, and the moved cases themselves. |
| S7, the role runs | Given `apps/desktop/package.json` unchanged, when a script whose name opens with `role:` runs, then `test/role-session.test.ts` holds the case its variable selects, with the condition that selects it unmoved. | `git diff` of `package.json` from the base prints nothing; the listing of S1 names the file's cases as skipped; one run of `pnpm run role:refusal`, which the orchestrator takes (`frame/plan.md` *Phases*, phase 9). |
| S8, another work item merges beside it | Given another part of #532, or #558, merged before or after this one, when the later of the two merges the base, then neither edits a file to keep the other's imports resolving, except where `frame/plan.md` *Overlap with the release* names a meeting. | The later item's typecheck after its merge of the base. |

## What the daemon could do beyond the issue

- **Hold a move as a move.** For a work item whose frame promises no change of behaviour, the daemon could run the comparison of H2 and the listing of S1 at each phase's end and write the result as a stage's record, so no round spends a reader on moved lines.
- **Name the files a work item grew.** The daemon sees each stage's changed paths and could list, on the work item's line, each file a build left past the guide with its size at the base.
- **Rank the files by what reading them costs.** The ledger holds each session's tokens and the hook events hold the files a session opened, so the daemon could name the files whose size costs the most reads, which says where the next split pays.
- **See two work items meet before a merge does.** The daemon holds every open work item's changed paths, so it could name the files and the import paths two of them both change while both still build.
- **Name the `check:` lines a split leaves behind.** When a work item moves a case to another file, the daemon could list each `check:` line of the policy documents that names the old file, for the settle.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | At the head, each of `apps/desktop/src/daemon/worktrees.ts`, `stage-records.ts`, `chain-command.ts`, `decision-record.ts` and `apps/desktop/src/shared/protocol.ts` exports every name it exports at the base, with the same type and the same value. | The files of the other parts of #532 and of #558, which import through these paths and are not edited here; the work that later points importers at the new modules. |
| H2 | Each phase's record lists, by kind, each line the phase's diff adds that is no line it removes and each line it removes that it does not add. It gives the command that printed the two sets, and the command that listed the cases' full names at the base and at the head. An import line, a layer line, a re-export, the word `export` added to a unit that another new file now reads, and a group's opening line repeated in each file that takes its cases are such kinds. | The proofer, who reruns both commands; the inspector. |
| H3 | `SUITE_READERS` and `SCRIPT_READERS` of `scripts/suite-reads.mjs` name, for each path, every test file that opens it through `ownFile` or runs it through `ownScript` at the head. The first reader a list names is a file that still calls it. | `apps/desktop/test/own-repository.ts`, `apps/desktop/scripts/tests-reading.mjs`, and the case of `apps/desktop/test/repository-gate.test.ts` that opens each path as its first reader. |
| H4 | Each of the eight test file paths *Scope* items 6 to 8 name stands at the head and holds cases. | The `check:` lines of the policy documents, the `role:` scripts of `apps/desktop/package.json`, `pr-check/README.md`, and H3's first readers. |

## Rule changes

- nothing
  why: the work moves units between files and changes no rule. Each `check:` line's target still stands (H4), and pointing a line at the file that now holds its case is out of scope, as *Scope* states.

## Removes

- nothing
  why: the work moves units between files and takes none out of the tree, and each file it splits stays at its path (H1, H4).

Framed 2026-12-01 by framer, before the build.
