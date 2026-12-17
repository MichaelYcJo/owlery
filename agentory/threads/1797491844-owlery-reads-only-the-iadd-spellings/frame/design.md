# Design: Owlery reads only the IADD spellings of its trailers and blocks, so a record written under the AICD name would not be read (#1426)

## Grounding

The tree as read at `9bb0bb975`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/iadd.md` *The record blocks*, the bullet opening **A field a script reads stands inside an `iadd` block** | It states the opener as "a line of three backticks and `iadd` alone". Once the readers take a second opener, the sentence no longer states the grammar the readers hold, so `## Rule changes` rewrites it (*Scope* item 9). |
| `docs/iadd.md` *The trailers* | It names the keys Owlery writes and the earlier keys it reads beside them. The AICD keys join as keys read and not written (*Scope* item 9). |
| `docs/architecture.md` *Records are committed to the repository*, the rule opening **The inspection record is the newest verdict block of `inspection.md`** | It names the trailers the sessions that built the work are read from, `IADD-Built-By` and `Seal-Built-By`. `AICD-Built-By` joins them (*Scope* items 2 and 9). |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the rule opening **A branch that took another work item's commits before its base held them is named at the commit that took them** | It names the trailers by which the daemon reads another work item's commit, `IADD-Routing:` or `Seal-Routing:`. `AICD-Routing:` joins them (*Scope* items 1 and 9). |
| `docs/architecture.md` *Where Owlery started*, the row of the record formats, and the rule opening **A repository whose records stand in the earlier form moves to IADD's forms in one commit the person reads first** | The first says the records are written in IADD's spelling, and the second that the move from the earlier form rewrites no commit and that Owlery reads the earlier trailers beside IADD's. Both hold after this work, since every writer still writes the IADD spellings (*Scope* item 7) and the move keeps reading a record in the earlier form as that form read it (*Scope* item 6). |
| `docs/testing.md` *The runs of a work item* | The runs the phase's *Verified by* cell names: the listing of `node apps/desktop/scripts/tests-reading.mjs`, the launcher, the typecheck, the slowed run of a `process` or `daemon` file whose cases the phase adds or changes, and the built-app files in one batch, since the phase changes `apps/desktop/src/` and `apps/desktop/role-bundle/`, which the `test:app` entry of `Check inputs` in `agentory/config.json` selects. |

**G1. What produces the symptom.** Read: every reader of a trailer or a block in the tree takes the IADD spelling and the earlier one alone. In `apps/desktop/src/daemon/chain/record-names.ts` the keys the daemon writes are `IADD-Routing` and `IADD-Built-By`, and the earlier keys it reads beside them are `Seal-Routing` and `Seal-Built-By`. Each daemon reader of a trailer passes the written key and the earlier one (G2). `pr-check/skills/code-review/scripts/chain_check.py` reads the routing trailer under `IADD-Routing` and `Seal-Routing`, a list built from the key it writes and the earlier key. `apps/desktop/src/daemon/record-blocks.ts` and `pr-check/lib/fields.py` open a block only at a line that is exactly three backticks and `iadd`. The producer stands in the repository and is what the issue asks to change, so the frame changes it.

**G2. The daemon reads a trailer in one module, and four places call it.** Executed: `git grep -n -F '%(trailers' 9bb0bb975 -- apps/desktop/src scripts` printed three lines of `apps/desktop/src/daemon/commit-reads.ts` alone, and `git grep -n -F 'interpret-trailers' 9bb0bb975 -- apps/desktop/src scripts` printed nothing. The module's three readers of a trailer each take the keys from their caller. Executed: `git grep -n -E 'Seal-Routing|Seal-Built-By|EARLIER_' 9bb0bb975 -- apps/desktop/src pr-check scripts docs apps/desktop/role-bundle CLAUDE.md README.md`, read with the callers it printed:

- the routing trailer is read in `apps/desktop/src/daemon/daemon-reads.ts` and `apps/desktop/src/daemon/chain/standing.ts`, for the commits another work item gave a branch before its base held them, and in `apps/desktop/src/daemon/inspection-sheet-records.ts`, for whether the commit a cleared inspection lapsed at was made outside the chain;
- the trailer of the session that built is read in `apps/desktop/src/daemon/stage-records.ts`, for the `built-by:` line of the verdict block.

Every other use of the two written keys writes a commit's trailer or a prompt's text: `stage-commit.ts`, `stages-before-build.ts`, `work-item-setting.ts`, `route-change.ts`, `word-commit.ts`, `daemon-line-comments.ts`, `daemon-chain-run.ts`, `build-stages.ts`, `comment-stages.ts`, `gate-failure-stages.ts` and `chain/prompts.ts`, each under `apps/desktop/src/daemon/`. This is a structural assumption of *Scope* items 1 and 2.

**G3. Who reads a block's opener.** Executed: ``git grep -n -F '```iadd' 9bb0bb975 -- apps/desktop/src pr-check scripts``, `git grep -n -w -E 'OPENER|INFO' 9bb0bb975 -- apps/desktop/src pr-check scripts` and `git grep -n -I -E 'iadd' 9bb0bb975 -- scripts .github apps/desktop/role-bundle/hooks`, and a read of each place printed. In `pr-check/lib/blocks.py` and `pr-check/lib/lines.py` the name `OPENER` is the opener of an HTML comment. Four places decide which line opens a block:

- `apps/desktop/src/daemon/record-blocks.ts`, the daemon's one reader, through which every record and every stage's answer the daemon reads is read;
- `pr-check/lib/fields.py`, the check's one reader;
- `apps/desktop/src/daemon/records-migration.ts`, whose move of a record from the earlier form rewrites the earlier `seal` opener, and writes an `iadd` opener the earlier form read as no block as a fence of no info, so that the move reads a record as the earlier form read it;
- `scripts/gate-course.mjs`, which reads the last `iadd` block of a work item's `trail/gate.md` for the commit of a run that an earlier build of the gate left, by its own line-by-line scan.

The other places write a block: `comment-batch.ts`, `gate-failure-stages.ts`, `chain/judgments.ts`, `chain/settlement.ts` and `chain/prompts.ts` under `apps/desktop/src/daemon/`, and the writer of a block in each of the two readers. `apps/desktop/role-bundle/hooks/hooks.json` reads no record. This is a structural assumption of *Scope* items 4, 5 and 6.

**G4. The two readers of a block are held to one grammar by one set of fixtures.** Read: `apps/desktop/test/record-blocks.test.ts` hands one set of fixtures to the daemon's reader and to the check's, run with `python3`, and compares the blocks, the lines of the refusals and the lines of the notices each returns. `apps/desktop/src/daemon/record-blocks.ts` says in its opening comment that the sentences it shares with the Python reader are that reader's own, word for word. The notice for a fence that looks like a block and is not one is such a sentence, and `apps/desktop/test/settle.test.ts` and `apps/desktop/test/pr-check-body-section.test.ts` pin its text. A structural assumption of *Scope* item 4 and of S6.

**G5. The AICD spellings.** Executed on 2026-12-17: `gh pr diff 2018 -R MichaelYcJo/AgenticSeal`, the pull request merged that day and published as the plugin's release 0.62.0 (`gh release list -R MichaelYcJo/AgenticSeal`). The plugin's check reads the routing trailer under `IADD-Routing` and `AICD-Routing`, written as their own literals apart from the key it writes, "so that a move of TRAILER takes no key from the check". Its reader of a block takes the openers `iadd` and `aicd` alike, also written as their own literals, and a command still writes `iadd`. Its notice for a fence like a block ends "an `iadd` block opens with three backticks and `iadd` or `aicd` alone on the line". Executed the same day: `gh issue view 2017 -R MichaelYcJo/AgenticSeal`, the plugin's issue of the rename, names the AICD spellings `AICD-Routing`, `AICD-Built-By` and `aicd`, and says the plugin's writers move in a release after the one that carries its readers.

**G6. The rename to IADD left a precedent for reading two spellings.** Read: the earlier keys `Seal-Routing` and `Seal-Built-By` are read beside IADD's (G1). Cases hold each reading: `apps/desktop/test/pr-check-records.test.ts` runs the check on a pull request whose commits carry both routing keys, `apps/desktop/test/stage-records.test.ts` names a fix pass's session from `Seal-Built-By`, `apps/desktop/test/inspection-sheet-records.test.ts` reads a commit carrying `Seal-Routing` as made in the chain, and `apps/desktop/test/commit-reads.test.ts` reads both keys through the module's readers. The earlier `seal` opener was not read beside `iadd`: the move of a repository's records rewrote it once (`apps/desktop/src/daemon/records-migration.ts`). The issue asks for no record to be rewritten this time.

**G7. Which build of the check reads a pull request.** Read: Owlery's own `.github/workflows/owlery-inspection.yml` clones the check from the tag of the release it names, and from the release's branch until the tag exists, so a merge into the release branch is the check Owlery's own pull requests run from then on. Read: `apps/desktop/src/daemon/records-place.ts` writes a connected repository's workflow for the app's version, and the daemon moves a workflow that pins an older version to its own when it sets the repository up. So a connected repository's check reads the AICD spellings once its workflow names a release of Owlery that carries this work, and not before.

**G8. The cases that run each reader on its real path.** Read: `apps/desktop/test/daemon-reads-records.test.ts`, of the layer `daemon`, starts the daemon on a repository whose branch took another work item's commit carrying `IADD-Routing:` and reads what the daemon names. `apps/desktop/test/stage-records.test.ts` runs the stage that writes the verdict on a real repository and reads the `built-by:` line it wrote. `apps/desktop/test/pr-check-records.test.ts` runs `chain_check.py` with `python3` on a temporary repository, as GitHub runs it. `apps/desktop/test/gate-course.test.ts` runs the gate's reading of a record, and `apps/desktop/test/records-migration.test.ts` the move from the earlier form.

**G9. The sizes a check holds.** Executed: `wc -l` at `9bb0bb975` gives `record-blocks.ts` 696, `records-migration.ts` 594, `commit-reads.ts` 629, `stage-records.ts` 307, `daemon-reads.ts` 501, `inspection-sheet-records.ts` 271, `chain/record-names.ts` 207 and `chain/standing.ts` 517 under `apps/desktop/src/daemon/`, and `inspection-sheet-records.test.ts` 502, `chain-standing.test.ts` 504, `record-blocks.test.ts` 365, `commit-reads.test.ts` 551, `pr-check-records.test.ts` 668, `stage-records.test.ts` 361, `gate-course.test.ts` 280 and `records-migration.test.ts` 491 under `apps/desktop/test/`. `scripts/file-sizes.mjs` sets the guide at 800 lines and the limit at 1000 for `apps/desktop/src` and `apps/desktop/test`. `pr-check/` and `scripts/` stand outside those folders. The work adds a few lines to each file, so none passes the guide.

**G10. The places that state the keys a reader takes, or the opener.** Executed: the search of G2, and ``git grep -n -E '`iadd` block|```iadd|three backticks and `iadd`' 9bb0bb975 -- docs apps/desktop/src pr-check scripts apps/desktop/role-bundle/docs``, which printed 71 lines in 26 files, each read for whether it states what a reader takes. Most of them name the form an `iadd` block, or write one, and say nothing of the line that opens it. They hold as they stand, since the name of the form stays `iadd` block, as it stays in the plugin's 0.62.0 texts (G5). The sentences that state what a reader takes are:

- in the daemon, the docstrings of the keys in `chain/record-names.ts`, of the reading of the builders in `stage-records.ts` and `daemon-chain-run.ts`, and of the opener in the opening comment and the notice of `record-blocks.ts`; in `apps/desktop/src/shared/`, the comments of `protocol-back-records.ts` and `protocol-chain.ts` that name the routing keys a commit is read by;
- in the check, the module docstring and the comment and docstring of the routing trailer in `chain_check.py`, and the module docstring and the notice of `fields.py`;
- the opening comment and the docstring of the scan in `scripts/gate-course.mjs`;
- in `apps/desktop/role-bundle/docs/forms/the-round-record.md` *The round record*, the rule opening **The record's fields stand in `iadd` blocks, and this section is the one statement of their grammar, which the pull request check reads**, which states the opener as three backticks and `iadd`;
- in the policy root, the sentences the clauses above quote.

The other sentences the searches printed name the form, or say what a writer writes or what a record holds, and hold as they stand: `CLAUDE.md`, the role bundle's agents, templates and other forms, `docs/product.md`, and the sentences of `docs/architecture.md` and `docs/iadd.md` on the records Owlery writes. The searches are a sample of the places that state the fact, and the further places are left by `frame/plan.md` *Alternatives considered*.

**G11. The role bundle's texts are Owlery's own.** Read: `apps/desktop/role-bundle/README.md` says the files taken from AgenticSeal are Owlery's own from the day they were taken, that Owlery changes them for its own chain, and that `taken.json` moves a file's release only when a work item weighs a later AgenticSeal change for it.

**G12. The policy root has no index.** Read: `docs/` holds no `README.md`, so each `file:` of `## Rule changes` is the document whose section states the rule, with its `.ko.md` edition.

## Scope

In:

1. **The daemon reads the routing trailer under `IADD-Routing`, `AICD-Routing` and `Seal-Routing`**, in each reader G2 names, from one list of the keys read that every such reader takes. H1 and H2. S2, S3 and S11.
2. **The daemon reads the trailer of the session that built under `IADD-Built-By`, `AICD-Built-By` and `Seal-Built-By`**, in the reader G2 names, from one list of the keys read. H1 and H2. S4.
3. **The check reads the routing trailer under `IADD-Routing`, `AICD-Routing` and `Seal-Routing`**, in `pr-check/skills/code-review/scripts/chain_check.py`, and each sentence it prints of a trailer quotes the key as the commit carries it, as it does for the two keys it reads now. H1 and H2. S1 and S11.
4. **Both readers of a block take the line of three backticks and `aicd` as they take the line of three backticks and `iadd`**: `apps/desktop/src/daemon/record-blocks.ts` and `pr-check/lib/fields.py`. Each names a fence whose info string's first word, case folded, is `iadd` or `aicd`, and whose line is neither opener, in one notice whose sentence the two readers share word for word and which names both openers. H1. S5, S6 and S10.
5. **The gate's reading of a run that an earlier build of the gate left takes a block opened by either opener**, in `scripts/gate-course.mjs`. H1. S7.
6. **The move of a repository's records from the earlier form reads an `aicd` opener as it reads an `iadd` one**, in `apps/desktop/src/daemon/records-migration.ts`: a fence the earlier form read as no block is still read as no block, under either opener. S8.
7. **Every writer still writes `IADD-Routing`, `IADD-Built-By` and the `iadd` opener**, in the daemon, in the check's own writer of a block and in every prompt and text the daemon writes. H2. S9.
8. **Each sentence G10 lists outside the policy root states what its reader takes after this work**: the docstrings and comments of the daemon and the check, the comments of `scripts/gate-course.mjs`, and the rule of the role bundle's round form, which gains that the readers take the `aicd` opener alike and that Owlery writes `iadd`. `apps/desktop/role-bundle/taken.json` does not change, since the sentence is Owlery's own and weighs no AgenticSeal change (G11).
9. **The policy root states the AICD spellings the readers take**, as `## Rule changes` writes them.

Out:

- **Owlery's writers, its documents' and windows' words that name the method, and `docs/iadd.md`'s rename** are #1405's, which moves them once this work merges.
- **The role bundle's other texts**, its agents, its templates and its other forms, tell a role what to write, and a role writes `iadd`, so they hold. #1405 moves them with the writers.
- **The records root's marker**, `# What IADD keeps in agentory/`, which the check and the daemon read to tell that a repository keeps the records. Neither issue names it, and the plugin's 0.62.0 readers take one marker: the file list of AgenticSeal's pull request #2018 holds no change to the plugin's reader of it (G5).
- **No record and no commit is rewritten**, as the issue states: the old spellings stay readable for good.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1. The check reads `AICD-Routing` | Given a pull request whose own commit carries `AICD-Routing: <work item>`, when the check runs, then it judges the trailer as it judges `IADD-Routing`: a work item no judged declaration names is refused with the key the commit carries quoted, a declared one passes, and `AICD-Routing: no work item` is printed as the IADD one is. | a case that runs `chain_check.py` with `python3` on a temporary repository (G8) |
| S2. The daemon names another work item's commit carrying `AICD-Routing` | Given a branch that took another work item's commit before its base held it, and that commit carries `AICD-Routing:` alone, when the daemon reads the head, then it names that commit and the commit that took it, as for `IADD-Routing:`. | a case of the layer `daemon` that starts the daemon (G8) |
| S3. A commit carrying `AICD-Routing` is made in the chain | Given a cleared inspection lapsed at a commit carrying `AICD-Routing:` alone, when the daemon reads the inspection's records, then it does not say the commit was made outside the chain. | a case of the reading of the inspection's records on a real repository, as the case of `Seal-Routing:` does (G6) |
| S4. A fix pass's session named by `AICD-Built-By` | Given a fix pass's commit carrying `AICD-Built-By: <session>`, when the verdict is written, then its `built-by:` line names that session, in the order of the commits, beside a session that `IADD-Built-By:` or `Seal-Built-By:` names. | a case that runs the stage writing the verdict on a real repository (G8) |
| S5. A block opened by `aicd` | Given a round record, an `inspection.md` or a `trail/gate.md` whose block opens with three backticks and `aicd`, when either reader reads it, then it returns the blocks, refusals and notices it returns for the same record opened with three backticks and `iadd`. A record that holds blocks under both openers is read whole. The daemon shows an inspection whose newest verdict block opens with `aicd` as cleared, and the check passes a ready pull request on it. | the case of shared fixtures (G4), a case of the daemon's reading of a cleared inspection, and a case that runs `chain_check.py` with `python3` |
| S6. A fence like an `aicd` block that is not one | Given a fence whose line is three backticks and `AICD`, or three backticks, `aicd` and another word, when either reader reads it, then it is no block, its lines are no fields, and both readers print one notice at its line, in one sentence that names both openers. | the case of shared fixtures (G4) |
| S7. The gate reads a run block opened by `aicd` | Given a `trail/gate.md` with no line of the gate's whose last block opens with three backticks and `aicd` and holds a run line, when the gate reads its last run, then it takes that block's commit, as for an `iadd` block. | a case of the gate's course (G8) |
| S8. The move from the earlier form keeps an `aicd` fence unread | Given a record in the earlier form that holds a fence opened by three backticks and `aicd`, which the earlier form read as no block, when the move is planned, then the record moves with that fence read as no block, written as a fence of no info, and the plan refuses nothing it did not refuse before; a record under the IADD root whose only openers are `iadd` or `aicd` is no record of the earlier form, and the move leaves it; and under the IADD root the move reads an `aicd` opener as it reads an `iadd` one, so a record there that also shows a `seal` fence is refused as it is under `iadd`. | a case of the move from the earlier form (G8) |
| S9. Every writer writes IADD | Given any commit or record this build writes, then it carries `IADD-Routing:`, `IADD-Built-By:` and the `iadd` opener, so a daemon or a check of an earlier build reads it as before. | the existing cases that assert the trailers and the openers written, which the phase leaves as they stand |
| S10. The old spellings stay read | Given a commit carrying `IADD-Routing:`, `IADD-Built-By:`, `Seal-Routing:` or `Seal-Built-By:`, or a block opened by `iadd`, then each reader reads it as before this work. | the existing cases of G6 and of the readers, which the phase leaves as they stand |
| S11. Two routing keys on one commit | Given a commit that carries both `IADD-Routing:` and `AICD-Routing:`, when the check or the daemon reads it, then each value is read as two `IADD-Routing:` trailers on one commit are read today: each judged by the check, and each taken into the daemon's reading of another work item. | a case of the check and a case of the module's readers |
| S12. A check of an earlier release | Given a connected repository whose workflow names an Owlery release that does not carry this work, then its check reads only the IADD and earlier spellings. This build writes none of the AICD spellings, so no record of this build reads as missing there. | H1, for #1405 (G7) |

## User flow

The work changes no flow a user follows.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The spellings Owlery reads.** The routing trailer is read under the keys `IADD-Routing`, `AICD-Routing` and `Seal-Routing`, by the check and by each reader of the daemon. The trailer of the session that built is read under `IADD-Built-By`, `AICD-Built-By` and `Seal-Built-By`, by the daemon; the check reads no such trailer. Git's trailer parser matches each key with its case folded. A block opens at a line that is exactly three backticks and `iadd`, or exactly three backticks and `aicd`, and the two openers are read alike by the daemon's reader, the check's reader and the gate's reading of a run. A fence outside every fence whose info string's first word, case folded, is `iadd` or `aicd`, and whose line is neither opener, is no block, and both readers name it in one notice. A connected repository's check reads these spellings once its workflow names a release of Owlery that carries this work (G7). | #1405's build, which moves Owlery's writers to the AICD spellings; the plugin's writers from the release that moves them, whose commits and records Owlery's own check and daemon read (G5); a person who writes a record by hand |
| H2 | **No reader takes its spellings from a writer's.** Each reader's keys and openers are spelt as their own literals, in one list for each trailer, and for the opener one list of opening words and one of info words, as the plugin's check spells its own (G5). A change of the spelling Owlery writes, of either trailer or of the opener, in the daemon or in the check, changes no spelling a reader takes. After this work every writer still writes `IADD-Routing`, `IADD-Built-By` and the `iadd` opener. | #1405's build, which changes the written spellings and leaves the readers as H1 states them |

## What the daemon could do beyond the issue

- `inside the scope, cheap`: the notice of a fence like a block names both openers, so a person who writes `AICD` in capitals, or a word after the opener, is told at the line why the block was not read. *Scope* item 4 holds it.
- `beyond the scope`: the daemon knows each connected repository's workflow and the release of Owlery it names, and each pane's plugin and its release. It could name a repository where a pane's plugin writes a spelling that the repository's check does not read yet, such as a plugin that writes `AICD-Routing:` against a check of a release before this work. A draft for the orchestrator stands in the follow-ups of this work item.
- `beyond the scope`, for #1405 to weigh: before the daemon writes the AICD spellings into a connected repository, it could read whether that repository's workflow names a release that reads them, and move the workflow first where it does not (G7).

## Rule changes

- change
  file: docs/iadd.md
  section: The record blocks
  from: a fenced block opened by a line of three backticks and `iadd` alone, outside every other fence.
  to: a fenced block opened by a line of three backticks and `iadd` alone, or of three backticks and `aicd` alone, outside every other fence. `aicd` spells the method's new name, AICD: every reader of a block takes the two openers alike, and Owlery writes `iadd`.
- change
  file: docs/iadd.ko.md
  section: 기록의 블록
  from: 다른 모든 fence 바깥에서, 백틱 세 개와 `iadd`만 있는 줄로 여는 fenced block입니다.
  to: 다른 모든 fence 바깥에서, 백틱 세 개와 `iadd`만 있는 줄이나 백틱 세 개와 `aicd`만 있는 줄로 여는 fenced block입니다. `aicd`는 방법론의 새 이름 AICD의 철자입니다. 블록을 읽는 쪽은 모두 두 여는 줄을 똑같이 읽고, Owlery는 `iadd`를 씁니다.
- add
  file: docs/iadd.md
  section: The trailers
  to: - A commit written under the method's new name, AICD, carries `AICD-Routing:` or `AICD-Built-By:`. The check and the daemon read `AICD-Routing:` beside `IADD-Routing:` and `Seal-Routing:`, the daemon reads `AICD-Built-By:` beside `IADD-Built-By:` and `Seal-Built-By:`, and Owlery writes neither AICD key. Each reader spells the keys it takes apart from the key Owlery writes, so a change of the written key leaves every key readable.
    check: apps/desktop/test/pr-check-records.test.ts apps/desktop/test/stage-records.test.ts apps/desktop/test/daemon-reads-records.test.ts
- add
  file: docs/iadd.ko.md
  section: trailer
  to: - 방법론의 새 이름 AICD로 쓴 커밋에는 `AICD-Routing:`이나 `AICD-Built-By:`가 있습니다. 검사와 데몬은 `IADD-Routing:`, `Seal-Routing:` 옆에서 `AICD-Routing:`도 읽고, 데몬은 `IADD-Built-By:`, `Seal-Built-By:` 옆에서 `AICD-Built-By:`도 읽으며, Owlery는 AICD의 키를 둘 다 쓰지 않습니다. 읽는 쪽은 저마다 읽는 키를 Owlery가 쓰는 키와 따로 적으므로, 쓰는 키를 바꿔도 모든 키를 계속 읽습니다.
    check: apps/desktop/test/pr-check-records.test.ts apps/desktop/test/stage-records.test.ts apps/desktop/test/daemon-reads-records.test.ts
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: which the commit that records the phase or the pass carries in its `IADD-Built-By` trailer, and a commit written before the rename to IADD carries in `Seal-Built-By`, which Owlery reads too.
  to: which the commit that records the phase or the pass carries in its `IADD-Built-By` trailer, a commit written before the rename to IADD carries in `Seal-Built-By`, and a commit written under the method's new name, AICD, carries in `AICD-Built-By`. Owlery reads all three.
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: 그 id는 그 페이즈나 그 단계를 기록하는 커밋의 `IADD-Built-By` 트레일러에 있습니다. IADD로 이름을 바꾸기 전에 쓴 커밋에서는 `Seal-Built-By`에 있고, Owlery는 그것도 읽습니다.
  to: 그 id는 그 페이즈나 그 단계를 기록하는 커밋의 `IADD-Built-By` 트레일러에 있습니다. IADD로 이름을 바꾸기 전에 쓴 커밋에서는 `Seal-Built-By`에, 방법론의 새 이름 AICD로 쓴 커밋에서는 `AICD-Built-By`에 있고, Owlery는 셋을 모두 읽습니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: carries an `IADD-Routing:` or `Seal-Routing:` trailer naming another work item
  to: carries an `IADD-Routing:`, `AICD-Routing:` or `Seal-Routing:` trailer naming another work item
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: `IADD-Routing:`이나 `Seal-Routing:` 트레일러로 말하는
  to: `IADD-Routing:`, `AICD-Routing:`, `Seal-Routing:` 중 하나의 트레일러로 말하는

## Removes

- nothing
  why: The work widens what each reader takes and keeps every spelling it read, so it takes nothing out of the tree. No case is removed or narrowed: the two cases that pin the notice of a fence like a block (G4) change its text and keep what they assert.

Framed 2026-12-17 by framer, before the build.
