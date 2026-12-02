# Review round 1: 1796129247-three-test-files-stand-between-900-and-1000-lines

```iadd
target: 39177ddf against origin/release/v0.3.2
```

This is the first round, so no earlier record carries a coordinate or a verdict into it, and every fact below was established at the target. After `git fetch origin`, the branch's merge base with `origin/release/v0.3.2` is that branch's tip, `5caba7c8`, which holds #564's squash merge. The merge `74ff6c02` stands before the build. `git show --remerge-diff --name-only 74ff6c02` printed no path, so it holds no resolution to review. The reviewed code is the branch's own commits `32bdbb8a` (phase 1) and `43071983` (phase 2). After `43071983` only the work item's records change, as `git diff --stat 43071983 HEAD` shows.

## Findings

### 1. `pr.md` does not quote Q1, the default the run took for the issue's second *Done when*, so the merge reads `Closes #572` with two `pty` files still past their budget and unnamed

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796129247-three-test-files-stand-between-900-and-1000-lines/pr.md:1`
evidence: read `agentory/threads/1796129247-three-test-files-stand-between-900-and-1000-lines/pr.md:1-6`, `agentory/threads/1796129247-three-test-files-stand-between-900-and-1000-lines/frame/questions.md` Q1, `agentory/threads/1796129247-three-test-files-stand-between-900-and-1000-lines/frame/plan.md` *Judgments of the run* first row, `agentory/threads/1796129247-three-test-files-stand-between-900-and-1000-lines/trail/phases/phase-2.md` the paragraph under the runs table
```

Why it matters: the issue's second *Done when* asks that every `pty` file of the chain past the layer's budget is under it, or has its reason written where the budget is stated. The run took Q1's default (a) on the owner's behalf. Under (a), `chain-pull-request.test.ts` and `chain-start.test.ts` stay as they stand, #630 holds their cut, and this pull request meets the item for `chain-judgments.test.ts` alone. Phase 2's run read those two files at 89.6 s and 71.8 s against the 60 s budget.

The plan claims that `pr.md` carries this: its first row of *Judgments of the run* says "`pr.md` carries the issue's second *Done when* as met for `chain-judgments.test.ts` alone, citing Q1 and #630." `pr.md` at the target holds `Closes #572`, the two quotes of the title-prefix row and the attribution line, and nothing of Q1. The plugin's `skills/code-review/orchestration.md` *Orchestrator: the pull request opens once the work item is cleared* says a default the run took is quoted from its `frame/questions.md` row, the `Question` cell and then the `Default until answered` cell. `skills/implement/SKILL.md` says the same row is quoted "for the person to overturn, at the top of the pull request body".

So the pull request body that `agentic pr-body` composes shows the owner a pull request that closes #572. It does not say that one of the issue's three *Done when* items is met only in part, or that the owner can still choose (b). The orchestrator merges it and the issue closes. `changelog.md` names no time budget either, so nothing above the fold carries the fact.

The fix adds the Q1 quotes between `Closes #572` and the title-prefix quotes. Each quote stands word for word in `frame/questions.md`. The default cell reads `(a)` alone, so the third line quotes option (a)'s sentence from the `Options & what each implies` cell of the same row:

```markdown
Closes #572

- "What answers the issue's second *Done when* for `chain-pull-request.test.ts` (about 81 s) and `chain-start.test.ts` (about 62 s), which stand past the `pty` layer's budget of 60 s and under the guide of 800 lines?" (`frame/questions.md` Q1, `Question` cell)
- "(a)" (`frame/questions.md` Q1, `Default until answered` cell)
- "The second *Done when* is then met for `chain-judgments.test.ts` alone in this pull request." (`frame/questions.md` Q1, `Options & what each implies` cell)
- "Which prefix the pull request's title takes: `refactor:`, since the work cuts three test files past the 800-line guide into modules by subject and changes no case, title or assertion; `test:` came closest, since every file it changes is a test file, but nothing a case checks changes." (`frame/plan.md` *Judgments of the run*, the row on the title's prefix, `Judgment` cell)
- "`frame/design.md` *Scope*; issue #572" (`frame/plan.md` *Judgments of the run*, the row on the title's prefix, `Grounds` cell)
```

The attribution line that `pr.md:6` holds stays below these lines as it stands. This record writes no copy of it, because it opens with the character U+1F916.

Where the repository's language keys differed, `pr.<lang>.md` would owe the same lines. `agentory/config.json` names English for both keys, so no `pr.<lang>.md` stands and the fix owes none.

```iadd
verdict: fixed 7922bdb5
answer: The orchestrator's pull request body now quotes Q1 of `frame/questions.md`: its `Question` cell, its `Default until answered` cell and option (a) of its `Options & what each implies` cell, so the body says that the second *Done when* is met for `chain-judgments.test.ts` alone and that the two `pty` files past their budget go to #630. `agentic pr-body` composed the body from it with no refusal. The change touches the work item's records alone, so the inspector reads it.
location: `agentory/threads/1796129247-three-test-files-stand-between-900-and-1000-lines/pr.md`
```


## Confirmations

What matched: the cuts are moves (S3). A comparison of each base file's lines at `5caba7c8` with the lines of the files cut from it at the target, with a leading `export ` taken off, treats each side as a multiset. For `chain-run.ts`, the only base lines no cut file holds are the seven lines of the old opening comment and the import of `node:path`. For `chain-judgments.test.ts` they are three import lines, and for `repositories.test.ts` one import line. The added lines are import lines, the new opening comments and layer lines, blank lines, and the repeated `describe("a work item's chain", { timeout: 60_000 }, ...)` and `describe("RepositoryStore", ...)` openings and their closings under *Scope* item 5. They also include the repeated `cleanups`, `afterEach` and `builtWork` lines with which `chain-judgments-route.test.ts` builds its own `built` world (G7). Lines that start with `export ` number 72 at the base and 72 in the three chain modules. The cut test files hold none. `repositories-cases.ts` holds ten, which S3 allows for definitions another file now imports. This confirms the phase records' claims of the same comparison (executed, `## Probes`).

What matched: `chain-roles.ts` from its banner *What the fake roles answer with.* to its end is byte for byte the base's `chain-run.ts` from line 562 to its end. `diff` printed nothing (executed). The top-level definitions of `chain-work-item.ts` are the fifteen units H1's table gives it. `chain-run.ts` keeps the sixteen units the table gives it, plus `WAIT_MS`, `writeGhStandIn`, `ghStandInAt` and `STAGE_SUBJECTS`. Each of those four stood above the banner at the base, so H1 keeps it in `chain-run.ts`. No module holds an `export {`, `export *` or `export type {` line, so none re-exports a unit of another (executed: `grep` over the three modules).

What matched: the modules import in one direction (S4, H1). The search of S4 exited 1 and printed nothing. `chain-roles.ts` imports `chain-work-item.ts` and `repositories.ts` of the test folder. `chain-run.ts` imports both chain modules. `chain-work-item.ts` imports `repositories.ts` alone, and `repositories.ts` imports no chain module (executed).

What matched: every importer follows (*Scope* item 4, S8). The test folder holds 55 files that import one of the three modules: 42 import lines of `./chain-roles`, 43 of `./chain-work-item` and 30 of `./chain-run`. Each name each line imports is exported by the module the line names, and no file imports one module twice. No file outside `apps/desktop/test` imports them. For each of the 51 other files that imported `./chain-run` at the base, the names imported from the three modules at the target are the names imported from `./chain-run` at the base, `type` modifiers included. The two judgments files together import the names `chain-judgments.test.ts` imported (executed: a script reading each import statement, `## Probes`). The typecheck that S8 names was executed by phase 2 at `43071983`, and no code changed after that commit. This round did not run it again (see `## Not judged`).

What matched: every citation follows (*Scope* item 4, S5). `git grep -n -F 'chain-run'` outside import lines prints only citations of units that `chain-run.ts` keeps: `#stageWorld`, `#GhAnswer` and `#until` in both editions of `docs/testing.md`, `#standing` in `apps/desktop/measurements/daemon-git.md`, and `#ghStandIn` in `gh-stand-in.test.ts`. Both citations of `commitInspection` name `chain-roles.ts` now (`inspection-sheet-records.test.ts:34`, `inspection-state.test.ts:34`). The opening comment of `chain.test.ts` names `chain-judgments-route.test.ts` beside `chain-judgments.test.ts` (`chain.test.ts:14-15`). `test/citations.test.ts` passed (executed).

What matched: the sizes hold (S1). `wc -l` gives `chain-run.ts` 492, `chain-roles.ts` 421, `chain-work-item.ts` 62, `chain-judgments.test.ts` 574, `chain-judgments-route.test.ts` 390, `repositories.test.ts` 584, `repositories-file.test.ts` 337 and `repositories-cases.ts` 32 lines. Each file stands under 800, and none of the three old names stands past 650. `node scripts/file-sizes-notice.mjs --grew origin/release/v0.3.2` printed that no file grew past the guide and exited 0. `agentory/config.json` holds no `File length` key, so the check names nothing for it (executed).

What matched: the cuts fall where H2 puts them, and each case keeps its full name (S2, *Scope* items 2, 3 and 5). `chain-judgments-route.test.ts` holds the groups *the orchestrator's judgment of a route left to it* and *a chain whose route is left to the orchestrator*, inside a repeated *a work item's chain* with its `timeout: 60_000`. `chain-judgments.test.ts` keeps the other three groups. `repositories-file.test.ts` holds the cases of *RepositoryStore* from *writes repositories.json in the run directory, readable by the user alone* on, inside a repeated *RepositoryStore*, and *RepositoryStore, started from work-items.json* (read). Each helper in `repositories-cases.ts` is read by both repositories test files. The helpers `CUT`, `OLD`, `NOW`, `KEPT`, `LATER`, `FIRST` and `REFUSED` are read only by `repositories-file.test.ts`, which holds them (executed: word counts per file). The S3 comparison keeps every case line and both repeated group openings, so the full names hold. This round did not run vitest's listing again. Phase 2's listing, which hashed the same at the base and at `43071983`, is a claim this round's comparison agrees with.

What matched: the layers hold (*Scope* item 6). `repositories.test.ts` now opens with `// layer: logic`, and its 28 cases passed in the `logic` project. `repositories-file.test.ts` keeps `process`, since one case runs git through `temporaryRepository`. `chain-judgments-route.test.ts` keeps `pty`, since its second group starts a `Daemon` through `standing` (executed for the runs, read for the reasons).

What matched: the moved code passes at its new paths. `node scripts/test-in-electron.mjs test/repositories.test.ts test/repositories-file.test.ts test/citations.test.ts test/file-sizes.test.ts` passed 76 cases in 4 files. `node scripts/test-in-electron.mjs test/chain-judgments.test.ts test/chain-judgments-route.test.ts` passed 37 cases in 2 files. In that run, the reporter read `chain-judgments.test.ts` at 27.7 s, the longest file, under the `pty` budget of 60 s. That is a run of two files and no gate's report (executed).

What matched: the listing names the new files (S6). `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/chain-work-item.ts apps/desktop/test/repositories-cases.ts apps/desktop/src/daemon/stages-before-build.ts` names `chain-judgments-route.test.ts`, `chain-judgments.test.ts`, `repositories-file.test.ts` and `repositories.test.ts`. No script under `.github`, `scripts` or `apps/desktop/scripts` names a cut file (executed).

What matched: the `## Rule changes` operations apply, and each names the files that now hold its rule's cases (*Scope* item 7). The plugin's `rule_changes.parse` read the 18 operations with no error and nothing unread. `apply_op` applied each, in order, to the target's `docs/architecture.md`, `docs/architecture.ko.md`, `docs/iadd.md` and `docs/iadd.ko.md`, and each changed its document (executed, `## Probes`). This round read each `check:` line that names a cut file, at the target and after the operations, against the cases that moved:

- The line of *Where the person leaves the route to the orchestrator …* drops `chain-judgments.test.ts`. No case of the kept file judges a route: its `route` mentions are convergence decisions of the kind `route`.
- The lines of *Owlery's code writes and commits each stage's record …*, *The role bundle holds one document …*, *Under the routing answer `agentic` …*, *A hand-over's batch is written …*, *A hand-over runs its whole route …* and the iadd *A work item's route* add `chain-judgments-route.test.ts`, whose cases commit the judged routing, write the batch's route question and run the judged route.
- *State lives in three places* adds `repositories-file.test.ts` to the line of the store kept in the run folder, and the line of the kept-aside file names `repositories-file.test.ts` in place of `repositories.test.ts`, whose kept cases hold none of that rule.
- The lines no operation changes name no file a moved case left. The pane-record rule names `repositories.test.ts`, whose case that keeps the process id of a working stage stayed. The accounts rule names it too, whose case on the account set on a repository and a work item stayed. The inspection-sheet, inspection-record and stage-by-stage lines of `docs/architecture.md`, iadd *What holds for every workflow* and `docs/testing.md` *A case that only reads an input is a call* each name `chain-judgments.test.ts`. The moved route cases assert neither a ledger row nor a verdict block's lines, and the round-record refusal cases that hold the testing rule stayed (read).

What matched: the records a later step acts on agree with the target, apart from finding 1. `routing.md`'s cut commit `5e71528b` is an ancestor of the branch's first commit. *Phases* closes phase 1 at `32bdbb8a` and phase 2 at `43071983`, and only records follow the second. `gaps.md` `## Not verified` names the orchestrator for S7's layer report, for the broad gate after each phase, and for the screenshot run. The screenshot run is owed because `screenshots-app.ts` is a path of that entry of `Check inputs`, and it fails the same way on the base (issue #560). Each claim of `changelog.md` matches the code. `frame/questions.md` Q1 stays `open` with its default taken, as an `Automation: yes` run leaves it. The repository has no contribution guide and no pull request template (executed for the commits and the listing of `.github`, read for the rest).

What matched: each fact the phase records correct in the frame (G3's units, G5's count, G6's citations, G7's readers of `recordAt` and `VERDICT_COMMIT`) is a statement about the tree at the commit the framer read. None of them moves a cut, and the round found the code agree with each phase record's correction (read).

`repositories-cases.ts:21` exports `_repo` beside `OWN`, which no file imports. That follows from S3, which lets the build add only the word `export` before a definition. No lint of the broad gate reads unused exports, so it is no finding.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The typecheck at the target. Phase 2 executed `pnpm run typecheck` at `43071983`, and only records changed after it. This round's import-name script covers where each name is imported from, but no type. Contract rule 2 gives the typecheck to the broad gate | `apps/desktop` | the orchestrator's broad gate, `node scripts/gate.mjs`, after the rounds settle |
| S7: whether `chain-judgments.test.ts` and `chain-judgments-route.test.ts` each stand under the `pty` budget in a whole run's layer report. This round's run of the two files is no gate's report | `gaps.md` `## Not verified`, first row | the orchestrator, by the broad gate's reporter lines |
| The screenshot run owed for `apps/desktop/test/screenshots-app.ts`, which fails on the base too (issue #560) | `gaps.md` `## Not verified`, third row | the orchestrator |

The round leaves finding 1 open for a fix pass on `pr.md`. Once it is closed and confirmed, what comes due is the orchestrator's runs on the real path and then its broad run, in the order of the plugin's `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*, then the inspector's spawn. The suite is `unverified` for this round, and the orchestrator answers it.

## Probes

| Command | Result |
|---|---|
| `python3 -I s3.py` in the round's scratch directory: each base file at `origin/release/v0.3.2` against its cut files at HEAD, as multisets of lines with a leading `export ` removed | the base-only and head-only lines listed under `## Confirmations`; `export` lines 72 and 72 for the chain modules, 0 and 10 for the repositories files |
| `diff` of the base `chain-run.ts` from line 562 against `chain-roles.ts` from its banner | no output |
| `python3 -I imports.py` in the round's scratch directory: each import of the three chain modules under `apps` checked against the module's exports | 55 files, 0 names not exported, no module imported twice in one file, no importer outside `apps/desktop/test` |
| `python3 -I names.py` in the round's scratch directory: each base importer's names from `./chain-run` against its names from the three modules at HEAD | 52 base importers, 0 differing; the two judgments files' union equals the base file's names |
| `python3 -I test_tmp_rules.py <plugin root>` in the round's scratch directory: `rule_changes.parse` of the design, then `apply_op` of each operation in order on the target's documents | 18 operations, no error, none unread; each applied and changed its document; the resulting `check:` lines as listed under `## Confirmations` |
| `git grep -n -E 'from "\./chain-(run\|roles)"' -- apps/desktop/test/chain-work-item.ts apps/desktop/test/chain-roles.ts` | exit 1, no output |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.3.2` | exit 0, "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.3.2." |
| `node scripts/test-in-electron.mjs test/repositories.test.ts test/repositories-file.test.ts test/citations.test.ts test/file-sizes.test.ts` in `apps/desktop` | exit 0, 4 files and 76 cases passed; `repositories.test.ts` in `logic`, `repositories-file.test.ts` in `process` |
| `node scripts/test-in-electron.mjs test/chain-judgments.test.ts test/chain-judgments-route.test.ts` in `apps/desktop` | exit 0, 2 files and 37 cases passed in 27.8 s; `pty` 39.7 s in all, the longest 27.7 s |
| `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/chain-work-item.ts apps/desktop/test/repositories-cases.ts apps/desktop/src/daemon/stages-before-build.ts` | names both judgments files and both repositories files among the rest |
