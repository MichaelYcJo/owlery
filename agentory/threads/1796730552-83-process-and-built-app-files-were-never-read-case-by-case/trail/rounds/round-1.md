# Review round 1: 1796730552-83-process-and-built-app-files-were-never-read-case-by-case

```iadd
target: 2c114899 against origin/release/v0.6.0
```

The round read the work's own diff, `545e37ce..2c114899`, the merge base with the release branch after the merge of `545e37ce`, against the routing commit `509bf8e2` as well: the 31 new `logic` files and the two helper modules, the 37 parted or edited test files, `process-guard.ts` and its case in `layers.test.ts`, `scripts/suite-reads.mjs`, and the header comments of `suite-turn.mjs`, `waits.ts` and `role-bundle-app.test.ts`. It read `routing.md`, the three frame files, `gaps.md` and `changelog.md` whole at the target, and the five phase records. This is round 1: no earlier round of this work item exists, so the round carried no coordinate and no verdict, and every fact below was established at the target.

## Findings

### 1. `role-bundle-texts.test.ts` holds two subjects past the 800-line guide, because two moved cases of the review texts did not join `role-bundle-review.test.ts`

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/test/role-bundle-texts.test.ts:545`, `apps/desktop/test/role-bundle-texts.test.ts:569`, `apps/desktop/test/role-bundle-texts.test.ts:1`, `apps/desktop/test/role-bundle-review.test.ts:1`, `agentory/threads/1796730552-83-process-and-built-app-files-were-never-read-case-by-case/frame/design.md:430`, `agentory/threads/1796730552-83-process-and-built-app-files-were-never-read-case-by-case/frame/design.md:435`, `agentory/threads/1796730552-83-process-and-built-app-files-were-never-read-case-by-case/trail/phases/phase-1.md:151`
evidence: executed `node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.0`; executed `git grep -n -F 'role-bundle-texts' -- agentory/threads/1796730552-83-process-and-built-app-files-were-never-read-case-by-case/frame/design.md`; read `apps/desktop/test/role-bundle-review.test.ts:1-8`, `apps/desktop/test/role-bundle-texts.test.ts:1-10`, `apps/desktop/test/role-bundle-texts.test.ts:545-591`, `agentory/threads/1796730552-83-process-and-built-app-files-were-never-read-case-by-case/trail/phases/phase-1.md:33-38`
```

Why it matters: the notice the command printed reads "apps/desktop/test/role-bundle-texts.test.ts: 834 lines, past the guide of 800, and no file at this path at the merge base with origin/release/v0.6.0." `docs/architecture.md` *Overall layout* gives the proofer the judgment of whether such a file holds one subject, and a file that holds two is a finding to split. This file holds two.

The file's header names its subject as the role bundle's text that the other role bundle files do not hold. `role-bundle-review.test.ts`, a `logic` file that stood at the base, names its subject in its header as "What the role bundle tells the parties that review the work and answer a review", among them "the round record's form and template, the fix pass's document". Two cases that phase 1 moved out of `role-bundle.test.ts` belong to that subject:

- `role-bundle-texts.test.ts:545`, "binds whoever makes a fix pass to the read of its range…", asserts sentences of `skills/implement/fix-pass.md` and of the crafter's definition about the fix pass.
- `role-bundle-texts.test.ts:569`, "asks the proofer for a recurs line…", asserts sentences of `skills/code-review/SKILL.md`, `docs/forms/the-round-record.md`, `skills/implement/fix-pass.md` and the round template `templates/records/sdd-round.md`.

*Scope* item 3 of `frame/design.md` says "A moved case joins the `logic` file of the subject its body calls where one stands under `apps/desktop/test`, and a new `logic` file of that subject otherwise". The `left to the build` row of `frame/plan.md` leaves which existing file a case joins to the build. It does not leave whether the case joins one. Phase 1 claimed "No `logic` file of each subject stood, so each case joined a new one" (`trail/phases/phase-1.md:35`). For these two cases, `role-bundle-review.test.ts` stood. The other 23 cases of `role-bundle-texts.test.ts` read the orchestrator's, the crafter's and a pane's texts, which no other role bundle file names as its subject. So the cut falls at the two cases, and taking them out leaves the file at about 786 lines.

The class was listed by importing modules, not by every case: for each new `logic` file, the `logic` files at `545e37ce` that import a module the new file imports, read for their subject (commands in `## Probes`). The role bundle files are the one pair where the subjects met. The other pairs differ by subject: `issues-text` against `issue-record`, `worktrees-folder` against `names`, `shot-links-texts` against `github-answers`, `workflow-choice-names` against `workflow`, and `routing-declaration-branch` against `chain-routing` and `route-change`. That list is a sample of the subjects a case could share. It does not reach a `logic` file of the same subject that imports none of the same modules.

The search on `role-bundle-texts` in the frame printed 24 lines of `## Rule changes`. Of them, the operation at `frame/design.md:430` and its Korean twin at `:435` change the line of the rule "A fix pass's prompt names each open finding whose `recurs:` line says…" (`docs/architecture.md:454`). Phase 1's H2 item for that line says its case is the one at `role-bundle-texts.test.ts:569` (`trail/phases/phase-1.md:563-564`), so that line follows the case to `role-bundle-review.test.ts`. The fix pass owes the other 22 lines a read for whether their rule states what the case at `:545` asserts. Phase 1's H1 rows at `trail/phases/phase-1.md:151-152` name the file each case joined, and #1045's frame reads them.

```text
1. Move the two cases, `role-bundle-texts.test.ts:545-567` and `:569-591`, unchanged,
   into the `describe("the role bundle", …)` of `role-bundle-review.test.ts`, which
   defines the same `read` helper over the same `BUNDLE`.
2. In `role-bundle-review.test.ts`, import `RECURRING_UNIT_SECTION` beside
   `FIX_CLASS_SECTION` from "../src/daemon/chain/prompts". In `role-bundle-texts.test.ts`,
   drop that import where no case left there uses it.
3. Header comments: `role-bundle-review.test.ts` already names the fix pass's
   document and the round record's form as its subject. Check that the headers of
   `role-bundle-texts`, `role-bundle-frame`, `role-bundle-shared-skills`,
   `role-bundle-app` and `role-bundle` still name where each text stands.
4. `frame/design.md:430` and `:435`: the `to` reads
   `check: apps/desktop/test/chain.test.ts apps/desktop/test/role-bundle-review.test.ts`.
   Read the other operations whose `to` names `role-bundle-texts.test.ts`
   (`git grep -n -F 'role-bundle-texts' -- <the work item>/frame/design.md`) for the
   rule of the fix pass's read, and give each such line the review file.
5. `trail/phases/phase-1.md:151-152`: the two rows' `Grounds` name
   `apps/desktop/test/role-bundle-review.test.ts`.
```

### 2. The closing memo still says the rule changes are not in the frame, and `agentic pr-body` copies that sentence into the pull request's body

```iadd
severity: should
kind: unforeseen defect
location: `agentory/threads/1796730552-83-process-and-built-app-files-were-never-read-case-by-case/gaps.md:16`
evidence: executed `git grep -n -F "which the framer's fold after the last phase writes" -- agentory/threads/1796730552-83-process-and-built-app-files-were-never-read-case-by-case`; executed `python3 -I <scratch>/test_tmp_rule_changes.py <plugin root> <worktree>`; read `skills/code-review/scripts/pr_body.py:24` and `:1201` of the plugin
```

Why it matters: `gaps.md:16`, under `## Not done`, says "H2's operations are written in `trail/phases/phase-1.md`, … and not in `frame/design.md` `## Rule changes`, which the framer's fold after the last phase writes". At the target that fold has run (`ec9b1dec`), and `## Rule changes` holds 108 operations that the settle's reader parses with no refusal (`## Probes`). `## Not done` is not one of the records the proofer's list names, so this finding takes the kind `unforeseen defect`. The plugin's `pr_body.py` copies `gaps.md`'s `## Not done` section into the pull request's body, though, and so does `agentic pr-body`. A person reading that body before the merge, and the inspector reading the memo, are told that an act the run owes is still open. That act is already done. The search on the sentence's words printed this line alone, which is a sample under contract rule 19.

```text
Delete the second item of `## Not done` in `gaps.md` (line 16). Its fact now stands
in `frame/design.md` `## Rule changes` and in `frame/plan.md` *Judgments of the run*,
the row of 2026-12-09. The first item, the guard of a pty filed as #1064, stays.
```

## Confirmations

What matched: no case was dropped or changed in a move (A3; executed). Every case of the 68 test files the diff changes was read at `545e37ce` and at the target through TypeScript's parser, title and whole call, the `it.each` tables among them, printed with comments removed and white space folded. 563 cases stood before and 564 after. 356 stayed in their file unchanged, and 207 moved with a body identical to the one they had, each named with its file in `<scratch>/cases.txt`. The one case added is A1's case in `layers.test.ts`, and no case is gone. Run again with comments kept, one moved case differs, and only in its comment: "holds every script chain_check.py loads…", now in `pr-check-folder.test.ts`, as phase 1 states. Against `509bf8e2` the same run differs only in #1067's route files. Every top-level statement and hook of the changed files at the target stands in a changed file at `545e37ce`, apart from imports and the `export` keyword of the helpers that `installed-electron-package.ts` and `pull-request-cases.ts` now share. The exceptions are `process-guard.ts`'s new lines and the new fixture of `layers.test.ts`. So no helper or hook a moved case uses was rewritten. Where each case went, by file: `chain-run` 2 to `chain-run-bounds`; `claude-accounts` 4 to `claude-accounts-calls`; `claude-adapter` 7 to `claude-adapter-reads`; `claude-role-launch` 14 to `claude-role-decisions`; `daemon-client` 7 to `daemon-client-reads`; `decision-record` 1 to `routing-declaration-branch`; `gate-checks` 5 to `gate-checks-values`; `github-search` 2 to `github-search-limit`; `hooks` 23 to `hooks-commands` and 6 to `hooks-files`; `installed-electron` 7 to `installed-electron-check`; `issues` 3 to `issues-text`; `pane-chain` 6 to `pane-chain-texts`; `pr-check-records` 2 to `pr-check-folder`; `pull-request` 5 to `pull-request-checks`, 11 to `pull-request-owed` and 11 to `pull-request-sections`; `reach-guard` 5 to `reach-guard-judgment`; `record-blocks` 20 to `record-blocks-text`; `records-migration` 1 to `records-migration-texts`; `records-place-workflow` 5 to `records-place-workflow-text`; `role-bundle` 25 to `role-bundle-texts`; `shot-links` 3 to `shot-links-texts`; `suite-environment` 5 to `suite-environment-reads`; `suite-turn` 7 to `suite-turn-slots`; `test-failures` 5 to `test-failures-record`; `waits` 6 to `waits-calls`; `workflow-choice` 2 to `workflow-choice-names`; `worktree-repository` 1 to `worktree-main-checkout`; `worktree-setup` 1 to `worktree-setup-end`; `worktrees` 5 to `worktrees-folder`; each `apps/desktop/test/<name>.test.ts`.

What matched: the 31 new `logic` files pass under the guard of `logic` with its end of a case, 211 tests (A3, A8; executed). The longest file is `chain-run-bounds.test.ts` at 4.9 s, under the 5 s budget of `logic` and near it. The two parted `process` files that lost declarations in `scripts/suite-reads.mjs`, `records-place-workflow.test.ts` and `role-bundle.test.ts`, pass, 12 tests, so the reach guard finds no read the declarations left out. `citations.test.ts` and `file-sizes.test.ts` pass, 24 tests (executed).

What matched: H3 holds as the frame states it (executed and read). `apps/desktop/test/process-guard.ts:41-51` empties the list in a `beforeEach` of the setup file and fails the case in an `afterEach` with each sentence its failure does not already hold, once. A probe file of `logic` showed the order the code relies on. A start refused and caught in the case's own `beforeEach` failed the case, and so did one in its own `afterEach`. A start refused and caught in a group's `beforeAll` failed no case, and a plain case after the group passed. These are the three readings of H3's handover. A1's case at `apps/desktop/test/layers.test.ts:213` holds the caught start, the one sentence, the single failure of an uncaught start, and the case after a refused group setup. `layers.test.ts` passes, 9 tests (executed). Its red runs are phase 1's claim, which the round read and did not run again (`trail/phases/phase-1.md:14-18`): red with the end of the case removed, four of four mutants red, and red with the `beforeEach`'s emptying removed. The fixture holds a red reading for each assertion. No case of a `logic` file is declared concurrent (executed: `grep` for `.concurrent` over `apps/desktop/test` and `vitest.config.mts`), so no two cases share the list at once.

What matched: A5 holds (read). "refuses a folder outside any git repository, and creates nothing" stands in `worktrees.test.ts:347`. "fails to start where the folder is gone" and "has no notice, and rejects nothing, where no CLI is found…" stand in `claude-adapter.test.ts:333` and `:473`. Each file opens with `// layer: process`.

What matched: `## Rule changes` parses and places (A6; executed). The plugin's `rule_changes.parse` reads 108 operations of this frame with no refusal and nothing unread. `apply_op` placed each of them, in order, after #1029's 2, #1020's 94 and #1044's part 1's 6 operations, which the settle applies first since this work merges after them. Every `check:` target the documents hold after all of them is a file of the tree at the target. The settle's own `order` reads the commit that adds each design. Run at the target, it puts this work's design before #1044's part 1, at `fa2cf381`, and two of the operations at `frame/design.md:568` and `:573` then do not place. After the squash merge, the commit that adds this design follows `545e37ce`, so the settle applies them after #1044's part 1, as the frame's `from` quotes them. Of the 24 English operations that take a `process` file out of a line, the round read the rule against the cases that stay for seven, the operations at `frame/design.md` lines 124, 144, 218, 276, 316, 488 and 568. In each, no sentence of the rule states what a case left in the dropped file asserts. Examples: `claude-adapter.test.ts` keeps no case of a session's tools or its permission requests, which the rule of a role session's grants (`docs/architecture.md:120`) states and `claude-adapter-reads.test.ts` now holds; `role-bundle.test.ts` keeps only the hook's case, which the rule of a pane on the Owl Chain (`docs/architecture.md:201`) does not state; `pull-request.test.ts` keeps the calls of `gh`, which the rule of the branches the person merges (`docs/iadd.md:81`) does not state; `pane-chain.test.ts` keeps the launcher's and the runner's writing, which the route rule of `docs/product.md:61` does not state. The round also read four lines that no operation changes, the `holds` items of `record-blocks.test.ts` and `gate-checks.test.ts` among them, and each rule's cases stay where the line names them. The other operations were not read for their meaning (`## Not judged`). `chain_check.py --worktree` printed no notice of a test pin or a copy at `frame/design.md`.

What matched: `ec9b1dec`'s trailers, written into its subject, are read wrong by no check or record (executed and read). `git log --format='%(trailers)'` gives nothing for it, so git reads no `IADD-Routing:` there. Each reader of the trailer was read for a commit that carries none. The plugin's `chain_check.py` and this repository's `pr-check/skills/code-review/scripts/chain_check.py` judge only the commits that carry it, and "a commit with no such trailer is not judged". The settle's `no_item_commits.py` reads the commits of the released branch, which after the squash merge hold none of this branch's commits, and `ec9b1dec` adds files under the work item's directory besides. `src/shared/protocol-back-records.ts:58` reads a commit with no trailer as made outside the chain only after an inspection's commit, and no inspection stands yet. A pushed commit is never amended in this repository, so the commit stays as it is. Its only cost is its one-line subject in `git log`.

What matched: the records claim no time saving (read). `changelog.md:8` says "No time saving is claimed". `frame/design.md` G3 says a move lowers no case's work and no whole run's wall time. `frame/plan.md` rejects a time table of each file. A search for saving, faster, speed and wall time in the work item's records finds no other claim. `changelog.md:8` names what a move does change: a run of `logic` files alone asks for no slot, and a `logic` file loads no slowed process. The round's own run showed the first. The 31 `logic` files started with no wait for the machine, and the run of the two `process` files beside them waited 24 s.

What matched: H1's tables hold a row for each case of the 52 files, counted by file (A2; executed). For each of the 52 files, the rows of its table in the phase records number at least the lines that open a case at `509bf8e2`. They number more where a loop opens several cases. The fewer rows stand only in the seven files #1020's phase 7 sorted, which hold a row for each passing case alone, as H1 states. The count does not read each row against its guard run's report (`## Not judged`).

What matched: `## Removes` holds "nothing", and the diff removes no case (read, executed by the case probe above). It drops the helper constant `APP_DIR`, which no case read.

What matched: `frame/plan.md` *Overlap with the release*, the #1030 row: the group *the slots a run asks* and its case "asks one slot for each file of `process`, `daemon`, `pty` and `app`…" stand in `suite-turn-slots.test.ts:117-118`, where the row tells the second merge to put #1066's change (read).

The round names one gap outside its findings: the case of the folder `pr-check/` that stays in `pr-check-records.test.ts:634-635` is not in `pr-check-folder.test.ts` with the folder's two other cases. It runs the check's reader in Python, so its layer is `process`, and its place is the build's choice.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether each of the 108 operations of `## Rule changes` writes the right file on its line, beyond the seven operations that drop a file and the four `holds` lines the round read | `agentory/threads/1796730552-83-process-and-built-app-files-were-never-read-case-by-case/frame/design.md:102-656` | the inspector |
| Whether each row of H1 sorts its case right and holds the grounds its body gives, beyond the count of rows by file | `agentory/threads/1796730552-83-process-and-built-app-files-were-never-read-case-by-case/trail/phases/phase-2.md` to `phase-5.md`, *What this phase found* | the inspector |
| The broad gate over the target, which `gaps.md` `## Not verified` gives to the orchestrator, and whether `suite-turn.test.ts`'s case R11 fails one run in two | `agentory/threads/1796730552-83-process-and-built-app-files-were-never-read-case-by-case/gaps.md:7-10` | the orchestrator, at the broad gate |
| How the second of this work and #1030's #1066 to merge places #1066's change of `suite-turn.test.ts` | `agentory/threads/1796730552-83-process-and-built-app-files-were-never-read-case-by-case/frame/plan.md`, *Overlap with the release*, the #1030 row | the orchestrator, at that merge |

When the two findings are closed, a verifying round reads the fix range. After it, the orchestrator's runs on the real path and its broad run come due, in the order the plugin's `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives, then the inspector's spawn.

## Probes

| Command | Result |
|---|---|
| `node <scratch>/test_tmp_cases.mjs <worktree> 545e37ce 2c114899`, a parse of every case of the 68 changed test files through TypeScript, with comments removed | 563 cases before, 564 after; 356 unchanged in place, 207 moved with an identical body, 1 new (A1's case), none gone or changed |
| the same probe with comments kept | 206 moved identical, 1 moved with its comment alone changed (`pr-check-folder.test.ts`, "holds every script chain_check.py loads…") |
| the same probe against `509bf8e2` | differs only in the cases of #1067's route files |
| `node <scratch>/test_tmp_helpers.mjs <worktree> 545e37ce 2c114899`, each top-level statement and hook of the changed files at the target looked for at the base | none new but imports, the `export` keyword of the two shared helper modules, `process-guard.ts`'s new lines and the new fixture of `layers.test.ts` |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.0` | one notice, `role-bundle-texts.test.ts`, 834 lines (finding 1) |
| `xargs node scripts/test-in-electron.mjs < <scratch>/logic-files.txt` in `apps/desktop`, the 31 new `logic` files | 31 files, 211 tests passed; `logic` longest 4.9 s, `chain-run-bounds.test.ts` |
| `node scripts/test-in-electron.mjs test/layers.test.ts` in `apps/desktop` | 9 tests passed |
| `node scripts/test-in-electron.mjs test/records-place-workflow.test.ts test/role-bundle.test.ts` | 12 tests passed, after 24 s of waiting for the machine |
| `node scripts/test-in-electron.mjs test/citations.test.ts test/file-sizes.test.ts` | 24 tests passed |
| `node scripts/test-in-electron.mjs --reporter=json test/test_tmp_guard_order.test.ts`, a `logic` file whose own `beforeEach`, own `afterEach` and a group's `beforeAll` each catch a refused `execFileSync`, then a plain case; written, run once and removed, `git status --porcelain` empty after | the `beforeEach` case and the `afterEach` case failed with the guard's sentence; the `beforeAll` group's case and the plain case passed |
| `python3 -I <scratch>/test_tmp_rule_changes.py <plugin root> <worktree>`, each pending design parsed and applied in order to `docs/`, this work last | 108 operations, 0 refusals, 0 unread, each placed; no `check:` target missing afterwards. With the settle's `order` as read at the target, the operations at `frame/design.md:568` and `:573` do not place, since this design's adding commit precedes `545e37ce` there |
| for each new `logic` file, `git grep -l -F 'from "<module>"' 545e37ce -- 'apps/desktop/test/*.test.ts'` over each `../src` module it imports, kept to files whose first line is `// layer: logic` | the existing `logic` files that share a module, read for their subject in finding 1 |
| `git log -1 --format='%(trailers)' ec9b1dec` | prints nothing |
| `python3 <plugin root>/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.6.0 --root <worktree> --worktree`, before the record was written | no notice of a pin or a copy; the gate record and the inspection not yet written |
