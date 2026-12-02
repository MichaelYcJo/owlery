# Review round 1: 1796197070-a-one-finding-fix-pass-takes-a-whole-verifying-round

```iadd
target: 17ecf4c2 against origin/release/v0.3.3
```

This is the first round, so no fact is carried from an earlier record. The base is `origin/release/v0.3.3` at `5f460565`. The target holds phase 1 (`a2063389`), phase 2 (to `a9fe627b`) and the framer's fold of H2 and S8 (`17ecf4c2`). S8's second sentence waits for #536, as *Overlap with the release* states, and this round does not hold it.

## Findings

### 1. Under the route "the review alone", a small last fix pass is read by no round and no inspector, and the chain ends `reviewed`

```iadd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/chain/step.ts:322-332`, `agentory/threads/1796197070-a-one-finding-fix-pass-takes-a-whole-verifying-round/frame/design.md:97`, `agentory/threads/1796197070-a-one-finding-fix-pass-takes-a-whole-verifying-round/frame/design.md:100-176`, `apps/desktop/test/chain.test.ts:87`
evidence: read `apps/desktop/src/daemon/chain/step.ts:322-332`, `docs/iadd.md:69`, `apps/desktop/role-bundle/skills/core/SKILL.md:117`, `apps/desktop/src/daemon/routing-declaration.ts:373`
```

Why it matters: the inspection's confirmation stands in for the verifying round, and the route that takes no inspection loses that round with nothing in its place. In `stepOwed`, a last record whose `fixed` findings are small by count skips the round (`step.ts:328-329`). Under `Inspection` `none` the next line returns `{ is: "reviewed" }` (`step.ts:332`), so no party reads the fix pass's commits. A records-only fix under that route is read by nobody too: `owed` is empty and `outside` false, where the base owed a round on every `fixed` finding. `docs/iadd.md` *A work item's route* gives the review alone as "review rounds with their fix passes, and no broad gate and no inspection". The role bundle's row *No fix that no round reads* (`skills/core/SKILL.md:117`) lets a fix go unread by a round only where the inspector reads it, and under this route no inspector runs. The route is reachable: `routing-declaration.ts:373` takes `Inspection` `none` with `Destination` `stop before the pull request`. So the pull request check never judges the branch, and a person who takes it from there reads `reviewed` as "every fix was reviewed". H2 says "Where the route takes rounds" and names no `Inspection` condition, so the code follows H2 and both carry the defect. `## Rule changes`' two operations on *Code runs the order, the orchestrator judges* state it the same way.

```ts
// apps/desktop/src/daemon/chain/step.ts, in stepOwed, in place of the lines from `const rejected` to the `return { is: "round", ... }`
const rejected = last.findings.some((finding) => finding.close?.verdict === "rejected");
const owed = confirmationsOwed(last, standing.recordsOnly);
const outside = standing.changed.some((path) => !inFolder(path, standing.directory));
// A small pass and a records-only fix are the inspection's to read, so a route that takes no inspection owes the round on every fixed finding, as before.
const inspects = standing.inspection !== "none";
const small = inspects && standing.count?.small === true;
const fixed = inspects ? owed.length > 0 : last.findings.some((finding) => finding.close?.verdict === "fixed");
if (rejected || ((fixed || outside) && !small) || unconfirmedBy(standing, owed).length > 0) return { is: "round", round: last.round + 1, target: `${standing.head}, fixes ${last.target.commit}..${standing.head}`, from: last.target.commit };
```

```ts
// apps/desktop/test/chain.test.ts, in the case at line 87, after the rejected expectations
// The review alone takes no inspection, so a small pass and a records-only fix each owe their round.
expect(stepOwed({ ...NOTHING, rounds: fixed, count: SMALL, inspection: "none" })).toEqual(verifying);
expect(stepOwed({ ...NOTHING, rounds: fixed, recordsOnly: [1], inspection: "none" })).toEqual(verifying);
expect(stepOwed({ ...NOTHING, rounds: none, changed: ["src/a.ts"], count: SMALL, inspection: "none" })).toEqual(verifying);
```

The frame owes the same. H2's first sentence reads "Where the route takes rounds and an inspection". A clause after it reads "Where the route takes no inspection, a verifying round is owed where the last record holds a `fixed` or `rejected` finding, or a commit of the branch's own after its target changed a path outside the work item's directory, whatever the count." The `to` of the two operations on `docs/architecture.md` *Code runs the order, the orchestrator judges*, and of their Korean editions, add "and the route takes an inspection" to their "unless" clauses. The `to` of the operation on `docs/iadd.md` *The inspection and its check*, and its Korean edition, say that a route with no inspection owes the round after every fix pass. The `docs/iadd.md` `to` names `apps/desktop/test/chain.test.ts` on its `check:` line already. The docstring of `stepOwed` (`step.ts:257-268`) states the same exception.

```iadd
verdict: fixed 63cd6eeb
answer: `chain/step.ts#stepOwed` now reads the route before the count, as the paste-ready fix has it: under `Inspection` `none` the count is not read as small, and every `fixed` finding, a records-only fix among them, owes the verifying round, as the folded H2 and S16 (`06b080c4`) state; the docstring of `stepOwed` states the exception. A new case of `apps/desktop/test/chain.test.ts`, "is a verifying round under `Inspection` `none` where the last record holds a fixed finding, a records-only fix among them, or a commit after its target changed a path outside the work item's directory, whatever the count", holds a small code fix, a records-only fix with no count and with a small one, a small commit outside the directory, and a record whose commits stayed in the directory, which still ends `reviewed`; it was seen red against the code at `17ecf4c2` (executed: `node scripts/test-in-electron.mjs test/chain.test.ts -t "Inspection. .none. where"` failed on its first line, "expected { is: 'reviewed', round: 1 } to deeply equal { is: 'round', round: 2, …(2) }"), and it is a case of its own rather than lines in the S2/S3 case, so its name says what it holds. The name of the case "follows the review alone under `Inspection` `none`", which said the rounds are owed "as under the whole chain", now names this exception. The fix adds a branch and replaces no mechanism. Executed: `agentic mutate src/daemon/chain/step.ts` with five mutants (`inspects` always true, `small` reading the count whatever the route, `fixed` reading only the owed findings, `fixed` false under the route, `fixed` reading every fixed finding whatever the route) and `--tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/chain.test.ts"`: 5 mutants, 5 red, 0 SURVIVED. The changelog's first item names the route.
```

### 2. `## Rule changes` leaves two policy sentences that the folded H2 and the daemon's gate now contradict: a gate run holds where no input path differs

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796197070-a-one-finding-fix-pass-takes-a-whole-verifying-round/frame/design.md:100-176`, `docs/architecture.md:390`, `docs/architecture.ko.md:390`, `docs/iadd.md:176`, `docs/iadd.ko.md:176`
evidence: executed `git grep -n -i -E "input (that )?differs|its input differs|no path of (the gate's|its) input" 17ecf4c2 -- docs README.md apps/desktop/role-bundle pr-check/README.md`; read `apps/desktop/src/daemon/chain/standing.ts:288-290`, `agentory/threads/1796197070-a-one-finding-fix-pass-takes-a-whole-verifying-round/frame/design.md:97`
```

Why it matters: the settle writes only the sections `## Rule changes` names, so the policy will keep the old rule of the gate after this work merges, and the policy outranks the code for the next framer. The fold at `17ecf4c2` added to H2: "after a fix pass the broad gate is owed where a commit of the branch's own after the gate's commit changed a path of the gate's input, even where a later commit took that change back". `standing.ts:288-290` does this on every read, not only after a fix pass. Two policy sentences state the old reading by tree, and `## Rule changes` holds no operation on either:

- `docs/architecture.md` *Code runs the order, the orchestrator judges*, the paragraph on `Check inputs`: "A run of the gate holds at a later commit where no path of its input differs between the two." Its Korean edition, *순서는 코드가, 판단은 orchestrator가*: "전체 검사의 실행은 그 입력의 어떤 경로도 두 커밋 사이에서 다르지 않을 때 뒤의 커밋에서도 성립합니다."
- `docs/iadd.md` *What holds for every workflow*, item 5: "A run holds at the inspected commit where it ran there, or where it ran at an earlier commit and no path of the gate's input, as `Check inputs` of `config.json` names it, differs between the two." Its Korean edition, *모든 워크플로에 성립하는 것*, item 5.

The search printed two more lines, `apps/desktop/role-bundle/agents/inspector.md:178` and `skills/core/SKILL.md:118`. Both state "only where no path differs", a condition that stays true, so neither owes a change. A search on the fact's words is a sample: a statement of it in other words escapes it.

```text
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
```

The framer places these operations and probes them with `rule_changes.py`, as the frame's *Grounding* probed the others. H2's "after a fix pass" is narrower than the code, which owes the gate after any such commit. The frame owes the wider sentence in H2 too.

```iadd
verdict: fixed 06b080c4
answer: The framer folded the four operations into `frame/design.md` `## Rule changes`, each `from:` verbatim at HEAD and found once in its file, and widened H2's gate sentence to every commit of the branch's own after the gate's commit, not only after a fix pass; the commit body holds its search. The settle writes them; no code changed.
```

### 3. The inspector's definition and the core row still say the check passes a `fixed` close with no round only where it is a records-only fix

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/role-bundle/agents/inspector.md:97-102`, `apps/desktop/role-bundle/skills/core/SKILL.md:117`
evidence: executed `git grep -n -i -E "records alone|read by no round|located in .*agentory/threads|touched nothing outside" 17ecf4c2 -- apps/desktop/role-bundle`; read `pr-check/skills/code-review/scripts/chain_check.py:1752-1754`
```

Why it matters: the inspector reads both texts at the step where it confirms a close. `inspector.md:97-102` says a `fixed` finding of the last record is one "which the pull request check passes only where the finding is located in `agentory/threads/<item>/` alone and its commit touched nothing outside it". Since #579 the check also passes a code fix with no round where the commits after the last round are small by count and the inspection confirms it. The paragraph this diff adds right below it says so, so the two sentences now disagree. An inspector that reads the first as the rule can withhold a close it was asked to confirm, and the chain then spends the verifying round this work removes. The *Held by* cell of the core row *No fix that no round reads* says the newest verdict block holds a `confirms:` line "for each `fixed` finding of the last record that is not located in the records alone". The check owes a line for each `fixed` finding that is no records-only fix, and that test also needs the `fixed` commit to touch the records alone (`chain_check.py:1752-1754`). A finding located in the records whose commit changed code is owed a line, and the cell says it is not. The prompt names such a finding, so the inspector who follows the prompt writes the line. The cell still states the check wrongly to a reader who weighs it.

```markdown
<!-- apps/desktop/role-bundle/agents/inspector.md, lines 97-102 -->
   A finding of the last record that reads `fixed <commit>`, which the pull
   request check passes with no round where the finding is located in
   `agentory/threads/<item>/` alone and its commit touched nothing outside it,
   was read by no round: it is the fix pass's claim with you as its reader,
   so read the record at the audited commit against what the finding asked,
   and a record that does not say it is a disagreement like any other.
```

```markdown
<!-- apps/desktop/role-bundle/skills/core/SKILL.md, line 117, the Held by cell -->
the same check: the last record is at HEAD or only the work item's records follow it, or the commits after it are small by count and the newest verdict block holds a `confirms:` line for each `fixed` finding of the last record but a records-only fix, one located in the records alone whose `fixed` commit touched them alone; every other `fixed` finding, and every `rejected` one, is named by the next record
```

`apps/desktop/test/role-bundle-review.test.ts:89` pins the row's first cell and not the *Held by* cell, so no pin changes.

```iadd
verdict: fixed f6fdb8a4
answer: Both texts were changed as the paste-ready fixes give them, after reading `pr-check/skills/code-review/scripts/chain_check.py:1752-1754`, whose `in_records` needs both the location and a `fixed` commit that touched the records alone: `agents/inspector.md` now says the check passes such a finding "with no round where", not "only where", and the *Held by* cell of the row *No fix that no round reads* names a records-only fix as the check reads one. Each new text has a pin in `apps/desktop/test/role-bundle-review.test.ts`, in the case "tells the inspector what the Owl Chain does", seen red with the role bundle at `17ecf4c2` (executed: with `apps/desktop/role-bundle` stashed, the inspector's sentence failed; with `skills/core/SKILL.md` alone stashed, the cell's pin failed, "expected '---\nname: core…' to contain 'holds a `confirms:` line for each `fi…'"). The evidence's command, run again after the last fix commit as `git grep -n -i -E "records alone|read by no round|located in .*agentory/threads|touched nothing outside" HEAD -- apps/desktop/role-bundle`, prints `agents/inspector.md:99-100`, the sentence fixed here; `skills/core/SKILL.md:117`, whose first cell states the rule, which holds, and whose *Held by* cell is fixed here; `docs/forms/the-inspection.md:25`, which states H3's block; and `agents/orchestrator.md:255` and `:287`, on convergence, which state no rule of the check.
```

### 4. The role bundle's inspection template still shows a verdict block of two lines, and a case pins it so

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/role-bundle/templates/records/sdd-inspection.md:15-18`, `apps/desktop/test/role-bundle-review.test.ts:38-47`
evidence: read `apps/desktop/role-bundle/templates/records/sdd-inspection.md:15-18`, `apps/desktop/test/role-bundle-review.test.ts:38-47`, `apps/desktop/src/daemon/chain/prompts.ts:195`; executed `git grep -n "sdd-inspection" -- apps/desktop/test apps/desktop/src`
```

Why it matters: the prompt tells the inspector to answer "in the form of the inspection's template that your definition names" (`prompts.ts:195`). That template's block holds `target:` and `Verdict:` alone, with no `confirms:` line. A model that copies the template's block writes no confirmation. The daemon then refuses the `cleared` verdict (`inspection-records.ts:238`), and the chain stops on a form error until a person starts it again. The case at `role-bundle-review.test.ts:38` asserts `[["target:", "Verdict:"]]`, and its name says the block "holds target: and Verdict: alone", so the next edit of the template meets a case that holds the old fact. AgenticSeal 0.47.1's own `templates/records/sdd-inspection.md` holds a `confirms:` placeholder line for this. The phase 2 search for the old fact missed this file, as its record allows a sample to.

````markdown
<!-- apps/desktop/role-bundle/templates/records/sdd-inspection.md, the block -->
```iadd
target: <the line your prompt gives, `<sha> against <base>`, each one word>
confirms: <one line for each finding your prompt names whose close you confirmed, `round-<N>#<n>`; otherwise delete this line>
Verdict: <`cleared`, `withheld reason: <reason>` or `undecided question: <question>`>
```
````

```ts
// apps/desktop/test/role-bundle-review.test.ts, the case at line 38
it("shapes a run's section as Owlery takes one: the template opens with the run's heading, its one inspection block holds target:, a confirms: line to delete where none is owed and Verdict:, and Owlery's reader takes the template filled in", () => {
  // ...
  expect(blocks).toEqual([["target:", "confirms:", "Verdict:"]]);
  // ...
  const filled = template.replace("<N>", "3").replace(/^target: .*$/mu, `target: ${target}`).replace(/^confirms: .*\n/mu, "").replace(/^Verdict: .*$/mu, "Verdict: withheld reason: the changelog names `gone.ts`, which the tree does not hold");
  expect(sectionOf(`I read the branch.\n\n${filled}`, { run: 3, target })).toBe(filled);
});
```

```iadd
verdict: fixed f6fdb8a4
answer: The template's block holds `confirms:` between `target:` and `Verdict:`, with the placeholder's last clause written "where your prompt names none, delete this line". The case at `apps/desktop/test/role-bundle-review.test.ts:39` takes the paste-ready shape, `[["target:", "confirms:", "Verdict:"]]` and the line deleted before the reader takes a `withheld` section, and also fills the line with `confirms: round-2#1` and a `cleared` verdict and has `sectionOf` take it with that finding owed; it was seen red with the role bundle at `17ecf4c2` (executed: "expected [ [ 'target:', 'Verdict:' ] ] to deeply equal [ [ 'target:', 'confirms:', …(1) ] ]"). The changelog's last item names the template. The evidence's command, run again as `git grep -n "sdd-inspection" HEAD -- apps/desktop/test apps/desktop/src`, prints the case here; `test/chain-roles.ts:97`, the fake inspector's docstring, which already names a `confirms:` line for each finding given; `test/claude-adapter-cases.ts:34`, `test/role-bundle.test.ts:493` and `test/workflow.test.ts:57`, which name the file and pin no block. Executed after `f6fdb8a4`: `node apps/desktop/scripts/tests-reading.mjs` over `git diff --name-only 17ecf4c2 HEAD -- apps pr-check` printed 72 files; the 68 outside the `app` layer ran in one `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <files>`, 68 passed, 1196 cases; `OWLERY_BACKGROUND=1 pnpm run test:app` once, 23 passed and 3 skipped by their own condition, 258 cases; `pnpm run typecheck` exits 0; after `2b05cce8`, which renames a case and corrects two records, `test/chain.test.ts` again, 35 passed. The read of the range: `agentic range agentory/threads/1796197070-a-one-finding-fix-pass-takes-a-whole-verifying-round --from 17ecf4c2 --out <scratch>/range.txt` wrote 1278 lines for `17ecf4c2..f6fdb8a4`, 5 hunks cut at the 40-line bound; every line, 1 to 1278, was read with the Read tool, in the parts 1 to 330, 330 to 629, 630 to 769, 770 to 898, 899 to 1028, 1029 to 1147 and 1148 to 1278. The read found three defects, which `2b05cce8` repairs: the renamed case's name read "but that", the changelog's "as the review alone," lacked its verb, and the `gaps.md` row on the gate's walk stood open after the fold; `2b05cce8` lies after the range and changes those lines alone, and `47c1a6a6` after it adds the `gaps.md` row that owes phase 2's run on the real path again, which the fix's paths reach, to the orchestrator.
```

## Confirmations

What matched: the count of H1 (`apps/desktop/src/daemon/small-change.ts:286-311`) runs the check's commands one for one (`pr-check/lib/small_change.py:155-213`): `rev-list --reverse --no-merges <head> ^<commit> ^<base>`, then `diff-tree --no-commit-id --numstat -z -r --root --no-renames <commit> -- . :(exclude,literal)<item> :(exclude,glob)<glob>…`, and the same answer: one path or none, fewer lines than `lines`, and no uncounted path. The key's grammar refuses what `declared` refuses, a doubled key or member, a non-whole or non-positive `lines` and a `tests` that is no array of strings. Read, and executed by `test/small-change.test.ts`, whose parity case passed. The phase 1 claim of `--no-renames` and `--no-merges` as equivalent mutants is a claim this round did not probe. Phase 1 names the 1 MiB departure of `readSmallChange`. The order reads `smallChangeAt` (`small-change.ts:277-283`), which the parity case does not call: the two share `counted` and `membersOf` and differ only in where the text comes from.

What matched: H2's clauses stand in `stepOwed` (`apps/desktop/src/daemon/chain/step.ts:325-329`): a `rejected` finding owes the round whatever the count, an owed confirmation or a commit outside the directory owes it where the count is not small, and `unconfirmedBy` (`step.ts:360-365`) owes it where the newest verdict on the commit the inspection is owed on, or a kept cleared one, reads `cleared` or `withheld` and leaves an owed finding unconfirmed. The findings owed a confirmation leave out a records-only fix as the check's records arm does. `chain/standing.ts#recordsOnlyFixes` takes the finding's and its close's `location:` paths, as `chain_check.py#finding_of` builds `paths`, and the `fixed` commit's paths from `diff-tree --root`, as `#records_only` reads them (`pr-check/skills/code-review/scripts/chain_check.py:1069-1081`). The count is read where the check reads it: an owed finding or a commit outside the directory (`standing.ts:234-235` against `chain_check.py:1756-1762`). Executed: `test/chain.test.ts`, `test/inspection-state.test.ts` and `test/chain-inspection.test.ts` passed.

What matched: the daemon's gate now walks the branch's own commits as the check's gate arm does. `standing.ts:288-290` adds each path of the gate's input that a commit after the gate's commit changed, with the base's commits left out through the commit the head last shared with the base. `commit-reads.ts#pathsOfCommits` runs `git log --full-history` with the input's pathspecs. Merge commits print no names there. `chain_check.py#follows` reads `rev-list --no-merges HEAD ^<run> ^<base>`, then `diff-tree` with the same pathspecs, and skips the closing records, which `gateHolds` skips. Executed: `test/pr-check-gate.test.ts` passed, its "each history" case with the side line that changes `x` and takes it back among them. This is the code half of `gaps.md`'s row on the gate after a change taken back. The frame half is folded at `17ecf4c2`, and finding 2 names what the fold left out of `## Rule changes`.

What matched: H3. The prompt names the owed findings and says where their lines go (`apps/desktop/src/daemon/chain/prompts.ts:191-195`). `inspection-records.ts#sectionOf` refuses a `confirms:` line naming no `fixed` finding of the last record, and a `cleared` verdict that leaves an owed finding unconfirmed (`inspection-records.ts:234-238`). `stage-records.ts#recordVerdict` builds the confirmable set as the check builds `fixed` (`chain_check.py:1785`). The pull request body copies the newest verdict block's lines whole (`apps/desktop/src/daemon/github.ts:502`), so the `confirms:` lines reach the body arm in their order. Executed: `test/inspection-records.test.ts`, `test/chain-prompts.test.ts`, `test/chain-command-stages.test.ts` and `test/pr-check.test.ts` passed.

What matched: S8's first sentence is held by the S9 case of `apps/desktop/test/inspection-state.test.ts`, where a merge of `main` bringing 60 lines leaves the count at `feature.txt` alone and the step at the gate, as the fold states (read and executed).

What matched: the subject the frame placed apart stands apart. The count's logic is all in `apps/desktop/src/daemon/small-change.ts` (*Scope* item 1), `chain/standing.ts` calls `smallChangeAt` and holds none of it, and `records-place.ts` is not in the diff (*Scope* item 9). No file the diff changed passed 700 lines: the largest is `apps/desktop/test/chain-command-stages.test.ts`, 658 (executed, `wc -l`). `agentory/config.json` holds no `File length` key, and the check printed no notice of one.

What matched: the role bundle's `docs/forms/the-inspection.md:25` states H3's block, and the definition says what a confirmation reads (`agents/inspector.md:103-117`). Findings 3 and 4 name the texts beside them that still state the old fact.

The new cases each hold a fact the frame states: the S-numbered cases of `chain.test.ts`, `inspection-records.test.ts`, `chain-inspection.test.ts`, `inspection-state.test.ts`, `chain-command-stages.test.ts` and `pr-check.test.ts` hold S1 to S13 as *Scope* items 2 to 7 place them. No case stands on Inspection `none` (finding 1).

## Not judged

| What | Location | Who answers |
|---|---|---|
| The run on the real path of phase 2 (S1, S11, S12) | `agentory/threads/1796197070-a-one-finding-fix-pass-takes-a-whole-verifying-round/gaps.md` | the orchestrator, after the last round |
| The broad suite, the typecheck and `test:app` at the target: this round ran ten test files narrowly and nothing broad | `agentory/config.json` `Broad gate` | the orchestrator's broad run |
| Whether a commit that renames a gate input path into a closing record path is read alike: `git log --name-only` follows the rename and `diff-tree` does not | `apps/desktop/src/daemon/commit-reads.ts:233-236` | not probed; no case of the suite makes such a commit |
| Whether the count's `^<base>` excludes a merged base where round 1's base names a local branch behind the remote one: the check reads the pull request's base | `apps/desktop/src/daemon/chain/standing.ts:235` | not probed; the direction is the safe one, a round owed |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/chain.test.ts test/pr-check-gate.test.ts test/small-change.test.ts test/inspection-records.test.ts`, in `apps/desktop` at the target | 4 files, 86 cases passed |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/inspection-state.test.ts test/chain-prompts.test.ts test/role-bundle-review.test.ts test/chain-inspection.test.ts test/chain-command-stages.test.ts test/pr-check.test.ts`, in `apps/desktop` at the target | 6 files, 123 cases passed |
| `git grep -n -i -E "input (that )?differs\|its input differs\|no path of (the gate's\|its) input" 17ecf4c2 -- docs README.md apps/desktop/role-bundle pr-check/README.md` | printed `docs/architecture.md:390`, `docs/iadd.md:176`, `apps/desktop/role-bundle/agents/inspector.md:178` and `apps/desktop/role-bundle/skills/core/SKILL.md:118` |
| `git grep -n -i -E "records alone\|read by no round\|located in .*agentory/threads\|touched nothing outside" 17ecf4c2 -- apps/desktop/role-bundle` | printed `agents/inspector.md:99-100`, `skills/core/SKILL.md:117`, `docs/forms/the-inspection.md:25` and two lines of `agents/orchestrator.md` on convergence |
| `git grep -n -i -E "no other line\|two lines\|one .Verdict:. line\|target:. line and" 17ecf4c2 -- apps/desktop/role-bundle apps/desktop/src docs/forms README.md`, and `git grep -n "sdd-inspection" -- apps/desktop/test apps/desktop/src` | the first found no role bundle text but the prompt's two branches; the second found the template's pin in `apps/desktop/test/role-bundle-review.test.ts:38-47` |
