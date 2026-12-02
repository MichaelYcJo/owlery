# Design: three test files that no split of #532 touched stand between 900 and 1,000 lines

## Grounding

The tree as read at `35efd472`, which is `5e71528b` with this work item's `routing.md`. The three files are planned against their text on #564's branch, `origin/refactor/564-importers-and-comments-still-name-the-old-paths` at `505a6810`, read on 2026-12-02, since the build merges the base after #564's squash merge (`frame/plan.md` *Overlap with the release*).

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Overall layout* | A subject stands in a module of its own, and a file aims at about 500 lines and stands around 800. The cuts of H1 and H2 follow the subjects the units and the cases read (*Scope* items 1 to 3). |
| `docs/testing.md` *The layers* | A file names the lightest layer its cases need, so each file this work writes takes its own layer line (*Scope* item 6). |
| `docs/testing.md` *One world per file* | A file builds each world it starts from once, so `chain-judgments-route.test.ts` builds its own `built` world (G7). |
| `docs/testing.md` *The budget* | No file is split to pass its budget, a file past it is cut where its cases' time stands, a file's time alone only compares one file before and after a change, and a whole run reads a file at 1.0 to 1.6 times its time alone. This fixes the answer to the issue's second *Done when* (`frame/plan.md` *Alternatives considered* rows 12 to 14, `frame/questions.md` Q1) and how phase 1 shows its part (S7). |
| `docs/testing.md` *The runs of a work item* | A phase runs the files it changed and the files the listing names for the paths it changed, and the typecheck once. It sets each phase's *Verified by* cell. |

Facts the scope, the decisions and the order stand on:

| # | Fact | Label | Command or file |
|---|---|---|---|
| G1 | At `35efd472`, `apps/desktop/test/chain-run.ts` holds 955 lines, `chain-judgments.test.ts` 928 and `repositories.test.ts` 925. At `505a6810` they hold 962, 934 and 927. | executed | `wc -l` on the files of the worktree, and on `git show <branch>:<path>` copies in the framer's scratch directory |
| G2 | #564's branch changes the import lines of the three files, of `chain-pull-request.test.ts` and of `chain-start.test.ts`, and two comments of `chain-run.ts` that cite `chain.ts#mergeOwed` and `chain.ts#foldPrompt`. | executed | `git diff origin/release/v0.3.2...<branch> -- <the five files>` |
| G3 | At `505a6810`, `chain-run.ts` holds one banner, *What the fake roles answer with.*, and every definition below it is a fake role's answer, a record a case writes, a commit a case makes, or the fake adapter that answers as the roles given. The units above the banner that those definitions use are `TODAY`, `NAME`, `DIRECTORY`, `HEADING`, `A`, `VERSION`, `write`, `commitAll`, `head` and `status`. The units below it that the units above it use are `roles` and `clean`, which `stageWorld` calls. So a module of the units below the banner and `chain-run.ts` would import each other. | executed | `grep -cw` of each name over the two ranges of the copy at `505a6810` |
| G4 | `REVIEW_ALONE` below the banner reads `TODAY` when its module is evaluated, so a module that imports `TODAY` from a module that imports it back meets `TODAY` before it is initialised. | read | `apps/desktop/test/chain-run.ts` at `505a6810`, the definitions of `REVIEW_ALONE` and `TODAY` |
| G5 | At `505a6810`, 48 test files import `./chain-run`. 38 of them import a unit below the banner, and 3 import a unit of the stand-in for `gh`. | executed | `test_tmp_importers.py` in the framer's scratch directory, which reads each importer's import of `./chain-run` on the branch and places each name by the line `chain-run.ts` defines it at |
| G6 | `docs/testing.md` and `docs/testing.ko.md` cite `chain-run.ts#stageWorld`, `chain-run.ts#GhAnswer` and `chain-run.ts#until`, and `apps/desktop/measurements/daemon-git.md` cites `chain-run.ts#standing`. Each of those units stays in `chain-run.ts` under H1. `inspection-sheet-records.test.ts` and `inspection-state.test.ts` cite `chain-run.ts#commitInspection`, which H1 moves. | executed | `git grep -n 'chain-run\.ts#'` on `505a6810` |
| G7 | `chain-judgments.test.ts` holds one top-level group, *a work item's chain*, with four groups in it: *a round whose record the check would refuse* and *a fix pass held to its record*, about 190 lines; *the orchestrator's judgments*, about 355 lines; *the orchestrator's judgment of a route left to it*, about 245 lines; and *a chain whose route is left to the orchestrator*, about 110 lines. The file's world `builtWork` is used by the first, second and fourth groups, and the group's own `recordAt` and `VERDICT_COMMIT` by the first group and *the orchestrator's judgments* alone, and by neither of the other three. | executed | `grep -n` for the groups, the cases and each name on the copy at `505a6810` |
| G8 | `repositories.test.ts` holds the group *RepositoryStore*, whose cases up to *keeps a work item with no branch …* read what the store keeps of a work item and a repository, and whose cases from *writes repositories.json in the run directory …* on read the store's file: where it is written, what a start reads, and a file kept aside. The group *RepositoryStore, started from work-items.json* follows. The file's helpers `runDir`, `PLACE`, `OWN`, `UNSET`, `PLAIN`, `SETUP`, `whole`, `file` and `counts` are used on both sides of that line; `OLD`, `NOW`, `KEPT`, `LATER`, `FIRST` and `REFUSED` only after it. | executed | `grep -cw` of each name over the two ranges of the copy at `505a6810` |
| G9 | The listing `node apps/desktop/scripts/tests-reading.mjs <paths>` names a test file by vitest's graph of its imports, and by `scripts/suite-reads.mjs` for a document or a script a case opens by its path. No script under `apps/desktop/scripts` or `scripts` names `chain-run.ts`, `chain-judgments.test.ts` or `repositories.test.ts`. So the listing names each file this work writes for the paths it imports with no edit of the listing. | executed, then read | `git grep` for the three names on `505a6810` outside test files; `docs/testing.md` *The runs of a work item* |
| G10 | `check:` lines name `chain-judgments.test.ts` in `docs/architecture.md` under *Records are committed to the repository*, *State lives in three places* and *Code runs the order, the orchestrator judges*, in `docs/iadd.md` under *A work item's route* and *What holds for every workflow*, and in `docs/testing.md` under *A case that only reads an input is a call*; and `repositories.test.ts` in `docs/architecture.md` under *What a session survives* and *State lives in three places*. `docs/product.md` names `daemon-repositories.test.ts` alone, at line 188, and no `check:` line of it names `repositories.test.ts`. The Korean editions hold the same lines. | executed | `awk` over each document for `check:` lines naming either file, with the rule sentence above each |
| G11 | The times the issue gives for 2026-12-01, about 65 s for `chain-judgments.test.ts`, 81 s for `chain-pull-request.test.ts` and 62 s for `chain-start.test.ts`, stand in no file of the tree: `apps/desktop/measurements/suite-times.md` holds no run of that day, and the gate records of release 0.3.1 hold no time of a file. | executed; the times are the issue's claim and `unverified`, answered by the orchestrator's broad gate | `grep` on `suite-times.md`; `git show 0a7ff062^:<each trail/gate.md>` |
| G12 | After #564, `apps/desktop/test/citations.test.ts` reads the citations under `apps/desktop/test` and fails for one whose unit the cited file does not declare. | read | `apps/desktop/scripts/citations.mjs` at `505a6810`, its opening comment and `CASE_READS` |
| G13 | #532's listing of a suite's case names ran in `apps/desktop` as `ELECTRON_RUN_AS_NODE=1 node_modules/.bin/electron node_modules/vitest/vitest.mjs list --json=<file>`, which runs no case. Each entry's `name` is a case's full name. | read | `agentory/threads/1796100366-the-chain-and-its-cases-stand-in-two-huge-files/trail/phases/phase-1.md` at `0a7ff062^` |
| G14 | None of `chain-work-item.ts`, `chain-roles.ts`, `chain-judgments-route.test.ts`, `repositories-file.test.ts` and `repositories-cases.ts` stands under `apps/desktop/test` at `35efd472` or at `505a6810`. | executed | `ls` in the worktree; `git ls-tree` on the branch |
| G15 | The search of S4 prints nothing at `35efd472`, since neither file it reads stands, and its pattern matches the lines `import { a } from "./chain-run";` and `import { b } from "./chain-roles";` and not `import { c } from "./chain-work-item";`. | executed | the search, from the repository's top level at `35efd472`, exit 1 with no line; the pattern through `grep -n -E` over the three lines |
| G16 | The plugin's reader of `## Rule changes` reads each operation of this design with no error, and each applies, in order, to its document at `35efd472` and changes it, where a `from` stands once in its section: the two `check:` lines of *State lives in three places* that name `repositories.test.ts` and `daemon-repositories.test.ts` read alike, so each of their operations opens its `from` with the last words of the paragraph above, and the rule of the file kept aside has an operation of its own. | executed | `test_tmp_rules2.py` in the framer's scratch directory, which calls `parse` and `apply_op` of the plugin's `skills/settle/scripts/rule_changes.py` |

## Scope

In:

1. `apps/desktop/test/chain-run.ts` is cut into the three modules H1 names. Each definition moves with its comment and its body unchanged.
2. `apps/desktop/test/chain-judgments.test.ts` is cut into the two files H2 names.
3. `apps/desktop/test/repositories.test.ts` is cut into the two files H2 names, and the helpers both read stand in `apps/desktop/test/repositories-cases.ts`.
4. Each file that imports `./chain-run` at the build's head names the module of H1 that defines each unit it imports. Each comment that cites a moved unit or names the file that holds a moved group is re-pointed: `chain-run.ts#commitInspection` in `apps/desktop/test/inspection-sheet-records.test.ts` and `apps/desktop/test/inspection-state.test.ts`, and the opening comment of `apps/desktop/test/chain.test.ts`, which names `chain-judgments.test.ts` for the judgments.
5. A group of cases moves whole. A group divided between two files repeats its title and its options in each, so each case keeps its full name (S2).
6. Each file this work writes opens with the line of the lightest layer its cases need.
7. Each `check:` line whose rule's cases move to a new file names that file (`## Rule changes`).

Out, each with why:

- **The time of `chain-pull-request.test.ts` and `chain-start.test.ts`.** Each stands under the guide of lines, `docs/testing.md` *The budget* splits no file to pass its budget, and its remedy, a cut of the cases' time, changes case bodies this work moves unchanged. `frame/questions.md` Q1 holds the choice and its default.
- **Any change of a case's title, body or assertion, or of a helper's body.** The work moves code.
- **`apps/desktop/scripts/tests-reading.mjs` and `scripts/suite-reads.mjs`.** The listing names the new files from their imports (G9).
- **`apps/desktop/test/repositories.ts`.** It holds the repositories a case makes, and no unit of the three files moves into it (`frame/plan.md` *Alternatives considered* row 6).
- **The citations of `docs/` and `apps/desktop/measurements/`** (G6). Each names a unit that stays in `chain-run.ts`.

### What the daemon could do beyond the issue

- The daemon keeps each broad gate's layer report for the work item it ran in. It could hold each file's time across those runs and say whether a file past its budget grew alone or moved with the whole run, which a single run cannot tell (G11), before the orchestrator files an issue for it.
- For a work item whose frame promises moves with no change, the daemon holds the base and the head of each stage. It could take the case-name listing of G13 at both and hand the proofer the names that differ, and the lines `git diff --color-moved` does not show as moved.
- The daemon knows which test files a merged diff cut. It could name each `check:` line of `docs/` that names a cut file, with the file that now holds the case whose title the rule's sentence matches, for the framer's `## Rule changes`.

## User scenarios & acceptance *(mandatory)*

The base is the commit the build stands on after it merges #564's squash merge.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1, the sizes | Every file this work writes or cuts stands under 800 lines, and none of `chain-run.ts`, `chain-judgments.test.ts` and `repositories.test.ts` stands past 650. | `wc -l` on the files of H1 and H2 and on `repositories-cases.ts`; `node scripts/file-sizes-notice.mjs --grew <base>` names none of them. |
| S2, the same cases | Given the suite at the base, when the work is done, then the full names of the suite's cases, taken without their files, form the same list with the same repeats at the base and at the head. | The listing of G13 at the base and at the head, each sorted with `LC_ALL=C sort` and compared. |
| S3, the bodies are kept | Every line of each of the three files at the base stands in a file cut from it, except its import lines, its opening comment and its layer line. A file cut from it holds no other line than those, the repeated opening and closing of a group under *Scope* item 5, and the word `export` before a definition another file now imports. | A comparison of the lines of each file at the base with the lines of the files cut from it; `git diff --color-moved` over the same files shows review the lines that are not moved. |
| S4, no module of H1 imports back | `chain-work-item.ts` imports neither `chain-run.ts` nor `chain-roles.ts`, and `chain-roles.ts` does not import `chain-run.ts`, so no module of H1 meets an import cycle (G3, G4). | The search under this table prints nothing (G15). |
| S5, every citation stands | No citation under the folders `apps/desktop/test/citations.test.ts` reads names a unit its file does not declare. | `node scripts/test-in-electron.mjs test/citations.test.ts` in `apps/desktop`, which reads the files of the tree (G12). |
| S6, the listing names the new files | For each file this work writes, the listing given a path that file imports names it. | `node apps/desktop/scripts/tests-reading.mjs <paths>` from the repository's top, with the paths each new file imports. |
| S7, the judgments' files under the budget | In the broad gate's layer report, neither `chain-judgments.test.ts` nor `chain-judgments-route.test.ts` stands past the `pty` layer's budget. Phase 1 reads the time of `chain-judgments.test.ts` alone before the cut and of each of the two files alone after it, and its record names the three times. | The reporter's lines of the broad gate, which the orchestrator runs (contract rule 2); phase 1's three runs alone. |
| S8, an importer another item merged first | Given an item that merged into the base before the build adds or changes an import of `./chain-run`, as #491 and #553 do (`frame/plan.md` *Overlap with the release*), when the build merges the base, then that file names the modules of H1 too and the project typechecks. | `pnpm run typecheck` in `apps/desktop` at the head. |
| S9, a later branch on the old helpers | Given a branch that imports a moved unit from `./chain-run`, when it merges the base after this work, then its typecheck names that unit as one `chain-run.ts` does not export, and its build re-points the import. | That branch's typecheck. |
| S10, a build cut between phases | Where the build stops after phase 1, the tree typechecks and each file phase 1 wrote passes, since phase 1 moves nothing out of `chain-run.ts`. | Phase 1's *Verified by* cell in `frame/plan.md`. |

The search of S4, run from the repository's top level, to print nothing:

```
git grep -n -E 'from "\./chain-(run|roles)"' -- apps/desktop/test/chain-work-item.ts apps/desktop/test/chain-roles.ts
```

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The helpers of the chain's cases stand in three modules under `apps/desktop/test/`, as the first table below gives them, and no module re-exports a unit of another. `chain-work-item.ts` imports neither of the other two, `chain-roles.ts` imports `chain-work-item.ts` alone of the three, and `chain-run.ts` imports both. A unit the table does not name stays in `chain-run.ts` where it stands above the banner of `chain-run.ts` at `505a6810`, and goes to `chain-roles.ts` where it stands below it. | Phase 2; every test file that imports a helper of the chain's cases, those other items of the release add among them; S5. |
| H2 | The cases of the two cut test files stand in the files of the second table below. `chain-judgments.test.ts` and `repositories.test.ts` keep their names. `repositories-cases.ts` holds each helper of `repositories.test.ts` at the base that both files read, and a helper only one of them reads stays in that file. | Phase 2, which re-points `chain-judgments-route.test.ts`'s import of `./chain-run`; the `check:` lines of `## Rule changes`; S6. |

The modules of H1. A range is one of `chain-run.ts` at `505a6810` (G3).

| File under `apps/desktop/test/` | Holds |
|---|---|
| `chain-work-item.ts` | The work item and the clock the cases name, and what a case writes and commits in a worktree: `NOW`, `TODAY`, `NAME`, `DIRECTORY`, `TRAILER`, `HEADING`, `A`, `B`, `VERSION`, the type `Cleanups`, `write`, `commitAll`, `commitsAfterMain`, `head` and `status`. |
| `chain-roles.ts` | Every definition below the banner *What the fake roles answer with.*, with the banner. |
| `chain-run.ts` | The daemon a case runs on and how it waits: `TOKEN`, `until`, `client`, `heldGit`, the stand-in for `gh` with `GhAnswer`, `GH_CALLS`, `GhStandIn`, `PULL_REQUEST_URL` and `ghStandIn`, `bareRemote`, and the world: `standing`, `BuildOptions`, `StandingWorld`, `standingWorld`, `Stage` and `stageWorld`. |

The test files of H2. A title is a group's title at `505a6810` (G7, G8).

| File under `apps/desktop/test/` | Groups and cases |
|---|---|
| `chain-judgments.test.ts` | Of *a work item's chain*: *a round whose record the check would refuse*, *a fix pass held to its record* and *the orchestrator's judgments*. |
| `chain-judgments-route.test.ts` | Of *a work item's chain*: *the orchestrator's judgment of a route left to it* and *a chain whose route is left to the orchestrator*. |
| `repositories.test.ts` | Of *RepositoryStore*: each case up to and with *keeps a work item with no branch and whether Owlery made a work item's branch …*. |
| `repositories-file.test.ts` | Of *RepositoryStore*: each case from *writes repositories.json in the run directory, readable by the user alone* on; and *RepositoryStore, started from work-items.json*. |

## Rule changes

- change
  file: docs/architecture.md
  section: State lives in three places
  from: the daemon's state and is written nowhere in the person's repository.
    check: apps/desktop/test/repositories.test.ts apps/desktop/test/daemon-repositories.test.ts
  to: the daemon's state and is written nowhere in the person's repository.
    check: apps/desktop/test/repositories.test.ts apps/desktop/test/repositories-file.test.ts apps/desktop/test/daemon-repositories.test.ts
- change
  file: docs/architecture.md
  section: State lives in three places
  from: so a person who runs one copies the file first.
    check: apps/desktop/test/repositories.test.ts apps/desktop/test/daemon-repositories.test.ts
  to: so a person who runs one copies the file first.
    check: apps/desktop/test/repositories-file.test.ts apps/desktop/test/daemon-repositories.test.ts
- change
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  from: 사람의 저장소에는 적지 않습니다.
    check: apps/desktop/test/repositories.test.ts apps/desktop/test/daemon-repositories.test.ts
  to: 사람의 저장소에는 적지 않습니다.
    check: apps/desktop/test/repositories.test.ts apps/desktop/test/repositories-file.test.ts apps/desktop/test/daemon-repositories.test.ts
- change
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  from: 먼저 파일을 복사해 둡니다.
    check: apps/desktop/test/repositories.test.ts apps/desktop/test/daemon-repositories.test.ts
  to: 먼저 파일을 복사해 둡니다.
    check: apps/desktop/test/repositories-file.test.ts apps/desktop/test/daemon-repositories.test.ts
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: check: apps/desktop/test/chain-start.test.ts apps/desktop/test/chain-build.test.ts apps/desktop/test/chain-answers.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/chain-command-setup.test.ts apps/desktop/test/round-record.test.ts apps/desktop/test/record-writer.test.ts apps/desktop/test/pr-check.test.ts
  to: check: apps/desktop/test/chain-start.test.ts apps/desktop/test/chain-build.test.ts apps/desktop/test/chain-answers.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-judgments-route.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/chain-command-setup.test.ts apps/desktop/test/round-record.test.ts apps/desktop/test/record-writer.test.ts apps/desktop/test/pr-check.test.ts
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: check: apps/desktop/test/chain-start.test.ts apps/desktop/test/chain-build.test.ts apps/desktop/test/chain-answers.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/chain-command-setup.test.ts apps/desktop/test/round-record.test.ts apps/desktop/test/record-writer.test.ts apps/desktop/test/pr-check.test.ts
  to: check: apps/desktop/test/chain-start.test.ts apps/desktop/test/chain-build.test.ts apps/desktop/test/chain-answers.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-judgments-route.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/chain-command-setup.test.ts apps/desktop/test/round-record.test.ts apps/desktop/test/record-writer.test.ts apps/desktop/test/pr-check.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: check: apps/desktop/test/role-bundle.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-orchestrator.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-handover.test.ts
  to: check: apps/desktop/test/role-bundle.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-orchestrator.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-judgments-route.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-handover.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: check: apps/desktop/test/role-bundle.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-orchestrator.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-handover.test.ts
  to: check: apps/desktop/test/role-bundle.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-orchestrator.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-judgments-route.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-handover.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: check: apps/desktop/test/routing-declaration.test.ts apps/desktop/test/decision-record-text.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-orchestrator.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/daemon-creation-issues.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/view-decisions.test.ts apps/desktop/test/view-facts.test.ts apps/desktop/test/view-line.test.ts
  to: check: apps/desktop/test/routing-declaration.test.ts apps/desktop/test/decision-record-text.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-orchestrator.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-judgments-route.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/daemon-creation-issues.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/view-decisions.test.ts apps/desktop/test/view-facts.test.ts apps/desktop/test/view-line.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: check: apps/desktop/test/routing-declaration.test.ts apps/desktop/test/decision-record-text.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-orchestrator.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/daemon-creation-issues.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/view-decisions.test.ts apps/desktop/test/view-facts.test.ts apps/desktop/test/view-line.test.ts
  to: check: apps/desktop/test/routing-declaration.test.ts apps/desktop/test/decision-record-text.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-orchestrator.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-judgments-route.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/daemon-creation-issues.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/view-decisions.test.ts apps/desktop/test/view-facts.test.ts apps/desktop/test/view-line.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: check: apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/daemon-record-reads.test.ts apps/desktop/test/chain-handover.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/view-decisions.test.ts
  to: check: apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/daemon-record-reads.test.ts apps/desktop/test/chain-handover.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-judgments-route.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/view-decisions.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: check: apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/daemon-record-reads.test.ts apps/desktop/test/chain-handover.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/view-decisions.test.ts
  to: check: apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/daemon-record-reads.test.ts apps/desktop/test/chain-handover.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-judgments-route.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/view-decisions.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: check: apps/desktop/test/decision-record-text.test.ts apps/desktop/test/routing-declaration.test.ts apps/desktop/test/daemon-creation-issues.test.ts apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/daemon-word.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-start-stopped.test.ts apps/desktop/test/chain-frame.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/view-questions.test.ts
  to: check: apps/desktop/test/decision-record-text.test.ts apps/desktop/test/routing-declaration.test.ts apps/desktop/test/daemon-creation-issues.test.ts apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/daemon-word.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-start-stopped.test.ts apps/desktop/test/chain-frame.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-judgments-route.test.ts apps/desktop/test/view-questions.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: check: apps/desktop/test/decision-record-text.test.ts apps/desktop/test/routing-declaration.test.ts apps/desktop/test/daemon-creation-issues.test.ts apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/daemon-word.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-start-stopped.test.ts apps/desktop/test/chain-frame.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/view-questions.test.ts
  to: check: apps/desktop/test/decision-record-text.test.ts apps/desktop/test/routing-declaration.test.ts apps/desktop/test/daemon-creation-issues.test.ts apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/daemon-word.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-start-stopped.test.ts apps/desktop/test/chain-frame.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-judgments-route.test.ts apps/desktop/test/view-questions.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: check: apps/desktop/test/chain-handover.test.ts apps/desktop/test/chain-handover-pane.test.ts apps/desktop/test/chain-judgments.test.ts
  to: check: apps/desktop/test/chain-handover.test.ts apps/desktop/test/chain-handover-pane.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-judgments-route.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: check: apps/desktop/test/chain-handover.test.ts apps/desktop/test/chain-handover-pane.test.ts apps/desktop/test/chain-judgments.test.ts
  to: check: apps/desktop/test/chain-handover.test.ts apps/desktop/test/chain-handover-pane.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-judgments-route.test.ts
- change
  file: docs/iadd.md
  section: A work item's route
  from: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-orchestrator.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/routing-declaration.test.ts apps/desktop/test/chain-command-setup.test.ts apps/desktop/test/chain-command-stages.test.ts
  to: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-orchestrator.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-judgments-route.test.ts apps/desktop/test/routing-declaration.test.ts apps/desktop/test/chain-command-setup.test.ts apps/desktop/test/chain-command-stages.test.ts
- change
  file: docs/iadd.ko.md
  section: 작업의 경로
  from: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-orchestrator.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/routing-declaration.test.ts apps/desktop/test/chain-command-setup.test.ts apps/desktop/test/chain-command-stages.test.ts
  to: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-orchestrator.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-judgments-route.test.ts apps/desktop/test/routing-declaration.test.ts apps/desktop/test/chain-command-setup.test.ts apps/desktop/test/chain-command-stages.test.ts

## Removes

The work adds no mechanism. Nothing leaves the tree, and what leaves a file lands in another.

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The units H1 gives to `chain-work-item.ts` and `chain-roles.ts` | `apps/desktop/test/chain-run.ts` | Those two modules, each unit with its comment and body (S3). |
| The groups H2 gives to `chain-judgments-route.test.ts` | `apps/desktop/test/chain-judgments.test.ts` | That file, with each case's name and body (S2, S3). |
| The cases H2 gives to `repositories-file.test.ts`, and the helpers both files read | `apps/desktop/test/repositories.test.ts` | `repositories-file.test.ts` and `repositories-cases.ts` (S2, S3). |
| The text of each `check:` line `## Rule changes` changes | `docs/architecture.md`, `docs/architecture.ko.md`, `docs/iadd.md`, `docs/iadd.ko.md` | The same line naming the new file, which the settle writes. |

Framed 2026-12-02 by framer, before the build.
