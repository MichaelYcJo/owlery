# Review round 1: 1796341440-the-frame-and-build-texts-have-taken-no-agenticseal-change

```iadd
target: c02d056d against origin/release/v0.4.0
```

The round read the diff `origin/release/v0.4.0...c02d056d` in the branch's worktree, checked out clean at `c02d056d`, which the spawn prompt names as the place to work. The range holds the merge of the base `1a82a433`. So the round reviewed the branch's own commits and the merge's resolution (`git show --remerge-diff 1a82a433`), and held the work against the merged tree. It did not review the text the merge brought in from the base. The round read `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, the three phase records and `trail/phases/merge-1.md` whole at the target. This is the first round, so no fact is carried from an earlier record: every coordinate below was opened at the target. The work item declares no `agentory/parity.json`.

The round holds the diff to the frame's promises (S1 to S14), its handovers (H1 to H7) and its `chosen` rows. It reads the phase records and the merge record as the builders' claims. Where this record says *claimed X; found Y*, Y was opened at the target.

## Findings

### 1. Two `change` operations of `## Rule changes` would write a `check:` line into the middle of a paragraph of the policy root

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796341440-the-frame-and-build-texts-have-taken-no-agenticseal-change/frame/design.md:197-198`, `agentory/threads/1796341440-the-frame-and-build-texts-have-taken-no-agenticseal-change/frame/design.md:203-204`
evidence: executed `python3 -I test_tmp_rule_changes.py pr-check agentory/threads/1796341440-the-frame-and-build-texts-have-taken-no-agenticseal-change/frame/design.md` in the round's scratch directory, which reads the section with `pr-check/lib/items.py`; read `docs/architecture.md:183-184`, `docs/architecture.ko.md:183-184`, `apps/desktop/role-bundle/docs/forms/the-rule-changes.md` *Rule changes*
```

Why it matters: the settle reads each operation of `## Rule changes` and writes it into the policy root. These two would leave *What each session loads* in both editions with a broken paragraph and a malformed `check:` line.

The grounds. In the form `docs/forms/the-rule-changes.md` *Rule changes*, a line indented four spaces continues the value above it, and the value "lands with that indent removed". A `change` operation replaces the text `from` quotes with `to`. Both operations on *What each session loads* (design lines 193 to 204) put `    check: apps/desktop/test/workflow.test.ts apps/desktop/test/claude-roles.test.ts` under their `to:`. So the `check:` line is part of `to`. The probe ran the pull request check's own reader over the section, and it printed this `to` for the English operation:

`"For the framer's frame they are ... and \`docs/forms/the-rule-changes.md\`.\ncheck: apps/desktop/test/workflow.test.ts apps/desktop/test/claude-roles.test.ts"`

The Korean operation's `to` ends the same way. The sentence the `from` quotes stands in the middle of the one paragraph at `docs/architecture.md:183`. After it comes "For the orchestrator's judgment the document after the two is ...". Written as stated, the settle would split that paragraph and start a line `check: apps/desktop/test/workflow.test.ts apps/desktop/test/claude-roles.test.ts For the orchestrator's judgment ...`. A reader of check lines would read the prose words on that line as test paths. The paragraph's own check line stays at `docs/architecture.md:184`, and it already names `apps/desktop/test/claude-roles.test.ts`, which pins the frame stage's three documents. The `add` operations at design lines 182 to 192 are another case: an `add`'s `to` lands as a paragraph of its own, so its `check:` line is that paragraph's check line, as the form's example shows. The four `change` operations on check lines (lines 205 to 224) quote a whole check line in both `from` and `to`, and hold.

Statements of the fact: `git grep -n -F "    check: apps/desktop/test/workflow.test.ts" -- agentory/threads/1796341440-the-frame-and-build-texts-have-taken-no-agenticseal-change` prints these two lines and no other. The search is a sample, and the read of the whole section above found no third `change` operation that adds a `check:` line to a sentence. An operation of `## Rule changes` is a promise of the frame, so the fold answers this finding.

```markdown
- change
  file: docs/architecture.md
  section: What each session loads
  from: For the framer's frame they are `skills/implement/SKILL.md` and `docs/forms/the-rule-changes.md`.
  to: For the framer's frame they are `skills/implement/SKILL.md`, `skills/implement/framing.md` and `docs/forms/the-rule-changes.md`.
- change
  file: docs/architecture.ko.md
  section: 세션마다 싣는 것
  from: framer의 설계 단계에서는 `skills/implement/SKILL.md`와 `docs/forms/the-rule-changes.md`입니다.
  to: framer의 설계 단계에서는 `skills/implement/SKILL.md`, `skills/implement/framing.md`, `docs/forms/the-rule-changes.md`입니다.
```

```iadd
verdict: fixed 99ca5e50
location: `agentory/threads/1796341440-the-frame-and-build-texts-have-taken-no-agenticseal-change/frame/design.md`
answer: The framer's fold `99ca5e50` removed the `check:` lines from the `to:` of both `change` operations on *What each session loads*, in both editions, and *Scope* item 14 says the paragraph keeps its own `check:` line. This pass changed no code. `git grep -n -F "    check: apps/desktop/test/workflow.test.ts" -- agentory/threads/1796341440-the-frame-and-build-texts-have-taken-no-agenticseal-change` is the round's command for the statements of the fact, and it prints none at 1de8a674.
```

### 2. Under a delegated merge, the route rule now sends a typo to `direct`, which never merges and waits for a look the person declined

```iadd
severity: should
kind: frame gap
location: `apps/desktop/role-bundle/agents/orchestrator.md:269-273`, `apps/desktop/role-bundle/agents/orchestrator.md:282-285`, `apps/desktop/test/role-bundle.test.ts:667`
evidence: read `apps/desktop/role-bundle/agents/orchestrator.md:204-209`, `apps/desktop/role-bundle/agents/orchestrator.md:269-285`, `docs/architecture.md:357`, `agentory/threads/1796341440-the-frame-and-build-texts-have-taken-no-agenticseal-change/frame/design.md:70`, `agentory/threads/1796341440-the-frame-and-build-texts-have-taken-no-agenticseal-change/frame/design.md:103`, `agentory/threads/1796341440-the-frame-and-build-texts-have-taken-no-agenticseal-change/trail/phases/phase-3.md:11`; executed `git show origin/release/v0.4.0:apps/desktop/role-bundle/agents/orchestrator.md`, `git grep -n -F "under a delegated merge" -- apps docs`
```

Why it matters: a person who delegated the merge to Owlery said they will not look before the work lands. A typo fix routed to `direct` under that delegation stays on its branch until the person looks, so the work never lands on its own.

The grounds. At the base, the paragraph on a delegated merge read: "So under a delegated merge, choose a route with no inspection only where the person's eye decides that the work is done, which is `direct`." The person's look was then part of the work, so a held merge cost the person nothing they would skip. Phase 3 gave `direct` a second case, "where the change touches no source and no text an agent or a check reads, such as a typo" (`orchestrator.md:269-273`, design *Scope* item 10 and S10). Then it rewrote the delegated sentence to "So under a delegated merge, choose no route with no inspection but `direct`" (`orchestrator.md:284-285`). Claimed in `phase-3.md:11`: the rewrite keeps the two sentences from disagreeing. Found: the rewrite also lets a typo take `direct` under a delegated merge. The first sentence of the same paragraph still says why that is wrong: "they said they will not look before it lands, and a route with no inspection holds the merge for their look." The route rule says a route with no inspection ends at the branch (`orchestrator.md:206-209`), and `docs/architecture.md:357` says Owlery merges no head the inspection did not clear. So under a delegated merge, a typo routed to `direct` stays on its branch with a look step that the person said they will not take. Before this work, the same typo took the inspection alone or the whole Owl Chain, and Owlery merged it.

The frame leaves this choice open. *Scope* item 10 and S10 add the typo case to `direct` and say nothing of a delegated merge. The plan's `left to the build` row on wording leaves the sentences' wording, not which route a delegation allows. The build took the reading that widens `direct`. The reader that breaks is the orchestrator agent at the route, and through it the person who delegated the merge. The case at `role-bundle.test.ts:667` pins the build's sentence.

The choice the frame leaves open, for the framer to answer with a handover or a `chosen` row:

```text
Open choice: under a delegated merge (`Merge` names Owlery), whether a
change that touches no source and no text an agent or a check reads may
take `direct`, which ends at the branch and holds the merge for the
person's look.
- Keep the restriction the base held: under a delegated merge, `direct`
  only where the person's eye decides that the work is done, so a typo
  takes the inspection alone or the whole Owl Chain and Owlery merges it.
- Or widen as the build did, and say that the delegated merge then waits
  on the person's look step for such a change.
Readers that break on it: `agents/orchestrator.md`, the paragraph opening
"Where the person delegated the merge to Owlery", the paragraph opening
"Choose `direct` only where", and the case of `role-bundle.test.ts` that
pins the delegated sentence.
```

```iadd
verdict: fixed 1de8a674
location: `agentory/threads/1796341440-the-frame-and-build-texts-have-taken-no-agenticseal-change/gaps.md`, `agentory/threads/1796341440-the-frame-and-build-texts-have-taken-no-agenticseal-change/changelog.md`
answer: Read against *Scope* item 10, S10 and the plan's two rows on a typo under a delegated merge (the fold `99ca5e50`, the orchestrator's row in `82d299eb`). The paste-ready fix was a choice for the framer, who chose the base's restriction, so this pass wrote the orchestrator's text in its own words. The paragraph opening "Choose `direct` only where" now holds the typo clause "where the person has not delegated the merge to Owlery". The paragraph opening "Where the person delegated the merge to Owlery" again says: choose a route with no inspection only where the person's eye decides that the work is done, which is `direct`; and a typo-like change takes the inspection alone there, the smallest route that holds the inspection. The case at `role-bundle.test.ts` (the five judgments of the orchestrator's definition) pins the three sentences, and was seen red against the old text, failing on the first changed sentence ("Choose `direct` only where ... or, where the person has not delegated the merge"). The sibling lines changed in the same commit: `gaps.md` `## Not verified` row 9 and `changelog.md` lines 10 and 20. A sentence of `trail/phases/phase-3.md` (the `left to the build` choice on the orchestrator's text) says the sentence on a delegated merge "now allows `direct` and no other route with no inspection", which HEAD contradicts for a typo; it stands as phase 3 wrote it at its commit. `git grep -n -F "under a delegated merge" -- apps docs` now prints `orchestrator.md:284` and the case's line, both the new text; `git grep -n -i -e typo -e "no route with no inspection" -- apps docs CLAUDE.md` prints the two paragraphs, the case and the screenshot scene's title, none of which states a route for a typo under delegation. The prompt in `chain/judgments.ts` and `docs/architecture.md` name no typo case, so they stand.
```

### 3. The first frame's method tells every repository's framer that its policy root has no index

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/role-bundle/skills/implement/framing.md:27-30`, `apps/desktop/test/role-bundle-frame.test.ts:166`
evidence: read `apps/desktop/role-bundle/skills/implement/framing.md:27-30`, `apps/desktop/role-bundle/agents/orchestrator.md:213-214`, `apps/desktop/role-bundle/skills/implement/SKILL.md:60`, `apps/desktop/role-bundle/skills/implement/SKILL.md:73-74`, `agentory/threads/1796341440-the-frame-and-build-texts-have-taken-no-agenticseal-change/frame/design.md:38`, `agentory/threads/1796341440-the-frame-and-build-texts-have-taken-no-agenticseal-change/trail/phases/phase-1.md:17`, AgenticSeal 0.50.3 `skills/implement/framing.md` *Order of work* step 2; executed `git grep -n -F "holds no index" -- . ':!agentory/threads'`
```

Why it matters: the frame stage carries `skills/implement/framing.md` for every repository Owlery runs. In a repository whose policy root has an index, the framer is told there is none. It then lists the folder with `ls` instead of reading the index that says which documents govern which subject.

The grounds. Step 2 of *Order of work* says: "the list of the policy root's documents, for the documents that govern the work's subject and for each `file:` of `## Rule changes` ... The policy root holds no index, so `ls` lists them" (`framing.md:27-30`). That is design fact 17 (`design.md:38`), which `ls docs` showed of Owlery's own repository. Phase 1 fitted AgenticSeal's bullet, which reads the index `<policy root>/README.md`, to that fact (`phase-1.md:17`). The bundle's texts hold for every repository: the route rule says "This rule names no document of one repository, since it holds for every repository Owlery runs" (`orchestrator.md:213-214`). The implement skill lets a repository name its own policy root (`SKILL.md:60`) and group its documents into folders (`SKILL.md:73-74`). In a grouped root, a plain `ls` of the root lists the group folders and not the documents in them. The case at `role-bundle-frame.test.ts:166` pins the sentence.

Statements of the fact: the `git grep` above prints the method's line and the case's pin, and `docs/architecture.md` holds no sentence on a policy root's index. The search is a sample. The phase 1 record states the fact too, and no later step acts on that record.

```markdown
   - the list of the policy root's documents, for the documents that govern
     the work's subject and for each `file:` of `## Rule changes`
     (`agents/framer.md` *A design states its rule changes, and what it
     removes*): the root's index where it holds one, and otherwise `ls` of
     the root and of each group folder in it;
```

The pin at `apps/desktop/test/role-bundle-frame.test.ts:166` changes to the new sentence's words, for example `"the root's index where it holds one, and otherwise \`ls\` of the root and of each group folder in it;"`.

```iadd
verdict: fixed 1de8a674
answer: Took the round's sentence in its words: the step now reads "the root's index where it holds one, and otherwise `ls` of the root and of each group folder in it;", and `role-bundle-frame.test.ts` pins that sentence, seen red against the old method text on that line. `git grep -n -F "holds no index" -- . ':!agentory/threads'` now prints only a line of `import-closure.test.ts` about a folder's index in TypeScript resolution, which is another subject. `trail/phases/phase-1.md:17` and design fact 17 state that Owlery's own policy root holds no index, which stays true of this repository and is no instruction to a framer; they stand. Run of the files `tests-reading.mjs` names for the changed paths, 50 files through `heavy.sh node scripts/test-in-electron.mjs`: 49 passed, 1 skipped (`screenshots.test.ts`, its variable unset), 665 cases passed, 1 skipped; both changed cases red before the texts changed.
```

## Confirmations

What matched: the merge's resolution at `1a82a433`. Read through `git show --remerge-diff 1a82a433`: `taken.json` takes each entry from the side that moved it from `eb825bcd`, and holds every entry of both sides, H3's entries among them (`taken.json:3-26`). `routePrompt` takes `count` and `skeleton` (`chain/judgments.ts:211`), and `routeStage` passes both (`stages-before-build.ts:311`). The merge record's claim that git merged nothing else that both sides changed holds for the three paths it names, which the remerge diff prints and no other.

What matched: the merged route rule of `agents/orchestrator.md`, from **The route is judged by who decides that the work is done** to *Where you cannot tell* (`orchestrator.md:198-296`), read whole. #349's offered routes and this work's counted clause and `direct` case stand together, and no sentence names a route the other side removes. The one choice the merge brought out is finding 2, which came from phase 3's sentence and not from the resolution.

What matched: the paragraph of `agents/crafter.md` *Before you hand back, your range and the work item's records are read whole against HEAD* (`crafter.md:281-329`). It keeps this work's departure sentences and item 4's `git grep` sample sentences, and both read one way.

What matched: H5, read in the code. `routeStage` reads `smallChangeAt(place.worktree, standing.head, config, standing.directory, base.reads, base.reads)`, with the work item's directory as the item and the base as both its commit and its base (`stages-before-build.ts:308-310`). `countShown` names the counted paths and their lines in all against the bound, or "no path", or the reading's reason, and nothing where `count` is null (`chain/judgments.ts:264-273`). `routePrompt` prints it only where `built` holds (`chain/judgments.ts:248`). The answer's form `routeJudgmentOf` reads is unchanged. The config path in `routeStage` repeats `gate-checks.ts#configPathOf` inline, as `build-stages.ts` and `chain/prompts.ts` already do. It gives the same path for the forward-slash directories the order passes, so it is no finding.

What matched: S8, S9 and S13 have cases that can fail, read at `chain-orchestrator.test.ts:425-441` (each branch of `countShown`, and no count where nothing is built), `chain-judgments-route.test.ts:268-285` (the count read with git from the head's `agentory/config.json`, a test path left out by the default globs, two paths, and a key that will not read), and `chain-command-stages.test.ts:740-741` (the pane's `owed`). Phase 3's `seen red` and mutation claims (`phase-3.md:21-23`) were read as claims. Each assertion holds an exact sentence that the code without the count does not print. S8's run on the real path is labelled `executed` in `phase-3.md:25`, through the pane's launch.

What matched: H1, H2, H4, H6 and H7, each read word for word. The workflow's frame stage names `skills/implement/SKILL.md`, `skills/implement/framing.md` and `docs/forms/the-rule-changes.md` in that order (`owl-chain.json:5`). `framing.md` holds `## Order of work`, `## Rules` and the two bold leads H1 spells (`framing.md:137-138`, `framing.md:166`). `agents/framer.md:25` holds H2's lead. The plan template's *Phases* header and its three verdict words match H2 (`sdd-plan.md:11-23`). The skill keeps its five headings, and only its title loses the dash (`SKILL.md:11`). The leads of H6 (`crafter.md:178`) and H7 (`orchestrator.md:409-410`) stand, and `agents/framer.md` cites each by its lead (`framer.md:47-53`, `framer.md:246-248`).

What matched: S12, executed. `git diff --name-status origin/release/v0.4.0...c02d056d` over the bundle's four folders prints one `A` line, `skills/implement/framing.md`, and `M` lines only.

What matched: every row of `## Removes` names text that is gone at the target. Executed `grep -n` over the bundle's `agents`, `skills/implement`, `templates/records` and `README.md` for "What the tree can answer", "read whole in one pass", "a record, a protocol or an interface", "NOT for", "Judgments of the run", "file:line" and "by the code's coordinates": nothing printed. "Bound each call" prints only its landing, `framing.md:224`.

What matched: *Scope* items 15 and 16, read. The plan template holds no `## Judgments of the run`. The skill's `frame/plan.md` row names the framer alone, and names where the orchestrator's judgments stand in each launch, as `skills/inspection/SKILL.md` *What you judge* and *A run under `Automation` `yes`* hold. `agents/proofer.md` no longer lists the section. The notice no longer calls the framer's definition Owlery's own.

What matched: the records a later step acts on. These hold against the target: `routing.md`; the design's *Scope*, acceptance rows, *Data & interfaces* and `## Removes`; the plan's `chosen` and `left to the build` rows, *Phases*, *Overlap with the release* (as folded at `c02d056d`) and *Operational impact*; Q1; the three rows of `gaps.md` `## Not verified`; and `changelog.md`. The repository has no contribution guide and no pull request template, so *Operational impact* and `## Removes` answer to nothing more. The one exception is finding 1.

One subject: `apps/desktop/test/chain-command-stages.test.ts` holds the chain command's cases of each stage it runs, and this work adds two lines to its route case, so the file still holds one subject.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a framer, a crafter and the orchestrator act as the changed texts say on a real `claude` login (S1, S5, S6's crafter part, S7, S8, S9 and S10) | `frame/questions.md` Q1, `gaps.md` `## Not verified` | the owner, as Q1 and the three rows name |
| The broad gate (the full suite, the lint and the typecheck) at the head the inspection reads | `agentory/config.json` `Broad gate` | the orchestrator; unverified here, as contract rule 2 leaves it |
| Whether the account of the read of the range, which `agents/crafter.md` now has quote each command, belongs in the phase record at a build. The same rule says no party reads a build's hand-back, and phase 2 kept the account there as a departure (`phase-2.md:23`) | `apps/desktop/role-bundle/agents/crafter.md:323-327` | the orchestrator, at the fold this round's findings call for |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0` | exit 0; it names `apps/desktop/test/chain-command-stages.test.ts`, 925 lines, 923 at the merge base |
| `node apps/desktop/scripts/tests-reading.mjs $(git diff --name-only origin/release/v0.4.0...HEAD)` | exit 0; 150 test files |
| `OWLERY_BACKGROUND=1 sh <scratchpad>/heavy.sh node scripts/test-in-electron.mjs <the 150 files>` in `apps/desktop` exit 0; 148 files passed and 2 skipped whole, `role-session.test.ts` (a real login) and `screenshots.test.ts` (its variable unset); 2410 cases passed and 10 skipped. The run notes eight files past their layer's time budget, which gates nothing here |
| `python3 -I test_tmp_rule_changes.py pr-check <the design>`, run once in the round's scratch directory | exit 0; the reader takes no error, and the `to` of both `change` operations on *What each session loads* ends with a `check:` line (finding 1) |
