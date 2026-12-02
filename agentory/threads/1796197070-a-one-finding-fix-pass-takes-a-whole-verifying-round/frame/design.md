# Design: a small last fix pass is confirmed by the inspection, not by a verifying round (#544)

## Grounding

The tree as read at `c20dce3a`, which is `release/v0.3.3` at `e57c5483` with this work item's `routing.md` on it, and #579's frame as `origin/fix/579-the-check-refuses-an-inspection-that-confirms-a-small-fix-pass` holds it at `31470b44` (its frame commit `e9ba6ee7` and the orchestrator's reading after it).

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Code runs the order, the orchestrator judges* | The order is code that reads the committed records. The paragraph on the daemon's rounds says a later round reads every commit of a fix pass, and the paragraph on the gate and the inspection says a commit outside the records owes a round first. This work changes both sentences (`## Rule changes`) and the order that holds them (*Scope* item 2). |
| `docs/architecture.md` *Records are committed to the repository* | The paragraph on the inspection record lists the lines of a verdict block and who writes each, and #579's operation on the paragraph after it names the confirmation as a fact the check reads and the daemon does not. Both change (`## Rule changes`). |
| `docs/iadd.md` *The inspection and its check*, as #579's `## Rule changes` adds to it | #579 states the counted bound there, and says the daemon does not take the confirmation and why. This work rewrites those two sentences (`## Rule changes`), and its order holds the bound #579 states there (H1, H2). |
| `docs/iadd.md` *The three states, as Owlery reads them* | In the daemon an inspection is lapsed where the chain owes a step at the head. The window's state follows the order, so it changes with H2 and needs no rule of its own. |
| `docs/architecture.md` *Overall layout* | A new subject goes into a module of its own, and a file under `apps/desktop/src` or `apps/desktop/test` stays under 1,000 lines, aiming at about 500 (*Scope* items 1 and 9). |
| `docs/testing.md` *The runs of a work item* | A phase runs the files it changed and the files that read them, each with its suite's command, the built-app files once where it changed what the app is built from, and the typecheck once. The phases' *Verified by* cells name those commands. |
| `CLAUDE.md` *Framing and research* | The section *What the daemon could do beyond the issue* below. |

The policy root is `docs/`, with no `docs/README.md` index (executed: `ls docs`). This work item's subject is the code, so each rule it changes is an operation of `## Rule changes`, with one on each Korean edition, and the build edits no document of `docs/`. No `agentory/follow-up.md` stands (executed: `ls agentory`).

**`## Rule changes` reads and places after #579's (executed).** A probe (`<scratchpad>/1796197070-a-one-finding-fix-pass-takes-a-whole-verifying-round/frame/test_tmp_rule_changes.py`, `python3 -B -I`) ran AgenticSeal 0.47.1's `skills/settle/scripts/rule_changes.py` `parse` over #579's design at `31470b44` and over this one, and `apply_op` for each operation, #579's first, on the documents of a clone at `c20dce3a`. #579's eight and this design's fourteen operations parse with no error and nothing unread, and each is placed.

**The facts the plan stands on.**

- **The order owes a verifying round after every fix pass (read).** `apps/desktop/src/daemon/chain/step.ts`, the order, owes a round wherever the last round record holds a `fixed` or `rejected` finding, records-only fixes included, or a commit of the branch's own after its target changed a path outside the work item's directory. The issue's coordinate `chain.ts#gateBefore` names no file of the tree: in `step.ts` the gate before a fix pass decides only the judgments that precede the pass, and the verifying round is owed by the order. So this work changes the order and leaves the gate before a fix pass as it stands.
- **One order serves the daemon, the pane and the window (read).** `apps/desktop/src/daemon/chain-command-stages.ts` reads the same order, hands the same inspection prompt and writes the verdict through the same reader as the daemon (`apps/desktop/src/daemon/stage-records.ts`), and `apps/desktop/src/daemon/inspection-state.ts` says an inspection holds where the order owes nothing more at the head. A change to the order and the inspection stage reaches all three.
- **The inspector's block holds two lines today (read).** The inspection prompt in `apps/desktop/src/daemon/chain/prompts.ts` says the verdict block holds the target line and one `Verdict:` line "and no other line". The reader of an inspector's answer in `apps/desktop/src/daemon/inspection-records.ts` refuses a section with no verdict block, two, a target line other than the prompt's, and a line Owlery writes. The daemon's six lines are inserted before the block's closing fence, so a `confirms:` line the inspector wrote before `Verdict:` keeps its place (#579's *Grounding*, read again here).
- **#579 takes the grammar and the check's rule, and nothing of the daemon's order (read).** #579's H1 makes both readers take a verdict block's `confirms:` lines; its H2 is the count of `Small change`; its H3 is the check's records arm, which owes a `confirms:` line for each `fixed` finding of the last record that is no records-only fix where the commits after that record are small. Its *Scope* keeps the daemon's chain owing a verifying round and leaves it to this work. #579's branch holds its frame alone (executed: `git log origin/fix/579-…` lists `31470b44`, `e9ba6ee7` and `624d32a9` above `e57c5483`), so `pr-check/lib/small_change.py` stands in no tree yet. Its source is AgenticSeal 0.47.1's `lib/small_change.py` (read, in the installed plugin).
- **#55's two fix passes the issue names were small by that count (executed).** On a `git clone --no-local` of this repository at `c20dce3a`, a probe (`<scratchpad>/1796197070-a-one-finding-fix-pass-takes-a-whole-verifying-round/frame/test_tmp_small.py`, run with `python3 -B -I`) ran AgenticSeal 0.47.1's `lib/small_change.py#read` for the work item `agentory/threads/1795924378-the-daemon-runs-design-and-implementation-before-review` against the base `0c559d50`. At `b03d2031`, after round 3's target `b97024ca`: one file, `apps/desktop/src/daemon/daemon.ts`, 30 lines, small. At `507af044`, after round 4's target `b03d2031`: the same file, 10 lines, small. Under H2 neither pass would have owed its verifying round.
- **The daemon reads the check's grammar through a twin with a parity case (read).** `apps/desktop/test/record-blocks.test.ts` hands one set of fixtures to the daemon's reader and to `pr-check/lib/fields.py`, run with `python3`, and compares what each returns. The count is a second such pair (*Scope* item 1).
- **The daemon reads no records-only fix today (read).** No unit under `apps/desktop/src` tells a `fixed` finding located in the work item's records alone from another. `apps/desktop/src/daemon/chain/answers.ts` already reads each finding's `location:` lines and the paths a `fixed` commit changed, to hold each `fixed` close.
- **The suite's fake fix pass is small by count (read).** `apps/desktop/test/chain-roles.ts` has the fake crafter end the one line of `feature.txt` at the repository's top: one file, two lines, which no default `tests` glob matches. So every chain case whose fake fix pass is followed by round 2 today reaches the gate and the inspection instead under H2, unless its world is over the bound (*Scope* item 6). The test files that use the fake fix pass include `chain-gate`, `chain-handover`, `chain-handover-cut`, `chain-handover-pane`, `chain-judgments`, `chain-pull-request` and `chain-start` (executed, `git grep -l`, a sample).
- **A verifying round reviews a fix's new code as code (read).** `apps/desktop/role-bundle/agents/proofer.md` *A verifying round answers the closed findings*: "A new unit in the fix diff has been reviewed by nobody, so review it as code." The inspector checks claims by reading and does not re-judge the code's quality (`apps/desktop/role-bundle/agents/inspector.md` *Never*). So a pass over the bound keeps its round (`frame/plan.md` *Alternatives considered*).
- **#536's frame leaves this frame a decision (read, `origin/fix/536-a-merge-of-the-release-branch-lapses-every-inspection` at `4889cda4`).** Its H3 owes a verifying round where a merge after the last round's target has a resolution a party wrote that changed a path outside the work item's directory, and names "#544's frame, which decides when an inspection stands in for a verifying round" as its reader. H2 below decides it.
- **File sizes (executed, `wc -l` at `c20dce3a`).** Files this work changes: `apps/desktop/src/daemon/chain/step.ts` 393, `chain/standing.ts` 288, `chain/prompts.ts` 411, `inspection-records.ts` 270, `stage-records.ts` 185, `inspection-state.ts` 178; `apps/desktop/test/chain.test.ts` 424, `chain-inspection.test.ts` 532, `inspection-records.test.ts` 256, `chain-prompts.test.ts` 359, `chain-command-stages.test.ts` 634, `pr-check.test.ts` 492, `chain-roles.ts` 421, `chain-judgments.test.ts` 574. Past 700, and touched only where a world is kept over the bound: `apps/desktop/test/chain-start.test.ts` 738 and `apps/desktop/test/chain-pull-request.test.ts` 796. `apps/desktop/src/daemon/records-place.ts`, which reads other keys of `config.json`, stands at 741. The limit is `scripts/file-sizes.mjs`'s 1,000 lines, held by `apps/desktop/test/file-sizes.test.ts`.

**Places that state what this work changes (executed, `git grep -n -i` at `c20dce3a` outside `agentory/threads/`, a sample).** The searches were `verifying round`, `owes a round`, `round first`, `no other line`, ``one `Verdict:` line`` and `An inspector's block holds none`. Each place the work changes is a *Scope* item or an operation of `## Rule changes`:

| Place | Where it goes |
|---|---|
| `docs/architecture.md` *Code runs the order, the orchestrator judges* and *Records are committed to the repository*, `docs/iadd.md` *The inspection and its check* as #579 leaves it, and their Korean editions | `## Rule changes` |
| The comments and docstrings of `apps/desktop/src/daemon/chain/step.ts`, `chain/prompts.ts` and `inspection-records.ts` that state the round owed after a fix pass or the inspector's two lines | *Scope* items 2 and 3 |
| `apps/desktop/role-bundle/agents/inspector.md` step 2's bullet on a `fixed` finding "read by no round" and step 4's block, `apps/desktop/role-bundle/docs/forms/the-inspection.md` *The inspection*, and the row *No fix that no round reads* of `apps/desktop/role-bundle/skills/core/SKILL.md` | *Scope* item 4 |
| `apps/desktop/test/chain-prompts.test.ts` and `apps/desktop/test/role-bundle-review.test.ts`, which pin the prompt's and the definition's sentence | *Scope* items 3 and 4 |
| `apps/desktop/test/chain.test.ts`, the case "is a verifying round on the commits after the last target where the last record holds a fixed or a rejected finding…", and the chain cases a fake fix pass reaches | *Scope* items 2 and 6 |

These hold as they stand: `apps/desktop/role-bundle/agents/proofer.md` and `docs/forms/the-round-record.md`, which state what a verifying round does where one runs; `apps/desktop/role-bundle/agents/orchestrator.md`, whose verifying round is a signal of convergence where one runs; `docs/iadd.md` *The record blocks*, which #579 changes for the grammar; `README.md` *The inspection check on GitHub*, since the check gains no title.

## Scope

In:

1. **The count has a module of its own in the daemon,** `apps/desktop/src/daemon/small-change.ts`, which reads `Small change` and counts the commits after a commit as H1 states. Its cases stand in `apps/desktop/test/small-change.test.ts`, which also hands the same repositories and keys to `pr-check/lib/small_change.py` of the tree, run with `python3`, and compares the two answers (S10).
2. **The order follows H2** in `apps/desktop/src/daemon/chain/step.ts`, with what it reads given by `apps/desktop/src/daemon/chain/standing.ts`: the count of H1 and the findings owed a confirmation. The gate before a fix pass is unchanged. The module comments that state the round owed after a fix pass state H2. Cases in `apps/desktop/test/chain.test.ts` hold each clause of H2 (S2, S3, S4, S5, S7), and the second sentence of S8; the S9 case of `apps/desktop/test/inspection-state.test.ts` holds S8's first sentence.
3. **The inspection stage follows H3**: its prompt (`apps/desktop/src/daemon/chain/prompts.ts`, through `stage-records.ts`), and the reading of the inspector's answer (`apps/desktop/src/daemon/inspection-records.ts`). Cases in `apps/desktop/test/chain-prompts.test.ts`, `inspection-records.test.ts` and `chain-inspection.test.ts` hold S1, S4, S6 and S13, and one in `chain-command-stages.test.ts` holds S12.
4. **The role bundle says what the inspector writes and what a confirmation reads.** `apps/desktop/role-bundle/agents/inspector.md`, `docs/forms/the-inspection.md` and the row *No fix that no round reads* of `skills/core/SKILL.md` state H3's block, and what the inspector reads before it confirms a close: what a verifying round reads of a close, that is the place the finding names at the audited commit against what the finding asked and the case that holds the fix, and the two judged clauses of AgenticSeal's *A small change*, that a case fails with the change taken out and that the change alters no format another program reads. A finding the inspector does not confirm is named in a `withheld` reason.
5. **The window follows the order** (`apps/desktop/src/daemon/inspection-state.ts`): it reads a confirmed small pass as cleared and an unconfirmed one as lapsed, owing the verifying round. A case in `apps/desktop/test/inspection-state.test.ts` holds S9.
6. **The suite's fake roles follow H3**: the fake inspector confirms each finding its prompt names, and each existing chain case whose fact is a verifying round after a fix pass keeps that round with a pass over the bound (`frame/plan.md` *Alternatives considered*).
7. **The check accepts the daemon's records** (S11): cases in `apps/desktop/test/pr-check.test.ts` run the daemon's chain on the fake adapter and the check of the tree on what it left, for a pass under the bound and one over it. The #127 case's flow follows H2.
8. **Rule changes** to `docs/architecture.md` and `docs/iadd.md`, with their Korean editions (`## Rule changes`), and `changelog.md` naming the change under `### Changed`.
9. **No new case goes into a test file past 700 lines**, `apps/desktop/test/chain-start.test.ts` and `apps/desktop/test/chain-pull-request.test.ts` among them, and `apps/desktop/src/daemon/records-place.ts` does not grow: the key is read in the module of *Scope* item 1.

Out, each with why:

- **The check's code.** `pr-check/` takes the grammar, the count and the records arm in #579 (H1 to H3 of its frame), which this work's order matches. This work changes no file under `pr-check/`.
- **The daemon's reader of the verdict grammar.** #579's *Scope* item 2 makes `apps/desktop/src/daemon/record-blocks.ts` take `confirms:`.
- **A bound stricter than the check's**, such as the issue's example of one finding with no fold of the frame. `frame/plan.md` *Alternatives considered* weighs it and drops it.
- **Going on to the verifying round in the run that wrote a `withheld` verdict.** A `withheld` verdict stops the chain as `docs/architecture.md` states, and #538 reworks the chain's stops. The next start owes the round (H2).
- **The gate before a fix pass, its judgments and its ceilings.** #538's issue changes them.
- **The verifying round's prompt over a merge.** #536's H4.
- **The version and the workflow's pin.** #579 carries the release's move.
- **A further split of the item.** The release's brief splits an item that spans the daemon's chain end to end. This one changes one condition of the order and the stage it hands to, the inspection, and leaves the frame, the build, the round, the fix pass, the gate and the pull request stages as they are, in two phases, growing no file past 700 lines. The check's half of the issue was already split off as #579.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 A small pass is confirmed | Given a work item whose round 1 left one finding that the fix pass closed `fixed` with one commit changing one file outside the records and the tests in fewer than 50 lines, when the daemon's chain goes on, then it runs the gate and the inspection with no round 2; the inspection's prompt names `round-1#1`; the inspector's `cleared` verdict with `confirms: round-1#1` is written with the daemon's six lines below it; and the chain rests with the inspection cleared. | A case of `apps/desktop/test/chain-inspection.test.ts`; the run on the real path of phase 2. |
| S2 Over the bound | The same work item whose commits after round 1's target change two files outside the records and the tests, or 50 lines or more, or a binary file, or whose `Small change` key does not read, owes round 2 on the commits after round 1's target, as today. | Cases of `apps/desktop/test/chain.test.ts`. |
| S3 A rejected close | A last record that holds a `rejected` finding owes the verifying round whatever the count. | A case of `apps/desktop/test/chain.test.ts`. |
| S4 A reopened finding | Given S1, when the inspector does not confirm `round-1#1` and answers `withheld` with a reason naming it, then the verdict is written, the chain stops with the reason as at any `withheld` verdict, and the next start owes round 2 on the commits after round 1's target, whose record answers the finding as a verifying round answers every close. A `withheld` verdict that confirms each owed finding owes the inspection again at the next start, as today. | Cases of `apps/desktop/test/chain.test.ts` and `apps/desktop/test/chain-inspection.test.ts`. |
| S5 A records-only fix | A last record whose `fixed` finding is located in the work item's records alone, fixed by a commit that changed them alone, owes no verifying round and no confirmation; a `confirms:` line naming it is taken. Where the same record also holds a code fix under the bound, only the code fix is owed a line. | Cases of `apps/desktop/test/chain.test.ts` and `apps/desktop/test/inspection-records.test.ts`. |
| S6 An answer the daemon does not write | An inspector's answer whose verdict reads `cleared` and leaves a finding owed a confirmation unconfirmed, or whose `confirms:` line names no finding of the last record closed `fixed`, is not written, and the stage stops with a sentence naming the finding or the line. A `withheld` or `undecided` answer may confirm some owed findings and not others. | Cases of `apps/desktop/test/inspection-records.test.ts` and `apps/desktop/test/chain-inspection.test.ts`. |
| S7 A commit no finding names | After a last record with no `fixed` and no `rejected` finding, such as a person's fix after a `withheld` verdict or a fix pass that takes in a reversal alone, commits outside the records that are small by count owe the gate and the inspection and no round; commits over the bound owe the round. | Cases of `apps/desktop/test/chain.test.ts`. |
| S8 Merges | A merge of the base after the last round's target is left out of the count. A merge whose resolution a party wrote, as #536's H3 reads one, owes the verifying round whatever the count, and a cleared verdict that confirmed a small pass before it does not stand in the round's place. | The first sentence: the S9 case of `apps/desktop/test/inspection-state.test.ts`. The second and the third: the case of `apps/desktop/test/chain.test.ts` whose title says a merge's resolution after the last target owes the verifying round though the commits after it are small by count. |
| S9 The window | A work item whose newest verdict confirms each owed finding of a small last pass reads cleared, whoever wrote the records, a pane's AgenticSeal session among them; one whose verdict on the inspected commit leaves an owed finding unconfirmed reads lapsed, saying the verifying round is owed. | A case of `apps/desktop/test/inspection-state.test.ts`. |
| S10 One count | For each repository history and `Small change` key a case gives, the daemon's count gives the answer `pr-check/lib/small_change.py` gives: small or not, the counted paths and the lines, or no count. | The parity case of `apps/desktop/test/small-change.test.ts`; the run on the real path of phase 1. |
| S11 The check takes the daemon's records | A branch the daemon's chain left after a confirmed small pass passes the check of the tree as a ready pull request; a branch whose pass was over the bound passes it after its round 2. | Cases of `apps/desktop/test/pr-check.test.ts`, running `pr-check/skills/code-review/scripts/chain_check.py` of the tree. |
| S12 The pane | In a pane, `owed` prints `inspection` after a small pass, the prompt it writes names the owed findings, and `inspect` writes a verdict that confirms them. | A case of `apps/desktop/test/chain-command-stages.test.ts`; the run on the real path of phase 2. |
| S13 A later inspection | Where a commit after a cleared inspection lapses it and the last record is unchanged, the next inspection's prompt names the owed findings again, and its verdict confirms them again, since the check reads the newest block. | A case of `apps/desktop/test/chain-inspection.test.ts`. |
| S14 Interruption | A chain cut after the fix pass, or during the inspection, goes on at its next start from the records alone: the count and the verdicts give the same step. | Read: the order reads values alone (`apps/desktop/src/daemon/chain/step.ts`). |
| S15 Older builds | A daemon or a chain command of a build before #579 reads a `confirms:` line as a refused record, and one of #579's build without this work shows the inspection lapsed, owing the round. | Read; `frame/plan.md` *Operational impact*. |
| S16 A route with no inspection | Given a route whose `Inspection` is `none`, as the review alone is, when the last record holds a `fixed` finding, whether a code fix under the bound or a records-only fix, or a commit outside the work item's directory follows its target under the bound, then the verifying round is owed, as on the base, and the chain does not end `reviewed` with a fix no round read. | Cases of `apps/desktop/test/chain.test.ts`. |
| S17 After a settlement | Given #538's settlement after a round, a pass small by count on the findings left to fix owes the gate and the inspection and no round, a pass over the bound owes the round, a finding the settlement deferred is owed no confirmation, and the settlement's commit owes no round of its own. | Cases of `apps/desktop/test/chain.test.ts`: the deferral and the settlement's commit stand in its settlement cases; none yet holds the small pass and the pass over the bound after a settlement. |
| S18 An undecided verdict past the ceiling of rulings | The ruling is owed before the confirmations; the inspection's prompt then names the owed findings and offers `cleared` and `withheld` alone. | Cases of `apps/desktop/test/chain.test.ts` (the ruling first) and `apps/desktop/test/chain-prompts.test.ts`; none yet holds the prompt with an owed finding and a carried question together. |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The daemon's count is #579's H2, exactly.** The key `Small change` of the records root's `config.json` as the branch's head holds it, with the grammar, the defaults, the unreadable cases and the notice of #579's H2; the commits the head holds that neither the last round record's `target:` commit nor the base the chain reads the branch against holds, merge commits left out; the paths and lines of each commit with no rename followed, the work item's directory and each `tests` glob, read by git under its `glob` magic, left out; and the answer: small where the counted paths number one or none, their added and deleted lines are fewer than `lines`, and git counted the lines of each; not small, with no count, where the key does not read or git does not list the commits; not small where git counted no lines of a counted path. | Phase 2's order; the parity case against `pr-check/lib/small_change.py`; a person who sets the key, which both programs read alike. |
| H2 | **When the order owes a verifying round.** Where the route takes rounds and an inspection, a round record stands, every finding of the last record is closed and no decision stands reversed, a verifying round on the commits after the last record's target is owed: where the last record holds a `rejected` finding; where a merge after that target owes one by #536's H3, whatever the count, a cleared verdict that confirmed a small pass before it not standing in the round's place; where the last record holds a `fixed` finding, or a commit of the branch's own after that target changed a path outside the work item's directory, and the commits after that target are not small by H1; and where the newest verdict block of `inspection.md` that names the commit the inspection is owed on, or a cleared commit whose inspection the head keeps, reads `cleared` or `withheld` and holds no `confirms:` line for a finding owed one. Otherwise no round is owed. **Where the route takes rounds and no inspection**, as the review alone is (`docs/iadd.md` *A work item's route*), no inspector reads a fix pass, so a verifying round is owed where the last record holds a `fixed` or `rejected` finding, records-only fixes among them, or a commit of the branch's own after its target changed a path outside the work item's directory, whatever the count. The steps from the gate on follow as today, with this one reading, which holds after any such commit and not only after a fix pass: the broad gate is owed where a commit of the branch's own after the gate's commit changed a path of the gate's input, even where a later commit took that change back, as the check's gate arm reads it. **The findings owed a confirmation** are each finding of the last record closed `fixed`, except a records-only fix: one whose every `location:` path lies under the work item's directory and whose `fixed` commit changed paths there alone, as #579's H3 reads one, and none closed `deferred decision <id>`, as #538's settlement closes one. **After #538's settlement** H2 holds as after any round: a fix pass small by the count owes the gate and the inspection and no round; a pass over the bound owes the round, which counts toward #538's ceiling of rounds; the settlement's `reject` closes a finding `rejected`, which owes the round whatever the count; and the settlement's commit lies in the work item's directory, so it adds nothing to the count and owes no round of its own. **At an `undecided` verdict** #538's ruling is owed before the confirmations are read; past the ceiling of rulings the inspection's prompt names the findings owed a `confirms:` line and offers `cleared` and `withheld` alone. **A cleared verdict the head keeps** is read against what follows the cleared commit, the confirmations included, so it confirms only where no merge that cannot be read follows it (#536's H2), at a cleared head as at any other. | The daemon's chain and the chain command in a pane; the window's inspection state; #579's H3, which owes the same in the check; #536, whose H3 this row keeps. |
| H3 | **The inspection stage where a confirmation is owed.** The prompt names each finding owed a confirmation as `round-<N>#<n>`, in #579's H1 spelling, and says that the verdict block holds, between `target:` and `Verdict:`, a line `confirms: round-<N>#<n>` for each finding the inspector confirmed, and that a finding it does not confirm is named in a `withheld` reason. Where none is owed, the prompt names none and the block holds what it holds today. The daemon writes the section only where, beside what it holds today, each `confirms:` line names a finding of the last record closed `fixed`, and a `cleared` verdict confirms each finding owed a confirmation. Otherwise nothing is written and the stage stops naming the finding or the line. | The inspector, as a role session of the daemon and as a pane's subagent; the chain command's `inspect`; the check, which reads the lines (#579's H1 and H3). |

## Rule changes

- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: A round that leaves a finding is followed by a crafter's fix pass, and a later round reads every commit of the pass.
  to: A round that leaves a finding is followed by a crafter's fix pass, and a later round reads every commit of the pass, unless the route takes an inspection, the commits after the round are small by the count of `Small change` and no finding of its record stands `rejected`: the inspection then confirms each close of the pass in that round's place ([docs/iadd.md *The inspection and its check*](iadd.md#the-inspection-and-its-check)).
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 지적을 남긴 회차 뒤에는 crafter의 수정 단계가 오고, 그 단계의 모든 커밋은 뒤의 회차가 읽습니다.
  to: 지적을 남긴 회차 뒤에는 crafter의 수정 단계가 오고, 그 단계의 모든 커밋은 뒤의 회차가 읽습니다. 다만 경로가 검수를 받고, 그 회차 뒤의 커밋이 `Small change`의 셈으로 작고 그 기록에 `rejected`로 닫힌 지적이 없으면, 그 회차 대신 검수가 수정 단계의 닫힘을 하나하나 확인합니다([docs/iadd.ko.md *검수와 그 검사*](iadd.ko.md#검수와-그-검사)).
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: A commit of the branch's own that changes a path outside the work item's records owes a round first.
  to: A commit of the branch's own that changes a path outside the work item's records owes a round first, unless the route takes an inspection, the commits after the last round are small by that count and its record holds no `rejected` finding.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 브랜치 자신의 커밋이 작업의 기록 밖을 바꿨으면 그 앞에 회차가 먼저 와야 합니다.
  to: 브랜치 자신의 커밋이 작업의 기록 밖을 바꿨으면 그 앞에 회차가 먼저 와야 합니다. 다만 경로가 검수를 받고, 마지막 회차 뒤의 커밋이 그 셈으로 작고 그 기록에 `rejected`로 닫힌 지적이 없으면 회차는 오지 않습니다.
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: The block holds the inspected commit and its base, the verdict,
  to: The block holds the inspected commit and its base, each finding of the last round record whose close the inspector confirmed in place of a verifying round, the verdict,
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: 블록에는 검수한 커밋과 그 기준, 판정,
  to: 블록에는 검수한 커밋과 그 기준, 검수자가 검증 회차 대신 그 닫힘을 확인한 마지막 회차 기록의 지적, 판정,
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: Owlery writes the lines on who built, who inspected and what produced the inspection, and the inspector writes the verdict.
  to: Owlery writes the lines on who built, who inspected and what produced the inspection, and the inspector writes its confirmations and the verdict.
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: 누가 만들었고 누가 검수했고 무엇이 검수를 냈는지를 적는 줄은 Owlery가 쓰고, 판정은 검수자가 씁니다.
  to: 누가 만들었고 누가 검수했고 무엇이 검수를 냈는지를 적는 줄은 Owlery가 쓰고, 확인과 판정은 검수자가 씁니다.
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: the daemon reads `decisions.md` and the check does not, the check reads whether the inspector built the work and the daemon does not, and the check takes an inspection's `confirms:` lines in place of a verifying round after a small last fix pass and the daemon's chain does not ([docs/iadd.md *The inspection and its check*](iadd.md#the-inspection-and-its-check)).
  to: the daemon reads `decisions.md` and the check does not, and the check reads whether the inspector built the work and the daemon does not.
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: 데몬은 `decisions.md`를 읽고 검사는 읽지 않으며, 검사는 검수한 세션이 작업을 만든 세션인지 읽고 데몬은 읽지 않습니다. 또 검사는 작은 마지막 수정 패스 뒤에 검수의 `confirms:` 줄을 검증 회차 대신 받아들이고 데몬의 체인은 받아들이지 않습니다([docs/iadd.ko.md *검수와 그 검사*](iadd.ko.md#검수와-그-검사)).
  to: 데몬은 `decisions.md`를 읽고 검사는 읽지 않으며, 검사는 검수한 세션이 작업을 만든 세션인지 읽고 데몬은 읽지 않습니다.
- change
  file: docs/iadd.md
  section: The inspection and its check
  from: **The check takes a small last fix pass that the inspection confirms in place of a verifying round, and Owlery's daemon does not.**
  to: **The check and Owlery's chain take a small last fix pass that the inspection confirms in place of a verifying round.**
- change
  file: docs/iadd.ko.md
  section: 검수와 그 검사
  from: **검사는 검수가 확인한 작은 마지막 수정 패스를 검증 회차 대신 받아들이고, Owlery의 데몬은 받아들이지 않습니다.**
  to: **검사와 Owlery의 체인은 검수가 확인한 작은 마지막 수정 패스를 검증 회차 대신 받아들입니다.**
- change
  file: docs/iadd.md
  section: The inspection and its check
  from: Owlery's daemon runs a verifying round after every fix pass, whatever its size, and its inspector writes no `confirms:` line, since taking the confirmation changes the step its chain owes after a fix pass, the inspector's prompt and the reading of its answer. So where a pane's AgenticSeal session ran a work item and its inspection confirmed the last fix pass, the check clears it while the window shows its inspection lapsed, owing that verifying round.
    check: apps/desktop/test/pr-check.test.ts apps/desktop/test/record-blocks.test.ts
  to: Owlery's chain, in the daemon and in a pane, owes the same, by the same count read from the same key, and owes no confirmation of a fix located in the work item's records alone that touched them alone. The inspection's prompt names each finding owed a `confirms:` line. A `cleared` verdict confirms each, and a finding the inspector does not confirm is named in a `withheld` reason. Where the verdict on the inspected commit leaves such a finding unconfirmed, the next step is the verifying round, which answers it as it answers every close, so a reopened finding returns to the rounds and their fix passes. The window and the check then give one answer on such a work item, whoever wrote its records. A route that takes no inspection, as the review alone is, owes the verifying round after every fix pass, whatever its size, since no inspector reads the pass.
    check: apps/desktop/test/pr-check.test.ts apps/desktop/test/record-blocks.test.ts apps/desktop/test/small-change.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-inspection.test.ts
- change
  file: docs/iadd.ko.md
  section: 검수와 그 검사
  from: Owlery의 데몬은 크기와 상관없이 모든 수정 패스 뒤에 검증 회차를 돌리고, 그 검수자는 `confirms:` 줄을 쓰지 않습니다. 확인을 받아들이면 수정 패스 뒤에 체인이 요구하는 단계, 검수자의 프롬프트, 그 답을 읽는 방식이 함께 바뀌기 때문입니다. 그래서 pane의 AgenticSeal 세션이 돌린 작업에서 검수가 마지막 수정 패스를 확인했으면, 검사는 그 작업을 통과시키고 창은 그 검수를 검증 회차가 남은 lapsed로 보입니다.
    check: apps/desktop/test/pr-check.test.ts apps/desktop/test/record-blocks.test.ts
  to: Owlery의 체인은 데몬에서든 pane에서든 같은 키에서 읽은 같은 셈으로 같은 것을 요구하고, 작업의 기록 안에만 있고 그 기록만 고친 수정에는 확인을 요구하지 않습니다. 검수의 프롬프트는 `confirms:` 줄이 요구되는 발견을 하나하나 밝힙니다. `cleared` 판정은 그 발견을 모두 확인하고, 검수자가 확인하지 않은 발견은 `withheld` 사유에 적힙니다. 검수한 커밋의 판정이 그런 발견을 확인하지 않은 채 남기면 다음 단계는 검증 회차이고, 그 회차는 다른 모든 닫힘에 답하듯 그 발견에 답하므로, 다시 열린 발견은 회차와 수정 패스로 돌아갑니다. 그러면 그런 작업에서 창과 검사는 기록을 누가 썼든 같은 답을 냅니다. 검수를 받지 않는 경로, 곧 검토만 하는 경로는 수정 패스를 읽는 검수자가 없으므로 크기와 상관없이 모든 수정 패스 뒤에 검증 회차를 요구합니다.
    check: apps/desktop/test/pr-check.test.ts apps/desktop/test/record-blocks.test.ts apps/desktop/test/small-change.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-inspection.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: A run of the gate holds at a later commit where no path of its input differs between the two.
  to: A run of the gate holds at a later commit where no path of its input differs between the two and no commit of the branch's own between them changed one, a change a later commit took back among them, as the check's gate arm walks those commits.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 전체 검사의 실행은 그 입력의 어떤 경로도 두 커밋 사이에서 다르지 않을 때 뒤의 커밋에서도 성립합니다.
  to: 전체 검사의 실행은 그 입력의 어떤 경로도 두 커밋 사이에서 다르지 않고, 그 사이 브랜치 자신의 커밋이 그 입력의 경로를 바꾼 적이 없을 때 뒤의 커밋에서도 성립합니다. 뒤의 커밋이 되돌린 변경도 바꾼 것으로 칩니다. PR 검사의 전체 검사 갈래가 그 커밋들을 하나하나 읽는 것과 같습니다.
- change
  file: docs/iadd.md
  section: What holds for every workflow
  from: or where it ran at an earlier commit and no path of the gate's input, as `Check inputs` of `config.json` names it, differs between the two.
  to: or where it ran at an earlier commit, no path of the gate's input, as `Check inputs` of `config.json` names it, differs between the two, and no commit of the branch's own between them changed one.
- change
  file: docs/iadd.ko.md
  section: 모든 워크플로에 성립하는 것
  from: 그보다 앞선 커밋에서 돌았고 `config.json`의 `Check inputs`가 밝히는 전체 검사의 입력 가운데 두 커밋 사이에서 다른 경로가 없을 때 검수한 커밋에서 성립합니다.
  to: 그보다 앞선 커밋에서 돌았고 `config.json`의 `Check inputs`가 밝히는 전체 검사의 입력 가운데 두 커밋 사이에서 다른 경로가 없으며, 그 사이 브랜치 자신의 커밋이 그 입력의 경로를 바꾼 적이 없을 때 검수한 커밋에서 성립합니다.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The verifying round the order owes after a fix pass that is small by count, and after a records-only fix | `apps/desktop/src/daemon/chain/step.ts#stepOwed` | H2: the inspection's confirmation stands in its place, and a pass over the bound keeps its round. The mechanism this work adds, the daemon's count and the inspector's `confirms:` lines, is paid for by that round, about 200k to 250k tokens and 10 to 20 minutes per agent for each of #55's two passes the issue names, both small by count (*Grounding*). |
| The sentences that the daemon does not take the confirmation and that the window then shows a lapse where the check clears | `docs/iadd.md` *The inspection and its check*, and `docs/architecture.md` *Records are committed to the repository*, as #579's `## Rule changes` writes them | `## Rule changes`: the window and the check give one answer. |
| The inspector's verdict block of two lines alone, as the prompt, the reader of its answer and the role bundle state it | `apps/desktop/src/daemon/chain/prompts.ts`; `apps/desktop/src/daemon/inspection-records.ts`; `apps/desktop/role-bundle/agents/inspector.md` *Order of work*; `apps/desktop/role-bundle/docs/forms/the-inspection.md` *The inspection* | H3: the block holds the `confirms:` lines owed. |

## What the daemon could do beyond the issue

The daemon reads every record, commit, ledger entry and check result of a work item, so it could do more here than the order needs.

- **Say the count where it owes the round.** Where the order owes a verifying round because the pass is over the bound, the work item's line and the window's lapsed sentence could give the count beside the bound, or why there is none, as the check's refusal gives it (#579's H3). Cheap once H1 stands and inside this issue, so the orchestrator may take it into phase 2.
- **Show what a confirmation saved.** The inspection sheet could mark each close the inspector confirmed in place of a round, beside what the ledger recorded a verifying round of the same repository cost. That shows whether the rule pays for itself, as a mechanism is kept against its cost. An issue to file.
- **Tune the bound from the record.** The daemon could count, per repository, the confirmed passes whose finding a later round or the inspection reopened or named as a regression, and suggest a `lines` for `Small change` where confirmed passes keep coming back. An issue to file.
- **Go on to the round after a reopened finding.** Where a `withheld` verdict leaves an owed finding unconfirmed, the next step is mechanical, a verifying round, so the run could go on to it instead of stopping for a person's start. It changes what a `withheld` verdict does in the run, which #538 reworks. An issue to file after #538.

Framed 2026-12-02 by framer, before the build.
