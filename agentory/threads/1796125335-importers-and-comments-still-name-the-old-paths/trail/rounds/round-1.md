# Review round 1: 1796125335-importers-and-comments-still-name-the-old-paths

```iadd
target: c49017e0 against origin/release/v0.3.2
```

No earlier round stands, so this round carries no coordinate and no fact from one. It read `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, `pr.md` and `trail/phases/phase-1.md` to `phase-7.md` whole at `c49017e0`, and issue #564 with its comment. It read the command and its cases whole (`apps/desktop/scripts/citations.mjs`, `apps/desktop/test/citations.test.ts`, the diff of `apps/desktop/scripts/tests-reading.mjs` and of `apps/desktop/test/tests-reading.test.ts`), every hand-fixed citation the phase records name, every sentence of *Scope* item 4 the build rewrote, and the removals of phase 7. It sampled the mechanical import and citation hunks, and ran a search that shows the diff outside the new files changes import lines, export statements and comments alone. The merge `02cf2715` brought `docs/roadmap.md` and its Korean edition alone, which hold no citation and no sentence this work's records state.

## Findings

### 1. The opening paragraph of `stage-records.ts` still gives the module every stage's record, and says the creation from an issue commits under the same checks, which it does not

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/stage-records.ts:1-16`
evidence: read `apps/desktop/src/daemon/stage-records.ts:1-16`, `apps/desktop/src/daemon/stage-records.ts:55-142`, `apps/desktop/src/daemon/stages-before-build.ts:1-9`, `apps/desktop/src/daemon/stages-before-build.ts:216-262`, `apps/desktop/src/daemon/stage-commit.ts:1-7`, `apps/desktop/src/daemon/stage-commit.ts:49-86`, `apps/desktop/src/daemon/chain/step.ts:1-9`, `docs/architecture.md:308`; executed `git grep -n -E "turns? (a|each) stage.s answer|the same way" -- apps/desktop/src docs pr-check scripts` and `git grep -n recordIssue -- apps/desktop/src docs`
```

Why it matters: an agent that opens `stage-records.ts` to learn where a stage's record is made, or which checks guard the commit of an issue's record, is sent the wrong way by the module's first paragraph. *Scope* item 4 promises that each sentence that names a file for what it holds names the file that holds it, and its third list names this very fact: the sentence "that gives one module, `stage-records.ts`, the work several modules now do".

The grounds:

- The build corrected that fact in `docs/architecture.md:308` and its Korean edition, in `apps/desktop/src/daemon/chain/step.ts:5-9` and in `apps/desktop/src/daemon/chain-command.ts:8-10`, which each name `stages-before-build.ts`, `build-stages.ts` and `stage-records.ts`. The module's own opening still reads, at `stage-records.ts:1-5`, "What turns a stage's answer into a committed record of a work item, and what a stage is handed before it runs", which the daemon's chain and the chain command "share". At `c49017e0` the module exports `gateOwed`, `recordGate`, `inspectionStage` and `recordVerdict` alone (`stage-records.ts:55`, `:77`, `:101`, `:142`), and its second paragraph (`stage-records.ts:12-16`) gives every other stage to the other modules. Until `5fbb081b` the path exported those modules' names again, so a reader of the path reached them. That commit took the exports out and left the sentence that stood on them. Phase 2 ("Seen but left") and phase 7 each left the sentence for the round.
- Phase 7 (`498a1095`) rewrote `stage-records.ts:8-10` to "The daemon's creation of a work item from an issue commits the issue's record, its routing and its batch the same way, through `stages-before-build.ts#recordIssue`." The way the paragraph names is the one set of checks a record is written under. Claimed (`trail/phases/phase-7.md`): `recordIssue` "commits through `stage-commit.ts#commitRecords`". Found: `stages-before-build.ts:258` commits with `commitPaths` of `worktree-stands.ts` directly, and `stages-before-build.ts:6-9` says so: "`recordIssue` commits the files it writes itself, and every other step commits through `stage-commit.ts#commitRecords`". `commitRecords` (`stage-commit.ts:61-86`) also applies the place's `left` to the record of decisions, appends the refusals and runs in the worktree's turn, and `recordIssue` does none of these.
- The two searches printed `stage-records.ts:1` and `stage-records.ts:9` as the statements of the wrong claim. `stages-before-build.ts:6-9`, `chain/step.ts:5-9` and `docs/architecture.md:308` state it right. The searches are a sample of the claim's words (contract rules 12 and 19), and a statement in other words escapes them.

The fix replaces the first two paragraphs of `apps/desktop/src/daemon/stage-records.ts` (lines 1 to 16); the paragraph from "The module runs no session" on stays. Each citation in it names a unit that stands at `c49017e0`, so `node apps/desktop/scripts/citations.mjs` still exits 0.

```ts
// The broad gate's and the inspection's stages of a work item: what each is
// handed before it runs (`gateOwed`, `inspectionStage`), and what turns the
// gate's run and the inspector's answer into a committed record
// (`recordGate`, `recordVerdict`). The daemon's chain
// (`daemon-chain-run.ts#ChainRunSubject.runChain`), whose stages are headless
// sessions, and the chain command (`chain-command.ts`), which a pane's session
// calls with each role's answer, share it, as they share
// `stages-before-build.ts` and `build-stages.ts`, and each of the three
// commits a stage's record through `stage-commit.ts#commitRecords`. So a
// record is written under one set of checks whoever ran the stage, and the
// daemon's reader of an inspection and the pull request check read the same
// records from both (docs/architecture.md, "Records are committed to the
// repository"). The daemon's creation of a work item from an issue commits
// the issue's record, its routing and its batch through
// `stages-before-build.ts#recordIssue`, which commits the files it writes
// itself (`worktree-stands.ts#commitPaths`) and not through `commitRecords`.
//
// The commit of a stage's records with the checks before it is
// `stage-commit.ts`'s, the steps before the build `stages-before-build.ts`'s,
// and the build stage, the review round and the fix pass with the heavy runs
// they are handed `build-stages.ts`'s.
```

```iadd
verdict: fixed 59e96f4c
location: `agentory/threads/1796125335-importers-and-comments-still-name-the-old-paths/trail/phases/phase-7.md`
answer: The pass read the paste-ready fix against the code and applied it as written: at `59e96f4c` the module exports `gateOwed`, `recordGate`, `inspectionStage` and `recordVerdict` alone, `recordGate` and `recordVerdict` commit through `stage-commit.ts#commitRecords` (`stage-records.ts:91`, `:181`), so do `build-stages.ts` (`:307`, `:344`, `:407`) and every step of `stages-before-build.ts` but `recordIssue`, which commits with `worktree-stands.ts#commitPaths` (`stages-before-build.ts:258`). The same commit corrects `trail/phases/phase-7.md`, whose paragraph on statements HEAD contradicted repeated the claim; `65443319` then names `498a1095` in that paragraph for the comment of `citations.mjs`, since the paragraph now names two commits. The finding's two searches, run again at `65443319`, print no statement of the claim: `stage-records.ts` no longer matches either, and `git grep -n recordIssue -- apps/desktop/src docs` prints citations and an import that each name `stages-before-build.ts`, with `stages-before-build.ts:6-9` and `stage-records.ts:13-16` saying how it commits; the searches are a sample of the claim's words, and a statement in other words is the round's to read. `node apps/desktop/scripts/citations.mjs` exits 0 and `pnpm run typecheck` exits 0. The listing over `stage-records.ts` named 74 test files: the 16 of `logic` and `process` passed (304 cases), the 50 of `pty` passed (861 cases), and the built-app batch passed 23 files with `pane-session.test.ts`, `role-session.test.ts` and `screenshots.test.ts` skipped, whose gated runs stand open in `gaps.md`, each at `59e96f4c`. The change is to a comment, so it adds no behaviour and owes no mutation run.
```

### 2. `apps/desktop/test/chain-run.ts`, which the change grew past the guide, holds more than one subject

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/chain-run.ts:180-316`, `apps/desktop/test/chain-run.ts:565-962`
evidence: executed `node scripts/file-sizes-notice.mjs --grew origin/release/v0.3.2` from the worktree's top; read `apps/desktop/test/chain-run.ts:1-14` and its top-level units (`grep -n '^export' apps/desktop/test/chain-run.ts`)
```

Why it matters: the notice prints "apps/desktop/test/chain-run.ts: 962 lines, past the guide of 800, and 955 at the merge base with origin/release/v0.3.2." The change added 7 import lines, and the file stands 38 lines from the limit of 1,000, so the next case that adds a helper there meets the limit mid-build. The file holds three subjects. The daemon on a temporary repository with its client and the worlds a case starts from stand at lines 41 to 179 and 317 to 563. The `gh` stand-in, `GhAnswer`, `GH_CALLS`, `GhStandIn`, `PULL_REQUEST_URL` and `ghStandIn`, stands at lines 180 to 316. The records and blocks a fake role answers with, from `givenRound` to `proofs`, and the fake roles `roles` and `noted` stand at lines 565 to 962. The frame leaves the split of this file to issue #572 (`frame/design.md` *Out of scope*), which states the same cut by subject, so the fix pass may close this finding `deferred #572`.

```text
Cut apps/desktop/test/chain-run.ts in three, each helper moved whole and keeping its name:
- lines 180-316, the gh stand-in (GhAnswer, GH_CALLS, GhStandIn, PULL_REQUEST_URL, ghStandIn), to a module named for the stand-in;
- lines 565-962, the round, gate and inspection records, the close, ask, convergence, fold, ruling and leaves blocks, the plan and phase records, and the fake roles (roles, noted, Roles), to a module named for the fake roles' answers;
- the daemon, its client and the worlds stay in chain-run.ts.
Each of the 48 test files that import ./chain-run then imports each name from the module that declares it, as frame/design.md Scope item 1 holds for the code.
```

```iadd
verdict: deferred #572
answer: Issue #572, open, cuts `apps/desktop/test/chain-run.ts` by the subject its helpers read so that it stands under 800 lines, with each helper moved whole and the listing naming the new files, which is the cut this finding writes. `frame/design.md` *Scope* puts the split of the three files of G11 out of this work, and `frame/plan.md` *Overlap with the release* orders #564 before #572, so #572's moves carry imports that already name the declaring modules. This pass changed nothing in the file.
```

### 3. `apps/desktop/test/chain-judgments.test.ts`, which the change grew past the guide, holds more than one subject

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/chain-judgments.test.ts:579-934`
evidence: executed `node scripts/file-sizes-notice.mjs --grew origin/release/v0.3.2` from the worktree's top; read `apps/desktop/test/chain-judgments.test.ts:1-36`, `apps/desktop/test/chain-judgments.test.ts:579-607` and its `describe` lines (`grep -n 'describe(' apps/desktop/test/chain-judgments.test.ts`)
```

Why it matters: the notice prints "apps/desktop/test/chain-judgments.test.ts: 934 lines, past the guide of 800, and 928 at the merge base with origin/release/v0.3.2." The change added 6 import lines. The file holds two subjects. Lines 37 to 578 hold a round whose record the check would refuse, a fix pass held to its record and the orchestrator's judgments of convergence and of a stage's questions. Lines 579 to 934 hold the orchestrator's judgment of a route left to it (`describe` at line 579, with its own helpers `routed`, `judgedAt` and the constants above them) and a chain whose route is left to the orchestrator (line 826). The second subject reads `routeStage`, `recordRouteJudgment` and the routing's rows, which the first does not. Issue #572 holds this split as well (`frame/design.md` *Out of scope*), so the fix pass may close this finding `deferred #572`.

```text
Move lines 579-934 of apps/desktop/test/chain-judgments.test.ts, the describes "the orchestrator's judgment of a route left to it" and "a chain whose route is left to the orchestrator", whole and with their full names, to a test file of the layer pty named for the route's judgment, with the file's shared lines 24-35 (cleanups, builtWork, recordAt, VERDICT_COMMIT) copied or moved to a *-cases.ts module both files import. The listing then names the new file for the paths its imports reach.
```

```iadd
verdict: deferred #572
answer: Issue #572, open, cuts `apps/desktop/test/chain-judgments.test.ts` by the subject its cases read so that it stands under 800 lines, with each case moved whole under its full name and the shared helpers in a `*-cases.ts` module, and asks that the file come under the `pty` layer's time budget, which is the move this finding writes. `frame/design.md` *Scope* puts the split of the three files of G11 out of this work, and `frame/plan.md` *Overlap with the release* orders #564 before #572. This pass changed nothing in the file.
```

## Confirmations

What matched: the two searches of `frame/design.md` *User scenarios & acceptance* print nothing at `c49017e0` and exit 1 (S1, S2, executed), and `apps/desktop/src/daemon/chain.ts` does not stand (read).

What matched: `node apps/desktop/scripts/citations.mjs` at the top prints "Each citation of a unit names a file that declares it." and exits 0 (S8, executed). No file at the command's places is untracked or ignored in this worktree (`git ls-files -o` and `git ls-files -o -i --exclude-standard` over the places, executed), so the run read the tree the commit holds.

What matched: H1 against `apps/desktop/scripts/citations.mjs`, word for word (read). The grammar is `citations.mjs:64`, the dropped `./` and `../` `citations.mjs:101`, the match of a path whole or after a `/` `citations.mjs:102`, the kinds of declaration and the members `citations.mjs:142-186`, a name only exported or imported read as no declaration (no `ExportDeclaration` or `ImportDeclaration` arm), the parser `ts.createSourceFile`, the places `CITING` (`citations.mjs:34-49`, the same folders and files as H1, in its order) and `CASE_READS` (`citations.mjs:52`, every place but `docs`, `CLAUDE.md` and the two READMEs). The cited files are `citable` of the texts read (`citations.mjs:235-237`). The exit 2 on a place it cannot read is phase 1's decision on what H1 leaves open, and it decides nothing but an exit code.

What matched: H2 against `apps/desktop/scripts/tests-reading.mjs`: the listing imports `CASE_READS` from the command's module and names `apps/desktop/test/citations.test.ts` for a path that is a place or stands under one (read). The files the case reads are code by the gate's own definition, which counts `CLAUDE.md`, either README and the paths under `docs/` and `agentory/` as documents (`scripts/gate.mjs:49-51`, `:86`, read), so the case opens no document `docs/testing.md` *A document the suite reads* rules out.

What matched: `node scripts/test-in-electron.mjs test/citations.test.ts test/tests-reading.test.ts` in `apps/desktop` passed 19 of 19 cases, exit 0 (executed), the case on the tree (S9) and the listing's case (S10) among them. That each can fail is read: the case on the tree expects `stale` over the tree to name nothing, so any citation whose unit does not stand fails it, and the listing's case fails where the map holds no entry for `CASE_READS`. Phase 1 and phase 7 claim each was seen red with its guard broken, and this round read those tables as claims and probed none.

What matched: S12. `git diff -U0 origin/release/v0.3.2...HEAD -- apps/desktop/src apps/desktop/test` without `citations.test.ts` and `tests-reading.test.ts`, filtered of import lines, export statements, their name lines and comment lines, prints nothing (executed). The changes of `scripts/gate.mjs`, `pr-check/lib/optin.py`, `pr-check/skills/code-review/scripts/chain_check.py` and `apps/desktop/measurements/daemon-git.md` are comments and citations alone (read).

What matched: no re-export in another form stands: `git grep -n -E '^\s*export (default [a-zA-Z_]+;|=|import )|^\s+export (\*|\{)' -- apps scripts` prints nothing (executed), beside S1's search.

What matched: the hand-fixed citations name a unit that does what the sentence says (read): `chain-command-stages.ts#stageFolder` (`apps/desktop/test/pane-chain.test.ts:90`, `apps/desktop/src/daemon/pane-chain.ts:29`), `chain-command-own-ends.ts#run` (`apps/desktop/test/heavy-run.test.ts:2`), `inspection-state.ts#inspectionAt`, whose first git is the `git show` of `inspection.md` (`apps/desktop/src/daemon/inspection-state.ts:87`, cited at `apps/desktop/test/decisions-and-questions.test.ts:137`), `build-stages.ts#heavyRunsOf` and `#phaseCommits`, and `chain-command-own-ends.ts#ask` with `#turnPlace` in `apps/desktop/measurements/daemon-git.md:71`, both of which run `symbolic-ref --quiet --short HEAD` (`chain-command-own-ends.ts:64`, `:122`).

What matched: the sentences of the issue and its comment name the file that holds what they mean (read): `apps/desktop/test/daemon-creation-issues.test.ts` names `chain-routing.test.ts`, `apps/desktop/test/daemon-creation.test.ts` names `worktree-bases.test.ts`, `apps/desktop/test/chain-start-stopped.test.ts` names `chain-handover-cut.test.ts` (its `describe` at line 245), `apps/desktop/test/inspection-records.test.ts:5-8` names the four `pr-check*.test.ts` files and `record-blocks.test.ts`, `docs/testing.md:132` names `role-bundle-app.test.ts`, `docs/testing.md:60` names the three `process` files whose cases run stand-ins through `claude-adapter-cases.ts` (`claude-launch.test.ts` and `claude-roles.test.ts` run none), `pr-check/README.md:19` names the four files that run the check as GitHub does, and `docs/architecture.md:308` names the three modules, each of which calls `commitRecords` (`stages-before-build.ts:76`, `build-stages.ts:307`, `stage-records.ts:86`). The two editions say the same, and `node scripts/documents-check.mjs` exits 0 (executed).

What matched: the rows of *Removes* (read). `chain.ts` is gone and its opening comment opens `apps/desktop/src/daemon/chain/step.ts:1-74`, with `pullRequestOwed` and `mergeOwed` written in full as `frame/plan.md` A16 asks. The export statements of the five old paths and of `records-place.ts`, `role-grants.ts` and `routing-declaration.ts` are gone with the sentences that said so. Finding 1 is the one sentence of an old path's opening this round found still standing on the exports.

What matched: the `from` text of each `change` of `## Rule changes` stands once in `docs/testing.md` and `docs/testing.ko.md` at `c49017e0` (`grep -c -F`, executed), and the sections `Overall layout` and `전체 구성` stand. No `from` of an unsettled design on the open branches of #535, #570, #553 and #546 quotes a sentence this work edits (read with `git show origin/<branch>:<design>`).

What matched: S13 holds for the open branches of the release, and the orchestrator meets it at their merges (read). `origin/fix/535-a-load-flake-reruns-the-whole-broad-gate` adds `chain.ts#earlierRunSays` to `apps/desktop/src/daemon/inspection-records.ts`, which the citations case names once both stand in one tree, and `origin/fix/553-a-pull-request-opens-without-its-shots-links` adds an import from `../src/daemon/chain` to `apps/desktop/test/shot-links-stage.test.ts`, which the typecheck names. *Overlap with the release* was read on 2026-12-01, before those branches, so its silence on them is no finding.

What matched: `pr.md` holds the `Closes` line, the two quotes of the title's judgment row, the `Judgment` cell first, and the attribution line, and each quote's words stand in `frame/plan.md` (read). The repository holds no contribution guide and no pull request template.

What matched: `gaps.md` is new in the range, so no row left it. Its rows name the orchestrator for the runs each leaves, and the gap phase 6 found in the listing for `pr-check/lib/` stands as issue #584 (read with `gh issue list`).

What matched: no short form after a re-pointed full citation names a unit the full citation's file does not declare, but `#runRuling` in `apps/desktop/src/daemon/chain/record-names.ts:89`, a member of the class the citation before it names, and `#readBranch` in `apps/desktop/measurements/daemon-git.md:22`, a dated fact (executed, the scan of the probes table).

The head comment of `apps/desktop/test/citations.test.ts:7-11` says "The last cases hand it this repository's own working tree", and only the last case does; the case before it hands a temporary folder. It names no behaviour the frame states, so it is no finding.

`apps/desktop/test/tests-reading.test.ts` took 75.9 s alone in this round's run, against the `process` layer's 60 s; its new case took 32.2 s, three runs of the listing. A file's time alone meets no budget (`docs/testing.md` *The budget*), so it is no finding, and the orchestrator reads the file's time in the broad gate's whole run.

One subject: `apps/desktop/src/daemon/daemon.ts` it holds the class `Daemon` alone, the root that builds each subject's module and the state they share, and the change moved its import lines and re-pointed the file names in four comments, adding no unit.

One subject: `apps/desktop/test/repositories.test.ts` every case reads one unit, `RepositoryStore`, its fields as it writes and reads them and its start from an earlier build's `work-items.json`, and the change split one import line into three.

One subject: `apps/desktop/test/role-session.test.ts` every case is a gated run of the person's own `claude` as a role at its stage, and the change split one import line into two.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The typecheck at `c49017e0`, the check of *Scope* item 1 and S1, which contract rule 2 gives to the broad gate | `apps/desktop` | the orchestrator, at its broad run |
| The whole suite, labelled `unverified`: this round ran `citations.test.ts` and `tests-reading.test.ts` alone | `apps/desktop/test` | the orchestrator, at its broad run |
| The built-app batch at the branch's head after the merge `02cf2715`; phase 7 ran it at `7241bf89`, and the merge brought documents alone | `apps/desktop/test` | the orchestrator, by `Check inputs` `test:app` |
| The screenshot run, once after phase 7, and the gated runs of `role-session.test.ts` and `pane-session.test.ts` (`gaps.md` rows) | `apps/desktop/test/screenshots.test.ts`, `apps/desktop/test/role-session.test.ts`, `apps/desktop/test/pane-session.test.ts` | the orchestrator, as `frame/plan.md` *Judgments of the run* and `gaps.md` give them |
| Whether a module fails to load at the merged head (Q1): read only, from the phase 7 record and the import graph | `apps/desktop/src` | the orchestrator's broad run and built-app batch |

## Probes

| Command | Result |
|---|---|
| `git grep --no-color --no-line-number -E '^export (\*\|\{\|type \{)' -- apps scripts` | printed nothing, exit 1 |
| `git grep --no-color --no-line-number -E '(^\|[^A-Za-z0-9_-])chain\.ts' -- apps docs scripts pr-check .github CLAUDE.md README.md README.ko.md` | printed nothing, exit 1 |
| `node apps/desktop/scripts/citations.mjs` | one line, "Each citation of a unit names a file that declares it.", exit 0 |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.3.2` | five lines: `daemon.ts` 840, `chain-judgments.test.ts` 934, `chain-run.ts` 962, `repositories.test.ts` 927, `role-session.test.ts` 864, exit 0 |
| `node scripts/test-in-electron.mjs test/citations.test.ts test/tests-reading.test.ts` in `apps/desktop` | 2 files, 19 cases passed, exit 0; `tests-reading.test.ts` 75.9 s against the `process` layer's 60 s |
| `node scripts/documents-check.mjs` | "The documents' leg passed: 8 documents, each with its Korean twin.", exit 0 |
| a scan in the round's scratch directory of each short form within two lines after a full citation, read with `declared` of the command's module | two lines, `record-names.ts:89` `#runRuling` and `daemon-git.md:22` `#readBranch` |
| `git ls-files -o` and `git ls-files -o -i --exclude-standard` over the places of `CITING` | printed nothing |
| `git diff -U0 origin/release/v0.3.2...HEAD -- apps/desktop/src apps/desktop/test`, without the two new test files' hunks, filtered of import, export and comment lines | printed nothing |
| `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.2 --root <the branch worktree> --worktree`, of the plugin, before this record | no round record, no gate record and no inspection named, exit 0 |
