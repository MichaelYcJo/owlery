# Inspection: 1797520364-test-probe-for-1388-s-run-on-the-real-pa

## Run 1

### Claims checked by reading

| Claim | Source | Read at | Result |
|---|---|---|---|
| Phase 1 built *Scope* item 1: the last line of `docs/name.md` is the probe sentence, once, with no indent, and the file ends with a newline | `trail/phases/phase-1.md` *What this phase found*; `frame/design.md` S1, S3 and H1 | `docs/name.md:44`, its last bytes, and a count of the sentence | holds: the line is the issue's sentence word for word, the count is 1, and the last byte is a newline |
| Nothing else changed outside the work item's directory | `trail/phases/phase-1.md`, the command of S2; `frame/design.md` S2 | the numstat of `3bed7401` to `6994dfb5`, and the stat of `3a378041` | holds: outside `agentory/threads/` the diff is one added line in `docs/name.md` and no removed line |
| The search of S3 prints `0` at the commit the framer read | `trail/phases/phase-1.md` | `docs/name.md` at `3bed7401` | holds: the same search printed 0 there |
| No test file reads `docs/name.md` | `trail/phases/phase-1.md`; `frame/design.md` *Grounding* | the output of `apps/desktop/scripts/tests-reading.mjs` for that path, and `apps/desktop/test/reach-guard.test.ts:63` | holds: the script named no file and exited 0, and the one mention in the tests is the text of a sample line, not a read of the document |
| The documents' check passed at `3a378041` with 8 documents | `trail/phases/phase-1.md` | `scripts/documents-check.mjs`, the list of `docs/*.md` and the READMEs, and the lines opening with `#` and the vertical bar in `docs/name.md` and `docs/name.ko.md` | read, the check was not run again: 8 documents stand with their twins, and the counts of this pair agree, 5 and 5, 0 and 0 |
| The route declares a crafter, and phase 1 left its record | `routing.md` row `Implementation`; `frame/plan.md` *Phases*, Status `3a378041` | `trail/phases/phase-1.md` | holds: the one phase has its record, and the commit stands on the branch |
| The note above the broad gate's newest run: the gate ran no test file for the change since `origin/release/v0.10.1` | `trail/gate.md:3` | the branch's diff outside `agentory/threads/`, and `trail/gate.md:6` | holds and gives no reason: the note names no file passed over after a failure, the diff changes one document no test reads, and the run block names the audited commit |
| A decision that stands `decided` or `applied` | `decisions.md` | the whole file | none stands: its one block is `batch: none` |

### The outgoing records

| Record | What its reader acts on | Read against | Result |
|---|---|---|---|
| `frame/design.md` `## Rule changes` | the settle moves no rule | the diff, which adds one sentence that states no rule | holds |
| `frame/design.md` `## Removes` | nothing is owed as a removal | the diff outside the work item's directory, which removes no line | holds |
| `frame/plan.md` *Phases*, row 1 | phase 1 is built at `3a378041`, and the issue's *Done when* items stay with the orchestrator's run | commit `3a378041`, `gaps.md`, and the issue's opening paragraph, which gives that run to the orchestrator | holds |
| `frame/questions.md` | no question is open, and the table has no row | the issue, which says every choice takes its default | holds |
| `changelog.md` | the pull request's body: the sentence at the end of `docs/name.md`, the app and every other document unchanged, and the pull request closed unmerged | `docs/name.md:44`, the diff, and the issue's *What the work changes* and *Done when* | holds |
| `decisions.md` | the batch held no question | `frame/questions.md`, and `routing.md`, where the person chose the route | holds |
| `gaps.md` `## Not verified`, the first three rows | the orchestrator that runs the probe of #1388 answers the stopped stage's view, the view after the retry, and the closing acts | the issue's three *Done when* items | holds: each item has its row, and none is claimed as done |
| `gaps.md` `## Not verified`, the fourth row | the broad gate answers for the full suite | `trail/gate.md`, whose run passed at the audited commit and ran no test file | holds: the row claims no result of the suite |
| `routing.md` rows | inspection only, open the pull request, and the merge is the person's | *Why this way*, which says the person chose the route in the form, the branch's name, and the issue, which asks for no review round beyond the route | holds |

```iadd
target: 6994dfb54624ce80da4a3efffd859d36efeacdb0 against origin/release/v0.10.1
Verdict: cleared
built-by: 0428b301-ff9d-4614-8a73-91ce2e10a1cb
inspected-by: 7376d364-aa92-44f8-b218-57f2c085f578
model: claude-opus-5-5
rules: owlery 0.10.1
workflow: owl-chain
inspector: owl-chain
```
