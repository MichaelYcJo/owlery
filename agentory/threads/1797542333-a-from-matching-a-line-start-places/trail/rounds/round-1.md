# Review round 1: 1797542333-a-from-matching-a-line-start-places

```iadd
target: bb79543fd against origin/release/v0.10.2
```

This round reviewed the branch against its base, the four commits from `89c3b10e3` to `bb79543fd`. Stage 1 read issue #1146 with `gh issue view 1146`, the diff and the code it calls before it opened any record but `routing.md`. Stage 2 read the frame, `gaps.md`, `changelog.md` and `trail/phases/phase-1.md` at the target. It is the first round, so no fact is carried from an earlier one.

## Findings

### 1. The form and the proofer's new bullet call a drop the very pair the form's placement keeps whole, and the fix the finding invites writes the earlier file twice

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/role-bundle/docs/forms/the-rule-changes.md:67`, `apps/desktop/role-bundle/agents/proofer.md:164`, `apps/desktop/test/role-bundle-review.test.ts:582`, `apps/desktop/test/role-bundle-review.test.ts:590`, `agentory/threads/1797542333-a-from-matching-a-line-start-places/gaps.md:7`, `agentory/threads/1797542333-a-from-matching-a-line-start-places/changelog.md:7`, `agentory/threads/1797542333-a-from-matching-a-line-start-places/frame/design.md:34`, `agentory/threads/1797542333-a-from-matching-a-line-start-places/frame/design.md:48`
evidence: executed python3 -I <scratch>/test_tmp_placement.py, where <scratch> is the round's scratch directory and the probe loads `apply_op` from `git show origin/release/v0.10.2:pr-check/skills/settle/scripts/rule_changes.py`; git grep -n -F -e 'drops that addition' -e 'leaves out what that design' -e 'leaves out what' -- apps/desktop agentory/threads/1797542333-a-from-matching-a-line-start-places
```

Why it matters: the new bullet of the form opens with the placement rule H1: "An operation's `to` stands in place of the text its `from` quotes, and of nothing else. Text an earlier operation wrote on the same line, beyond what the `from` quotes, stands after the later operation" (`the-rule-changes.md:61`). The same bullet then ends: "A `to` that leaves out what another unsettled design's `to` added to the same line drops that addition, and the proofer names it at review" (`the-rule-changes.md:67-69`). For the case issue #1146 reports, the two sentences contradict each other. In that case the later `from` quotes only the start of the line the earlier `to` wrote. Placed as H1 places it, the later `to` replaces only that start, and the earlier addition stands after it.

The probe placed two `change` operations on `check: tests/a.py` with the substring placement H1 describes. The probe ran the base's `apply_op`, which places as H1 states. A writes `check: tests/a.py tests/b.py`, and B quotes the old line and writes `check: tests/a.py tests/c.py`. A then B gave `check: tests/a.py tests/c.py tests/b.py`, so nothing was dropped. The proofer's bullet (`proofer.md:164-170`) still has a proofer name B "as a finding" for the file its `to` leaves out. The fix that finding invites is to add `tests/b.py` to B's `to`. With that fix, A then B gave `check: tests/a.py tests/b.py tests/c.py tests/b.py`, the earlier file twice. That breaks the form's own "the later restates nothing of the earlier". Only a re-pointed `from`, which quotes A's `to`, gave the line once. So a later step acts on the bullet in two wrong ways. A proofer of the Owl Chain opens a finding on a pair that loses nothing, and a fix pass that follows the finding can write a rule's check line with a file twice.

The frame told the build to do this. *Scope* item 3 (`frame/design.md:34`) and the first acceptance row (`frame/design.md:48`) have the proofer name the pair. The second acceptance row (`frame/design.md:49`) and H1 (`frame/design.md:63`) say the settle keeps both additions. The `chosen` row of *Alternatives considered* in `frame/plan.md` already says "the settle that follows H1 still keeps both additions, so the line loses nothing". The frame's sentences on the pair conflict with H1, and the build added the form's "drops that addition" on top of them. Under H1, a later operation loses text in two cases. In the first, its `from` is no longer in the section once the earlier operations are placed in merge order, so it places nowhere and the code decides. In the second, its `to` writes again, beyond its `from`, what an earlier `to` added, so the line holds that text twice. The search above listed every statement of the pair rule: the form at `:68-69`, the proofer at `:168`, the case at `role-bundle-review.test.ts:582` and `:591`, `gaps.md:7`, `changelog.md:7`, `frame/design.md:34`, and the narrowed option of Q1 at `frame/questions.md:13`. The search is a sample under contract rules 12 and 19, since a statement in other words escapes it; `frame/design.md:48` was found by reading. The snippet below covers the form and the proofer. The fix pass owes the case at `role-bundle-review.test.ts:582-593`, the row at `gaps.md:7` and the bullet at `changelog.md:7`. The real-path run of the first *Done when* item needs a scenario that H1 loses. The frame's *Scope* item 3, its first acceptance row and Q1's narrowed option are the orchestrator's to correct by a correction row before the fix.

```markdown
<!-- apps/desktop/role-bundle/docs/forms/the-rule-changes.md, the bullet at :61, its last sentence replaced -->
  adds, and where both cannot stand, the code the rule names decides. A
  later `to` that writes again, beyond its `from`, what an earlier `to`
  added puts that text on the line twice, and a later `from` that the
  earlier operations, placed in merge order, took out of its section places
  nowhere; the proofer names each at review.

<!-- apps/desktop/role-bundle/agents/proofer.md, the bullet at :164 -->
- each `change` or `remove` of the work item's `## Rule changes`, read
  against the other unsettled designs under `agentory/threads/` that name
  the same file and section, their operations placed first in merge order
  as `docs/forms/the-rule-changes.md` *Rule changes* places them: where
  its `from` is no longer in the section, or its `to` writes again, beyond
  its `from`, what one of their `to`s added, name the operation and that
  text as a finding, citing that form;
```

```iadd
verdict: fixed 0ae0be08d
answer: The form's sentence at the-rule-changes.md and the proofer's bullet at proofer.md now name the two cases H1 loses text in, a later `to` that writes again what an earlier `to` added and a later `from` that places nowhere, and name no pair the placement keeps whole. The case at role-bundle-review.test.ts pins both texts. It was shown red against each text as e47e3c02e holds it, through two `agentic red` runs, one over the form (failing at the form's assertion) and one over the proofer's file (failing at `expected '--- name: proofer ...' to contain '- each ...'`). gaps.md's real-path row now asks for a scenario H1 loses (an earlier file written twice, a `from` that places nowhere) and for none on the pair that loses nothing, its Q1 row names the same two cases, and changelog.md says the same. The search for the old wording over apps/desktop and this work item's records, apart from this round's record, finds none left; the search is a sample under rule 19. The role-bundle review, frame, texts, app, claude-roles and role-session files ran green (90 passed, 6 skipped).
```

## Confirmations

What matched: whether what worked before still works. Nothing in the repository calls the removed units. `git grep -n -I -e apply_op -e rule_changes -- ':!agentory'` named `apply_op` only in the new case, and the search of *Verified by* in `frame/plan.md` (`git grep ... -F -e apply_op -e _last_row ... -- pr-check`) exited 1 and printed nothing (executed). `pr-check/skills/settle/scripts/rule_changes.py` at the target loads and parses a `change` block with no error and has no `apply_op` attribute (executed, `python3 -I -c` over `parse`). `pattern` is still called by `copies` at `rule_changes.py:418` (read). `lib/tables.py` is still loaded by `.github/scripts/rules.py:115` (read). The docstring of `pr-check/lib/tables.py:9-10` still names "the row `settle --draft` places (`skills/settle/scripts/rule_changes.py`)" as a caller. It lists the plugin's callers, as its entries for `settle.py` and `pact_check.py` do, and neither file stands in this folder. No step acts on it, so it is no finding.

What matched: whether the change does what the issue asks, for its second *Done when* item. Owlery's settle writes no file: `apps/desktop/src/daemon/settle.ts:1-20` says so, and `:374` refuses `--apply` (read). The bundle's sentence that made a section its latest decision is gone from every bundle file (executed, `git grep -n -i -e 'latest decision' -- apps/desktop/role-bundle docs apps/desktop/src`, which names only the new sentence in `skills/implement/SKILL.md:60`, and that sentence does not hold the words). The first *Done when* item is a row of `## Not judged`.

What matched: whether the tests protect the change. The two seams the diff touches are the proofer's text and the skill's sentence, which the daemon writes into a role session's prompt. The build showed neither red apart. The round broke each and saw the new case fail on its own assertion (`## Probes`). The form's sentence and the removal were shown red in the build's `agentic red` run, which `trail/phases/phase-1.md` records.

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.2` named no file ("No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines"), so no file is owed a line (executed).

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.2` printed no line and exited 0, so no case is owed a line (executed).

What matched: neither new case repeats its group. The case in `pr-check-records.test.ts:719` holds *Scope* item 4, the removal, which no case of the `the pr-check folder` group or of `pr-check-folder.test.ts` holds. That file's case checks whole scripts and not the units of one. The case in `role-bundle-review.test.ts:582` holds H1 and *Scope* items 2 and 3, which no earlier case pins. The nearest one, `role-bundle-frame.test.ts:346`, pins the framer's sentence on another design's `to` (read).

What matched: no record of the work item names the machine (executed, `git grep -n -E '/Users/|/private/|/tmp/' -- agentory/threads/1797542333-a-from-matching-a-line-start-places` exited 1). The diff names no other product, and AgenticSeal is the owner's plugin, which `pr-check/README.md` already names (read).

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the change does what the issue's first *Done when* item asks. The issue asks that every operation whose `from` matches part of a line, and not the whole line, be named by whatever applies the operations in merge order. The change has no such reader, and it has the proofer name only a pair. The frame's narrowing is its own word, not the issue's, so it is no pass. Q1 already puts the choice to the owner, with the narrowed reading as its default. Finding 1 also bears on what the narrowed reading names. | `agentory/threads/1797542333-a-from-matching-a-line-start-places/frame/questions.md:13` | a person, on Q1 |
| The first *Done when* item on the real path: a proofer started from the branch's bundle on a scratch repository. The row names its party as the plan's cell does. | `agentory/threads/1797542333-a-from-matching-a-line-start-places/gaps.md:7` | the orchestrator |
| The broad gate at the target. The suite is `unverified` here, and no round runs it. | the work item | the orchestrator, by its broad run |

## Probes

| Command | Result |
|---|---|
| `python3 -I <scratch>/test_tmp_placement.py`, with `<scratch>` the round's scratch directory, which holds the base's `pr-check/skills/settle/scripts/rule_changes.py` from `git show origin/release/v0.10.2:...` and a copy of `pr-check/lib` (unchanged by the diff) | exit 0. A then B: `check: tests/a.py tests/c.py tests/b.py`. B then A: `check: tests/a.py tests/b.py tests/c.py`. A then B with `tests/b.py` restated in B's `to`: `check: tests/a.py tests/b.py tests/c.py tests/b.py`. A then B with B's `from` re-pointed to A's `to`: `check: tests/a.py tests/b.py tests/c.py` |
| Break of `apps/desktop/role-bundle/agents/proofer.md:168`, "name the operation" edited to "name the pair", then `pnpm exec node scripts/test-in-electron.mjs test/role-bundle-review.test.ts -t 1146` in `<root>/apps/desktop` | exit 1, `Tests 1 failed / 29 skipped`. The #1146 case failed on its assertion on `agents/proofer.md`, the line `expected '--- name: proofer description: ...' to contain '- each ...'`. The edit was restored, and `git status --porcelain` printed nothing |
| Break of `apps/desktop/role-bundle/skills/implement/SKILL.md:60`, ", and a section is its latest decision" appended to the cell, with the new sentence kept, then the same command | exit 1, `Tests 1 failed / 29 skipped`. The #1146 case failed at `expected '--- name: implement description: ...' not to contain 'latest decision'`. The edit was restored, and `git status --porcelain` printed nothing |
| `python3 -I -c` in `<root>/pr-check`, which imports `rule_changes` from `skills/settle/scripts` and parses one `change` block | exit 0. It printed `[('change', 'docs/a.md', 'S')] [] [] False`, with no error and no `apply_op` attribute. The bytecode the run wrote under `pr-check/` was removed by its paths |
