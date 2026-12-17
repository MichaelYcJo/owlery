# Review round 1: 1797491845-the-method-is-renamed-aicd

```iadd
target: 6b978cab4 against origin/release/v0.10.1
```

This is the work item's first round, so it carries no fact from an earlier one. It reads phases 2 and 3, the commits `c804d0bf0`, `cebda4ce9`, `a1065b5cb`, `8f9ea3bdf` and `6b978cab4`, against the merge base `8ef368789`, which is the tip of `origin/release/v0.10.1`. Phase 1 is not built at this target, since the orchestrator ordered it after the release's other work items. The round read issue #1405 through `gh issue view`, then `routing.md`, then the diff with the code it calls. It reached its answers to stage 1 before it opened the frame, `gaps.md` and the phase records. The work item holds no `changelog.md` and no earlier round record at this target. The branch's worktree is written `<root>` below. This repository's own records and commits are written by the AgenticSeal plugin and keep the `iadd` blocks and the `IADD-Routing:` trailers, and that is no finding.

## Findings

### 1. A role or a person refused by a reader is told that a block opens with `iadd`, while Owlery now writes `aicd` and the template the refusal cites shows `aicd`

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/round-record.ts:95`, `apps/desktop/src/daemon/round-record.ts:100`, `apps/desktop/src/daemon/comment-batch.ts:372`, `apps/desktop/src/daemon/gate-failure-record.ts:49`, `apps/desktop/src/daemon/chain/judgments.ts:329`, `apps/desktop/src/daemon/chain/judgments.ts:346`, `apps/desktop/src/daemon/chain/judgments.ts:385`, `apps/desktop/src/daemon/chain/judgments.ts:437`, `apps/desktop/src/daemon/chain/settlement.ts:195`, `apps/desktop/src/daemon/record-blocks.ts:587`, `apps/desktop/src/daemon/record-blocks.ts:610`, `apps/desktop/src/daemon/record-blocks.ts:613`, `apps/desktop/src/daemon/record-blocks.ts:618`, `apps/desktop/src/daemon/record-blocks.ts:671`, `apps/desktop/src/daemon/records-migration.ts:476`, `pr-check/lib/fields.py:9`, `pr-check/lib/fields.py:79`, `pr-check/lib/fields.py:377-401`, `pr-check/skills/code-review/scripts/chain_check.py:402`, `pr-check/skills/code-review/scripts/chain_check.py:422`, `pr-check/skills/code-review/scripts/chain_check.py:2118`, `pr-check/skills/code-review/scripts/chain_check.py:2269`, `pr-check/skills/code-review/scripts/chain_check.py:2723`, `agentory/threads/1797491845-the-method-is-renamed-aicd/frame/design.md:57`
evidence: executed `git -C <root> grep -n -w iadd -- apps/desktop/src pr-check ':!apps/desktop/src/daemon/records-migration.ts'` (99 lines, read one by one for the sentences that say which opener a block takes or which one Owlery writes), `git -C <root> grep -n -F 'iadd' -- apps/desktop/test` (the cases that pin those sentences); read `apps/desktop/src/daemon/record-blocks.ts:35`, `apps/desktop/role-bundle/templates/records/sdd-round.md:3`, `apps/desktop/src/daemon/comment-batch.ts:343`, `apps/desktop/src/daemon/chain-command-stages.ts:404`
```

Why it matters: after this change Owlery writes `aicd` (`record-blocks.ts:35`), and every template, form and prompt a role answers from shows `aicd`. The readers' sentences still tell the reader what to write, and they name `iadd`. A pane's chain command prints a reader's refusal to the session that answered (`chain-command-stages.ts:404`), and the daemon's chain shows a `ChainStop` sentence to the person. Some of these sentences contradict themselves. `NO_ROUND_BLOCK` says "a round record's fields stand in `iadd` blocks ... as `templates/records/sdd-round.md` shows", and that template opens its blocks with `aicd`. `NO_BATCH_BLOCK` says "a batch's record opens with one `iadd` block", and `comment-batch.ts:343`, in the same module, writes that block as `aicd`. `chain_check.py:2118` and `:2269` say that Owlery's daemon appends an `iadd` block, which it no longer does. A session that follows such a sentence writes `iadd`. The readers take it, so nothing fails, but the record then holds the spelling S8 says no record Owlery writes holds. A person who wrote an `aicd` block with a wrong first line reads "no `iadd` block of it opens with `converging:`" and may take the opener for the fault.

The statements of the pull request check about what Owlery writes are now false as well. `fields.py:9` says "Owlery writes `iadd`". `fields.py:79` keeps `OPENER = FENCE + "iadd"` under the comment "The one opener Owlery writes", and `record-blocks.ts:3` tells its reader that the daemon's module follows that grammar. `chain_check.py:2723` names "the key Owlery writes (`IADD-Routing`)".

Is this a defect this work's *Scope* covers? It is not. `frame/design.md:57`, the first bullet under *Out*, leaves "the refusals and notices they print, and every text of `pr-check/` but the method's name and the document's path" to #1426, and the build kept them, as `gaps.md` `## Not done` says. The issue leaves this open: its step 1 is the readers and its step 2 the writers. So the frame's bullet is the ground on which the build left them. But the bullet's premise did not hold. #1426 merged before the writers moved and rightly kept `iadd` in these sentences, since `iadd` was then the spelling written. No work item now owns them. The release that carries this work is the first in which they state a spelling Owlery does not write. So the defect ships with this work whatever its *Scope* says. The orchestrator either brings the sentences in with a correction row, or files a follow-up issue and closes this finding `deferred #<issue>`.

The search on `iadd` is a sample under contract rules 12 and 19, since a sentence that states the spelling in other words escapes it. It printed the statements listed on `location:`. It also printed the readers' lists (`OPENERS_READ`, `INFOS_READ`, `OPENERS`, `INFOS`), the comments that say a reader takes both openers, and the `root: "iadd"` argument of the migration. Each of those is correct and stays. `records-migration.ts:476` rewrites "`iadd`" in a reader's refusal to "`seal`" for a record of the earlier form, so it changes with the refusals. The cases that pin the sentences change with them: `chain-orchestrator.test.ts:36`, `:48`, `:116`, `:117`, `:152`, `chain-settlement.test.ts:126-128`, `chain-judgments.test.ts:250`, `:412`, `record-blocks-text.test.ts:259`, `last-look.test.ts:42`, `prerequisites-record.test.ts:65`, `:67`, `round-record.test.ts:340`, `daemon-record-reads.test.ts:98`, `settle.test.ts:169`, `records-sent.test.ts:85`, `record-blocks.test.ts:315`, `chain-answers.test.ts:301`, `inspection-records.test.ts:190` and `pr-check-records.test.ts:135`. The snippet below covers the daemon's sentences and the check's. The cases are the fix pass's to move with them.

```text
In each sentence that tells the reader which opener a block takes, name the
opener Owlery writes and keep the earlier one as read:

apps/desktop/src/daemon/round-record.ts:95
  no round block: a round record's fields stand in `aicd` blocks (a record
  written before the rename to AICD holds `iadd` ones), its `target:` line ...
apps/desktop/src/daemon/round-record.ts:100, comment-batch.ts:372,
gate-failure-record.ts:49
  "... one `aicd` block ..." in place of "... one `iadd` block ..."
apps/desktop/src/daemon/chain/judgments.ts:329, :346, :385, :437,
chain/settlement.ts:195
  "no `aicd` block of it opens with ..." in place of "no `iadd` block ..."
apps/desktop/src/daemon/record-blocks.ts:587, :610, :613, :618, :671
  "`aicd` block" in place of "`iadd` block"; :671 keeps
  "opens with three backticks and `aicd` or `iadd` alone on the line"
apps/desktop/src/daemon/records-migration.ts:476
  refusal.why.replaceAll("`aicd`", "`seal`")

pr-check/lib/fields.py:9-10        "... and Owlery writes `aicd`."
pr-check/lib/fields.py:79          OPENER = FENCE + "aicd"
pr-check/lib/fields.py:377-401     the same words as record-blocks.ts above
pr-check/skills/code-review/scripts/chain_check.py:402, :422, :2118, :2269
                                   "`aicd` block" in place of "`iadd` block"
pr-check/skills/code-review/scripts/chain_check.py:2723
  "none taken from the key Owlery writes (`AICD-Routing`)"
```

```iadd
verdict: fixed 3af3e34a5
answer: Fixed in 224a50149 and 3af3e34a5, and the claim holds as written: the readers' refusals, notices and comments now say a block opens with `aicd` and name the AICD key, and where one names what is read it says a record written before the rename holds `iadd` blocks, which are read too. The class was listed by `git grep -n -w iadd -- apps/desktop/src pr-check` at 20b105ed3, each line it printed read for whether it states how a block opens, which opener or which trailer Owlery writes, or what a reader takes; and by `git grep -n -i -E 'IADD-(Routing|Built)|IADD Routing' -- apps/desktop/src pr-check` for the trailer statements. Moved to `aicd`: round-record.ts NO_ROUND_BLOCK (with the parenthesis that an earlier record holds `iadd` ones) and NO_FINDING_BLOCK and the header comment, comment-batch.ts NO_BATCH_BLOCK, gate-failure-record.ts NO_FAILURE_BLOCK, chain/judgments.ts four refusals, chain/settlement.ts one, record-blocks.ts UNSURE, the empty, no-kind and blank-line refusals and the near-fence refusal (which now reads "an `aicd` block opens with three backticks and `aicd` or `iadd` alone on the line"), the comments of chain/answers.ts, markdown-walk.ts, prerequisites-record.ts and routing-declaration.ts, and in pr-check/ the same refusals and docstrings of lib/fields.py, lib/blocks.py and chain_check.py (NO_ROUND_BLOCK, NO_FINDING_BLOCK, NO_RUN_BLOCK, NO_VERDICT_BLOCK, the arm list and the trailer comments, which now name `AICD-Routing` as the key Owlery writes and `IADD-Routing` as one of the earlier keys read), and fields.py `OPENER` is `aicd`. The paste-ready fix was read first and changed in two places: chain_check.py:2723's comment also said a commit written before the rename to IADD carries `Seal-Routing` and none named `IADD-Routing`, so it now names the three keys; and records-migration.ts:476 replaces `aicd` with `seal` in the refusal, as pasted, and the pasted note that a sentence of the earlier form's reader holds `iadd` or `aicd` together needs no second replace, since the near-fence sentence is a notice of the reader and never a refusal of the earlier form (a mutant that took it out survived, and the replace was removed as dead code). The readers' lists stay: OPENERS_READ, INFOS_READ, ROUTING_TRAILERS_READ, BUILT_BY_TRAILERS_READ, fields.py OPENERS, INFOS, chain_check.py TRAILERS and the `root: "iadd"` argument of records-migration.ts. Pins moved with the sentences in 19 test files, and four cases are new or tightened where no case pinned a sentence: round-record.test.ts and comment-batch.test.ts now pin the whole opening of NO_ROUND_BLOCK and NO_BATCH_BLOCK, pr-check-records.test.ts gained a case that has the check print NO_ROUND_BLOCK and NO_FINDING_BLOCK, and records-migration.test.ts a case that has a refusal of the earlier form name `seal`. Red against 20b105ed3: `agentic red --from 20b105ed3 --timeout 900 --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs <the 18 changed test files>" <the 14 changed src and pr-check paths>` printed "agentic red: red (exit 1 with the paths as 20b105ed3 holds them, exit 0 at HEAD 224a50149; 0 of 14 paths did not stand at 20b105ed3 ...)" with 24 cases failing, and the same command over records-migration.ts and test/records-migration.test.ts alone printed red for 3af3e34a5. Mutants: `agentic mutate apps/desktop/src/daemon/records-migration.ts --replace 'replaceAll("`aicd`", "`seal`")' 'replaceAll("`aicd`", "`aicd`")'` survived before the case and is red after it; fields.py `OPENER = FENCE + "aicd"` to `"iadd"` survives and is equivalent, because `assemble`, the only reader of `OPENER`, has no caller in this repository (`git grep -n -F 'assemble' -- pr-check apps/desktop/test` prints its definition and its mention in the docstring of fields.py, and no call); the proofer's mutant of `OPENERS` stays red at pr-check-records.test.ts. The evidence listing run again at 3af3e34a5, `git grep -n -w iadd -- apps/desktop/src pr-check`, now prints 71 lines, and the ones that name no document path stand, each for one reason: the readers' lists and the comments that say a reader takes both openers (record-blocks.ts, fields.py, chain_check.py TRAILERS), `root: "iadd"` of records-migration.ts and its comments about IADD's root, the NO_ROUND_BLOCK parenthesis, and the `docs/iadd.md` citations, which name the file as it stands until phase 1 moves it; `git grep -F 'iadd' -- apps/desktop/test` prints the fixtures that stand for earlier records and the cases of the readers' lists. keep-3.txt and keep-2.txt were regenerated by their searches (diff of each against its file prints nothing at e4e1df06f). This list is a sample of the class by two searches on the words `iadd` and `IADD-`: a sentence that says the same in other words escapes it, and the sentences of `scripts/gate-course.mjs` and `scripts/gate-record.mjs` (repository scripts that read a gate record, naming both openers beside one `iadd` block) and of the plugin's own role-bundle texts were not reached and stand as they were. Read of the range at e4e1df06f: `agentic range agentory/threads/1797491845-the-method-is-renamed-aicd --from 6b978cab4 --out <scratch>/fix-1/range.txt` printed `wrote: ..., 3112 lines` and `bound: 40 lines, printed hunks cut at it: 20`, and I read lines 1-123 and 284-860 (the hunks of the daemon's sources) and 3085-3112 (gaps.md and changelog.md whole), and the changed lines of the pr-check hunks through the diff of 224a50149; I did not read the context lines of the test hunks 861-2544 and of the Python hunks 2545-3084 in the file, and read the changed lines of those through `git diff -U0` instead. What the read showed false at HEAD: gaps.md `## Not done` said the readers' sentences still name `iadd`, and I rewrote that paragraph in e4e1df06f; trail/phases/phase-3.md says in its record the same of the phase's own commit and stays as it reads, since it states what phase 3 found at 8f9ea3bdf.
```

### 2. The judgment that orders phases 2 and 3 before phase 1 is no correction row, and the frame still has phase 1 run only its own search after it moves the documents the other keep files name

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1797491845-the-method-is-renamed-aicd/frame/plan.md:81`, `agentory/threads/1797491845-the-method-is-renamed-aicd/frame/plan.md:51`, `agentory/threads/1797491845-the-method-is-renamed-aicd/frame/plan.md:52`, `agentory/threads/1797491845-the-method-is-renamed-aicd/frame/plan.md:53`
evidence: executed `git -C <root> grep -c -F 'docs/iadd' -- agentory/threads/1797491845-the-method-is-renamed-aicd/frame/keep-2.txt agentory/threads/1797491845-the-method-is-renamed-aicd/frame/keep-3.txt`; read `agentory/threads/1797491845-the-method-is-renamed-aicd/frame/plan.md:40`, `:51-53`, `:81`, `agentory/threads/1797491845-the-method-is-renamed-aicd/trail/phases/phase-2.md`, *What this phase found*, second paragraph
```

Why it matters: the second row of *Judgments of the run* (`plan.md:81`) builds phases 2 and 3 before phase 1. That undoes the `chosen` row "Three phases: the name, then the trailers, then the blocks" (`plan.md:40`) and the *Stands on* cells of phases 2 and 3, which name H2, the moved documents (`plan.md:52-53`). The row does not open with `Which frame statement this corrects:`. So by `skills/implement/SKILL.md` *Document layout*, each reader still holds the frame's sentences. The build made the order real. `frame/keep-2.txt` and `frame/keep-3.txt` now name `docs/iadd.md` and `docs/iadd.ko.md`, and phase 2's record says phase 1 "changes those two paths in the file when it moves the documents". Phase 1's *Verified by* cell (`plan.md:51`) runs the name search with `keep-1.txt` alone. After phase 1 moves the documents, nothing re-runs the searches of phases 2 and 3. Their keep files would then name paths that no longer stand. The inspector reads a keep file against HEAD, and would withhold on it, or the paths would stay unchecked.

```text
A row of frame/plan.md *Judgments of the run*, in place of the second row's
Judgment cell or below it:

Which frame statement this corrects: `frame/plan.md` *Phases*, the *Stands on*
cells of phases 2 and 3 and the *Verified by* cell of phase 1, and
*Alternatives considered*, the `chosen` row of the three phases. Phases 2 and 3
stand on #1426's merge and are built before phase 1, editing `docs/iadd.md` and
`docs/iadd.ko.md` where they stand; `frame/keep-2.txt` and `frame/keep-3.txt`
name those paths. Phase 1 moves the documents with those edits, re-points the
two paths in both keep files, and its *Verified by* cell runs the searches of
phases 2 and 3 with their keep files beside its own.
```

```iadd
verdict: fixed 20b105ed3
answer: The correction row of `frame/plan.md` *Judgments of the run* that opens "Which frame statement this corrects: `frame/plan.md` *Phases*, the *Stands on* cells of phases 2 and 3" (committed in 20b105ed3) is the frame's statement of the order: phases 2 and 3 are built before phase 1, phase 1 re-points the two paths of `docs/iadd.md` and `docs/iadd.ko.md` in both keep files and runs the searches of phases 2 and 3 beside its own. The build stands as that row says; keep-2.txt and keep-3.txt still name the paths where they stand, which `git grep -c -F 'docs/iadd' -- <the two keep files>` prints, and phase 1 re-points them when it moves the documents.
```

### 3. Two open rows of `gaps.md` `## Not verified` stand under none of the four kinds an open row may stand under at the inspection

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1797491845-the-method-is-renamed-aicd/gaps.md:8`, `agentory/threads/1797491845-the-method-is-renamed-aicd/gaps.md:10`
evidence: executed `git -C <root> show origin/release/v0.10.1:apps/desktop/package.json` (prints `"version": "0.10.1"`), `git -C <root> log --oneline origin/release/v0.10.1` (holds `8ef368789`, #1426's pull request #1456); read `agentory/threads/1797491845-the-method-is-renamed-aicd/frame/plan.md:52-53`, `agentory/threads/1797491845-the-method-is-renamed-aicd/frame/design.md`, row S7, `agentory/threads/1797491845-the-method-is-renamed-aicd/frame/questions.md`
```

Why it matters: the inspector withholds on an open row except four kinds. These are a person's item that a row of `frame/questions.md` gives a person, a promise a later act first applies where the *Verified by* cell names that act, the broad run's row, and the pull request's checks row (`agents/inspector.md` step 4). Two rows stand under none of them, so each is a `withheld` reason if it stays open.

- Row 8, "A Claude Code session in such a pane ends its commits with that trailer". S7's *Verifiable how* names `pane-chain-texts.test.ts` and the check's cases, and no *Verified by* cell owes a session's run. The row gives "the orchestrator, who judges whether the row stays" and no run. A party of the run can take that run. The orchestrator can start a `claude` session in a scratch repository with the built `pane-direct-head.md` as `--append-system-prompt-file`, ask it for one commit, and read the commit's trailer.
- Row 10, `FIRST_AICD_VERSION` against the release's version and tag, given to "the orchestrator, when the release is tagged". The tag comes after this pull request merges, and phase 3's *Verified by* cell names no such act, so the row is not the later act's kind. The fact can be read now. The branch this work merges into is `release/v0.10.1`, its `apps/desktop/package.json` names `0.10.1`, and it holds #1426's readers. The workflow fetches `pr-check/` from that branch until the tag exists (`frame/design.md` G5).

Row 9, the role's records on the real path, names the orchestrator as phase 3's cell gives it. That row is no finding, since the run comes after the last round.

```text
gaps.md:10, closed on the reading above:
| closed `FIRST_AICD_VERSION` of `apps/desktop/src/daemon/chain/record-names.ts`
  is the version of the release that ships #1426's readers | `git show
  origin/release/v0.10.1:apps/desktop/package.json` at <the commit the
  orchestrator reads> printed "version": "0.10.1", and `git log --oneline
  origin/release/v0.10.1` there holds 8ef368789, #1426's pull request #1456,
  which this work merges into |

gaps.md:8: take the session's run, and close the row with the command, the
commit it ran at and the trailer the commit carried; or, where no run is taken,
the orchestrator's correction row states that S7 owes no session's run and the
row is closed on that row.
```

```iadd
verdict: fixed 20b105ed3
answer: The correction row of `frame/plan.md` *Judgments of the run* that opens "Which frame statement this corrects: S7 of `frame/design.md`" (committed in 20b105ed3) says S7 owes no run of a session, and `gaps.md` row 8 is closed on it there; row 10, `FIRST_AICD_VERSION`, was closed in the same commit from the orchestrator's read of `origin/release/v0.10.1`, which printed version 0.10.1 and #1456. `agentic unverified agentory/threads/1797491845-the-method-is-renamed-aicd/gaps.md` is the check of the rows that remain: one open row, the role's records on the real path, which the orchestrator takes.
```

## Confirmations

What matched: whether the change does what the issue asks, for the writers of step 2, read and executed. Every writer of a trailer takes `ROUTING_TRAILER` or `BUILT_BY_TRAILER`, now `AICD-Routing` and `AICD-Built-By` (`chain/record-names.ts:163`, `:169`). `git -C <root> grep -n -w -E 'ROUTING_TRAILER|BUILT_BY_TRAILER|OPENER' -- apps/desktop/src` lists each use, and each is a writer: `stage-commit.ts:87`, `stages-before-build.ts:219`, `build-stages.ts:320`, `:510`, `comment-stages.ts:137`, `gate-failure-stages.ts:252`, `route-change.ts:233`, `word-commit.ts:65`, `work-item-setting.ts:155`, `daemon-line-comments.ts:348`, `daemon-chain-run.ts:375` and `record-blocks.ts:695`. Each writer that spells an opener itself writes `aicd`, by `git -C <root> grep -n -E '[`]{3}(iadd|aicd)' -- apps/desktop/src`, which prints the writers of `judgments.ts`, `prompts.ts`, `settlement.ts`, `comment-batch.ts`, `gate-failure-stages.ts` and `record-blocks.ts:35`, beside the readers' list at `record-blocks.ts:38`. `DIRECT_SAYS` names `AICD-Routing: no work item` (`pane-chain.ts:84`). No text of the role bundle shows `iadd` as the opener to write, and none names a trailer key. The parts of the issue on the method's name, `docs/aicd.md` and the links are phase 1's, outside this target.

What matched: whether what worked before still works, read and executed. No reader's list was narrowed. `ROUTING_TRAILERS_READ`, `BUILT_BY_TRAILERS_READ`, `OPENERS_READ` and `INFOS_READ` hold the lists #1426 gave them, and the diff changes no file under `pr-check/` (`git -C <root> diff --stat origin/release/v0.10.1 HEAD -- pr-check` prints nothing). No reader takes a key or an opener from a writer's constant, by the listing of uses above. The migration's `fencesMoved` changes only the opener it writes, and its handling of a stray `iadd` or `aicd` fence is as at the base (`records-migration.ts:197-205`). A repository whose workflow fetches a check older than `0.10.1` fails the pull requests of the records this build writes until the person moves the check, and the dialog now says so (`records-place.ts:590`, `renderer/view/records.ts:190`). The frame chose that outcome on its `chosen` row of the writers' release. The sentence's claim holds against the check of `v0.10.0`, read with `git -C <root> show v0.10.0:pr-check/lib/fields.py` and `git -C <root> show v0.10.0:pr-check/skills/code-review/scripts/chain_check.py`. That check reads neither `aicd` nor `AICD-Routing`, so it finds no round block and no verdict block in records this build writes.

What matched: whether the tests protect the change, executed and read. The cases pin the written spellings as literals and not through the constants. The build's mutation runs broke the written keys, the readers' lists of keys, the direct route's words, `OPENER`, the migration's written opener, `readsAicd`, `FIRST_AICD_VERSION` and the dialog's sentence, and a case failed on each (`trail/phases/phase-2.md`, `trail/phases/phase-3.md`, read as claims). The one seam no claim held is the pull request check's reading of the opener the chain command now writes. The round broke it, and a case failed (`## Probes`). The trailer's side of that seam changes no exit for the work item's own commits: an unread trailer leaves a commit unjudged, and the declaration is read by the branch. #1426's case `pr-check-records.test.ts:89` holds that the check reads `AICD-Routing`, and it would fail on that break.

What matched: the crafter's labels are honest. Neither phase record calls the suite passed. Each reports the set `tests-reading.mjs` printed and names the one failure in it with the run that passed the file alone. The broad gate is the orchestrator's.

What matched: the keep files hold at this target. `git -C <root> grep --no-color --no-line-number -P 'IADD-(Routing|Built-By)' -- . ':!agentory/threads/' ':!apps/desktop/test/' | LC_ALL=C sort | diff - <keep-2.txt>` and the search of phase 3 with `keep-3.txt` each printed nothing, where `<keep-2.txt>` is `agentory/threads/1797491845-the-method-is-renamed-aicd/frame/keep-2.txt`. Each kept line is of a kind *The lines the searches keep* lists. The build's two readings that its record names are a reader's statement of the openers it takes: the `root: "iadd"` lines of `records-migration.ts` and the comment of `record-blocks.ts`. Both stand.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.1` printed one line: no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines. It names no file to judge.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.1` printed six lines. This change touches each case they name by its spelling alone, and each pair stood at the merge base.
- `paired` `chain-command-stages.test.ts:822` and `daemon-creation-issues.test.ts:198` stand. One holds the route's judgment that a pane's chain command composes, and the other holds the one a creation from an issue composes in the daemon. These are two entry points that build the prompt apart.
- `paired` `daemon-repositories-records-place.test.ts:209` and `:250` stand. One holds a work item whose records git could not read, and the other one whose head the daemon holds no reading of. These are two sentences from two causes.
- `paired` `records-place-workflow.test.ts:88` and `:105` stand. One holds `Accepted inspectors` and the other `Hotfix prefix`, two keys with two first versions.
- `paired` `chain-command-stages.test.ts:467` and `chain-gate.test.ts:479` stand. One holds the gate's notes through the chain command, and the other through the daemon's chain.
- `paired` `inspection-records.test.ts:49` and `:315` stand. One holds `gateText` refusing a gate record, and the other `inspectionText` refusing an inspection.
- `unreached` `chain-roles.ts:50` `findingSection` stands. Its `export` stood at the merge base, no other file imports it, and `roundRecord` in the same file reads it. The change only moved its opener to `aicd`.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Phase 1, the method's name in every text a person reads, the move of `docs/iadd.md` to `docs/aicd.md` and the links: not built at this target, by the second row of *Judgments of the run*. | `agentory/threads/1797491845-the-method-is-renamed-aicd/frame/plan.md:51` | the orchestrator, through the round after phase 1 |
| The role's records on the real path: a proofer's round record and an inspector's section written from the bundle, committed by the chain command and read by the check at this branch. | `agentory/threads/1797491845-the-method-is-renamed-aicd/gaps.md:9` | the orchestrator |
| The broad gate, the suite labelled `unverified`. | `agentory/config.json` `Broad gate` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `agentic mutate pr-check/lib/fields.py --replace 'OPENERS = (FENCE + "iadd", FENCE + "aicd")' 'OPENERS = (FENCE + "iadd",)' --tests "node scripts/test-in-electron.mjs test/pr-check-records.test.ts -t 'cleared through the chain command' --bail 1" --cwd apps/desktop --timeout 900` | red: `passes, as a ready pull request, a branch a pane's session cleared through the chain command, with the body the command composes and with none` failed at `pr-check-records.test.ts:461` on the check's refusal of `inspection.md`; the file was restored, and `git -C <root> status --porcelain` printed nothing after |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.1` | exit 0, one line: no file grew past the guide |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.1` | exit 0, six lines, judged under `## Confirmations` |
| The searches of phases 2 and 3, each diffed with its keep file | each `diff` printed nothing |
