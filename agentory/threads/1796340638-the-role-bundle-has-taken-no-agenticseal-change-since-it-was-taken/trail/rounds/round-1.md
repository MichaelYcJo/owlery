# Review round 1: 1796340638-the-role-bundle-has-taken-no-agenticseal-change-since-it-was-taken

```iadd
target: 7e883f41 against origin/release/v0.4.0
```

The round reviews the branch against its base, `git diff origin/release/v0.4.0...HEAD`, at `7e883f41`. The range holds one merge of the base, `be083c19`, made before the build; `git show --cc be083c19` prints no resolution hunk, so the round reviews the branch's own commits and holds the records against the merged tree. Phase 2 is not built, so *Scope* items 7, 8, 10 for the code and 11, H4 and S2, S3 and S5 are not yet owed and this round judges none of them. This is the work item's first round: no fact was carried from an earlier round, and every fact below was opened at the target.

## Findings

### 1. The first `## Removes` row says the reading of the phase records and `gaps.md` as claims lands in the review skill's *Two stages, in order*, and the target holds it in `agents/proofer.md`

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796340638-the-role-bundle-has-taken-no-agenticseal-change-since-it-was-taken/frame/design.md:196`
evidence: executed `git grep -n -F -e 'read as claims' -e 'as claims' -- apps/desktop/role-bundle agentory/threads/1796340638-the-role-bundle-has-taken-no-agenticseal-change-since-it-was-taken/frame`; read `apps/desktop/role-bundle/skills/code-review/SKILL.md:24`, `apps/desktop/role-bundle/skills/code-review/SKILL.md:85`, `apps/desktop/role-bundle/agents/proofer.md:39`, `apps/desktop/role-bundle/agents/proofer.md:108`, `apps/desktop/role-bundle/agents/proofer.md:134`
```

Why it matters: `## Removes` is a record a later step acts on. The inspector reads each row against the tree and holds the design's account of a removal against the build's, and `agentic pr-body` copies the section into the pull request body for the person who merges. The first row's third cell says the removed paragraph lands in "The same section, rewritten to the frame's promises, handovers and fixed decisions, with the phase records and `gaps.md` read as claims (*Scope* item 3)".

The target holds that reading elsewhere. The section *Two stages, in order* of `skills/code-review/SKILL.md` (lines 24 to 34) says that stage 1 reads the code and not the implementer's report of it, and holds no sentence that reads the phase records or `gaps.md` as claims. The reading stands in `agents/proofer.md`: step 3 (line 47) reads a phase record, `gaps.md` `## Not done`, an earlier round's prose and a close block's `answer:` as claims, and *The implementer's account is a claim* (line 108) names the phase records among the claims. The rows of `gaps.md` `## Not verified` are not read as claims at all. They are read as records a later step acts on (`agents/proofer.md:149`) and by the four reads of a promise (`skills/code-review/SKILL.md:35`). An inspector or a person who follows the row opens the skill's section, does not find the reading, and reads the removal as unlanded.

The phase record names this departure (`trail/phases/phase-1.md`, *Departure: where the reading of the phase records as claims landed*). The phase record is the build's account and lands nothing, and the row is what the inspector and the body read. The search printed `frame/design.md:196`, the row itself, and `agents/proofer.md:49`, where the reading now stands; `skills/core/SKILL.md:56` is the core's own sentence on reading another party's records as claims, which this work did not change. The search ran on the fact's words, so it is a sample: a statement of the same landing in other words escapes it. The row is the one record that states the landing, and the fix rewrites its third cell alone.

```markdown
| Stage 1's reading of the code against the work item's SDD set as a whole, and the paragraph that has stage 1 govern the phase records and `gaps.md` | `apps/desktop/role-bundle/skills/code-review/SKILL.md` *Two stages, in order* | The same section, rewritten to the frame's promises, handovers and fixed decisions (*Scope* item 3). The phase records and `gaps.md` `## Not done` are read as claims by `apps/desktop/role-bundle/agents/proofer.md` *Order of work* step 3 and *The implementer's account is a claim*, and the rows of `gaps.md` `## Not verified` as records a later step acts on, by the rule *A round reads the records a later step acts on, for what their reader will do with them* of the same file (*Scope* item 2) |
```

```iadd
verdict: fixed 8b33b71f
answer: The orchestrator folded the third cell of the first `## Removes` row with the round's text: the phase records and `gaps.md` `## Not done` are read as claims by `agents/proofer.md` step 3 and *The implementer's account is a claim*, and the rows of `## Not verified` as records a later step acts on.
```

### 2. Scope item 10 promises a pin for each sentence items 2 to 6 add, and no case pins the list of records a later step acts on or the pane's proviso on the listing command

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/test/role-bundle-review.test.ts:208`, `apps/desktop/test/role-bundle-review.test.ts:253`, `apps/desktop/role-bundle/agents/proofer.md:139`, `apps/desktop/role-bundle/skills/code-review/SKILL.md:363`, `apps/desktop/role-bundle/docs/forms/the-round-record.md:37`
evidence: executed `git grep -c -F -e '<words>' -- apps/desktop/test` at the target for each of 'a keep file of the frame', 'where your prompt names it;', 'the rows of `frame/questions.md`', 'where every `evidence:` line is `read`', 'fenced block describes the choice', 'would do something wrong; a sentence that only reads badly', 'the phase records, `gaps.md` and a comment', 'stands beside that bound'; each printed nothing under `apps/desktop/test`
```

Why it matters: *Scope* item 10 of `frame/design.md` states "Each sentence items 2 to 6 add is pinned by a case that reads the bundle in the tree." The six new cases of `apps/desktop/test/role-bundle-review.test.ts` pin the bold lead and the deciding sentence of most taken rules. Two rules a later reader acts on are held by no case.

- **The list of records a later step acts on**, `agents/proofer.md:139` to `151`. The rule's lead and its sentence on a finding are pinned by the case at line 208. The list is what the rule decides: which sections a round reads for what their reader will do, and so which sections a finding of the kind `acted-on record` may stand in. A later edit that drops `## Removes`, *Operational impact*, `decisions.md` or the rows of `gaps.md` `## Not verified` from the list leaves every case green. The split's other items edit the bundle's texts, so the list is open to such an edit.
- **The pane's proviso on the listing command**, `skills/code-review/SKILL.md:363` and `docs/forms/the-round-record.md:37`. In a pane every `evidence:` line is `read`, so a finding on a wrongly stated fact names its command unrun, for the fix pass to run. The phase record names it among the build's fittings. The case at line 253 pins the `executed` sentence of both files and not the proviso, so an edit that drops the proviso leaves a pane's proofer told to write `executed` where its own definition forbids it, with every case green.

The search ran each phrase over `apps/desktop/test` and printed nothing, which is a probe and not a proof: a case could hold either rule through a pattern no phrase of the search matches. Sentences the same search found unpinned that only restate a pinned rule are named here and owe no case: the `frame gap` fenced block (`skills/code-review/SKILL.md:322`), the `should` of a record's sentence (`skills/code-review/SKILL.md:268`), the phase records in the implementer's account (`agents/proofer.md:109`) and the verifying round's bound (`agents/proofer.md:180`). Each case below is seen red by deleting the sentence it pins, as contract rule 15 asks.

```typescript
// In the case at apps/desktop/test/role-bundle-review.test.ts:208, after its loop over `said`:
for (const item of [
  "- `routing.md`;",
  "- of `frame/design.md`, *Scope*, *User scenarios & acceptance*, *Data & interfaces*, `## Rule changes` and `## Removes`, and of `frame/plan.md`, the rows of *Alternatives considered* that fix a decision or leave a choice to the build, *Phases*, *Overlap with the release*, *Operational impact* and *Judgments of the run*;",
  "- the rows of `frame/questions.md`;",
  "- a keep file of the frame;",
  "- `decisions.md`, where your prompt names it;",
  "- `pr.md` and `pr.<lang>.md`, where one stands;",
  "- the rows of `gaps.md` `## Not verified`;",
  "- `changelog.md`;",
  "- in every record, a field a check reads.",
])
  expect(proofer, item).toContain(item);

// In the case at apps/desktop/test/role-bundle-review.test.ts:253, beside the pins of the `executed` sentence:
expect(flat("skills/code-review/SKILL.md")).toContain("In a pane's session, where every `evidence:` line is `read`, the grounds name the command, unrun, for the fix pass to run.");
expect(form).toContain("In a pane's session, where every `evidence:` line is `read`, its grounds name the command, unrun.");
```

```iadd
verdict: fixed 8ac8a136
answer: One new case in `apps/desktop/test/role-bundle-review.test.ts` holds both rules, in a case of its own that reads each text with its white space as one space, so the round's two snippets stand there and not beside the cases at lines 208 and 253. It holds the nine items of the list of records in `agents/proofer.md`, and the pane's proviso in `skills/code-review/SKILL.md` and in `docs/forms/the-round-record.md`. Each was seen red by taking the pinned words out of the text, then green with the text restored: `## Removes` out of the `frame/design.md` item, the `decisions.md` item, the proviso sentence of the skill, and the proviso sentence of the form. Each failed on the assertion naming its words, and the run with the texts restored passed. The four sentences the round named as restating a pinned rule owe no case and have none. The class of unpinned sentences of items 2 to 6 is the round's own search, a sample by its words, and this pass added no search of its own.
```

## Confirmations

What matched: H2 holds word for word. `apps/desktop/role-bundle/taken.json:6` records `agents/proofer.md` at `0.50.3` from `agents/proofer.md`, `skills/code-review/merge-round.md` and `skills/code-review/file-length.md`, in H2's order. Lines 8, 11, 14 and 23 record the other four texts at `0.50.3`, each from its own path (read). #545's command at the target, `node scripts/agenticseal-changes.mjs --repo <the fold's clone of AgenticSeal> --to 0.50.3`, exited 0. It printed "Weighed up to 0.50.3" for each of the five texts, and neither added file among the files no text records (executed). The phase record says the command printed "Nothing to weigh up to 0.50.3." of each text. Its own kept output, `changes-after.md` in the phase's scratch folder, holds "Weighed up to 0.50.3", which is what `scripts/agenticseal-changes.mjs:322` prints for a text whose release is the one given. The meaning S7 asks for holds, and the phase record's quote is the build's account, which no later step acts on.

What matched: H1 holds word for word. `skills/implement/fix-pass.md` holds the level-2 heading `## A fix covers the class, not the coordinate` and its three bold leads spelt as H1 gives them, and *A finding whose unit recurs owes the unit's whole class* is unchanged by the diff (read, and executed in the case at `apps/desktop/test/role-bundle-review.test.ts:225`).

What matched: H3 holds. `docs/forms/the-round-record.md:14` and `skills/code-review/SKILL.md:300` spell the six values as `FINDING_KINDS` in `apps/desktop/src/daemon/record-blocks.ts:147` does, and add none. The S1 case reads the values from the reader's own pattern, so a value renamed in the reader fails it (read). The finding block's keys are not ordered by the reader (`record-blocks.ts:556` orders only keys of any number), so the form listing `kind:` after `evidence:` and the template placing it after `severity:` read alike (read).

What matched: each *Scope* item 2 to 6 rule the frame names stands in the text the frame puts it in. The four reads of a promise, the handovers and fixed decisions held word for word, the choice left as code with `frame gap`, the frame with no such rows, what a round does not review, the `kind:` bullet with its order, the listing command, the confirmed close and the replaced mechanism stand in `skills/code-review/SKILL.md`. The records rule, the claim located where the defect stands, the subject read and the `kind:` line stand in `agents/proofer.md`. The count or universal rule, the run again of the listing command, the name-and-word search, the run on the real path and H1 stand in `skills/implement/fix-pass.md`, and the form and the template take their lines (read). Each is held by a case of `role-bundle-review.test.ts` at lines 159, 181, 208, 225, 253 and 273, beside finding 2's gaps.

What matched: every bundle section the changed texts cite stands. These are `agents/orchestrator.md:373` *An open finding changes the design where the frame must change for its fix to hold*, `agents/framer.md:163` *Each new subject of the work stands in a module of its own*, `skills/verify/SKILL.md:39` *2. Able to fail* and `:131` *A unit: a break by hand*, and `agents/crafter.md` *Order of work* steps 9 and 10, whose step 10 says a pass that leaves a finding open and asks nothing stops the chain (read; the citation case of `role-bundle.test.ts` passed, see `## Probes`). No path under the bundle's four folders is added, removed or renamed: `git diff --name-status origin/release/v0.4.0...HEAD -- apps/desktop/role-bundle` prints `M` lines alone, so S9 holds (executed).

What matched: the phase record's gap on row `0a235013`. Claimed: the commit's one hunk in `skills/implement/fix-pass.md` is the phase record rule, and the name-and-word search stands in its contract rule 19. Found: `git show 0a235013 -- skills/implement/fix-pass.md` in the fold's clone prints that hunk alone, and `git grep -n -i 'name and word' v0.50.3 -- skills agents docs` finds the search in `skills/agent-contract/SKILL.md:193` and in the orchestrator's and the fold's texts, and not in AgenticSeal's fix pass (executed). The build took both. `skills/implement/fix-pass.md` *The close blocks, last* drops 0.50.3's sentence that lets a repair correct a phase record sentence false of its own commit, and says "The fix pass edits no phase record". That matches the crafter's *Job* and step 9, which give a fix pass no phase record to write (read `agents/crafter.md:17`, `:94`). The row's decision, "Taken into `fix-pass.md`", covers the hunk the build took, so no reader acts wrongly on the row's description. When the shared skills' item ports contract rule 19, it meets the name-and-word search already stated in `fix-pass.md:185`, and that item owes the choice of where the fact stands.

What matched: the deletion `## Removes` does not name. The proofer's sentence that made the implementer's account of its own reading a claim, and a statement the account missed a finding on the method, is gone with the rule it stood in. AgenticSeal 0.50.3's proofer holds no such sentence either. The phase record names the removal, which is where a removal the frame did not name is written. Under the new rule the account of a reading is a record no later step acts on (`skills/code-review/SKILL.md:85`), and a defect the account missed in a record a later step acts on is still a finding located in that record (`agents/proofer.md:112`) (read).

What matched: the mutant's definition against #766. `skills/implement/fix-pass.md` defines a mutant as one break made by hand, as `skills/verify/SKILL.md` *A unit: a break by hand* states, and names no AgenticSeal command, which the citation case refuses. A fix pass already breaks each unit that adds behaviour by `agents/crafter.md` step 6, which step 9 holds for each fix, so the rule binds every such pass and not only one that ran a mutation tool. #766, read with `gh issue view 766`, asks the daemon to run a mutation pass where the repository names a command, and its title says a surviving mutant is closed only where the crafter runs it by hand. The text agrees with that title, and candidate 5's sentence that the rule binds only a pass that ran a mutation is a sentence of *What the daemon could do beyond the issue*, which no later step acts on (executed for the issue, read for the texts).

What matched: the pane's `evidence:` proviso agrees with `agents/proofer.md:225` to `229`, where every `evidence:` line in a pane is `read`. Without the proviso, the skill and the form would ask a pane's proofer for an `executed` line its definition forbids (read). Finding 2 is about the proviso's missing pin, not its wording.

What matched: `decisions.md` in the list of records a later step acts on. Before this work, step 3 read `decisions.md` whole where the prompt names it, and the old rule made every sentence of the files step 3 reads that the target contradicts a finding. The new list narrows that to a sentence whose reader would act wrongly, and adds no record the round did not already read. A crafter's fix pass writes no `decisions.md` (`agents/crafter.md:17`), so a finding located there has no writer in a fix pass. That stood before the change as well (read).

What matched: the reader of `kind:`. `skills/code-review/SKILL.md:300` names the orchestrator's fold judgment as the value's reader. `agents/orchestrator.md:373` has that judgment read the round record and each open finding now, so the line reaches a reader before phase 2's prompt names it (read).

What matched: "you" is gone from `skills/code-review/SKILL.md` and `skills/implement/fix-pass.md` but for the cited heading of `agents/crafter.md` at `fix-pass.md:155` and `:185`, and the title reads `# code-review, compliance first, then quality` (executed `grep -n -i '\byou\b\|\byour\b'` over both files).

What matched: the new cases in their group. Each of the six cases pins sentences no earlier case pins, except one overlap: the case at `role-bundle-review.test.ts:253` pins "run on each name and word the fact carries, ...", which `role-bundle.test.ts:625` also pins in its whole sentence. Both cases hold more than that sentence, so neither covers nothing its group does not (read).

What matched: the merge of the base, `be083c19`, carries no resolution hunk (`git show --cc be083c19` prints the header alone). The changed texts and the records hold against the merged tree: the cases that read the bundle passed at the target (executed, see `## Probes`).

One subject: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0` exited 0 and printed "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.4.0.", so it named no file and no line of judgment is owed. `role-bundle-review.test.ts` grew to 283 lines and `role-bundle.test.ts` stands at 866 (executed).

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a proofer's and a crafter's role sessions on a real `claude` login act on the changed texts as S1, S4 and S6 say: `frame/questions.md` Q1, as `gaps.md` `## Not verified` names it | `frame/questions.md` Q1 | The owner, on a real login, as `routing.md` *Why this way* quotes |
| *Scope* items 7, 8, 10 for the code and 11, H4, S2, S3 and S5: phase 2 is not built | `frame/plan.md` *Phases*, phase 2 | The rounds after phase 2 |
| The built-app files the listing names, `role-bundle-app.test.ts` and `screenshot-command.test.ts`, and `screenshots.test.ts`, which runs only in the screenshot run: this round ran the files that are no built-app file; the phase record says `OWLERY_BACKGROUND=1 pnpm run test:app` passed (read) | `apps/desktop/test/role-bundle-app.test.ts`, `apps/desktop/test/screenshot-command.test.ts` | The orchestrator, whose broad run takes the built-app files |
| The typecheck and the full suite, labelled `unverified` by contract rule 2 | `apps/desktop` | The orchestrator's broad gate |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 sh <scratchpad>/heavy.sh node scripts/test-in-electron.mjs <the 34 files of the listing that are no built-app file>` in `apps/desktop` | exit 0; 34 files and 477 cases passed, `role-bundle.test.ts` (with its citation case), `role-bundle-review.test.ts`, `role-bundle-taken.test.ts` and `round-record.test.ts` among them |
| `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.4.0 --root <the worktree> --worktree` from the plugin's root | exit 0; it names this record's two findings as open, which the fix pass answers, and the gate record and the inspection as not yet written |
| `node apps/desktop/scripts/tests-reading.mjs <each path the range changes under apps/desktop>` from the top | exit 0, 37 test files, three of them built-app files |
| `node scripts/agenticseal-changes.mjs --repo <the fold's clone of AgenticSeal> --to 0.50.3` from the top | exit 0; each of the five texts "Weighed up to 0.50.3"; `merge-round.md` and `file-length.md` stand in `from` and not among the added files |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0` | exit 0; names no file |
| `git grep -c -F -e '<phrase>' -- apps/desktop/test` for each phrase finding 2 names | each prints nothing |
