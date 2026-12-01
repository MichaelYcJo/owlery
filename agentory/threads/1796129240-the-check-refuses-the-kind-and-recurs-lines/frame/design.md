# Design: the pull request check reads the kind: and recurs: lines of a finding (#546)

## Grounding

The tree as read at `3e3b2396`, on the branch cut from `origin/release/v0.3.2` at `5e71528b`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/iadd.md` *The record blocks* | Its round bullet states the grammar of a finding's block, which the daemon and the pull request check read. The two new lines change that grammar, so the work writes `## Rule changes` on it. |
| `docs/architecture.md` *Records are committed to the repository* | Owlery "writes no round record that the pull request check's reading of round records would refuse", so the daemon's reader takes the same grammar as the check (*Scope* item 2). The check fetches `pr-check/` "at the tag of the release that last wrote the workflow", and "until that tag exists it fetches the release's branch", so the reader takes effect for a pull request only through the pin (*Scope* item 4, H2). |
| `docs/roadmap.md` *Releases and the tracker* | The first pull request of a release moves the version, and a connected repository's check clones `release/v<version>` until the tag exists. This sets how *Scope* item 4 meets the second *Done when* item, whichever of #546 and #570 merges first. |
| `pr-check/README.md` *Where the files come from* | The folder is Owlery's own and follows no release of AgenticSeal. The frame picks what of AgenticSeal 0.45.0's reader Owlery takes (`plan.md` *Alternatives considered*). |
| `docs/architecture.md` *Overall layout* | A file under `apps/desktop/src` or `apps/desktop/test` stays under 1,000 lines. The new cases go into the existing test files: `wc -l` gave 449 lines for `apps/desktop/test/pr-check.test.ts` and 486 for `apps/desktop/test/record-blocks.test.ts` (executed). |
| `CLAUDE.md` *Framing and research* | The section *What the daemon could do beyond the issue* below. |

**The facts the plan stands on.**

- **The check refuses the new lines today (executed).** A probe read finding blocks with the reader of each side (`<scratch>/frame/test_tmp_read.py`, run with `python3 -B -I` against `pr-check/lib` of a `git clone --no-local` at `3e3b239`, and against `lib/` of AgenticSeal 0.45.0 at `/Users/yc/.claude/plugins/cache/agenticseal/agentic/0.45.0`). Owlery's reader refuses AgenticSeal's template finding at its `kind: unforeseen defect` line: "`kind: unforeseen defect` is no field of a finding block, which takes `severity:`, `location:`, `evidence:`, `regression:` and `reopens:`". AgenticSeal 0.45.0 reads the same block. Both read a finding with neither line. Owlery's reader reads `confirms: none`, and AgenticSeal 0.45.0 refuses it.
- **Real records written by 0.45.0 sessions fail (executed).** A second probe (`test_tmp_real.py`) read every `trail/rounds/round-*.md` under the plugin's own `agentory/threads/`. There were 32 records. Owlery's reader refused 17 of them, each at a `kind:` line. AgenticSeal 0.45.0's reader refused none.
- **Which lines 0.45.0 writes that Owlery refuses: the whole list (executed).** A third probe (`test_tmp_kinds.py`) loaded both `fields.py` modules and compared each block kind's keys and counts. Keys that 0.45.0 holds and Owlery lacks: `kind:` and `recurs:` of the finding block, `grew:` of the run block, and `confirms:`, any number of lines, of the verdict block. Keys Owlery holds and 0.45.0 lacks are the six of Owlery's daemon in the verdict block (`built-by:`, `inspected-by:`, `model:`, `rules:`, `workflow:`, `inspector:`), which this work keeps.
- **The spelling (read).** AgenticSeal 0.45.0 `lib/fields.py` defines `kind:` as at most one line. Its value is exactly one of `promise not shown`, `handover mismatch`, `decision changed`, `frame gap`, `unforeseen defect` and `acted-on record`. It defines `recurs:` as at most one line of shape `round-<N>#<n>`. Neither line is owed, and neither is part of the `regression:`/`reopens:` pair. The finding kind's keys are in the order `severity:`, `kind:`, `location:`, `evidence:`, `regression:`, `reopens:`, `recurs:`. Neither reader checks key order for a key of count one or at most one.
- **Every finding of a 0.45.0 proofer carries `kind:` (read).** AgenticSeal 0.45.0 `skills/code-review/SKILL.md` *The record*: "The proofer writes one on each finding". `templates/records/sdd-round.md` puts `kind:` second and `recurs:` last.
- **0.45.0 also checks what `recurs:` names (read).** AgenticSeal 0.45.0 `skills/code-review/scripts/chain_check.py#channel` refuses a `recurs:` reference that names no earlier record of the work item, or a finding that record does not hold. Owlery's `pr-check/skills/code-review/scripts/chain_check.py#channel` holds that rule for `confirms:`, `reopens:` and `regression:`. `apps/desktop/src/daemon/chain/answers.ts` holds the same rule for the daemon's own proofer, and cites `channel`.
- **Two readers hold the finding grammar (read).** `apps/desktop/src/daemon/record-blocks.ts` says it "follows the grammar of `pr-check/lib/fields.py`". It also says "a change to the grammar is a change to both, with a fixture for it in that case". `apps/desktop/test/record-blocks.test.ts` gives both readers the same `ROUND_FIXTURES` and compares their blocks, refusal lines and refusal texts. `git grep -l 'reopens:'` over code (executed) lists the files that read the finding block. Only these two define its keys; the rest take what they return.
- **The pin is tied to the app's version (read).** `apps/desktop/test/records-place-workflow.test.ts` holds Owlery's own `.github/workflows/owlery-inspection.yml` to the text `records-place.ts#workflowText` writes for the version in `apps/desktop/package.json`. So the pin moves only with the version. At `3e3b239` the pin clones `v0.3.1`, then `release/v0.3.1`.
- **What exists on GitHub (executed, 2026-12-01).** `git ls-remote origin` lists the tag `v0.3.1` and no tag `v0.3.2`, and `release/v0.3.2` at `5e71528b`. `gh api .../branches/release%2Fv0.3.2/protection` answers "Branch not protected", and the repository's one ruleset on the branch asks for a pull request and squash merges. No status check is required.
- **The workflow comes from the pull request's merge commit (read; nobody's probe).** For the `pull_request` event, GitHub runs the workflow file of the merge commit. So the pin a pull request uses is the pin its own diff, merged onto the base, holds. The reader is the reader at the ref that pin names, never the pull request's own `pr-check/`. This is GitHub's documented behaviour, and the frame did not run it.
- **#570's version move (read).** Commit `dcdc35b9` on `origin/fix/570-the-crafters-place-counts-the-records-commits-as-a-build` changes `apps/desktop/package.json`'s version and the three pin lines of the workflow (the step's name and the two `--branch` values) to 0.3.2. Its `frame/plan.md` *Operational impact* says that pull request carries the release's version move.
- **Neither key that would make a 0.45.0 session write `grew:` or a verdict's `confirms:` is set here (read).** `agentory/config.json` at `3e3b239` holds no `File length` key and no `Small change` key. AgenticSeal 0.45.0's `lib/file_length.py` sets no number of its own, so its gate writes no `grew:` line without that key. Its `lib/small_change.py` gives defaults (50 lines) when the key is absent. So a 0.45.0 inspector here can confirm a small last fix pass on a verdict-block `confirms:` line (*Scope*, out).

## Scope

In:

1. **The check's reader takes both lines.** In `pr-check/lib/fields.py`, the finding kind takes `kind:` and `recurs:` as H1 states. Every other kind and key keeps its grammar, `confirms: none` among them. So every round record that reads today still reads (scenarios S1 to S3).
2. **The daemon's reader takes the same lines.** In `apps/desktop/src/daemon/record-blocks.ts`, the finding kind takes them as H1 states, so the parity case returns the same answer from both readers (S4). The daemon's reading of a round record (`apps/desktop/src/daemon/round-record.ts`) then returns a 0.45.0 session's findings instead of refusing them (S5). The work adds no field to that module's `Finding`: what the daemon does with a finding's kind or recurrence is #543's.
3. **Cases.** `apps/desktop/test/pr-check.test.ts` holds the third *Done when* item: a ready pull request whose round record holds each new line passes the check's records arm, and the same pull request with neither line passes too (S1, S2). `apps/desktop/test/record-blocks.test.ts` gains `ROUND_FIXTURES` for each line and for each refusal of H1, and keeps the fixtures of a finding block holding neither line that it held before this work (S3, S4). `apps/desktop/test/round-record.test.ts` holds S5.
4. **The pin names the release that holds the reader.** At this work item's merge, `.github/workflows/owlery-inspection.yml` clones the release this work merges into (H2). This meets the second *Done when* item. Where the base still holds the previous release's version when phase 2 runs, this work moves `apps/desktop/package.json`'s version and the workflow's pin together, as `dcdc35b9` writes them. Where the base already holds that move, this work writes neither, and takes the base's lines by its merge of the base. `plan.md` *Overlap with the release* gives the order.
5. **Rule changes.** The round bullet of `docs/iadd.md` *The record blocks* and its Korean edition state the two lines (`## Rule changes`).

Out, each with why:

- **The `recurs:` reference check in `channel`.** AgenticSeal 0.45.0's check refuses a `recurs:` that names no earlier finding. Owlery's check takes the line's shape alone (`plan.md` *Alternatives considered*). The daemon's proofer writes no `recurs:` until #543. When #543 has it write one, #543 puts the reference rule into both `channel` and `answers.ts`, so that Owlery's two readers keep to one rule.
- **The role bundle's texts** (`apps/desktop/role-bundle/docs/forms/the-round-record.md`, the proofer's and crafter's texts). Teaching Owlery's own proofer to write the two lines is #542's and #543's port. The form states what Owlery's proofer writes, and stays true while that proofer writes neither line. #529/#541 also change role-bundle texts in this release.
- **A verdict block's `confirms:` lines, and the records arm's rule that a small last fix pass is the inspection's.** AgenticSeal 0.45.0's inspector writes these where the commits after the last round are small by count. That count uses the `Small change` key's defaults when the key is absent, as it is here. Owlery's check would refuse the verdict block at that line. Taking the grammar alone would only move the refusal, because Owlery's `channel` would then refuse the last round's `fixed` finding as owing a verifying round. Taking the rule means porting `lib/small_change.py` and changing the records arm and the daemon's chain. That is a different mechanism with a policy question of its own (does Owlery take the small-change rule?), and no part of this issue's *Done when*. The orchestrator files it as an issue. Until that issue lands, a work item in this repository that ends with a fix pass takes a verifying round, so the inspector writes no `confirms:` line.
- **A run block's `grew:` line.** A 0.45.0 gate writes it only under a `File length` key, which `agentory/config.json` does not hold. It joins the issue above if the key is ever added.
- **Dropping `confirms: none`.** AgenticSeal 0.45.0 no longer reads it. Owlery keeps it, because the first *Done when* item asks that every round record written before still reads.
- **`pr-check/README.md`.** Its statement that the folder follows no AgenticSeal release stays true: Owlery takes two keys by its own choice, and git records the change.

## What the daemon could do beyond the issue

The daemon reads every committed record on the machine and sees each session's hook events, so it can know which plugin release wrote a record before GitHub reads it.

- **Warn before the pull request.** At each stage's commit, the daemon could read the work item's round records, gate record and inspection with the reader of the ref the workflow's pin names. It could then say in the work item's view which line the check will refuse. That is this issue's failure, found on the machine before GitHub finds it. This needs a new issue.
- **Notice reader drift when the plugin updates.** When the AgenticSeal plugin in the Claude Code cache changes, the daemon could compare that plugin's `lib/fields.py` key sets with `pr-check/lib/fields.py`, as this frame's third probe did, and name each key the check would refuse. This needs a new issue. The verdict block's `confirms:` (*Scope*, out) is what such a comparison finds today.
- **Show and count findings by kind.** The inspection sheet could show each finding's `kind:`, and count findings by kind per stage and per release, beside each stage's cost. That shows which of a round's reads catches defects for what it costs. AgenticSeal's orchestrator keeps the same count in its run table. This needs a new issue, beside #543.

None of these is cheap inside this issue's scope: each needs daemon or view code beyond the two readers.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 New lines read | Given a ready pull request whose round record's finding block holds `kind: <one of the six>` and `recurs: round-<N>#<n>`, naming a finding an earlier record holds, and whose records are otherwise cleared, when the check runs, then the records arm names no problem for that record. | A case in `apps/desktop/test/pr-check.test.ts` that runs `chain_check.py` as the workflow does. |
| S2 Older records read | Given the same pull request whose finding block holds neither line, and a confirmation `confirms: none`, when the check runs, then the records arm names no problem. A record written before 0.45.0 is unchanged. | The same file's case beside S1's. `ROUND_FIXTURES` already hold `confirms: none`. |
| S3 Refusals | A `kind:` of another value, a second `kind:` line, a second `recurs:` line, and a `recurs:` naming a round alone are each refused at their line, in H1's sentence. The block is not read. | `ROUND_FIXTURES` in `apps/desktop/test/record-blocks.test.ts`, read by both readers. |
| S4 One grammar | For every round-record fixture, the daemon's reader returns the blocks, the refusal lines and the refusal texts the check's reader returns. | The parity case of `apps/desktop/test/record-blocks.test.ts` over `ROUND_FIXTURES`. |
| S5 The app reads 0.45.0 rounds | Given a round record whose finding holds both lines, when the daemon reads it, then the finding is among its findings with no refusal. | A case in `apps/desktop/test/round-record.test.ts`. |
| S6 Real records | Given the round records that AgenticSeal 0.45.0 sessions wrote, when the head's reader reads them, then it refuses none of them at a `kind:` or `recurs:` line. | The run on the real path in `plan.md` *Phases*, phase 1. |
| S7 Older builds | A pull request whose workflow pins a release before this work keeps cloning that release's reader. It still refuses the new lines until the pin moves. A daemon of an earlier build that the app keeps running (`docs/architecture.md` *What a session survives*) still refuses them until it is replaced. Neither is a defect of this work: `plan.md` *Operational impact*. | Read; no case. |
| S8 The pin | At the head this work merges with, the workflow is the text `workflowText` writes for `apps/desktop/package.json`'s version, and that version is the release the work merges into. | `apps/desktop/test/records-place-workflow.test.ts`. On GitHub, the `inspection` check of the release's next pull request after this work merges (phase 2's *Verified by*). |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The finding block's keys, in order: `severity:` (one), `kind:` (at most one), `location:` (one), `evidence:` (at most one), `regression:` (at most one), `reopens:` (at most one), `recurs:` (at most one). Only `regression:` and `reopens:` form the pair of which a block holds at most one. `kind:` matches whole exactly one of `promise not shown`, `handover mismatch`, `decision changed`, `frame gap`, `unforeseen defect`, `acted-on record`. Its refusal reads "a kind is one of `promise not shown`, `handover mismatch`, `decision changed`, `frame gap`, `unforeseen defect` or `acted-on record`, written exactly so". `recurs:` matches whole `round-(?P<round>[1-9][0-9]*)#(?P<finding>[1-9][0-9]*)`. Its refusal reads "it names the earlier finding whose unit this one stands in, so the reference is `round-<N>#<n>`". A line of a key not in this list is refused as before, and the refusal lists the keys in this order. Each spelling, value, shape and sentence is AgenticSeal 0.45.0's `lib/fields.py#FINDING_BLOCK`. | The pull request check (`pr-check/lib/fields.py`); the daemon's reader (`apps/desktop/src/daemon/record-blocks.ts`); the parity case, which compares the two readers' texts; a person who reads a refusal on GitHub and from AgenticSeal's own gate; #542 and #543, whose proofer writes the lines. |
| H2 | At this work's merge, `.github/workflows/owlery-inspection.yml` is the text `apps/desktop/src/daemon/records-place.ts#workflowText` writes for `apps/desktop/package.json`'s version. That version is the release this work merges into, so the workflow clones `v<version>`, then `release/v<version>`. | GitHub's runner, for every pull request whose merge commit holds this workflow; `apps/desktop/test/records-place-workflow.test.ts`. |

## Rule changes

- change
  file: docs/iadd.md
  section: The record blocks
  from: with a block opened by `severity:` (`must` or `should`, though the readers take any word) holding `location:` and, where the claim names one, `evidence:`, and at most one of `regression:` and `reopens:`; `regression:` names `round-<N>#<n>` or `round-<N>`, and `reopens:` names `round-<N>#<n>`.
  to: with a block opened by `severity:` (`must` or `should`, though the readers take any word) holding `location:` and, where the claim names one, `evidence:`, and at most one of `regression:` and `reopens:`; `regression:` names `round-<N>#<n>` or `round-<N>`, and `reopens:` names `round-<N>#<n>`. The block may hold one `kind:`, which names the read that found the defect as `promise not shown`, `handover mismatch`, `decision changed`, `frame gap`, `unforeseen defect` or `acted-on record`, and one `recurs: round-<N>#<n>`, which names the earlier finding whose unit the finding stands in and closes nothing. A block that holds neither reads as before.
- change
  file: docs/iadd.md
  section: The record blocks
  from: check: apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-orchestrator.test.ts apps/desktop/test/decision-record-text.test.ts apps/desktop/test/routing-declaration.test.ts apps/desktop/test/daemon-word-questions.test.ts
  to: check: apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-orchestrator.test.ts apps/desktop/test/decision-record-text.test.ts apps/desktop/test/routing-declaration.test.ts apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/record-blocks.test.ts apps/desktop/test/pr-check.test.ts
- change
  file: docs/iadd.ko.md
  section: 기록의 블록
  from: 블록에는 `location:`과, 주장이 밝히는 경우의 `evidence:`, 그리고 `regression:`과 `reopens:` 가운데 많아야 하나가 있습니다. `regression:`은 `round-<N>#<n>`이나 `round-<N>`을, `reopens:`는 `round-<N>#<n>`을 가리킵니다.
  to: 블록에는 `location:`과, 주장이 밝히는 경우의 `evidence:`, 그리고 `regression:`과 `reopens:` 가운데 많아야 하나가 있습니다. `regression:`은 `round-<N>#<n>`이나 `round-<N>`을, `reopens:`는 `round-<N>#<n>`을 가리킵니다. 블록은 `kind:`를 하나 가질 수 있고, 이 줄은 결함을 찾은 읽기를 `promise not shown`, `handover mismatch`, `decision changed`, `frame gap`, `unforeseen defect`, `acted-on record` 가운데 하나로 밝힙니다. 블록은 `recurs: round-<N>#<n>`도 하나 가질 수 있고, 이 줄은 발견이 서 있는 단위를 앞서 짚은 발견을 가리키며 아무것도 닫지 않습니다. 두 줄이 모두 없는 블록은 전과 같이 읽힙니다.
- change
  file: docs/iadd.ko.md
  section: 기록의 블록
  from: check: apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-orchestrator.test.ts apps/desktop/test/decision-record-text.test.ts apps/desktop/test/routing-declaration.test.ts apps/desktop/test/daemon-word-questions.test.ts
  to: check: apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-orchestrator.test.ts apps/desktop/test/decision-record-text.test.ts apps/desktop/test/routing-declaration.test.ts apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/record-blocks.test.ts apps/desktop/test/pr-check.test.ts

## Removes

- nothing
  why: The work takes a refusal away and adds no gate, check or mark. The two readers stop refusing two lines, and the one value check it adds (`kind:`'s six values) is the refusal AgenticSeal 0.45.0's own reader already makes of the same line. A pin's move replaces the pin's old value in place.

Framed 2026-12-01 by framer, before the build.
