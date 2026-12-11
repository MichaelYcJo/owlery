# Review round 1: 1796973598-the-role-bundle-has-weighed-none-of-agenticseal-0-52-1-to-0-58-0

```iadd
target: aa723c05 against origin/release/v0.6.1
```

This is the first round, so it carried no fact from an earlier round and re-established each one it uses. Stage 1 read #1179 through `gh issue view 1179`, `routing.md`, the diff `origin/release/v0.6.1...aa723c05` and the daemon code the bundle's texts describe, and compared each take with AgenticSeal's text at the tag `v0.58.0`, in a clone of AgenticSeal. The fixture `apps/desktop/test/chain-roles.ts#runSection` still says in its docstring that it is shaped as `role-bundle/templates/records/sdd-inspection.md` shapes a run's section, but it holds `### The parties`. The frame keeps that fixture in the older form (`frame/design.md` S15), and no reader of the table changes with it, so the docstring claims more than the fixture now pins. This gap is no finding.

## Findings

### 1. Where a work item holds no `issue.md`, the round reads the frame as the issue's ask before it reviews the code, which the same texts' lead forbids

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/role-bundle/agents/proofer.md:40-52`, `apps/desktop/role-bundle/skills/code-review/SKILL.md:27-36`, `apps/desktop/test/role-bundle-review.test.ts:470`, `apps/desktop/test/role-bundle-review.test.ts:487`, `agentory/threads/1796973598-the-role-bundle-has-weighed-none-of-agenticseal-0-52-1-to-0-58-0/frame/plan.md:33`
evidence: read `apps/desktop/role-bundle/agents/proofer.md:40-52`, `apps/desktop/role-bundle/skills/code-review/SKILL.md:27-36`, `apps/desktop/src/daemon/chain/routing.ts:176-182`, `apps/desktop/role-bundle/agents/inspector.md:60-61`, `agentory/threads/1796973598-the-role-bundle-has-weighed-none-of-agenticseal-0-52-1-to-0-58-0/frame/plan.md:33`; executed `git -C <a clone of AgenticSeal> show v0.58.0:skills/code-review/SKILL.md`, whose stage 1 ends at its lines 61-63
```

Why it matters: the proofer's texts give it two orders for the same read. The review skill's lead (`skills/code-review/SKILL.md:27-31`) says a round reaches its view of the code before it reads the framer's account, so it reads the records after the issue and the code, with only `routing.md` excepted. The proofer's step 4 (`agents/proofer.md:46-50`) says to reach each answer of stage 1 before opening the records of step 5, and step 5 lists `frame/design.md`. But step 3 (`agents/proofer.md:42-43`) and stage 1 (`skills/code-review/SKILL.md:34-35`) send the proofer to the frame for what was asked when the work item's directory holds no `issue.md`. Under that instruction the proofer opens the frame before the code.

The case is real in Owlery. A work item has no `issue.md` only where no issue was picked. Its `routing.md` then says that the person's own session built, or planned and built, the work (`apps/desktop/src/daemon/chain/routing.ts:176-182`). A hand-over always names issues. So any frame that stands for such an item was written by the session that built the work. Stage 1's first question, "whether the change does what the issue asks", is then answered against the build's own account. That dependence is what `b10296913` removed. AgenticSeal 0.58.0 meets the same case with a row of `## Not judged` naming the orchestrator, and says that "no frame sentence stands in for the issue's ask".

The build follows the frame. `frame/plan.md:33` is a `chosen` row, and *Scope* item 10 (`frame/design.md:106`) states the fallback. The row's grounds say where `issue.md` stands and that the daemon writes it. They do not say why a frame sentence may stand for the ask where it does not. The inspector's sentence that takes the routing and the frame as the ask (`agents/inspector.md:60-61`) predates this diff. The inspector judges no stage 1 of its own, so the fix leaves that sentence alone.

The fix departs from the `chosen` row at `frame/plan.md:33` and from *Scope* item 10. So the orchestrator writes the correction row for that row before the fix pass makes the edits below. The edits are the bundle's two sentences and the two pins that hold them. A search for the fallback's words, `git grep -n -F "what was asked from" -- apps/desktop`, prints `skills/code-review/SKILL.md:35` and the two pins at `apps/desktop/test/role-bundle-review.test.ts:470` and `:487`. It misses `agents/proofer.md:42-43`, where a line's end splits the words, so the fix pass owes that place too. The search is a sample, since a sentence in other words escapes it.

```markdown
<!-- apps/desktop/role-bundle/agents/proofer.md, step 3, the sentence after "and no other record of the work item yet." -->
   Where the directory holds no `issue.md`, write a row of `## Not judged`
   for whether the change does what the issue asks, naming Owlery's
   orchestrator agent, or the pane's session in a pane, take no frame
   sentence as the issue's ask, and answer the other two questions of
   stage 1.

<!-- apps/desktop/role-bundle/skills/code-review/SKILL.md, stage 1, its first sentence -->
1. **The change against the issue and the code.** The round reads the
   issue, from `issue.md` of the work item's directory, then the diff and
   the code the diff calls. Where the directory holds no `issue.md`, the
   first question below is a row of `## Not judged`, and no frame sentence
   stands in for the issue's ask. It answers what a person gets after the
   merge:
```

```typescript
// apps/desktop/test/role-bundle-review.test.ts:470, the pin of step 3
"3. Read the issue, from `issue.md` in the work item's directory your prompt names, and that directory's `routing.md`, and no other record of the work item yet. Where the directory holds no `issue.md`, write a row of `## Not judged` for whether the change does what the issue asks, naming Owlery's orchestrator agent, or the pane's session in a pane, take no frame sentence as the issue's ask, and answer the other two questions of stage 1. In a verifying round, read the record of the round before first,",
// apps/desktop/test/role-bundle-review.test.ts:487, the pin of stage 1
"1. **The change against the issue and the code.** The round reads the issue, from `issue.md` of the work item's directory, then the diff and the code the diff calls. Where the directory holds no `issue.md`, the first question below is a row of `## Not judged`, and no frame sentence stands in for the issue's ask. It answers what a person gets after the merge:",
// and in the same case, beside its other absent sentences:
for (const file of ["agents/proofer.md", "skills/code-review/SKILL.md"]) expect(flat(file), file).not.toContain("what was asked from `routing.md` and the frame");
```

```iadd
verdict: fixed 529dc51c
answer: Built from the paste-ready fix and the correction row of 926833d4, read against the code first. `agents/proofer.md` step 3 and stage 1 of `skills/code-review/SKILL.md` now write a row of `## Not judged` for the first question where the directory holds no `issue.md`, and take no frame sentence as the ask. The two pins in `role-bundle-review.test.ts` hold the new sentences, and the case holds `what was asked from` as absent from both files. Shown red: the new pins failed against the texts at 926833d4 (`Tests  2 failed | 43 passed (45)`, the proofer's step 3 among them), and with the old fallback sentence appended to `agents/proofer.md` the case failed on `agents/proofer.md: expected ... not to contain 'what was asked from `routing.md` and the frame'` (`Tests  1 failed | 25 skipped (26)`). `git grep -n -F "what was asked from" -- apps/desktop` prints only the case's own absent-sentence line now; the split-line place `agents/proofer.md:42-43` is rewritten. The inspector's sentence at `agents/inspector.md:60-61` stands, as the finding says.
```

### 2. A run after a `withheld` verdict reads commits a verifying round already read as commits no round read, and opens none of that round's closes

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/role-bundle/agents/inspector.md:65-68`, `apps/desktop/role-bundle/agents/inspector.md:313-332`, `apps/desktop/test/role-bundle-review.test.ts:204-217`
evidence: read `apps/desktop/role-bundle/agents/inspector.md:65-68`, `apps/desktop/role-bundle/agents/inspector.md:150-166`, `apps/desktop/role-bundle/agents/inspector.md:313-332`, `apps/desktop/src/daemon/chain/step.ts:373-395`, `apps/desktop/role-bundle/agents/inspector.md:75-77`
```

Why it matters: the new path after a `withheld` verdict assumes that no round ran after that verdict, and the daemon's order runs one whenever the repair is not small. `stepOwed` owes a verifying round before the gate and the inspection in one case. That case is where a commit after the last round record's target changes a path outside the work item's directory and the commits after that target are not small by the count of `Small change` (`apps/desktop/src/daemon/chain/step.ts:373-382`). A repair of a `withheld` reason that is not small therefore reaches the inspector after round N+1 has read it. The inspection's newest block is still the `withheld` one.

The run then reads that repair as a commit no round read. The rule's second item, `agents/inspector.md:319-322`, reads it so: against the issue, the frame and the two judged clauses of a small change, and a clause that does not hold is a `withheld` reason naming the commit (`agents/inspector.md:150-166`). The second clause asks that "the change alters no format another program reads". A repair large enough to owe a round can change a stored file's format on purpose, after a round read it and passed it. The run then withholds on a commit the review chain cleared. The next run again finds the newest block `withheld` and reads the same commit the same way, so the chain stops at that reason each time.

The same path "opens no other record" (`agents/inspector.md:313-314`) and skips step 2 (`agents/inspector.md:65-68`). So the closes `fixed <commit>` of round N+1's record go unread, which step 2's first item (`agents/inspector.md:75-77`) reads at every other run. A `cleared` verdict then covers them unread. AgenticSeal 0.58.0's rule *The inspection covers HEAD, and a re-run audits what came after* carries the same list item, so the take copied a defect AgenticSeal holds too. Owlery's daemon already names the commits no round read in the prompt (`apps/desktop/src/daemon/chain/prompts.ts#inspectionPrompt`, its `lastRound.unread`).

The fix keeps the short path for the repair no round read and sends every other run to the whole audit. It changes the two sentences that open the path, and the case's two pins of them.

```markdown
<!-- apps/desktop/role-bundle/agents/inspector.md, step 1, its first sentence -->
1. **Read, yourself.** Where the newest verdict block of `inspection.md`
   reads `withheld` and no round record's `target:` names a commit after
   that block's `target:`, read what the rule *The inspection covers the
   audited commit, and a later run audits what came after* gives in place
   of this step and steps 2 and 3, and go on at step 4.

<!-- apps/desktop/role-bundle/agents/inspector.md, the rule *The inspection covers the audited commit, and a later run audits what came after*, the paragraph before the list -->
Where the newest verdict block reads `withheld` and no round record's
`target:` names a commit after the block's `target:`, the new run reads
that verdict's reason and what changed since it, and opens no other record.
Where a round record names such a commit, a round read the repair, and the
run audits as a first run does:
```

```typescript
// apps/desktop/test/role-bundle-review.test.ts, the case at :204, the first two pins
"Where the newest verdict block of `inspection.md` reads `withheld` and no round record's `target:` names a commit after that block's `target:`, read what the rule *The inspection covers the audited commit, and a later run audits what came after* gives in place of this step and steps 2 and 3, and go on at step 4.",
"Where the newest verdict block reads `withheld` and no round record's `target:` names a commit after the block's `target:`, the new run reads that verdict's reason and what changed since it, and opens no other record. Where a round record names such a commit, a round read the repair, and the run audits as a first run does:",
```

```iadd
verdict: fixed 529dc51c
answer: Both sentences are the paste-ready fix's, read against `stepOwed` and the inspector's step 1 first: step 1's short path and the rule's paragraph now hold only where no round record's `target:` names a commit after the withheld block's `target:`, and a run where a round read the repair audits as a first run does, so step 2 reads that round's `fixed <commit>` closes. The case's two pins hold both sentences. Shown red: against the texts at 926833d4 the S8 case failed on its first pin (`Tests  2 failed | 43 passed (45)`, with finding 1's). `git grep -n -i "after a .withheld\|no other record" -- apps/desktop/role-bundle apps/desktop/src` prints the inspector's line 292, which says only that a run after a withheld verdict reads each row after the rule's reading, and stands.
```

### 3. The phase record's sentences on what the next phase's builder reads and on the suite commands are held by no case

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/test/role-bundle-frame.test.ts:235`, `apps/desktop/test/role-bundle-frame.test.ts:348-372`, `apps/desktop/role-bundle/skills/implement/SKILL.md:343-351`
evidence: executed a break of `apps/desktop/role-bundle/skills/implement/SKILL.md:343-346` in the clone, then `node scripts/test-in-electron.mjs test/role-bundle-frame.test.ts test/role-bundle-texts.test.ts test/role-bundle-shared-skills.test.ts test/role-bundle-review.test.ts test/citations.test.ts` in `apps/desktop`; executed `git grep -n -F "suite commands and the census" -- apps/desktop/test`, `git grep -n -F "that the next phase" -- apps/desktop/test` and `git grep -n -F "The words \`seen red\` stay in the sentence" -- apps/desktop/test`
```

Why it matters: *Scope* item 14 promises that each sentence items 1 to 12 rewrite keeps a pin, and that each new rule has a case that reads its text. At the base, the case at `apps/desktop/test/role-bundle-frame.test.ts:235` pinned the phase record's "and anything the next phase needs". The diff narrowed that pin to drop the clause. It moved the clause into a sentence of its own, `skills/implement/SKILL.md:343-346`: "For the next phase's builder, and for a builder that builds the phase again after an earlier stage of it stopped, it holds a decision settled while writing the code or a constraint found only by trying that the next phase needs." No case holds that sentence. With it deleted, the five bundle case files passed, 94 of 94 (see `## Probes`). The new sentence "It also holds the suite commands and the census that steps 5 and 7 of `agents/crafter.md` *Order of work* send there." is held by no case either. Neither is "The words `seen red` stay in the sentence that introduces the block." Each `git grep` above exited 1. The S5 case at `apps/desktop/test/role-bundle-frame.test.ts:348` reads the paragraph's other new sentences, so these three join its list.

```typescript
// apps/desktop/test/role-bundle-frame.test.ts, the S5 case's list of sentences
      "For the next phase's builder, and for a builder that builds the phase again after an earlier stage of it stopped, it holds a decision settled while writing the code or a constraint found only by trying that the next phase needs.",
      "It also holds the suite commands and the census that steps 5 and 7 of `agents/crafter.md` *Order of work* send there.",
      "The words `seen red` stay in the sentence that introduces the block.",
```

```iadd
verdict: fixed 30f8ea59
answer: The three sentences are in the S5 case's list in `role-bundle-frame.test.ts`, as the finding's paste-ready fix has them. Shown red by deleting two of them from `skills/implement/SKILL.md` with one edit and putting the file back: `Tests  1 failed | 18 passed (19)`, on `It also holds the suite commands and the census that steps 5 and 7 of ...`; the case stops at its first missing sentence, and each of the three is its own list entry. The narrow set run after the fixes: `role-bundle-review`, `role-bundle-frame`, `role-bundle-texts`, `role-bundle-shared-skills`, `role-bundle-taken`, `round-record`, `citations` and `role-bundle` test files, `Tests  111 passed (111)`, and `pnpm run typecheck` exit 0. Every file of the set belongs to the `logic` suite the phase cells name; the files that read a changed path beyond them are the broad gate's. The range was read at 529dc51c with `agentic range <item> --from aa723c05 --out <scratch>/range.md`, which printed 469 lines, read to its last. It shows no statement HEAD contradicts: the changelog's two corrected nits and the correction row stand as 926833d4 wrote them, and `phase-4.md` states nothing the fixes made false.
```

## Confirmations

What matched: whether the change does what #1179 asks. `node scripts/agenticseal-changes.mjs --repo <a clone of AgenticSeal> --to 0.58.0`, run in the clone at `aa723c05`, exited 0. It printed "Nothing to weigh up to 0.58.0." for each of the 23 taken texts and "None stands." for the added files, which is *Done when* item 2. `apps/desktop/role-bundle/taken.json` holds `0.58.0` in every entry, with the entry of `skills/code-review/when-a-case-acts.md` (executed, and read at `apps/desktop/role-bundle/taken.json:1-28`). `apps/desktop/role-bundle/skills/code-review/when-a-case-acts.md` matches AgenticSeal 0.58.0's file except where the citations name Owlery's inspector step and the reader is not addressed as you (executed: `diff` of the two files).

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.1` printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines, so it named no file to judge (executed).

## Nits

| What differs | Location |
|---|---|
| The changelog says the inspector reads "the rows of `frame/plan.md`" and of `gaps.md`, where its step 3 reads the rows of *Phases* and the rows of `gaps.md` `## Not verified` alone (`apps/desktop/role-bundle/agents/inspector.md:86-93`) | `agentory/threads/1796973598-the-role-bundle-has-weighed-none-of-agenticseal-0-52-1-to-0-58-0/changelog.md:7` |
| The changelog says the inspector opens `skills/code-review/when-a-case-acts.md` where a fix it confirms adds such a case, where the build also opens it for a commit no round read (`apps/desktop/role-bundle/agents/inspector.md:167-172`) | `agentory/threads/1796973598-the-role-bundle-has-weighed-none-of-agenticseal-0-52-1-to-0-58-0/changelog.md:8` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate. The suite is `unverified` at `aa723c05`: this round ran nine of the files `node apps/desktop/scripts/tests-reading.mjs` lists for the changed paths, and the listing names 64 | `apps/desktop/test/` | the orchestrator, by its broad run |
| Whether a framer, a crafter, a proofer and an inspector on a real `claude` login act on the rewritten texts | `agentory/threads/1796973598-the-role-bundle-has-weighed-none-of-agenticseal-0-52-1-to-0-58-0/frame/questions.md:14` | the person, by Q2 |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/role-bundle-review.test.ts test/role-bundle-frame.test.ts test/role-bundle-shared-skills.test.ts test/role-bundle-texts.test.ts test/round-record.test.ts` in `apps/desktop` of a clone at `aa723c05`, with the worktree's dependencies copied in | exit 0, `Tests  92 passed (92)` |
| `node scripts/test-in-electron.mjs test/role-bundle.test.ts test/role-bundle-taken.test.ts test/citations.test.ts test/file-sizes.test.ts`, the same clone | exit 0, `Tests  28 passed (28)` |
| The four bundle case files above run with `apps/desktop/role-bundle` restored from `origin/release/v0.6.1`, then restored from HEAD | exit 1, `Tests  23 failed \| 56 passed (79)`: the rewritten and new cases fail against the base's texts |
| The sentence at `apps/desktop/role-bundle/skills/implement/SKILL.md:343-346` deleted with one edit, then the four bundle case files and `test/citations.test.ts` run, then the file restored | exit 0, `Tests  94 passed (94)`: no case failed on the break (finding 3) |
| `node scripts/agenticseal-changes.mjs --repo <a clone of AgenticSeal> --to 0.58.0` in the clone | exit 0, "Nothing to weigh up to 0.58.0." for every text, "None stands." for added files |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.1` in the clone | exit 0, no file named |
