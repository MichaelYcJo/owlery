# Implementation Plan: three test files that no split of #532 touched stand between 900 and 1,000 lines

## Technical context

The tree as read at `35efd472`, and the three files as #564's branch holds them at `505a6810` (`frame/design.md` *Grounding*).

- `apps/desktop/test/chain-run.ts`: its banner and the units each side of it reads (G3, G4), its importers (G5), and the citations of its units (G6).
- `apps/desktop/test/chain-judgments.test.ts`: its groups and the names they share (G7).
- `apps/desktop/test/repositories.test.ts`: its groups and the helpers each side reads (G8).
- `apps/desktop/scripts/tests-reading.mjs` and `scripts/suite-reads.mjs`, which this work does not change (G9).
- `apps/desktop/scripts/citations.mjs` and `apps/desktop/test/citations.test.ts`, which #564 adds (G12).
- The `check:` lines of `docs/architecture.md`, `docs/iadd.md`, `docs/testing.md`, `docs/product.md` and their Korean editions that name the two cut test files (G10).

## Alternatives considered

| # | Approach | Failure scenario | Verdict |
|---|---|---|---|
| 1 | `chain-run.ts` is cut into three modules that import in one direction: `chain-work-item.ts` below, `chain-roles.ts` above it, `chain-run.ts` on top (`frame/design.md` H1). | An importer that reads units of all three names three modules in its imports where it named one. | chosen: the units below the banner read the work item's names and files, and `stageWorld` above it reads `roles` and `clean` (G3), so the names and files go below both and no module imports back (S4). `chain-run.ts` keeps the units `docs/testing.md` cites (G6), so no policy sentence changes for the helpers. |
| 2 | `chain-run.ts` keeps every name and re-exports the units of the new modules. | A reader who follows an import lands on a file that holds no definition of it, which #564 *Done when* removes from the tree in this release. | rejected |
| 3 | Two modules: `chain-run.ts` and one module of every unit below the banner. | The new module imports `TODAY` from `chain-run.ts`, which imports `roles` back; `REVIEW_ALONE` reads `TODAY` while its module is evaluated, and the first test file to import either fails before any case runs (G4). | rejected |
| 4 | Two modules: `chain-run.ts` and one module of the work item's names and files with every unit below the banner. | The module holds two subjects, and a case that reads only `write` or `head` imports it from a module of the fake roles' answers. | rejected |
| 5 | The stand-in for `gh` moves to a module of its own. | `docs/testing.md` and its Korean edition cite `chain-run.ts#GhAnswer` (G6), so the work owes a rule change in both, and #491 changes the stand-in's text in this release (*Overlap with the release*). | rejected: `standing` gives each daemon a case starts its stand-in, so the stand-in is part of the run `chain-run.ts` holds, and the file stands at about 500 lines without the move. The premise, that the docs cite the unit there and `standing` reads it, was checked by G3 and G6. |
| 6 | `write`, `commitAll`, `commitsAfterMain`, `head` and `status` move into `apps/desktop/test/repositories.ts`. | The listing then names every chain case for a change of `repositories.ts`, and every test of the repositories for a change of the chain's helpers, so each phase that touches either runs both sets. | rejected |
| 7 | `chain-judgments.test.ts` keeps the groups of rounds, fix passes and the orchestrator's judgments, and `chain-judgments-route.test.ts` takes the two groups of the route left to the orchestrator (H2). | The new file builds its own `built` world, which adds one world's build to the `pty` layer's sum. | chosen: the route left to the orchestrator is one subject, with its own `check:` line (G10), and the two files stand at about 580 and 390 lines (G7). |
| 8 | Three files: rounds and fix passes, the orchestrator's judgments, and the route. | A file of about 220 lines builds a third world, and two files already stand under 650. | rejected |
| 9 | `chain-judgments.test.ts` and `repositories.test.ts` keep their names, and a file cut from one takes its name with one more word before `.test.ts`, as #532's parts named theirs. | A `check:` line that names the old file for a rule whose cases moved names a file that no longer holds them, until the settle writes `## Rule changes`. | chosen: `check:` lines of four documents name both files (G10), and with the names kept none of them names a file that is gone. |
| 10 | `repositories.test.ts` keeps what the store keeps of a work item and a repository, and `repositories-file.test.ts` takes the store's file and the start from `work-items.json` (H2). | The group *RepositoryStore* is divided, so both files open it, and the helpers both read stand in `repositories-cases.ts`. | chosen: the cases divide by what they read at one line of the file (G8), and the two files stand at about 560 and 330 lines. |
| 11 | A third file for the store's chain and pull request cases. | A file of about 110 lines, and `repositories.test.ts` already stands under 650. | rejected |
| 12 | The line split of `chain-judgments.test.ts` answers its budget: each file's time follows the cases it holds, phase 1 reads the three times alone, and the broad gate's layer report reads the budget (S7). | A whole run under heavy load can still read one of the two files past 60 s, and the orchestrator then files it as `docs/testing.md` *The budget* says. | chosen: the split is made for the line rule and by subject, so it is no split to pass a budget, and its effect on the time is read where *The budget* reads one. |
| 13 | `chain-pull-request.test.ts` and `chain-start.test.ts` are split too. | Each stands under the guide of lines, so a split would be made for the budget alone, which moves no second of the layer's sum. | rejected: `docs/testing.md` *The budget*, "No file is split to pass its budget." |
| 14 | The reason of `chain-pull-request.test.ts` and `chain-start.test.ts` is written where the budget is stated. | *The budget* answers a file past it with a cut of its cases' time, so a written reason is a rule change that adds an exception, and the frame holds no measurement of where those files' time stands (G11) to give a reason it checked. | rejected as the default: `frame/questions.md` Q1 holds it for the person. |
| 15 | `## Rule changes` re-points each `check:` line whose rule's cases move. The new file stands beside the file that keeps the rest of the rule's cases. On the line of *Where the person leaves the route to the orchestrator …* it replaces `chain-judgments.test.ts`, whose cases of that rule all move. | One operation for each such line in each edition, on lines another item of the release could change; none of the open pull requests read on 2026-12-02 changes a `check:` line (*Overlap with the release*). | chosen: a `check:` line that names a file for cases it no longer holds is a stale statement of where a rule is held, and the change that moves the cases is the one that knows where they went. The plugin's reader takes each operation (G16). |
| 16 | The `check:` lines are left for a later item. | Each line names a file that holds none of the moved cases until that item lands. | rejected |
| 17 | Two phases: the test files first, the helpers second. | Phase 2 re-points the import lines phase 1 wrote in `chain-judgments-route.test.ts`. | chosen: phase 2 runs every importer of `chain-run.ts` once, the new test file among them, and phase 1 reads the time of `chain-judgments.test.ts` alone at the base with no other change in the tree (S7). A build cut after phase 1 leaves a tree that holds (S10). |
| 18 | One phase. | The times of S7 are read with the helpers' moves in the same tree, and a build cut midway leaves the importers half re-pointed. | rejected |
| 19 | How `repositories-cases.ts` gives each file's `afterEach` the cleanups `runDir` pushes. | None. | left to the build: S3 holds every case body unchanged either way, and no other file reads the two files' helpers. |
| 20 | The text of each file's opening comment. | None. | left to the build: no program reads a comment, and the citations of S5 name units. |
| 21 | The order of the definitions inside each module, and of the names inside each import line. | None. | left to the build: the typecheck and S3 hold either order. |
| 22 | Whether the lines move by a script that copies ranges or by hand. | None. | left to the build: S3 holds the result line by line either way. |

## Phases

A promise below is an item of #572 *Done when*. Every phase closes with `pnpm run typecheck` in `apps/desktop`, and each test file runs from `apps/desktop` under its suite's command: `node scripts/test-in-electron.mjs test/<file>` for the layers `logic`, `process` and `pty`, and `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/<file>` for a built-app file. `<base>` is the remote-tracking branch of the release branch this work merges into.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | *Scope* items 2, 3, 5 and 6; H2. The phase's record holds the three times of S7 and the base's case names of the two files it cuts, or their count and hash with the command of G13. | Before the cut, `test/chain-judgments.test.ts` alone, its time read from the reporter's line; after it, `test/chain-judgments.test.ts` and `test/chain-judgments-route.test.ts` each alone, one after the other. `test/repositories.test.ts`, `test/repositories-file.test.ts`, and each file the listing names for the paths the phase changed. The comparison of S3. For the first promise, the run on the real path: `wc -l` on the files of the tree, `node scripts/file-sizes-notice.mjs --grew <base>` from the repository's top, and the case-name listing of G13 at the base and at the head, compared (S1, S2). For the third promise: `node apps/desktop/scripts/tests-reading.mjs` with the paths each new file imports, which reads the tree's files and names each new file (S6). For the second promise: the broad gate's layer report (S7), which contract rule 2 gives to the orchestrator after the rounds; no agent runs it. | |
| 2 | H2 | *Scope* items 1 and 4; H1. | `pnpm run typecheck`, which holds S8; the search of S4; the comparison of S3 for `chain-run.ts`. Each file the listing names for `apps/desktop/test/chain-run.ts`, `apps/desktop/test/chain-work-item.ts`, `apps/desktop/test/chain-roles.ts` and every file whose import line the phase changed, a built-app file among them under its command; `test/citations.test.ts` for S5. The heavy command `screenshots`, `pnpm --filter @owlery/desktop run screenshots`, owed because `apps/desktop/test/screenshots-app.ts` is a path of its entry of `Check inputs` and its import lines change; the work commits no shot. For the first promise, the run on the real path: `wc -l` on the three modules, `node scripts/file-sizes-notice.mjs --grew <base>`, and the case-name listing of the whole suite at the head against the base's (S1, S2). For the third promise: `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/chain-work-item.ts apps/desktop/test/chain-roles.ts`, which names their importers (S6). | |

The broad gate, and with it the layer report of the second promise, is the orchestrator's run after the rounds settle.

## Overlap with the release

Read on 2026-12-02 from the open pull requests into the release branch, `gh pr list --state all`, and each branch's diff against `origin/release/v0.3.2` under `apps/desktop/test`, `apps/desktop/scripts`, `scripts` and `docs/testing.md`.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #564, pull request #625, branch at `505a6810` | The import lines of the three files, of `chain-pull-request.test.ts` and of `chain-start.test.ts`, and two comments of `chain-run.ts` (G2). It also adds the citations case that holds S5 (G12). | #564 | The frame planned each cut against #564's text, and its citations case holds *Scope* item 4 once it stands. `routing.md` has the build wait for #564's squash merge and take it by merging the base. |
| #491, pull request #593, branch at `8427448a` | One line of the stand-in for `gh` inside `chain-run.ts`, which stays in `chain-run.ts` under H1. A new `gh-stand-in.test.ts` that imports `Cleanups`, which H1 moves to `chain-work-item.ts`, from `./chain-run`. | #491 | Its diff is smaller and its inspection is recorded. Merged first, its file joins the importers phase 2 re-points (S8); merged after, its import of `Cleanups` fails its typecheck (S9) and its line lands in a file this work rewrote. |
| #553, pull request #621, branch at `56ece05e` | Two new test files that import units of all three modules of H1 from `./chain-run`. | #553 | The same grounds as #491: merged first, phase 2 re-points its two files with the rest. |
| #546, pull request #585, branch at `3f182d26` | `apps/desktop/test/pr-check.test.ts`, an importer of `./chain-run`, away from its import line. | either | No line both change, so git merges them in either order. |

#582 changes `apps/desktop/src/daemon/record-blocks.ts`, its importers under `apps/desktop/src` and its own test file, none of which imports `./chain-run` or is one of the three files, and #529 and #541, pull request #624, change `apps/desktop/test/role-bundle.test.ts`, which imports no helper of the chain's cases; neither meets this work.

## Operational impact

None: the work moves test code and changes no dependency, environment variable, stored format or version.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-02 | Q1 of `frame/questions.md` is taken on its default (a), since the owner is asleep and the run answers each question on its default and records it: this work leaves `chain-pull-request.test.ts` and `chain-start.test.ts` as they stand, and the orchestrator filed #630 in *hardening* to cut where their cases' time stands. The default is also the policy in force, so it is no exception taken on the owner's behalf; (b) would add an exception to *The budget*. `pr.md` carries the issue's second *Done when* as met for `chain-judgments.test.ts` alone, citing Q1 and #630. The owner can change it before the build. | `docs/testing.md` *The budget*: "No file is split to pass its budget" and "The orchestrator files an issue for each file a whole run reports past its budget"; the owner's hand-over of the release on 2026-12-01 (`routing.md`) | `docs/testing.md` *The budget*; `docs/roadmap.md` *Releases and the tracker* |
