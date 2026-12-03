# Implementation Plan: the test listing misses files a test reaches through another script, a folder python runs or a template it opens

## Technical context

The tree as read at `3b98ba9f`.

- `apps/desktop/scripts/tests-reading.mjs`: the listing, and `testsReading`, which `scripts/gate-reruns.mjs` calls (H2). It already loads TypeScript's parser (`frame/design.md` G3).
- `scripts/suite-reads.mjs`: `SUITE_READERS`, `SUITE_READS` and `SCRIPT_READERS`. `scripts/gate.mjs` imports it in a job with no install (G4).
- `apps/desktop/test/own-repository.ts`: `ownFile` and `ownScript`, whose call sites G9 lists.
- `apps/desktop/vitest.config.mts`: the projects of the four layers, where the guard is loaded as a setup, beside `apps/desktop/test/process-guard.ts` (G6).
- `scripts/gate-reruns.mjs#reading`: the computed import of the listing (G5).
- `agentory/config.json`: the `screenshots` entry of `Check inputs` (G7, G8).
- The test files that reach the repository by path, kinds K2 to K7 of G2.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| A1. The listing follows what a case declares: places that are files or folders in one map, the imports of a declared JavaScript or TypeScript module read with TypeScript's parser and resolver, and readers that are helpers, expanded through vitest's graph (*Scope* items 1 to 5). | A program a case starts reads files by paths of its own, which no import names (K7), and its declaration is too narrow. The guard cannot see that program's reads, so review reads the declaration (the out-of-scope line on K7). | chosen: each followed kind is read exactly, from the map, a parser or vitest's graph, so no instance of K4 or K5 waits for a hand entry. |
| A2. Keep adding each instance to the map by hand, as #472 and its fixes did. | The class recurs at each new script, import or template. The issue and its comments count at least ten instances found after the change that should have listed them (G1). | rejected |
| A3. Derive the readers from the call sites of `ownFile` and `ownPath` in the test sources, with no map. | A call with a computed path, such as `themes.test.ts`'s loop over the two editions of `docs/design.md`, the size and citations cases' loops over `FOLDERS` and `CASE_READS`, or `pr-check-cases.ts#runsTheCheck`'s reader passed in by its callers, needs a second mechanism. Meanwhile the gate still needs `SUITE_READS` without a parser (G4). | rejected: the map, kept exact by the helper's throw and the guard, holds the same facts with no second mechanism. |
| A4. Fold the path expressions of the test sources (`join(__dirname, …)`, `new URL(…, import.meta.url)`) into paths, with no helper. | A path built in another spelling is missed, so the list is a sample over the spellings the folding knows. | rejected |
| A5. Follow Python's own imports with Python's `ast`. | The checker loads `lib/`, `skills/` and `.github/` modules through `lib/sibling.py#load` by path strings (G2 K7), which no import parser reads. | rejected: `pr-check` is declared whole (*Scope* item 6). |
| A6. A guard in every layer refuses a read or a process start that names an undeclared repository path (*Scope* item 7). | A reach the guard does not see stays possible. Examples are a path inside other text (K6) and a read by a started process (K7). The guard's patch of `node:fs` meets a read by vitest's own worker under a root it does not exclude. | chosen: the run of each test file reports every reach the case's own process makes, whatever spelling built the path, so a reach that bypasses the map fails in the phase that writes it. The excluded roots name the reads vitest's graph, the built app and the suite's own files already own. |
| A7. A case of the suite that scans the test sources for reaches instead of a guard. | It finds only the spellings it was written for, like A4. | rejected |
| A8. Record the reaches during a suite run into a file the listing reads. | The file is a list beside the tree that goes stale at the next change (`skills/core/SKILL.md` *The rule a mechanism is kept against*). | rejected |
| A9. Keep the maps of `scripts/suite-reads.mjs` as the structure, against replacing them with A3. | A3's failure scenario applies. | chosen: the premise that keeps them is G4, which holds: the gate reads `SUITE_READS` where no package is installed, and the map's other half is kept exact by `ownPath`'s throw, which S7 holds. |
| A10. Rename `ownScript` to `ownPath` and `SCRIPT_READERS` to `PATH_READERS`. | Every call site changes (G9, 39 lines), and a missed one fails the typecheck or the citations case. | chosen: the old names say "script" of a folder or a template, which is how the round template and the checker's folder came to be reached around the helper. |
| A11. Widen the existing names to folders and files instead. | An author who reads a template looks for a helper for templates, finds none, and builds the path by hand, as `round-record.test.ts` did. | rejected |
| A12. Take `apps/desktop/src/main/` and `apps/desktop/src/daemon/chain/says.ts` into the `screenshots` entry (*Scope* item 9). | A daemon sentence the shots draw from another module changes with no screenshot run owed. | chosen: `src/main/` sets the window's size and opening look and changed in 8 of 111 desktop commits since 2026-11-24 (G8). `says.ts` is the module of the chain's sentences a person reads (G7). Q1 holds the rest for the owner. |
| A13. Take `apps/desktop/src/daemon/` whole into the `screenshots` entry. | 24 more of 111 desktop commits since 2026-11-24 would each owe a screenshot run that changes no shot in most of them (G8), against the owner's rule that a heavy run runs where its input changed (`CLAUDE.md`). | rejected, held as Q1's other option |
| A14. Add nothing to the `screenshots` entry. | A change of the window's size or of a chain sentence the shots draw owes no run, and the pull request carries stale shots of a window it changed. | rejected |
| A15. Split the work into two items, the listing's follow and the guard. | The follow alone lets a reach that bypasses the map recur. The guard alone forces a hand entry for each module a script imports, which is the class itself. The second item would frame and wait on the first's merge. | rejected: one item of two phases. Phase 1 leaves the tree whole and lists every instance the issue names. Where phase 2's broad gate loops past the cap, the orchestrator may defer that phase to its own issue (`deferred #N` in its Status). |
| A16. Put the import closure and the guard in their own modules (*Scope* items 3 and 7), and keep the expansions of the map in `tests-reading.mjs`. | none found | chosen: the closure is a judgment of its own that the listing calls, and the guard is a layer's setup like `process-guard.ts`. Expanding the map is what the listing is. |
| A17. Which parser call and which resolver options the closure uses. | | left to the build: no other program reads how the closure is computed, and S1's cases hold the result. |
| A18. Where the places of `FOLDERS` and `CASE_READS` are joined to the map, so that `ownPath` and the guard admit the reads of `file-sizes.test.ts` and `citations.test.ts`. | | left to the build: only the listing, the helper and the guard read it, all built here. `scripts/suite-reads.mjs` stays free of imports that need a package (*Scope* item 2). |
| A19. How the guard knows the running test file and the places declared in its run, which phase 2 adds to `own-repository.ts`. | | left to the build: both sides are built in phase 2, and no reader outside the suite reads them. |
| A20. Which functions of `node:fs` and `node:child_process` the guard wraps. | | left to the build: the list is built from those modules' APIs, each function that reads a file's content or a folder's entries and each starter. The reader is the proofer, who reads the list in `trail/phases/phase-2.md` under `## What this phase found`. |
| A21. Which place each existing reach declares, the file or a folder that holds it, where a started process reads more than the file. | | left to the build: the reader is the proofer, who reads each choice in `trail/phases/phase-1.md` and `trail/phases/phase-2.md` under `## What this phase found`. |
| A22. Each reach the guard refuses beyond the sample of G2 (*Scope* item 8). | | left to the build: the reader is the proofer, and the orchestrator for the broad gate's run. Both read each declaration added in `trail/phases/phase-2.md` under `## What this phase found`. |
| A23. Each further place outside `docs/` that states, cites or reads a name or a path this work changes, beyond the search of G9. | | left to the build: the reader is the proofer, who reads each further place in the record of the phase that changed it, `trail/phases/phase-N.md` under `## What this phase found`. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | *Scope* items 1 to 6 and 9; H1, H2, H3, H4. Judging: the closure module and the map's grain. | In `apps/desktop`: `node scripts/test-in-electron.mjs test/<file>` for `tests-reading.test.ts`, `repository-gate.test.ts`, `gate-reruns.test.ts`, each test file the phase changes, and each file `node apps/desktop/scripts/tests-reading.mjs` lists from the top for the phase's changed paths; then `pnpm run typecheck`. No path of `test:app`'s or `screenshots`'s entry changes, so no built-app run and no screenshot run is owed. The phase changes `apps/desktop/scripts/`, the suite's harness, whose whole run is the broad gate's (`docs/testing.md` *The runs of a work item*). On the real path, from the top: `node apps/desktop/scripts/tests-reading.mjs <path>` for each path of S1, S2, S4 and S5 prints the files those rows name; `git ls-files -- <the entry's pathspecs>` prints what S10 names; `git grep --no-color --no-line-number -w -e SCRIPT_READERS -e ownScript -- . ':!agentory/threads/'` prints nothing (39 lines at `3b98ba9f`, each named by *Scope* items 2 and 4 through G9). The search excludes `agentory/threads/` whole, since the records of the release's other work items can quote the old names and are no code. | |
| 2 | H1 | *Scope* items 7 and 8. Judging: the guard's arms and what it excludes. | In `apps/desktop`: `node scripts/test-in-electron.mjs test/<file>` for `reach-guard.test.ts`, `layers.test.ts`, and each test file of G2's K2, K3 and K5 that the phase changes or that the guard refused; then `OWLERY_BACKGROUND=1 pnpm run test:app`, since the guard holds in the `app` project too; then `pnpm run typecheck`. The phase changes `apps/desktop/vitest.config.mts` and a module each layer loads, which is the suite's harness, so the broad gate passes over no rerun after it. On the real path: `reach-guard.test.ts` runs its fixture files through the configuration's own projects (S6). S9, the whole suite under the guard, is the broad gate's whole run, which the orchestrator takes. | |

## Overlap with the release

Read at `origin/release/v0.3.4` and each item's branch after `git fetch origin` on 2026-12-03.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #495 | No file. Its branch, read at `7f451bad`, changes `apps/desktop/package.json`, `docs/design.md`, `docs/design.ko.md` and `.github/workflows/owlery-inspection.yml`. | #495 | It carries the release's version move, which the release orders first. |
| #543 | Its branch held only its `routing.md` at `806a8214`. Its fix reaches the daemon's rounds, whose prompts stand in `apps/desktop/role-bundle/`. A case it adds that reads the bundle by its path is a reach phase 2's guard refuses until it is declared. | #543 | The guard reads every case of the tree. Merging after #543 puts #543's reaches inside this item's broad gate, where phase 2 declares them, instead of failing #543's next merge of the base. |
| #566 | Its branch held only its `routing.md` at `0a59cd54`. It moves judgments within `apps/desktop/src/daemon/`, which H4's pathspec `apps/desktop/src/daemon/chain/says.ts` names, and it adds cases the guard reads. | #566 | The same as #543. Also, at this item's merge of the base, `git ls-files` over H4's pathspecs shows whether `says.ts` still stands where H4 names it. |

## Operational impact

No dependency, variable or migration is added. After the merge, the daemon's crafter prompts owe a screenshot run for a change under `apps/desktop/src/main/` or of `apps/desktop/src/daemon/chain/says.ts` (H4). A test file that reaches a repository path around `ownPath` fails in every layer, with a sentence that names the helper.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| | | | |
