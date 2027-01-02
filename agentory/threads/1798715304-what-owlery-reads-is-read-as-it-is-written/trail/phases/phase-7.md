# Phase 7: 1798715304-what-owlery-reads-is-read-as-it-is-written

## What this phase found

The frame holds at HEAD. The rule for HTML stands in `apps/desktop/src/daemon/record-lines.ts` and `pr-check/lib/record_lines.py`. An inspection is read run by run in `apps/desktop/src/daemon/inspection-runs.ts` and `pr-check/lib/inspection_runs.py`, and each reader of an `inspection.md` goes through one of the two. The read of the section a pull request's body copies stays on the grammar alone, as R6 gives it.

**Gaps of the frame filled.** The round's proofer reads them.

- H10's refusal of a newer section is given only where nothing else below the newest verdict that reads is refused. Judged against H10, whose sentence says how to open a block: another refusal there names the line to change more closely, and the record is refused either way.
- A section that holds a second line that is `## Run <N>` alone is refused as the inspector hands it over, also where that line stands in a comment. Judged against S39: Owlery would cut the inspection there, so the section would not read afterwards as it read then. The sentence says to write something before the line, such as `>`.
- The body of a pull request is not composed where the reader refuses a line of the inspection (`apps/desktop/src/daemon/github.ts`). Judged against S40: the body took the newest verdict that reads and did not ask for refusals, so it would have carried the older `cleared`.
- The move of records from the earlier form reads a moved `guarantee.md` run by run, since that is how the moved file is read from then on. So a `guarantee.md` with a heading of the second level below its newest verdict stops the move, with the line and what to change. Judged against the move's own rule, that a record which would read otherwise is not moved.
- Item 16 names a block that may be the plan's own. Beside the block in a longer fence, that is one whose opener stands behind words, as in "It waits:" on the same line. The records' reader refused it, and the plan's reader passed it by with no word, since Markdown shows no block there. It now stops the plan too.
- `docs/architecture.md` *Code runs the order, the orchestrator judges* said that a record inside an answer is read below any line of HTML. R5's search does not find that sentence. It is rewritten with its Korean edition.

**Departures.** None from the frame's scope. A line number is given as an offset to the reader of a part (`above`), and the parts are not padded with blank lines, since a file of many runs would then be read in time that grows with the square of its length.

**Each case can fail.** The cases of the three files that hold the rule ran against the base's readers, with the new module standing in for the whole file's reading. Of the 7 of `inspection-runs.test.ts`, 6 failed, and the seventh says which lines refuse nothing. In `record-lines.test.ts` the new case and the one that takes the counts of fences failed, and in `prerequisites-record.test.ts` its four new rows. The case of each reader that goes through the new module failed with that reader's file as the base has it, in `pr-check-writer`, `pr-check-body-section`, `pull-request`, `records-migration`, `chain-standing` and `left-steps`. The one read no case watches is that of the `original:` line in `chain_check.py#inspection_original`; no case that ran holds a repository that owes that line. These runs, and the mutations below, were taken with a small runner outside the suite, in a clone.

**Mutations**, each by `agentic mutate` against the file of cases of its module, as this one, `seen red`:

```
agentic mutate apps/desktop/src/daemon/inspection-runs.ts --cwd apps/desktop --tests "node <the small runner> inspection-runs" --replace 'starts[at + 1])' 'undefined)' --out <a scratch folder>
red: the cases failed against the mutation (exit 1) (1.0s)
```

- `inspection-runs.ts`: 30 mutants, 27 red. The other three change nothing a text can show: a part that ends above the verdict is not read a second time, and the first and the last line of a quotation are its fences
- `inspection_runs.py`: 27 mutants, 24 red, and the other three are the same kind
- `record-lines.ts`: 23 mutants, 23 red. `record_lines.py`: 19 mutants, 19 red. `fields.py`, its line numbers: 7 mutants, 7 red. In the first run 7 of the two Python files had survived or ended with no verdict, and each is red against the row added for them
- `prerequisites-record.ts`, its new lines, and `inspection-records.ts`, the second heading: 7 mutants, 7 red

**The history of the records, read again** (`frame/grounding.md` F12). The base's two readers and the built two read each version of each text under `agentory/threads/` that any ref of the clone holds: 10,616 texts, 1,654 round records, 1,293 plans, 1,189 closing memos, 626 gate records and 589 inspections among them. No text reads otherwise and none is newly refused, in either language. The history holds no inspection with a line that is `## Run <N>` alone and no line that opens HTML of the kind the rule names, so it shows that nothing is lost and not that the new rules hold.

**Generated texts.** The two built readers agree on 180,000 generated texts, half of them read as inspections: each block, each refusal with its sentence, each notice, the lines shown, and each finding with its close.

| Texts with at most one slip | At the base | Built |
|---|---|---|
| 38,601 records with fences and no HTML: an example read as the record's own, with no word | 126 | 126, the same ones |
| 29,601 records with fences and HTML: the same | 8,257 | 1,603 |
| The same 29,601: right at the base and now refused | | 660, each with HTML of that kind that never ends or that holds the record's own block |
| 21,792 sections of an inspection that withhold: taken as another verdict | 91 | 2 |
| Those of the sections that were taken, 9,748 at the base and 9,345 built, each below which one of 26 sound sections could not be written | 227 | 0 |
| 3,828 newer sections that withhold, written by hand below a cleared one: the older verdict still clears | 168 | 0 |

In no text did the built readers pass over an example, a finding or a close with no word where the base did not. Of 193,752 generated plans with at most one slip, none that the base refused or read as waiting for work now reads as waiting for none, but for 108 whose block names no such work.

**The real path.** In a scratch repository, the chain command built from this branch recorded two inspections. The first leaves a comment open below its verdict, and the second holds the end of one below its own. Both ended with 0, `owed` printed `cleared`, and the check of `pr-check/` ended with 0 for a ready pull request. Then a third section, `withheld` in a block whose opener has a space at its end, was added by hand and committed. `owed` stopped with `the reader refuses line 33 of` that `inspection.md`: "`## Run 3` stands below the newest verdict that reads, so a newer section holds no verdict that reads", `body` wrote no body for the same reason, and the check ended with 1 and gave the same line. The base's command refused the second section: `the section appended to inspection.md would not be read, line 20: the block may be commented out`.

**The suite's files that ran**, through `scripts/test-in-electron.mjs`, each named without its ending `.test.ts`:

- of the layer `logic`: `answer-blocks`, `chain`, `chain-orchestrator`, `chain-prompts`, `chain-skeletons`, `changed-facts`, `citations`, `closing-memo`, `file-sizes`, `finding-step`, `gate-leftovers`, `inspection-records`, `issue-record`, `judgment-records`, `met-findings`, `names`, `page-documents`, `prerequisites-record`, `pull-request-sections`, `reader-rows`, `record-blocks-text`, `records-migration-texts`, `records-place-workflow-text`, `role-bundle-findings`, `role-bundle-frame`, `role-bundle-opens`, `role-bundle-review`, `role-bundle-samples`, `role-bundle-settle`, `role-bundle-shared-skills`, `role-bundle-taken`, `role-bundle-test-runner`, `role-bundle-texts`, `session-resume`, `unread-blocks` and `workflow`: `Tests  740 passed (740)`
- `chain-standing`, `pr-check-folder`, `pr-check-writer`, `pull-request`, `record-blocks`, `records-migration` and `round-record`: `Tests  115 passed (115)`
- `chain-inspection`, `chain-inspection-cut`, `chain-settlement`, `inspection-runs`, `inspection-state`, `left-steps`, `markdown-walk`, `merged-rounds`, `pr-check`, `pr-check-base-gained`, `pr-check-body`, `pr-check-body-section`, `pr-check-first-part`, `pr-check-gate`, `pr-check-hotfix`, `pr-check-merged-parts`, `pr-check-moved-files`, `pr-check-records`, `pr-check-rule-changes`, `pr-check-shared-commits`, `pr-check-shots`, `pr-check-small-change`, `pr-check-test-runner`, `record-lines`, `records-check`, `role-bundle`, `shared-state`, `small-change`, `stage-records`, `stages-before-build` and `tests-reading`: `Tests  405 passed (405)`
- `chain-command-inspection-reads`, `chain-command-left`, `chain-command-loose-records`, `chain-command-stages`, `chain-frame`, `chain-met-findings`, `daemon-open-pull-request`, `daemon-prerequisites`, `daemon-reads-records`, `daemon-stage-turn`, `earlier-musts`, `inspection-sheet-records`, `kept-row-act`, `merge-pass-stages`, `pr-check-post`, `prerequisites-turn`, `records-place-config`, `settle` and `settle-removal`, and `role-session-merge`, whose one case is the skipped one: `Tests  344 passed | 1 skipped (345)`

No view is changed, so no case of the `app` layer ran here.

Cases that drive another program:
- none in `apps/desktop/test/inspection-runs.test.ts`, `apps/desktop/test/record-lines.test.ts`, `apps/desktop/test/left-steps.test.ts`, `apps/desktop/test/pr-check-body-section.test.ts`, `apps/desktop/test/pr-check-folder.test.ts`, `apps/desktop/test/pr-check-writer.test.ts`: the Python readers and the check, each run to its end before the case reads; `apps/desktop/test/chain-standing.test.ts`, `apps/desktop/test/pull-request.test.ts`, `apps/desktop/test/records-migration.test.ts`: the daemon's functions over files the case wrote itself, with git run to its end; `apps/desktop/test/prerequisites-record.test.ts`, `apps/desktop/test/role-bundle-frame.test.ts`: functions called with values
