# Review round 1: 1796707074-the-role-bundle-has-weighed-none-of-agenticseal-0-51-1-to-0-52-0

```iadd
target: 62ac9858 against origin/release/v0.6.0
```

The round read the whole range `1d049cea..62ac9858`: the seven role texts, `taken.json`, the version move, `frame-questions.ts` and its caller, the six test files, and every record of the work item to its end at the target. Each taken sentence was held to its *Scope* item, its row of *The changes weighed* and the AgenticSeal commit it weighs (`8b937562f`, `65a8224b7`, `22715dc0d`), read with `git show` in the AgenticSeal clone. This is round 1, so no earlier round carries a coordinate or a verdict.

## Findings

### 1. The proofer's new sentence sends it to step 4 of the inspector, and Owlery's inspector withholds on a frame sentence at step 3

```iadd
severity: should
kind: acted-on record
location: `apps/desktop/role-bundle/agents/proofer.md:161-164`, `apps/desktop/test/role-bundle-review.test.ts:358`, `agentory/threads/1796707074-the-role-bundle-has-weighed-none-of-agenticseal-0-51-1-to-0-52-0/frame/design.md:83`, `agentory/threads/1796707074-the-role-bundle-has-weighed-none-of-agenticseal-0-51-1-to-0-52-0/frame/design.md:23`
evidence: executed `git grep -n -F "step 4" -- apps/desktop/role-bundle apps/desktop/test agentory/threads/1796707074-the-role-bundle-has-weighed-none-of-agenticseal-0-51-1-to-0-52-0`; read `apps/desktop/role-bundle/agents/inspector.md` *Order of work*, steps 3 and 4
```

Why it matters: the proofer of every later work item reads this sentence and is told where its reason stands. `apps/desktop/role-bundle/agents/proofer.md:161-164` says "step 4 of `agents/inspector.md` *Order of work* withholds the inspection on such a sentence that the audited commit contradicts". In Owlery's bundle, step 4 of the inspector is **Answer with your run's section**, which says how the verdict block is written. The withholding on a frame sentence the audited commit contradicts stands in step 3, **The parties against each other**, in the paragraph opening "Read the frame against itself too." The number comes from AgenticSeal's `8b937562f`, where step 4 of AgenticSeal's own inspector is that step. Owlery's inspector numbers its steps differently, so the take did not hold the number to Owlery's text.

The frame carries the same coordinate. *Scope* item 2 (`frame/design.md:83`) says "`agents/inspector.md` *Order of work* step 4 withholds". *Grounding* fact 5 (`frame/design.md:23`) says the same of `612fbf6f`, and the inspector was numbered at that commit as it is at the target, so fact 5 is false of its own commit too. The case at `apps/desktop/test/role-bundle-review.test.ts:358` pins the wrong number.

The phase record makes a claim about this sentence. `trail/phases/phase-1.md:9` claims "It names `agents/inspector.md` *Order of work* and not 'step 4 of the inspector', because the number is the inspector's to change". `proofer.md:162` names "step 4 of" all the same.

The search printed `proofer.md:162`, the test's line 358, and `design.md:23` and `:83`, besides citations of other agents' step 4 that are correct. It is a search on the words "step 4", a sample under contract rule 12. A statement of the same coordinate in other words would escape it.

Fix: name the step by its heading, so a renumbering of the inspector does not break the citation. This is what the phase record says the build meant to do.

```text
apps/desktop/role-bundle/agents/proofer.md, the sentence after "is no finding.":
The inspector is the reader of a frame sentence that says what the work does or
concludes: `agents/inspector.md` *Order of work*, the step opening **The parties
against each other**, withholds the inspection on such a sentence that the
audited commit contradicts.

apps/desktop/test/role-bundle-review.test.ts:358, the pinned sentence:
"The inspector is the reader of a frame sentence that says what the work does or concludes: `agents/inspector.md` *Order of work*, the step opening **The parties against each other**, withholds the inspection on such a sentence that the audited commit contradicts. So such a sentence that the target contradicts is a finding of the kind `acted-on record`, whatever the frame's other readers would do with it."

frame/design.md Scope item 2 and Grounding fact 5: replace
"`agents/inspector.md` *Order of work* step 4" with
"`agents/inspector.md` *Order of work*, the step opening **The parties against each other**,"
```

### 2. H2 says every word of a row but its summary reaches the person, and a row in the named form loses its default's words and the words before its first option

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796707074-the-role-bundle-has-weighed-none-of-agenticseal-0-51-1-to-0-52-0/frame/design.md:128`, `apps/desktop/src/daemon/frame-questions.ts:97-111`, `apps/desktop/src/daemon/frame-questions.ts:127-133`
evidence: executed `pnpm --filter @owlery/desktop run test test/test_tmp_frame_questions.test.ts` (probe, case "named row"); read `apps/desktop/src/daemon/frame-questions.ts:97-133`
```

Why it matters: H2 of `frame/design.md:128` ends "So every word of a row but its summary reaches the person in either form." This is a sentence that says what the work does, and the target contradicts it. The inspector reads such a sentence against the commit it audits. A later frame that copies the claim would also tell the person they see a row whole when they do not.

The code holds the handover's mechanics. For a row whose options are named, `framerQuestions` (`frame-questions.ts:131-132`) asks the `Summary` cell, gives the `Question` cell as grounds, and takes `namedOptions`' options and default. `namedOptions` (`frame-questions.ts:97-111`) keeps the text after each bold name, up to the next name. It drops two parts of the row:

- the text of the `Default until answered` cell after its bold name, since the default is the label alone (`frame-questions.ts:102-105`);
- the text of the options cell before its first bold name, where the summary is asked and the options cell is not the grounds.

The probe wrote the batch for the row `| Q1 | Which pass? | How many passes? | a person | Two ways stand. **Fast**: one pass. **Slow**: two passes. | **Slow**: the orchestrator files an issue | open |`. The record held `asks: Which pass?`, `grounds: How many passes?`, two `option:` lines and `default: \`Slow\``. Neither "Two ways stand." nor "the orchestrator files an issue" stood in it. The template's own example writes words after the default's name (`templates/records/sdd-questions.md:5`). So do this work item's Q1 and Q2 (`frame/questions.md:12-13`), whose default cells say that the orchestrator files an issue in the milestone `owner: by hand`. Under the named form, the person never sees that.

Fix: the framer chooses between two folds of H2. The paste-ready one corrects the sentence to what the build does. The other keeps the sentence true by carrying both texts in the question's grounds. That fold also changes S8, the `## Rule changes` `to` in both languages, the S8 case of `apps/desktop/test/frame-batch.test.ts` and the changelog's bullet on the batch. The fix pass owes each of those where the framer takes it.

```text
frame/design.md H2, in place of "So every word of a row but its summary reaches the person in either form.":
A row in the older form puts every word of the row but its summary before the
person. A row whose options are named puts its summary, its `Question` cell
and each option with the text after its name before the person, and leaves
out the text of the options cell before its first bold name and the text of
the `Default until answered` cell after its bold name.
```

### 3. The frame's rule says no form of a row stops the frame, and a row with a summary and an empty `Question` cell stops it

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796707074-the-role-bundle-has-weighed-none-of-agenticseal-0-51-1-to-0-52-0/frame/design.md:137`, `agentory/threads/1796707074-the-role-bundle-has-weighed-none-of-agenticseal-0-51-1-to-0-52-0/frame/design.md:142`, `agentory/threads/1796707074-the-role-bundle-has-weighed-none-of-agenticseal-0-51-1-to-0-52-0/changelog.md:8`, `apps/desktop/src/daemon/frame-questions.ts:127-133`
evidence: executed `pnpm --filter @owlery/desktop run test test/test_tmp_frame_questions.test.ts` (probe, cases "named row with a summary and an empty Question cell" and "older-form row"); read `apps/desktop/src/daemon/stages-before-build.ts:522-528`, `apps/desktop/src/daemon/decision-record-text.ts:347-358`
```

Why it matters: the `to` of `## Rule changes` (`frame/design.md:137`, and `:142` in Korean) ends "No form of a row stops the frame." The release's settle writes this into `docs/architecture.md` as policy. The changelog's bullet on the batch (`changelog.md:8`) says "Nothing is refused." The target contradicts both.

For a row whose options are named and whose `Summary` cell is not empty, `framerQuestions` gives the `Question` cell as grounds (`frame-questions.ts:132`). Where that cell is empty, `withBatchQuestion` writes an empty `grounds:` value, and the writer refuses it. The probe's row `| Q1 | Which pass? | | a person | **Fast**: one pass. **Slow**: two passes. | **Slow** | open |` made `batchAtFrame` throw "`grounds:` does not read whole as `grounds: <value>`". The frame stage turns that throw into a refusal of the frame (`stages-before-build.ts:522-528`, "does not give the batch its questions"). The case of `stages-before-build.test.ts` that this round ran holds that behaviour: "a row that does not read refuses the frame with its line".

The same row in the older form, with an empty `Question` cell, throws on `asks:` at the target, as it did before the diff. That path is not new. But the summary column is new, and a framer can put the whole question in the summary and leave `Question` empty. The framing checklist that this work rewrites names "an input that is empty" as a case of every input. The new rule names the row form that this work added, and that form stops the frame.

Fix: ask a row from its summary where its `Question` cell is empty, so the rule holds for every row that holds a question in either cell. Narrow the rule to the row that holds none. These are the decisions the replaced lines make, and the snippet keeps each:

- a named row with a summary asks the summary and grounds on the question;
- a named row with no summary asks the question and grounds on the options cell;
- an older row asks the question and grounds on the options cell, or on the question where that cell is empty.

The snippet only adds the fallback where the question is empty.

```ts
export function framerQuestions(questions: string): NewBatchQuestion[] {
  return openRows(questions).map((row): NewBatchQuestion => {
    // A row whose `Question` cell is empty is asked by its `Summary` cell, so a row that holds its question in either cell writes a question the record reads.
    const question = row.question === "" ? row.summary : row.question;
    const named = namedOptions(row.options, row.fallback);
    if (named === null) return { asks: question, grounds: row.options === "" ? question : row.options, by: "framer", options: [{ label: "Default", implies: row.fallback }], default: "Default" };
    const summarised = row.summary !== "" && row.question !== "";
    return { asks: summarised ? row.summary : question, grounds: summarised ? row.question : row.options, by: "framer", ...named };
  });
}
```

```text
frame/design.md `## Rule changes`, the English `to`, in place of "No form of a row stops the frame.":
A row whose `Question` cell is empty is asked by its summary, and only a row
that holds no question in either cell stops the frame, naming its line.

the Korean `to`, in place of "어떤 형태의 행도 프레임을 멈추지 않습니다.":
`Question` 칸이 빈 행은 요약으로 묻고, 두 칸 모두에 질문이 없는 행만 그 줄을 밝히며 프레임을 멈춥니다.

changelog.md, the batch's bullet, in place of "Nothing is refused.":
A row whose `Question` cell is empty is asked by its summary, and only a row that holds no question at all is refused.
```

The fix pass also owes the module's header comment (`frame-questions.ts:8-10`), the docstring of `framerQuestions` (`:114-126`), S10 and S11 of `frame/design.md` where they say how a row is asked, and a case in `apps/desktop/test/frame-batch.test.ts` for the row with a summary and an empty `Question` cell, in both forms.

### 4. The template's row reads a `Status` that H1 does not allow, and the daemon passes over a row whose `Status` is not exactly `open`

```iadd
severity: should
kind: handover mismatch
location: `apps/desktop/role-bundle/templates/records/sdd-questions.md:5`, `apps/desktop/src/daemon/frame-questions.ts:76`
evidence: read `apps/desktop/role-bundle/templates/records/sdd-questions.md:5`, `apps/desktop/src/daemon/frame-questions.ts:76`, `agentory/threads/1796707074-the-role-bundle-has-weighed-none-of-agenticseal-0-51-1-to-0-52-0/frame/design.md:127`
```

Why it matters: H1 (`frame/design.md:127`) says the template gives the table of `frame/questions.md`, and "the `Status` cell reads `open`, or `answered <date> by <who>: **<name>**`". Before this diff, the template's row Q1 had a `Status` cell of `open`, so a framer that kept the cell wrote a row the daemon reads. The diff's cell reads "open, then `answered <date> by <who>: **<option name>**`, the name exactly an option's; an answer that is no option of the row is added to the options cell with its name in bold, then named". That is neither of H1's two values. The other cells of the row hold `<...>` placeholders that a framer replaces. This cell holds no placeholder, so a framer can read it as text to keep.

`openRows` asks a row only where `cells[status] === "open"` (`frame-questions.ts:76`). It writes no question for any other `Status`, and refuses nothing. A framer's row that keeps the template's cell is never asked, and the work goes on with its default while the person never sees the question.

AgenticSeal's template at `v0.52.0` has the same cell, but its readers do not ask a row by an exact `open`. Owlery's daemon does, so the take needed Owlery's own form.

Fix: the row reads `open`, and the lifecycle moves to a sentence under the table. The case at `apps/desktop/test/role-bundle-frame.test.ts:307` pins "`answered <date> by <who>: **<option name>**`" in the template, and still finds it.

```markdown
# Questions for the planner: <work item>

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
| Q1 | <the question as one phrase on one line> | | | **<option name>**: <what it implies>. Each option opens with its name in bold, and the cell holds no other bold text | **<option name>**: the option the work goes on with, named exactly as in the options cell | open |

A row's `Status` reads `open` until it is answered, then `answered <date> by <who>: **<option name>**`, the name exactly an option's; an answer that is no option of the row is added to the options cell with its name in bold, then named.
```

### 5. The changelog's bullet on rule 22 says a run takes a clone where its code needs installed dependencies, and the rule says a clone holds none

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796707074-the-role-bundle-has-weighed-none-of-agenticseal-0-51-1-to-0-52-0/changelog.md:9`
evidence: read `agentory/threads/1796707074-the-role-bundle-has-weighed-none-of-agenticseal-0-51-1-to-0-52-0/changelog.md:9`, `apps/desktop/role-bundle/skills/agent-contract/SKILL.md:309-316`
```

Why it matters: the pull request body and the release notes copy `changelog.md`. The bullet opens "**A run against older code takes a clone where the code needs installed dependencies.**" Rule 22 at the target (`skills/agent-contract/SKILL.md:311-316`) says the opposite. A run whose code reads git's listing, a status or a diff takes the third way, the clone. Where that run also needs a file git ignores, such as an installed dependency, "the clone serves it neither", and the result is labelled `unverified`. The bullet's second sentence states the rule correctly, so the bullet contradicts itself, and a reader who stops at its bold opening learns the reverse of the rule.

Fix:

```markdown
- **A run against older code whose code reads git takes a clone.** Rule 22 of the contract says that the git a run calls answers from HEAD and the worktree's own index, so a run whose code reads git's listing, a status or a diff takes the clone, and where that run also needs an installed dependency, which a clone does not hold, its result is labelled `unverified`.
```

## Confirmations

What matched: *The changes weighed* holds one row for each part of the 18 commits that `git log --no-merges --format=%h v0.51.0..v0.52.0` prints in the AgenticSeal clone (executed). The six commits that change `.claude-plugin/plugin.json` alone share the last row. For each commit, `git show --stat` outside `agentory/` gave no path that its rows leave unweighed (executed). Paths the rows do not list, such as `skills/code-review/orchestration.md` of `6cb76f268` and `lib/closing.py` of `65a8224b7`, belong to the change a row weighs.

What matched: each taken text holds what its *Scope* item and the AgenticSeal change state, read against `git show 8b937562f`, `65a8224b7` and `22715dc0d`. The proofer's list item and reason (`agents/proofer.md:146-147`, `:161-166`) hold `8b937562f`'s two additions, except the step number of finding 1. The framing list (`skills/implement/framing.md:202-205`) holds the three cases word for word. The round record's `should` paragraph (`docs/forms/the-round-record.md:21`) cites the proofer's list, keeps Owlery's lines copied into the body (*Scope* item 4), and adds the sentence on a record no later step acts on. The framer's *Done when* rule (`agents/framer.md:234-241`) widens AgenticSeal's "must not take" to "must take or must not take", as *Scope* item 5 says, and stands in the framer's own text, as the `chosen` row of *Alternatives considered* decides. The summary, named-options and default sentences (`agents/framer.md:247-253`) and the `Status` spelling (`skills/implement/SKILL.md:297-300`) hold *Scope* items 5 and 7. Rule 22's two sentences (`skills/agent-contract/SKILL.md:311-316`) hold *Scope* item 8, and the rule's heading, number and other ways are unchanged (read).

What matched: H2's reading is built as the folded H2 states. A row is named where its options cell holds a bold span, every span is non-empty with no backtick, no two spans are the same, and the default's first span names one of them. Each option implies the text up to the next span, with an opening `:` removed. Every other row is asked in the older form with its summary passed over (`frame-questions.ts:97-133`, read). The S8, S10, S11 and S13 cases hold that reading (`apps/desktop/test/frame-batch.test.ts:56-137`), and they passed in this round's run (executed). The phase 2 record's claims that its cases were seen red and that 14 of 14 mutants were killed were read, not run again.

What matched: the reader's move out of `stages-before-build.ts` is complete. `git grep -n "personRows\|QUESTION_COLUMNS\|ANSWERERS\|cellsOf" -- apps/desktop/src` printed only `frame-questions.ts` and the unrelated `plan-record.ts#cellsOf` (executed). `batchAtFrame` only calls `framerQuestions` (`stages-before-build.ts:104`), which is wiring and not the subject's logic. So *Scope* item 9's placement holds, and every row of `## Removes` stands removed.

What matched: H3 and H4 hold. Every `release` of `taken.json` reads `0.52.0`, and each `from` and `own` is unchanged (read, `git diff`). `apps/desktop/package.json` reads `0.6.0`. The workflow names "the check, at Owlery 0.6.0" and clones `v0.6.0` with the `release/v0.6.0` fallback. S14 on the real path holds: `node scripts/agenticseal-changes.mjs --repo <AgenticSeal clone> --to 0.52.0` exited 0 at the target, printed "Nothing to weigh up to 0.52.0." in each of its 22 text sections, and "None stands." for the added files (executed). The clone's `git status --short` printed nothing afterwards.

What matched: phase 3's crafter said it did not run the whole read of its range and the records against HEAD. This round read phase 3's two commits (`ef9b5050`, `62ac9858`) whole: `taken.json`, the version's two files, `changelog.md`, the Status cell of phase 3 in `frame/plan.md`, the `## Not done` line of `gaps.md` and `trail/phases/phase-3.md`. Of what it found, findings 3 and 5 stand in the changelog.

What matched: the changelog's last bullet (`changelog.md:12`), which the caller says was written as if the follow-ups were still to be filed, reads "Left to follow-up issues, and changed by no part of this work item". `gh issue view` shows #1033, #1034 and #1035 open, and the comments on #786 and #724 posted on 2026-12-08 (executed). The bullet names #786 and not #1033 for the window's naming of the stage owed first. It does not mention #1034, #1035 or #724. Nothing in it is false, and no reader would act wrongly on it, so this round opens no finding. The orchestrator may add "(#1033)" after the first item when it next edits the fragment.

What matched: phase 2's crafter ran the `app` layer files of its list with `OWLERY_BACKGROUND=1 pnpm run test:app`, which its *Verified by* cell does not name. `trail/phases/phase-2.md:21` says so itself, and names the departure. That command runs every file of the layer, a superset of the 45 that the cell's listing named, so the run the cell owed was taken in substance (read). `trail/phases/phase-3.md:18` names its own departure for its 6 files in the same way.

What matched: the `gaps.md` rows of `## Not verified` name the parties that the *Verified by* cells name: the owner for Q1 and Q2, and the session that settles the release for S16. These are open rows owed after the last round, and they are no finding (read).

What matched: the new cases cover facts that their group did not hold. `decision-record-text.test.ts` holds the batch's reading of a table with no `Summary` column, its refusals and its S12 rows. The new cases of `frame-batch.test.ts` hold the named form, the five S10 slips under a `Summary` head, S11's empty summary, and S13's two forms in one file. No new case repeats one of the older group (read).

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.0` printed "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.6.0." (executed), so no file is owed a line on its subject.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the delegated merge runs while Q1 and Q2, rows a person answers by running the roles and walking the question screen, stay `open`. The plugin's `skills/implement/orchestration.md` *Under agentic* holds back the delegated merge where such a row stays open when the pull request is cleared | `agentory/threads/1796707074-the-role-bundle-has-weighed-none-of-agenticseal-0-51-1-to-0-52-0/frame/questions.md:12-13` | the orchestrator |
| Whether the phase 3 record may keep the AgenticSeal clone's path, which names a home directory on the machine that ran the build, as `/Users/x/...`. No policy document of the repository bars it, and no later step reads the phase record | `agentory/threads/1796707074-the-role-bundle-has-weighed-none-of-agenticseal-0-51-1-to-0-52-0/trail/phases/phase-3.md:22` | the orchestrator |
| The comment change of `apps/desktop/test/question-screen.test.ts`, a file of the layer `app`, was not run in this round; the change touches no assertion | `apps/desktop/test/question-screen.test.ts:39` | the orchestrator, at the broad gate |
| The typecheck and the rest of the 163 files that `node apps/desktop/scripts/tests-reading.mjs` prints for the changed paths, which the round's narrow run left out; the suite stays `unverified` | the range | the orchestrator, at the broad gate |
| How a proofer, a framer and a crafter on a real login act on the rewritten texts, and the question screen on a real hand-over (Q1, Q2) | `agentory/threads/1796707074-the-role-bundle-has-weighed-none-of-agenticseal-0-51-1-to-0-52-0/gaps.md:7-8` | the owner |

## Probes

| Command | Result |
|---|---|
| `pnpm --filter @owlery/desktop run test test/test_tmp_frame_questions.test.ts`, a probe file in `apps/desktop/test` of three cases, run once and removed | 1 file, 3 cases passed. Named row: the record held `asks: Which pass?`, `grounds: How many passes?`, two options and `default: \`Slow\``, with no refusal, and neither "Two ways stand." nor "the orchestrator files an issue". Named row with a summary and an empty `Question` cell: `batchAtFrame` threw "`grounds:` does not read whole as `grounds: <value>`". Older-form row with an empty `Question` cell: it threw "`asks:` does not read whole as `asks: <value>`" |
| `pnpm --filter @owlery/desktop run test test/decision-record-text.test.ts test/frame-batch.test.ts test/role-bundle-frame.test.ts test/role-bundle-review.test.ts test/role-bundle-shared-skills.test.ts test/role-bundle-taken.test.ts test/agenticseal-changes.test.ts test/records-place-workflow.test.ts test/citations.test.ts test/role-bundle.test.ts test/stages-before-build.test.ts` | exit 0: 11 files, 211 cases passed |
| `node scripts/agenticseal-changes.mjs --repo <AgenticSeal clone> --to 0.52.0` | exit 0: 22 text sections each ending "Nothing to weigh up to 0.52.0.", and the added files' section "None stands." |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.0` | exit 0: no file grew past the guide |
