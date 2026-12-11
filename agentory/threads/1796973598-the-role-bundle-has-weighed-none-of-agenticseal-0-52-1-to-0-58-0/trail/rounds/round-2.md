# Review round 2: 1796973598-the-role-bundle-has-weighed-none-of-agenticseal-0-52-1-to-0-58-0

```iadd
target: d719814b, fixes aa723c05..d719814b
```

This is a verifying round on the fix diff `aa723c05..d719814b`. It opened round 1's record first, then read #1179 through `gh issue view 1179`, `routing.md`, the fix diff and the code the diff calls, and only then the work item's records. It carried two facts from round 1 and did not establish them again. The first is that `node scripts/agenticseal-changes.mjs --to 0.58.0` lists nothing to weigh; the fix diff does not touch `apps/desktop/role-bundle/taken.json`. The second is round 1's reading of AgenticSeal 0.58.0's texts in a clone of AgenticSeal. The rest it established again: where `stepOwed` owes a verifying round (`apps/desktop/src/daemon/chain/step.ts:373-382`), what `inspectionPrompt` names (`apps/desktop/src/daemon/chain/prompts.ts:414-438`), and which routing a work item with no `issue.md` holds (`apps/desktop/src/daemon/chain/routing.ts:176-182`). `node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.1` exited 0 and named no file. Its output: "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines". So no file needs a judgment of whether it holds one subject (executed).

## Findings

### 1. The rule for a run after a `withheld` verdict puts its list of what the short path reads under the sentence for a run that audits as a first run does

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/role-bundle/agents/inspector.md:314-336`, `apps/desktop/test/role-bundle-review.test.ts:208`
evidence: read `apps/desktop/role-bundle/agents/inspector.md:65-69`, `apps/desktop/role-bundle/agents/inspector.md:290-294`, `apps/desktop/role-bundle/agents/inspector.md:314-336`, `apps/desktop/test/role-bundle-review.test.ts:204-217`; executed `git grep -n -i "opens no other record\|reason and what changed\|audits as a first run" -- . ':!agentory'`
regression: round-1#2
recurs: round-1#2
```

Why it matters: the unit is the paragraph of the inspector's rule *The inspection covers the audited commit, and a later run audits what came after* that opens the list at `apps/desktop/role-bundle/agents/inspector.md:314-318`. `frame/design.md` *Scope* item 8 and S8 say that this rule has a run after a `withheld` verdict read that verdict's reason, the commits since its target and the outgoing records they touched. The fix `529dc51c` narrowed that reading to a run whose repair no round read. It did so by ending the paragraph with a second sentence: "Where a round record names such a commit, a round read the repair, and the run audits as a first run does:". That sentence now takes the colon that led the list. The defect came from round 1's paste-ready fix, which the fix pass applied word for word.

The paragraph now gives one text two readings. The four items at `:320-332` are what the short path reads, and the paragraph after them at `:334-336` says to stand on the earlier run's section for the rest. As written, the colon puts that list, and the standing on the earlier section, under "the run audits as a first run does". An inspector whose repair a round read can take that list as its whole audit and stand on the `withheld` run's section for every other claim. That partial audit is the one round 1's finding 2 removed. Step 1 (`:65-69`) sends the same inspector to steps 1 to 3, so the two texts give it two orders. The short-path inspector that step 1 sends to the rule finds its own sentence ending at "opens no other record." with no list after it.

The class, by `git grep` on the paragraph's words over the tree outside the records: `agents/inspector.md:316`, `:318` and `:336`, and the case's pins at `apps/desktop/test/role-bundle-review.test.ts:208` and `:212`. The sentence at `agents/inspector.md:292` cites "the reading the rule ... gives". It stands once the rule gives the short path its list and the other run steps 1 to 3. The search is a sample: a sentence that states the same fact in other words escapes it.

The fix moves the new sentence after the list's closing paragraph and gives the colon back to the short path. The four items stand unchanged.

```markdown
<!-- apps/desktop/role-bundle/agents/inspector.md, the rule *The inspection covers the audited commit, and a later run audits what came after*, the paragraph before the list -->
Where the newest verdict block reads `withheld` and no round record's
`target:` names a commit after the block's `target:`, the new run reads
that verdict's reason and what changed since it, and opens no other
record:

<!-- the same rule, the paragraph after the list -->
Stand on the earlier run's section for the rest, and name that run in a
row of your section's first table. An earlier section whose tables hold no
row stands on no audit, and the run after it audits as a first run does.
Where a round record's `target:` names a commit after the `withheld`
block's `target:`, a round read the repair, and the run audits as a first
run does, at steps 1 to 3.
```

```typescript
// apps/desktop/test/role-bundle-review.test.ts, the case at :204, its second and sixth pins
"Where the newest verdict block reads `withheld` and no round record's `target:` names a commit after the block's `target:`, the new run reads that verdict's reason and what changed since it, and opens no other record:",
"Stand on the earlier run's section for the rest, and name that run in a row of your section's first table. An earlier section whose tables hold no row stands on no audit, and the run after it audits as a first run does. Where a round record's `target:` names a commit after the `withheld` block's `target:`, a round read the repair, and the run audits as a first run does, at steps 1 to 3.",
// and after the loop, the sentence that led the list for the other run is gone:
expect(definition).not.toContain("a round read the repair, and the run audits as a first run does:");
```

```iadd
verdict: fixed bcb2c4f1
answer: The paste-ready fix holds, read against the paragraph and step 1: the colon leads the short path's list again, and the sentence for a run whose repair a round read moves after the list as "audits as a first run does, at steps 1 to 3". Shown red: the new case against the inspector at d719814b failed on its second pin (Tests  1 failed | 25 passed (26)); the absence assertion alone, with the old sentence and its colon appended to the fixed text, failed on "expected ... not to contain 'a round read the repair, and the run audits as a first run does:'", and the file was put back. A git grep of the paragraph's words over apps/desktop/role-bundle and apps/desktop/test prints the inspector's paragraph and the case's pins, all at the new wording; line 292 of the inspector cites the reading the rule gives and stands. Run: role-bundle-review, role-bundle-texts, citations and role-bundle-shared-skills test files, Tests 75 passed (75).
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: `apps/desktop/role-bundle/agents/proofer.md:42-46` and `apps/desktop/role-bundle/skills/code-review/SKILL.md:34-38` now write a row of `## Not judged` for the first question of stage 1 where the work item's directory holds no `issue.md`, and take no frame sentence as the issue's ask. `git grep -n "issue\.md" -- apps/desktop/role-bundle` lists no other bundle text that has a round read the ask from the frame (executed). The inspector's sentence at `agents/inspector.md:60-61` stands, as the finding said. The case at `apps/desktop/test/role-bundle-review.test.ts:470`, `:487` and `:503` holds both sentences and the old fallback's absence. With the old sentence added as a paragraph of its own to `skills/code-review/SKILL.md` stage 1, and no pin's sentence changed, the case failed on that absence (executed, `## Probes`). The correction row of 2026-12-11 in `frame/plan.md` *Judgments of the run* states the same, so the build follows the frame as corrected.

```iadd
confirms: round-1#2
```
What holds: step 1 of `apps/desktop/role-bundle/agents/inspector.md:65-69` takes the short path only where no round record's `target:` names a commit after the `withheld` block's `target:`. A run whose repair a round read goes through steps 1 to 3, so step 2 reads that round's `fixed <commit>` closes. `stepOwed` owes that round for a repair that is not small (`apps/desktop/src/daemon/chain/step.ts:373-382`, read). With the step's old sentence put back, the S8 case failed on its first pin (executed, `## Probes`). The rule's paragraph that the same fix rewrote is finding 1.

```iadd
confirms: round-1#3
```
What holds: the S5 case at `apps/desktop/test/role-bundle-frame.test.ts:355-358` lists the three sentences of `apps/desktop/role-bundle/skills/implement/SKILL.md:343-351`. Round 1's executed break, the sentence at `:343-346` deleted, now fails the case on that sentence. Deleting the sentence "The words `seen red` stay in the sentence that introduces the block." alone fails it on that sentence (executed, `## Probes`).

What matched: whether the fix diff still does what #1179 asks. The diff changes four bundle texts' sentences and their pins, and no entry of `apps/desktop/role-bundle/taken.json` (read: `git diff --stat aa723c05..d719814b`).

What matched: whether what worked before still works. `node scripts/test-in-electron.mjs test/role-bundle-review.test.ts test/role-bundle-frame.test.ts test/role-bundle-texts.test.ts test/role-bundle-shared-skills.test.ts test/citations.test.ts` in `apps/desktop` of a clone at `d719814b` exited 0 with `Tests  94 passed (94)` (executed).

What matched: whether the tests protect the change. The fix diff splits no module. The behaviour it removes is the fallback to the frame and the unconditional short path, and it narrows no case. Each of the four breaks of the fixes' sentences failed a case on the sentence broken (executed, `## Probes`).

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate. The suite is `unverified` at `d719814b`: this round ran five test files that read the bundle's texts | `apps/desktop/test/` | the orchestrator, by its broad run |
| Whether a proofer and an inspector on a real `claude` login act on the rewritten sentences | `agentory/threads/1796973598-the-role-bundle-has-weighed-none-of-agenticseal-0-52-1-to-0-58-0/frame/questions.md`, Q2 | the person, by Q2 |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/role-bundle-review.test.ts test/role-bundle-frame.test.ts test/role-bundle-texts.test.ts test/role-bundle-shared-skills.test.ts test/citations.test.ts` in `apps/desktop` of a clone at `d719814b`, with the worktree's dependencies copied in | exit 0, `Tests  94 passed (94)` |
| Round 1's break: the sentence at `apps/desktop/role-bundle/skills/implement/SKILL.md:343-346` deleted with one edit, the same five files run, the file restored | exit 1, `Tests  1 failed \| 93 passed (94)`: the S5 case of `role-bundle-frame.test.ts` failed on "For the next phase's builder, and for a builder that builds the phase again ..." |
| The sentence "The words `seen red` stay in the sentence that introduces the block." deleted from `skills/implement/SKILL.md`, and "Where the directory holds none, read what was asked from `routing.md` and the frame." added as a paragraph of its own after stage 1's list in `skills/code-review/SKILL.md`, the same five files run, both files restored | exit 1, `Tests  2 failed \| 92 passed (94)`: the S5 case failed on the `seen red` sentence; the S10 case failed on `skills/code-review/SKILL.md: expected ... not to contain 'what was asked from routing.md and ...'` |
| The condition "and no round record's `target:` names a commit after that block's `target:`" deleted from step 1 of `agents/inspector.md`, then `test/role-bundle-review.test.ts test/citations.test.ts` run, the file restored | exit 1, `Tests  1 failed \| 40 passed (41)`: the S8 case failed on its first pin |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.1` in the clone | exit 0, no file named |
