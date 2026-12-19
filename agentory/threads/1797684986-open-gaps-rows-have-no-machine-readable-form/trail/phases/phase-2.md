# Phase 2: 1797684986-open-gaps-rows-have-no-machine-readable-form

## What this phase found

**The frame holds for this phase.** It was read against the tree at `4d5896bfb`, phase 1's close. *Scope* item 5's files and the sentence of `apps/desktop/role-bundle/docs/forms/the-rule-changes.md` it takes out stand as G11 gives them. The reader phase 1 built is what A11 reads (`apps/desktop/src/daemon/closing-memo.ts#readClosingMemo`).

**A gap of the frame, filled: where the template is refused.** A11 says the template, as it stands with its placeholders, is refused by the reader at a placeholder. It is refused, but not at the block's placeholder. The template's prose placeholders are whole lines that open with `<` and a letter, such as line 5, `<only where the work item has no plan.md: ...>`. The walk of `apps/desktop/src/daemon/markdown-walk.ts` reads such a line as one that opens an HTML block, so it places no fence below it. The reader therefore refuses the template at its two fence lines, 11 and 16, each with the walk's sentence "a line above it opens an HTML block". Line 5's spelling is pinned by S2 of #541 in `apps/desktop/test/role-bundle-texts.test.ts`, and the walk is shared with every reader of a block, so neither was changed. A11's case holds three readings:

- the template as it stands reads `unread`, with one problem at each fence line, each naming the HTML block;
- with each whole-line placeholder filled in, as a writer fills them, it is refused at line 13, `item: <what was not verified>`, by the placeholder refusal of H1;
- with the block's own placeholders filled in too, it gives one row, id 1, `open`.

The directory of a memo that keeps any placeholder is kept, so the refusal stays on the safe side whichever line it names. Judged against `frame/design.md` H1 (a value that is whole one placeholder is refused) and A11. The proofer reads it.

**A choice from the `left to the build` row "Whether A11's case stands in a test file `scripts/suite-reads.mjs` already names for the bundle, or that list gains a file".** The case stands in `apps/desktop/test/role-bundle-frame.test.ts`, which the list already names for `apps/desktop/role-bundle`. That file holds the pins of the implement skill's memo rules, such as the lead on a closed row's `closure:`, and it already reads a bundle file through a reader of `src/daemon`. The list was not changed.

**A choice from the `left to the build` row "Each further place that names the table, a cell of it or the section's `- nothing`, outside the policy root, that the search of G11 did not print".** The class was enumerated in two passes over `apps/desktop/role-bundle`. The first is G11's patterns plus three that name the leading `closed` and the cell in other words: `second cell`, `` `closed` that opens `` and `` marking it `closed` ``. It printed 31 lines at `4d5896bfb` and 7 at HEAD:

```
git grep -n -I -e "Who must answer" -e "Item cell" -e "\`Item\` cell" -e "the word \`closed\`" -e "no-change block" -e "\- nothing" -e "second cell" -e "\`closed\` that opens" -e "marking it \`closed\`" HEAD -- apps/desktop/role-bundle
```

The 7 lines that stand at HEAD hold as they are:

- `agents/framer.md:276` and `skills/implement/framing.md:115` name the no-change block of `## Removes`.
- `docs/forms/the-rule-changes.md:44`, `:79` and `:80` state the no-change block of `## Rule changes`.
- `skills/implement/SKILL.md:445` names the old form's table head as the form the settle refuses.
- `skills/verify/SKILL.md:302` is a list item, "nothing runs it".

The second pass read each of the 53 lines of the bundle at HEAD that name `gaps.md`, `Not verified` or `closing memo` (`git grep -n -I -i -e "gaps\.md" -e "not verified" -e "closing memo" HEAD -- apps/desktop/role-bundle`). Those outside the files this phase changed name a row of the section or the memo as a file, never the table, a cell, the leading `closed` or `- nothing`. They stand in `agents/inspector.md`, `agents/proofer.md`, `agents/orchestrator.md`, `agents/framer.md`, `skills/agent-contract/SKILL.md` (rule 2's "one row of `gaps.md` *Not verified*") and `skills/writing-style/SKILL.md`. The places G11's search did not print and this phase rewrote are:

- `skills/implement/SKILL.md:48`, "the `closed` that opens a closed row", in *What stays English whatever it says*;
- the bold lead "The second cell of a closed row names exactly what closed the item", now "The `closure:` of a closed row names exactly what closed the item";
- its citation in `skills/verify/SKILL.md` *And something has to read the row afterwards*;
- its pin, `SECOND_CELL` in `apps/desktop/test/role-bundle-frame.test.ts`, now `CLOSURE`.

Outside the bundle, the same patterns over the tree, `agentory/` apart, print only the old form's head where the reader and its cases name it on purpose, and `docs/architecture.md` and `docs/architecture.ko.md`, phase 1's paragraph on the settle.

**The paragraphs this phase rewrote**, each to H1:

- `templates/records/sdd-gaps.md` `## Not verified`: one row block with placeholders, after a placeholder line that says one block per row, ids from 1, or the one block `unverified: none` with its `grounds:`.
- `skills/implement/SKILL.md`:
  - *What stays English whatever it says*;
  - in *4. The closing memo — only what the diff cannot show*, the memo with nothing unverified, then the bold paragraph on the form, with an open row's example, the `unverified: none` example and what the settle refuses or keeps;
  - how a row is closed, with a closed row's example;
  - the paragraph on an open row and the proofer's read of the diff;
  - the lead on `closure:` and its last two sentences.
- `skills/verify/SKILL.md` *And something has to read the row afterwards*.
- `skills/code-review/SKILL.md` *What the diff removes from a closing memo is read here and by no script*: a row has left where no block of the memo after the range bears its id.
- `agents/crafter.md`: step 7's two sentences on the person's run and the later act's run, and the sandbox paragraph's `item:` and `answerer:`.
- `skills/implement/framing.md` *A phase is verified by its suites, and each promise by a run on the real path*: two sentences.
- `skills/implement/fix-pass.md`: the sentence on the row of a promise that goes back `unverified`.
- `docs/forms/the-rule-changes.md`: the sentence "`## Not verified` reads the block the same way." is gone.

No text of the bundle says that the plugin's form changes later, so none cites MichaelYcJo/AgenticSeal#2038. The examples of the skill are written to H1 and are read by A11's case.

**The pins changed**, each now quoting the new sentence:

- `apps/desktop/test/role-bundle-frame.test.ts`: framing's two sentences, the `closure:` lead and the verify skill's citation of it. A new `not.toContain` holds that "The second cell of a closed row" is gone.
- `apps/desktop/test/role-bundle-texts.test.ts`: the crafter's step 7, its two sentences, and the sandbox paragraph's two sentences.
- `apps/desktop/test/role-bundle-review.test.ts`: the fix pass's sentence.

**A11's case, seen red** against the four texts as `4d5896bfb` holds them, run in `apps/desktop` with `OWLERY_BACKGROUND=1`:

```
agentic red --timeout 0 --from 4d5896bfb --tests "node scripts/test-in-electron.mjs test/role-bundle-frame.test.ts -t 'A11 of #1609'" role-bundle/templates/records/sdd-gaps.md role-bundle/skills/implement/SKILL.md role-bundle/skills/code-review/SKILL.md role-bundle/docs/forms/the-rule-changes.md
agentic red: red (exit 1 with the paths as 4d5896bfb holds them, exit 0 at HEAD 7e8b22196; 0 of 4 paths did not stand at 4d5896bfb, and 0 files of HEAD's were taken out; 193.9s)
```

A first call of the same run, made from the repository's top with paths from it, ended at its bound of 300 s at HEAD with no verdict, and the second, with no bound, was stopped. Neither wrote a file.

**The mutants of the texts A11 reads**, run in `apps/desktop` with `OWLERY_BACKGROUND=1`, `<scratch>` being the phase's scratch directory. On the skill, a closed example reopened, the `grounds:` of the `none` example renamed and a row's id given a leading zero:

```
agentic mutate role-bundle/skills/implement/SKILL.md --replace 'answerer: the person
state: closed' 'answerer: the person
state: open' --replace 'grounds: Every run the phase owed' 'item: Every run the phase owed' --replace 'unverified: 1
item: The run' 'unverified: 01
item: The run' --tests "node scripts/test-in-electron.mjs test/role-bundle-frame.test.ts -t 'A11 of #1609'" --out "<scratch>/mutants-skill"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (4.2s)
```

On the template, the `item:` placeholder filled in, the row's state made `closed`, and the `<` of the placeholder line above the block taken out:

```
agentic mutate role-bundle/templates/records/sdd-gaps.md --replace 'item: <what was not verified>' 'item: what was not verified' --replace 'answerer: <who or what can answer it>
state: open' 'answerer: <who or what can answer it>
state: closed' --replace '<one block for each row' 'One block for each row' --tests "node scripts/test-in-electron.mjs test/role-bundle-frame.test.ts -t 'A11 of #1609'" --out "<scratch>/mutants-template"
agentic mutate: 3 mutants, 1 red, 2 SURVIVED, 0 with no verdict (4.6s)
```

Mutant 2, the state made `closed`, survived because the reader refuses the block at its first placeholder and never reads its state. The case gained the third reading above, the template filled in whole giving one open row, in `1808c68d3`. The same mutant was then run again, and the line quoted is the verdict, which a call of one pair prints first:

```
agentic mutate role-bundle/templates/records/sdd-gaps.md --replace 'answerer: <who or what can answer it>
state: open' 'answerer: <who or what can answer it>
state: closed' --tests "node scripts/test-in-electron.mjs test/role-bundle-frame.test.ts -t 'A11 of #1609'" --out "<scratch>/mutants-template-3"
red: the cases failed against the mutation (exit 1) (2.3s)
```

Mutant 3 survives, and changes nothing the reader reports. With the `<` taken out, line 9 is prose, and line 5 above it still opens the HTML block, so the reading is the same in all three forms. A11 holds the reader's result, not the spelling of the guidance line.

**The pins of the changed sentences** are string pins of the bundle's texts. Each quotes a sentence the base does not hold, so each fails against the base by construction (read). No run against the base was made for them.

**The runs of the phase boundary**, each at `1808c68d3` and each executed:

- `pnpm run typecheck` in `apps/desktop` exited 0.
- `node apps/desktop/scripts/tests-reading.mjs` over the paths `git diff --name-only 4d5896bfb HEAD` names printed 65 test files. The 60 outside the layer `app` ran under the launcher with `OWLERY_BACKGROUND=1`: `Test Files  60 passed (60)`, `Tests  787 passed (787)`.
- `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop`, which holds the five files of the layer `app` the list names: `Test Files  57 passed | 7 skipped (64)`, `Tests  426 passed | 13 skipped (439)`.

No slowed run is owed, since every case this phase changes is of the layer `logic`. `agentory/config.json` holds no `Fast checks` key, so no fast check was run.

**No unit adds behaviour in this phase.** The phase changes texts and cases. The one unit of code A11 calls, `closing-memo.ts#readClosingMemo`, is phase 1's, and its mutants are phase 1's record.
