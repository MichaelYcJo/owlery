# Inspection: 1798715304-what-owlery-reads-is-read-as-it-is-written

This inspection covers phases 2 and 7, which merge as one pull request for #2104 and #2237. Every command ran in a clone. The rows that name no commit were taken at `37ff72338`, and what came after it was read and run again at `3e123b533`. "The small runner" bundles one file of cases and runs it outside the suite, whose whole run is the broad gate's.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The cases of phase 2 are red with the base's sources | `trail/phases/phase-2.md:22` | built texts of both issues through the readers of the base and of HEAD, in both languages | holds: HTML, a placeholder in angle brackets, a closed details section, a quoted fence, a fence in a list and a comment above a block are refused at the base and read at HEAD |
| The cases of phase 7 are red with the base's readers | `trail/phases/phase-7.md:18` | the small runner on `inspection-runs` with the base's `inspection-records.ts`, and on `prerequisites-record` with the base's `prerequisites-record.ts` | holds: 6 of the 16 cases of the first fail, and the new rows of the second |
| The mutants of phases 2 and 7 are red | `trail/phases/phase-2.md:26`, `trail/phases/phase-7.md:27` | `agentic mutate` on the two readers of lines, the two readers of runs and the reader of a plan, 15 breaks of my own, `--tests` the small runner on the module's file of cases | holds: 13 red. One of the other two changes nothing a text can show. The other, the closing tag of a text area in `record_lines.py`, is held by the row that `78d8d6992` adds |
| No text of the history reads otherwise | `trail/phases/phase-2.md:33`, `trail/phases/phase-7.md:32` | the readers of the base and of `3e123b533` over 1,489 records: this branch's, those of `origin/main`, and a sample of inspections, rounds, gates, memos and plans of the history | holds: 0 read otherwise |
| The two built readers agree on generated texts | `trail/phases/phase-7.md:34` | 12,000 texts of my own generator through both languages, and the 6,000 inspections among them again at `3e123b533` | holds: 0 differ |
| No run that the page hides reads as the newest verdict | `trail/phases/phase-7.md:45` | the same inspections rendered with `commonmark`, each cleared one searched for its verdict on the page | holds: 683 read cleared, and none of them is hidden |
| The check refuses a newer section with no readable verdict | `trail/phases/phase-7.md:47` | `chain_check.py` on scratch repositories, at the base and at HEAD | holds: the base lets the older `cleared` stand with no word, and HEAD names the newer run's heading |
| Round 24: the four mends of `78d8d6992` hold | `trail/rounds/round-24.md:7` | the small runner at `3e123b533` on `inspection-runs` and `record-lines`, and the 12,000 texts at `37ff72338` and at `3e123b533` | holds: 16 and 6 cases pass, no text moves between refused and read, and the 76 that changed are refused in both, now with the sentence of the quoted heading alone |
| `63c8ea477`, which no round read: a closing memo with a comment reads, and one with quoted code left open does not | `frame/plan.md:90` | the small runner on `plan-parts` at `3e123b533`, and on the file as it stood before that commit | holds: 19 of 19 pass, and the earlier file fails at the one case the gate named. The case follows the rule of this work, one behaviour in one test file, and no product code changed |
| The removals of phases 2 and 7 | `frame/design.md` *Removes* | `git grep` for the unit, the names of the cases, and the sentences that said a record carries no HTML | holds: the second reading of fences is gone, the cases hold that the block is read or refused as their row says, and no sentence still states the old rule |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #2104: a round record and an inspection's section with well-formed blocks are read, whatever Markdown stands above them | `apps/desktop/src/daemon/record-lines.ts`, `round-record.ts` and `inspection-runs.ts` beside it | holds: what is still refused is a block that may be an example, and `docs/aicd.md` *The record blocks* names each such case |
| #2104: the check's port reads the same text the same way | `pr-check/lib/record_lines.py`, `pr-check/lib/inspection_runs.py` | holds: no record and no generated text reads otherwise in the two |
| #2104: a record that cannot be read still fails, with its line | the refusals of both readers | holds: each names its line, and a finding below an open fence, which the base dropped with no word, is refused |
| #2104: cases hold a line of HTML, a closed details section and a quoted fence above a block, red without the change | `apps/desktop/test/record-lines.test.ts`, `apps/desktop/test/round-record.test.ts` | holds |
| #2237, place 1: a block in a `pre` tag is refused at its line in both readers, held by a case, and no text of the history reads otherwise | the table for such HTML in `apps/desktop/test/record-lines.test.ts`, run in both languages | holds |
| #2237, place 2: a plan whose wait cannot be read stops the chain with the line and what to change, held by a case | `apps/desktop/src/daemon/prerequisites-record.ts`, `apps/desktop/test/prerequisites-record.test.ts` | holds: the base read such a plan as waiting for nothing |
| #2237, place 3: a section with no readable verdict makes the work item read as not cleared, with the section named, held by a case in both | `apps/desktop/src/daemon/inspection-runs.ts`, `pr-check/lib/inspection_runs.py`, `apps/desktop/test/inspection-runs.test.ts` | holds |
| #2237, place 4: a section that leaves a fence in a list or a comment open stops no later inspection, held by a case in both, and nothing of the history is refused for it | the same files, and 4,000 pairs of sections written one after the other | holds: each pair reads as two verdicts in both languages |
| The release note, against HEAD and both issues | `changelog.md` | holds: each point was read against the readers, those that `78d8d6992` rewrites among them |

## Notes

No note.

```aicd
target: 3e123b533f36ea16198ecbf1637490f023fb8ca7 against a0b87d113f9cdd772c26ddeda4b100a8d4dcffa4
Verdict: cleared
```
